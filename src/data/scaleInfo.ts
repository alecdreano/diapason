import type { L10n } from '@/i18n/locale';
import type { ScaleId } from '@/theory';

/** Texte pédagogique par gamme (français / anglais). */
export const SCALE_INFO: Record<ScaleId, { use: L10n; tip: L10n }> = {
  pentatonicMinor: {
    use: {
      fr: 'La gamme des solos rock et blues. Cinq notes seulement : presque impossible de « tomber à côté » sur une grille en mineur.',
      en: 'The scale of rock and blues solos. Only five notes, so it is almost impossible to hit a “wrong” note over a minor chord progression.',
    },
    tip: {
      fr: 'Apprends d’abord la boîte 1 (celle où la fondamentale est sous ton index sur la corde grave), puis relie les boîtes voisines.',
      en: 'Learn box 1 first (the one where the root sits under your index finger on the low string), then link up the neighbouring boxes.',
    },
  },
  pentatonicMajor: {
    use: {
      fr: 'Le son country, folk et pop. Mêmes notes que la pentatonique mineure trois demi-tons plus bas : une seule forme, deux couleurs.',
      en: 'The country, folk and pop sound. Same notes as the minor pentatonic three semitones lower: one shape, two colours.',
    },
    tip: {
      fr: 'Pour jouer en Do majeur, joue la forme de La pentatonique mineure : ce sont exactement les mêmes notes.',
      en: 'To play in C major, use the A minor pentatonic shape: they are exactly the same notes.',
    },
  },
  major: {
    use: {
      fr: 'La gamme de référence : « do ré mi fa sol la si do ». C’est d’elle que viennent les accords d’une tonalité.',
      en: 'The reference scale: “do re mi fa sol la ti do”. The chords of a key are built from it.',
    },
    tip: {
      fr: 'Repère les demi-tons (mi–fa et si–do) : ils donnent à la gamme majeure son identité.',
      en: 'Spot the semitones (E–F and B–C): they give the major scale its identity.',
    },
  },
  naturalMinor: {
    use: {
      fr: 'La gamme des morceaux tristes, sombres ou épiques. C’est la gamme majeure jouée à partir de sa 6ᵉ note.',
      en: 'The scale of sad, dark or epic songs. It is the major scale played from its 6th note.',
    },
    tip: {
      fr: 'Elle contient les mêmes notes que la majeure relative (3 demi-tons plus haut) : La mineur = Do majeur.',
      en: 'It has the same notes as its relative major (3 semitones higher): A minor = C major.',
    },
  },
  dorian: {
    use: {
      fr: 'Un mineur plus lumineux que le mineur naturel (sa sixte est majeure) : funk, jazz, rock — « Oye Como Va », « Scarborough Fair ».',
      en: 'A minor sound brighter than natural minor (its sixth is major): funk, jazz, rock, as in “Oye Como Va” and “Scarborough Fair”.',
    },
    tip: {
      fr: 'Joue la gamme majeure à partir de sa 2ᵉ note : Ré dorien = les notes de Do majeur, en commençant par Ré.',
      en: 'Play the major scale from its 2nd note: D Dorian = the notes of C major, starting on D.',
    },
  },
  phrygian: {
    use: {
      fr: 'Un mineur sombre à la couleur espagnole, grâce à sa seconde mineure collée à la fondamentale.',
      en: 'A dark minor with a Spanish flavour, thanks to its minor second sitting right above the root.',
    },
    tip: {
      fr: 'Mi phrygien = les notes de Do majeur en commençant par Mi. Alterne Mi et Fa pour entendre toute la couleur.',
      en: 'E Phrygian = the notes of C major starting on E. Alternate E and F to hear the full colour.',
    },
  },
  lydian: {
    use: {
      fr: 'Un majeur rêveur et lumineux, grâce à sa quarte augmentée : musiques de film, rock planant.',
      en: 'A dreamy, bright major thanks to its raised fourth: film music, atmospheric rock.',
    },
    tip: {
      fr: 'Fa lydien = les notes de Do majeur en commençant par Fa. Insiste sur le Si (la quarte augmentée).',
      en: 'F Lydian = the notes of C major starting on F. Lean on the B (the raised fourth).',
    },
  },
  mixolydian: {
    use: {
      fr: 'Un majeur « blues-rock » (sa septième est mineure) : celle de l’accord de septième dominante.',
      en: 'A “blues-rock” major (its seventh is flat): the scale of the dominant seventh chord.',
    },
    tip: {
      fr: 'Sol mixolydien = les notes de Do majeur en commençant par Sol. Idéal sur un accord de septième.',
      en: 'G Mixolydian = the notes of C major starting on G. Ideal over a seventh chord.',
    },
  },
  locrian: {
    use: {
      fr: 'Le mode le plus instable (quinte diminuée) : on le rencontre sur l’accord demi-diminué, rarement comme tonalité.',
      en: 'The most unstable mode (diminished fifth): you meet it over the half-diminished chord, rarely as a key.',
    },
    tip: {
      fr: 'Si locrien = les notes de Do majeur en commençant par Si. Surtout un mode d’étude.',
      en: 'B Locrian = the notes of C major starting on B. Mostly a study mode.',
    },
  },
  harmonicMinor: {
    use: {
      fr: 'La mineure naturelle avec une septième majeure : elle donne un accord de dominante tendu (Mi majeur en La mineur). Sons classique et oriental.',
      en: 'Natural minor with a major seventh: it gives a tense dominant chord (E major in A minor). A classical and Middle-Eastern sound.',
    },
    tip: {
      fr: 'Repère l’écart d’un ton et demi entre la 6ᵉ et la 7ᵉ note : c’est sa signature.',
      en: 'Listen for the step of a tone and a half between the 6th and 7th notes: that is its signature.',
    },
  },
  blues: {
    use: {
      fr: 'La pentatonique mineure + la « blue note » (quinte diminuée) qui donne le côté bluesy.',
      en: 'The minor pentatonic plus the “blue note” (flat fifth) that gives it its bluesy edge.',
    },
    tip: {
      fr: 'Ne t’arrête pas sur la blue note : passe-y rapidement ou glisse vers la note voisine.',
      en: 'Don’t park on the blue note: pass through it quickly or slide to the neighbouring note.',
    },
  },
};
