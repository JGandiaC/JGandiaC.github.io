import { Cinzel, Cormorant_Garamond, JetBrains_Mono } from "next/font/google";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--m86-serif", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--m86-prose", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--m86-mono", display: "swap" });

export default function MemorialLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${cinzel.variable} ${cormorant.variable} ${mono.variable}`}>{children}</div>;
}
