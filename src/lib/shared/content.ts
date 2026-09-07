import { z } from "zod";

export const heroContentSchema = z.object({
  line1: z.string().default("NEO"),
  line2: z.string().default("STUDIO"),
  line3: z.string().default("COLLECTIVE"),
  sticker: z.string().default("AVAILABLE FOR PROJECTS"),
  metaLabel: z.string().default("EST. 2026 // GLOBAL ASYNC"),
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
  email: z.string().email().default("hello@neostudio.dev"),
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

export const CONTENT_SCHEMAS = {
  "home.hero": heroContentSchema,
  "home.intro": introContentSchema,
  "about.manifesto": manifestoContentSchema,
  "contact.blurb": contactBlurbContentSchema,
  "footer.cta": footerCtaContentSchema,
} as const;

export type ContentKey = keyof typeof CONTENT_SCHEMAS;

export type SiteContentMap = {
  [K in ContentKey]: z.infer<(typeof CONTENT_SCHEMAS)[K]>;
};

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  "home.hero": heroContentSchema.parse({}),
  "home.intro": introContentSchema.parse({}),
  "about.manifesto": manifestoContentSchema.parse({}),
  "contact.blurb": contactBlurbContentSchema.parse({}),
  "footer.cta": footerCtaContentSchema.parse({}),
};
