import { z } from "zod";

// Validate one section of a page.
const pageSectionSchema = z
  .object({
    heading: z.string().trim().min(2).max(120),

    body: z.string().max(5000),

    bullets: z.array(z.string().trim().min(1).max(300)).max(20),
  })
  .strict();

// Validate the complete page update.
export const updateContentPageSchema = z
  .object({
    eyebrow: z.string().trim().min(2).max(80),

    title: z.string().trim().min(2).max(120),

    description: z.string().trim().max(500),

    sections: z.array(pageSectionSchema).min(1).max(20),

    isPublished: z.boolean(),
  })
  .strict();
