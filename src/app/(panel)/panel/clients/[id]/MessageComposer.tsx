"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/Button";

interface MessageComposerProps {
  onSend: (body: string, file: File | null) => Promise<void>;
  isSending: boolean;
}

export default function MessageComposer({
  onSend,
  isSending,
}: MessageComposerProps) {
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragError, setDragError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [body]);

  const isLink = /^(https?:\/\/[^\s]+)$/i.test(body.trim());

  function handleFileSelect(selectedFile: File) {
    setDragError(null);
    const isImg = selectedFile.type.startsWith("image/");
    const maxSize = isImg ? 10 * 1024 * 1024 : 25 * 1024 * 1024;

    if (selectedFile.size > maxSize) {
      setDragError(
        isImg
          ? "Image exceeds 10MB limit."
          : "File exceeds 25MB limit."
      );
      return;
    }

    setFile(selectedFile);
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    if (e.clipboardData.files && e.clipboardData.files.length > 0) {
      const pastedFile = e.clipboardData.files[0];
      handleFileSelect(pastedFile);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (isSending) return;
    if (!body.trim() && !file) return;

    const currentBody = body;
    const currentFile = file;

    // Reset local inputs immediately
    setBody("");
    setFile(null);
    setDragError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      await onSend(currentBody, currentFile);
    } catch {
      // Restore on failure
      setBody(currentBody);
      setFile(currentFile);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative border-3 border-ink bg-paper p-3 transition-colors shadow-[4px_4px_0_0_var(--color-ink)] ${
        isDragging ? "bg-acid/20 border-dashed" : ""
      }`}
    >
      {/* File attachment preview */}
      {file && (
        <div className="mb-2 flex items-center justify-between border-2 border-ink bg-paper-dark px-3 py-1.5 font-mono text-xs shadow-[2px_2px_0_0_var(--color-ink)]">
          <div className="flex items-center gap-2 truncate">
            <span className="font-bold text-ink">
              {file.type.startsWith("image/") ? "IMAGE:" : "ATTACHMENT:"}
            </span>
            <span className="truncate text-ink">{file.name}</span>
            <span className="text-muted">
              ({(file.size / (1024 * 1024)).toFixed(2)} MB)
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
            className="ml-2 font-mono font-bold text-danger hover:underline cursor-pointer"
            aria-label="Remove attachment"
          >
            REMOVE ✕
          </button>
        </div>
      )}

      {/* Drag error notification */}
      {dragError && (
        <div className="mb-2 border-2 border-danger bg-danger/10 px-3 py-1 font-mono text-xs font-bold text-danger">
          ⚠ {dragError}
        </div>
      )}

      {/* Link detected indicator */}
      {isLink && !file && (
        <div className="mb-2 flex items-center gap-1 font-mono text-[11px] font-bold text-electric">
          <span>↗ LINK URL DETECTED — WILL SAVE AS EMBEDDED PREVIEW CARD</span>
        </div>
      )}

      {/* Textarea */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Record notes, instructions, paste links, or drag files here... (Enter to send, Shift+Enter for newline)"
          rows={2}
          className="w-full resize-none border-0 bg-transparent font-sans text-sm text-ink placeholder:text-muted focus:outline-hidden focus:ring-0"
          aria-label="Message text"
        />
      </div>

      {/* Action Footer */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink pt-2">
        <div className="flex items-center gap-2">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
            className="hidden"
            id="vault-file-upload"
          />
          <label
            htmlFor="vault-file-upload"
            className="inline-flex cursor-pointer items-center border-2 border-ink bg-paper px-3 py-2 min-h-[44px] font-mono text-xs font-bold text-ink uppercase shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper-dark active:translate-x-0.5 active:translate-y-0.5"
          >
            📎 ATTACH FILE
          </label>

          <span className="hidden sm:inline font-mono text-[10px] text-muted uppercase">
            DROP OR PASTE (FILE ≤ 25MB • IMG ≤ 10MB)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline font-mono text-[10px] text-muted uppercase">
            [ENTER] TO SEND
          </span>
          <Button
            type="button"
            variant="solid"
            size="sm"
            onClick={() => handleSubmit()}
            disabled={isSending || (!body.trim() && !file)}
            className="font-mono text-xs font-bold min-h-[44px] min-w-[44px]"
          >
            {isSending ? "SENDING..." : "SEND →"}
          </Button>
        </div>
      </div>
    </div>
  );
}
