import type { Metadata } from "next";
import { StyleguideClient } from "./StyleguideClient";

export const metadata: Metadata = {
  title: "Styleguide — NEOSTUDIO",
  description: "Living design system and token dictionary.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StyleguidePage() {
  return <StyleguideClient />;
}
