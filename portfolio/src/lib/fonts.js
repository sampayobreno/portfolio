import {
  Cormorant_Garamond,
  DM_Sans,
  Geist,
  Geist_Mono,
  Inter_Tight,
  Newsreader,
} from "next/font/google";

export const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-dm-sans",
});

export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});

// Remodel 2026 type pairing: Newsreader (display) + Inter Tight (text).
export const newsreader = Newsreader({ subsets: ["latin"], display: "swap", variable: "--font-newsreader", axes: ["opsz"], style: ["normal", "italic"] });
export const interTight = Inter_Tight({ subsets: ["latin"], display: "swap", variable: "--font-inter-tight" });
export const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });
export const geistMono = Geist_Mono({ subsets: ["latin"], display: "swap", variable: "--font-geist-mono" });

export const fontVariables = [dmSans, cormorant, newsreader, interTight, geist, geistMono].map((font) => font.variable).join(" ");
