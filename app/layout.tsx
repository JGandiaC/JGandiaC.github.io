import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://jgandiac.github.io"),
  title: "Javi Gandía — IA, DevOps, ciberseguridad y auditoría interna",
  description:
    "Diseño, construyo y opero plataformas de IA, aplicaciones e infraestructura segura para auditoría interna.",
  openGraph: { images: ["/avatar.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
