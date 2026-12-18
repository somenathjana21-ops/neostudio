import { requireMember } from "@/lib/server/auth";
import { getMemberById } from "@/lib/server/members";
import { countActiveClients } from "@/lib/server/clients";
import { countDraftProjects } from "@/lib/server/projects";
import { countPendingInquiries } from "@/lib/server/inquiries";
import { listRecentAuditLogs, type AuditEntry } from "@/lib/server/auditLog";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { CountUp } from "@/components/ui/CountUp";
import Link from "next/link";

function formatHumanAction(entry: AuditEntry): string {
  const actor = entry.member_name || "A member";
  const meta = (entry.meta as Record<string, string>) || {};

  switch (entry.action) {
    case "client.create":
    case "create_client":
      return `${actor} created client "${meta.name || "workspace"}"`;
    case "client.update":
    case "update_client":
      return `${actor} updated client "${meta.name || "details"}"`;
    case "client.archive":
    case "archive_client":
      return `${actor} archived a client workspace`;
    case "client.hard_delete":
    case "hard_delete_client":
      return `${actor} permanently deleted client "${meta.name || ""}"`;
    case "project.create":
    case "create_project":
      return `${actor} drafted project "${meta.title || "new project"}"`;
    case "project.publish":
    case "publish_project":
      return `${actor} published project "${meta.title || ""}"`;
    case "project.unpublish":
    case "unpublish_project":
      return `${actor} unpublished project "${meta.title || ""}"`;
    case "project.update":
    case "update_project":
      return `${actor} updated project "${meta.title || ""}"`;
    case "project.delete":
    case "delete_project":
      return `${actor} deleted a project`;
    case "reorder_projects":
      return `${actor} reordered portfolio projects index`;
    case "upload_project_media":
      return `${actor} uploaded deliverable media`;
    case "update_project_media":
      return `${actor} updated media details`;
    case "reorder_project_media":
      return `${actor} reordered deliverable gallery`;
    case "delete_project_media":
      return `${actor} removed a media item`;
    case "send_vault_message":
      return `${actor} posted in client vault`;
    case "edit_vault_message":
      return `${actor} edited a vault directive`;
    case "delete_vault_message":
      return `${actor} removed a vault message`;
    case "pin_vault_message":
      return `${actor} pinned a directive in vault`;
    case "unpin_vault_message":
      return `${actor} unpinned a directive in vault`;
    case "generate_member_code":
      return `${actor} issued access credentials for ${meta.display_name || "a member"}`;
    case "regenerate_member_code":
      return `${actor} rotated credentials for prefix ${meta.new_code_prefix || ""}`;
    case "activate_member":
      return `${actor} activated member account`;
    case "deactivate_member":
      return `${actor} deactivated member access`;
    case "promote_member":
      return `${actor} promoted member to admin role`;
    case "demote_member":
      return `${actor} updated member permissions`;
    case "update_member_profile":
      return `${actor} updated public collective dossier`;
    case "update_site_content":
      return `${actor} updated site copy (${meta.key || "editorial"})`;
    case "reset_site_content":
      return `${actor} restored canonical defaults for ${meta.key || "copy"}`;
    case "system.bootstrap":
      return `Collective workspace initialized by ${actor}`;
    case "auth.logout":
      return `${actor} signed out`;
    default:
      return `${actor} executed ${entry.action.replace(/[._]/g, " ")}`;
  }
}

