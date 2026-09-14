import { z } from "zod";

// ---------------------------------------------------------------- Auth
export const loginSchema = z.object({
  code: z
    .string()
    .min(1, "Access code is required")
    .transform((v) => v.toUpperCase().trim().replace(/[^A-Z0-9-]/g, "")),
});

export const bootstrapSchema = z.object({
  secret: z.string().min(32, "Invalid bootstrap secret"),
  teamName: z.string().min(2, "Team name must be at least 2 characters"),
  adminName: z.string().min(2, "Admin name must be at least 2 characters"),
});

// ---------------------------------------------------------------- Members
export const createMemberSchema = z.object({
  displayName: z.string().min(2, "Display name must be at least 2 characters").max(50),
  role: z.enum(["admin", "member"]).default("member"),
});

export const updateMemberRoleSchema = z.object({
  memberId: z.string().uuid(),
  role: z.enum(["admin", "member"]),
});

export const setMemberActiveSchema = z.object({
  memberId: z.string().uuid(),
  isActive: z.boolean(),
});

export const regenerateCodeSchema = z.object({
  memberId: z.string().uuid(),
});

export const updateMemberProfileSchema = z.object({
  headline: z.string().max(150).nullable().optional(),
  bio: z.string().max(1000).nullable().optional(),
  skills: z.array(z.string()).default([]),
  avatarUrl: z.string().url().nullable().optional().or(z.literal("")),
  socials: z.record(z.string(), z.string()).default({}),
  isPublic: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

// ---------------------------------------------------------------- Clients
export const clientSchema = z.object({
  name: z.string().min(1, "Client name is required").max(100),
  company: z.string().max(100).nullable().optional(),
  contactEmail: z.string().email("Invalid email").nullable().optional().or(z.literal("")),
  status: z.enum(["lead", "active", "paused", "won", "lost", "archived"]).default("lead"),
  accentColor: z.string().default("acid"),
  notes: z.string().nullable().optional(),
});

export const clientDeleteConfirmSchema = z.object({
  clientId: z.string().uuid(),
  confirmName: z.string().min(1),
});

// ---------------------------------------------------------------- Client Messages
export const createClientMessageSchema = z
  .object({
    clientId: z.string().uuid(),
    kind: z.enum(["text", "image", "file", "link"]).default("text"),
    body: z.string().nullable().optional(),
    attachmentPath: z.string().nullable().optional(),
    attachmentName: z.string().nullable().optional(),
    attachmentMime: z.string().nullable().optional(),
    attachmentSize: z.number().int().positive().nullable().optional(),
  })
  .refine((data) => Boolean(data.body?.trim()) || Boolean(data.attachmentPath), {
    message: "Message must include body text or an attachment",
  });

export const editClientMessageSchema = z.object({
  messageId: z.string().uuid(),
  body: z.string().min(1, "Message content cannot be empty"),
});

export const pinClientMessageSchema = z.object({
  messageId: z.string().uuid(),
  isPinned: z.boolean(),
});

// ---------------------------------------------------------------- Projects
export const projectSchema = z.object({
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
  title: z.string().min(1, "Title is required").max(150),
  subtitle: z.string().max(200).nullable().optional(),
  summary: z.string().max(500).nullable().optional(),
  bodyMd: z.string().nullable().optional(),
  category: z.string().max(50).nullable().optional(),
  tags: z.array(z.string()).default([]),
  coverUrl: z.string().nullable().optional(),
  accent: z.string().default("acid"),
  clientName: z.string().max(100).nullable().optional(),
  year: z.number().int().min(1990).max(2100).nullable().optional(),
  role: z.string().max(100).nullable().optional(),
  externalUrl: z.string().url("Invalid URL").nullable().optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

export const reorderProjectsSchema = z.object({
  projectIds: z.array(z.string().uuid()).min(1),
});

export const toggleProjectFeaturedSchema = z.object({
  projectId: z.string().uuid(),
  isFeatured: z.boolean(),
});

// ---------------------------------------------------------------- Project Media
export const projectMediaSchema = z.object({
  projectId: z.string().uuid(),
  storagePath: z.string().min(1),
  publicUrl: z.string().nullable().optional(),
  altText: z.string().min(1, "Alt text is required for media items"),
  caption: z.string().nullable().optional(),
  kind: z.enum(["image", "video", "embed"]).default("image"),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  sortOrder: z.number().int().default(0),
});

export const reorderProjectMediaSchema = z.object({
  mediaIds: z.array(z.string().uuid()).min(1),
});

// ---------------------------------------------------------------- Inquiries
export const inquirySchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  email: z.string().email("Valid email address is required"),
  company: z.string().max(100).optional(),
  budget: z.string().max(50).optional(),
  message: z.string().min(10, "Message must be at least 10 characters").max(5000),
  honeypot: z.string().max(0, "Spam detected").optional(),
  renderedAt: z.number().optional(),
});

export const convertInquirySchema = z.object({
  inquiryId: z.string().uuid(),
});
