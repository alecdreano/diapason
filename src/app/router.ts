import { useEffect, useState } from 'react';

/** Routage minimal par « # » (compatible GitHub Pages, sans configuration serveur). */
const read = (): string => {
  const h = window.location.hash.replace(/^#/, '');
  return h === '' ? '/' : h;
};

export function useRoute(): string {
  const [path, setPath] = useState(read);
  useEffect(() => {
    const on = () => {
      setPath(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return path;
}

export const href = (path: string): string => `#${path}`;
