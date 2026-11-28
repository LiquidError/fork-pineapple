"use client";

import { normalizeReferenceWeights, weightShares } from "@/lib/providers/referenceWeights";
import { cn } from "./ui/cn";

export interface ReferenceInfluenceProps {
  /** Connected reference images, in connection order. */
  count: number;
  weights: number[] | undefined;
  onChange: (weights: number[]) => void;
}

/**
 * One slider per reference image, shown once a Generate Image node has two or
 * more references. The share is approximate: image models take it as prompt
 * guidance, not a numeric blend.
 */
export function ReferenceInfluence({ count, weights, onChange }: ReferenceInfluenceProps) {
  if (count < 2) return null;
  const normalized = normalizeReferenceWeights(weights, count);
  const shares = weightShares(normalized);

  return (
    <div className="nodrag nopan mt-1 border-t border-card pt-1.5" data-testid="reference-influence">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-eyebrow text-neutral-500">Reference influence</span>
        <button
          type="button"
          onClick={() => onChange(Array(count).fill(100))}
          className="rounded px-1 text-[11px] text-neutral-500 transition-colors hover:text-neutral-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-selection"
        >
          Reset
        </button>
      </div>
      {normalized.map((weight, index) => (
        <div key={index} className="mt-1 flex items-center gap-2">
          <span className="w-[46px] shrink-0 text-node text-neutral-400">Image {index + 1}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={weight}
            aria-label={`Image ${index + 1} influence`}
            onChange={(event) => {
              const next = [...normalized];
              next[index] = Number(event.target.value);
              onChange(next);
            }}
            className={cn(
              "nodrag nopan h-1 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-neutral-300",
              "[&::-webkit-slider-thumb]:size-2.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neutral-300",
            )}
          />
          <span className="w-8 shrink-0 text-right text-node tabular-nums text-neutral-300">{shares[index]}%</span>
        </div>
      ))}
    </div>
  );
}
