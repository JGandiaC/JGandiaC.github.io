import { Inter, JetBrains_Mono, Source_Serif_4 } from "next/font/google";

const display = Inter({ subsets: ["latin"], weight: ["600", "700"], variable: "--fd-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--fd-sans", display: "swap" });
const prose = Source_Serif_4({ subsets: ["latin"], weight: ["400", "600"], style: ["normal", "italic"], variable: "--fd-prose", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--fd-mono", display: "swap" });

export default function FullDiveLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${sans.variable} ${prose.variable} ${mono.variable}`}>{children}</div>;
}
