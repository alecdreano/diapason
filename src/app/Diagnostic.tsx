import { useEffect, useState } from 'react';
import { bankSize, getAudioContext, isVoiceReady, loadVoice, playNote } from '../audio/engine';
import { getVoice } from '../audio/voice';

/** Page technique (`#/diagnostic`) : montre l'état réel du son (contexte audio, session iOS, notes chargées) pour comprendre un silence. */
type Nav = Navigator & { audioSession?: { type: string }; standalone?: boolean };

interface Snap {
  [k: string]: string;
}

async function snapshot(extra: Snap): Promise<Snap> {
  const nav = navigator as Nav;
  const voice = getVoice();
  const out: Snap = {
    'Mode installé': String(window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true),
    'Service worker actif': String(!!navigator.serviceWorker?.controller),
    'Session audio': nav.audioSession ? nav.audioSession.type : 'non prise en charge',
    Son: voice,
    'Notes décodées': String(bankSize(voice)),
    'Son prêt': String(isVoiceReady(voice)),
  };
  try {
    const c = getAudioContext();
    out['Contexte'] = c.state;
    out['Horloge (s)'] = c.currentTime.toFixed(3);
    out['Fréquence (Hz)'] = String(c.sampleRate);
  } catch (e) {
    out['Contexte'] = `erreur ${(e as Error).name}`;
  }
  try {
    const r = await fetch(`sounds/${voice}/60.mp3`);
    const b = await r.arrayBuffer();
    out['Fetch sounds/…/60.mp3'] = `${r.status} · ${b.byteLength} octets · ${r.headers.get('content-type') ?? '?'}`;
  } catch (e) {
    out['Fetch sounds/…/60.mp3'] = `échec ${(e as Error).name}`;
  }
  return { ...out, ...extra };
}

export function Diagnostic() {
  const [snap, setSnap] = useState<Snap>({});
  const [extra, setExtra] = useState<Snap>({});
  const refresh = (e: Snap = extra) => void snapshot(e).then(setSnap);
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const beep = () => {
    const c = getAudioContext();
    void c.resume().then(() => {
      const o = c.createOscillator();
      const g = c.createGain();
      g.gain.value = 0.2;
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.5);
      const e = { 'Dernier test': `bip lancé, contexte ${c.state}, horloge ${c.currentTime.toFixed(2)}` };
      setExtra(e);
      setTimeout(() => refresh({ ...e, 'Horloge 1 s après': getAudioContext().currentTime.toFixed(2) }), 1000);
    });
  };
  const note = async () => {
    const t0 = performance.now();
    const ok = await loadVoice(getVoice());
    playNote(60);
    const e = { 'Dernier test': `note : chargement ${ok ? 'réussi' : 'ÉCHEC'} en ${Math.round(performance.now() - t0)} ms` };
    setExtra(e);
    setTimeout(() => refresh(e), 800);
  };

  return (
    <section style={{ padding: 'var(--s-4)', display: 'grid', gap: 'var(--s-3)' }}>
      <h1>Diagnostic du son</h1>
      <div style={{ display: 'flex', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
        <button className="btn" onClick={beep}>
          Bip (oscillateur)
        </button>
        <button className="btn" onClick={() => void note()}>
          Note de guitare
        </button>
        <button className="btn" onClick={() => refresh()}>
          Actualiser
        </button>
      </div>
      <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--s-1) var(--s-3)', margin: 0 }}>
        {Object.entries(snap).map(([k, v]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt style={{ opacity: 0.7 }}>{k}</dt>
            <dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
