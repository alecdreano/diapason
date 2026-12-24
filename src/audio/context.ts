/**
 * LE point de passage unique du son : seul endroit de l'app qui crée un `AudioContext` (vérifié par `tests/audio-guard.test.ts`).
 *
 * Sur iPhone, un contexte peut mourir sans prévenir (resté « suspended » / « interrupted », horloge figée en « running », sortie
 * muette après le micro ou un changement d'écouteurs). On ne cherche pas à le sauver à tout prix : un contexte est **jetable**
 * (les notes décodées ne dépendent pas de lui). Deux degrés de méfiance :
 * - `invalidate` (panne constatée) : remplacé à la prochaine utilisation ;
 * - `stale` (évènement à risque, ou long silence) : remplacé au prochain toucher de l'écran, donc dans un geste, ce qu'iOS exige.
 * Les lecteurs au long cours (métronome, backing, Alex's mode) comparent le contexte à chaque tick et se rebranchent seuls.
 */
import { logAudio } from './log';
import { allowSoundInSilentMode, isCapturing, onCaptureEnd, resumeSilentPlayer, wake } from './unlock';

export interface Output {
  ctx: AudioContext;
  master: GainNode;
}

/** Au-delà de ce silence, le prochain toucher repart d'un contexte neuf : une panne muette indétectable ne survit pas à une pause. */
export const IDLE_REFRESH_MS = 30_000;
/** Délai laissé à un contexte pour repartir après un geste. */
export const VERIFY_MS = 400;
/** Cadence de la surveillance. */
export const WATCH_MS = 1000;
/** Jamais deux remplacements automatiques coup sur coup (sinon boucle pendant un appel téléphonique). */
const MIN_REPLACE_MS = 2000;
const IDLE = 'long silence';

let current: Output | null = null;
let broken: string | null = null;
let stale: string | null = null;
let soundingUntil = 0;
let createdAt = 0;
let replacedAt = -Infinity;
let seen: { ctx: AudioContext; time: number; wall: number } | null = null;
let frozenStrikes = 0;
let watching = false;
let held: () => boolean = () => false;
const replacedListeners = new Set<(out: Output) => void>();

/** Contexte courant, sans en créer. */
export const peekContext = (): AudioContext | null => current?.ctx ?? null;

/** Le moteur indique si un son long est en cours (métronome, son continu) : on ne rafraîchit pas pendant ce temps. */
export function setHold(fn: () => boolean): void {
  held = fn;
}

/** Déclare qu'un son durera encore `seconds` : le silence ne se compte qu'après. */
export function noteSound(seconds: number): void {
  soundingUntil = Math.max(soundingUntil, Date.now() + Math.max(0, seconds) * 1000);
}

/** Temps écoulé (ms) depuis la fin du dernier son programmé (négatif tant qu'il dure). */
export const quietFor = (): number => Date.now() - soundingUntil;

export function onContextReplaced(cb: (out: Output) => void): () => void {
  replacedListeners.add(cb);
  return () => replacedListeners.delete(cb);
}

function create(): Output {
  const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const ctx = new (W.AudioContext ?? W.webkitAudioContext!)();
  const master = ctx.createGain();
  master.gain.value = 0.8;
  master.connect(ctx.destination);
  createdAt = Date.now();
  soundingUntil = createdAt;
  seen = null;
  frozenStrikes = 0;
  ctx.addEventListener?.('statechange', () => {
    if (current?.ctx !== ctx) return;
    if (ctx.state !== 'running') logAudio('état', ctx.state);
    if (ctx.state !== 'running' && ctx.state !== 'suspended') stale = 'interrupted';
  });
  watch();
  return { ctx, master };
}

/** Jette le contexte et en ouvre un autre. */
function replace(reason: string): void {
  const old = current;
  current = null;
  broken = null;
  stale = null;
  replacedAt = Date.now();
  // Le rafraîchissement après un silence est routinier : il noierait les vrais incidents.
  if (reason !== IDLE) logAudio('nouveau contexte', `${reason} (ancien : ${old?.ctx.state ?? 'aucun'})`);
  try {
    void old?.ctx.close().catch(() => undefined);
  } catch {
    /* déjà fermé */
  }
  try {
    current = create();
  } catch (e) {
    logAudio('création impossible', (e as Error).name);
    return; // le prochain son réessaiera
  }
  for (const f of [...replacedListeners]) f(current);
}

