import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clearSessionCookie, verifySessionToken } from "@/lib/server/auth";
import { recordAuditLog } from "@/lib/server/auditLog";

export async function POST() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("neo_session")?.value;

  if (sessionToken) {
    const payload = await verifySessionToken(sessionToken);
    if (payload?.sub) {
      await recordAuditLog({
        memberId: payload.sub,
        action: "auth.logout",
        entity: "members",
        entityId: payload.sub,
      });
    }
  }

  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
