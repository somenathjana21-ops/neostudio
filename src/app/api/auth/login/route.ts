import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/shared/schemas";
import {
  hashIp,
  countRecentFailedAttempts,
  recordLoginAttempt,
  pruneOldLoginAttempts,
} from "@/lib/server/loginAttempts";
import { getMemberByPrefix, updateLastLogin } from "@/lib/server/members";
import {
  mintSessionToken,
  setSessionCookie,
  DUMMY_HASH,
} from "@/lib/server/auth";

export async function POST(req: NextRequest) {
  // 1. Parse client IP and compute salted sha256 hash
  const forwardedFor = req.headers.get("x-forwarded-for");
  const rawIp = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
  const ipHash = hashIp(rawIp);

  // 2. Rate limit FIRST before touching the code or database lookup
  const failedCount = await countRecentFailedAttempts(ipHash, 15);
  if (failedCount >= 5) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  // Parse request body
  let bodyJson: unknown;
  try {
    bodyJson = await req.json();
  } catch {
    return NextResponse.json({ error: "That code isn't valid." }, { status: 401 });
  }

  const parsed = loginSchema.safeParse(bodyJson);
  if (!parsed.success) {
    // Run dummy compare to equalize timing
    await bcrypt.compare("NEO_DUMMY_SECRET_FOR_TIMING", DUMMY_HASH);
    await recordLoginAttempt(ipHash, null, false);
    return NextResponse.json({ error: "That code isn't valid." }, { status: 401 });
  }

  const code = parsed.data.code;

  // 3. Shape check: NEO-<6 chars>-<16 chars>
  const parts = code.split("-");
  if (parts.length !== 3 || parts[0] !== "NEO" || parts[1].length !== 6 || parts[2].length !== 16) {
    await bcrypt.compare("NEO_DUMMY_SECRET_FOR_TIMING", DUMMY_HASH);
    await recordLoginAttempt(ipHash, null, false);
    return NextResponse.json({ error: "That code isn't valid." }, { status: 401 });
  }

  const prefix = parts[1];
  const secret = parts[2];

  // 4. Lookup member by prefix
  const member = await getMemberByPrefix(prefix);

  // 5. If no member found, or inactive, or password compare fails -> same 401 error
  if (!member || !member.is_active) {
    await bcrypt.compare(secret, DUMMY_HASH);
    await recordLoginAttempt(ipHash, prefix, false);
    return NextResponse.json({ error: "That code isn't valid." }, { status: 401 });
  }

  const matches = await bcrypt.compare(secret, member.code_hash);
  if (!matches) {
    await recordLoginAttempt(ipHash, prefix, false);
    return NextResponse.json({ error: "That code isn't valid." }, { status: 401 });
  }

  // 6. Login Success
  await recordLoginAttempt(ipHash, prefix, true);
  await updateLastLogin(member.id);
  // Asynchronous cleanup of old attempts
  pruneOldLoginAttempts(24).catch(() => {});

  const token = await mintSessionToken(member);
  await setSessionCookie(token);

  return NextResponse.json({
    ok: true,
    member: {
      id: member.id,
      displayName: member.display_name,
      role: member.role,
    },
  });
}
