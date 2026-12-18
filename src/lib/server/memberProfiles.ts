import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "./supabase";
import type { Json } from "@/lib/shared/database.types";

export interface PublicMemberProfile {
  member_id: string;
  display_name: string;
  headline: string | null;
  bio: string | null;
  skills: string[];
  avatar_url: string | null;
  socials: Record<string, string>;
  sort_order: number;
}

export async function getPublicTeamProfiles(): Promise<PublicMemberProfile[]> {
  const { data, error } = await supabaseAdmin
    .from("member_profiles")
    .select(`
      member_id,
      headline,
      bio,
      skills,
      avatar_url,
      socials,
      sort_order,
      members!inner(display_name)
    `)
    .eq("is_public", true)
    .eq("members.is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch public team profiles: ${error.message}`);
  }

  return (data || []).map((row) => {
    // Narrow select ensures only display_name is retrieved from members
    const memberObj = Array.isArray(row.members) ? row.members[0] : row.members;
    return {
      member_id: row.member_id,
      display_name: memberObj?.display_name ?? "Collective Member",
      headline: row.headline,
      bio: row.bio,
      skills: row.skills ?? [],
      avatar_url: row.avatar_url,
      socials: (row.socials as Record<string, string>) || {},
      sort_order: row.sort_order,
    };
  });
}

export const getCachedPublicTeamProfiles = cache(
  unstable_cache(getPublicTeamProfiles, ["public-team-profiles"], {
    tags: ["team-profiles"],
    revalidate: 3600,
  })
);

export async function getProfileByMemberId(memberId: string) {
  const { data, error } = await supabaseAdmin
    .from("member_profiles")
    .select("member_id, headline, bio, skills, avatar_url, socials, is_public, sort_order")
    .eq("member_id", memberId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch profile: ${error.message}`);
  }

  return data;
}

export async function upsertMemberProfile(
  memberId: string,
  profile: {
    headline?: string | null;
    bio?: string | null;
    skills?: string[];
    avatar_url?: string | null;
    socials?: Json;
    is_public?: boolean;
    sort_order?: number;
  }
) {
  const { data, error } = await supabaseAdmin
    .from("member_profiles")
    .upsert({
      member_id: memberId,
      ...profile,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to upsert member profile: ${error.message}`);
  }

  return data;
}

export async function listProfilesForMembers(memberIds: string[]) {
  if (!memberIds.length) return [];
  const { data, error } = await supabaseAdmin
    .from("member_profiles")
    .select("member_id, headline, bio, skills, avatar_url, socials, is_public, sort_order")
    .in("member_id", memberIds);

  if (error) {
    throw new Error(`Failed to list member profiles: ${error.message}`);
  }

  return data || [];
}

