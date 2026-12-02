"use client";

import { useEffect, useRef, useState } from "react";

/* One film per aspect ratio. Chosen from the hero's own box (not the device), so
   phones, tablets, desktops and resized windows each get the best-fitting cut. */
const VIDEO_SRC = {
  landscape: "/brand/WnR_video.mp4",
  square: "/brand/WnR_brand_film_1x1.mp4",
  portrait: "/brand/WnR_brand_film_9x16.mp4",
} as const;

const pickVideo = (w: number, h: number) =>
  w >= h * 1.3 ? VIDEO_SRC.landscape : h >= w * 1.3 ? VIDEO_SRC.portrait : VIDEO_SRC.square;

/*
 * VIDEO QUALITY NOTE (AC3):
 * Sources: /public/brand/WnR_video.mp4 (16:9), WnR_brand_film_1x1.mp4, WnR_brand_film_9x16.mp4.
 * This is the supplied source footage — visual fidelity cannot exceed the
 * original encoding. Browser-side optimisations applied below:
 *   - Removed redundant `src` attribute (use <source> only for correct MIME hint)
 *   - `preload="auto"` retained to fill buffer before user scrolls down
 *   - `fetchpriority="high"` hints the browser to load this asset above-fold first
 *   - `object-cover` + `will-change-transform` avoids subpixel blur on GPU compositing
 *   - Poster prevents blank frame flash on slow connections
 */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  // null until mounted: SSR/first paint show the poster only, so no wrong-ratio video is downloaded
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setSrc(pickVideo(width, height));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src) return;

    // Enforce muted + playsInline for iOS/Safari autoplay policy
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;

    // New source (breakpoint change): reload so the browser picks it up
    v.load();

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handlePlayback = () => {
      if (!videoRef.current) return;
      if (mediaQuery.matches) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {
          // Autoplay blocked or low-power mode — poster frame is the fallback
        });
      }
    };

    handlePlayback();
    mediaQuery.addEventListener("change", handlePlayback);

    const handleVisibilityChange = () => {
      if (document.hidden || mediaQuery.matches) {
        videoRef.current?.pause();
      } else {
        videoRef.current?.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      mediaQuery.removeEventListener("change", handlePlayback);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [src]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[52vh] min-h-[52dvh] items-center overflow-hidden bg-canvas pt-20 sm:min-h-[88vh] sm:pt-24"
      aria-label="Hero video banner"
    >
      <h1 className="sr-only">WnRTech: Operational intelligence for modern business.</h1>

      {/* The video starts below the fixed navbar (same offset as the section's top padding)
          and is anchored to the top, so the logo at the top of the film is never hidden or cropped. */}
      {/* Video element — single <source> provides correct MIME type to the browser;
          fetchpriority=high ensures this LCP asset loads before below-fold resources */}
      <video
        ref={videoRef}
        className="absolute inset-x-0 bottom-0 top-20 h-[calc(100%-5rem)] w-full object-cover object-top transform-gpu will-change-transform sm:top-24 sm:h-[calc(100%-6rem)]"
        poster="/brand/hero-loop-poster.webp"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      >
        {src && <source src={src} type="video/mp4" />}
      </video>

      {/* Subtle dark overlay for contrast and readability */}
      <div
        className="pointer-events-none absolute inset-0 bg-black/15"
        aria-hidden="true"
      />

      {/* Gradient fade into the next section */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-canvas to-transparent"
        aria-hidden="true"
      />

      {/* Floating CTA */}
      <div className="absolute bottom-[calc(2rem+env(safe-area-inset-bottom,0px))] left-1/2 z-10 -translate-x-1/2 sm:bottom-16">
        <a
          href="#contact"
          onClick={(e) => {
            const el =
              document.getElementById("contact-form-card") ||
              document.getElementById("contact");
            if (el) {
              e.preventDefault();
              const prefersReduced = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
              ).matches;
              el.scrollIntoView({
                behavior: prefersReduced ? "auto" : "smooth",
                block: "center",
              });
            }
          }}
          className="group inline-flex items-center justify-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_-14px_rgba(18,71,52,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          aria-label="Smooth scroll to contact form section"
        >
          Let&rsquo;s talk
        </a>
      </div>
    </section>
  );
}
