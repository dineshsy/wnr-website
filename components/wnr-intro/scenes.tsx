"use client";

import React, { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { appear, eIO, eOut, lerp, prog, vanish } from "./math";
import type { Layout } from "./layout";
import { buildNetwork, COLORS, nodePos, RGB } from "./network";
import { ROUND, SANS } from "./fonts";

export const C = {
  deep: "#002920",
  emerald: "#107956",
  gold: "#C79932",
  goldLight: "#E3B866",
  goldText: "#B8862A",
  offwhite: "#F4F3EE",
  charcoal: "#1F2A26",
  grayText: "#8A9590",
};

export const LOGO_SRC = "/logo.png";
export const LOGO_OUTLINE_SRC = "/logo_outline.png";

type P = { t: number; L: Layout };

const fill: React.CSSProperties = { position: "absolute", inset: 0 };

const bigStyle = (size: number, weight: number, color: string): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  color,
  letterSpacing: -size * 0.03,
  lineHeight: 1,
  whiteSpace: "nowrap",
});

const fx = (a: number, d: number, dx = 0, dy = 24, blur = 18): React.CSSProperties => ({
  opacity: a * (1 - d),
  filter: `blur(${(1 - a) * blur + d * blur}px)`,
  transform: `translate(${(1 - a) * dx}px, ${(1 - a) * dy - d * 10}px)`,
});

const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
    {children}
  </div>
);

/**
 * Shrinks its content (never enlarges) so the widest line stays inside maxW. Measured with
 * offsetWidth, which ignores transforms, so animated children can't feed back into the fit.
 */
const Fit: React.FC<{ maxW: number; children: React.ReactNode }> = ({ maxW, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const w = el.offsetWidth;
      el.style.scale = w > maxW ? String(maxW / w) : "1";
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxW]);
  return (
    <div ref={ref} style={{ flex: "none", display: "flex", justifyContent: "center" }}>
      {children}
    </div>
  );
};

// ---------- Part 1 text ----------
export const SceneAI: React.FC<P> = ({ t, L }) => {
  const restRef = useRef<HTMLSpanElement>(null);
  const [restW, setRestW] = useState(560);
  const live = t <= 2.7;
  useLayoutEffect(() => {
    const el = restRef.current;
    if (!el) return;
    const measure = () => setRestW(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [live, L.aiSize]);
  if (!live) return null;
  const aAI = appear(t, 0, 0.45);
  const aRest = appear(t, 0.5, 0.7);
  const slide = eIO(prog(t, 0.5, 0.7));
  const d = vanish(t, 2.05, 0.5);
  const size = L.aiSize;
  const gap = size * 0.2267;
  const shift = ((restW + gap) / 2) * (1 - slide);
  return (
    <Center style={{ opacity: 1 - d, filter: `blur(${d * 18}px)` }}>
      <Fit maxW={L.maxTextW}>
        <div style={{ display: "flex", alignItems: "baseline", transform: `translateX(${shift}px)` }}>
          <span
            style={{
              ...bigStyle(size, 900, C.deep),
              opacity: aAI,
              filter: `blur(${(1 - aAI) * 10}px)`,
              marginRight: gap,
            }}
          >
            AI
          </span>
          <span
            ref={restRef}
            style={{
              ...bigStyle(size, 600, C.deep),
              opacity: aRest,
              filter: `blur(${(1 - aRest) * 20}px)`,
              transform: `translateX(${(1 - aRest) * size * 0.6}px)`,
            }}
          >
            isn’t the future.
          </span>
        </div>
      </Fit>
    </Center>
  );
};

export const SceneBusinesses: React.FC<P> = ({ t, L }) => {
  if (t < 2.3 || t > 4.9) return null;
  const d = vanish(t, 4.3, 0.5);
  const a1 = appear(t, 2.4, 0.6);
  const a2 = appear(t, 2.55, 0.6);
  const a3 = appear(t, 3.4, 0.6);
  const s = L.bizSize;
  const w1 = <span style={{ ...bigStyle(s, 700, C.deep), ...fx(a1, 0, 0, 18, 16) }}>Intelligent</span>;
  const w2 = <span style={{ ...bigStyle(s, 700, C.deep), ...fx(a2, 0, 0, 36, 22) }}>businesses</span>;
  const w3 = <span style={{ ...bigStyle(s, 700, C.emerald), ...fx(a3, 0, 0, 30, 20) }}>are.</span>;
  return (
    <Center style={{ opacity: 1 - d, filter: `blur(${d * 18}px)` }}>
      <Fit maxW={L.maxTextW}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: L.stacked ? s * 0.06 : 6 }}>
          {L.stacked ? (
            <>
              {w1}
              {w2}
            </>
          ) : (
            <div style={{ display: "flex", gap: 36 * L.u, alignItems: "baseline" }}>
              {w1}
              {w2}
            </div>
          )}
          {w3}
        </div>
      </Fit>
    </Center>
  );
};

