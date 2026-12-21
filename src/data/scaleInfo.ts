import type { ScaleId } from '@/theory';

/** Texte pédagogique par gamme. */
export const SCALE_INFO: Record<ScaleId, { use: string; tip: string }> = {
  pentatonicMinor: {
    use: 'La gamme des solos rock et blues. Cinq notes seulement : presque impossible de « tomber à côté » sur une grille en mineur.',
    tip: 'Apprends d’abord la boîte 1 (celle où la fondamentale est sous ton index sur la corde grave), puis relie les boîtes voisines.',
  },
  pentatonicMajor: {
    use: 'Le son country, folk et pop. Mêmes notes que la pentatonique mineure trois demi-tons plus bas : une seule forme, deux couleurs.',
    tip: 'Pour jouer en Do majeur, joue la forme de La pentatonique mineure : ce sont exactement les mêmes notes.',
  },
  major: {
    use: 'La gamme de référence : « do ré mi fa sol la si do ». C’est d’elle que viennent les accords d’une tonalité.',
    tip: 'Repère les demi-tons (mi–fa et si–do) : ils donnent à la gamme majeure son identité.',
  },
  naturalMinor: {
    use: 'La gamme des morceaux tristes, sombres ou épiques. C’est la gamme majeure jouée à partir de sa 6ᵉ note.',
    tip: 'Elle contient les mêmes notes que la majeure relative (3 demi-tons plus haut) : La mineur = Do majeur.',
  },
  dorian: {
    use: 'Un mineur plus lumineux que le mineur naturel (sa sixte est majeure) : funk, jazz, rock — « Oye Como Va », « Scarborough Fair ».',
    tip: 'Joue la gamme majeure à partir de sa 2ᵉ note : Ré dorien = les notes de Do majeur, en commençant par Ré.',
  },
  phrygian: {
    use: 'Un mineur sombre à la couleur espagnole, grâce à sa seconde mineure collée à la fondamentale.',
    tip: 'Mi phrygien = les notes de Do majeur en commençant par Mi. Alterne Mi et Fa pour entendre toute la couleur.',
  },
  lydian: {
    use: 'Un majeur rêveur et lumineux, grâce à sa quarte augmentée : musiques de film, rock planant.',
    tip: 'Fa lydien = les notes de Do majeur en commençant par Fa. Insiste sur le Si (la quarte augmentée).',
  },
  mixolydian: {
    use: 'Un majeur « blues-rock » (sa septième est mineure) : celle de l’accord de septième dominante.',
    tip: 'Sol mixolydien = les notes de Do majeur en commençant par Sol. Idéal sur un accord de septième.',
  },
  locrian: {
    use: 'Le mode le plus instable (quinte diminuée) : on le rencontre sur l’accord demi-diminué, rarement comme tonalité.',
    tip: 'Si locrien = les notes de Do majeur en commençant par Si. Surtout un mode d’étude.',
  },
  harmonicMinor: {
    use: 'La mineure naturelle avec une septième majeure : elle donne un accord de dominante tendu (Mi majeur en La mineur). Sons classique et oriental.',
    tip: 'Repère l’écart d’un ton et demi entre la 6ᵉ et la 7ᵉ note : c’est sa signature.',
  },
  blues: {
    use: 'La pentatonique mineure + la « blue note » (quinte diminuée) qui donne le côté bluesy.',
    tip: 'Ne t’arrête pas sur la blue note : passe-y rapidement ou glisse vers la note voisine.',
  },
};
