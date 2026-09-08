"use client";

import React, { useState, useSyncExternalStore } from "react";
import type { EnrichedClientMessage } from "@/lib/server/clientMessages";
import { Avatar } from "@/components/ui/Avatar";

let currentClock = typeof window !== "undefined" ? Date.now() : 0;
const clockListeners = new Set<() => void>();

if (typeof window !== "undefined") {
  setInterval(() => {
    currentClock = Date.now();
    clockListeners.forEach((fn) => fn());
  }, 10000);
}

function subscribeClock(callback: () => void) {
  clockListeners.add(callback);
  return () => {
    clockListeners.delete(callback);
  };
}

function getClockSnapshot() {
  return currentClock;
}

function getServerClockSnapshot() {
  return 0;
}

export interface ExtendedMessage extends EnrichedClientMessage {
  _optimistic?: boolean;
  _failed?: boolean;
  _pendingFile?: File | null;
}

interface MessageItemProps {
  message: ExtendedMessage;
  currentMemberId: string;
  onPinToggle: (messageId: string, currentPin: boolean) => Promise<void>;
  onEdit: (messageId: string, newBody: string) => Promise<void>;
  onDelete: (messageId: string) => Promise<void>;
  onViewImage: (messageId: string, name: string) => void;
  onDownloadFile: (messageId: string, name: string) => void;
  onRetry?: (message: ExtendedMessage) => void;
}

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MessageItem({
  message,
  currentMemberId,
  onPinToggle,
  onEdit,
  onDelete,
  onViewImage,
  onDownloadFile,
  onRetry,
}: MessageItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(message.body || "");
  const [isActionLoading, setIsActionLoading] = useState(false);

  const isOwn = message.member_id === currentMemberId;
  const isDeleted = Boolean(message.deleted_at);

  const now = useSyncExternalStore(subscribeClock, getClockSnapshot, getServerClockSnapshot);
  const isWithin15Min =
    now > 0 && now - new Date(message.created_at).getTime() < 15 * 60 * 1000;

  const canEdit = isOwn && !isDeleted && isWithin15Min && !message._optimistic;
  const canDelete = isOwn && !isDeleted && !message._optimistic;

  async function handleSaveEdit() {
    if (!editBody.trim()) return;
    setIsActionLoading(true);
    try {
      await onEdit(message.id, editBody);
      setIsEditing(false);
    } finally {
      setIsActionLoading(false);
    }
  }

  // Tombstone representation
  if (isDeleted) {
    return (
      <div
        id={`msg-${message.id}`}
        className={`my-2 flex ${isOwn ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`max-w-[85%] sm:max-w-[70%] border-2 border-dashed border-ink/40 bg-paper-dark/60 px-4 py-2 text-xs font-mono text-muted`}
        >
          <span className="font-bold uppercase">
            [MESSAGE REMOVED BY {message.member_name.toUpperCase()}]
          </span>
          <span className="ml-3 text-[10px] italic">{formatTime(message.created_at)}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      id={`msg-${message.id}`}
      className={`group my-3 flex flex-col ${isOwn ? "items-end" : "items-start"}`}
    >
      <div
        className={`relative max-w-[90%] sm:max-w-[75%] border-3 border-ink bg-paper p-3.5 shadow-[4px_4px_0_0_var(--color-ink)] ${
          isOwn ? "border-l-5 border-l-ink" : "border-l-5 border-l-acid"
        } ${message.is_pinned ? "ring-2 ring-electric" : ""}`}
      >
        {/* Pinned stamp if pinned */}
        {message.is_pinned && (
          <div className="absolute -top-3 right-3 border-2 border-ink bg-electric px-2 py-0.5 font-mono text-[10px] font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)]">
            📌 PINNED
          </div>
        )}

        {/* Message Header */}
        <div className="mb-2 flex items-center justify-between gap-3 border-b-2 border-ink/20 pb-1.5 font-mono text-xs">
          <div className="flex items-center gap-2">
            <Avatar name={message.member_name} alt={message.member_name} size="sm" />
            <span className="font-bold text-ink truncate max-w-[150px]">
              {message.member_name}
            </span>
            {isOwn && (
              <span className="border border-ink bg-paper-dark px-1 text-[9px] font-bold uppercase">
                YOU
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted">
            {message.edited_at && <span title={message.edited_at}>(edited)</span>}
            <span>{formatTime(message.created_at)}</span>
          </div>
        </div>

        {/* Message Body or Editor */}
        {isEditing ? (
          <div className="mt-2 space-y-2">
            <textarea
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              className="w-full border-2 border-ink bg-paper-dark p-2 font-sans text-sm text-ink focus:outline-hidden"
              rows={3}
              aria-label="Edit message body"
            />
            <div className="flex items-center justify-end gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="min-h-[44px] min-w-[44px] px-3 py-2 text-muted hover:text-ink cursor-pointer inline-flex items-center justify-center"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isActionLoading}
                className="min-h-[44px] min-w-[44px] border-2 border-ink bg-acid px-4 py-2 font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper cursor-pointer inline-flex items-center justify-center"
              >
                {isActionLoading ? "SAVING..." : "SAVE"}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Plain text / link body */}
            {message.body && (
              <div className="font-sans text-sm text-ink whitespace-pre-wrap break-words leading-relaxed">
                {message.body}
              </div>
            )}

            {/* Link preview card */}
            {message.kind === "link" && message.body && (
              <div className="mt-2 border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs shadow-[2px_2px_0_0_var(--color-ink)]">
                <div className="flex items-center justify-between text-muted text-[10px] uppercase font-bold mb-1">
                  <span>LINK PREVIEW</span>
                  <span>EXTERNAL ↗</span>
                </div>
                <a
                  href={message.body}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-electric hover:underline break-all block"
                >
                  {message.body}
                </a>
              </div>
            )}

            {/* Image attachment */}
            {message.kind === "image" && message.attachment_name && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => onViewImage(message.id, message.attachment_name || "image")}
                  className="group/img relative block overflow-hidden border-2 border-ink bg-paper-dark p-1 text-left shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper"
                  aria-label={`View full image ${message.attachment_name}`}
                >
                  <div className="flex items-center gap-2 p-1 font-mono text-xs text-ink">
                    <span className="font-bold">🖼 {message.attachment_name}</span>
                    <span className="text-[10px] text-muted">
                      ({formatFileSize(message.attachment_size)})
                    </span>
                  </div>
                  <div className="flex items-center justify-center border border-ink bg-ink/5 py-4 font-mono text-xs font-bold text-ink group-hover/img:bg-acid/20">
                    CLICK TO VIEW IN LIGHTBOX ↗
                  </div>
                </button>
              </div>
            )}

            {/* General file attachment */}
            {message.kind === "file" && message.attachment_name && (
              <div className="mt-2.5 flex items-center justify-between border-2 border-ink bg-paper-dark p-2.5 font-mono text-xs shadow-[2px_2px_0_0_var(--color-ink)]">
                <div className="flex items-center gap-2 truncate mr-2">
                  <span className="text-base">📄</span>
                  <div className="truncate">
                    <div className="font-bold text-ink truncate">
                      {message.attachment_name}
                    </div>
                    <div className="text-[10px] text-muted">
                      {formatFileSize(message.attachment_size)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDownloadFile(message.id, message.attachment_name || "file")}
                  className="shrink-0 min-h-[44px] min-w-[44px] inline-flex items-center justify-center border-2 border-ink bg-paper px-3 py-2 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
                  aria-label={`Download ${message.attachment_name || "file"}`}
                >
                  DOWNLOAD ↓
                </button>
              </div>
            )}
          </>
        )}

        {/* Optimistic send / failed indicators */}
        {message._optimistic && (
          <div className="mt-2 flex items-center justify-between border-t border-ink/20 pt-1 font-mono text-[10px]">
            <span className="text-muted italic">SENDING MESSAGE...</span>
          </div>
        )}

        {message._failed && (
          <div className="mt-2 flex items-center justify-between border-t border-danger pt-1 font-mono text-[10px] text-danger">
            <span className="font-bold">⚠ FAILED TO SEND</span>
            {onRetry && (
              <button
                type="button"
                onClick={() => onRetry(message)}
                className="font-bold underline hover:text-ink cursor-pointer min-h-[44px] inline-flex items-center px-2"
              >
                RETRY
              </button>
            )}
          </div>
        )}

        {/* Hover / Context Actions Row */}
        {!message._optimistic && !message._failed && (
          <div className="mt-2 flex items-center justify-between border-t border-ink/20 pt-1.5 font-mono text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPinToggle(message.id, message.is_pinned)}
                className="text-muted hover:text-ink hover:underline cursor-pointer min-h-[44px] inline-flex items-center px-2"
                title={message.is_pinned ? "Unpin message" : "Pin message to top"}
              >
                {message.is_pinned ? "UNPIN" : "📌 PIN"}
              </button>
            </div>

            <div className="flex items-center gap-3">
              {canEdit && !isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-muted hover:text-ink hover:underline cursor-pointer min-h-[44px] inline-flex items-center px-2"
                >
                  EDIT
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Soft delete this message? It will be replaced by a tombstone.")) {
                      onDelete(message.id);
                    }
                  }}
                  className="text-danger/80 hover:text-danger hover:underline cursor-pointer min-h-[44px] inline-flex items-center px-2"
                >
                  DELETE
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
