import { LEGENDS } from '@/data/culture';
import type { CourseDef, Lesson } from './Course';
import { GoTo } from './blocks';
import { ProfileBody } from './CultureBlocks';

const LESSONS: Lesson[] = LEGENDS.map((g) => ({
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

export const LEGENDS_COURSE: CourseDef = {
  id: 'legends',
  group: 'culture',
  title: 'Les guitaristes légendaires',
  blurb: 'Dix-huit guitaristes qui ont changé l’histoire de l’instrument : leur parcours, leurs morceaux, ce qu’ils ont apporté.',
  lessons: LESSONS,
};
