export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      <div className="flex flex-col gap-6 max-w-2xl">
        <h1
          style={{ fontFamily: "var(--font-display)" }}
          className="text-6xl tracking-tight uppercase font-normal"
        >
          NEOSTUDIO
        </h1>
        <p
          style={{ fontFamily: "var(--font-body)" }}
          className="text-xl"
        >
          Freelance collective of designers and engineers.
        </p>
        <span
          style={{ fontFamily: "var(--font-mono)" }}
          className="text-sm uppercase tracking-widest"
        >
          SYS:ONLINE // LATENCY:OK
        </span>
      </div>
    </main>
  );
}
