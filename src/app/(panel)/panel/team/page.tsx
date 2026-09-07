import { requireAdmin } from "@/lib/server/auth";
import { listMembersAdmin } from "@/lib/server/members";
import TeamClient from "./TeamClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Team & Codes — NEOSTUDIO",
  description: "Collective member access credentials and permissions management",
};

export default async function TeamPage() {
  const currentAdmin = await requireAdmin();
  const members = await listMembersAdmin(currentAdmin.teamId);

  return (
    <TeamClient
      currentAdminId={currentAdmin.id}
      initialMembers={members}
    />
  );
}
