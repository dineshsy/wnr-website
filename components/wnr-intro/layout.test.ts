import { describe, expect, it } from "vitest";
import { getLayout } from "./layout";
import { buildNetwork } from "./network";

const SIZES: [number, number][] = [
  [360, 740],
  [820, 1180],
  [1080, 1080],
  [1920, 1080],
  [3440, 1440],
];

describe("getLayout", () => {
  it.each(SIZES)("%ix%i: text sizes stay within 14px..original and 8%% margins", (w, h) => {
    const L = getLayout(w, h);
    expect(L.maxTextW).toBeCloseTo(w * 0.84);
    for (const s of [L.aiSize, L.bizSize, L.stackSize, L.ecoSize, L.tagSize]) {
      expect(s).toBeGreaterThanOrEqual(14);
      expect(s).toBeLessThanOrEqual(190);
    }
    expect(L.u).toBeLessThanOrEqual(1);
  });

  it("picks the original layout kinds", () => {
    expect(getLayout(1920, 1080).kind).toBe("land");
    expect(getLayout(360, 740).kind).toBe("port");
    expect(getLayout(1080, 1080).kind).toBe("sq");
  });
});

describe("buildNetwork", () => {
  it.each(SIZES)("%ix%i: nodes avoid the central exclusion zone and are deterministic", (w, h) => {
    const L = getLayout(w, h);
    const a = buildNetwork(L);
    expect(a.nodes.length).toBeGreaterThan(5);
    for (const n of a.nodes) {
      const inside = Math.abs(n.x - w / 2) < L.exW && n.y > L.exTop && n.y < L.exBot;
      expect(inside).toBe(false);
    }
    expect(buildNetwork(L).nodes[0]).toEqual(a.nodes[0]);
  });

  it("generates ~175 nodes at 1920x1080", () => {
    expect(buildNetwork(getLayout(1920, 1080)).nodes.length).toBeGreaterThan(150);
  });
});
