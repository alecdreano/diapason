import { useState } from 'react';
import { playNote } from '@/audio/engine';
import { getVoice } from '@/audio/voice';
import { ROLE_FINGER } from '@/data/fingerPatterns';
import type { Level } from '@/data/levels';
import { useI18n } from '@/i18n';
import { midiAt } from '@/theory';
import { TabStaff } from '@/modules/technique/TabStaff';
import { useEmbed } from './kit/embed';
import { PracticeSettings } from './PracticeSettings';
import { PracticeShell } from './PracticeShell';
import {
  type DrawnChord,
  arpeggioStartBpm,
  drawChords,
  drawPattern,
  usesTwoBasses,
  guitarVoice,
  slotMs,
  ARPEGGIO_PATTERNS,
  ARPEGGIO_POOLS,
  arpeggioColumns,
} from './practiceLogic';
import { usePracticePlayer } from './usePracticePlayer';
import { usePracticeSettings } from './usePracticeSettings';

function draw(level: Level, previous?: { pattern: string; chords: readonly DrawnChord[] }) {
  const pattern = drawPattern(ARPEGGIO_PATTERNS, level, Math.random, previous?.pattern);
  return { pattern, chords: drawChords(level, Math.random, previous?.chords, usesTwoBasses(pattern), ARPEGGIO_POOLS) };
}

/** Arpèges : un motif de main droite et une suite d'accords tirés selon le niveau, en tablature avec les doigts. */
export function ArpeggioGame() {
  const { t, locale } = useI18n();
  const embedded = useEmbed() !== null; // en séance : un seul motif, au niveau de l'utilisateur
  const settings = usePracticeSettings('arpeggio');
  const [round, setRound] = useState(() => draw(embedded ? settings.userLevel : settings.level));
  const [bpm, setBpm] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pattern, chords } = round;
  const tempo = bpm ?? arpeggioStartBpm(pattern);
  const player = usePracticePlayer({
    bpm: tempo,
    beats: pattern.beats,
    perBeat: pattern.perBeat,
    backing: settings.backing,
    play: (step, bar, delay) => {
      const notes = arpeggioColumns(pattern, chords[bar % chords.length]!.voicing)[step] ?? [];
      // Les notes résonnent jusqu'au changement d'accord, pas au-delà.
      const cutMs = (pattern.steps.length - step) * slotMs(tempo, pattern.perBeat);
      for (const n of notes)
        playNote(midiAt(n.string, n.fret), { voice: guitarVoice(getVoice()), delay, cutMs, gain: step === 0 ? 1 : 0.8 });
    },
  });
  const next = (level: Level) => {
    player.carryOver();
    setRound(draw(level, { pattern: pattern.id, chords }));
  };

  if (settingsOpen) {
    return (
      <PracticeSettings
        choice={settings.choice}
        userLevel={settings.userLevel}
        onDone={() => setSettingsOpen(false)}
        onLevel={(v) => {
          settings.update({ level: v });
          next(v === 'auto' ? settings.userLevel : v);
        }}
      />
    );
  }

  const text = locale === 'en' ? pattern.en : pattern;
  const now = player.now;
  const playing = now && now.bar >= 0 ? now : null;
  const chordIndex = playing ? playing.bar % chords.length : 0;
  const columns = arpeggioColumns(pattern, chords[chordIndex]!.voicing);
  const fingers = pattern.steps.map((cell) => cell.map((r) => ROLE_FINGER[String(r)]!).join(''));
  // Jamais plus de 8 colonnes par ligne : les chiffres restent lisibles sur téléphone.
  const perRow = columns.length <= 8 ? columns.length : pattern.perBeat === 3 ? 6 : 8;
  const rows = Array.from({ length: Math.ceil(columns.length / perRow) }, (_, r) => r * perRow);
  const step = playing?.step ?? null;
  return (
    <PracticeShell
      name={text.name}
      summary={text.summary}
      tip={text.tip}
      level={pattern.level}
      chords={chords}
      chordIndex={chordIndex}
      countIn={now && now.bar < 0 ? Math.floor(now.step / pattern.perBeat) + 1 : null}
      bpm={tempo}
      onBpm={setBpm}
      backing={settings.backing}
      onBacking={(backing) => settings.update({ backing })}
      mode={player.mode}
      onToggle={player.toggle}
      onDraw={embedded ? undefined : () => next(settings.level)}
      onSettings={() => {
        player.stop();
        setSettingsOpen(true);
      }}
    >
      {rows.map((from) => (
        <TabStaff
          key={from}
          columns={columns.slice(from, from + perRow)}
          footer={fingers.slice(from, from + perRow)}
          active={step !== null && step >= from && step < from + perRow ? step - from : null}
          ariaLabel={t('technique.fp.tabLabel', { name: text.name })}
        />
      ))}
    </PracticeShell>
  );
}
