import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  deliverContactMessage,
  recordContactSubmission,
  type ContactMessage,
} from "../../../lib/contact-messages";
import { getClientIpAddress } from "../../../lib/request-ip";

const maxRequestBytes = 10_000;

function validateContactMessage(input: unknown): ContactMessage | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const fields = input as Record<string, unknown>;
  if (
    typeof fields.name !== "string" ||
    typeof fields.email !== "string" ||
    typeof fields.subject !== "string" ||
    typeof fields.message !== "string"
  ) {
    return null;
  }

  const message = {
    name: fields.name.trim(),
    email: fields.email.trim(),
    subject: fields.subject.trim(),
    message: fields.message.trim(),
  };
  const browserFingerprint = fields.browserFingerprint;
  const browserFingerprintConsent = fields.browserFingerprintConsent;
  const hasBrowserFingerprint = typeof browserFingerprint === "string";
  const fingerprintIsValid =
    (browserFingerprint === undefined ||
      browserFingerprint === null ||
      (hasBrowserFingerprint && /^[0-9a-f]{64}$/.test(browserFingerprint))) &&
    (browserFingerprintConsent === undefined ||
      typeof browserFingerprintConsent === "boolean") &&
    (browserFingerprintConsent === true) === hasBrowserFingerprint;
  if (
    !message.name ||
    message.name.length > 100 ||
    /[\u0000-\u001f\u007f]/.test(message.name) ||
    message.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message.email) ||
    !message.subject ||
    message.subject.length > 150 ||
    /[\u0000-\u001f\u007f]/.test(message.subject) ||
    !message.message ||
    message.message.length > 3000 ||
    !fingerprintIsValid
  ) {
    return null;
  }
  return {
    ...message,
    browserFingerprint:
      typeof browserFingerprint === "string" ? browserFingerprint : null,
  };
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) {
    return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });
  }
  try {
    if (new URL(origin).host !== host) {
      return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxRequestBytes) {
    return NextResponse.json({ error: "The message is too large." }, { status: 413 });
  }

  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxRequestBytes) {
      await reader.cancel();
      return NextResponse.json({ error: "The message is too large." }, { status: 413 });
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const body = new TextDecoder().decode(bytes);

  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Submit a valid contact message." }, { status: 400 });
  }

  const message = validateContactMessage(input);
  if (!message) {
    return NextResponse.json(
      { error: "Check the form fields and try again. Messages must be under 3,000 characters." },
      { status: 400 },
    );
  }

  const rateLimit = await recordContactSubmission(getClientIpAddress(request.headers));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many messages were sent. Please wait a little before trying again." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  const delivery = await deliverContactMessage(message, randomUUID());
  if (delivery.delivered === 0) {
    return NextResponse.json(
      { error: "Your message could not be delivered right now. Please try again later." },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
