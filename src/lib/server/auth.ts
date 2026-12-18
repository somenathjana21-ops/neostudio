import "server-only";
import { cache } from "react";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import { supabaseAdmin } from "./supabase";

const CROCKFORD_CHARS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const SESSION_COOKIE_NAME = "neo_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  sub: string;
  tid: string;
  role: "admin" | "member";
  name: string;
  iat?: number;
  exp?: number;
}

export interface SessionUser {
  id: string;
  teamId: string;
  displayName: string;
  role: "admin" | "member";
}

function getJwtKey(): Uint8Array {
  return new TextEncoder().encode(env.SESSION_SECRET);
}

function randomCrockford(length: number): string {
  const bytes = randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += CROCKFORD_CHARS[bytes[i] % 32];
  }
  return result;
}

export function generateAccessCode(): { prefix: string; secret: string; fullCode: string } {
  const prefix = randomCrockford(6);
  const secret = randomCrockford(16);
  const fullCode = `NEO-${prefix}-${secret}`;
  return { prefix, secret, fullCode };
}

export async function hashSecret(secret: string): Promise<string> {
  return bcrypt.hash(secret, 12);
}

export async function verifySecret(secret: string, hash: string): Promise<boolean> {
  return bcrypt.compare(secret, hash);
}

export async function mintSessionToken(member: {
  id: string;
  team_id: string;
  role: "admin" | "member";
  display_name: string;
}): Promise<string> {
  return new SignJWT({
    sub: member.id,
    tid: member.team_id,
    role: member.role,
    name: member.display_name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey(), {
      algorithms: ["HS256"],
    });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

const resolveSessionMember = cache(async (sessionCookie: string): Promise<SessionUser | null> => {
  const payload = await verifySessionToken(sessionCookie);
  if (!payload || !payload.sub) {
    return null;
  }

  // Live database check on every HTTP request / Server Action (deduplicated within one render pass).
  const { data: member, error } = await supabaseAdmin
    .from("members")
    .select("id, team_id, display_name, role, is_active")
    .eq("id", payload.sub)
    .maybeSingle();

  if (error || !member || !member.is_active) {
    return null;
  }

  return {
    id: member.id,
    teamId: member.team_id,
    displayName: member.display_name,
    role: member.role as "admin" | "member",
  };
});

/**
 * Re-reads members.is_active and members.role from DB on every request.
 * Per-request memoized via React cache() so layouts and pages share one lookup.
 * Immediate revocation boundary.
 */
export async function requireMember(): Promise<SessionUser> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  const member = await resolveSessionMember(sessionCookie);
  if (!member) {
    // Member revoked, invalid token, or deleted mid-session
    redirect("/login");
  }

  return member;
}

/**
 * Verifies member session and asserts role === 'admin'.
 * @throws {Error} If session is invalid, member not found, or member role is not 'admin'.
 * Callers should use isRedirectError() to catch Next.js redirects from requireMember().
 */
export async function requireAdmin(): Promise<SessionUser> {
  const session = await requireMember();
  if (session.role !== "admin") {
    throw new Error("Forbidden: Admin privileges required");
  }
  return session;
}

export function isRedirectError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "digest" in err &&
    typeof (err as { digest?: unknown }).digest === "string" &&
    (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}
