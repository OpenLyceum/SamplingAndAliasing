/**
 * aliasing.ts
 *
 * The one rule behind every screen: samples taken at rate fs cannot tell a
 * frequency f from f plus any whole multiple of fs. Frequencies and rates share
 * any one unit (Hz, or lines per centimeter for stripe patterns).
 */

/** Differences smaller than this, as a fraction of the sampling rate, count as zero. */
const RELATIVE_TOLERANCE = 1e-9;

/**
 * The signed frequency nearest zero that gives the same samples as `frequency`,
 * in the interval (−fs/2, fs/2]. Exactly half the sampling rate returns +fs/2,
 * although −fs/2 fits the samples just as well; see isAtNyquist.
 */
export function foldSigned(frequency: number, samplingRate: number): number {
  const cycles = frequency / samplingRate;
  const remainder = cycles - Math.floor(cycles);
  if (remainder < RELATIVE_TOLERANCE || 1 - remainder < RELATIVE_TOLERANCE) {
    return 0;
  }
  return (remainder > 0.5 + RELATIVE_TOLERANCE ? remainder - 1 : remainder) * samplingRate;
}

/** The frequency from 0 to fs/2 that a sampled cosine of this frequency appears to have. */
export function foldedFrequency(frequency: number, samplingRate: number): number {
  return Math.abs(foldSigned(frequency, samplingRate));
}

/** Whether the frequency folds to exactly half the sampling rate, where its sign is undetermined. */
export function isAtNyquist(frequency: number, samplingRate: number): boolean {
  return Math.abs(foldedFrequency(frequency, samplingRate) / samplingRate - 0.5) < RELATIVE_TOLERANCE;
}

/** Value at time t of a unit cosine that peaks at t = 0. */
export function cosineAt(frequency: number, time: number): number {
  return Math.cos(2 * Math.PI * frequency * time);
}
