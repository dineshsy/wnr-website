import { Inter, Poppins } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-wnr-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-wnr-poppins",
  display: "swap",
});

/** Class names that define the CSS variables used by the intro. Applied by <WnRIntro/> itself. */
export const wnrIntroFontVars = `${inter.variable} ${poppins.variable}`;

export const SANS = "var(--font-wnr-inter), 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif";
export const ROUND = "var(--font-wnr-poppins), 'Poppins', 'DM Sans', sans-serif";
