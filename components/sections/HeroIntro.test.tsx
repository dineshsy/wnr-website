import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HeroIntro } from "./HeroIntro";

// the animation itself needs layout/canvas, which jsdom doesn't have
vi.mock("@/components/WnRIntro", () => ({
  WnRIntro: ({ loop, contentClassName }: { loop?: boolean; contentClassName?: string }) => (
    <div data-testid="intro" data-loop={String(!!loop)} data-content={contentClassName} />
  ),
}));

describe("HeroIntro", () => {
  it("renders the hero banner with an accessible screen reader heading", () => {
    render(<HeroIntro />);

    const section = screen.getByRole("region", { name: /hero banner/i });
    expect(section).toHaveClass("min-h-[52dvh]");
    expect(section).toHaveClass("sm:min-h-[88vh]");

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("WnRTech: Operational intelligence for modern business.");
    expect(heading).toHaveClass("sr-only");
  });

  it("plays the animation on a loop, starting below the navbar", () => {
    render(<HeroIntro />);

    const intro = screen.getByTestId("intro");
    expect(intro).toHaveAttribute("data-loop", "true");
    expect(intro).toHaveAttribute("data-content", "top-20 sm:top-24");
  });

  it("renders the floating CTA link", () => {
    render(<HeroIntro />);

    const ctaLink = screen.getByRole("link", { name: /smooth scroll to contact form section/i });
    expect(ctaLink).toHaveAttribute("href", "#contact");
    expect(ctaLink).toHaveTextContent("Let’s talk");
  });

  it("smooth-scrolls to the contact section when the CTA is clicked", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    render(<HeroIntro />);

    const targetEl = document.createElement("div");
    targetEl.id = "contact";
    targetEl.scrollIntoView = vi.fn();
    document.body.appendChild(targetEl);

    fireEvent.click(screen.getByRole("link", { name: /smooth scroll to contact form section/i }));

    expect(targetEl.scrollIntoView).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: "smooth", block: "center" }),
    );
    document.body.removeChild(targetEl);
  });
});
