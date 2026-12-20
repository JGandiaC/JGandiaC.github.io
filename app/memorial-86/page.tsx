import type { Metadata } from "next";
import Memorial from "./Memorial";

export const metadata: Metadata = {
  title: "86 | Memorial",
  description: "Memorial digital interactivo dedicado a los caídos del Sector 86. Chapas, nombres y lirios rojos.",
};

export default function MemorialPage() {
  return <Memorial />;
}
