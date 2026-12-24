import { useState } from 'react';
import { playNote } from '@/audio/engine';
import { getVoice } from '@/audio/voice';
import { FINGER_PATTERNS, ROLE_FINGER, fingerPatternText, resolvePattern } from '@/data/fingerPatterns';
import type { Level } from '@/data/levels';
import { useI18n } from '@/i18n';
import { midiAt } from '@/theory';
import { type TabNote, TabStaff } from '@/modules/technique/TabStaff';
import { PracticeSettings } from './PracticeSettings';
import { PracticeShell } from './PracticeShell';
import { type DrawnChord, arpeggioStartBpm, drawChords, drawPattern, usesTwoBasses, guitarVoice, slotMs } from './practiceLogic';
import { usePracticePlayer } from './usePracticePlayer';
import { usePracticeSettings } from './usePracticeSettings';

const STRINGS = [6, 5, 4, 3, 2, 1];
function draw(level: Level, previous?: { pattern: string; chords: readonly DrawnChord[] }) {
  const pattern = drawPattern(FINGER_PATTERNS, level, Math.random, previous?.pattern);
  return { pattern, chords: drawChords(level, Math.random, previous?.chords, usesTwoBasses(pattern)) };
}

/** Arpèges : un motif de main droite et une suite d'accords tirés selon le niveau, en tablature avec les doigts. */
export function ArpeggioGame() {
  const { t, locale } = useI18n();
  const settings = usePracticeSettings('arpeggio');
  const [round, setRound] = useState(() => draw(settings.level));
  const [bpm, setBpm] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pattern, chords } = round;
  const tempo = bpm ?? arpeggioStartBpm(pattern);
  const fretOf = (chord: DrawnChord, s: number) => chord.voicing.frets[STRINGS.indexOf(s)] ?? null;
  const player = usePracticePlayer({
    bpm: tempo,
    beats: pattern.beats,
    perBeat: pattern.perBeat,
    backing: settings.backing,
    play: (step, bar, delay) => {
      const chord = chords[bar % chords.length]!;
      const s = resolvePattern(pattern, chord.voicing)[step];
      const fret = s ? fretOf(chord, s) : null;
      // Les notes résonnent jusqu'au changement d'accord, pas au-delà.
      const cutMs = (pattern.steps.length - step) * slotMs(tempo, pattern.perBeat);
      if (s && fret !== null) playNote(midiAt(s, fret), { voice: guitarVoice(getVoice()), delay, cutMs, gain: step === 0 ? 1 : 0.8 });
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

  const text = fingerPatternText(locale, pattern);
  const now = player.now;
  const playing = now && now.bar >= 0 ? now : null;
  const chordIndex = playing ? playing.bar % chords.length : 0;
  const chord = chords[chordIndex]!;
  const columns: TabNote[][] = resolvePattern(pattern, chord.voicing).map((s) => (s ? [{ string: s, fret: fretOf(chord, s) }] : []));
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
      onDraw={() => next(settings.level)}
      onSettings={() => {
        player.stop();
        setSettingsOpen(true);
      }}
    >
      <TabStaff
        columns={columns}
        footer={pattern.steps.map((r) => ROLE_FINGER[String(r)]!)}
        active={playing?.step ?? null}
        ariaLabel={t('technique.fp.tabLabel', { name: text.name })}
      />
    </PracticeShell>
  );
}
