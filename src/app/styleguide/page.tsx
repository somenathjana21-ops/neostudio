import type { Metadata } from "next";
import { StyleguideClient } from "./StyleguideClient";
import { archivoBlack } from "@/lib/shared/fonts";

export const metadata: Metadata = {
  title: "Styleguide — NEOSTUDIO",
  description: "Living design system and token dictionary.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StyleguidePage() {
  return (
    <div className={`${archivoBlack.variable} min-h-screen w-full flex flex-col`}>
      <StyleguideClient />
    </div>
  );
}
