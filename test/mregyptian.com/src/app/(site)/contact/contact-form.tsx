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

export function ContactForm() {
  const [fields, setFields] = useState(emptyFields);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSending, startSending] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    startSending(async () => {
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(fields),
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
