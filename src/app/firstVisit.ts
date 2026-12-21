/**
 * Première visite : faut-il proposer le petit parcours d'accueil ?
 * Oui si l'utilisateur ne l'a jamais terminé (ou passé) ET qu'il n'a encore rien réglé (langue, thème, son, niveau, notation) :
 * les personnes qui utilisaient déjà l'app avant l'arrivée du parcours ne le voient donc pas.
 * Un parcours commencé puis interrompu (rechargement) reprend au début.
 */
export const ONBOARDED_KEY = 'onboarded';
export const PENDING_KEY = 'onboarding.pending';
const PREFERENCE_KEYS = ['locale', 'theme', 'voice', 'level', 'notation', 'expert'] as const;

type Reader = Pick<Storage, 'getItem'>;

export function needsOnboarding(storage: Reader): boolean {
  const has = (k: string) => storage.getItem('diapason.' + k) !== null;
  if (has(ONBOARDED_KEY)) return false;
  if (has(PENDING_KEY)) return true;
  return !PREFERENCE_KEYS.some(has);
}

export function readNeedsOnboarding(): boolean {
  try {
    return needsOnboarding(window.localStorage);
  } catch {
    return false; // stockage indisponible : on ne bloque pas l'utilisateur
  }
}
