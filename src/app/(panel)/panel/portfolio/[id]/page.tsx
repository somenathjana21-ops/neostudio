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
  await requireMember();
  const { id } = await params;

  const project = await getProjectByIdAdmin(id);
  if (!project) {
    notFound();
  }

  const media = await listMediaForProject(id);

  return <ProjectEditorClient project={project} initialMedia={media} />;
}
