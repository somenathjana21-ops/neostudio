import { requireMember } from "@/lib/server/auth";
import { listClients } from "@/lib/server/clients";
import { ClientsClient } from "./ClientsClient";

export default async function ClientsPage() {
  const member = await requireMember();
  const clients = await listClients(member.teamId);

  return (
    <main className="p-6 md:p-12 flex flex-col gap-8 max-w-7xl">
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b-[3px] border-[var(--ink)] pb-6 gap-4">
        <div>
          <span className="font-mono text-xs uppercase font-bold text-[var(--smoke)] tracking-widest">
            COLLECTIVE WORKSPACES
          </span>
          <h1
            style={{ fontFamily: "var(--font-display)" }}
            className="text-4xl sm:text-5xl uppercase tracking-tight mt-1"
          >
            Client Workspaces
          </h1>
        </div>

        <span className="font-mono text-xs font-bold bg-[var(--ink)] text-[var(--paper)] px-3 py-1 self-start md:self-auto">
          COUNT: {clients.length} WORKSPACES
        </span>
      </header>

      <ClientsClient
        initialClients={clients}
        isAdmin={member.role === "admin"}
      />
    </main>
  );
}
