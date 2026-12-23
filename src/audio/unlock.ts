/**
 * Réveil du son sur iPhone / iPad.
 * - Le commutateur « silence » coupe l'API Web Audio (pas les lecteurs <audio>) : on demande la catégorie « lecture »
 *   (`navigator.audioSession`, iOS 17+), et sinon on fait jouer un <audio> muet, ce qui bascule la session audio.
 * - Un contexte audio démarre « suspended » (ou « interrupted » après un appel, un verrouillage…) : il faut le relancer
 *   dans un geste de l'utilisateur ; on le refait à chaque premier contact.
 */
type AudioSessionNav = Navigator & { audioSession?: { type: string } };

const isApple = (): boolean =>
  typeof navigator !== 'undefined' &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/** Petit fichier WAV de silence (0,25 s, 8 kHz, 8 bits) sous forme d'URL. */
function silentWavUrl(): string {
  const n = 2000;
  const bytes = new Uint8Array(44 + n);
  const dv = new DataView(bytes.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => bytes.set([c.charCodeAt(0)], o + i));
  str(0, 'RIFF');
  dv.setUint32(4, 36 + n, true);
  str(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, 1, true);
  dv.setUint32(24, 8000, true);
  dv.setUint32(28, 8000, true);
  dv.setUint16(32, 1, true);
  dv.setUint16(34, 8, true);
  str(36, 'data');
  dv.setUint32(40, n, true);
  bytes.fill(128, 44);
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}

let silent: HTMLAudioElement | null = null;
/** Vrai pendant l'écoute du micro : la session audio doit alors accepter l'enregistrement (voir `beginCapture`). */
let capturing = false;

/** Met la session audio en « lecture » pour que le son passe même en mode silencieux. À appeler dans un geste. */
export function allowSoundInSilentMode(): void {
  if (typeof navigator === 'undefined' || capturing) return; // micro actif : on ne repasse pas en « lecture seule »
  const nav = navigator as AudioSessionNav;
  try {
    if (nav.audioSession) {
      nav.audioSession.type = 'playback';
      return;
    }
  } catch {
    /* non pris en charge */
  }
  if (!isApple() || silent) return;
  try {
    silent = new Audio(silentWavUrl());
    silent.loop = true;
    silent.setAttribute('playsinline', '');
    void silent.play().catch(() => {
      silent = null; // refusé hors geste : on réessaiera au prochain
    });
  } catch {
    silent = null;
  }
}

/**
 * À appeler dans le geste qui démarre le micro. Sur iPhone, la catégorie « lecture » (posée pour que le son passe malgré le mode
 * silencieux) coupe la capture : le micro reste muet ou refusé. On passe donc en « lecture + enregistrement » et on arrête
 * le lecteur muet de secours (iOS < 17), qui bloquerait aussi la capture.
 */
export function beginCapture(): void {
  capturing = true;
  try {
    const nav = navigator as AudioSessionNav;
    if (nav.audioSession) nav.audioSession.type = 'play-and-record';
    if (silent) {
      silent.pause();
      silent = null;
    }
  } catch {
    /* non pris en charge */
  }
}

/** Fin de l'écoute : on repasse en « lecture » dès le prochain geste (voir `installUnlock`). */
export function endCapture(): void {
  capturing = false;
  try {
    const nav = navigator as AudioSessionNav;
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    /* non pris en charge */
  }
}

/** Relance un contexte suspendu ou interrompu (doit être appelé dans un geste de l'utilisateur pour réussir). */
export function wake(ctx: AudioContext): void {
  if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  // Astuce iOS (surtout en app installée) : jouer une image de silence dans le geste « déverrouille » vraiment la sortie audio.
  if (!primed.has(ctx)) {
    try {
      const src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
      primed.add(ctx);
    } catch {
      /* contexte pas prêt : on réessaiera au prochain geste */
    }
  }
}
const primed = new WeakSet<AudioContext>();

/** Écouteurs globaux : au premier contact, puis à chaque retour dans l'app, on réveille la session audio. */
export function installUnlock(getCtx: () => AudioContext | null, onStuck?: () => void): void {
  if (typeof document === 'undefined') return;
  const go = () => {
    allowSoundInSilentMode();
    const c = getCtx();
    if (c) {
      wake(c);
      checkStuck(c);
    }
  };
  /** Après un passage dans une autre app, iOS laisse parfois le contexte bloqué pour de bon : on l'abandonne s'il ne repart pas. */
  const checkStuck = (c: AudioContext) => {
    if (c.state === 'running' || !onStuck) return;
    setTimeout(() => {
      if (getCtx() === c && c.state !== 'running') onStuck();
    }, 400);
  };
  for (const ev of ['touchend', 'pointerup', 'click', 'keydown'] as const)
    document.addEventListener(ev, go, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (silent?.paused) void silent.play().catch(() => undefined); // l'interruption a mis le lecteur muet en pause
      const c = getCtx();
      if (c) {
        wake(c); // peut échouer hors geste : le prochain contact le refera
        checkStuck(c);
      }
    }
  });
}
