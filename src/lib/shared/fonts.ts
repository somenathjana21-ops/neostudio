import { Archivo_Black } from "next/font/google";

// Brutalist display font — isolated to /panel, /login, /styleguide, and error
// pages so public (editorial) routes never download Archivo Black.
export const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
