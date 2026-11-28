import { z } from "zod";

// Contact page form (app/(shop)/contact). Normalize first, then validate.
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Keep it under 80 characters"),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address")),
  subject: z.string().trim().min(2, "Add a subject").max(120, "Keep it under 120 characters"),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters)").max(2000, "Keep it under 2000 characters"),
  /** Honeypot: hidden from people, bots fill it in. */
  website: z.string().max(200).optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;
