"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ClientRow } from "@/lib/server/clients";
import type { EnrichedClientMessage } from "@/lib/server/clientMessages";
import {
  sendVaultMessageAction,
  editVaultMessageAction,
  deleteVaultMessageAction,
  togglePinMessageAction,
  getSignedVaultUrlAction,
} from "@/lib/server/actions/vault";
import { SURFACES, SurfaceKey } from "@/lib/shared/palette";
import MessageStream from "./MessageStream";
import MessageComposer from "./MessageComposer";
import LightboxModal from "./LightboxModal";
import type { ExtendedMessage } from "./MessageItem";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";

interface VaultClientProps {
  client: ClientRow;
  initialMessages: EnrichedClientMessage[];
  initialPinned: EnrichedClientMessage[];
  currentMember: {
    id: string;
    displayName: string;
    role: string;
    avatarUrl: string | null;
  };
}

export default function VaultClient({
  client,
  initialMessages,
  initialPinned,
  currentMember,
}: VaultClientProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ExtendedMessage[]>(initialMessages);
  const [pinnedOpen, setPinnedOpen] = useState(initialPinned.length > 0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [toastError, setToastError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; name: string } | null>(null);

  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Poll for messages every 4 seconds while tab is visible and no send is in-flight
  useEffect(() => {
    // Decision 4: Pause polling timer while an in-flight send mutation is active
    if (isSending) return;

    let timer: NodeJS.Timeout | null = null;

    async function poll() {
      if (document.visibilityState !== "visible") return;

      const nonOptimistic = messagesRef.current.filter((m) => !m._optimistic);
      const latestId =
        nonOptimistic.length > 0
          ? nonOptimistic[nonOptimistic.length - 1].id
          : undefined;

      try {
        const url = latestId
          ? `/api/panel/clients/${client.id}/messages?since=${latestId}`
          : `/api/panel/clients/${client.id}/messages`;

        const res = await fetch(url);
        if (!res.ok) return;

        const data = await res.json();
        if (data.messages && Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages((prev) => {
            // Idempotent merge: dedupe by server message ID and drop optimistic temp messages
            // whose persisted server message has arrived
            const filtered = prev.filter((existing) => {
              if (!existing._optimistic) return true;
              const matchedIncoming = data.messages.some(
                (serverMsg: ExtendedMessage) =>
                  serverMsg.member_id === existing.member_id &&
                  ((serverMsg.body && serverMsg.body === existing.body) ||
                   (serverMsg.attachment_name && serverMsg.attachment_name === existing.attachment_name))
              );
              return !matchedIncoming;
            });

            const map = new Map(filtered.map((m) => [m.id, m]));
            for (const item of data.messages) {
              map.set(item.id, item);
            }

            return Array.from(map.values()).sort(
              (a, b) =>
                new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            );
          });
        }
      } catch {
        // Polling background network failure ignored
      }
    }

    function startPolling() {
      if (!timer) {
        timer = setInterval(poll, 4000);
      }
    }

    function stopPolling() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        poll();
        startPolling();
      } else {
        stopPolling();
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    startPolling();

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [client.id, isSending]);

  // Derived pinned messages from current state
  const pinnedList = messages.filter((m) => m.is_pinned && !m.deleted_at);

  // Send message
  async function handleSend(bodyText: string, fileToSend: File | null) {
    setIsSending(true);
    const tempId = `temp-${Date.now()}`;
    const isImg = fileToSend?.type.startsWith("image/");

    const optimisticMsg: ExtendedMessage = {
      id: tempId,
      client_id: client.id,
      member_id: currentMember.id,
      member_name: currentMember.displayName,
      member_avatar: currentMember.avatarUrl,
      kind: fileToSend
        ? isImg
          ? "image"
          : "file"
        : /^(https?:\/\/[^\s]+)$/i.test(bodyText)
        ? "link"
        : "text",
      body: bodyText || null,
      attachment_path: null,
      attachment_name: fileToSend ? fileToSend.name : null,
      attachment_mime: fileToSend ? fileToSend.type : null,
      attachment_size: fileToSend ? fileToSend.size : null,
      is_pinned: false,
      created_at: new Date().toISOString(),
      edited_at: null,
      deleted_at: null,
      _optimistic: true,
      _pendingFile: fileToSend,
    };

    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const fd = new FormData();
      fd.append("clientId", client.id);
      if (bodyText) fd.append("body", bodyText);
      if (fileToSend) fd.append("file", fileToSend);

      const result = await sendVaultMessageAction(fd);
      if (result.ok) {
        setMessages((prev) => {
          // If poll already retrieved the persisted message, drop the temp message cleanly
          const alreadyHasPersisted = prev.some((m) => m.id === result.data.id);
          if (alreadyHasPersisted) {
            return prev.filter((m) => m.id !== tempId);
          }
          return prev.map((m) => (m.id === tempId ? result.data : m));
        });
      } else {
        const err = result.error || "Failed to send message";
        setToastError(err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempId ? { ...m, _optimistic: false, _failed: true } : m
          )
        );
      }
    } catch {
      setToastError("Network error while sending message");
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempId ? { ...m, _optimistic: false, _failed: true } : m
        )
      );
    } finally {
      setIsSending(false);
    }
  }

  // Retry sending failed message
  async function handleRetry(failedMsg: ExtendedMessage) {
    setMessages((prev) => prev.filter((m) => m.id !== failedMsg.id));
    await handleSend(failedMsg.body || "", failedMsg._pendingFile || null);
  }

  // Edit message
  async function handleEdit(messageId: string, newBody: string) {
    const res = await editVaultMessageAction(messageId, client.id, newBody);
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, body: newBody, edited_at: new Date().toISOString() }
            : m
        )
      );
    } else {
      setToastError(res.error || "Failed to edit message");
    }
  }

  // Delete message (soft)
  async function handleDelete(messageId: string) {
    const res = await deleteVaultMessageAction(messageId, client.id);
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, deleted_at: new Date().toISOString() }
            : m
        )
      );
    } else {
      setToastError(res.error || "Failed to delete message");
    }
  }

  // Toggle pin
  async function handlePinToggle(messageId: string, currentPin: boolean) {
    const newPin = !currentPin;
    const res = await togglePinMessageAction(messageId, client.id, newPin);
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, is_pinned: newPin } : m))
      );
    } else {
      setToastError(res.error || "Failed to update pin status");
    }
  }

  // View image in Lightbox (mints signed URL on click)
  async function handleViewImage(messageId: string, name: string) {
    setToastError(null);
    const res = await getSignedVaultUrlAction(messageId);
    if (res.ok) {
      setLightbox({ url: res.data, name });
    } else {
      setToastError(res.error || "Failed to obtain secure image URL");
    }
  }

  // Download file (mints signed URL on click)
  async function handleDownloadFile(messageId: string, name: string) {
    setToastError(null);
    const res = await getSignedVaultUrlAction(messageId);
    if (res.ok) {
      const a = document.createElement("a");
      a.href = res.data;
      a.download = name;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      setToastError(res.error || "Failed to obtain secure file download URL");
    }
  }

  // Accent style from palette
  const accentKey = (client.accent_color in SURFACES
    ? client.accent_color
    : "electric") as SurfaceKey;
  const accentDef = SURFACES[accentKey];

  return (
    <div className="flex flex-1 flex-col h-full min-h-0 bg-paper overflow-hidden">
      {/* Toast Error Alert */}
      {toastError && (
        <div className="sticky top-0 z-40 flex items-center justify-between border-b-3 border-ink bg-danger px-4 py-2 text-xs font-mono font-bold text-paper">
          <span>⚠ {toastError}</span>
          <button
            onClick={() => setToastError(null)}
            className="cursor-pointer uppercase underline hover:opacity-80 min-h-[44px] inline-flex items-center px-2"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Vault Header Bar */}
      <div className="shrink-0 border-b-3 border-ink bg-paper-dark px-4 py-3 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/panel/clients"
              className="border-2 border-ink bg-paper px-3 py-2 min-h-[44px] inline-flex items-center justify-center font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-acid active:translate-x-0.5 active:translate-y-0.5"
            >
              ← WORKSPACES
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-ink tracking-tight">
                  {client.name}
                </h1>
                <Tag
                  surface={
                    client.status === "active"
                      ? "acid"
                      : client.status === "lead"
                      ? "electric"
                      : "paper"
                  }
                >
                  {client.status}
                </Tag>
              </div>
              <p className="font-mono text-xs text-muted truncate">
                {client.company || "CONFIDENTIAL CLIENT"} • VAULT LOG
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden border-2 border-ink bg-paper px-3 py-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper-dark"
            >
              {sidebarOpen ? "HIDE DETAILS" : "CLIENT INFO ℹ"}
            </button>
            <div className="hidden sm:block">
              <Barcode height={24} width={120} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Stream + Sidebar */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Chat / Vault Stream Panel */}
        <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
          {/* Pinned Messages Drawer Bar */}
          {pinnedList.length > 0 && (
            <div className="shrink-0 border-b-2 border-ink bg-electric/20 px-4 py-2">
              <div className="flex items-center justify-between font-mono text-xs font-bold text-ink">
                <button
                  type="button"
                  onClick={() => setPinnedOpen(!pinnedOpen)}
                  className="flex items-center gap-2 hover:underline cursor-pointer min-h-[44px] px-1"
                >
                  <span>📌 PINNED DIRECTIVES ({pinnedList.length})</span>
                  <span>{pinnedOpen ? "▲ HIDE" : "▼ VIEW"}</span>
                </button>
              </div>

              {pinnedOpen && (
                <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto">
                  {pinnedList.map((pin) => (
                    <div
                      key={pin.id}
                      className="flex items-center justify-between border border-ink bg-paper p-2 font-mono text-xs shadow-[2px_2px_0_0_var(--color-ink)]"
                    >
                      <a
                        href={`#msg-${pin.id}`}
                        className="truncate mr-2 font-bold text-ink hover:underline"
                      >
                        <span className="text-muted mr-1.5">[{pin.member_name}]:</span>
                        {pin.body || pin.attachment_name || "Attachment"}
                      </a>
                      <button
                        type="button"
                        onClick={() => handlePinToggle(pin.id, true)}
                        className="text-[10px] font-bold text-danger hover:underline cursor-pointer shrink-0 min-h-[44px] inline-flex items-center px-2"
                      >
                        UNPIN
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Messages Stream */}
          <MessageStream
            messages={messages}
            currentMemberId={currentMember.id}
            onPinToggle={handlePinToggle}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onViewImage={handleViewImage}
            onDownloadFile={handleDownloadFile}
            onRetry={handleRetry}
          />

          {/* Composer at Bottom */}
          <div className="sticky bottom-0 z-20 shrink-0 p-3 sm:p-4 bg-paper-dark border-t-3 border-ink">
            <MessageComposer onSend={handleSend} isSending={isSending} />
          </div>
        </div>

        {/* Right Client Info Sidebar (Collapsible on Mobile) */}
        <aside
          className={`${
            sidebarOpen ? "block" : "hidden"
          } lg:block w-full lg:w-80 border-t-3 lg:border-t-0 lg:border-l-3 border-ink bg-paper p-5 overflow-y-auto shrink-0 shadow-lg lg:shadow-none`}
        >
          <div className="space-y-6">
            {/* Client Accent Bar */}
            <div
              className="h-3 w-full border-2 border-ink shadow-[2px_2px_0_0_var(--color-ink)]"
              style={{ backgroundColor: accentDef.bg }}
            />

            {/* Metadata Card */}
            <div className="border-2 border-ink bg-paper-dark p-3.5 shadow-[3px_3px_0_0_var(--color-ink)] space-y-3 font-mono text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-muted block">
                  CLIENT ID
                </span>
                <span className="font-bold text-ink break-all">{client.id}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-muted block">
                  PRIMARY CONTACT
                </span>
                {client.contact_email ? (
                  <a
                    href={`mailto:${client.contact_email}`}
                    className="font-bold text-electric hover:underline"
                  >
                    {client.contact_email}
                  </a>
                ) : (
                  <span className="italic text-muted">No email on record</span>
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-muted block">
                  CREATED
                </span>
                <span className="text-ink">
                  {new Date(client.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Notes Section */}
            <div className="border-2 border-ink bg-paper p-3.5 shadow-[3px_3px_0_0_var(--color-ink)]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  WORKSPACE DIRECTIVES / NOTES
                </span>
              </div>
              <div className="font-sans text-xs text-ink whitespace-pre-wrap leading-relaxed">
                {client.notes || "No workspace notes recorded."}
              </div>
            </div>

            {/* Shortcut to Convert Notes into Project Draft */}
            <div className="border-2 border-ink bg-acid/10 p-3.5 shadow-[3px_3px_0_0_var(--color-ink)] space-y-2">
              <span className="font-mono text-xs font-bold text-ink uppercase block">
                PORTFOLIO PIPELINE
              </span>
              <p className="font-sans text-xs text-muted">
                Turn client deliverables and directives directly into a public showcase project draft.
              </p>
              <button
                type="button"
                onClick={() => {
                  router.push(`/panel/portfolio?client_id=${client.id}`);
                }}
                className="w-full min-h-[44px] inline-flex items-center justify-center border-2 border-ink bg-acid py-2 px-3 font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
              >
                CONVERT TO PROJECT DRAFT →
              </button>
            </div>

            {/* Barcode & Security Label */}
            <div className="pt-4 text-center border-t-2 border-ink font-mono text-[10px] text-muted space-y-2">
              <Barcode height={28} width={180} />
              <div>ENCRYPTED VAULT STORAGE (AES-256)</div>
            </div>
          </div>
        </aside>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <LightboxModal
          isOpen={!!lightbox}
          onClose={() => setLightbox(null)}
          imageUrl={lightbox.url}
          imageName={lightbox.name}
        />
      )}
    </div>
  );
}
