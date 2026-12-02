import type { Metadata } from "next";
import { WnRIntro } from "@/components/WnRIntro";

export const metadata: Metadata = { title: "WnR Intro" };

// /intro        -> plays the 15s film full-screen
// /intro?t=9.5  -> freezes on that frame (handy for checking layouts)
export default async function IntroDemoPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  const frozen = t !== undefined && Number.isFinite(Number(t));
  return (
    <>
      {/* demo only: hide the site chrome so the film is truly full-screen */}
      <style>{"header,footer{display:none!important}"}</style>
      <div style={{ position: "fixed", inset: 0, zIndex: 100, height: "100svh" }}>
        <WnRIntro autoPlay={!frozen} startAt={frozen ? Number(t) : 0} />
      </div>
    </>
  );
}