export const SceneStack: React.FC<P> = ({ t, L }) => {
  if (t < 4.4 || t > 6.5) return null;
  const words = ["People.", "Processes.", "Technology.", "Data."];
  const colors = [C.deep, C.emerald, C.deep, C.goldText];
  const starts = [4.55, 4.8, 5.05, 5.35];
  const compress = eIO(prog(t, 5.55, 0.4));
  const lh = lerp(1.0, 0.8, compress);
  const d = vanish(t, 5.85, 0.5);
  const size = L.stackSize;
  return (
    <Center style={{ opacity: 1 - d, filter: `blur(${d * 20}px)` }}>
      <Fit maxW={L.maxTextW}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          {words.map((w, i) => {
            const a = appear(t, starts[i], 0.45);
            return (
              <span
                key={w}
                style={{
                  ...bigStyle(size, 700, colors[i]),
                  lineHeight: lh,
                  height: size * lh,
                  display: "block",
                  ...fx(a, 0, 0, 30, 18),
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </Fit>
    </Center>
  );
};

export const SceneEco: React.FC<P> = ({ t, L }) => {
  if (t < 5.8 || t > 7.7) return null;
  const words = ["Into", "one", "intelligent", "ecosystem."];
  const k = L.ecoSize / 104;
  const offs = [
    [-380, -70],
    [-120, 80],
    [220, -60],
    [420, 70],
  ].map(([x, y]) => (L.stacked ? [x * 0.45, y * 1.4] : [x, y]).map((v) => v * L.u));
  const gray = eIO(prog(t, 6.85, 0.45));
  const d = vanish(t, 7.2, 0.35);
  const renderWord = (i: number) => {
    const a = appear(t, 5.95 + i * 0.1, 0.6);
    return (
      <span
        key={words[i]}
        style={{
          ...bigStyle(L.ecoSize, 700, C.deep),
          opacity: a,
          filter: `blur(${(1 - a) * 26}px)`,
          transform: `translate(${(1 - a) * offs[i][0]}px, ${(1 - a) * offs[i][1]}px)`,
          color: `color-mix(in srgb, ${C.deep} ${(1 - gray) * 100}%, ${C.grayText})`,
        }}
      >
        {words[i]}
      </span>
    );
  };
  return (
    <Center style={{ opacity: 1 - d }}>
      <Fit maxW={L.maxTextW}>
        {L.stacked ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: L.ecoSize * 0.08 }}>
            <div style={{ display: "flex", gap: 30 * k, alignItems: "baseline" }}>
              {renderWord(0)}
              {renderWord(1)}
            </div>
            {renderWord(2)}
            {renderWord(3)}
          </div>
        ) : (
          <div style={{ display: "flex", gap: 30 * k, alignItems: "baseline" }}>{[0, 1, 2, 3].map(renderWord)}</div>
        )}
      </Fit>
    </Center>
  );
};

// ---------- Background ----------
export const Background: React.FC<{ t: number }> = ({ t }) => {
  const toPart2 = eIO(prog(t, 7.15, 0.45));
  const breathe = 0.5 + 0.5 * Math.sin(t * 1.2);
  return (
    <div style={fill}>
      <div
        style={{
          ...fill,
          background: `radial-gradient(ellipse 75% 70% at 50% 45%, ${C.offwhite} 0%, #E9ECE8 55%, #DCE0DA 100%)`,
        }}
      />
      <div
        style={{
          ...fill,
          background: `radial-gradient(ellipse 60% 30% at 50% 108%, rgba(16,121,86,${0.1 + 0.04 * breathe}) 0%, rgba(16,121,86,0) 70%),
          radial-gradient(ellipse 40% 40% at 100% 0%, rgba(199,153,50,${0.12 + 0.03 * breathe}) 0%, rgba(199,153,50,0) 70%)`,
        }}
      />
      <div style={{ ...fill, backgroundColor: "#F6F5F0", opacity: toPart2 }} />
      <div
        style={{
          ...fill,
          background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 70%)",
          opacity: toPart2,
        }}
      />
    </div>
  );
};

// ---------- Logo mark ----------
const MARK_W = 730;
const MARK_H = 630;

export const Mark: React.FC<P> = ({ t, L }) => {
  if (t < 7.4) return null;
  const wipe = eIO(prog(t, 7.55, 0.95));
  const outlineFade = 1 - eIO(prog(t, 9.0, 0.5));
  const fillA = eOut(prog(t, 8.5, 0.9));
  const shine = prog(t, 8.8, 0.8);
  const move = eIO(prog(t, 9.5, 0.55));
  const s0 = L.markStartH / MARK_H;
  const s1 = L.markEndH / MARK_H;
  const scale = lerp(s0, s1, move);
  const dy = lerp(0, L.markEndCY - L.markStartCY, move);
  const p = wipe * 115 - 8;
  const maskGrad = `linear-gradient(to top right, #000 ${p}%, transparent ${p + 6}%)`;
  const intro = appear(t, 7.4, 0.2);
  const glint = prog(t, 9.2, 0.8);
  const glintS = Math.sin(glint * Math.PI);
  const shinePos = -30 + shine * 160;
  const img: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <div
      style={{
        position: "absolute",
        left: L.W / 2 - MARK_W / 2,
        top: L.markStartCY - MARK_H / 2,
        width: MARK_W,
        height: MARK_H,
        transform: `translateY(${dy}px) scale(${scale})`,
        opacity: intro,
        willChange: "transform, opacity",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_OUTLINE_SRC}
        alt=""
        style={{ ...img, opacity: outlineFade, WebkitMaskImage: maskGrad, maskImage: maskGrad }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt=""
        style={{ ...img, opacity: fillA, filter: `drop-shadow(0 ${14 * fillA}px ${26 * fillA}px rgba(139,101,24,0.22))` }}
      />
      <div
        style={{
          ...fill,
          opacity: fillA * Math.sin(shine * Math.PI),
          WebkitMaskImage: `url(${LOGO_SRC})`,
          maskImage: `url(${LOGO_SRC})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          background: `linear-gradient(115deg, rgba(255,255,255,0) ${shinePos - 12}%, rgba(255,246,214,0.85) ${shinePos}%, rgba(255,255,255,0) ${shinePos + 12}%)`,
        }}
      />
      <svg viewBox={`0 0 ${MARK_W} ${MARK_H}`} style={{ ...img, overflow: "visible" }}>
        <g transform={`translate(692 34) scale(${glintS * 1.6})`} opacity={glintS}>
          <path d="M0 -46 C4 -10 10 -4 46 0 C10 4 4 10 0 46 C-4 10 -10 4 -46 0 C-10 -4 -4 -10 0 -46Z" fill="#FFF8E0" />
        </g>
      </svg>
    </div>
  );
};

// ---------- Wordmark + tagline ----------
export const Wordmark: React.FC<P> = ({ t, L }) => {
  const uid = useId().replace(/:/g, "");
  if (t < 9.9) return null;
  const draw = eIO(prog(t, 10.0, 0.7));
  const color = eIO(prog(t, 10.4, 0.5));
  const fillA = eOut(prog(t, 10.55, 0.55));
  const strokeOp = 1 - eIO(prog(t, 10.9, 0.4)) * 0.7;
  const size = L.wordSize;
  const k = size / 190;
  const dash = 2400 * k;
  const base = L.wordCY + (0.727 * size) / 2;
  const a = appear(t, 9.95, 0.15);
  const textProps = {
    x: L.W / 2,
    y: base,
    textAnchor: "middle" as const,
    style: { fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.026 },
  };
  return (
    <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0, opacity: a }}>
      <defs>
        <linearGradient id={`wg-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#002920" />
          <stop offset="0.3" stopColor="#0E6B4C" />
          <stop offset="0.48" stopColor="#107956" />
          <stop offset="0.62" stopColor="#5E7F3E" />
          <stop offset="0.8" stopColor="#B8892B" />
          <stop offset="1" stopColor="#E0B450" />
        </linearGradient>
        <linearGradient id={`gloss-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <text
        {...textProps}
        fill="none"
        stroke="#9AA39F"
        strokeWidth={2 * k}
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - draw)}
        opacity={1 - color}
      >
        WnR
      </text>
      <text
        {...textProps}
        fill={`url(#wg-${uid})`}
        fillOpacity={fillA}
        stroke={`url(#wg-${uid})`}
        strokeWidth={2.5 * k}
        strokeOpacity={strokeOp}
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - draw)}
        opacity={color}
      >
        WnR
      </text>
      <text {...textProps} fill={`url(#gloss-${uid})`} opacity={fillA}>
        WnR
      </text>
    </svg>
  );
};

export const Tagline: React.FC<P> = ({ t, L }) => {
  if (t < 10.9) return null;
  const a = appear(t, 11.0, 0.6);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: L.W,
        top: L.tagTop,
        textAlign: "center",
        fontFamily: ROUND,
        fontWeight: 500,
        fontSize: L.tagSize,
        color: C.charcoal,
        letterSpacing: 0.5,
        whiteSpace: "nowrap",
        opacity: a,
        filter: `blur(${(1 - a) * 14}px)`,
        transform: `translateY(${(1 - a) * 16}px)`,
      }}
    >
      Building What’s Next
    </div>
  );
};

// ---------- Network (canvas) ----------
export const Network: React.FC<P> = ({ t, L }) => {
  const { W, H, u } = L;
  const { nodes, edges } = useMemo(() => buildNetwork(L), [L]);
  const ref = useRef<HTMLCanvasElement>(null);
  const dprRef = useRef(1);

  // (Re)size the backing store only when the container changes.
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dprRef.current = dpr;
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
  }, [W, H]);

  useLayoutEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = dprRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (t < 11.2) return;

    const pts = nodes.map((n) => nodePos(n, t, u));

    // edges, batched by colour (gold if either end is gold)
    ctx.lineWidth = 1.6 * Math.max(u, 0.6);
    ctx.globalAlpha = 0.5;
    for (const gold of [false, true]) {
      ctx.strokeStyle = gold ? COLORS.o : COLORS.e;
      ctx.beginPath();
      for (const e of edges) {
        const isGold = nodes[e.a].kind === "o" || nodes[e.b].kind === "o";
        if (isGold !== gold) continue;
        const a = appear(t, e.t0, 0.9);
        if (a <= 0) continue;
        const A = pts[e.a];
        const B = pts[e.b];
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(lerp(A.x, B.x, a), lerp(A.y, B.y, a));
      }
      ctx.stroke();
    }

    // nodes
    nodes.forEach((n, i) => {
      const a = appear(t, n.t0, 0.7);
      if (a <= 0) return;
      const p = pts[i];
      const rr = lerp(2, n.r, eOut(prog(t, n.t0 + 0.2, 0.9))) * (0.2 + 0.8 * a);
      ctx.globalAlpha = a;
      if (n.halo) {
        const hr = rr * 2.4;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, hr);
        g.addColorStop(0, `rgba(${RGB[n.kind]},0.38)`);
        g.addColorStop(0.35, `rgba(${RGB[n.kind]},0.38)`);
        g.addColorStop(1, `rgba(${RGB[n.kind]},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, hr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = n.col;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }, [t, nodes, edges, W, H, u]);

  return <canvas ref={ref} style={{ position: "absolute", inset: 0, width: W, height: H }} />;
};

// ---------- Circuit traces ----------
type Tr = { sy: number; c1: [number, number]; c2: [number, number]; e: [number, number] };
const SIDE_TRACES: Tr[] = [
  { sy: 0, c1: [-95, 0], c2: [-185, -20], e: [-283, -67] },
  { sy: 25, c1: [-95, 5], c2: [-205, 40], e: [-335, 88] },
  { sy: -30, c1: [-70, -50], c2: [-110, -125], e: [-185, -183] },
];

export const Traces: React.FC<P> = ({ t, L }) => {
  if (t < 11.4) return null;
  const { u } = L;
  const hw = (441 / 190) * (L.wordSize / 2) - 5 * u;
  const tagBottom = L.tagTop + L.tagSize * 1.53;
  const items: { d: string; c: string; end: [number, number] }[] = [];
  ([-1, 1] as const).forEach((side) => {
    const col = side === -1 ? C.emerald : C.gold;
    SIDE_TRACES.forEach((tr) => {
      const sx = L.W / 2 + side * hw;
      const sy = L.wordCY + tr.sy * u * (L.kind === "land" ? 1 : 0.9);
      // left side offsets are negative-x (outward); mirror for the right
      const o = (v: [number, number]) => [
        sx + (side === -1 ? v[0] : -v[0]) * L.traceKx * u,
        sy + v[1] * L.traceKy * u,
      ];
      const c1 = o(tr.c1);
      const c2 = o(tr.c2);
      const e = o(tr.e);
      items.push({
        d: `M ${sx} ${sy} C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${e[0]} ${e[1]}`,
        c: col,
        end: [e[0], e[1]],
      });
    });
    // below the tagline
    const bx = L.W / 2 + side * 60 * u;
    const by = tagBottom;
    const ky = (L.kind === "land" ? 1 : 1.15) * u;
    const e: [number, number] = [
      bx + (side === -1 ? -58 : 70) * (L.kind === "land" ? 1 : 0.7) * u,
      by + 170 * ky,
    ];
    items.push({
      d: `M ${bx} ${by} C ${bx} ${by + 55 * ky}, ${bx + (side === -1 ? -20 : 30) * u} ${by + 100 * ky}, ${e[0]} ${e[1]}`,
      c: col,
      end: e,
    });
  });
  const dotK = Math.max(u, 0.55);
  return (
    <svg width={L.W} height={L.H} style={{ position: "absolute", inset: 0 }}>
      {items.map((tr, i) => {
        const p = eIO(prog(t, 11.5 + (i % 4) * 0.12, 1.1));
        const dotA = appear(t, 12.3 + (i % 4) * 0.12, 0.5);
        return (
          <g key={i}>
            <path
              d={tr.d}
              fill="none"
              stroke={tr.c}
              strokeWidth={Math.max(1.2, 2.2 * u)}
              strokeLinecap="round"
              strokeOpacity={0.85}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
            />
            <circle cx={tr.end[0]} cy={tr.end[1]} r={7 * dotK * dotA} fill={tr.c} />
            <circle cx={tr.end[0]} cy={tr.end[1]} r={16 * dotK * dotA} fill={tr.c} opacity={0.18} />
          </g>
        );
      })}
    </svg>
  );
};

export const sinkOffset = (t: number, L: Layout) => eIO(prog(t, 12.0, 3.0)) * L.sink;
