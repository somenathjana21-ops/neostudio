"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { updateMemberProfileAction } from "@/lib/server/actions/members";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Barcode } from "@/components/ui/Barcode";

export interface ProfileData {
  headline: string | null;
  bio: string | null;
  skills: string[];
  avatar_url: string | null;
  socials: Record<string, string> | unknown;
  is_public: boolean;
  sort_order: number;
}

interface ProfileEditorClientProps {
  member: {
    id: string;
    displayName: string;
    role: "admin" | "member";
    avatarUrl: string | null;
  };
  initialProfile: ProfileData | null;
}

export default function ProfileEditorClient({
  member,
  initialProfile,
}: ProfileEditorClientProps) {
  const router = useRouter();

  const initialSocials = (initialProfile?.socials as Record<string, string>) || {};

  const [headline, setHeadline] = useState(initialProfile?.headline || "");
  const [bio, setBio] = useState(initialProfile?.bio || "");
  const [skillsStr, setSkillsStr] = useState(
    (initialProfile?.skills || []).join(", ")
  );
  const [avatarUrl, setAvatarUrl] = useState(
    initialProfile?.avatar_url || member.avatarUrl || ""
  );
  const [twitter, setTwitter] = useState(initialSocials.twitter || "");
  const [github, setGithub] = useState(initialSocials.github || "");
  const [telegram, setTelegram] = useState(initialSocials.telegram || "");
  const [website, setWebsite] = useState(initialSocials.website || "");
  const [isPublic, setIsPublic] = useState(initialProfile?.is_public ?? true);
  const [sortOrder, setSortOrder] = useState(initialProfile?.sort_order ?? 0);

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    const skills = skillsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const socialsObj: Record<string, string> = {};
    if (twitter.trim()) socialsObj.twitter = twitter.trim();
    if (github.trim()) socialsObj.github = github.trim();
    if (telegram.trim()) socialsObj.telegram = telegram.trim();
    if (website.trim()) socialsObj.website = website.trim();

    try {
      const res = await updateMemberProfileAction(member.id, {
        headline: headline.trim() || null,
        bio: bio.trim() || null,
        skills,
        avatarUrl: avatarUrl.trim() || null,
        socials: socialsObj,
        isPublic,
        sortOrder: Number(sortOrder) || 0,
      });

      if (res.ok) {
        setStatusMessage({
          type: "success",
          text: "Profile dossier successfully saved and published.",
        });
        router.refresh();
      } else {
        setStatusMessage({
          type: "error",
          text: res.error || "Failed to update profile.",
        });
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "Network or server error updating profile.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-paper p-4 sm:p-8">
      {/* Header bar */}
      <div className="mb-8 border-b-3 border-ink pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase font-bold text-muted tracking-wider">
                DOSSIER CONFIGURATION
              </span>
              <Tag surface={member.role === "admin" ? "acid" : "paper"} size="sm">
                {member.role.toUpperCase()}
              </Tag>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase text-ink tracking-tight mt-1">
              COLLECTIVE PROFILE
            </h1>
            <p className="font-mono text-xs text-muted mt-1 max-w-xl">
              Manage your collective operator identity, bio, capabilities, and public visibility on the studio roster.
            </p>
          </div>

          <div className="hidden sm:block">
            <Barcode height={30} width={140} />
          </div>
        </div>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div
          role="alert"
          className={`mb-6 flex items-center justify-between border-3 border-ink p-4 shadow-[4px_4px_0_0_var(--color-ink)] ${
            statusMessage.type === "success"
              ? "bg-acid text-ink"
              : "bg-danger text-paper"
          }`}
        >
          <div className="flex items-center gap-2.5 font-mono text-xs font-bold uppercase">
            <span>{statusMessage.type === "success" ? "✓" : "⚠"}</span>
            <span>{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="font-mono text-xs font-bold uppercase underline min-h-[44px] min-w-[44px] inline-flex items-center justify-center cursor-pointer"
          >
            [CLOSE]
          </button>
        </div>
      )}

      {/* Main Grid: Form + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form (7 cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {/* Public Visibility Card */}
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)]">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-display text-sm font-bold uppercase tracking-tight text-ink block">
                  PUBLIC ROSTER VISIBILITY
                </span>
                <span className="font-mono text-xs text-muted">
                  Toggle whether your operator dossier appears on the public /team page.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 border-2 border-ink bg-paper-dark peer-focus:outline-hidden peer-checked:bg-acid peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-[11px] after:left-[2px] after:border-2 after:border-ink after:bg-ink after:h-4 after:w-4 after:transition-all" />
              </label>
            </div>
          </div>

          {/* Core Info */}
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <div>
              <label
                htmlFor="operator-name"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1"
              >
                OPERATOR DISPLAY NAME (LOCKED)
              </label>
              <input
                id="operator-name"
                type="text"
                disabled
                value={member.displayName}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-muted cursor-not-allowed"
              />
              <span className="font-mono text-[10px] text-muted mt-1 block">
                Display name is bound to your access credentials. Contact an administrator to modify.
              </span>
            </div>

            <div>
              <label
                htmlFor="headline-input"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1"
              >
                HEADLINE / DISCIPLINE (MAX 150)
              </label>
              <input
                id="headline-input"
                type="text"
                maxLength={150}
                placeholder="e.g. Principal Creative Technologist & Founder"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-sans text-sm text-ink focus:outline-hidden focus:bg-paper"
              />
            </div>

            <div>
              <label
                htmlFor="bio-input"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1"
              >
                OPERATOR BIO / MANIFESTO (MAX 1000)
              </label>
              <textarea
                id="bio-input"
                rows={4}
                maxLength={1000}
                placeholder="Directing experimental web architecture, brutalist systems, and zero-compromise interfaces..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full border-2 border-ink bg-paper-dark p-3 font-body text-sm text-ink focus:outline-hidden focus:bg-paper leading-relaxed"
              />
            </div>

            <div>
              <label
                htmlFor="skills-input"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1"
              >
                CAPABILITIES & SKILLS (COMMA-SEPARATED)
              </label>
              <input
                id="skills-input"
                type="text"
                placeholder="Next.js, WebGL, Brand Architecture, Cryptography"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
              />
            </div>

            <div>
              <label
                htmlFor="avatar-url-input"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1"
              >
                AVATAR IMAGE URL (OPTIONAL)
              </label>
              <input
                id="avatar-url-input"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
              />
            </div>

            <div>
              <label
                htmlFor="sort-order-input"
                className="block font-mono text-xs font-bold uppercase text-ink mb-1"
              >
                ROSTER SORT ORDER
              </label>
              <input
                id="sort-order-input"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-32 min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
              />
            </div>
          </div>

          {/* Social Channels */}
          <div className="border-3 border-ink bg-paper p-5 shadow-[4px_4px_0_0_var(--color-ink)] space-y-4">
            <span className="font-display text-sm font-bold uppercase tracking-tight text-ink block">
              PUBLIC CHANNELS & SOCIALS
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="twitter-input"
                  className="block font-mono text-[11px] font-bold uppercase text-muted mb-1"
                >
                  X / TWITTER HANDLE
                </label>
                <input
                  id="twitter-input"
                  type="text"
                  placeholder="@operator"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="github-input"
                  className="block font-mono text-[11px] font-bold uppercase text-muted mb-1"
                >
                  GITHUB USERNAME
                </label>
                <input
                  id="github-input"
                  type="text"
                  placeholder="operator"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="telegram-input"
                  className="block font-mono text-[11px] font-bold uppercase text-muted mb-1"
                >
                  TELEGRAM HANDLE
                </label>
                <input
                  id="telegram-input"
                  type="text"
                  placeholder="@operator"
                  value={telegram}
                  onChange={(e) => setTelegram(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>

              <div>
                <label
                  htmlFor="website-input"
                  className="block font-mono text-[11px] font-bold uppercase text-muted mb-1"
                >
                  PERSONAL URL
                </label>
                <input
                  id="website-input"
                  type="url"
                  placeholder="https://operator.dev"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full min-h-[44px] border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-xs text-ink focus:outline-hidden focus:bg-paper"
                />
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center justify-end gap-4 pt-2">
            <Button
              type="submit"
              variant="solid"
              size="lg"
              disabled={isSaving}
              className="font-mono text-xs font-bold"
            >
              {isSaving ? "SAVING DOSSIER..." : "PERSIST PROFILE →"}
            </Button>
          </div>
        </form>

        {/* Right Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="border-2 border-ink bg-paper-dark px-3 py-2 font-mono text-[10px] uppercase font-bold text-muted shadow-[2px_2px_0_0_var(--color-ink)]">
            {"//"} LIVE ROSTER CARD PREVIEW
          </div>

          <article className="border-3 border-ink bg-paper shadow-[8px_8px_0_0_var(--color-ink)] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Card Header */}
              <div className="flex items-start justify-between border-b-2 border-ink pb-6 mb-6">
                <div className="border-3 border-ink bg-paper p-1 shadow-[3px_3px_0_0_var(--color-ink)]">
                  <Avatar
                    src={avatarUrl || undefined}
                    alt={member.displayName}
                    name={member.displayName}
                    size="lg"
                  />
                </div>
                <div className="text-right font-mono text-xs">
                  <span className="border border-ink bg-acid px-2 py-0.5 font-bold uppercase text-ink">
                    {member.role.toUpperCase()}
                  </span>
                  <span className="block text-muted text-[10px] mt-1">
                    {isPublic ? "● PUBLIC ROSTER" : "○ HIDDEN"}
                  </span>
                </div>
              </div>

              {/* Display Name and Headline */}
              <h2 className="font-display text-2xl font-black uppercase tracking-tight text-ink">
                {member.displayName}
              </h2>

              {headline ? (
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-electric mt-1">
                  {headline}
                </p>
              ) : (
                <p className="font-mono text-xs text-muted mt-1 italic">
                  [No headline configured]
                </p>
              )}

              {/* Bio */}
              {bio ? (
                <p className="mt-4 font-body text-sm text-ink/80 leading-relaxed">
                  {bio}
                </p>
              ) : (
                <p className="mt-4 font-body text-xs text-muted italic">
                  [Operator bio will render here]
                </p>
              )}

              {/* Skills */}
              {skillsStr.trim() && (
                <div className="mt-6">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted block mb-2">
                    CAPABILITIES:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {skillsStr
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((skill) => (
                        <span
                          key={skill}
                          className="border border-ink bg-paper-dark px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink"
                        >
                          {skill}
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Socials / Channels Bar */}
            <div className="mt-8 border-t-2 border-ink pt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-muted text-[10px] uppercase">CHANNELS:</span>
              <div className="flex items-center gap-3">
                {twitter && <span className="font-bold uppercase text-ink">X ↗</span>}
                {github && <span className="font-bold uppercase text-ink">GITHUB ↗</span>}
                {telegram && <span className="font-bold uppercase text-ink">TELEGRAM ↗</span>}
                {website && <span className="font-bold uppercase text-ink">WEB ↗</span>}
                {!twitter && !github && !telegram && !website && (
                  <span className="text-muted italic text-[11px]">None added</span>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
