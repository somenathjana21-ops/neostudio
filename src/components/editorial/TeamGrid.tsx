import type { PublicMemberProfile } from "@/lib/server/memberProfiles";
import { EditorialPortrait } from "./EditorialPortrait";

interface TeamGridProps {
  members: PublicMemberProfile[];
}

type SocialLink = {
  href: string;
  label: string;
  external: boolean;
};

const HANDLE_PATTERN = /^[A-Za-z0-9_.-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SOCIAL_LABELS: Record<string, string> = {
  github: "GitHub",
  twitter: "X",
  telegram: "Telegram",
};

function httpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (
      (url.protocol === "http:" || url.protocol === "https:") &&
      url.hostname &&
      !url.username &&
      !url.password
    ) {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

function getSocialLink(platform: string, value: unknown): SocialLink | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const url = httpUrl(trimmed);
  if (url) {
    const key = platform.trim().toLowerCase();
    return {
      href: url,
      label: SOCIAL_LABELS[key] ?? "Website",
      external: true,
    };
  }

  if (EMAIL_PATTERN.test(trimmed)) {
    return { href: `mailto:${trimmed}`, label: "Email", external: false };
  }

  const key = platform.trim().toLowerCase();
  const handle = trimmed.startsWith("@") ? trimmed.slice(1) : trimmed;
  if (!HANDLE_PATTERN.test(handle)) return null;

  if (key === "github") {
    return {
      href: `https://github.com/${handle}`,
      label: SOCIAL_LABELS.github,
      external: true,
    };
  }
  if (key === "twitter") {
    return {
      href: `https://x.com/${handle}`,
      label: SOCIAL_LABELS.twitter,
      external: true,
    };
  }
  if (key === "telegram") {
    return {
      href: `https://t.me/${handle}`,
      label: SOCIAL_LABELS.telegram,
      external: true,
    };
  }

  return null;
}

export function TeamGrid({ members }: TeamGridProps) {
  if (members.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-8 sm:py-28">
        <div
          className="border-y border-ed-hairline-light py-12"
          aria-label="Team roster"
        >
          <p className="font-ed-serif text-2xl">
            No public profiles are listed yet.
          </p>
          <p className="mt-2 text-sm text-ed-ink-muted">
            The next roster update will appear here.
          </p>
        </div>
      </div>
    );
  }

  const cols =
    members.length >= 3 ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2";

  return (
    <div
      className={`mx-auto grid max-w-[1440px] grid-cols-1 gap-x-6 gap-y-14 px-4 pt-4 pb-20 sm:px-8 sm:pt-6 sm:pb-28 ${cols}`}
    >
      {members.map((member, index) => {
        const skills = member.skills
          .map((skill) => skill.trim())
          .filter((skill) => skill.length > 0);
        const socialLinks = Object.entries(member.socials)
          .map(([platform, value]) => getSocialLink(platform, value))
          .filter((link): link is SocialLink => link !== null);

        return (
          <article
            key={member.member_id}
            className="flex min-w-0 flex-col border-t border-ed-hairline-light pt-4"
          >
            <div className="border border-ed-hairline-light bg-ed-paper p-3">
              <EditorialPortrait
                src={member.avatar_url}
                name={member.display_name}
                className="aspect-[4/5] w-full"
                imageClassName="grayscale"
                priority={index < 4}
              />
            </div>

            <div className="mt-5">
              <h2 className="font-ed-serif text-3xl leading-tight">
                {member.display_name}
              </h2>
              {member.headline && (
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  {member.headline}
                </p>
              )}
            </div>

            {member.bio && (
              <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-ed-ink-muted">
                {member.bio}
              </p>
            )}

            {skills.length > 0 && (
              <div className="mt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  Skills
                </p>
                <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs text-ed-ink">
                  {skills.map((skill, index) => (
                    <li key={`${skill}-${index}`}>{skill}</li>
                  ))}
                </ul>
              </div>
            )}

            {socialLinks.length > 0 && (
              <div className="mt-auto pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ed-ink-muted">
                  Elsewhere
                </p>
                <ul className="mt-1 flex flex-wrap gap-x-2">
                  {socialLinks.map((link) => (
                    <li key={`${link.label}-${link.href}`}>
                      <a
                        href={link.href}
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                        aria-label={
                          link.external
                            ? `${link.label} (opens in a new tab)`
                            : link.label
                        }
                        className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ed-ink-muted underline decoration-ed-hairline-light underline-offset-4 hover:text-ed-ink hover:decoration-ed-ink"
                      >
                        {link.label}
                        <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
