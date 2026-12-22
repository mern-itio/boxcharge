import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const INQUIRY_TO = "growth@boxchrge.com";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

const hits = new Map<string, number[]>();

const inquiryInput = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  website: z.string().trim().min(3).max(300),
  message: z.string().trim().max(4000).optional().default(""),
  terms: z.literal(true),
  company: z.string().max(200).optional().default(""),
});

function clientKey(request: Request | undefined) {
  const forwarded = request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request?.headers.get("x-real-ip") || "unknown";
}

function allowSubmit(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function sendInquiryEmail(data: z.infer<typeof inquiryInput>) {
  const host = process.env.SMTP_HOST || "smtp.office365.com";
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || INQUIRY_TO;

  if (!user || !pass) {
    throw new Error("Email is not configured. Please email growth@boxchrge.com directly.");
  }

  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: { user, pass },
  });

  const rows = [
    ["Name", data.name],
    ["Email", data.email],
    ["Phone", data.phone || "—"],
    ["Company website", data.website],
    ["Message", data.message || "—"],
  ];

  await transporter.sendMail({
    from: `BoxCharge <${from}>`,
    to: INQUIRY_TO,
    replyTo: data.email,
    subject: `BoxCharge inquiry from ${data.name}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: `<table>${rows
      .map(
        ([label, value]) =>
          `<tr><td><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(value)}</td></tr>`,
      )
      .join("")}</table>`,
  });
}

export const submitContactInquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inquiryInput.parse(input))
  .handler(async ({ data }) => {
    // Honeypot: bots fill the hidden company field. Pretend success.
    if (data.company.trim()) return { ok: true };

    const { getRequest } = await import("@tanstack/react-start/server");
    if (!allowSubmit(clientKey(getRequest()))) {
      throw new Error("Too many inquiries from this connection. Please try again in a few minutes.");
    }

    try {
      await sendInquiryEmail(data);
    } catch (error) {
      console.error("[contact] Outlook send failed:", error instanceof Error ? error.message : error);
      throw new Error("We could not send your inquiry. Please email growth@boxchrge.com directly.");
    }

    return { ok: true };
  });