export default async function DashboardPage() {
  const session = await requireMember();

  // Fetch member details and dashboard metrics in parallel
  const [
    currentMember,
    activeClientsCount,
    unpublishedProjectsCount,
    pendingInquiriesCount,
    recentLogs,
  ] = await Promise.all([
    getMemberById(session.id),
    countActiveClients(session.teamId),
    countDraftProjects(session.teamId),
    countPendingInquiries(),
    listRecentAuditLogs(8),
  ]);

  const lastLoginFormatted = currentMember?.last_login_at
    ? new Date(currentMember.last_login_at).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "First session";

  const metrics = [
    {
      label: "Active Clients",
      count: activeClientsCount ?? 0,
      href: "/panel/clients?status=active",
      accent: "acid" as const,
    },
    {
      label: "Pending Inquiries",
      count: pendingInquiriesCount ?? 0,
      href: "/panel/inquiries",
      accent: "flare" as const,
    },
    {
      label: "Draft Projects",
      count: unpublishedProjectsCount ?? 0,
      href: "/panel/portfolio",
      accent: "bubble" as const,
    },
    {
      label: "Active Vaults",
      count: activeClientsCount ?? 0,
      href: "/panel/clients",
      accent: "aqua" as const,
    },
  ];

  return (
    <main className="p-6 md:p-12 flex flex-col gap-10 max-w-6xl">
      {/* Header Banner */}
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b-[3px] border-[var(--ink)] pb-6 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Tag surface="paper" pill={false} size="sm">
              ROLE:{session.role.toUpperCase()}
            </Tag>
            <span className="font-mono text-xs text-[var(--smoke)]">
              LAST AUTH: {lastLoginFormatted}
            </span>
          </div>

          <h1
            style={{ fontFamily: "var(--font-display)" }}
            className="text-4xl sm:text-5xl uppercase tracking-tight"
          >
            Welcome, {session.displayName}
          </h1>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--smoke)] mt-1">
            NEOSTUDIO COLLECTIVE SYSTEM STATUS: ACTIVE
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2">
          <Barcode height={30} width={130} />
          <span className="font-mono text-[10px] text-[var(--smoke)]">PANEL REV 1.0</span>
        </div>
      </header>

      {/* Metric Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m) => (
          <Link key={m.label} href={m.href} className="group">
            <Card
              surface="paper"
              shadow="md"
              interactive={true}
              className="h-full flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="font-mono text-xs uppercase font-bold tracking-wider text-[var(--smoke)]">
                  {m.label}
                </span>
                <Tag surface={m.accent} size="sm">
                  LIVE
                </Tag>
              </div>

              <div
                style={{ fontFamily: "var(--font-display)" }}
                className="text-5xl sm:text-6xl mt-6 uppercase tracking-tight"
              >
                <CountUp value={m.count} />
              </div>

              <div className="font-mono text-xs text-[var(--electric)] mt-4 font-bold uppercase group-hover:underline">
                View section →
              </div>
            </Card>
          </Link>
        ))}
      </section>

      {/* Activity Log Feed */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between border-b-[3px] border-[var(--ink)] pb-2">
          <h2
            style={{ fontFamily: "var(--font-display)" }}
            className="text-2xl uppercase tracking-tight"
          >
            Recent Collective Activity
          </h2>
          <span className="font-mono text-xs uppercase font-bold tracking-widest text-[var(--smoke)]">
            AUDIT LOG
          </span>
        </div>

        {recentLogs.length === 0 ? (
          <p className="font-mono text-sm text-[var(--smoke)] py-8">
            No audit log records found yet.
          </p>
        ) : (
          <div className="flex flex-col divide-y-[2px] divide-[var(--ink)] border-[3px] border-[var(--ink)] bg-[var(--paper)]">
            {recentLogs.map((entry) => (
              <div
                key={entry.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 bg-[var(--ink)] text-[var(--paper)] font-bold text-[10px] uppercase">
                    {entry.action.includes("client")
                      ? "CLIENT"
                      : entry.action.includes("project")
                      ? "PROJECT"
                      : entry.action.includes("vault") || entry.action.includes("message")
                      ? "VAULT"
                      : entry.action.includes("member")
                      ? "MEMBER"
                      : entry.action.includes("content")
                      ? "CONTENT"
                      : entry.action.split(".")[0].toUpperCase()}
                  </span>
                  <span className="font-bold text-sm text-[var(--ink)]">
                    {formatHumanAction(entry)}
                  </span>
                </div>

                <time
                  dateTime={entry.created_at}
                  className="text-[var(--smoke)] whitespace-nowrap"
                >
                  {new Date(entry.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  — {new Date(entry.created_at).toLocaleDateString()}
                </time>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
