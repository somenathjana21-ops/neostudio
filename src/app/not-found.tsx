import Link from "next/link";
import { Barcode } from "@/components/ui/Barcode";
import { Button } from "@/components/ui/Button";
import { archivoBlack } from "@/lib/shared/fonts";

export default function NotFound() {
  return (
    <main
      className={`${archivoBlack.variable} min-h-[70vh] flex flex-col items-center justify-center bg-paper text-ink p-6 sm:p-12 text-center`}
    >
      <div className="max-w-2xl border-3 border-ink bg-paper p-8 sm:p-16 shadow-[10px_10px_0_0_var(--color-ink)] relative">
        <span className="inline-block border-2 border-ink bg-flare px-3 py-1 font-mono text-xs font-bold uppercase text-paper tracking-widest mb-6">
          STATUS 404 // ADDRESS UNRESOLVED
        </span>

        <h1 className="font-display text-5xl sm:text-7xl font-black uppercase tracking-tight text-ink leading-none">
          NULL ROUTE
        </h1>

        <p className="mt-4 font-mono text-xs sm:text-sm text-muted uppercase leading-relaxed max-w-md mx-auto">
          THE REQUESTED IDENTIFIER DOES NOT EXIST OR HAS BEEN DECOMMISSIONED FROM THE ACTIVE ROUTER.
        </p>

        <div className="my-8 flex justify-center">
          <Barcode height={32} width={160} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/">
            <Button surface="acid" size="md">
              RETURN HOME →
            </Button>
          </Link>
          <Link href="/work">
            <Button surface="paper" size="md">
              VIEW WORK ARCHIVES
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
