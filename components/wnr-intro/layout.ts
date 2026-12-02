import { clamp } from "./math";

export type Layout = {
  kind: "land" | "port" | "sq";
  W: number;
  H: number;
  /** scale unit: container size / reference size, capped at 1 */
  u: number;
  stacked: boolean;
  /** widest any text line may be (keeps >= 8% margin each side) */
  maxTextW: number;
  aiSize: number;
  bizSize: number;
  stackSize: number;
  ecoSize: number;
  wordSize: number;
  tagSize: number;
  markStartH: number;
  markStartCY: number;
  markEndH: number;
  markEndCY: number;
  wordCY: number;
  tagTop: number;
  sink: number;
  exW: number;
  exTop: number;
  exBot: number;
  nodeCount: number;
  traceKx: number;
  traceKy: number;
};

export const MIN_TEXT_PX = 14;
export const MARGIN = 0.08;

// Reference values from the original film. Vertical positions are stored as offsets from the
// frame centre so they scale with u around the middle of any container.
const REF = {
  land: {
    w: 1920, h: 1080, ai: 150, biz: 130, stack: 112, eco: 104, word: 190, tag: 62,
    markStartH: 520, markEndH: 220, markEndDY: -305, wordDY: -5, tagDY: 100, sink: 65,
    exW: 360, exTopDY: -500, exBotDY: 390, nodes: 175, kx: 1, ky: 1,
  },
  port: {
    w: 1080, h: 1920, ai: 104, biz: 158, stack: 150, eco: 142, word: 250, tag: 70,
    markStartH: 640, markEndH: 330, markEndDY: -200, wordDY: 130, tagDY: 290, sink: 90,
    exW: 410, exTopDY: -400, exBotDY: 460, nodes: 175, kx: 0.4, ky: 1.6,
  },
  sq: {
    w: 1080, h: 1080, ai: 100, biz: 128, stack: 104, eco: 116, word: 190, tag: 58,
    markStartH: 520, markEndH: 200, markEndDY: -190, wordDY: 120, tagDY: 210, sink: 50,
    exW: 340, exTopDY: -310, exBotDY: 340, nodes: 105, kx: 0.42, ky: 1.2,
  },
} as const;

export const getLayout = (W: number, H: number): Layout => {
  const kind: Layout["kind"] = W >= H * 1.3 ? "land" : H >= W * 1.3 ? "port" : "sq";
  const r = REF[kind];
  const u = Math.min(1, W / r.w, H / r.h);
  // text never drops below ~14px or exceeds the original size
  // landscape (desktop) copy gets a boost: the frame is short, so plain scaling leaves it small
  const boost = kind === "land" ? 1.35 : 1;
  const tx = (v: number) => clamp(v * u * boost, Math.min(MIN_TEXT_PX, v), v);
  const cy = H / 2;
  return {
    kind, W, H, u,
    stacked: kind !== "land",
    maxTextW: W * (1 - 2 * MARGIN),
    aiSize: tx(r.ai), bizSize: tx(r.biz), stackSize: tx(r.stack), ecoSize: tx(r.eco),
    wordSize: clamp(r.word * u, Math.min(MIN_TEXT_PX, r.word), r.word), tagSize: tx(r.tag),
    markStartH: r.markStartH * u, markStartCY: cy,
    markEndH: r.markEndH * u, markEndCY: cy + r.markEndDY * u,
    wordCY: cy + r.wordDY * u,
    tagTop: cy + r.tagDY * u,
    sink: r.sink * u,
    exW: r.exW * u,
    exTop: cy + r.exTopDY * u,
    exBot: cy + r.exBotDY * u,
    // small screens get a denser floor so the network doesn't look like a few stray dots
    nodeCount: Math.max(W < 600 ? 30 : 12, Math.round((r.nodes * W * H) / (r.w * r.h))),
    traceKx: r.kx,
    traceKy: r.ky,
  };
};
