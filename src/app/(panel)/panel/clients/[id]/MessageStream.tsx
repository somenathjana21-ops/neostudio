"use client";

import React, { useEffect, useRef } from "react";
import MessageItem, { ExtendedMessage } from "./MessageItem";
import { EmptyState } from "@/components/ui/EmptyState";

interface MessageStreamProps {
  messages: ExtendedMessage[];
  currentMemberId: string;
  onPinToggle: (messageId: string, currentPin: boolean) => Promise<void>;
  onEdit: (messageId: string, newBody: string) => Promise<void>;
  onDelete: (messageId: string) => Promise<void>;
  onViewImage: (messageId: string, name: string) => void;
  onDownloadFile: (messageId: string, name: string) => void;
  onRetry?: (message: ExtendedMessage) => void;
}

function getDayKey(isoString: string): string {
  try {
    const d = new Date(isoString);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  } catch {
    return "UNKNOWN";
  }
}

function formatDayLabel(dayKey: string): string {
  if (dayKey === "UNKNOWN") return "// ARCHIVE";

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  if (dayKey === todayKey) {
    return `// TODAY — ${today.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
  }
  if (dayKey === yesterdayKey) {
    return `// YESTERDAY — ${yesterday.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
  }

  const [y, m, d] = dayKey.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return `// ${dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
}

export default function MessageStream({
  messages,
  currentMemberId,
  onPinToggle,
  onEdit,
  onDelete,
  onViewImage,
  onDownloadFile,
  onRetry,
}: MessageStreamProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(messages.length);

  // Scroll to bottom on mount and when new messages append
  useEffect(() => {
    if (messages.length > prevCountRef.current || prevCountRef.current === 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <EmptyState
          title="VAULT STREAM EMPTY"
          description="No client notes, messages, or files logged yet. Record notes, share links, or drop project files below."
        />
      </div>
    );
  }

  // Group messages by day
  const grouped: { dayKey: string; items: ExtendedMessage[] }[] = [];
  let currentGroup: { dayKey: string; items: ExtendedMessage[] } | null = null;

  for (const msg of messages) {
    const day = getDayKey(msg.created_at);
    if (!currentGroup || currentGroup.dayKey !== day) {
      currentGroup = { dayKey: day, items: [msg] };
      grouped.push(currentGroup);
    } else {
      currentGroup.items.push(msg);
    }
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 py-6 sm:px-6">
      {grouped.map((group) => (
        <div key={group.dayKey} className="mb-8">
          {/* Day Divider */}
          <div className="my-4 flex items-center gap-3">
            <div className="h-[2px] flex-1 bg-ink/20" />
            <div className="border-2 border-ink bg-paper-dark px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
              {formatDayLabel(group.dayKey)}
            </div>
            <div className="h-[2px] flex-1 bg-ink/20" />
          </div>

          {/* Day Messages */}
          <div className="space-y-1">
            {group.items.map((msg) => (
              <MessageItem
                key={msg.id}
                message={msg}
                currentMemberId={currentMemberId}
                onPinToggle={onPinToggle}
                onEdit={onEdit}
                onDelete={onDelete}
                onViewImage={onViewImage}
                onDownloadFile={onDownloadFile}
                onRetry={onRetry}
              />
            ))}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
