import { useState } from 'react';
import { playNote } from '@/audio/engine';
import { getVoice } from '@/audio/voice';
import type { RhythmPattern } from '@/data/grooves';
import { slotLabels } from '@/data/strumPatterns';
import type { Level } from '@/data/levels';
import { useI18n } from '@/i18n';
import { voicingMidi } from '@/theory';
import { useEmbed } from './kit/embed';
import { PracticeSettings } from './PracticeSettings';
import { PracticeShell } from './PracticeShell';
import { StrumTab } from './StrumTab';
import {
  type DrawnChord,
  drawStyleChords,
  drawPattern,
  strumStartBpm,
  RHYTHM_PATTERNS,
  guitarVoice,
  holdSlots,
  slotMs,
} from './practiceLogic';
import { usePracticePlayer } from './usePracticePlayer';
import { usePracticeSettings } from './usePracticeSettings';

function draw(level: Level, previous?: { pattern: string; chords: readonly DrawnChord[] }) {
  const pattern = drawPattern(RHYTHM_PATTERNS, level, Math.random, previous?.pattern);
  return { pattern, chords: drawStyleChords(level, pattern.style, Math.random, previous?.chords) };
}

/** Un coup sur les cordes : accentué plus fort, étouffé très court. */
function strum(chord: DrawnChord, pattern: RhythmPattern, at: number, mark: 'D' | 'U', delay: number, holdMs: number) {
  const down = mark === 'D';
  const muted = pattern.mutes.has(at);
  const accent = pattern.accents.has(at);
  const gain = accent ? 1 : down && at % pattern.perBeat === 0 ? 0.75 : down ? 0.6 : 0.45;
  // Coup resserré quand le suivant arrive vite, pour que les accords restent lisibles.
  const gap = muted ? 0.006 : Math.min(down ? 0.018 : 0.012, holdMs / 14000);
  const voice = guitarVoice(getVoice());
  const notes = voicingMidi(chord.voicing).sort((a, b) => (down ? a - b : b - a));
  notes.forEach((m, i) =>
    playNote(m, {
      voice,
      delay: delay + i * gap,
      gain: muted ? gain * 0.8 : gain,
      cutMs: muted ? Math.min(45, holdMs) : Math.max(30, holdMs - i * gap * 1000),
    }),
  );
}

/** Rythme : une rythmique tirée selon le niveau, le sens du médiator case par case, clic ou batterie. */
export function RhythmGame() {
  const { t, locale } = useI18n();
  const embedded = useEmbed() !== null; // en séance : un seul motif, au niveau de l'utilisateur
  const settings = usePracticeSettings('rhythm');
  const [round, setRound] = useState(() => draw(embedded ? settings.userLevel : settings.level));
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
      const at = (bar % pattern.bars) * pattern.beats * pattern.perBeat + step;
      const mark = pattern.slots[at];
      const perBar = pattern.beats * pattern.perBeat;
      const holdMs = holdSlots(pattern.slots, at, perBar) * slotMs(tempo, pattern.perBeat);
      if (mark) strum(chords[bar % chords.length]!, pattern, at, mark, delay, holdMs);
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
  const perBar = pattern.beats * pattern.perBeat;
  const labels = slotLabels(pattern.beats, pattern.perBeat, locale);
  const now = player.now;
  const playing = now && now.bar >= 0 ? now : null;
  const strokes = pattern.slots
    .map((m, i) => {
      if (!m) return t('game-practice.stroke-none');
      const way = t(`game-practice.stroke-${m}`);
      if (pattern.mutes.has(i)) return `${way}, ${t('game-practice.muted')}`;
      return pattern.accents.has(i) ? `${way}, ${t('game-practice.accent')}` : way;
    })
    .join(' ; ');
  return (
    <PracticeShell
      name={text.name}
      summary={text.summary}
      tip={text.tip}
      level={pattern.level}
      chords={chords}
      compact={pattern.bars > 1}
      chordIndex={playing ? playing.bar % chords.length : 0}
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
      <StrumTab
        pattern={pattern}
        labels={labels}
        active={playing ? (playing.bar % pattern.bars) * perBar + playing.step : null}
        ariaLabel={`${t('rhythm.patternAria', { name: text.name, summary: text.summary })} : ${strokes}`}
      />
      {(pattern.mutes.size > 0 || pattern.accents.size > 0) && <p className="pr-legend">{t('game-practice.legend')}</p>}
    </PracticeShell>
  );
}
