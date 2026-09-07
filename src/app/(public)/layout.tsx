import { Header } from "@/components/public/Header";
import { Footer } from "@/components/public/Footer";
import { CursorBlob } from "@/components/ui/CursorBlob";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink selection:bg-acid selection:text-ink">
      <CursorBlob />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
