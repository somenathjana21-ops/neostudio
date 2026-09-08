import { requireMember } from "@/lib/server/auth";
import { getProfileByMemberId } from "@/lib/server/memberProfiles";
import ProfileEditorClient from "./ProfileEditorClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Profile — NEOSTUDIO",
  description: "Personal collective dossier and public portfolio profile settings.",
};

export default async function ProfilePage() {
  const member = await requireMember();
  const profile = await getProfileByMemberId(member.id);

  return (
    <ProfileEditorClient
      member={{
        id: member.id,
        displayName: member.displayName,
        role: member.role,
        avatarUrl: profile?.avatar_url ?? null,
      }}
      initialProfile={profile}
    />
  );
}
