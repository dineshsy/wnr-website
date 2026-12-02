import { clamp, mulberry32 } from "./math";
import type { Layout } from "./layout";

export type NodeKind = "g" | "e" | "o";
export type NetNode = {
  x: number;
  y: number;
  r: number;
  col: string;
  kind: NodeKind;
  t0: number;
  ph: number;
  ph2: number;
  halo: boolean;
  sp: number;
};
export type NetEdge = { a: number; b: number; t0: number };

export const COLORS: Record<NodeKind, string> = { g: "#0B4A36", e: "#1E9A6D", o: "#C98F2B" };
export const RGB: Record<NodeKind, string> = { g: "11,74,54", e: "30,154,109", o: "201,143,43" };

/** Seeded network, generated once per container size. Mirrors the original generator. */
export const buildNetwork = (L: Layout): { nodes: NetNode[]; edges: NetEdge[] } => {
  const { W, H, u } = L;
  const rnd = mulberry32(20261202);
  const nodes: NetNode[] = [];
  const small = W < 600;
  const minD2 = ((small ? 40 : 62) * u) ** 2;
  const rScale = small ? Math.max(u, 0.3) : Math.max(u, 0.5);
  const half = Math.hypot(W, H) / 2;
  let guard = 0;
  while (nodes.length < L.nodeCount && guard++ < 9000) {
    const x = rnd() * (W + 80 * u) - 40 * u;
    const y = rnd() * (H + 80 * u) - 40 * u;
    // keep the centre column free for mark / wordmark / tagline
    if (Math.abs(x - W / 2) < L.exW && y > L.exTop && y < L.exBot) continue;
    if (nodes.some((n) => (n.x - x) ** 2 + (n.y - y) ** 2 < minD2)) continue;
    const k = rnd();
    const kind: NodeKind = k < 0.28 ? "g" : k < 0.62 ? "e" : "o";
    const kk: NodeKind =
      x > W * 0.57 && rnd() < 0.4 ? "o" : x < W * 0.42 && kind === "o" && rnd() < 0.5 ? "e" : kind;
    const r = (4 + rnd() * rnd() * 14) * rScale;
    const dist = Math.hypot(x - W / 2, y - H / 2);
    nodes.push({
      x, y, r,
      col: COLORS[kk],
      kind: kk,
      t0: 11.3 + (dist / half) * 1.8 + rnd() * 0.9,
      ph: rnd() * 6.28,
      ph2: rnd() * 6.28,
      halo: rnd() < 0.3,
      sp: 0.35 + rnd() * 0.5,
    });
  }

  const edges: NetEdge[] = [];
  const seen = new Set<string>();
  const maxD = (small ? 420 : 300) * u;
  nodes.forEach((n, i) => {
    const near = nodes
      .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter((o) => o.j !== i && o.d < maxD)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    near.forEach(({ j }) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) return;
      seen.add(key);
      edges.push({ a: i, b: j, t0: Math.max(n.t0, nodes[j].t0) + 0.25 });
    });
  });
  return { nodes, edges };
};

/** Gentle sine drift, starting at 11.3s. */
export const nodePos = (n: NetNode, t: number, u: number) => {
  const k = clamp((t - 11.3) / 1.2);
  return {
    x: n.x + Math.sin(t * n.sp + n.ph) * 9 * u * k,
    y: n.y + Math.cos(t * n.sp * 0.8 + n.ph2) * 7 * u * k,
  };
};
