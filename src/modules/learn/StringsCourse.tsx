import { gaugeLabel, milsToMm, setsOf } from '@/data/courseStrings';
import { useI18n } from '@/i18n';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, GoTo } from './blocks';
import { ClassicalKnotFigure, GaugeFigure, PinBridgeFigure, PostWindingFigure, StringSectionsFigure } from './figures/strings';

/** Millimètres avec la virgule en français, le point en anglais. */
const useMm = () => {
  const { locale } = useI18n();
  return (mils: number) => {
    const s = milsToMm(mils).toFixed(2);
    return locale === 'fr' ? s.replace('.', ',') : s;
  };
};

const GaugeRows = ({ family }: { family: 'acoustic' | 'electric' }) => {
  const { t } = useI18n();
  const mm = useMm();
  return (
    <SymbolTable
      head={[t('learn-strings.gauge.table.set'), t('learn-strings.gauge.table.strings'), t('learn-strings.gauge.table.brief')]}
      rows={setsOf(family).map((s) => [
        s.name,
        `${gaugeLabel(s)}  (${s.mils.join(' · ')})`,
        t('learn-strings.gauge.table.brief-text', { a: mm(s.mils[0]), b: mm(s.mils[5]) }),
      ])}
    />
  );
};

/** Tableau à trois colonnes dont les cellules sont les clés `<prefix>.rN.a|b|c`. */
function KeyedTable({ prefix, head, count }: { prefix: string; head: string; count: number }) {
  const { t } = useI18n();
  return (
    <SymbolTable
      head={[t(`${head}.1`), t(`${head}.2`), t(`${head}.3`)]}
      rows={Array.from(
        { length: count },
        (_, i) => [1, 2, 3].map((c) => t(`${prefix}.r${i + 1}.${'abc'[c - 1]}`)) as unknown as [string, string, string],
      )}
    />
  );
}

function FamiliesLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-strings.families.intro')}</p>
      <Figure caption={t('learn-strings.families.fig.cap')}>
        <StringSectionsFigure />
      </Figure>
      <KeyedTable prefix="learn-strings.families" head="learn-strings.families.head" count={6} />
      <p>{tr('learn-strings.families.flat')}</p>
      <p>{tr('learn-strings.families.life')}</p>
      <Callout title={t('learn-strings.families.warn.title')}>
        <p>{tr('learn-strings.families.warn')}</p>
      </Callout>
      <p>{t('learn-strings.families.electric')}</p>
    </>
  );
}

function GaugeLesson() {
  const { t, tr } = useI18n();
  const mm = useMm();
  return (
    <>
      <p>{tr('learn-strings.gauge.intro', { mm: mm(10) })}</p>
      <Figure caption={t('learn-strings.gauge.fig.cap')}>
        <GaugeFigure />
      </Figure>
      <h3>{t('learn-strings.gauge.acoustic')}</h3>
      <GaugeRows family="acoustic" />
      <h3>{t('learn-strings.gauge.electric')}</h3>
      <GaugeRows family="electric" />
      <p className="legend-text">{t('learn-strings.gauge.note')}</p>
      <h3>{t('learn-strings.gauge.classical')}</h3>
      <p>{tr('learn-strings.gauge.classical.text')}</p>
      <SymbolTable
        head={[t('learn-strings.gauge.effect.head.1'), t('learn-strings.gauge.effect.head.2'), t('learn-strings.gauge.effect.head.3')]}
        rows={[1, 2, 3].map(
          (n) =>
            [
              t(`learn-strings.gauge.effect.${n}.a`),
              t(`learn-strings.gauge.effect.${n}.b`),
              t(`learn-strings.gauge.effect.${n}.c`),
            ] as const,
        )}
      />
      <Callout title={t('learn-strings.gauge.start.title')}>
        <ul>
          <li>{tr('learn-strings.gauge.start.1')}</li>
          <li>{tr('learn-strings.gauge.start.2')}</li>
          <li>{tr('learn-strings.gauge.start.3')}</li>
        </ul>
        <p>{t('learn-strings.gauge.start.note')}</p>
      </Callout>
    </>
  );
}

function ChooseLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{t('learn-strings.choose.intro')}</p>
      <KeyedTable prefix="learn-strings.choose" head="learn-strings.choose.head" count={8} />
      <Callout title={t('learn-strings.choose.rule.title')}>
        <p>{tr('learn-strings.choose.rule')}</p>
      </Callout>
      <p>{t('learn-strings.choose.outro')}</p>
    </>
  );
}

function WhenLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{t('learn-strings.when.intro')}</p>
      <ul>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <li key={n}>{tr(`learn-strings.when.${n}`)}</li>
        ))}
      </ul>
      <p>{t('learn-strings.when.rule')}</p>
      <Callout title={t('learn-strings.when.last.title')}>
        <ul>
          <li>{t('learn-strings.when.last.1')}</li>
          <li>{tr('learn-strings.when.last.2')}</li>
          <li>{t('learn-strings.when.last.3')}</li>
          <li>{t('learn-strings.when.last.4')}</li>
        </ul>
      </Callout>
    </>
  );
}

function AcousticLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-strings.acoustic.intro')}</p>
      <h3>{t('learn-strings.acoustic.s1.h')}</h3>
      <p>{tr('learn-strings.acoustic.s1')}</p>
      <h3>{t('learn-strings.acoustic.s2.h')}</h3>
      <Photo id="bridgePins" caption={t('learn-strings.acoustic.photo')} />
      <Figure caption={t('learn-strings.acoustic.fig.pin')}>
        <PinBridgeFigure />
      </Figure>
      <ul>
        <li>{t('learn-strings.acoustic.s2.1')}</li>
        <li>{tr('learn-strings.acoustic.s2.2')}</li>
        <li>{t('learn-strings.acoustic.s2.3')}</li>
      </ul>
      <h3>{t('learn-strings.acoustic.s3.h')}</h3>
      <Figure caption={t('learn-strings.acoustic.fig.post')}>
        <PostWindingFigure />
      </Figure>
      <ul>
        <li>{tr('learn-strings.acoustic.s3.1')}</li>
        <li>{tr('learn-strings.acoustic.s3.2')}</li>
        <li>{t('learn-strings.acoustic.s3.3')}</li>
      </ul>
      <h3>{t('learn-strings.acoustic.s4.h')}</h3>
      <ul>
        <li>{tr('learn-strings.acoustic.s4.1')}</li>
        <li>{tr('learn-strings.acoustic.s4.2')}</li>
        <li>{tr('learn-strings.acoustic.s4.3')}</li>
      </ul>
      <VideoLinks
        items={[
          { label: t('learn-strings.acoustic.video.1.label'), query: t('learn-strings.acoustic.video.1.query') },
          { label: t('learn-strings.acoustic.video.2.label'), query: t('learn-strings.acoustic.video.2.query') },
        ]}
      />
    </>
  );
}

function ClassicalLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-strings.classical.intro')}</p>
      <Photo id="classicalBridge" caption={t('learn-strings.classical.photo')} />
      <Figure caption={t('learn-strings.classical.fig.cap')}>
        <ClassicalKnotFigure />
      </Figure>
      <ol>
        <li>{tr('learn-strings.classical.1')}</li>
        <li>{tr('learn-strings.classical.2')}</li>
        <li>{tr('learn-strings.classical.3')}</li>
        <li>{tr('learn-strings.classical.4')}</li>
        <li>{t('learn-strings.classical.5')}</li>
      </ol>
      <Callout title={t('learn-strings.classical.soft.title')}>
        <p>{t('learn-strings.classical.soft')}</p>
      </Callout>
      <VideoLinks
        items={[
          { label: t('learn-strings.classical.video.1.label'), query: t('learn-strings.classical.video.1.query') },
          { label: t('learn-strings.classical.video.2.label'), query: t('learn-strings.classical.video.2.query') },
        ]}
      />
    </>
  );
}

function ElectricLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <p>{tr('learn-strings.electric.intro')}</p>
      <KeyedTable prefix="learn-strings.electric" head="learn-strings.electric.head" count={3} />
      <h3>{t('learn-strings.electric.vib.h')}</h3>
      <ul>
        <li>{tr('learn-strings.electric.vib.1')}</li>
        <li>{tr('learn-strings.electric.vib.2')}</li>
        <li>{tr('learn-strings.electric.vib.3')}</li>
      </ul>
      <Callout title={t('learn-strings.electric.into.title')}>
        <p>{tr('learn-strings.electric.into')}</p>
      </Callout>
      <VideoLinks
        items={[1, 2, 3].map((n) => ({
          label: t(`learn-strings.electric.video.${n}.label`),
          query: t(`learn-strings.electric.video.${n}.query`),
        }))}
      />
    </>
  );
}

