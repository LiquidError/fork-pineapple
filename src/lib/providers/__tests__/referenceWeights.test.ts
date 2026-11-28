import { describe, expect, it } from "vitest";
import {
  normalizeReferenceWeights,
  referenceInfluenceNote,
  weightShares,
  withReferenceInfluence,
} from "../referenceWeights";

describe("reference weights", () => {
  it("defaults missing and invalid values to 100 and clamps the rest", () => {
    expect(normalizeReferenceWeights(undefined, 3)).toEqual([100, 100, 100]);
    expect(normalizeReferenceWeights([60, "nope", -20, 400], 4)).toEqual([60, 100, 0, 100]);
  });

  it("turns weights into whole percentages that add to 100", () => {
    expect(weightShares([60, 40])).toEqual([60, 40]);
    const shares = weightShares([1, 1, 1]);
    expect(shares.reduce((sum, share) => sum + share, 0)).toBe(100);
  });

  it("never gives a zero-weight reference a negative or positive share", () => {
    const shares = weightShares([5, 5, 20, 0]);
    expect(shares.reduce((sum, share) => sum + share, 0)).toBe(100);
    expect(shares[3]).toBe(0);
    expect(shares.every((share) => share >= 0 && share <= 100)).toBe(true);
  });

  it("adds nothing when weights are equal or there is one image", () => {
    expect(referenceInfluenceNote([100, 100], 2)).toBeNull();
    expect(referenceInfluenceNote([30, 70], 1)).toBeNull();
    expect(withReferenceInfluence("Draw a fox", [100, 100], 2)).toBe("Draw a fox");
  });

  it("names each reference's share in the prompt", () => {
    const prompt = withReferenceInfluence("Combine these styles", [70, 30], 2);
    expect(prompt).toContain("Combine these styles");
    expect(prompt).toContain("image 1: 70%, image 2: 30%");
  });

  it("ignores a stale weight list beyond the connected images", () => {
    const note = referenceInfluenceNote([50, 50, 0], 2);
    expect(note).toBeNull();
  });
});
