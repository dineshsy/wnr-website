"use client";

import { WnRIntro } from "@/components/WnRIntro";

/*
 * Homepage hero: the WnR brand film, drawn live (no video file) so it is sharp
 * and correctly laid out at every screen size. It loops forever with a soft fade.
 * The animation starts below the fixed navbar (same offset as the section's top
 * padding), so the logo can never slide behind the navbar.
 */
export function HeroIntro() {
  return (
    <section
      className="relative flex min-h-[52vh] min-h-[52dvh] items-center overflow-hidden bg-canvas pt-20 sm:min-h-[88vh] sm:pt-24"
      aria-label="Hero banner"
    >
      <h1 className="sr-only">WnRTech: Operational intelligence for modern business.</h1>

      <div className="absolute inset-0">
        <WnRIntro loop contentClassName="top-20 sm:top-24" />
      </div>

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
