/**
 * Per-reference influence for Generate Image.
 *
 * An image model cannot take a numeric weight, so the weights travel in the
 * prompt as an explicit share of the visual influence. Equal weights are the
 * default and add nothing, so a normal node's prompt is untouched.
 */

export const DEFAULT_REFERENCE_WEIGHT = 100;

/** One weight per connected image, each 0-100, missing/invalid values at 100. */
export function normalizeReferenceWeights(raw: unknown, count: number): number[] {
  const values = Array.isArray(raw) ? raw : [];
  return Array.from({ length: Math.max(0, count) }, (_, index) => {
    const value = Number(values[index]);
    if (!Number.isFinite(value)) return DEFAULT_REFERENCE_WEIGHT;
    return Math.min(DEFAULT_REFERENCE_WEIGHT, Math.max(0, Math.round(value)));
  });
}

/**
 * Whole percentages that add to 100. The rounding remainder goes to the
 * largest fractional parts (never to a zero-weight reference), so a share is
 * never pushed below 0 or above 100 by the correction.
 */
export function weightShares(weights: readonly number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) return weights.map(() => 0);

  const exact = weights.map((weight) => (weight / total) * 100);
  const shares = exact.map((share) => Math.floor(share));
  let remainder = 100 - shares.reduce((sum, share) => sum + share, 0);

  const byFraction = exact
    .map((share, index) => ({ index, fraction: share - Math.floor(share) }))
    .filter(({ index }) => weights[index] > 0)
    .sort((a, b) => b.fraction - a.fraction);

  for (let i = 0; remainder > 0 && byFraction.length > 0; i = (i + 1) % byFraction.length) {
    const { index } = byFraction[i];
    if (shares[index] >= 100) continue;
    shares[index] += 1;
    remainder -= 1;
  }

  return shares;
}

/**
 * The note appended to a prompt when the weights are not all equal, or null.
 * `count` is the number of images actually connected, so a stale weight list
 * never describes an image that is no longer there.
 */
export function referenceInfluenceNote(raw: unknown, count: number): string | null {
  if (count < 2) return null;
  const weights = normalizeReferenceWeights(raw, count);
  if (weights.every((weight) => weight === weights[0])) return null;
  if (weights.every((weight) => weight === 0)) return null;
  const shares = weightShares(weights);
  const parts = shares.map((share, index) => `image ${index + 1}: ${share}%`).join(", ");
  return `Reference influence (approximate): ${parts}. Give each reference that share of the style, colour, light and texture; keep the subject and composition the prompt describes.`;
}

/** The prompt as sent to the model, with the influence note when it applies. */
export function withReferenceInfluence(prompt: string, raw: unknown, count: number): string {
  const note = referenceInfluenceNote(raw, count);
  return note ? `${prompt}\n\n${note}` : prompt;
}
