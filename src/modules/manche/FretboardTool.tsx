import { useState } from 'react';
import { panWindow } from '@/ui/neckWindow';
import { Explorer } from './Explorer';
import './manche.css';

/** Le manche comme outil de l'accueil (fenêtre) : l'explorateur, sans page dédiée. */
export function FretboardTool() {
  const [start, setStart] = useState(0);
  const { minFret, maxFret } = panWindow(start);
  return <Explorer minFret={minFret} maxFret={maxFret} onPan={setStart} />;
}
