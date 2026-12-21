import { DIRECTORS_CUT } from '@/data/culture';
import type { CourseDef, Lesson } from './Course';
import { GoTo } from './blocks';
import { ProfileBody } from './CultureBlocks';

const LESSONS: Lesson[] = DIRECTORS_CUT.map((g) => ({
  id: g.id,
  title: g.name,
  goal: g.hook.fr,
  en: { title: g.name, goal: g.hook.en },
  body: (
    <>
      <ProfileBody g={g} />
      <GoTo to={['songs', 'technique']} />
    </>
  ),
}));

export const DIRECTOR_COURSE: CourseDef = {
  id: 'directors-cut',
  group: 'culture',
  title: 'La sélection du directeur',
  blurb: 'Onze guitaristes d’aujourd’hui choisis par l’auteur de l’application : de John Butler à Pierre Danel.',
  lessons: LESSONS,
};