function TipsLesson() {
  const { t, tr } = useI18n();
  return (
    <>
      <h3>{t('learn-strings.tips.all.h')}</h3>
      <p>{tr('learn-strings.tips.all')}</p>
      <h3>{t('learn-strings.tips.order.h')}</h3>
      <p>{tr('learn-strings.tips.order')}</p>
      <h3>{t('learn-strings.tips.old.h')}</h3>
      <ul>
        <li>{tr('learn-strings.tips.old.1')}</li>
        <li>{tr('learn-strings.tips.old.2')}</li>
        <li>{tr('learn-strings.tips.old.3')}</li>
        <li>{tr('learn-strings.tips.old.4')}</li>
      </ul>
      <Callout title={t('learn-strings.tips.safety.title')}>
        <p>{tr('learn-strings.tips.safety')}</p>
      </Callout>
      <h3>{t('learn-strings.tips.recycle.h')}</h3>
      <p>{tr('learn-strings.tips.recycle')}</p>
      <VideoLinks
        title={t('learn-strings.tips.video.title')}
        items={[1, 2].map((n) => ({
          label: t(`learn-strings.tips.video.${n}.label`),
          query: t(`learn-strings.tips.video.${n}.query`),
        }))}
      />
      <GoTo to="home" />
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'families',
    title: 'Les familles de cordes',
    goal: 'Distinguer nylon, acier acoustique et acier électrique, et savoir ce que chaque matière change.',
    en: { title: 'String types', goal: 'Tell nylon, acoustic steel and electric steel apart, and know what each material changes.' },
    body: <FamiliesLesson />,
  },
  {
    id: 'gauge',
    title: 'Le calibre (ou tirant)',
    goal: 'Lire « .010–.046 » et comprendre ce que l’épaisseur change au confort, au volume et aux bends.',
    en: { title: 'Gauge (or tension)', goal: 'Read “.010–.046” and understand what thickness changes for comfort, volume and bends.' },
    body: <GaugeLesson />,
  },
  {
    id: 'choose',
    title: 'Comment choisir',
    goal: 'Trouver rapidement un jeu adapté à ta guitare et à ton envie.',
    en: { title: 'How to choose', goal: 'Quickly find a set that suits your guitar and what you want.' },
    body: <ChooseLesson />,
  },
  {
    id: 'when',
    title: 'Quand les changer, et les entretenir',
    goal: 'Reconnaître une corde fatiguée et prolonger la vie des suivantes.',
    en: { title: 'When to change them, and looking after them', goal: 'Recognise a worn-out string and extend the life of the next ones.' },
    body: <WhenLesson />,
  },
  {
    id: 'acoustic',
    title: 'Changer les cordes d’une acoustique',
    goal: 'Remplacer un jeu complet sur une guitare à chevalet à chevilles.',
    en: { title: 'Changing strings on an acoustic', goal: 'Replace a full set on a guitar with a pin bridge.' },
    body: <AcousticLesson />,
  },
  {
    id: 'classical',
    title: 'Changer les cordes d’une classique',
    goal: 'Nouer les cordes nylon au chevalet et les enrouler sans accident.',
    en: { title: 'Changing strings on a classical guitar', goal: 'Tie nylon strings at the bridge and wind them without mishaps.' },
    body: <ClassicalLesson />,
  },
  {
    id: 'electric',
    title: 'Changer les cordes d’une électrique',
    goal: 'Savoir quelle méthode suivre selon le chevalet, avec ou sans vibrato.',
    en: {
      title: 'Changing strings on an electric',
      goal: 'Know which method to follow depending on the bridge, with or without a vibrato.',
    },
    body: <ElectricLesson />,
  },
  {
    id: 'tips',
    title: 'Astuces, entretien du manche, recyclage',
    goal: 'Faire ce changement proprement, et profiter du manche à nu pour le soigner.',
    en: { title: 'Tips, neck care, recycling', goal: 'Do the change cleanly, and use the bare neck to look after it.' },
    body: <TipsLesson />,
  },
];

export const STRINGS_COURSE: CourseDef = {
  id: 'strings',
  group: 'gear',
  title: 'Les cordes',
  blurb: 'Quelles cordes choisir, comment les changer sur une acoustique, une classique ou une électrique.',
  lessons: LESSONS,
};
