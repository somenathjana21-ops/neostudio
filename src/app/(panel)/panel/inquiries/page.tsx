import { requireMember } from "@/lib/server/auth";
import { listInquiries } from "@/lib/server/inquiries";
import { InquiriesClient } from "./InquiriesClient";

export const metadata = {
  title: "Commission Inquiries — Studio Panel",
};

export default async function InquiriesPage() {
  const member = await requireMember();
  const inquiries = await listInquiries();

  return (
    <div className="p-6 md:p-12 max-w-6xl mx-auto w-full">
      <InquiriesClient inquiries={inquiries} currentMemberId={member.id} />
    </div>
  );
}
