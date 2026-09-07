import { NextResponse } from "next/server";
import { requireMember } from "@/lib/server/auth";
import { listClientMessages } from "@/lib/server/clientMessages";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireMember();

    const { id: clientId } = await context.params;
    if (!clientId) {
      return NextResponse.json({ error: "Missing client ID" }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const since = searchParams.get("since") || undefined;

    const messages = await listClientMessages(clientId, since);

    return NextResponse.json({ messages });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load messages";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
