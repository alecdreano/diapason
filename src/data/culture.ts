import type { L10n } from '@/i18n/locale';

/**
 * Culture guitariste : fiches de guitaristes (Les bases > Culture guitariste).
 * Règles : faits vérifiables seulement (état civil, albums, titres réels) ; jamais de paroles ni de riffs note à note ;
 * un titre est cité tel qu'il s'écrit (non traduit). Les jugements (« pourquoi c'est important ») restent sobres.
 */
export interface Guitarist {
  id: string;
  name: string;
  /** « 1942–1970 », « né en 1975 »… */
  life: L10n;
  origin: L10n;
  styles: L10n;
  /** Une phrase d'accroche (objectif de la leçon). */
  hook: L10n;
  story: L10n<readonly string[]>;
  /** Titres ou albums à écouter, tels qu'écrits. */
  songs: readonly string[];
  /** Précision sur la liste (ex. « albums » quand aucun titre n'est vérifié). */
  songsNote?: L10n;
  why: L10n<readonly string[]>;
  gear?: L10n;
  /** Ce qu'on peut en retenir à la guitare. */
  tip: L10n;
  /** Mots-clés de recherche YouTube (nom + « live » ou titre phare). */
  search: string;
}

/** Les légendes : ceux dont le jeu a changé l'histoire de l'instrument. */
export const LEGENDS: readonly Guitarist[] = [
  {
    id: 'robert-johnson',
    name: 'Robert Johnson',
    life: { fr: 'vers 1911–1938', en: 'c. 1911–1938' },
    origin: { fr: 'Mississippi, États-Unis', en: 'Mississippi, USA' },
    styles: { fr: 'blues du Delta', en: 'Delta blues' },
    hook: {
      fr: 'Comprendre pourquoi une trentaine d’enregistrements ont fondé le blues-rock.',
      en: 'See why about thirty recordings laid the foundations of blues-rock.',
    },
    story: {
      fr: [
        'Bluesman itinérant du Delta du Mississippi, mort très jeune. Il n’a enregistré que lors de deux sessions (San Antonio en 1936, Dallas en 1937), soit à peine une trentaine de morceaux.',
        'Sa vie est entourée de légendes, dont celle d’un pacte avec le diable à un carrefour : un mythe, pas un fait établi. Ce qui est sûr : sa musique a été redécouverte en 1961 avec la réédition « King of the Delta Blues Singers ».',
      ],
      en: [
        'A travelling Delta bluesman who died very young. He recorded in only two sessions (San Antonio in 1936, Dallas in 1937): barely thirty songs.',
        'His life is wrapped in legend, including a deal with the devil at a crossroads: a myth, not an established fact. What is certain is that his music was rediscovered in 1961 with the reissue “King of the Delta Blues Singers”.',
      ],
    },
    songs: ['Cross Road Blues', 'Hellhound on My Trail', 'Love in Vain', 'Come On in My Kitchen', 'Terraplane Blues'],
    why: {
      fr: [
        'Il joue seul une guitare complète : une ligne de basse, un rythme et des phrases qui répondent à la voix, le tout avec un jeu au doigt et au bottleneck.',
        'Eric Clapton, Keith Richards ou Bob Dylan citent son influence : ses grilles et ses riffs sont devenus le vocabulaire du blues-rock.',
      ],
      en: [
        'He plays a whole band on one guitar: a bass line, a rhythm and phrases answering the voice, with fingers and a slide.',
        'Eric Clapton, Keith Richards and Bob Dylan cite his influence: his progressions and riffs became the vocabulary of blues-rock.',
      ],
    },
    tip: {
      fr: 'Écoute comment la guitare « répond » à la voix : chaque fois qu’il s’arrête de chanter, la guitare parle.',
      en: 'Listen to how the guitar “answers” the voice: whenever he stops singing, the guitar speaks.',
    },
    search: 'Robert Johnson Cross Road Blues',
  },
  {
    id: 'django-reinhardt',
    name: 'Django Reinhardt',
    life: { fr: '1910–1953', en: '1910–1953' },
    origin: { fr: 'Belgique, vécu en France', en: 'Born in Belgium, lived in France' },
    styles: { fr: 'jazz manouche', en: 'gypsy jazz' },
    hook: {
      fr: 'Découvrir le guitariste qui a inventé le jazz manouche avec deux doigts valides.',
      en: 'Meet the guitarist who invented gypsy jazz while playing with two working fingers.',
    },
    story: {
      fr: [
        'Né dans une famille manouche, il joue du banjo-guitare et du violon très jeune. En 1928, l’incendie de sa caravane lui brûle gravement la main gauche : l’annulaire et l’auriculaire restent repliés.',
        'Il réinvente son jeu en solo avec l’index et le majeur. En 1934, il fonde à Paris le Quintette du Hot Club de France avec le violoniste Stéphane Grappelli : un quintette de cordes, sans batterie, qui fait école.',
      ],
      en: [
        'Born into a Manouche (Romani) family, he played banjo-guitar and violin as a boy. In 1928 a fire in his caravan badly burned his left hand: the ring and little fingers stayed curled.',
        'He rebuilt his technique, soloing with the index and middle fingers. In 1934 he co-founded the Quintette du Hot Club de France in Paris with violinist Stéphane Grappelli: an all-string quintet with no drums that started a school.',
      ],
    },
    songs: ['Minor Swing', 'Nuages', 'Djangology', 'Douce Ambiance', 'Belleville'],
    why: {
      fr: [
        'Il est l’un des premiers grands solistes de jazz européens et l’un des premiers à imposer la guitare comme instrument soliste du jazz.',
        'Sa « pompe » (rythmique en coups descendants) et son phrasé virtuose définissent le jazz manouche, toujours joué aujourd’hui sur les guitares Selmer-Maccaferri.',
      ],
      en: [
        'He is one of the first great European jazz soloists and one of the first to establish the guitar as a jazz solo instrument.',
        'His “la pompe” rhythm (driving downstrokes) and virtuoso phrasing define gypsy jazz, still played today on Selmer-Maccaferri-style guitars.',
      ],
    },
    gear: {
      fr: 'Guitare Selmer-Maccaferri à ouïe ovale puis en D.',
      en: 'Selmer-Maccaferri guitars, first with an oval sound hole, then D-shaped.',
    },
    tip: {
      fr: 'Écoute « Minor Swing » en suivant seulement la rythmique : le tempo est porté par la guitare d’accompagnement.',
      en: 'Listen to “Minor Swing” following only the rhythm guitar: the groove is carried by the accompanying guitars.',
    },
    search: 'Django Reinhardt Minor Swing',
  },
  {
    id: 'chuck-berry',
    name: 'Chuck Berry',
    life: { fr: '1926–2017', en: '1926–2017' },
    origin: { fr: 'Missouri, États-Unis', en: 'Missouri, USA' },
    styles: { fr: 'rock’n’roll, rhythm and blues', en: 'rock ’n’ roll, rhythm and blues' },
    hook: {
      fr: 'Reconnaître le vocabulaire du rock’n’roll, né sous ses doigts.',
      en: 'Recognise the rock ’n’ roll vocabulary that was born under his fingers.',
    },
    story: {
      fr: [
        'Il enregistre « Maybellene » en 1955 chez Chess Records, à Chicago, et enchaîne les succès : « Roll Over Beethoven », « Rock and Roll Music », « Johnny B. Goode » (1958).',
        'Auteur de ses chansons, il raconte la vie des adolescents américains. Sur scène, il invente le « duck walk » en jouant.',
      ],
      en: [
        'He recorded “Maybellene” in 1955 for Chess Records in Chicago and followed it with hits: “Roll Over Beethoven”, “Rock and Roll Music”, “Johnny B. Goode” (1958).',
        'A songwriter, he told the story of American teenagers. On stage he invented the “duck walk” while playing.',
      ],
    },
    songs: ['Maybellene', 'Roll Over Beethoven', 'Johnny B. Goode', 'Sweet Little Sixteen', 'Rock and Roll Music'],
    why: {
      fr: [
        'Ses introductions en doubles cordes et son rythme de boogie-blues (basse qui « marche » sur deux cordes) sont devenus la grammaire du rock : les Beatles et les Rolling Stones ont repris ses titres.',
        'Il montre qu’un riff court, bien placé, vaut un solo entier.',
      ],
      en: [
        'His double-stop intros and boogie-blues rhythm (a bass that “walks” on two strings) became the grammar of rock: the Beatles and the Rolling Stones covered his songs.',
        'He shows that a short, well-placed riff is worth a whole solo.',
      ],
    },
    tip: {
      fr: 'Joue lentement l’introduction de « Johnny B. Goode » : deux cordes à la fois, tout en glissés et en bends courts.',
      en: 'Play the intro of “Johnny B. Goode” slowly: two strings at a time, all slides and short bends.',
    },
    search: 'Chuck Berry Johnny B. Goode',
  },
  {
    id: 'bb-king',
    name: 'B.B. King',
    life: { fr: '1925–2015', en: '1925–2015' },
    origin: { fr: 'Mississippi, États-Unis', en: 'Mississippi, USA' },
    styles: { fr: 'blues', en: 'blues' },
    hook: {
      fr: 'Apprendre ce qu’un seul vibrato et quelques notes bien choisies peuvent dire.',
      en: 'Learn what a single vibrato and a few well-chosen notes can say.',
    },
    story: {
      fr: [
        'Né dans une famille de métayers du Mississippi, il commence à la radio de Memphis puis enregistre ses premiers succès dans les années 1950. Il passe sa vie en tournée, plus de 200 concerts par an à ses grandes heures.',
        'Il baptise toutes ses guitares « Lucille » (une histoire de bal et d’incendie, racontée par lui-même). Son plus grand succès, « The Thrill Is Gone », sort en 1969.',
      ],
      en: [
        'Born into a family of sharecroppers in Mississippi, he started on Memphis radio and recorded his first hits in the 1950s. He spent his life on tour, playing over 200 shows a year at his peak.',
        'He named all his guitars “Lucille” (a story of a dance hall and a fire, told by himself). His biggest hit, “The Thrill Is Gone”, came out in 1969.',
      ],
    },
    songs: ['The Thrill Is Gone', 'Everyday I Have the Blues', 'Sweet Little Angel', 'Three O’Clock Blues', 'Rock Me Baby'],
    why: {
      fr: [
        'Il joue peu de notes et leur donne tout : un vibrato de la main gauche reconnaissable entre mille, des phrases courtes en dialogue avec sa voix.',
        'Beaucoup de guitaristes de rock et de blues (Clapton, Hendrix, Santana…) disent avoir appris de lui qu’un silence fait partie du solo.',
      ],
      en: [
        'He plays few notes and gives each one everything: a left-hand vibrato recognisable in a second, short phrases in dialogue with his voice.',
        'Many rock and blues guitarists (Clapton, Hendrix, Santana…) say he taught them that silence is part of the solo.',
      ],
    },
    tip: {
      fr: 'Sur une pentatonique, joue trois notes seulement et travaille le vibrato de chacune : c’est son exercice de base.',
      en: 'On a pentatonic scale, play just three notes and work on the vibrato of each: that is his core exercise.',
    },
    search: 'B.B. King The Thrill Is Gone live',
  },
  {
    id: 'jimi-hendrix',
    name: 'Jimi Hendrix',
    life: { fr: '1942–1970', en: '1942–1970' },
    origin: { fr: 'Washington, États-Unis', en: 'Washington, USA' },
    styles: { fr: 'rock, blues, psychédélique', en: 'rock, blues, psychedelic' },
    hook: {
      fr: 'Voir comment un gaucher a réinventé le son de la guitare électrique en quatre ans.',
      en: 'See how one left-hander reinvented the sound of the electric guitar in four years.',
    },
    story: {
      fr: [
        'Gaucher, il joue une guitare de droitier retournée, cordes inversées. Après avoir accompagné des artistes de soul et de rhythm and blues aux États-Unis, il part à Londres en 1966, où le Jimi Hendrix Experience sort « Are You Experienced » en 1967.',
        'Sa carrière dure quatre ans seulement : il joue à Woodstock en 1969 et meurt à Londres en 1970, à 27 ans.',
      ],
      en: [
        'A left-hander, he played a right-handed guitar turned upside down, strings reversed. After backing soul and R&B acts in the US, he moved to London in 1966, where the Jimi Hendrix Experience released “Are You Experienced” in 1967.',
        'His career lasted only four years: he played Woodstock in 1969 and died in London in 1970, aged 27.',
      ],
    },
    songs: ['Purple Haze', 'Hey Joe', 'Little Wing', 'Voodoo Child (Slight Return)', 'All Along the Watchtower'],
    why: {
      fr: [
        'Il fait du larsen, de la pédale wah et de la fuzz de vrais instruments, et joue en même temps rythmique, basse et mélodie, souvent avec le pouce par-dessus le manche.',
        'Son accord « 7♯9 » (celui de « Purple Haze ») est resté son emblème. Sa liberté de jeu ouvre la voie au hard rock et à la guitare psychédélique.',
      ],
      en: [
        'He turned feedback, the wah pedal and fuzz into real instruments, and plays rhythm, bass and melody at once, often with his thumb over the neck.',
        'His “7♯9” chord (the one in “Purple Haze”) became his emblem. His freedom of playing opened the way for hard rock and psychedelic guitar.',
      ],
    },
    gear: {
      fr: 'Fender Stratocaster, amplis Marshall, pédales Fuzz Face et wah.',
      en: 'Fender Stratocaster, Marshall amps, Fuzz Face and wah pedals.',
    },
    tip: {
      fr: 'Écoute « Little Wing » : accords et mélodie se mélangent, la guitare chante elle-même.',
      en: 'Listen to “Little Wing”: chords and melody blend, the guitar sings by itself.',
    },
    search: 'Jimi Hendrix Little Wing',
  },
  {
    id: 'jimmy-page',
    name: 'Jimmy Page',
    life: { fr: 'né en 1944', en: 'born 1944' },
    origin: { fr: 'Angleterre', en: 'England' },
    styles: { fr: 'hard rock, folk, blues', en: 'hard rock, folk, blues' },
    hook: {
      fr: 'Comprendre comment un guitariste de studio est devenu le cerveau de Led Zeppelin.',
      en: 'Understand how a session guitarist became the mastermind behind Led Zeppelin.',
    },
    story: {
      fr: [
        'Guitariste de studio très demandé à Londres dans les années 1960, puis membre des Yardbirds, il fonde Led Zeppelin en 1968 avec Robert Plant, John Paul Jones et John Bonham.',
        'Il est le guitariste, le producteur et le principal arrangeur du groupe : le disque est pour lui un instrument à part entière.',
      ],
      en: [
        'A highly sought-after session guitarist in 1960s London, then a member of the Yardbirds, he formed Led Zeppelin in 1968 with Robert Plant, John Paul Jones and John Bonham.',
        'He was the band’s guitarist, producer and main arranger: the record itself was an instrument for him.',
      ],
    },
    songs: ['Stairway to Heaven', 'Whole Lotta Love', 'Black Dog', 'Kashmir', 'Communication Breakdown'],
    why: {
      fr: [
        'Il mêle riffs lourds, acoustique d’inspiration folk et accordages alternatifs (« Kashmir » est en DADGAD) dans le même groupe, parfois dans le même morceau.',
        'Ses choix de prise de son (placer le micro à distance, utiliser l’ambiance de la salle) ont fait école, tout comme l’archet de violon sur une guitare.',
      ],
      en: [
        'He combines heavy riffs, folk-inspired acoustic playing and alternate tunings (“Kashmir” is in DADGAD) in one band, sometimes in one song.',
        'His recording choices (placing the mic at a distance, using room ambience) set a school, as did playing the guitar with a violin bow.',
      ],
    },
    gear: {
      fr: 'Gibson Les Paul et double manche EDS-1275, Telecaster, guitare acoustique.',
      en: 'Gibson Les Paul and EDS-1275 double-neck, Telecaster, acoustic guitar.',
    },
    tip: {
      fr: 'Pour un guitariste folk : écoute la première partie de « Stairway to Heaven », presque un arpège de fingerstyle.',
      en: 'For a folk guitarist: listen to the first part of “Stairway to Heaven”, almost a fingerstyle arpeggio.',
    },
    search: 'Led Zeppelin Kashmir Jimmy Page',
  },
  {
    id: 'eric-clapton',
    name: 'Eric Clapton',
    life: { fr: 'né en 1945', en: 'born 1945' },
    origin: { fr: 'Angleterre', en: 'England' },
    styles: { fr: 'blues, rock, folk', en: 'blues, rock, folk' },
    hook: {
      fr: 'Suivre un guitariste qui a traversé le blues, le rock et l’acoustique sans perdre son phrasé.',
      en: 'Follow a guitarist who crossed blues, rock and acoustic playing without losing his phrasing.',
    },
    story: {
      fr: [
        'Après les Yardbirds, il rejoint les Bluesbreakers de John Mayall (1966) puis forme Cream avec Jack Bruce et Ginger Baker. Le slogan « Clapton is God » apparaît sur les murs de Londres.',
        'Avec Derek and the Dominos, il enregistre « Layla » (1970). Il revient ensuite à des chansons plus posées, jusqu’à l’album « Unplugged » (1992) et « Tears in Heaven ».',
      ],
      en: [
        'After the Yardbirds he joined John Mayall’s Bluesbreakers (1966), then formed Cream with Jack Bruce and Ginger Baker. The slogan “Clapton is God” appeared on London walls.',
        'With Derek and the Dominos he recorded “Layla” (1970). He later moved to calmer songs, up to the “Unplugged” album (1992) and “Tears in Heaven”.',
      ],
    },
    songs: ['Layla', 'Crossroads (Cream)', 'Sunshine of Your Love', 'White Room', 'Tears in Heaven'],
    why: {
      fr: [
        'Avec une Gibson Les Paul et un ampli Marshall poussé, il invente en 1966 le son gras et chantant du blues-rock britannique.',
        'Il est aussi un des guitaristes qui ont fait connaître les bluesmen américains (Robert Johnson, Freddie King) au grand public.',
      ],
      en: [
        'With a Gibson Les Paul and a cranked Marshall amp he created, in 1966, the fat, singing sound of British blues-rock.',
        'He was also one of the guitarists who introduced American bluesmen (Robert Johnson, Freddie King) to the wider public.',
      ],
    },
    tip: {
      fr: 'Compare « Layla » en version électrique et en version « Unplugged » : même chanson, deux guitares.',
      en: 'Compare “Layla” in its electric version and the “Unplugged” version: same song, two guitars.',
    },
    search: 'Eric Clapton Layla Unplugged',
  },
  {
    id: 'eddie-van-halen',
    name: 'Eddie Van Halen',
    life: { fr: '1955–2020', en: '1955–2020' },
    origin: { fr: 'Pays-Bas, vécu en Californie', en: 'Born in the Netherlands, lived in California' },
    styles: { fr: 'hard rock', en: 'hard rock' },
    hook: {
      fr: 'Découvrir qui a popularisé le tapping à deux mains et le « brown sound ».',
      en: 'Meet the player who popularised two-handed tapping and the “brown sound”.',
    },
    story: {
      fr: [
        'Né aux Pays-Bas dans une famille de musiciens, il grandit en Californie. Le premier album de Van Halen (1978) fait l’effet d’un choc, notamment le solo « Eruption ».',
        'Ses disques suivants restent dans les sommets des ventes (« Jump », « Panama »). Il meurt en 2020.',
      ],
      en: [
        'Born in the Netherlands into a family of musicians, he grew up in California. Van Halen’s first album (1978) hit like a shock, especially the solo “Eruption”.',
        'Later records stayed at the top of the charts (“Jump”, “Panama”). He died in 2020.',
      ],
    },
    songs: ['Eruption', 'Ain’t Talkin’ ’bout Love', 'Panama', 'Jump', 'Hot for Teacher'],
    why: {
      fr: [
        'Il popularise le tapping (frapper les cordes avec la main droite sur le manche) et l’usage spectaculaire du vibrato à levier. Il montre aussi qu’on peut construire son propre instrument : sa « Frankenstrat » est un assemblage bricolé.',
        'Son « brown sound », chaud et saturé, est resté un son de référence.',
      ],
      en: [
        'He popularised tapping (hitting the strings with the right hand on the fretboard) and spectacular whammy-bar use. He also showed you can build your own instrument: his “Frankenstrat” was a handmade hybrid.',
        'His “brown sound”, warm and saturated, stayed a reference.',
      ],
    },
    tip: {
      fr: 'Le tapping est une technique du module Technique : essaie les exercices lents avant d’écouter « Eruption ».',
      en: 'Tapping is a technique in the Technique module: try the slow exercises before listening to “Eruption”.',
    },
    search: 'Eddie Van Halen Eruption',
  },
  {
    id: 'slash',
    name: 'Slash',
    life: { fr: 'né en 1965', en: 'born 1965' },
    origin: { fr: 'Londres, élevé à Los Angeles', en: 'Born in London, raised in Los Angeles' },
    styles: { fr: 'hard rock', en: 'hard rock' },
    hook: {
      fr: 'Comprendre pourquoi un riff et un solo mélodiques ont fait de Guns N’ Roses un groupe mondial.',
      en: 'Understand why a melodic riff and solo made Guns N’ Roses a worldwide band.',
    },
    story: {
      fr: [
        'Né à Londres, il grandit à Los Angeles. Il fonde Guns N’ Roses à la fin des années 1980 : l’album « Appetite for Destruction » (1987) devient l’un des disques de rock les plus vendus.',
        'Après le groupe, il joue avec Velvet Revolver, publie des albums solo et se retrouve avec Guns N’ Roses en 2016.',
      ],
      en: [
        'Born in London, he grew up in Los Angeles. He co-founded Guns N’ Roses in the late 1980s: the album “Appetite for Destruction” (1987) became one of the best-selling rock records.',
        'After the band he played with Velvet Revolver, released solo albums and rejoined Guns N’ Roses in 2016.',
      ],
    },
    songs: ['Sweet Child o’ Mine', 'Welcome to the Jungle', 'Paradise City', 'November Rain', 'Slither (Velvet Revolver)'],
    why: {
      fr: [
        'Il rend le solo de hard rock chantant : des phrases blues-rock, souvent construites sur la pentatonique, que l’on peut fredonner.',
        'Son riff d’introduction de « Sweet Child o’ Mine » est l’un des plus reconnus au monde.',
      ],
      en: [
        'He makes the hard-rock solo singable: blues-rock phrases, often built on the pentatonic scale, that you can hum.',
        'The intro riff of “Sweet Child o’ Mine” is one of the most recognised in the world.',
      ],
    },
    gear: { fr: 'Gibson Les Paul, amplis Marshall.', en: 'Gibson Les Paul, Marshall amps.' },
    tip: {
      fr: 'Le solo de « Sweet Child o’ Mine » se joue surtout sur la pentatonique : c’est un très bon modèle pour travailler la gamme de la section Gammes.',
      en: 'The solo of “Sweet Child o’ Mine” mostly uses the pentatonic scale: a very good model to work on with the Scales section.',
    },
    search: 'Slash Sweet Child o’ Mine solo',
  },
  {
    id: 'joe-satriani',
    name: 'Joe Satriani',
    life: { fr: 'né en 1956', en: 'born 1956' },
    origin: { fr: 'New York, États-Unis', en: 'New York, USA' },
    styles: { fr: 'rock instrumental', en: 'instrumental rock' },
    hook: {
      fr: 'Voir comment un guitariste instrumental a prouvé qu’une mélodie à la guitare peut remplacer la voix.',
      en: 'See how an instrumental guitarist proved that a guitar melody can replace the voice.',
    },
    story: {
      fr: [
        'Il se met à la guitare après la mort de Jimi Hendrix, en 1970. Il devient professeur : Steve Vai et Kirk Hammett font partie de ses élèves.',
        'Son album « Surfing with the Alien » (1987) est un succès rare pour un disque instrumental. Il lance en 1996 la tournée G3, qui réunit trois guitaristes.',
      ],
      en: [
        'He took up the guitar after Jimi Hendrix died in 1970. He became a teacher: Steve Vai and Kirk Hammett were among his students.',
        'His album “Surfing with the Alien” (1987) was a rare hit for an instrumental record. In 1996 he launched the G3 tour, bringing together three guitarists.',
      ],
    },
    songs: ['Surfing with the Alien', 'Always with Me, Always with You', 'Satch Boogie', 'Crystal Planet', 'Flying in a Blue Dream'],
    why: {
      fr: [
        'Ses morceaux ont de vraies mélodies, un couplet, un refrain : la guitare tient le rôle du chanteur. Il y ajoute des techniques avancées (tapping, legato, vibrato à levier) mises au service du morceau.',
        'Il a aussi enseigné à toute une génération : sa pédagogie est aussi importante que son jeu.',
      ],
      en: [
        'His pieces have real melodies, verses and choruses: the guitar takes the singer’s role. He adds advanced techniques (tapping, legato, whammy bar) in service of the song.',
        'He also taught a whole generation: his teaching is as important as his playing.',
      ],
    },
    gear: { fr: 'Guitares Ibanez signature JS.', en: 'Ibanez JS signature guitars.' },
    tip: {
      fr: 'Écoute « Always with Me, Always with You » : une ballade où chaque phrase se chante.',
      en: 'Listen to “Always with Me, Always with You”: a ballad where every phrase can be sung.',
    },
    search: 'Joe Satriani Surfing with the Alien',
  },
  {
    id: 'steve-vai',
    name: 'Steve Vai',
    life: { fr: 'né en 1960', en: 'born 1960' },
    origin: { fr: 'New York, États-Unis', en: 'New York, USA' },
    styles: { fr: 'rock instrumental, fusion', en: 'instrumental rock, fusion' },
    hook: {
      fr: 'Découvrir un guitariste qui a transcrit Frank Zappa à 18 ans avant d’inventer un son très personnel.',
      en: 'Meet a guitarist who transcribed Frank Zappa at 18 before inventing a very personal sound.',
    },
    story: {
      fr: [
        'Élève de Joe Satriani adolescent, il est engagé par Frank Zappa à 18 ans pour transcrire sa musique, puis joue dans son groupe.',
        'Il joue ensuite avec Alcatrazz, David Lee Roth et Whitesnake. Son album solo « Passion and Warfare » (1990) contient « For the Love of God ».',
      ],
      en: [
        'A student of Joe Satriani as a teenager, he was hired by Frank Zappa at 18 to transcribe his music, then played in his band.',
        'He went on to play with Alcatrazz, David Lee Roth and Whitesnake. His solo album “Passion and Warfare” (1990) includes “For the Love of God”.',
      ],
    },
    songs: ['For the Love of God', 'The Attitude Song', 'Tender Surrender', 'Bad Horsie', 'Whispering a Prayer'],
    why: {
      fr: [
        'Il fait de la guitare un instrument d’imagination : sons étranges obtenus au levier et aux effets, rythmes complexes hérités de Zappa, et mélodies très expressives.',
        'Il a aussi popularisé les guitares à 7 cordes dans le rock.',
      ],
      en: [
        'He turns the guitar into an instrument of imagination: strange sounds from the whammy bar and effects, complex rhythms inherited from Zappa, and very expressive melodies.',
        'He also popularised 7-string guitars in rock.',
      ],
    },
    gear: { fr: 'Guitares Ibanez JEM et Universe (7 cordes).', en: 'Ibanez JEM and Universe (7-string) guitars.' },
    tip: {
      fr: 'Écoute « For the Love of God » : un solo qui monte lentement, avec le vibrato comme moteur.',
      en: 'Listen to “For the Love of God”: a solo that builds slowly, with vibrato as the engine.',
    },
    search: 'Steve Vai For the Love of God',
  },
  {
    id: 'yngwie-malmsteen',
    name: 'Yngwie Malmsteen',
    life: { fr: 'né en 1963', en: 'born 1963' },
    origin: { fr: 'Stockholm, Suède', en: 'Stockholm, Sweden' },
    styles: { fr: 'métal néoclassique', en: 'neoclassical metal' },
    hook: {
      fr: 'Entendre ce qui se passe quand Bach et Paganini rencontrent la guitare électrique.',
      en: 'Hear what happens when Bach and Paganini meet the electric guitar.',
    },
    story: {
      fr: [
        'Né à Stockholm, il quitte la Suède à la fin de l’adolescence. Il joue avec Steeler et Alcatrazz aux États-Unis, puis lance sa propre carrière avec l’album « Rising Force » (1984).',
        'Il est depuis un symbole du métal néoclassique.',
      ],
      en: [
        'Born in Stockholm, he left Sweden in his late teens. He played with Steeler and Alcatrazz in the US, then launched his own career with the album “Rising Force” (1984).',
        'He has since been a symbol of neoclassical metal.',
      ],
    },
    songs: ['Far Beyond the Sun', 'Black Star', 'Arpeggios from Hell', 'Rising Force'],
    why: {
      fr: [
        'Il emprunte au baroque et au classique (arpèges, gammes mineures harmoniques, enchaînements d’accords à la Bach) et les joue à très grande vitesse.',
        'Il a ouvert la voie à tout un courant de guitaristes de métal, dont Alexi Laiho, de la sélection du directeur.',
      ],
      en: [
        'He borrows from baroque and classical music (arpeggios, harmonic minor scales, Bach-like chord sequences) and plays them at very high speed.',
        'He opened the way for a whole school of metal guitarists, including Alexi Laiho, in the director’s cut.',
      ],
    },
    gear: {
      fr: 'Fender Stratocaster à touche « scalloped » (creusée entre les frettes).',
      en: 'Fender Stratocaster with a scalloped fretboard (scooped between the frets).',
    },
    tip: {
      fr: 'Travaille la gamme mineure harmonique lentement : c’est le cœur de son vocabulaire.',
      en: 'Practise the harmonic minor scale slowly: it is the heart of his vocabulary.',
    },
    search: 'Yngwie Malmsteen Far Beyond the Sun',
  },
  {
    id: 'eric-johnson',
    name: 'Eric Johnson',
    life: { fr: 'né en 1954', en: 'born 1954' },
    origin: { fr: 'Texas, États-Unis', en: 'Texas, USA' },
    styles: { fr: 'rock instrumental, blues, fusion', en: 'instrumental rock, blues, fusion' },
    hook: {
      fr: 'Découvrir un guitariste réputé pour son son, d’une pureté rare.',
      en: 'Meet a guitarist famous for his tone, of rare purity.',
    },
    story: {
      fr: [
        'Installé à Austin, au Texas, il joue très jeune dans des groupes locaux avant de percer avec l’album « Ah Via Musicom » (1990).',
        'Le titre « Cliffs of Dover » y remporte en 1992 le Grammy Award du meilleur morceau instrumental de rock.',
      ],
      en: [
        'Based in Austin, Texas, he played in local bands at a young age before breaking through with the album “Ah Via Musicom” (1990).',
        'The track “Cliffs of Dover” won the Grammy Award for Best Rock Instrumental Performance in 1992.',
      ],
    },
    songs: ['Cliffs of Dover', 'Trademark', 'Righteous', 'Manhattan'],
    why: {
      fr: [
        'Il est célèbre pour son soin du son : des heures passées sur les cordes, les médiators, les pédales et les amplis. Son jeu mêle rock, blues, jazz et country.',
        'Il montre que le « son » se construit aussi avec la main droite et le toucher, pas seulement avec le matériel.',
      ],
      en: [
        'He is famous for his care of tone: hours spent on strings, picks, pedals and amps. His playing mixes rock, blues, jazz and country.',
        'He shows that “tone” is also built with the right hand and touch, not only with gear.',
      ],
    },
    gear: { fr: 'Fender Stratocaster, amplis Fender et Marshall.', en: 'Fender Stratocaster, Fender and Marshall amps.' },
    tip: {
      fr: 'Écoute « Cliffs of Dover » : même à vitesse élevée, chaque note reste claire et ronde.',
      en: 'Listen to “Cliffs of Dover”: even at speed, every note stays clear and round.',
    },
    search: 'Eric Johnson Cliffs of Dover',
  },
  {
    id: 'marty-friedman',
    name: 'Marty Friedman',
    life: { fr: 'né en 1962', en: 'born 1962' },
    origin: { fr: 'Washington D.C., États-Unis, installé au Japon', en: 'Washington D.C., USA, now based in Japan' },
    styles: { fr: 'métal, rock instrumental', en: 'metal, instrumental rock' },
    hook: {
      fr: 'Découvrir le guitariste de Megadeth, au phrasé très mélodique et influencé par les gammes orientales.',
      en: 'Meet Megadeth’s guitarist, with a very melodic phrasing influenced by Eastern scales.',
    },
    story: {
      fr: [
        'Il joue d’abord dans le groupe Cacophony avec Jason Becker, puis rejoint Megadeth en 1990. Il y reste jusqu’en 2000 : albums « Rust in Peace » (1990) et « Countdown to Extinction » (1992).',
        'Il s’installe au Japon en 2003, où il mène une carrière solo et se fait connaître à la télévision.',
      ],
      en: [
        'He first played in Cacophony with Jason Becker, then joined Megadeth in 1990. He stayed until 2000: albums “Rust in Peace” (1990) and “Countdown to Extinction” (1992).',
        'He moved to Japan in 2003, where he pursues a solo career and became known on television.',
      ],
    },
    songs: ['Tornado of Souls', 'Hangar 18', 'Symphony of Destruction (Megadeth)'],
    why: {
      fr: [
        'Il garde un phrasé très mélodique, souvent inspiré de gammes d’Asie de l’Est, même dans le métal le plus rapide.',
        'Il parle beaucoup de musicalité : jouer vite n’est jamais un but en soi.',
      ],
      en: [
        'He keeps a very melodic phrasing, often drawing on East Asian scales, even in the fastest metal.',
        'He talks a lot about musicality: playing fast is never an end in itself.',
      ],
    },
    tip: {
      fr: 'Écoute le solo de « Tornado of Souls » en l’écoutant comme une chanson : chaque phrase a un début et une fin.',
      en: 'Listen to the “Tornado of Souls” solo as if it were a song: each phrase has a beginning and an end.',
    },
    search: 'Marty Friedman Tornado of Souls solo',
  },
  {
    id: 'carlos-santana',
    name: 'Carlos Santana',
    life: { fr: 'né en 1947', en: 'born 1947' },
    origin: { fr: 'Mexique, vécu à San Francisco', en: 'Born in Mexico, lived in San Francisco' },
    styles: { fr: 'rock latin, blues, fusion', en: 'Latin rock, blues, fusion' },
    hook: {
      fr: 'Écouter comment des notes tenues font chanter la guitare électrique.',
      en: 'Hear how sustained notes make an electric guitar sing.',
    },
    story: {
      fr: [
        'Né au Mexique, installé à San Francisco, il fonde le groupe Santana, qui se fait connaître en 1969 au festival de Woodstock.',
        'Son album « Abraxas » (1970) contient « Black Magic Woman » et « Oye Como Va ». En 1999, « Supernatural » (avec « Smooth ») lui offre un nouveau public.',
      ],
      en: [
        'Born in Mexico and settled in San Francisco, he formed the band Santana, which came to fame at Woodstock in 1969.',
        'His album “Abraxas” (1970) holds “Black Magic Woman” and “Oye Como Va”. In 1999, “Supernatural” (with “Smooth”) gave him a new audience.',
      ],
    },
    songs: ['Black Magic Woman', 'Oye Como Va', 'Samba Pa Ti', 'Evil Ways', 'Smooth'],
    why: {
      fr: [
        'Il fait entendre en rock les rythmes latins (percussions, congas) et des mélodies longues, très chantées, appuyées sur des notes soutenues.',
        'Son vibrato et son legato sont immédiatement reconnaissables : un son personnel avant tout.',
      ],
      en: [
        'He brought Latin rhythms (percussion, congas) into rock, with long, vocal melodies built on sustained notes.',
        'His vibrato and legato are instantly recognisable: above all, a personal sound.',
      ],
    },
    tip: {
      fr: 'Écoute « Samba Pa Ti » : une mélodie simple, longue, où chaque note est tenue jusqu’au bout.',
      en: 'Listen to “Samba Pa Ti”: a simple, long melody where every note is held to the end.',
    },
    search: 'Santana Samba Pa Ti',
  },
  {
    id: 'paco-de-lucia',
    name: 'Paco de Lucía',
    life: { fr: '1947–2014', en: '1947–2014' },
    origin: { fr: 'Algésiras, Espagne', en: 'Algeciras, Spain' },
    styles: { fr: 'flamenco, jazz', en: 'flamenco, jazz' },
    hook: {
      fr: 'Voir comment un guitariste a ouvert le flamenco au jazz et au monde.',
      en: 'See how one guitarist opened flamenco up to jazz and the world.',
    },
    story: {
      fr: [
        'Né à Algésiras, il enregistre son premier disque à 14 ans. Son morceau « Entre dos aguas » (1973) devient un succès populaire inattendu pour un guitariste de flamenco.',
        'En 1981, il enregistre « Friday Night in San Francisco » avec John McLaughlin et Al Di Meola, un disque de guitare acoustique devenu mythique.',
      ],
      en: [
        'Born in Algeciras, he recorded his first album at 14. His piece “Entre dos aguas” (1973) became an unexpected popular hit for a flamenco guitarist.',
        'In 1981 he recorded “Friday Night in San Francisco” with John McLaughlin and Al Di Meola, a legendary acoustic guitar record.',
      ],
    },
    songs: ['Entre dos aguas', 'Almoraima', 'La Barrosa', 'Río Ancho', 'Friday Night in San Francisco (album)'],
    why: {
      fr: [
        'Il fait entrer au flamenco des harmonies de jazz et d’autres instruments (le cajón y est souvent attribué à son ensemble) sans jamais perdre le « compás », la pulsation du flamenco.',
        'Sa technique de main droite (picado, rasgueado) et sa vitesse restent des références.',
      ],
      en: [
        'He brought jazz harmonies and other instruments into flamenco (the cajón is often credited to his ensemble) without ever losing the “compás”, flamenco’s pulse.',
        'His right-hand technique (picado, rasgueado) and speed remain references.',
      ],
    },
    tip: {
      fr: 'Écoute « Entre dos aguas » en comptant la pulsation : même quand ça va vite, le compás ne bouge pas.',
      en: 'Listen to “Entre dos aguas” counting the pulse: even when it goes fast, the compás never moves.',
    },
    search: 'Paco de Lucía Entre dos aguas',
  },
  {
    id: 'chet-atkins',
    name: 'Chet Atkins',
    life: { fr: '1924–2001', en: '1924–2001' },
    origin: { fr: 'Tennessee, États-Unis', en: 'Tennessee, USA' },
    styles: { fr: 'country, fingerstyle', en: 'country, fingerstyle' },
    hook: {
      fr: 'Découvrir le guitariste qui a fait de la basse au pouce un art.',
      en: 'Discover the guitarist who made the thumb-played bass line an art.',
    },
    story: {
      fr: [
        'Né dans le Tennessee, il apprend en écoutant la radio et s’inspire du jeu de Merle Travis. Il s’installe à Nashville, joue sur d’innombrables disques et devient producteur chez RCA.',
        'On l’appelle « Mr. Guitar ». Ses disques en solo (« Mr. Sandman », « Yakety Axe ») sont devenus des classiques.',
      ],
      en: [
        'Born in Tennessee, he learned from the radio and drew on Merle Travis’s playing. He settled in Nashville, played on countless records and became a producer at RCA.',
        'Nicknamed “Mr. Guitar”, his solo records (“Mr. Sandman”, “Yakety Axe”) became classics.',
      ],
    },
    songs: ['Mr. Sandman', 'Yakety Axe', 'Windy and Warm', 'Jerry’s Breakdown'],
    why: {
      fr: [
        'Il perfectionne le jeu au pouce et aux doigts : une basse régulière au pouce pendant que les doigts jouent mélodie et accompagnement.',
        'Tous les fingerpickers actuels, de Tommy Emmanuel aux guitaristes folk, viennent d’une certaine façon de cette école.',
      ],
      en: [
        'He perfected thumb-and-fingers playing: a steady thumb bass while the fingers play melody and accompaniment.',
        'Today’s fingerpickers, from Tommy Emmanuel to folk guitarists, all come in some way from this school.',
      ],
    },
    tip: {
      fr: 'Travaille d’abord un arpège avec basse alternée au pouce : c’est la base de son jeu et de toute la section Arpèges.',
      en: 'Start by working on an arpeggio with an alternating thumb bass: it is the base of his playing and of the whole Arpeggios section.',
    },
    search: 'Chet Atkins Mr. Sandman',
  },
  {
    id: 'david-gilmour',
    name: 'David Gilmour',
    life: { fr: 'né en 1946', en: 'born 1946' },
    origin: { fr: 'Angleterre', en: 'England' },
    styles: { fr: 'rock progressif', en: 'progressive rock' },
    hook: {
      fr: 'Apprendre à écouter l’espace entre les notes, et pas seulement les notes.',
      en: 'Learn to listen to the space between the notes, not only the notes.',
    },
    story: {
      fr: [
        'Il rejoint Pink Floyd en 1968 pour remplacer Syd Barrett, puis devient la voix et la guitare du groupe sur des albums comme « The Dark Side of the Moon » (1973) et « Wish You Were Here » (1975).',
        'Les solos de « Comfortably Numb » (« The Wall », 1979) sont souvent cités parmi les plus beaux du rock.',
      ],
      en: [
        'He joined Pink Floyd in 1968 to replace Syd Barrett, then became the voice and guitar of the band on albums such as “The Dark Side of the Moon” (1973) and “Wish You Were Here” (1975).',
        'The solos on “Comfortably Numb” (“The Wall”, 1979) are often ranked among the finest in rock.',
      ],
    },
    songs: ['Comfortably Numb', 'Time', 'Shine On You Crazy Diamond', 'Wish You Were Here', 'Money'],
    why: {
      fr: [
        'Il joue peu de notes, longues, avec de grands bends et un delay qui prolonge chaque phrase : le contraire de la vitesse.',
        'Son jeu montre qu’un solo peut être une mélodie qu’on pourrait chanter.',
      ],
      en: [
        'He plays few, long notes, with big bends and a delay that stretches each phrase: the opposite of speed.',
        'His playing shows that a solo can be a melody you could sing.',
      ],
    },
    tip: {
      fr: 'Essaie de chanter le solo de « Comfortably Numb » : si tu peux le chanter, tu l’as compris.',
      en: 'Try singing the solo of “Comfortably Numb”: if you can sing it, you understand it.',
    },
    search: 'David Gilmour Comfortably Numb',
  },
];

