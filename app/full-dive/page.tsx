import type { Metadata } from "next";
import FullDive from "./FullDive";

export const metadata: Metadata = {
  title: "Full dive | I+D",
  description:
    "Investigación sobre inmersión neural para el alivio del dolor: por qué el full dive no llega, por qué la analgesia inmersiva se derrumba en lo crónico, y el experimento in silico del lazo cerrado que nadie ha publicado.",
};

export default function FullDivePage() {
  return <FullDive />;
}
