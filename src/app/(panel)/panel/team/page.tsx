import { redirect } from "next/navigation";
import { requireMember } from "@/lib/server/auth";
import { listMembersAdmin } from "@/lib/server/members";
import TeamClient from "./TeamClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Team & Codes — NEOSTUDIO",
  description: "Collective member access credentials and permissions management",
};

export default async function TeamPage() {
  const member = await requireMember();
  if (member.role !== "admin") {
    redirect("/panel");
  }
  const members = await listMembersAdmin(member.teamId);

  return (
    <TeamClient
      currentAdminId={member.id}
      initialMembers={members}
    />
  );
}
