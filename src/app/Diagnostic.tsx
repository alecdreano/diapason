import { useEffect, useState } from 'react';
import { peekContext, quietFor, repairAudio } from '@/audio/context';
import { bankSize, isVoiceReady, loadVoice, playBeep, playNote } from '@/audio/engine';
import { audioLog, type AudioEvent } from '@/audio/log';
import { getVoice } from '@/audio/voice';
import { useI18n } from '@/i18n';

/** Page technique (`#/diagnostic`) : montre l'état réel du son (contexte audio, session iOS, notes chargées, incidents) pour comprendre un silence. */
type Nav = Navigator & { audioSession?: { type: string }; standalone?: boolean };
type Snap = Record<string, string>;

/** État sans rien réveiller ni recréer : on veut voir la panne, pas la réparer en regardant. */
async function snapshot(): Promise<Snap> {
  const nav = navigator as Nav;
  const voice = getVoice();
  const out: Snap = {
    Appareil: nav.userAgent,
    'Mode installé': String(window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true),
    'Service worker actif': String(!!navigator.serviceWorker?.controller),
    'Session audio': nav.audioSession ? nav.audioSession.type : 'non prise en charge',
    Son: voice,
    'Notes décodées': String(bankSize(voice)),
    'Son prêt': String(isVoiceReady(voice)),
  };
  const c = peekContext();
  out['Contexte'] = c ? c.state : 'pas encore créé';
  if (c) {
    const before = c.currentTime;
    await new Promise((r) => setTimeout(r, 500));
    out['Horloge (s)'] = `${before.toFixed(2)} → ${c.currentTime.toFixed(2)} en 0,5 s`;
    out['Fréquence (Hz)'] = String(c.sampleRate);
    out['Silence depuis (s)'] = String(Math.max(0, Math.round(quietFor() / 1000)));
  }
  try {
    const r = await fetch(`sounds/${voice}/60.mp3`);
    const b = await r.arrayBuffer();
    out['Fichier 60.mp3'] = `${r.status} · ${b.byteLength} octets`;
  } catch (e) {
    out['Fichier 60.mp3'] = `échec ${(e as Error).name}`;
  }
  return out;
}

const line = (e: AudioEvent): string => `${new Date(e.at).toLocaleString('fr-FR')} · ${e.event} · ${e.detail}`;

export function Diagnostic() {
  const { t } = useI18n();
  const [snap, setSnap] = useState<Snap>({});
  const [log, setLog] = useState<AudioEvent[]>([]);
  const [copied, setCopied] = useState(false);
  const refresh = () => {
    setCopied(false);
    void snapshot().then((s) => {
      setSnap(s);
      setLog(audioLog().reverse());
    });
  };
  useEffect(refresh, []);

  const after = (ms = 300) => void setTimeout(refresh, ms);
  const note = () => {
    playNote(60);
    void loadVoice(getVoice()).then(() => after());
  };
  const report = () => [...Object.entries(snap).map(([k, v]) => `${k} : ${v}`), '', ...log.map(line)].join('\n');

  return (
    <section style={{ padding: 'var(--s-4)', display: 'grid', gap: 'var(--s-3)', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <h1>{t('app.diag.title')}</h1>
      <p>{t('app.diag.hint')}</p>
      <div style={{ display: 'flex', gap: 'var(--s-2)', flexWrap: 'wrap' }}>
        <button className="btn" onClick={() => (playBeep(), after())}>
          {t('app.diag.beep')}
        </button>
        <button className="btn" onClick={note}>
          {t('app.diag.note')}
        </button>
        <button className="btn" onClick={() => (repairAudio(), playBeep(), after())}>
          {t('app.diag.repair')}
        </button>
        <button className="btn ghost" onClick={refresh}>
          {t('app.diag.refresh')}
        </button>
        <button className="btn ghost" onClick={() => void navigator.clipboard?.writeText(report()).then(() => setCopied(true))}>
          {copied ? t('app.diag.copied') : t('app.diag.copy')}
        </button>
      </div>
      <dl style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: 'var(--s-1) var(--s-3)', margin: 0 }}>
        {Object.entries(snap).map(([k, v]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt style={{ opacity: 0.7 }}>{k}</dt>
            <dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{v}</dd>
          </div>
        ))}
      </dl>
      <h2>{t('app.diag.log')}</h2>
      {log.length === 0 ? (
        <p>{t('app.diag.noLog')}</p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: 'var(--s-4)', overflowWrap: 'anywhere' }}>
          {log.map((e, i) => (
            <li key={i}>{line(e)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
