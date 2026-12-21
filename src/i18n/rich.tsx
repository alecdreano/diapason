import { Fragment, type ReactNode } from 'react';

type Vars = Record<string, ReactNode | ((children: ReactNode) => ReactNode)>;
const TAGS: Record<string, (children: ReactNode) => ReactNode> = {
  b: (c) => <b>{c}</b>,
  strong: (c) => <strong>{c}</strong>,
  i: (c) => <i>{c}</i>,
  em: (c) => <em>{c}</em>,
  code: (c) => <code>{c}</code>,
  sub: (c) => <sub>{c}</sub>,
  sup: (c) => <sup>{c}</sup>,
};

/**
 * Texte enrichi : balises `<b>…</b>`, `<i>`, `<em>`, `<strong>`, `<code>`, `<br/>` et variables `{nom}`.
 * Une variable peut être un élément React (ex. `{chord}`), ou — pour une balise personnalisée `<lien>…</lien>` —
 * une fonction qui reçoit le contenu (`{ lien: (c) => <a href="…">{c}</a> }`).
 */
export function richText(text: string, vars: Vars = {}): ReactNode {
  const tokens = text.split(/(<\/?[a-z0-9]+\s*\/?>|\{\w+\})/g).filter((t) => t !== '');
  let key = 0;
  const parse = (until?: string): ReactNode[] => {
    const out: ReactNode[] = [];
    while (tokens.length) {
      const tok = tokens.shift()!;
      const close = /^<\/([a-z0-9]+)>$/.exec(tok);
      if (close) {
        if (close[1] === until) return out;
        continue; // balise fermante orpheline : ignorée
      }
      const selfClosing = /^<([a-z0-9]+)\s*\/>$/.exec(tok);
      if (selfClosing) {
        out.push(selfClosing[1] === 'br' ? <br key={key++} /> : null);
        continue;
      }
      const open = /^<([a-z0-9]+)>$/.exec(tok);
      if (open) {
        const name = open[1]!;
        const children = parse(name);
        const custom = vars[name];
        const wrap = typeof custom === 'function' ? custom : TAGS[name];
        out.push(<Fragment key={key++}>{wrap ? wrap(children) : children}</Fragment>);
        continue;
      }
      const variable = /^\{(\w+)\}$/.exec(tok);
      if (variable) {
        const v = vars[variable[1]!];
        out.push(<Fragment key={key++}>{typeof v === 'function' ? null : (v ?? tok)}</Fragment>);
        continue;
      }
      out.push(tok);
    }
    return out;
  };
  return <>{parse()}</>;
}