/** Sortie audio prête à l'emploi : tout son de l'app passe par ici. */
export function getOutput(): Output {
  if (current?.ctx.state === 'closed') replace('fermé');
  else if (current && broken && Date.now() - replacedAt >= MIN_REPLACE_MS) replace(broken);
  current ??= create();
  // Les navigateurs exigent un geste utilisateur : on réveille le contexte à chaque lecture.
  allowSoundInSilentMode();
  wake(current.ctx);
  return current;
}

/** Panne constatée : le contexte sera remplacé à la prochaine utilisation. */
export function invalidate(reason: string): void {
  if (!current || broken) return;
  broken = reason;
  logAudio('panne', reason);
}

/** Réparation demandée à la main (page Diagnostic) : à appeler dans un geste. */
export function repairAudio(): void {
  replace('réparation manuelle');
  resumeSilentPlayer();
  getOutput();
}

/**
 * À chaque toucher, avant le code du bouton (phase de capture). Seuls un clic ou une touche permettent de remplacer le contexte :
 * la fin d'un défilement déclenche aussi `touchend`, qu'iOS ne compte pas comme un geste (le contexte neuf resterait muet).
 */
function onGesture(e: Event): void {
  allowSoundInSilentMode();
  resumeSilentPlayer();
  if (!current) return;
  if (e.type !== 'click' && e.type !== 'keydown') return wake(current.ctx);
  const idle = !isCapturing() && !held() && quietFor() > IDLE_REFRESH_MS;
  const reason = current.ctx.state === 'closed' ? 'fermé' : (broken ?? stale ?? (idle ? IDLE : null));
  if (reason) replace(reason);
  const c = peekContext();
  if (!c) return;
  wake(c);
  verify(c);
}

/** Peu après un geste, le contexte doit tourner et son horloge avancer. */
function verify(c: AudioContext): void {
  const time = c.currentTime;
  setTimeout(() => {
    if (current?.ctx !== c) return;
    if (c.state !== 'running') invalidate(`bloqué (${c.state})`);
    else if (c.currentTime === time && Date.now() - createdAt > WATCH_MS) invalidate('horloge figée');
  }, VERIFY_MS);
}

/** Surveillance continue : repère l'horloge figée (contexte « running » mais mort) sans attendre un toucher. */
function check(): void {
  if (!current || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) {
    seen = null;
    return;
  }
  const { ctx } = current;
  if (ctx.state === 'closed') return replace('fermé');
  if (ctx.state !== 'running') {
    seen = null;
    void ctx.resume().catch(() => undefined);
    return;
  }
  const time = ctx.currentTime;
  const wall = Date.now();
  if (seen?.ctx === ctx && wall - seen.wall >= WATCH_MS / 2 && time <= seen.time) {
    frozenStrikes++;
    if (frozenStrikes === 1) {
      logAudio('horloge figée', 'relance');
      void ctx
        .suspend?.()
        .then(() => ctx.resume())
        .catch(() => undefined);
    } else if (frozenStrikes >= 3 && wall - replacedAt >= MIN_REPLACE_MS) {
      replace('horloge figée');
      return;
    }
  } else if (seen && time > seen.time) frozenStrikes = 0;
  seen = { ctx, time, wall };
}

function watch(): void {
  if (watching || typeof document === 'undefined') return;
  watching = true;
  setInterval(check, WATCH_MS);
}

if (typeof document !== 'undefined') {
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown'] as const)
    document.addEventListener(ev, onGesture, { passive: true, capture: true });
  const back = () => {
    if (document.visibilityState !== 'visible') return;
    resumeSilentPlayer(); // l'interruption a mis le lecteur muet en pause
    if (!current) return;
    stale = 'retour dans l’app';
    wake(current.ctx); // peut échouer hors geste : le prochain contact le refera
    verify(current.ctx);
  };
  document.addEventListener('visibilitychange', back);
  window.addEventListener('pageshow', back);
  // Écouteurs branchés ou débranchés (AirPods…) : la fréquence de sortie change, iOS perd parfois la sortie.
  navigator.mediaDevices?.addEventListener?.('devicechange', () => {
    if (current && !isCapturing()) stale = 'changement de périphérique';
  });
  // Après le micro, la sortie iOS est souvent muette ou redirigée : on repart à neuf.
  onCaptureEnd(() => {
    replacedAt = -Infinity;
    invalidate('fin du micro');
  });
}
