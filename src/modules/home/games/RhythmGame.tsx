import { useState } from 'react';
import { playChord } from '@/audio/engine';
import { STRUM_PATTERNS, slotLabels, strumText } from '@/data/strumPatterns';
import type { Level } from '@/data/levels';
import { useI18n } from '@/i18n';
import { voicingMidi } from '@/theory';
import { PracticeSettings } from './PracticeSettings';
import { PracticeShell } from './PracticeShell';
import { type DrawnChord, drawChords, drawPattern, strumStartBpm } from './practiceLogic';
import { usePracticePlayer } from './usePracticePlayer';
import { usePracticeSettings } from './usePracticeSettings';

function draw(level: Level, previous?: { pattern: string; chords: readonly DrawnChord[] }) {
  return {
    pattern: drawPattern(STRUM_PATTERNS, level, Math.random, previous?.pattern),
    chords: drawChords(level, Math.random, previous?.chords),
  };
}

/** Rythme : une rythmique tirée selon le niveau, le sens du médiator case par case, clic ou batterie. */
export function RhythmGame() {
  const { t, locale } = useI18n();
  const settings = usePracticeSettings('rhythm');
  const [round, setRound] = useState(() => draw(settings.level));
  const [bpm, setBpm] = useState<number | null>(null); // null : tempo conseillé du motif
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pattern, chords } = round;
  const tempo = bpm ?? strumStartBpm(pattern);
  const player = usePracticePlayer({
    bpm: tempo,
    beats: pattern.beats,
    perBeat: pattern.perBeat,
    backing: settings.backing,
    play: (step, bar, delay) => {
      const stroke = pattern.slots[step];
      if (!stroke) return;
      const downbeat = stroke === 'D' && step % pattern.perBeat === 0;
      playChord(voicingMidi(chords[bar % chords.length]!.voicing), {
        direction: stroke === 'D' ? 'down' : 'up',
        strumMs: stroke === 'D' ? 18 : 12,
        delay,
        gain: downbeat ? 0.85 : stroke === 'D' ? 0.7 : 0.5,
      });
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

  const text = strumText(pattern, locale);
  const labels = slotLabels(pattern.beats, pattern.perBeat, locale);
  const now = player.now;
  const playing = now && now.bar >= 0 ? now : null;
  // Toute la mesure reste visible : au-delà de 8 cases, deux temps par ligne.
  const cols = pattern.slots.length <= 8 ? pattern.slots.length : pattern.perBeat * 2;
  return (
    <PracticeShell
      name={text.name}
      summary={text.summary}
      tip={text.tip}
      level={pattern.level}
      chords={chords}
      chordIndex={playing ? playing.bar % chords.length : 0}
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
      <ol
        className="pr-strum"
        aria-label={t('rhythm.patternAria', { name: text.name, summary: text.summary })}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {pattern.slots.map((s, i) => {
          // La main continue d'osciller : une case vide garde le sens du geste, en pâle.
          const way = s ?? (i % 2 === 0 || pattern.perBeat === 3 ? 'D' : 'U');
          const ghost = !s;
          const label = t(`game-practice.stroke-${s ?? 'none'}`);
          return (
            <li key={i} data-on={playing?.step === i} data-beat={i % pattern.perBeat === 0} data-way={way} data-ghost={ghost}>
              <span className="pr-count">{labels[i]}</span>
              <span className="pr-arrow" role="img" aria-label={label}>
                {ghost && pattern.perBeat === 3 ? '·' : way === 'D' ? '↓' : '↑'}
              </span>
            </li>
          );
        })}
      </ol>
    </PracticeShell>
  );
}
