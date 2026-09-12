import { notFound } from "next/navigation";
import { requireMember } from "@/lib/server/auth";
import { getClientById } from "@/lib/server/clients";
import { listClientMessages, listPinnedMessages } from "@/lib/server/clientMessages";
import VaultClient from "./VaultClient";

export const dynamic = "force-dynamic";

export default async function ClientVaultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const currentMember = await requireMember();
  const { id } = await params;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) {
    notFound();
  }

  const client = await getClientById(id);
  if (!client || client.team_id !== currentMember.teamId) {
    notFound();
  }

  const [initialMessages, initialPinned] = await Promise.all([
    listClientMessages(id),
    listPinnedMessages(id),
  ]);

  return (
    <VaultClient
      client={client}
      initialMessages={initialMessages}
      initialPinned={initialPinned}
      currentMember={{
        id: currentMember.id,
        displayName: currentMember.displayName,
        role: currentMember.role,
        avatarUrl: null,
      }}
    />
  );
}
