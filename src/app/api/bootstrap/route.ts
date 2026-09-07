import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/lib/server/supabase";
import { env } from "@/lib/server/env";
import { generateAccessCode, hashSecret } from "@/lib/server/auth";
import { recordAuditLog } from "@/lib/server/auditLog";

export async function POST(req: NextRequest) {
  // 1. CHECK FIRST: If any row exists in teams, return 410 Gone immediately.
  const { count, error: countError } = await supabaseAdmin
    .from("teams")
    .select("id", { count: "exact", head: true });

  if (countError) {
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  if (count && count > 0) {
    return NextResponse.json(
      { error: "Bootstrap permanently closed. Team already initialized." },
      { status: 410 }
    );
  }

  // 2. Compare header to BOOTSTRAP_SECRET in constant time
  const secretHeader = req.headers.get("x-bootstrap-secret") || "";
  const expectedBuf = Buffer.from(env.BOOTSTRAP_SECRET, "utf8");
  const providedBuf = Buffer.from(secretHeader, "utf8");

  const match =
    expectedBuf.length === providedBuf.length &&
    timingSafeEqual(expectedBuf, providedBuf);

  if (!match) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 3. Create the initial team & first admin member
  const { data: team, error: teamError } = await supabaseAdmin
    .from("teams")
    .insert({
      name: "NEOSTUDIO",
      slug: "neostudio",
    })
    .select("id, name, slug")
    .single();

  if (teamError || !team) {
    return NextResponse.json(
      { error: `Failed to create team: ${teamError?.message}` },
      { status: 500 }
    );
  }

  const { prefix, secret, fullCode } = generateAccessCode();
  const codeHash = await hashSecret(secret);

  const { data: member, error: memberError } = await supabaseAdmin
    .from("members")
    .insert({
      team_id: team.id,
      display_name: "Founding Admin",
      role: "admin",
      code_prefix: prefix,
      code_hash: codeHash,
      is_active: true,
    })
    .select("id, display_name, role, code_prefix")
    .single();

  if (memberError || !member) {
    return NextResponse.json(
      { error: `Failed to create member: ${memberError?.message}` },
      { status: 500 }
    );
  }

  // Create empty profile
  await supabaseAdmin.from("member_profiles").insert({
    member_id: member.id,
    headline: "Founding Member & Collective Admin",
    bio: "Core contributor to NEOSTUDIO.",
    skills: ["Creative Direction", "Architecture", "Engineering"],
    is_public: true,
    sort_order: 0,
  });

  // Log to audit table WITHOUT credential material
  await recordAuditLog({
    memberId: member.id,
    action: "system.bootstrap",
    entity: "teams",
    entityId: team.id,
    meta: {
      teamName: team.name,
      adminMemberId: member.id,
    },
  });

  // 4. Return the plaintext code ONCE in the response body
  return NextResponse.json({
    ok: true,
    team: { id: team.id, name: team.name, slug: team.slug },
    member: { id: member.id, displayName: member.display_name, role: member.role },
    code: fullCode,
  });
}
