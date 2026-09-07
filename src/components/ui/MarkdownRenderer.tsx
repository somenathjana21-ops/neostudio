import React from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Safe React Markdown Renderer.
 * Parses CommonMark-like syntax directly into React element trees.
 * Never uses `dangerouslySetInnerHTML`, ensuring immunity from stored XSS.
 */
export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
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
          <ul key={`ul-${elements.length}`} className="my-4 list-disc pl-6 space-y-1 font-body text-ink">
            {listItems.map((item, idx) => (
              <li key={idx}>{renderInline(item)}</li>
            ))}
          </ul>
        );
      } else {
        elements.push(
          <ol key={`ol-${elements.length}`} className="my-4 list-decimal pl-6 space-y-1 font-body text-ink">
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

    // Code block toggle
    if (line.trim().startsWith("```")) {
      flushList();
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${elements.length}`}
            className="my-6 overflow-x-auto border-3 border-ink bg-ink p-4 font-mono text-xs text-paper shadow-[4px_4px_0_0_var(--color-ink)]"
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

    // Horizontal rule
    if (/^(---|___|\*\*\*)$/.test(line.trim())) {
      flushList();
      elements.push(<hr key={`hr-${elements.length}`} className="my-8 border-t-3 border-ink" />);
      continue;
    }

    // Headings
    if (line.startsWith("# ")) {
      flushList();
      elements.push(
        <h1
          key={`h1-${elements.length}`}
          className="mt-8 mb-4 font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-ink"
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
          className="mt-8 mb-4 font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-ink"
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
          className="mt-6 mb-3 font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-ink"
        >
          {renderInline(line.slice(4))}
        </h3>
      );
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      flushList();
      elements.push(
        <blockquote
          key={`quote-${elements.length}`}
          className="my-4 border-l-4 border-acid bg-paper-dark py-2 px-4 font-mono text-sm italic text-ink"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      continue;
    }

    // Unordered List item
    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (listType !== "ul") {
        flushList();
        listType = "ul";
      }
      listItems.push(ulMatch[1]);
      continue;
    }

    // Ordered List item
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listType !== "ol") {
        flushList();
        listType = "ol";
      }
      listItems.push(olMatch[1]);
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      flushList();
      continue;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={`p-${elements.length}`} className="my-3 font-body text-base text-ink leading-relaxed">
        {renderInline(line)}
      </p>
    );
  }

  flushList();

  return <div className={`space-y-1 ${className}`}>{elements}</div>;
}

function renderInline(text: string): React.ReactNode {
  // Parse inline bold, italic, code, and links safely
  const parts: React.ReactNode[] = [];
  // Regex for `code`, **bold**, *italic*, [link](href)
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
          className="border border-ink bg-paper-dark px-1.5 py-0.5 font-mono text-xs font-bold text-ink"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-bold text-ink">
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
      // Ensure url is safe (http, https, mailto, tel, or internal /)
      const isSafe = /^(https?:\/\/|\/|mailto:|tel:)/.test(linkUrl);
      if (isSafe) {
        parts.push(
          <a
            key={key}
            href={linkUrl}
            target={linkUrl.startsWith("http") ? "_blank" : undefined}
            rel={linkUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            className="font-bold text-electric underline underline-offset-4 hover:bg-acid hover:text-ink"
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
