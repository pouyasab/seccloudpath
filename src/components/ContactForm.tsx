"use client";

import { useId, useState } from "react";
import { buttonBase, buttonVariants } from "@/components/Button";
import { clsx } from "clsx";
import { contactLimits, honeypotField, type ContactErrorCode } from "@/lib/contact";
import type { Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

const copy = {
  en: {
    formLabel: "Contact form",
    name: "Name",
    email: "Email",
    message: "Message",
    namePh: "Your name",
    emailPh: "you@company.no",
    messagePh: "A short description of what you’d like help with…",
    submit: "Let’s talk",
    sending: "Sending...",
    received: "Message received",
    failed: "Could not send message",
    thanksTitle: "Thank you! Your inquiry has been received.",
    thanksBody: "We will contact you shortly.",
    retry: "Please try again in a moment or email us directly.",
    errors: {
      invalid_input: "Please check your name, email address and message, then try again.",
      rate_limited: "Too many messages in a short time. Please wait 10 minutes or email us directly."
    },
    responseTime: "We typically respond within 1-2 business days.",
    privacy:
      "We use your name, email address and message only to answer your inquiry. The message is sent to us by email through our provider Resend, which stores it in the USA for up to 30 days. The transfer is covered by the EU Standard Contractual Clauses. We delete inquiries from our mailbox after 12 months at the latest. The message is not stored on this website. Your IP address is used briefly to prevent abuse. For access or deletion, contact"
  },
  no: {
    formLabel: "Kontaktskjema",
    name: "Navn",
    email: "E-post",
    message: "Melding",
    namePh: "Navnet ditt",
    emailPh: "deg@firma.no",
    messagePh: "Kort beskrivelse av hva dere ønsker hjelp med…",
    submit: "La oss ta en prat",
    sending: "Sender...",
    received: "Melding mottatt",
    failed: "Kunne ikke sende melding",
    thanksTitle: "Takk! Henvendelsen din er mottatt.",
    thanksBody: "Vi tar kontakt snart.",
    retry: "Prøv igjen om litt, eller send e-post direkte.",
    errors: {
      invalid_input: "Sjekk navn, e-postadresse og melding, og prøv igjen.",
      rate_limited: "For mange meldinger på kort tid. Vent 10 minutter, eller send e-post direkte."
    },
    responseTime: "Vi svarer vanligvis innen 1-2 virkedager.",
    privacy:
      "Vi bruker navn, e-postadresse og melding kun til å svare på henvendelsen din. Meldingen sendes til oss på e-post via leverandøren Resend, som lagrer den i USA i inntil 30 dager. Overføringen er dekket av EUs standard personvernbestemmelser (SCC). Vi sletter henvendelser fra innboksen vår senest etter 12 måneder. Meldingen lagres ikke på nettstedet. IP-adressen din brukes kortvarig for å hindre misbruk. Ønsker du innsyn eller sletting, kontakt"
  }
} as const;

export function ContactForm({ locale = "no" }: { locale?: Locale }) {
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorText, setErrorText] = useState("");
  const c = copy[locale];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      [honeypotField]: String(formData.get(honeypotField) ?? "")
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: ContactErrorCode;
        } | null;
        const code = data?.error;
        setErrorText(
          code === "invalid_input" || code === "rate_limited" ? c.errors[code] : c.retry
        );
        setStatus("error");
        return;
      }

      form.reset();
      setStatus("sent");
    } catch {
      setErrorText(c.retry);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div
        className="rounded bg-sky-pale p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <p className="text-2xl font-bold tracking-tight">{c.thanksTitle}</p>
        <p className="mt-2 text-lg">{c.thanksBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" aria-label={c.formLabel}>
      <div className="grid gap-2">
        <label htmlFor={nameId} className="font-semibold">
          {c.name}
        </label>
        <input
          id={nameId}
          name="name"
          maxLength={contactLimits.name}
          autoComplete="name"
          required
          className="field"
          placeholder={c.namePh}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor={emailId} className="font-semibold">
          {c.email}
        </label>
        <input
          id={emailId}
          name="email"
          maxLength={contactLimits.email}
          type="email"
          autoComplete="email"
          required
          className="field"
          placeholder={c.emailPh}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor={messageId} className="font-semibold">
          {c.message}
        </label>
        <textarea
          id={messageId}
          name="message"
          maxLength={contactLimits.message}
          required
          rows={5}
          className="field resize-y"
          placeholder={c.messagePh}
        />
      </div>

      <div className="hidden" aria-hidden="true">
        <input name={honeypotField} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className={clsx(buttonBase, buttonVariants.primary, "w-full disabled:opacity-70 sm:w-fit")}
      >
        {status === "sending"
          ? c.sending
          : status === "error"
            ? c.failed
            : c.submit}
      </button>

      <p
        className={status === "error" ? "font-semibold text-red" : "text-muted"}
        role="status"
      >
        {status === "error" ? errorText : c.responseTime}
      </p>

      <p className="border-t border-line pt-5 text-sm leading-relaxed text-muted">
        {c.privacy}{" "}
        <a
          href={`mailto:${site.email}`}
          className="underline underline-offset-2 hover:text-blue"
        >
          {site.email}
        </a>
        .
      </p>
    </form>
  );
}

