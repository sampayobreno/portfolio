import { Inter, JetBrains_Mono } from "next/font/google";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-mono" });

export const metadata = {
  metadataBase: new URL("https://brenosampaio.vercel.app"),
  title: "Relay PMS · Live prototype",
  description: "Interactive front-desk prototype for the PMS Check-in case study. Synthetic Hotel Valencia Centro data.",
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#F5F5F7", width: "device-width", initialScale: 1 };

export default function DemoLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body className={inter.className} style={{ margin: 0, background: "#F5F5F7", color: "#1D1D1F" }}>{children}</body>
    </html>
  );
}
