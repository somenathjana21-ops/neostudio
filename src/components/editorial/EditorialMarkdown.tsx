import React from "react";

interface EditorialMarkdownProps {
  content: string;
  className?: string;
}

/**
 * Safe Editorial Markdown renderer for public case-study monographs.
 * Parses CommonMark-like syntax directly into React elements (no HTML injection)
 * using only `ed-*` Editorial Archivist tokens.
 */
export function EditorialMarkdown({
  content,
  className = "",
}: EditorialMarkdownProps) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];

  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let listItems: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = () => {
    if (listItems.length > 0 && listType) {
      if (listType === "ul") {
        elements.push(
          <ul
            key={`ul-${elements.length}`}
            className="my-5 list-disc space-y-1.5 pl-6 font-body text-base leading-[1.65] text-ed-ink sm:text-[1.0625rem]"
          >
            {listItems.map((item, idx) => (
              <li key={idx}>{renderInline(item)}</li>
            ))}
          </ul>
        );
      } else {
        elements.push(
          <ol
            key={`ol-${elements.length}`}
            className="my-5 list-decimal space-y-1.5 pl-6 font-body text-base leading-[1.65] text-ed-ink sm:text-[1.0625rem]"
          >
            {listItems.map((item, idx) => (
              <li key={idx}>{renderInline(item)}</li>
            ))}
          </ol>
        );
      }
      listItems = [];
      listType = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      flushList();
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${elements.length}`}
            className="my-6 overflow-x-auto border border-ed-hairline-light bg-ed-obsidian p-4 font-mono text-xs leading-relaxed text-ed-paper"
          >
            <code>{codeBlockContent.join("\n")}</code>
          </pre>
        );
        codeBlockContent = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }

    if (/^(---|___|\*\*\*)$/.test(line.trim())) {
      flushList();
      elements.push(
        <hr
          key={`hr-${elements.length}`}
          className="my-10 border-t border-ed-hairline-light"
        />
      );
      continue;
    }

    if (line.startsWith("# ")) {
      flushList();
      elements.push(
        <h1
          key={`h1-${elements.length}`}
          className="mt-10 mb-4 font-ed-serif text-3xl leading-[1.08] text-ed-ink sm:text-4xl"
        >
          {renderInline(line.slice(2))}
        </h1>
      );
      continue;
    }
    if (line.startsWith("## ")) {
      flushList();
      elements.push(
        <h2
          key={`h2-${elements.length}`}
          className="mt-10 mb-4 font-ed-serif text-2xl leading-[1.12] text-ed-ink sm:text-3xl"
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      continue;
    }
    if (line.startsWith("### ")) {
      flushList();
      elements.push(
        <h3
          key={`h3-${elements.length}`}
          className="mt-8 mb-3 font-ed-serif text-xl leading-[1.18] text-ed-ink sm:text-2xl"
        >
          {renderInline(line.slice(4))}
        </h3>
      );
      continue;
    }

    if (line.startsWith("> ")) {
      flushList();
      elements.push(
        <blockquote
          key={`quote-${elements.length}`}
          className="my-6 border-l border-ed-ink py-1 pl-5 font-ed-serif text-xl italic leading-relaxed text-ed-ink-muted"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (listType !== "ul") {
        flushList();
        listType = "ul";
      }
      listItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listType !== "ol") {
        flushList();
        listType = "ol";
      }
      listItems.push(olMatch[1]);
      continue;
    }

    if (line.trim() === "") {
      flushList();
      continue;
    }

    flushList();
    elements.push(
      <p
        key={`p-${elements.length}`}
        className="my-4 font-body text-base leading-[1.65] text-ed-ink sm:text-[1.0625rem]"
      >
        {renderInline(line)}
      </p>
    );
  }

  flushList();

  if (inCodeBlock && codeBlockContent.length > 0) {
    elements.push(
      <pre
        key={`code-${elements.length}`}
        className="my-6 overflow-x-auto border border-ed-hairline-light bg-ed-obsidian p-4 font-mono text-xs leading-relaxed text-ed-paper"
      >
        <code>{codeBlockContent.join("\n")}</code>
      </pre>
    );
  }

  return <div className={`space-y-1 ${className}`}>{elements}</div>;
}

function renderInline(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    const token = match[0];
    const key = `inline-${lastIndex}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="border border-ed-hairline-light bg-ed-stone px-1.5 py-0.5 font-mono text-[0.8125rem] text-ed-ink"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-semibold text-ed-ink">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("[") && token.includes("](")) {
      const closingBracket = token.indexOf("]");
      const linkText = token.substring(1, closingBracket);
      const linkUrl = token.substring(closingBracket + 2, token.length - 1);
      const isSafe = /^(https?:\/\/|\/|mailto:|tel:)/.test(linkUrl);
      if (isSafe) {
        parts.push(
          <a
            key={key}
            href={linkUrl}
            target={linkUrl.startsWith("http") ? "_blank" : undefined}
            rel={linkUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            className="text-ed-cobalt underline decoration-ed-cobalt/40 underline-offset-4 hover:decoration-ed-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-cobalt"
          >
            {linkText}
          </a>
        );
      } else {
        parts.push(linkText);
      }
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}
