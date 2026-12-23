import { createContext, useContext } from 'react';

/**
 * Jeu embarqué dans une séance guidée : la séance fournit ce contexte pour compter les manches (`report` à chaque réponse).
 * Les scores (série, meilleure, réussite) et les réglages sont alors masqués par la feuille de style de la séance.
 * Hors séance, le contexte est absent et rien ne change.
 */
export interface EmbedContextValue {
  report: (right: boolean) => void;
}
export const EmbedContext = createContext<EmbedContextValue | null>(null);
export const useEmbed = (): EmbedContextValue | null => useContext(EmbedContext);
