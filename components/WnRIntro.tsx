"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { wnrIntroFontVars } from "./wnr-intro/fonts";
import { getLayout } from "./wnr-intro/layout";
import { DURATION, prog } from "./wnr-intro/math";
import {
  Background,
  C,
  LOGO_OUTLINE_SRC,
  LOGO_SRC,
  Mark,
  Network,
  SceneAI,
  SceneBusinesses,
  SceneEco,
  SceneStack,
  sinkOffset,
  Tagline,
  Traces,
  Wordmark,
} from "./wnr-intro/scenes";

export type WnRIntroProps = {
  /** Start playing as soon as the component is on screen. Default true. */
  autoPlay?: boolean;
  /** Restart automatically (with a soft fade) after the final frame. Default false: holds the last frame. */
  loop?: boolean;
  /** Called every time the 15s timeline reaches its end. */
  onComplete?: () => void;
  /** Start (or, with autoPlay=false, freeze) at this time in seconds. Handy for scrubbing/testing. */
  startAt?: number;
  className?: string;
  style?: React.CSSProperties;
  /**
   * Tailwind/CSS classes that position the content area inside the wrapper (default: fills it).
   * The background always fills the whole wrapper; text, logo and network are laid out inside this
   * area only, e.g. "top-20" keeps them clear of a fixed navbar.
   */
  contentClassName?: string;
};

type Status = "idle" | "playing" | "ended";

const btnStyle: React.CSSProperties = {
  position: "absolute",
  right: "max(16px, env(safe-area-inset-right))",
  bottom: "max(16px, env(safe-area-inset-bottom))",
  zIndex: 2,
  padding: "8px 16px",
  borderRadius: 999,
  border: `1px solid ${C.emerald}`,
  background: "rgba(244,243,238,0.85)",
  color: C.deep,
  font: "600 14px/1 system-ui, sans-serif",
  cursor: "pointer",
  backdropFilter: "blur(6px)",
};

export function WnRIntro({ autoPlay = true, loop = false, onComplete, startAt = 0, className, style, contentClassName }: WnRIntroProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [t, setT] = useState(() => Math.min(DURATION, Math.max(0, startAt)));
  const [status, setStatus] = useState<Status>("idle");
  const [inView, setInView] = useState(false);
  const [docVisible, setDocVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  const tRef = useRef(t);
  const completeRef = useRef(onComplete);
  const loopRef = useRef(loop);
  useEffect(() => {
    completeRef.current = onComplete;
    loopRef.current = loop;
  });

  // container size, viewport visibility, tab visibility, reduced motion
  useEffect(() => {
    const el = outerRef.current;
    const box = contentRef.current;
    if (!el || !box) return;
    const measure = () => {
      const r = box.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    const io = new IntersectionObserver((es) => setInView(es[es.length - 1].isIntersecting));
    io.observe(el);

    const onVis = () => setDocVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => setReduced(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);

    // warm the logo images so they don't pop in at 7.4s
    [LOGO_SRC, LOGO_OUTLINE_SRC].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  useEffect(() => {
    if (reduced) completeRef.current?.();
  }, [reduced]);

  // autoplay once (when first on screen)
  const started = useRef(false);
  useEffect(() => {
    if (autoPlay && inView && !reduced && !started.current) {
      started.current = true;
      setStatus("playing");
    }
  }, [autoPlay, inView, reduced]);

  // the single rAF loop: runs only while playing, on screen and with the tab visible
  useEffect(() => {
    if (reduced || status !== "playing" || !inView || !docVisible) return;
    let raf = 0;
    let last = 0;
    const step = (ts: number) => {
      const dt = last ? Math.min((ts - last) / 1000, 0.1) : 0;
      last = ts;
      let next = tRef.current + dt;
      if (next >= DURATION) {
        completeRef.current?.();
        if (loopRef.current) {
          next -= DURATION;
        } else {
          tRef.current = DURATION;
          setT(DURATION);
          setStatus("ended");
          return;
        }
      }
      tRef.current = next;
      setT(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [status, inView, docVisible, reduced]);

  const play = useCallback(() => {
    tRef.current = 0;
    setT(0);
    setStatus("playing");
  }, []);

  const tNow = reduced ? DURATION : t;
  const L = useMemo(() => (size && size.w > 0 && size.h > 0 ? getLayout(size.w, size.h) : null), [size]);
  // soft cross-fade at the seam when looping
  const seam = loop && !reduced ? Math.min(1 - prog(tNow, DURATION - 0.6, 0.6), prog(tNow, 0, 0.3)) : 1;

  return (
    <div
      ref={outerRef}
      className={[wnrIntroFontVars, className].filter(Boolean).join(" ")}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: C.offwhite,
        contain: "layout paint",
        ...style,
      }}
    >
      <div role="img" aria-label="WnR: Building What’s Next" style={{ position: "absolute", inset: 0 }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: seam }}>
          <Background t={tNow} />
          <div
            ref={contentRef}
            className={contentClassName}
            style={{ position: "absolute", left: 0, right: 0, bottom: 0, ...(contentClassName ? null : { top: 0 }) }}
          >
            {L && (
              <>
                <SceneAI t={tNow} L={L} />
                <SceneBusinesses t={tNow} L={L} />
                <SceneStack t={tNow} L={L} />
                <SceneEco t={tNow} L={L} />
                <Network t={tNow} L={L} />
                <div style={{ position: "absolute", inset: 0, transform: `translateY(${sinkOffset(tNow, L)}px)`, willChange: "transform" }}>
                  <Traces t={tNow} L={L} />
                  <Mark t={tNow} L={L} />
                  <Wordmark t={tNow} L={L} />
                  <Tagline t={tNow} L={L} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {status === "ended" && !loop && !reduced && (
        <button type="button" onClick={play} style={btnStyle}>
          Replay
        </button>
      )}
      {status === "idle" && !autoPlay && !reduced && (
        <button type="button" onClick={play} style={btnStyle}>
          Play
        </button>
      )}
    </div>
  );
}

export default WnRIntro;
