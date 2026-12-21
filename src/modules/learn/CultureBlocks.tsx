import type { Guitarist } from '@/data/culture';
import type { ChannelGroup } from '@/data/channels';
import { useI18n } from '@/i18n';
import { PHOTOS, type PhotoId } from '@/data/photos';
import { Callout, Photo, VideoLinks } from './blocks';

/** Fiche d'un guitariste : identité, histoire, titres à écouter, apport, conseil d'écoute. */
export function ProfileBody({ g }: { g: Guitarist }) {
  const { t, l } = useI18n();
  return (
    <>
      <p className="profile-meta">
        <span>{l(g.life)}</span> · <span>{l(g.origin)}</span> · <span>{l(g.styles)}</span>
      </p>
      {`g-${g.id}` in PHOTOS && (
        <div className="profile-photo">
          <Photo id={`g-${g.id}` as PhotoId} />
        </div>
      )}
      <h4>{t('learn-culture.story')}</h4>
      {l(g.story).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <h4>{t('learn-culture.songs')}</h4>
      {g.songs.length > 0 && (
        <ul className="profile-songs">
          {g.songs.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      )}
      {g.songsNote && <p>{l(g.songsNote)}</p>}
      <h4>{t('learn-culture.why')}</h4>
      {l(g.why).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {g.gear && (
        <p>
          <b>{t('learn-culture.gear')}</b> {l(g.gear)}
        </p>
      )}
      <Callout title={t('learn-culture.tip')}>
        <p>{l(g.tip)}</p>
      </Callout>
      <VideoLinks title={t('learn-culture.watch')} items={[{ label: t('learn-culture.watch-link', { name: g.name }), query: g.search }]} />
    </>
  );
}

/** Liste de chaînes YouTube d'un groupe, avec lien vers la chaîne. */
export function ChannelsBody({ group }: { group: ChannelGroup }) {
  const { t, l } = useI18n();
  return (
    <>
      <p>{l(group.intro)}</p>
      <ul className="channel-list">
        {group.channels.map((c) => (
          <li key={c.id}>
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="channel-name">
              {c.name} ↗
            </a>
            <span className="channel-tags">
              {c.lang} · {l(c.level)}
            </span>
            <span className="channel-blurb">{l(c.blurb)}</span>
          </li>
        ))}
      </ul>
      <p className="legend-text">{t('learn-culture.channels-note')}</p>
    </>
  );
}
