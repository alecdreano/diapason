/**
 * Version anglaise des textes de `songs.ts` (parties, conseils, notes, exceptions, styles).
 * Les titres et les artistes sont des noms propres : ils ne sont pas traduits. Les accords entre
 * accolades (« {G} ») sont remplacés par la notation choisie, comme dans la version française.
 * Aucune parole, aucun riff.
 */
export interface SongEn {
  /** Nom de chaque section, par id de section. */
  sections: Readonly<Record<string, string>>;
  /** Mot sur la rythmique (si le morceau en a un en français). */
  strumText?: string;
  simplified?: string;
  note: string;
  /** Justification de chaque accord hors tonalité, par symbole (mêmes clés que le français). */
  exceptions?: Readonly<Record<string, string>>;
}

const BOSSA_STRUM = 'Bossa: bass on the beats, chords on the off-beats.';
const BLOCK_STRUM = 'Block chords on the beats.';

export const SONGS_EN: Readonly<Record<string, SongEn>> = {
  'no-woman-no-cry': {
    sections: { loop: 'Loop (verse and chorus)' },
    strumText: 'The chords land on the off-beats.',
    simplified: 'The passing {G}/{B} is played as {G}.',
    note: `The whole song runs on this loop; one bar per chord. Check it by ear.`,
  },
  'knockin-on-heavens-door': {
    sections: { loop: 'Verse and chorus' },
    simplified: '{Am7} is played as {Am}.',
    note: 'G and D share the first bar (two beats each); the exact split of the beats is one to check by ear.',
  },
  zombie: {
    sections: { loop: 'Verse and chorus' },
    simplified: '{D}/{F#} is played as {D}.',
    note: 'The same four-bar loop from start to finish; one chord per bar. Check it by ear.',
  },
  'a-horse-with-no-name': {
    sections: { loop: 'Verse' },
    strumText: 'Mute the low strings slightly with the palm of your hand.',
    simplified: 'The second chord, a D with F♯ in the bass, is played as {D}; the ninth-chord variations in the chorus are not given.',
    note: 'Two chords alternating, one bar each; the chorus is not detailed.',
  },
  'louie-louie': {
    sections: { loop: 'Loop' },
    note: 'The four-bar loop serves for the whole song; one bar per chord. Check it by ear.',
    exceptions: { Em: 'Minor v chord borrowed from the parallel mode (A mixolydian / minor): a rock classic.' },
  },
  'wild-thing': {
    sections: { loop: 'Verse' },
    note: 'The intro riff is not given; one bar per chord. Check it by ear.',
  },
  'stand-by-me': {
    sections: { loop: 'Loop (whole song)' },
    note: 'The I – vi – IV – V progression runs through the whole song; with the capo on 2, you play the {G}, {Em}, {C}, {D} shapes.',
  },
  'let-it-be': {
    sections: { verse: 'Verse', chorus: 'Chorus' },
    simplified: 'The passing chords ({C}/{E}, {Dm7}) and the seventh variations are left out; bridge and solo are not given.',
    note: 'Two chords per bar (two beats each); the small additions vary between published versions.',
  },
  'brown-eyed-girl': {
    sections: { verse: 'Verse', bridge: 'Bridge', chorus: 'Chorus' },
    simplified: 'The last chord of the bridge is played as {D7}; in some versions it is a plain {D}.',
    note: 'Each part is repeated a varying number of times; the length of the transitional D7 changes between published versions.',
  },
  'with-or-without-you': {
    sections: { loop: 'Verse and chorus' },
    simplified: 'The inversions ({D}/{A}, {G}/{D}) are played as plain chords; the bridge is not given.',
    note: 'One bar per chord. Check it by ear; the B minor is played as a barre chord.',
  },
  creep: {
    sections: { loop: 'Verse' },
    simplified: 'The passing suspended chords are left out; chorus and bridge are not detailed.',
    note: 'The four-bar loop is the basis of the verse; some published versions end the loop on G, so check it by ear.',
    exceptions: {
      B: 'Secondary dominant: B major is the V of E minor (the vi), and brings in a D♯ that is foreign to the scale.',
      Cm: 'Borrowed from the minor mode: the minor iv (C minor) replaces the major IV, the famous “dark turn”.',
    },
  },
  wonderwall: {
    sections: { loop: 'Intro and verse' },
    simplified: 'Pre-chorus and chorus are not given (published versions disagree): only the verse loop.',
    note: 'With the capo on 2, you play the {Em7}, {G}, {Dsus4}, {A7sus4} shapes; one bar per chord. Check it by ear.',
    exceptions: {
      Esus4: 'Suspension of the VII (E): a colour chord, not a chord of the scale.',
      B7sus4: 'Suspension of the IV (B) with the seventh: a colour chord, not a chord of the scale.',
    },
  },
  'hotel-california': {
    sections: { verse: 'Verse' },
    simplified: 'The enriched variants ({Aadd9}, {E9}, {Em7}) are played as {A}, {E}, {Em}; chorus and solo are not given.',
    note: 'With the capo on 2, you play the {Am}, {E7}, {G}, {D}, {F}, {C}, {Dm}, {E7} shapes; one bar per chord. Check it by ear.',
    exceptions: {
      'F♯7': 'Dominant (V7) of the harmonic minor: it leads to B minor thanks to the leading note A♯.',
      E: 'E major in place of the minor iv (E minor): a Dorian colour, common in this style.',
    },
  },
  'country-roads': {
    sections: { verse: 'Verse', chorus: 'Chorus' },
    simplified: 'The variations (inversions, sevenths) are not given; bridge not detailed.',
    note: 'With the capo on 2, you play the {G}, {Em}, {D}, {C} shapes in the verse and {G}, {D}, {Em}, {C} in the chorus; one bar per chord. Check it by ear.',
  },
  'bad-moon-rising': {
    sections: { verse: 'Verse', chorus: 'Chorus' },
    simplified: 'The possible seventh on the A is played as a plain chord.',
    note: 'A and G share a bar (two beats each); the length of the chorus varies between published versions.',
  },
  gloria: {
    sections: { loop: 'Loop' },
    note: 'Three chords in a loop; some published versions add a passing {Em}, ignored here. Check it by ear.',
    exceptions: { D: 'The ♭VII chord (D): D major does not belong to E major, a classic Mixolydian rock colour.' },
  },
  'hey-jude': {
    sections: { verse: 'Verse' },
    simplified: 'The passing chords and the suspensions are left out; bridge and finale are not given.',
    note: 'The seventh chord is played as {C} or {C7} depending on the published version; one bar per chord. Check it by ear.',
  },
  'rock-around-the-clock': {
    sections: { blues: '12-bar blues' },
    note: 'A classic 12-bar blues (I – IV – V); the tempo is approximate, so check it by ear.',
  },
  'johnny-b-goode': {
    sections: { blues: '12-bar blues' },
    note: '12-bar blues in B♭: with the capo on 1, you play the {A}, {D}, {E} shapes. The intro riff is not given; the tempo is approximate.',
  },
  'hound-dog': {
    sections: { blues: '12-bar blues' },
    simplified: 'The blues seventh chords (I7, IV7, V7) are played as plain chords.',
    note: 'A classic 12-bar blues; some editions write every chord as a seventh. The tempo is approximate, so check it by ear.',
  },
  'sweet-home-chicago': {
    sections: { blues: '12-bar blues' },
    simplified: 'The blues seventh chords (I7, IV7, V7) are played as plain chords.',
    note: '12-bar blues; the last bar (a turnaround on {B}) varies between versions. The usual key for covers; the tempo is approximate.',
  },
  'so-what': {
    sections: { a: 'A (played twice)', b: 'B', a2: 'A (return)' },
    strumText: 'Block chords on the beats, with plenty of space.',
    note: '32-bar AABA form: 16 bars of {Dm7}, 8 of {E♭m7}, 8 of {Dm7} (Dorian mode). The tempo is a guide.',
    exceptions: { 'E♭m7': 'A chord a semitone above the tonic (♭II): the slide that is the signature of the piece.' },
  },
  'autumn-leaves': {
    sections: { a: 'A section (played twice)' },
    strumText: 'Block chords on the beats, comping style.',
    simplified: 'The altered dominants (7♭9) are played as plain sevenths.',
    note: 'Only the A section is given (a run of ii – V – I in B♭ major, then in G minor); the bridge follows, depending on the edition. The usual key for jazz players; the tempo is a guide.',
    exceptions: {
      D7: 'Dominant (V7) of the harmonic minor: it leads to G minor thanks to the leading note F♯.',
    },
  },
  'blue-bossa': {
    sections: { theme: 'Theme (16 bars)' },
    strumText: BOSSA_STRUM,
    simplified: 'The altered dominants (7♭9) are played as plain sevenths.',
    note: 'The last bar is a turnaround ({Dm7♭5} {G7}) leading back to the theme; some editions write {Cm7} over the last two bars. The tempo is a guide.',
    exceptions: {
      G7: 'Dominant (V7) of the harmonic minor: it leads to C minor thanks to the leading note B♮.',
      'E♭m7': 'The ii of a passing ii – V – I in D♭ major: a chord foreign to C minor.',
      'A♭7': 'The V7 of a passing ii – V – I in D♭ major: a dominant foreign to C minor.',
      'D♭maj7': 'A major ♭II chord, the arrival point of the passing ii – V – I in D♭: a typical bossa colour.',
    },
  },
  'all-of-me': {
    sections: { a: 'First half (16 bars)' },
    strumText: 'Block chords on the beats, one chord every two bars.',
    note: 'Only the first half (16 bars) is given: the chords usually last two bars. The second half varies between editions. The tempo is a guide.',
    exceptions: {
      E7: 'Secondary dominant (V of A minor): the G♯ it contains is foreign to C major.',
      A7: 'Secondary dominant (V of D minor): the C♯ it contains is foreign to C major.',
      D7: 'Secondary dominant (V of G): the F♯ it contains is foreign to C major.',
    },
  },
  'take-the-a-train': {
    sections: { a: 'A section (played three times)' },
    strumText: BLOCK_STRUM,
    simplified: 'The original D7♭5 (or 7♯11) is played as a plain seventh.',
    note: 'Only the A section is given (32-bar AABA form); the bridge is left out. The tempo is a guide.',
    exceptions: {
      C6: 'A sixth chord (I6): it replaces the major I; the sixth (A) is a colour of the chord, not a foreign chord.',
      D7: 'A II7 chord (secondary dominant of G): its F♯ is the Lydian signature of the piece.',
    },
  },
  'fly-me-to-the-moon': {
    sections: { a: 'Opening (8 bars)' },
    strumText: 'Block chords on the beats, or a light bossa.',
    simplified: 'The altered dominants (7♭9) are played as plain sevenths; the turnaround back to the top is left out.',
    note: 'Only the first eight bars (the famous chain of fifths) are given; the rest varies between editions. The tempo is a guide.',
    exceptions: {
      E7: 'Dominant (V7) of A minor: it contains the G♯, the leading note of the harmonic minor.',
    },
  },
  'tune-up': {
    sections: { theme: 'Theme (16 bars)' },
    strumText: BLOCK_STRUM,
    note: 'Three ii – V – I progressions descending by a tone (D, C, B♭); the end of the theme (repeat or turnaround) varies between editions. The tempo is a guide.',
    exceptions: {
      Cmaj7: 'Passing ii – V – I in C: a downward modulation of a tone, outside D major.',
      Dm7: 'The ii of the passing cadence in C: a chord foreign to D major.',
      G7: 'The V of the passing cadence in C: a dominant foreign to D major.',
      Cm7: 'The ii of the passing cadence in B♭: a chord foreign to D major.',
      F7: 'The V of the passing cadence in B♭: a dominant foreign to D major.',
      'B♭maj7': 'Passing I in B♭: a downward modulation of a tone, outside D major.',
    },
  },
  'satin-doll': {
    sections: { a: 'A section (played twice)' },
    strumText: 'Block chords, two chords per bar.',
    simplified: 'Any ninth chords are played as sevenths.',
    note: 'Only the A section is given (AABA form); two chords share each bar. The tempo is a guide.',
    exceptions: {
      A7: 'Secondary dominant (V of D minor): the C♯ it contains is foreign to C major.',
      D7: 'Secondary dominant (V of G): the F♯ it contains is foreign to C major.',
      'A♭m7': 'A borrowed chord (the ii of G♭): the chromatic approach that descends towards C.',
      'D♭7': 'Tritone substitution for G7: D♭7 replaces G7 and descends by a semitone to C.',
      C6: 'A sixth chord (I6): it replaces the major I; the sixth is a colour, not a foreign chord.',
    },
  },
  misty: {
    sections: { a: 'A section (8 bars)' },
    strumText: 'Ballad: sustained chords, one or two per bar.',
    note: 'Only the A section is given; the bridge and the ending vary between editions. Original key (E♭); the ballad tempo is a guide.',
    exceptions: {
      'A♭m7': 'A chord borrowed from the minor (minor iv): the melancholy colour typical of the piece.',
      'B♭m7': 'The ii chord of A♭: the start of a ii – V leaving the key of E♭ major.',
      C7: 'Secondary dominant (V of F minor): the E♮ it contains is foreign to E♭ major.',
      'D♭7': 'A “back-door” dominant (♭VII7): it resolves down a tone to E♭ major.',
      'E♭7': 'Secondary dominant (V of A♭): its minor seventh (D♭) is foreign to E♭ major.',
    },
  },
  'girl-from-ipanema': {
    sections: { a: 'A section (8 bars)' },
    strumText: BOSSA_STRUM,
    note: 'Only the A section is given (the last bar leads back through {G♭7} before the repeat); the modulating bridge is left out. The tempo is a guide.',
    exceptions: {
      G7: 'Secondary dominant (II7, the V of C): the B♮ it contains is foreign to F major.',
      'G♭7': 'A chromatic passing chord (♭II7): it slides a semitone down to F, a signature bossa colour.',
    },
  },
};
