"use client";

import React, { useState } from "react";
import type { MemberSummary } from "@/lib/server/members";
import {
  createMemberAction,
  regenerateMemberCodeAction,
  toggleMemberActiveAction,
  changeMemberRoleAction,
  updateMemberProfileAction,
} from "@/lib/server/actions/members";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Barcode } from "@/components/ui/Barcode";

export interface MemberProfileItem {
  member_id: string;
  headline: string | null;
  bio: string | null;
  skills: string[];
  avatar_url: string | null;
  socials: Record<string, string> | unknown;
  is_public: boolean;
  sort_order: number;
}

interface TeamClientProps {
  currentAdminId: string;
  initialMembers: MemberSummary[];
  initialProfiles?: MemberProfileItem[];
}

export default function TeamClient({
  currentAdminId,
  initialMembers,
  initialProfiles = [],
}: TeamClientProps) {
  const [members, setMembers] = useState<MemberSummary[]>(initialMembers);
  const [isCreating, setIsCreating] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createRole, setCreateRole] = useState<"admin" | "member">("member");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // One-time code reveal state (destroyed when dismissed, never persisted)
  const [revealedCredential, setRevealedCredential] = useState<{
    code: string;
    memberName: string;
    action: "generated" | "regenerated";
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Profile management state
  const [profiles, setProfiles] = useState<Record<string, MemberProfileItem>>(() => {
    const map: Record<string, MemberProfileItem> = {};
    for (const p of initialProfiles) {
      map[p.member_id] = p;
    }
    return map;
  });

  const [editingMember, setEditingMember] = useState<MemberSummary | null>(null);
  const [profHeadline, setProfHeadline] = useState("");
  const [profBio, setProfBio] = useState("");
  const [profSkills, setProfSkills] = useState("");
  const [profAvatarUrl, setProfAvatarUrl] = useState("");
  const [profTwitter, setProfTwitter] = useState("");
  const [profGithub, setProfGithub] = useState("");
  const [profTelegram, setProfTelegram] = useState("");
  const [profWebsite, setProfWebsite] = useState("");
  const [profIsPublic, setProfIsPublic] = useState(true);
  const [profSortOrder, setProfSortOrder] = useState(0);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  function handleOpenProfileModal(member: MemberSummary) {
    const existing = profiles[member.id];
    const socials = (existing?.socials as Record<string, string>) || {};
    setEditingMember(member);
    setProfHeadline(existing?.headline || "");
    setProfBio(existing?.bio || "");
    setProfSkills((existing?.skills || []).join(", "));
    setProfAvatarUrl(existing?.avatar_url || member.avatar_url || "");
    setProfTwitter(socials.twitter || "");
    setProfGithub(socials.github || "");
    setProfTelegram(socials.telegram || "");
    setProfWebsite(socials.website || "");
    setProfIsPublic(existing?.is_public ?? true);
    setProfSortOrder(existing?.sort_order ?? 0);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMember) return;
    setIsSavingProfile(true);
    setErrorMessage(null);

    const skills = profSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const socialsObj: Record<string, string> = {};
    if (profTwitter.trim()) socialsObj.twitter = profTwitter.trim();
    if (profGithub.trim()) socialsObj.github = profGithub.trim();
    if (profTelegram.trim()) socialsObj.telegram = profTelegram.trim();
    if (profWebsite.trim()) socialsObj.website = profWebsite.trim();

    try {
      const res = await updateMemberProfileAction(editingMember.id, {
        headline: profHeadline.trim() || null,
        bio: profBio.trim() || null,
        skills,
        avatarUrl: profAvatarUrl.trim() || null,
        socials: socialsObj,
        isPublic: profIsPublic,
        sortOrder: Number(profSortOrder) || 0,
      });

      if (res.ok) {
        setProfiles((prev) => ({
          ...prev,
          [editingMember.id]: {
            member_id: editingMember.id,
            headline: profHeadline.trim() || null,
            bio: profBio.trim() || null,
            skills,
            avatar_url: profAvatarUrl.trim() || null,
            socials: socialsObj,
            is_public: profIsPublic,
            sort_order: Number(profSortOrder) || 0,
          },
        }));
        if (profAvatarUrl.trim()) {
          setMembers((prev) =>
            prev.map((m) =>
              m.id === editingMember.id
                ? { ...m, avatar_url: profAvatarUrl.trim() }
                : m
            )
          );
        }
        setEditingMember(null);
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to save member profile.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  // Count metrics
  const activeCount = members.filter((m) => m.is_active).length;
  const adminCount = members.filter((m) => m.role === "admin" && m.is_active).length;

  async function handleCreateMember(e: React.FormEvent) {
    e.preventDefault();
    if (!createName.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const fd = new FormData();
      fd.append("displayName", createName.trim());
      fd.append("role", createRole);

      const res = await createMemberAction(fd);
      if (res.ok) {
        setMembers((prev) => [...prev, res.data.member]);
        setIsCreating(false);
        setCreateName("");
        setCreateRole("member");
        // Open one-time reveal modal with plaintext code
        setRevealedCredential({
          code: res.data.fullCode,
          memberName: res.data.member.display_name,
          action: "generated",
        });
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Network or server error while creating member.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegenerateCode(member: MemberSummary) {
    const confirm = window.confirm(
      `Regenerate access code for ${member.display_name}?\n\nTheir current code will become invalid IMMEDIATELY.`
    );
    if (!confirm) return;

    setActionLoadingId(member.id);
    setErrorMessage(null);

    try {
      const res = await regenerateMemberCodeAction(member.id);
      if (res.ok) {
        // Open one-time reveal modal with newly generated code
        setRevealedCredential({
          code: res.data.fullCode,
          memberName: member.display_name,
          action: "regenerated",
        });
      } else {
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to regenerate access code.");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleToggleActive(member: MemberSummary) {
    const nextActive = !member.is_active;
    const confirmMsg = nextActive
      ? `Re-activate ${member.display_name}? They will be able to log in with their current code.`
      : `Deactivate ${member.display_name}? They will be logged out immediately.`;

    if (!window.confirm(confirmMsg)) return;

    setActionLoadingId(member.id);
    setErrorMessage(null);

    try {
      const res = await toggleMemberActiveAction(member.id, nextActive);
      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === member.id ? { ...m, is_active: nextActive } : m
          )
        );
      } else {
        // Surface database trigger error clearly!
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to update member status.");
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleChangeRole(member: MemberSummary) {
    const newRole: "admin" | "member" = member.role === "admin" ? "member" : "admin";
    const confirmMsg =
      newRole === "admin"
        ? `Promote ${member.display_name} to Administrator? They will be able to manage codes and members.`
        : `Demote ${member.display_name} to Member?`;

    if (!window.confirm(confirmMsg)) return;

    setActionLoadingId(member.id);
    setErrorMessage(null);

    try {
      const res = await changeMemberRoleAction(member.id, newRole);
      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === member.id ? { ...m, role: newRole } : m
          )
        );
      } else {
        // Surface database trigger error clearly!
        setErrorMessage(res.error);
      }
    } catch {
      setErrorMessage("Failed to change member role.");
    } finally {
      setActionLoadingId(null);
    }
  }

  function handleCopyCode() {
    if (!revealedCredential) return;
    navigator.clipboard.writeText(revealedCredential.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDismissReveal() {
    // Destroys plaintext code from client memory permanently
    setRevealedCredential(null);
    setCopied(false);
  }

  return (
    <div className="flex-1 overflow-y-auto bg-paper p-4 sm:p-8">
      {/* Header bar */}
      <div className="mb-8 border-b-3 border-ink pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase font-bold text-muted tracking-wider">
                ADMIN ACCESS CONTROL
              </span>
              <Tag surface="acid" size="sm">
                ADMIN ONLY
              </Tag>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-ink tracking-tight mt-1">
              TEAM ROSTER & CODES
            </h1>
            <p className="font-mono text-xs text-muted mt-1">
              Bearer credential lifecycle management. Codes are Crockford base32, bcrypt-hashed, and never stored plaintext.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="solid"
              onClick={() => setIsCreating(true)}
              className="font-mono text-xs font-bold"
            >
              + ISSUE ACCESS CODE
            </Button>
            <div className="hidden lg:block">
              <Barcode height={30} width={130} />
            </div>
          </div>
        </div>

        {/* Stats strip */}
        <div className="mt-6 flex flex-wrap items-center gap-4 font-mono text-xs">
          <div className="border-2 border-ink bg-paper-dark px-3 py-1.5 shadow-[2px_2px_0_0_var(--color-ink)]">
            <span className="text-muted mr-1.5">TOTAL ROSTER:</span>
            <span className="font-bold text-ink">{members.length}</span>
          </div>
          <div className="border-2 border-ink bg-paper-dark px-3 py-1.5 shadow-[2px_2px_0_0_var(--color-ink)]">
            <span className="text-muted mr-1.5">ACTIVE CODES:</span>
            <span className="font-bold text-ink">{activeCount}</span>
          </div>
          <div className="border-2 border-ink bg-paper-dark px-3 py-1.5 shadow-[2px_2px_0_0_var(--color-ink)]">
            <span className="text-muted mr-1.5">ACTIVE ADMINS:</span>
            <span className="font-bold text-ink">{adminCount}</span>
          </div>
        </div>
      </div>

      {/* Error alert banner (e.g. database trigger failure) */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between border-3 border-ink bg-danger p-4 text-paper shadow-[4px_4px_0_0_var(--color-ink)]"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">⚠</span>
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider">
                SECURITY / DATABASE TRIGGER REJECTION
              </div>
              <div className="font-sans text-sm font-semibold mt-0.5">
                {errorMessage}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="font-mono text-xs font-bold uppercase underline hover:opacity-80 cursor-pointer min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2"
          >
            DISMISS ✕
          </button>
        </div>
      )}

      {/* Member cards / list */}
      <div className="space-y-4">
        {members.map((member) => {
          const isMe = member.id === currentAdminId;
          const isLoading = actionLoadingId === member.id;

          return (
            <div
              key={member.id}
              className={`border-3 border-ink bg-paper p-4 sm:p-5 shadow-[4px_4px_0_0_var(--color-ink)] transition-all ${
                !member.is_active ? "opacity-60 bg-paper-dark" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                {/* Member Identity & Meta */}
                <div className="flex items-center gap-3.5 min-w-[240px]">
                  <Avatar name={member.display_name} alt={member.display_name} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold uppercase text-ink">
                        {member.display_name}
                      </span>
                      {isMe && (
                        <span className="border border-ink bg-acid px-1.5 py-0.2 font-mono text-[9px] font-bold text-ink uppercase shadow-[1px_1px_0_0_var(--color-ink)]">
                          YOU
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <Tag surface={member.role === "admin" ? "acid" : "paper"} size="sm">
                        {member.role}
                      </Tag>
                      <Tag surface={member.is_active ? "aqua" : "paper"} size="sm">
                        {member.is_active ? "ACTIVE" : "DEACTIVATED"}
                      </Tag>
                      <Tag surface={profiles[member.id]?.is_public ? "lemon" : "paper"} size="sm">
                        {profiles[member.id]?.is_public ? "ROSTER PUBLIC" : "ROSTER HIDDEN"}
                      </Tag>
                    </div>
                  </div>
                </div>

                {/* Code Prefix & Security Info */}
                <div className="font-mono text-xs space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-muted text-[10px] uppercase">PREFIX HANDLE:</span>
                    <span className="border border-ink bg-paper-dark px-2 py-0.5 font-bold text-ink">
                      NEO-{member.code_prefix}-••••
                    </span>
                  </div>
                  <div className="text-[10px] text-muted">
                    LAST LOGIN:{" "}
                    {member.last_login_at
                      ? new Date(member.last_login_at).toLocaleString()
                      : "NEVER LOGGED IN"}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenProfileModal(member)}
                    disabled={isLoading}
                    className="font-mono text-xs font-bold"
                  >
                    EDIT DOSSIER
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRegenerateCode(member)}
                    disabled={isLoading}
                    className="font-mono text-xs font-bold"
                  >
                    {isLoading ? "..." : "REGENERATE CODE"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleChangeRole(member)}
                    disabled={isLoading}
                    className="font-mono text-xs font-bold"
                  >
                    {member.role === "admin" ? "DEMOTE" : "PROMOTE"}
                  </Button>

                  <Button
                    type="button"
                    variant={member.is_active ? "ghost" : "solid"}
                    size="sm"
                    onClick={() => handleToggleActive(member)}
                    disabled={isLoading}
                    className={`font-mono text-xs font-bold ${
                      member.is_active
                        ? "text-danger hover:bg-danger hover:text-paper"
                        : "bg-aqua"
                    }`}
                  >
                    {member.is_active ? "DEACTIVATE" : "ACTIVATE"}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ------------------------------------------------------------- Create Member Modal */}
      {isCreating && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs"
          onClick={() => setIsCreating(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-member-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border-3 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-ink)]"
          >
            <div className="flex items-center justify-between border-b-3 border-ink pb-3 mb-4">
              <h2
                id="create-member-title"
                className="font-display text-xl font-bold uppercase tracking-tight text-ink"
              >
                ISSUE NEW MEMBER CODE
              </h2>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="font-mono text-xs font-bold uppercase hover:text-danger cursor-pointer min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                aria-label="Close modal"
              >
                [ESC / ✕]
              </button>
            </div>

            <form onSubmit={handleCreateMember} className="space-y-4">
              <div>
                <label
                  htmlFor="member-name-input"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  DISPLAY NAME / HANDLE
                </label>
                <input
                  id="member-name-input"
                  type="text"
                  required
                  placeholder="e.g. Maya Chen"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark p-2.5 font-sans text-sm text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <span className="block font-mono text-xs font-bold uppercase text-ink mb-1">
                  ROLE PRIVILEGES
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCreateRole("member")}
                    className={`border-2 border-ink p-3 text-left font-mono text-xs font-bold cursor-pointer transition-colors shadow-[2px_2px_0_0_var(--color-ink)] ${
                      createRole === "member"
                        ? "bg-acid text-ink"
                        : "bg-paper hover:bg-paper-dark text-muted"
                    }`}
                  >
                    <div>MEMBER</div>
                    <div className="font-sans text-[11px] font-normal text-ink mt-1">
                      Vault, client notes, project previews
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreateRole("admin")}
                    className={`border-2 border-ink p-3 text-left font-mono text-xs font-bold cursor-pointer transition-colors shadow-[2px_2px_0_0_var(--color-ink)] ${
                      createRole === "admin"
                        ? "bg-acid text-ink"
                        : "bg-paper hover:bg-paper-dark text-muted"
                    }`}
                  >
                    <div>ADMINISTRATOR</div>
                    <div className="font-sans text-[11px] font-normal text-ink mt-1">
                      Full access + team codes & member management
                    </div>
                  </button>
                </div>
              </div>

              <div className="border-2 border-ink bg-paper-dark p-3 font-mono text-xs text-muted">
                ℹ An access code following Crockford base32 format (`NEO-XXXXXX-XXXXXXXXXXXXXXXX`) will be minted once. You must provide it to the teammate immediately.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreating(false)}
                >
                  CANCEL
                </Button>
                <Button
                  type="submit"
                  variant="solid"
                  size="sm"
                  disabled={isSubmitting || !createName.trim()}
                  className="font-mono text-xs font-bold"
                >
                  {isSubmitting ? "GENERATING..." : "GENERATE CODE →"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- One-Time Code Reveal Modal */}
      {revealedCredential && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reveal-modal-title"
            className="relative w-full max-w-xl border-3 border-ink bg-paper p-6 shadow-[10px_10px_0_0_var(--color-ink)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-3 border-ink pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 bg-acid border border-ink" />
                <h2
                  id="reveal-modal-title"
                  className="font-display text-xl font-black uppercase tracking-tight text-ink"
                >
                  CONFIDENTIAL ACCESS CREDENTIAL
                </h2>
              </div>
              <Tag surface="acid" size="sm">
                ONE-TIME REVEAL
              </Tag>
            </div>

            <div className="space-y-4">
              <div>
                <span className="font-mono text-xs text-muted block uppercase">
                  RECIPIENT MEMBER
                </span>
                <span className="font-display text-lg font-bold text-ink uppercase">
                  {revealedCredential.memberName}
                </span>
                <span className="font-mono text-xs text-muted ml-2">
                  (Code was {revealedCredential.action})
                </span>
              </div>

              {/* Code display box */}
              <div className="border-3 border-ink bg-paper-dark p-4 shadow-[3px_3px_0_0_var(--color-ink)]">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase font-bold text-muted mb-2">
                  <span>PERSONAL ACCESS CODE</span>
                  <span>BEARER AUTHENTICATION</span>
                </div>
                <div className="font-mono text-lg sm:text-xl font-black tracking-wider text-ink break-all select-all">
                  {revealedCredential.code}
                </div>
              </div>

              {/* Explicit non-recoverable security warning */}
              <div className="border-2 border-danger bg-danger/10 p-3.5 font-mono text-xs text-danger space-y-1">
                <div className="font-bold flex items-center gap-1.5 uppercase">
                  <span>⚠ SECURITY REQUIREMENT:</span>
                  <span>RECORD IMMEDIATELY</span>
                </div>
                <p className="font-sans text-xs text-ink leading-relaxed">
                  This bearer code is shown <strong>exactly once</strong>. It is hashed with bcrypt and cannot be retrieved, emailed, or reopened after dismissing this window. Save it to a secure password manager or relay it to {revealedCredential.memberName} now.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={handleCopyCode}
                  className="font-mono text-xs font-bold"
                >
                  {copied ? "COPIED TO CLIPBOARD ✓" : "COPY CODE ⎘"}
                </Button>

                <Button
                  type="button"
                  variant="solid"
                  size="md"
                  onClick={handleDismissReveal}
                  className="font-mono text-xs font-bold bg-ink text-paper hover:bg-paper hover:text-ink"
                >
                  I HAVE SAVED IT — DISMISS PERMANENTLY ✕
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- Edit Member Profile Modal (Admin) */}
      {editingMember && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setEditingMember(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl border-3 border-ink bg-paper p-6 shadow-[10px_10px_0_0_var(--color-ink)] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b-3 border-ink pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 bg-acid border border-ink" />
                <h2
                  id="edit-profile-title"
                  className="font-display text-xl font-black uppercase tracking-tight text-ink"
                >
                  EDIT DOSSIER — {editingMember.display_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="font-mono text-xs font-bold uppercase hover:text-danger cursor-pointer min-h-[44px] min-w-[44px] inline-flex items-center justify-center"
                aria-label="Close modal"
              >
                [ESC / ✕]
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Visibility toggle */}
              <div className="border-2 border-ink bg-paper-dark p-3.5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold uppercase text-ink block">
                    PUBLIC ROSTER VISIBILITY
                  </span>
                  <span className="font-mono text-[10px] text-muted">
                    Show this member card on the public /team directory.
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={profIsPublic}
                    onChange={(e) => setProfIsPublic(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-12 h-6 border-2 border-ink bg-paper peer-focus:outline-hidden peer-checked:bg-acid peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-[11px] after:left-[2px] after:border-2 after:border-ink after:bg-ink after:h-4 after:w-4 after:transition-all" />
                </label>
              </div>

              <div>
                <label
                  htmlFor="admin-prof-headline"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  HEADLINE (MAX 150)
                </label>
                <input
                  id="admin-prof-headline"
                  type="text"
                  maxLength={150}
                  placeholder="e.g. Systems Architect & Partner"
                  value={profHeadline}
                  onChange={(e) => setProfHeadline(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-sans text-sm text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-prof-bio"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  BIO / DOSSIER SUMMARY (MAX 1000)
                </label>
                <textarea
                  id="admin-prof-bio"
                  rows={3}
                  maxLength={1000}
                  placeholder="Background, design philosophy, or technical discipline..."
                  value={profBio}
                  onChange={(e) => setProfBio(e.target.value)}
                  className="w-full border-2 border-ink bg-paper-dark p-3 font-body text-sm text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-prof-skills"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  SKILLS & CAPABILITIES (COMMA-SEPARATED)
                </label>
                <input
                  id="admin-prof-skills"
                  type="text"
                  placeholder="TypeScript, Next.js, WebGL, Identity"
                  value={profSkills}
                  onChange={(e) => setProfSkills(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-prof-avatar"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  AVATAR URL (OPTIONAL)
                </label>
                <input
                  id="admin-prof-avatar"
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={profAvatarUrl}
                  onChange={(e) => setProfAvatarUrl(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-prof-order"
                  className="block font-mono text-xs font-bold uppercase text-ink mb-1"
                >
                  SORT ORDER
                </label>
                <input
                  id="admin-prof-order"
                  type="number"
                  value={profSortOrder}
                  onChange={(e) => setProfSortOrder(Number(e.target.value))}
                  className="w-32 min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="admin-prof-tw"
                    className="block font-mono text-[10px] font-bold uppercase text-muted mb-1"
                  >
                    X / TWITTER
                  </label>
                  <input
                    id="admin-prof-tw"
                    type="text"
                    placeholder="@handle"
                    value={profTwitter}
                    onChange={(e) => setProfTwitter(e.target.value)}
                    className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-prof-gh"
                    className="block font-mono text-[10px] font-bold uppercase text-muted mb-1"
                  >
                    GITHUB
                  </label>
                  <input
                    id="admin-prof-gh"
                    type="text"
                    placeholder="handle"
                    value={profGithub}
                    onChange={(e) => setProfGithub(e.target.value)}
                    className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-prof-tg"
                    className="block font-mono text-[10px] font-bold uppercase text-muted mb-1"
                  >
                    TELEGRAM
                  </label>
                  <input
                    id="admin-prof-tg"
                    type="text"
                    placeholder="@handle"
                    value={profTelegram}
                    onChange={(e) => setProfTelegram(e.target.value)}
                    className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-prof-web"
                    className="block font-mono text-[10px] font-bold uppercase text-muted mb-1"
                  >
                    WEBSITE URL
                  </label>
                  <input
                    id="admin-prof-web"
                    type="url"
                    placeholder="https://..."
                    value={profWebsite}
                    onChange={(e) => setProfWebsite(e.target.value)}
                    className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-ink">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingMember(null)}
                >
                  CANCEL
                </Button>
                <Button
                  type="submit"
                  variant="solid"
                  size="sm"
                  disabled={isSavingProfile}
                  className="font-mono text-xs font-bold"
                >
                  {isSavingProfile ? "SAVING..." : "SAVE DOSSIER →"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
