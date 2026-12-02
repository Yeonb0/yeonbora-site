/**
 * One option, `intensity`, for every figure. Each figure turns it into the
 * one number its engine takes: two straight lines that meet at 0.5, where the
 * number is the figure's default, with the figure's limits at 0 and 1.
 *
 * Internal: neither entry exports this. The site keeps a copy of TABLE for its
 * copy and its tests hold the two together.
 */

export type FigureId = "school" | "laptop" | "bulb" | "lotus" | "relay" | "turntable" | "books" | "terminal" | "window" | "nodes" | "person";

/** Each figure's number at intensity 0, 0.5 and 1. Slow's falls: a slower clock is a stronger answer. */
export const TABLE: Record<FigureId, readonly [number, number, number]> = {
  school: [40, 70, 120], // reach of the lit windows, viewBox units (yeonbora-site)
  laptop: [100, 125, 150], // lid, degrees
  bulb: [10, 20, 32], // length of the rays, viewBox units (yeonbora-site)
  lotus: [55, 74, 88], // opening of the outer petals, degrees from upright (yeonbora-site)
  relay: [40, 120, 220], // delay, ms per hop
  turntable: [200, 650, 1500], // coast, ms
  books: [1, 2, 3.5], // reach of the pull, books (yeonbora-site)
  terminal: [1, 2, 3.5], // spread, lines
  window: [0, 0, 0], // takes no number (yeonbora-site)
  nodes: [8, 14, 20], // rise of the tile, viewBox units (yeonbora-site)
  person: [3, 6, 9], // lift of the head, viewBox units (yeonbora-site)
};

export const DEFAULT = 0.5;

/** An intensity from anything: numeric strings are read, what is not a finite number is the default, the rest is clamped to 0…1. */
export function intensity(value: unknown): number {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return DEFAULT;
  return Math.min(1, Math.max(0, n));
}

/** The figure's own number for an intensity, rounded to three decimals so 0.7 gives Riffle 60 and not 59.99999999999999. */
export function parameter(figure: FigureId, value: unknown): number {
  const [lo, mid, hi] = TABLE[figure];
  const i = intensity(value);
  const v = i <= 0.5 ? lo + (i / 0.5) * (mid - lo) : mid + ((i - 0.5) / 0.5) * (hi - mid);
  return Math.round(v * 1000) / 1000;
}
