"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { getStoreSettings } from "@/lib/queries/settings";
import { clientIp, consume } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validations/contact";
import { ActionError, type ActionResult } from "./result";
import { runAction } from "./safe-action";

const CONTACT_LIMIT = { window: 600, max: 5 }; // 5 messages per IP per 10 minutes

/**
 * Contact page form. Public by design (no session needed), so it's rate limited
 * per IP and carries a honeypot. Saves a ContactMessage row and notifies the
 * store's contact email. Used with useActionState: (previous state, FormData).
 */
export async function sendContactMessage(
  _prev: ActionResult<null> | null,
  formData: FormData,
): Promise<ActionResult<null>> {
  const input = Object.fromEntries(["name", "email", "subject", "message", "website"].map((k) => [k, formData.get(k) ?? undefined]));
  return runAction(contactSchema, input, async ({ website, ...msg }) => {
    const ip = await clientIp();
    const limit = await consume(`contact:${ip}`, CONTACT_LIMIT);
    if (!limit.allowed) {
      const minutes = Math.ceil((limit.retryAfter ?? 60) / 60);
      throw new ActionError(`Too many messages. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
    }
    if (website) return null; // bot: pretend it worked, store nothing

    const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
    await prisma.contactMessage.create({ data: { ...msg, ip: ip === "unknown" ? null : ip, userAgent } });

    const { store } = await getStoreSettings();
    await sendMail({
      to: store.contactEmail,
      subject: `{store} contact form: ${msg.subject}`,
      text: `From: ${msg.name} <${msg.email}>\nReply to: ${msg.email}\n\n${msg.message}`,
    });
    return null;
  });
}
