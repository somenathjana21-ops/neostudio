import type { Metadata } from "next";
import { LoginClient } from "./LoginClient";
import { archivoBlack } from "@/lib/shared/fonts";

export const metadata: Metadata = {
  title: "Team Access — NEOSTUDIO",
  description: "Private team gate for collective members.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <div className={`${archivoBlack.variable} min-h-screen w-full flex flex-col`}>
      <LoginClient />
    </div>
  );
}
