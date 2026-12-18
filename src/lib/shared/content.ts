import { z } from "zod";

export const headerContentSchema = z.object({
  badgeText: z.string().default("AVAILABLE FOR Q3/Q4"),
});

export const heroContentSchema = z.object({
  line1: z.string().default("NEO"),
  line2: z.string().default("STUDIO"),
  line3: z.string().default("COLLECTIVE"),
  sticker: z.string().default("AVAILABLE FOR PROJECTS"),
  metaLabel: z.string().default("EST. 2026 // GLOBAL ASYNC"),
  /**
   * Editorial (public) hero copy — additive optional fields, plan §3.13.
   * `*word*` markers render as italic serif focal words. The public home falls
   * back to code defaults until these are set; panel form exposure is deferred
   * to the panel overhaul (recorded in docs/PROGRESS.md).
   */
  editorialHeadline: z.string().optional(),
  editorialSubcopy: z.string().optional(),
});

export const introContentSchema = z.object({
  paragraph: z
    .string()
    .default(
      "We are an autonomous collective of engineers and designers. We build loud, uncompromising digital flagships for clients who reject the template."
    ),
  highlights: z
    .array(z.string())
    .default(["autonomous collective", "loud, uncompromising", "reject the template"]),
});

export const manifestoContentSchema = z.object({
  title: z.string().default("THE NEO MANIFESTO"),
  body: z
    .string()
    .default(
      "The web got timid. Generic SaaS cards, muted pastels, and identical heroes turned digital culture into wallpaper. We operate with scale jumps, raw ink borders, offset shadows, and high-voltage contrast. Good design should command attention within two seconds."
    ),
});

export const contactBlurbContentSchema = z.object({
  email: z.string().email("Primary email must be a valid email").default("hello@neostudio.dev"),
  secondaryEmail: z
    .string()
    .nullable()
    .optional()
    .transform((val) => val ?? "")
    .refine((val) => val === "" || z.string().email().safeParse(val).success, {
      message: "Secondary email must be a valid email address or empty",
    })
    .default("commissions@neostudio.dev"),
  location: z.string().default("Berlin / Tokyo / Remote"),
  telegram: z.string().default("@neostudio"),
  twitter: z.string().default("@neostudio"),
  github: z.string().default("neostudio"),
});

export const footerCtaContentSchema = z.object({
  headline: z.string().default("START A REVOLUTION"),
  subheading: z
    .string()
    .default("Have a project that refuses to be boring? Let's build something loud."),
  buttonText: z.string().default("INITIATE PROJECT"),
  year: z.string().default("2026"),
});

export const testimonialItemSchema = z.object({
  id: z.string(),
  quote: z.string(),
  author: z.string(),
  role: z.string(),
  company: z.string(),
  accent: z
    .enum(["acid", "bubble", "aqua", "lemon", "flare", "electric", "violet", "ink", "paper"])
    .default("acid"),
  rating: z.string().default("5.0"),
});

export const testimonialsContentSchema = z.object({
  sectionTag: z.string().default("// 03 CLIENT ENDORSEMENTS"),
  headline: z.string().default("DISPATCHES FROM THE FRONTLINE"),
  subheading: z
    .string()
    .default("VERIFIED TESTIMONIALS FROM VENTURE PARTNERS AND ENGINEERING FOUNDERS WHO REJECT THE ORDINARY."),
  items: z.array(testimonialItemSchema).default([
    {
      id: "t1",
      quote:
        "NEOSTUDIO tore down our legacy corporate facade and built a visual weapon that converted 340% higher on launch day. Uncompromising craft and brutal execution.",
      author: "DR. ELENA ROSTOVA",
      role: "VP OF PROTOCOL",
      company: "HYPERLEDGER FOUNDATION",
      accent: "electric",
      rating: "5.0",
    },
    {
      id: "t2",
      quote:
        "Most agencies give you safe, sterile templates that fade into wallpaper. NEOSTUDIO engineered an identity that commanded the attention of every tier-1 venture fund.",
      author: "MARCUS CHEN",
      role: "FOUNDER & CEO",
      company: "SYNTH KINETICS",
      accent: "acid",
      rating: "5.0",
    },
    {
      id: "t3",
      quote:
        "Terrifying engineering velocity and absolute typographic mastery. Delivered our flagship 3 weeks ahead of schedule without a single pixel out of place.",
      author: "SARAH LINDBERG",
      role: "MANAGING DIRECTOR",
      company: "FIRESENSE TECHNOLOGIES",
      accent: "flare",
      rating: "5.0",
    },
  ]),
});

export const CONTENT_SCHEMAS = {
  "site.header": headerContentSchema,
  "home.hero": heroContentSchema,
  "home.intro": introContentSchema,
  "home.testimonials": testimonialsContentSchema,
  "about.manifesto": manifestoContentSchema,
  "contact.blurb": contactBlurbContentSchema,
  "footer.cta": footerCtaContentSchema,
} as const;

export type ContentKey = keyof typeof CONTENT_SCHEMAS;

export type SiteContentMap = {
  [K in ContentKey]: z.infer<(typeof CONTENT_SCHEMAS)[K]>;
};

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  "site.header": headerContentSchema.parse({}),
  "home.hero": heroContentSchema.parse({}),
  "home.intro": introContentSchema.parse({}),
  "home.testimonials": testimonialsContentSchema.parse({}),
  "about.manifesto": manifestoContentSchema.parse({}),
  "contact.blurb": contactBlurbContentSchema.parse({}),
  "footer.cta": footerCtaContentSchema.parse({}),
};

