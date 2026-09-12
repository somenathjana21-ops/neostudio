import { notFound } from "next/navigation";
import { requireMember } from "@/lib/server/auth";
import { getProjectByIdAdmin } from "@/lib/server/projects";
import { listMediaForProject } from "@/lib/server/projectMedia";
import ProjectEditorClient from "./ProjectEditorClient";

export const dynamic = "force-dynamic";

export default async function ProjectEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const member = await requireMember();
  const { id } = await params;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (!isUuid) {
    notFound();
  }

  const project = await getProjectByIdAdmin(id);
  if (!project || project.team_id !== member.teamId) {
    notFound();
  }

  const media = await listMediaForProject(id);

  return <ProjectEditorClient project={project} initialMedia={media} />;
}
