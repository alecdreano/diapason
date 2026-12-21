import { CHANNEL_GROUPS } from '@/data/channels';
import type { CourseDef, Lesson } from './Course';
import { GoTo } from './blocks';
import { ChannelsBody } from './CultureBlocks';

const LESSONS: Lesson[] = CHANNEL_GROUPS.map((g) => ({
  id: g.id,
  title: g.title.fr,
  goal: g.goal.fr,
  en: { title: g.title.en, goal: g.goal.en },
  body: (
    <>
      <ChannelsBody group={g} />
      <GoTo to={['technique', 'home']} />
    </>
  ),
}));

export const CHANNELS_COURSE: CourseDef = {
  id: 'channels',
  group: 'culture',
  title: 'Les chaînes YouTube pour apprendre',
  blurb: 'Les grandes chaînes de cours de guitare, par style et par langue, avec le lien de chacune.',
  lessons: LESSONS,
};
