import { requireMember } from "@/lib/server/auth";
import { listAllProjectsAdmin } from "@/lib/server/projects";
import { getClientById } from "@/lib/server/clients";
import PortfolioClient from "./PortfolioClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portfolio Admin — NEOSTUDIO",
  description: "Collective showcase projects management, media, and publishing",
};

export default async function PortfolioAdminPage({
  searchParams,
}: {
  searchParams?: Promise<{ client_id?: string }>;
}) {
  const member = await requireMember();
  const params = searchParams ? await searchParams : undefined;
  const clientId = params?.client_id;

  const [projects, draftClient] = await Promise.all([
    listAllProjectsAdmin(member.teamId),
    clientId ? getClientById(clientId) : null,
  ]);

  const clientForDraft =
    draftClient && draftClient.team_id === member.teamId ? draftClient : null;

  return (
    <PortfolioClient
      initialProjects={projects}
      initialClientForDraft={clientForDraft || undefined}
    />
  );
}
