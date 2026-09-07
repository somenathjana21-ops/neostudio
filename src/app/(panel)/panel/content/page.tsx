import { requireMember } from "@/lib/server/auth";
import { getAllSiteContent } from "@/lib/server/siteContent";
import ContentEditorClient from "./ContentEditorClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Site Content Editor — NEOSTUDIO",
  description: "Direct editorial control over studio manifesto, hero, and public copy",
};

export default async function ContentEditorPage() {
  await requireMember();
  const content = await getAllSiteContent();

  return <ContentEditorClient initialContent={content} />;
}
