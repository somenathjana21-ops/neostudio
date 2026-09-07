import { requireMember } from "@/lib/server/auth";
import { listAllProjectsAdmin } from "@/lib/server/projects";
import PortfolioClient from "./PortfolioClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portfolio Admin — NEOSTUDIO",
  description: "Collective showcase projects management, media, and publishing",
};

export default async function PortfolioAdminPage() {
  await requireMember();
  const projects = await listAllProjectsAdmin();

  return <PortfolioClient initialProjects={projects} />;
}