/** « La sélection du directeur » : des guitaristes vivants ou récents, choisis par l'auteur de l'application. */
export const DIRECTORS_CUT: readonly Guitarist[] = [
  {
    id: 'john-butler',
    name: 'John Butler',
    life: { fr: 'né en 1975', en: 'born 1975' },
    origin: { fr: 'Californie, élevé en Australie-Occidentale', en: 'Born in California, raised in Western Australia' },
    styles: { fr: 'blues, folk, roots, rock', en: 'blues, folk, roots, rock' },
    hook: {
      fr: 'Découvrir « Ocean », un instrumental de plus de dix minutes, joué sur une guitare à 12 cordes en accordage ouvert.',
      en: 'Discover “Ocean”, an instrumental of over ten minutes, played on a 12-string guitar in open tuning.',
    },
    story: {
      fr: [
        'Né aux États-Unis, il grandit à Pinjarra, en Australie-Occidentale. Il joue d’abord dans la rue à Fremantle puis fonde le John Butler Trio en 1998.',
        'Le groupe devient l’un des plus populaires d’Australie : les albums « Sunrise Over Sea » (2004), « Grand National » (2007) et « April Uprising » (2010) atteignent la première place des ventes dans son pays.',
        '« Ocean » est un long instrumental, souvent joué en concert, dont les versions filmées sont devenues virales sur Internet.',
      ],
      en: [
        'Born in the US, he grew up in Pinjarra, Western Australia. He first busked in Fremantle, then founded the John Butler Trio in 1998.',
        'The band became one of Australia’s most popular: the albums “Sunrise Over Sea” (2004), “Grand National” (2007) and “April Uprising” (2010) reached number one at home.',
        '“Ocean” is a long instrumental, often played live, whose filmed versions went viral online.',
      ],
    },
    songs: ['Ocean', 'Zebra', 'Funky Tonight', 'Better Than', 'Treat Yo Mama'],
    why: {
      fr: [
        'Il joue seul comme un groupe : basse, rythmique et mélodie sur la même guitare, aux ongles, en accordage ouvert, et il frappe aussi le corps de l’instrument.',
        '« Ocean » se joue en open C (do-sol-do-sol-do-mi, de la corde grave à l’aiguë), souvent avec un capo en 4 : il sonne alors en mi. Sa guitare est une Maton sur mesure à cordes doublées (11 cordes d’après plusieurs sources).',
      ],
      en: [
        'He plays alone like a band: bass, rhythm and melody on one guitar, with his nails, in open tunings, and he also taps the body of the instrument.',
        '“Ocean” is played in open C (C-G-C-G-C-E, low to high), often with a capo on the 4th fret, so it sounds in E. His guitar is a custom Maton with doubled strings (11 strings, according to several sources).',
      ],
    },
    gear: { fr: 'Maton sur mesure à cordes doublées, dobro, banjo.', en: 'Custom Maton with doubled strings, dobro, banjo.' },
    tip: {
      fr: 'Écoute « Ocean » en entier : une seule guitare, une montée de tension sur douze minutes. Tu peux essayer l’accordage open C avec ta propre guitare.',
      en: 'Listen to “Ocean” in full: one guitar, tension building over twelve minutes. You can try the open C tuning on your own guitar.',
    },
    search: 'John Butler Ocean live',
  },
  {
    id: 'john-mayer',
    name: 'John Mayer',
    life: { fr: 'né en 1977', en: 'born 1977' },
    origin: { fr: 'Connecticut, États-Unis', en: 'Connecticut, USA' },
    styles: { fr: 'pop, blues, folk rock', en: 'pop, blues, folk rock' },
    hook: {
      fr: 'Voir comment un auteur-compositeur est devenu l’un des meilleurs guitaristes de blues de sa génération.',
      en: 'See how a singer-songwriter became one of the best blues guitarists of his generation.',
    },
    story: {
      fr: [
        'Il quitte le Berklee College of Music pour jouer à Atlanta. « Room for Squares » (2001) le fait connaître comme auteur-compositeur à la guitare acoustique.',
        'Au milieu des années 2000, il se tourne vers le blues : John Mayer Trio (2005), puis « Continuum » (2006), couronné de plusieurs Grammy Awards. Depuis 2015, il joue aussi avec Dead & Company.',
      ],
      en: [
        'He left Berklee College of Music to play in Atlanta. “Room for Squares” (2001) made his name as an acoustic singer-songwriter.',
        'In the mid-2000s he turned to blues: John Mayer Trio (2005), then “Continuum” (2006), which won several Grammy Awards. Since 2015 he has also played with Dead & Company.',
      ],
    },
    songs: ['Your Body Is a Wonderland', 'No Such Thing', 'Daughters', 'Gravity', 'Slow Dancing in a Burning Room'],
    why: {
      fr: [
        'Il rend la pop à guitare plus exigeante : sous une chanson simple, un vrai jeu de blues (Stevie Ray Vaughan, Freddie King, B.B. King cités comme influences).',
        'C’est un excellent exemple de guitariste qui joue accords, remplissages et solo dans la même chanson.',
      ],
      en: [
        'He raised the bar for guitar pop: under a simple song, real blues playing (Stevie Ray Vaughan, Freddie King and B.B. King are cited as influences).',
        'He is a great example of a guitarist who plays chords, fills and solo in the same song.',
      ],
    },
    gear: { fr: 'Fender Stratocaster, guitares acoustiques Martin.', en: 'Fender Stratocaster, Martin acoustic guitars.' },
    tip: {
      fr: 'Écoute « Gravity » en suivant les petites phrases qu’il glisse entre les accords.',
      en: 'Listen to “Gravity” following the small phrases he slips between the chords.',
    },
    search: 'John Mayer Gravity live',
  },
  {
    id: 'alan-gogoll',
    name: 'Alan Gogoll',
    life: { fr: 'né en 1988', en: 'born 1988' },
    origin: { fr: 'Tasmanie, Australie', en: 'Tasmania, Australia' },
    styles: { fr: 'fingerstyle acoustique', en: 'acoustic fingerstyle' },
    hook: {
      fr: 'Entendre les « bell harmonics », des harmoniques jouées à deux mains qui sonnent comme des clochettes.',
      en: 'Hear the “bell harmonics”: two-handed harmonics that sound like little bells.',
    },
    story: {
      fr: [
        'Il commence à 5 ans sur une guitare classique trouvée dans un grenier, prend quelques années de cours, puis devient autodidacte. Il vit de sa musique depuis ses vingt ans environ.',
        'Une vidéo où il joue environ mille harmoniques en moins de quatre-vingt-dix secondes a fait le tour d’Internet. Il remporte le Furch Guitars International Guitar Competition en 2019.',
      ],
      en: [
        'He started at 5 on a classical guitar found in an attic, took a few years of lessons, then taught himself. He has lived off his music since around the age of twenty.',
        'A video where he plays about a thousand harmonics in under ninety seconds went around the web. He won the Furch Guitars International Guitar Competition in 2019.',
      ],
    },
    songs: ['Mulberry Mouse', 'Apricot Eyes', 'Bell Harmonics', 'Owl’s Friend', 'Friendly Elephants'],
    why: {
      fr: [
        'Il fait des harmoniques artificielles, normalement un effet ponctuel, un langage mélodique complet joué avec les deux mains : les notes s’enchaînent comme un carillon.',
        'Il raconte avoir mis au point sa technique après une blessure à un doigt de la main gauche.',
      ],
      en: [
        'He turns artificial harmonics, normally a one-off effect, into a complete melodic language played with both hands: notes follow each other like a chime.',
        'He says he developed his technique after injuring a finger of his left hand.',
      ],
    },
    tip: {
      fr: 'Commence par les harmoniques naturelles (frettes 12, 7 et 5) : c’est la porte d’entrée de tout ce qu’il fait.',
      en: 'Start with natural harmonics (12th, 7th and 5th frets): they are the gateway to everything he does.',
    },
    search: 'Alan Gogoll Bell Harmonics',
  },
  {
    id: 'alexi-laiho',
    name: 'Alexi Laiho',
    life: { fr: '1979–2020', en: '1979–2020' },
    origin: { fr: 'Espoo, Finlande', en: 'Espoo, Finland' },
    styles: { fr: 'death metal mélodique', en: 'melodic death metal' },
    hook: {
      fr: 'Découvrir un guitariste de métal formé au violon, aux riffs entre métal et musique classique.',
      en: 'Discover a metal guitarist trained on violin, with riffs between metal and classical music.',
    },
    story: {
      fr: [
        'Il commence par le violon à 7 ans puis la guitare à 11 ans. En 1993, il fonde Children of Bodom avec le batteur Jaska Raatikainen. Il en est le chanteur, le guitariste soliste et le compositeur principal.',
        'Albums marquants : « Something Wild » (1997), « Hatebreeder » (1999), « Follow the Reaper » (2000), « Blooddrunk » (2008), « Hexed » (2019). Il meurt en décembre 2020.',
      ],
      en: [
        'He started on violin at 7 and guitar at 11. In 1993 he founded Children of Bodom with drummer Jaska Raatikainen. He was the singer, lead guitarist and main composer.',
        'Key albums: “Something Wild” (1997), “Hatebreeder” (1999), “Follow the Reaper” (2000), “Blooddrunk” (2008), “Hexed” (2019). He died in December 2020.',
      ],
    },
    songs: ['Downfall', 'Hate Me!', 'You’re Better Off Dead!', 'Needled 24/7', 'Blooddrunk'],
    why: {
      fr: [
        'Il mêle vitesse, gammes néoclassiques (mineure harmonique) et nappes de clavier, avec Yngwie Malmsteen et Steve Vai parmi ses influences cités.',
        'Ses guitares ESP en forme de « V » (modèles Sawtooth, puis Hexed et Ripped en 2021) sont devenues emblématiques du groupe.',
      ],
      en: [
        'He mixes speed, neoclassical scales (harmonic minor) and keyboard layers, with Yngwie Malmsteen and Steve Vai among his cited influences.',
        'His V-shaped ESP guitars (Sawtooth models, then Hexed and Ripped in 2021) became emblematic of the band.',
      ],
    },
    gear: {
      fr: 'Guitares ESP signature en V (Sawtooth, Hexed, Ripped) ; auparavant des Jackson.',
      en: 'Signature ESP V-shaped guitars (Sawtooth, Hexed, Ripped); earlier, Jackson guitars.',
    },
    tip: {
      fr: 'Pour un guitariste folk : travaille lentement la gamme mineure harmonique, la base de beaucoup de ses riffs.',
      en: 'For a folk guitarist: practise the harmonic minor scale slowly, the base of many of his riffs.',
    },
    search: 'Children of Bodom Alexi Laiho Downfall',
  },
  {
    id: 'andre-nieri',
    name: 'André Nieri',
    life: { fr: 'né dans les années 1980', en: 'born in the 1980s' },
    origin: { fr: 'Brésil', en: 'Brazil' },
    styles: { fr: 'fusion, rock instrumental', en: 'fusion, instrumental rock' },
    hook: {
      fr: 'Découvrir un guitariste brésilien de fusion, connu pour ses vidéos de « playthrough ».',
      en: 'Meet a Brazilian fusion guitarist known for his playthrough videos.',
    },
    story: {
      fr: [
        'Guitariste brésilien de jazz-rock et de fusion, il s’est fait connaître sur Internet grâce à des vidéos où il joue ses morceaux de bout en bout.',
        'Guitar World le qualifie de virtuose brésilien et le cite à propos de collaborations avec le batteur Virgil Donati.',
      ],
      en: [
        'A Brazilian jazz-rock and fusion guitarist, he made his name online with videos where he plays his pieces from start to finish.',
        'Guitar World calls him a Brazilian virtuoso and mentions collaborations with drummer Virgil Donati.',
      ],
    },
    songs: [],
    songsNote: {
      fr: 'Cherche ses vidéos de playthrough : on y suit le jeu des deux mains.',
      en: 'Look up his playthrough videos: you can follow both hands.',
    },
    why: {
      fr: [
        'Il illustre la fusion moderne : un jeu rapide et précis qui garde un phrasé de jazz. Je n’ai pas pu vérifier davantage de détails sur son parcours.',
      ],
      en: [
        'He illustrates modern fusion: fast, precise playing that keeps a jazz phrasing. I could not verify further details of his career.',
      ],
    },
    tip: {
      fr: 'Ralentis ses vidéos à 0,5× pour voir où se placent les doigts.',
      en: 'Slow his videos down to 0.5× to see where the fingers go.',
    },
    search: 'André Nieri guitar playthrough',
  },
  {
    id: 'mateus-asato',
    name: 'Mateus Asato',
    life: { fr: 'né dans les années 1990', en: 'born in the 1990s' },
    origin: { fr: 'Campo Grande, Brésil', en: 'Campo Grande, Brazil' },
    styles: { fr: 'pop, soul, jazz-rock', en: 'pop, soul, jazz-rock' },
    hook: {
      fr: 'Voir comment les réseaux sociaux peuvent lancer la carrière d’un guitariste.',
      en: 'See how social media can launch a guitarist’s career.',
    },
    story: {
      fr: [
        'Né à Campo Grande, au Brésil, il étudie au Musicians Institute de Los Angeles. Ses vidéos sur Instagram lui valent plus d’un million d’abonnés.',
        'Il part en tournée avec Tori Kelly et Jessie J, et donne des clinics en Asie. Suhr lui a consacré des guitares signature.',
      ],
      en: [
        'Born in Campo Grande, Brazil, he studied at the Musicians Institute in Los Angeles. His Instagram videos brought him over a million followers.',
        'He toured with Tori Kelly and Jessie J and gives clinics in Asia. Suhr has made signature guitars for him.',
      ],
    },
    songs: [],
    songsNote: {
      fr: 'Cherche ses reprises et improvisations en vidéo : on y entend toute son approche.',
      en: 'Look up his video covers and improvisations: they show his whole approach.',
    },
    why: {
      fr: [
        'Il mêle accords, mélodies simples et un jeu très expressif de pop et de soul : une bonne leçon pour qui joue des accords et veut les rendre plus musicaux.',
      ],
      en: [
        'He mixes chords, simple melodies and very expressive pop and soul playing: a good lesson for anyone who plays chords and wants to make them more musical.',
      ],
    },
    gear: {
      fr: 'Guitares signature Suhr (type Telecaster, manche en érable).',
      en: 'Suhr signature guitars (Telecaster-style, maple neck).',
    },
    tip: {
      fr: 'Observe comment il fait chanter une phrase simple, avec un son clair et beaucoup de dynamique.',
      en: 'Notice how he makes a simple phrase sing, with a clean tone and plenty of dynamics.',
    },
    search: 'Mateus Asato guitar',
  },
  {
    id: 'matteo-mancuso',
    name: 'Matteo Mancuso',
    life: { fr: 'né en 1996', en: 'born 1996' },
    origin: { fr: 'Palerme, Sicile', en: 'Palermo, Sicily' },
    styles: { fr: 'jazz fusion, rock instrumental', en: 'jazz fusion, instrumental rock' },
    hook: {
      fr: 'Découvrir un guitariste électrique qui joue sans médiator, aux doigts.',
      en: 'Meet an electric guitarist who plays without a pick, with his fingers.',
    },
    story: {
      fr: [
        'Il commence à 10 ans avec son père, guitariste professionnel, et joue en public dès 11 ans. En 2017, il obtient une bourse pour Berklee après le festival Umbria Jazz.',
        'Son premier album, « The Journey » (2023), contient notamment « Silkroad ». Il joue aussi la reprise de « Havona » de Jaco Pastorius.',
      ],
      en: [
        'He started at 10 with his father, a professional guitarist, and played in public at 11. In 2017 he earned a Berklee scholarship after the Umbria Jazz festival.',
        'His first album, “The Journey” (2023), includes “Silkroad”. He also plays a cover of Jaco Pastorius’s “Havona”.',
      ],
    },
    songs: ['Silkroad', 'Havona', 'The Journey (album)'],
    why: {
      fr: [
        'Il joue à l’électrique sans médiator, avec l’index et le majeur, à la manière du classique ou du flamenco : une attaque très différente et un phrasé très fluide.',
        'Steve Vai a dit de lui qu’il était l’avenir de la guitare électrique.',
      ],
      en: [
        'He plays electric without a pick, with index and middle fingers, in the manner of classical or flamenco: a very different attack and a very fluid phrasing.',
        'Steve Vai has called him the future of electric guitar.',
      ],
    },
    gear: { fr: 'Guitare signature Yamaha Revstar.', en: 'Yamaha Revstar signature guitar.' },
    tip: {
      fr: 'Essaie de jouer une mélodie simple avec les doigts sur une guitare électrique : tu sentiras la différence d’attaque.',
      en: 'Try playing a simple melody with your fingers on an electric guitar: you will feel the different attack.',
    },
    search: 'Matteo Mancuso Silkroad',
  },
  {
    id: 'guthrie-govan',
    name: 'Guthrie Govan',
    life: { fr: 'né en 1971', en: 'born 1971' },
    origin: { fr: 'Essex, Angleterre', en: 'Essex, England' },
    styles: { fr: 'rock progressif, fusion', en: 'progressive rock, fusion' },
    hook: {
      fr: 'Découvrir le guitariste des Aristocrats, réputé pour son phrasé et son sens harmonique.',
      en: 'Meet the guitarist of The Aristocrats, known for his phrasing and harmonic sense.',
    },
    story: {
      fr: [
        'Guitariste anglais remarqué dès 1993, il a joué avec Asia, Steven Wilson et Hans Zimmer, et a signé des livres d’enseignement.',
        'The Aristocrats est un trio instrumental formé avec le bassiste Bryan Beller et le batteur Marco Minnemann : albums « The Aristocrats » (2011), « Culture Clash » (2013), « Tres Caballeros » (2015)…',
      ],
      en: [
        'An English guitarist noticed in 1993, he has played with Asia, Steven Wilson and Hans Zimmer, and has written teaching books.',
        'The Aristocrats is an instrumental trio formed with bassist Bryan Beller and drummer Marco Minnemann: albums “The Aristocrats” (2011), “Culture Clash” (2013), “Tres Caballeros” (2015)…',
      ],
    },
    songs: ['Sweaty Knockers (The Aristocrats)', 'Culture Clash (The Aristocrats)', 'Erotic Cakes (album)'],
    why: {
      fr: [
        'Il est cité pour sa maîtrise de l’harmonie, du phrasé et du groove, et pour la musicalité de son jeu, malgré sa technique.',
        'En trio, la guitare est à la fois lead, accords et mélodie : une très bonne école d’écoute.',
      ],
      en: [
        'He is cited for his command of harmony, phrasing and groove, and for the musicality of his playing despite his technique.',
        'In a trio, the guitar is lead, chords and melody all at once: a very good ear-training school.',
      ],
    },
    gear: { fr: 'Guitare signature Charvel.', en: 'Charvel signature guitar.' },
    tip: {
      fr: 'Écoute comment il change de gamme au milieu d’une phrase sans casser le flux.',
      en: 'Listen to how he changes scale in the middle of a phrase without breaking the flow.',
    },
    search: 'The Aristocrats Guthrie Govan Sweaty Knockers',
  },
  {
    id: 'julian-lage',
    name: 'Julian Lage',
    life: { fr: 'né en 1987', en: 'born 1987' },
    origin: { fr: 'Californie, États-Unis', en: 'California, USA' },
    styles: { fr: 'jazz, americana', en: 'jazz, americana' },
    hook: {
      fr: 'Écouter un jazz sur Telecaster, mêlé de blues et de folk américain.',
      en: 'Listen to jazz on a Telecaster, mixed with blues and American folk.',
    },
    story: {
      fr: [
        'Enfant prodige, il joue aux Grammy Awards à 12 ans. Il rejoint le Stanford Jazz Workshop à 15 ans et enregistre avec le vibraphoniste Gary Burton.',
        'Il se fait connaître ensuite sous son nom : « Sounding Point » (2009), « Arclight » (2016), « Modern Lore » (2018), « Squint » (2021), « Speak to Me » (2024). Il joue aussi en duo avec Nels Cline et Chris Eldridge.',
      ],
      en: [
        'A child prodigy, he played at the Grammy Awards at 12. He joined the Stanford Jazz Workshop at 15 and recorded with vibraphonist Gary Burton.',
        'He then made his name under his own name: “Sounding Point” (2009), “Arclight” (2016), “Modern Lore” (2018), “Squint” (2021), “Speak to Me” (2024). He also plays in duo with Nels Cline and Chris Eldridge.',
      ],
    },
    songs: ['Arclight (album)', 'Modern Lore (album)', 'Squint (album)', 'Speak to Me (album)'],
    songsNote: { fr: 'Albums à écouter en entier.', en: 'Albums worth hearing in full.' },
    why: {
      fr: [
        'Il montre qu’un jeu très technique peut rester simple et mélodique : un son propre, presque sans effets, très souvent en trio.',
        'Il parle de la Telecaster comme d’un instrument « très vrai ».',
      ],
      en: [
        'He shows that very technical playing can stay simple and melodic: a clean tone, almost no effects, very often in a trio.',
        'He describes the Telecaster as a very “true” instrument.',
      ],
    },
    gear: {
      fr: 'Telecaster (dont une Fender de 1954) ; guitare creuse Collings signature.',
      en: 'Telecasters (including a 1954 Fender); Collings signature hollow-body.',
    },
    tip: {
      fr: 'Remarque comment il joue des phrases simples, avec un son clair et presque sans effets.',
      en: 'Notice how he plays simple phrases with a clean tone and almost no effects.',
    },
    search: 'Julian Lage Telecaster live',
  },
  {
    id: 'eric-gales',
    name: 'Eric Gales',
    life: { fr: 'né en 1974', en: 'born 1974' },
    origin: { fr: 'Memphis, États-Unis', en: 'Memphis, USA' },
    styles: { fr: 'blues rock, hard rock, soul', en: 'blues rock, hard rock, soul' },
    hook: {
      fr: 'Découvrir un bluesman gaucher qui joue une guitare de droitier à l’envers.',
      en: 'Meet a left-handed bluesman who plays a right-handed guitar upside down.',
    },
    story: {
      fr: [
        'Enfant prodige de Memphis, il signe chez Elektra en 1990 et reçoit un prix de « meilleure nouveauté » de Guitar World en 1991. Son frère aîné, Little Jimmy King, lui apprend ses premiers riffs.',
        'Il remporte le prix de « Blues Rock Artist of the Year » aux Blues Music Awards en 2019 et 2020. Son album « Crown » (2022) lui vaut une nomination aux Grammys.',
      ],
      en: [
        'A Memphis child prodigy, he signed with Elektra in 1990 and won Guitar World’s “Best New Talent” in 1991. His older brother, Little Jimmy King, taught him his first riffs.',
        'He won “Blues Rock Artist of the Year” at the Blues Music Awards in 2019 and 2020. His album “Crown” (2022) earned him a Grammy nomination.',
      ],
    },
    songs: ['I Want My Crown (avec Joe Bonamassa)', 'Picture of a Thousand Faces (album)', 'The Bookends (album)', 'Crown (album)'],
    why: {
      fr: [
        'Il joue une guitare de droitier retournée (cordes graves en bas), comme Hendrix. Son jeu est puissant et expressif, entre blues et hard rock.',
        'Il laisse respirer ses phrases : de longues notes tenues, suivies de silences.',
      ],
      en: [
        'He plays a right-handed guitar turned upside down (bass strings at the bottom), like Hendrix. His playing is powerful and expressive, between blues and hard rock.',
        'He lets his phrases breathe: long held notes followed by silences.',
      ],
    },
    tip: {
      fr: 'Écoute son phrasé de blues : il tient les notes et laisse parler les silences.',
      en: 'Listen to his blues phrasing: he holds notes and lets the silences speak.',
    },
    search: 'Eric Gales live blues',
  },
  {
    id: 'pierre-danel',
    name: 'Pierre Danel',
    life: { fr: 'guitariste en activité', en: 'active guitarist' },
    origin: { fr: 'France', en: 'France' },
    styles: { fr: 'métal progressif', en: 'progressive metal' },
    hook: {
      fr: 'Découvrir un guitariste français de métal progressif, à la technique très propre.',
      en: 'Meet a French progressive-metal guitarist with very clean technique.',
    },
    story: {
      fr: [
        'Guitariste français formé à l’American School of Music de Paris (composition, arrangement, ingénierie du son). Il cofonde Kadinja en 2013 : albums « Ascendancy » (2017) et « DNA » (2019).',
        'Il rejoint ensuite Novelists en 2023 (album « CODA »).',
      ],
      en: [
        'A French guitarist trained at the American School of Music in Paris (composition, arranging, sound engineering). He co-founded Kadinja in 2013: albums “Ascendancy” (2017) and “DNA” (2019).',
        'He then joined Novelists in 2023 (album “CODA”).',
      ],
    },
    songs: ['Ascendancy (Kadinja, album)', 'DNA (Kadinja, album)', 'CODA (Novelists, album)'],
    songsNote: { fr: 'Albums à écouter en entier.', en: 'Albums worth hearing in full.' },
    why: {
      fr: ['Il représente la scène française du métal moderne : un jeu fluide et précis, sur des guitares Vola, en 6 ou 7 cordes.'],
      en: ['He represents the French modern-metal scene: fluid, precise playing on Vola guitars, in 6 or 7 strings.'],
    },
    gear: { fr: 'Guitares signature Vola Vasti (6 et 7 cordes).', en: 'Vola Vasti signature guitars (6 and 7 strings).' },
    tip: {
      fr: 'Écoute un morceau en suivant seulement la guitare rythmique : c’est elle qui structure le morceau.',
      en: 'Listen to a track following only the rhythm guitar: it is what structures the piece.',
    },
    search: 'Pierre Danel Kadinja guitar',
  },
];
