/** Calculs du cours « S'enregistrer sur ordinateur » : niveaux, latence, poids des fichiers, panoramique. */

/** Rapport d'amplitude (1 = pleine échelle, 0 dBFS) pour un niveau en dB : 10^(dB/20). */
export function dbToAmplitude(db: number): number {
  return 10 ** (db / 20);
}

/** Niveau en dBFS d'une amplitude relative à la pleine échelle : 20·log10(a). Silence (0) → −Infinity. */
export function amplitudeToDb(amplitude: number): number {
  return 20 * Math.log10(Math.abs(amplitude));
}

/** Ce que fait un changement de gain de `db` dB sur l'amplitude : +6 dB ≈ ×2, −6 dB ≈ ÷2. */
export function gainFactor(db: number): number {
  return dbToAmplitude(db);
}

/** Marge restante avant l'écrêtage (0 dBFS), en dB, pour une crête donnée. */
export function headroomDb(peakDb: number): number {
  return -peakDb;
}

/** Vrai si une crête dépasse la pleine échelle : le signal est écrêté (saturation numérique). */
export function clips(peakAmplitude: number): boolean {
  return Math.abs(peakAmplitude) > 1;
}

/** Zones de niveau pour une crête en dBFS (repères de la leçon sur les niveaux). */
export type LevelZone = 'clip' | 'hot' | 'target' | 'low';
export function levelZone(peakDb: number): LevelZone {
  if (peakDb >= 0) return 'clip';
  if (peakDb > -6) return 'hot';
  if (peakDb >= -12) return 'target';
  return 'low';
}

/** Plage dynamique théorique d'un format PCM, en dB : environ 6,02 dB par bit. */
export function dynamicRangeDb(bits: number): number {
  return 6.02 * bits;
}

/** Latence due à un tampon (buffer), en millisecondes : taille / fréquence d'échantillonnage. */
export function bufferLatencyMs(bufferSamples: number, sampleRate: number): number {
  return (bufferSamples / sampleRate) * 1000;
}

/**
 * Latence aller-retour approximative : un tampon à l'entrée + un à la sortie.
 * (Les convertisseurs et le pilote ajoutent un peu ; c'est une estimation basse.)
 */
export function roundTripLatencyMs(bufferSamples: number, sampleRate: number): number {
  return 2 * bufferLatencyMs(bufferSamples, sampleRate);
}

/** Distance parcourue par le son pendant `ms` millisecondes (≈ 343 m/s à 20 °C), en mètres. */
export function soundDistanceMeters(ms: number): number {
  return (343 * ms) / 1000;
}

/** Poids d'un fichier audio non compressé (WAV, hors petit en-tête), en octets. */
export function pcmSizeBytes(sampleRate: number, bits: number, channels: number, seconds: number): number {
  return (sampleRate * (bits / 8) * channels * seconds) | 0;
}

/** Poids d'un fichier compressé à débit constant (MP3 à `kbps` kbit/s), en octets. */
export function compressedSizeBytes(kbps: number, seconds: number): number {
  return Math.round(((kbps * 1000) / 8) * seconds);
}

/** Octets → mégaoctets (1 Mo = 1 000 000 octets, comme l'affichent la plupart des systèmes). */
export function bytesToMB(bytes: number): number {
  return bytes / 1_000_000;
}

/** Panoramique à puissance constante : −1 = tout à gauche, 0 = centre, +1 = tout à droite. */
export function panGains(pan: number): { left: number; right: number } {
  const p = Math.min(1, Math.max(-1, pan));
  const angle = ((p + 1) * Math.PI) / 4;
  return { left: Math.cos(angle), right: Math.sin(angle) };
}

/** Au centre, chaque côté reçoit ≈ −3 dB (la somme des puissances reste constante). */
export const CENTER_PAN_DB = amplitudeToDb(panGains(0).left);

/** Durées d'exemple utilisées dans la leçon d'export. */
export const EXPORT_EXAMPLE = { seconds: 180, rate: 44100, bits: 16, channels: 2, mp3Kbps: 192 } as const;
