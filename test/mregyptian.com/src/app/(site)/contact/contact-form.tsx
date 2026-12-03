"use client";

import { useState, useTransition, type FormEvent } from "react";

type ContactFormFields = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const emptyFields: ContactFormFields = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

async function createBrowserFingerprint() {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 48;
  const context = canvas.getContext("2d");
  if (!context || !window.crypto?.subtle) {
    throw new Error("Browser fingerprinting is unavailable.");
  }
  context.textBaseline = "top";
  context.font = "14px Arial";
  context.fillStyle = "#f60";
  context.fillRect(125, 1, 62, 20);
  context.fillStyle = "#069";
  context.fillText("contact-fingerprint-v1", 2, 4);
  context.fillStyle = "rgba(102, 204, 0, 0.7)";
  context.fillText("contact-fingerprint-v1", 4, 17);

  const fingerprintInputs = [
    "contact-fingerprint-v1",
    navigator.userAgent,
    navigator.language,
    navigator.languages.join(","),
    navigator.platform,
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    String(window.devicePixelRatio),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    String(navigator.hardwareConcurrency ?? "unknown"),
    String(navigator.maxTouchPoints ?? 0),
    canvas.toDataURL("image/png"),
  ].join("\u001f");
  const digest = await window.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(fingerprintInputs),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export function ContactForm() {
  const [fields, setFields] = useState(emptyFields);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [includeFingerprint, setIncludeFingerprint] = useState(false);
  const [isSending, startSending] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    startSending(async () => {
      let browserFingerprint: string | null = null;
      if (includeFingerprint) {
        try {
          browserFingerprint = await createBrowserFingerprint();
        } catch {
          setError(
            "Could not create the browser fingerprint. Uncheck the optional setting or try again.",
          );
          return;
        }
      }

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            ...fields,
            browserFingerprint,
            browserFingerprintConsent: includeFingerprint,
          }),
        });
        const result: unknown = await response.json();
        if (
          !response.ok ||
          !result ||
          typeof result !== "object" ||
          !("ok" in result) ||
          result.ok !== true
        ) {
          const errorMessage =
            result && typeof result === "object" && "error" in result &&
            typeof result.error === "string"
              ? result.error
              : "Your message could not be sent. Please try again.";
          setError(errorMessage);
          return;
        }
        setFields(emptyFields);
        setIncludeFingerprint(false);
        setMessage("Thanks for reaching out. Your message has been sent.");
      } catch {
        setError("Could not send your message. Check your connection and try again.");
      }
    });
  }

  function updateField(field: keyof ContactFormFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
  }

  const inputClassName =
    "mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-secondary/60 px-4 text-sm text-text outline-none transition placeholder:text-slate-500 focus:border-accent/60";

  return (
    <section className="mt-14 max-w-3xl rounded-3xl border border-white/10 bg-secondary/35 p-5 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight text-text">Send a message</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">
        Share a few details and I’ll get back to you.
      </p>
      <form onSubmit={submit} className="mt-7 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-300">
            Your name
            <input
              required
              maxLength={100}
              autoComplete="name"
              value={fields.name}
              onChange={(event) => updateField("name", event.target.value)}
              className={inputClassName}
            />
          </label>
          <label className="block text-sm font-medium text-slate-300">
            Email address
            <input
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={fields.email}
              onChange={(event) => updateField("email", event.target.value)}
              className={inputClassName}
            />
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-300">
          Subject
          <input
            required
            maxLength={150}
            value={fields.subject}
            onChange={(event) => updateField("subject", event.target.value)}
            className={inputClassName}
          />
        </label>
        <label className="block text-sm font-medium text-slate-300">
          Message
          <textarea
            required
            rows={6}
            maxLength={3000}
            value={fields.message}
            onChange={(event) => updateField("message", event.target.value)}
            className={`${inputClassName} min-h-36 resize-y py-3 leading-6`}
          />
        </label>
        <label
          htmlFor="include-browser-fingerprint"
          className="flex cursor-pointer gap-3 rounded-xl border border-white/[0.08] bg-black/10 p-4"
        >
          <input
            id="include-browser-fingerprint"
            type="checkbox"
            checked={includeFingerprint}
            onChange={(event) => setIncludeFingerprint(event.target.checked)}
            className="mt-1 size-4 shrink-0 accent-accent"
          />
          <span>
            <span className="block text-sm font-medium text-slate-300">
              I agree to include a browser fingerprint (optional)
            </span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">
              If selected, a SHA-256 fingerprint based on canvas and browser/device signals is
              sent with your message to Telegram. It is not stored in the site database.{" "}
              <a href="/privacy" className="text-accent underline underline-offset-2">
                Privacy details
              </a>
              .
            </span>
          </span>
        </label>
        {message && <p role="status" className="text-sm text-emerald-300">{message}</p>}
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <button
          type="submit"
          disabled={isSending}
          className="inline-flex min-h-11 items-center rounded-xl bg-accent px-5 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-50"
        >
          {isSending ? "Sending..." : "Send message"}
        </button>
      </form>
    </section>
  );
}
