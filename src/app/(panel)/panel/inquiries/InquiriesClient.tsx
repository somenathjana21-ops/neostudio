"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { type InquiryRow } from "@/lib/server/inquiries";
import { convertInquiryAction } from "@/lib/server/actions/inquiries";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { Barcode } from "@/components/ui/Barcode";
import { EmptyState } from "@/components/ui/EmptyState";

interface InquiriesClientProps {
  inquiries: InquiryRow[];
  currentMemberId: string;
}

export function InquiriesClient({ inquiries: initialInquiries }: InquiriesClientProps) {
  const [inquiries, setInquiries] = useState<InquiryRow[]>(initialInquiries);
  const [filter, setFilter] = useState<"all" | "pending" | "converted">("all");
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [, startTransition] = useTransition();

  const filteredInquiries = inquiries.filter((inq) => {
    if (filter === "pending") return !inq.converted_client_id;
    if (filter === "converted") return Boolean(inq.converted_client_id);
    return true;
  });

  const handleConvert = (inquiryId: string) => {
    setConvertingId(inquiryId);
    setAlert(null);

    startTransition(async () => {
      const res = await convertInquiryAction(inquiryId);
      setConvertingId(null);
      if (!res.ok) {
        setAlert({ type: "error", message: res.error });
      } else {
        setAlert({
          type: "success",
          message: "Inquiry converted to client workspace successfully!",
        });
        setInquiries((prev) =>
          prev.map((item) =>
            item.id === inquiryId
              ? { ...item, converted_client_id: res.data.clientId }
              : item
          )
        );
      }
    });
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-3 border-ink pb-6">
        <div>
          <div className="flex items-center gap-2">
            <Tag surface="acid" size="sm" pill={false}>
              DIRECT INTAKE
            </Tag>
            <span className="font-mono text-xs text-muted uppercase">
              {inquiries.length} SUBMISSIONS TOTAL
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black uppercase text-ink tracking-tight mt-1">
            COMMISSION INQUIRIES
          </h1>
        </div>

        <div className="hidden sm:block">
          <Barcode height={28} width={130} />
        </div>
      </div>

      {/* Alert Notification */}
      {alert && (
        <div
          role="alert"
          className={`flex items-center justify-between border-3 border-ink p-4 font-mono text-xs font-bold shadow-[3px_3px_0_0_var(--color-ink)] ${
            alert.type === "success" ? "bg-aqua text-ink" : "bg-danger text-paper"
          }`}
        >
          <span>
            {alert.type === "success" ? "✓" : "⚠"} {alert.message}
          </span>
          <button
            type="button"
            onClick={() => setAlert(null)}
            className="uppercase underline hover:opacity-80 cursor-pointer ml-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-2"
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap border-b-3 border-ink gap-2 font-mono text-xs font-bold uppercase">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer transition-colors ${
            filter === "all" ? "bg-paper -mb-[3px] z-10" : "bg-paper-dark text-muted hover:bg-paper"
          }`}
        >
          ALL ({inquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("pending")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer transition-colors ${
            filter === "pending"
              ? "bg-paper -mb-[3px] z-10"
              : "bg-paper-dark text-muted hover:bg-paper"
          }`}
        >
          PENDING ({inquiries.filter((i) => !i.converted_client_id).length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("converted")}
          className={`border-t-3 border-x-3 border-ink px-4 py-2 min-h-[44px] inline-flex items-center cursor-pointer transition-colors ${
            filter === "converted"
              ? "bg-paper -mb-[3px] z-10"
              : "bg-paper-dark text-muted hover:bg-paper"
          }`}
        >
          CONVERTED ({inquiries.filter((i) => Boolean(i.converted_client_id)).length})
        </button>
      </div>

      {/* Inquiries Stream */}
      {filteredInquiries.length === 0 ? (
        <EmptyState
          title="No Inquiries in this Category"
          description="Commission briefs submitted through the public /contact intake page will appear here."
        />
      ) : (
        <div className="space-y-6">
          {filteredInquiries.map((inquiry) => {
            const isConverted = Boolean(inquiry.converted_client_id);
            const isProcessing = convertingId === inquiry.id;

            return (
              <Card
                key={inquiry.id}
                surface="paper"
                shadow="md"
                className="relative flex flex-col gap-5 p-6"
              >
                {/* Accent Top Bar */}
                <div
                  className={`h-2.5 w-full absolute top-0 left-0 border-b-2 border-ink ${
                    isConverted ? "bg-aqua" : "bg-flare"
                  }`}
                />

                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-display text-2xl font-black uppercase tracking-tight text-ink">
                        {inquiry.name}
                      </h2>
                      <Tag surface={isConverted ? "aqua" : "flare"} size="sm">
                        {isConverted ? "CONVERTED TO CLIENT" : "PENDING REVIEW"}
                      </Tag>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted mt-1">
                      <span>{inquiry.company || "Independent"}</span>
                      <span>•</span>
                      <a
                        href={`mailto:${inquiry.email}`}
                        className="font-bold text-electric hover:underline min-h-[44px] inline-flex items-center"
                      >
                        {inquiry.email}
                      </a>
                      <span>•</span>
                      <span>{new Date(inquiry.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {inquiry.budget && (
                    <div className="border-2 border-ink bg-paper-dark px-3 py-1.5 font-mono text-xs font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
                      EST. BUDGET: {inquiry.budget}
                    </div>
                  )}
                </div>

                {/* Brief Message Body */}
                <div className="border-2 border-ink bg-paper-dark p-4 shadow-[3px_3px_0_0_var(--color-ink)]">
                  <div className="font-mono text-[10px] uppercase font-bold text-muted mb-1.5">
                    COMMISSION BRIEF & OBJECTIVES:
                  </div>
                  <div className="font-sans text-sm text-ink leading-relaxed whitespace-pre-wrap break-words">
                    {inquiry.message}
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink pt-4">
                  <div className="font-mono text-[11px] text-muted uppercase">
                    INQUIRY ID: {inquiry.id.slice(0, 8)}...
                  </div>

                  <div className="flex items-center gap-3">
                    {isConverted ? (
                      <Link
                        href={`/panel/clients/${inquiry.converted_client_id}`}
                        className="border-2 border-ink bg-acid px-4 py-2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center font-mono text-xs font-bold uppercase text-ink shadow-[2px_2px_0_0_var(--color-ink)] hover:bg-paper transition-all"
                      >
                        VIEW CLIENT WORKSPACE →
                      </Link>
                    ) : (
                      <Button
                        type="button"
                        variant="solid"
                        surface="acid"
                        size="sm"
                        disabled={isProcessing}
                        onClick={() => handleConvert(inquiry.id)}
                      >
                        {isProcessing ? "CONVERTING..." : "CONVERT TO CLIENT WORKSPACE →"}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
