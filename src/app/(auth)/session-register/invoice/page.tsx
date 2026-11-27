"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Space_Grotesk, JetBrains_Mono, Inter } from "next/font/google";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileQuestion,
  Printer,
  Terminal,
} from "lucide-react";

// ---------- Fonts (same trio as the session form) ----------
const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

// ---------- Types ----------
// SessionRegisterPage saves this object into sessionStorage right after a
// successful registration. Every field is optional so the page never crashes
// if the API response is missing something.
type SessionInvoiceData = {
  id?: number;
  name?: string;
  email?: string;
  roll?: string;
  department?: string;
  session?: string;
  phone?: string;
  transactionId?: string;
  createdAt?: string;
  isVerified?: boolean;
  eventName?: string;
};

const STORAGE_KEY = "sessionInvoice";
const DEFAULT_EVENT = "CareerCraft: CV Writing & LinkedIn Optimization Workshop";

// ---------- sessionStorage as an external store ----------
// Avoids setState-in-effect and hydration mismatch (server snapshot = undefined).
const subscribe = () => () => {};

const getSnapshot = (): string | null => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const getServerSnapshot = (): undefined => undefined;

export default function SessionInvoicePage() {
  const pathname = usePathname();
  // Invoice lives at <form route>/invoice, so the form route is its parent.
  const formHref = pathname.replace(/\/invoice\/?$/, "") || "/";

  const raw = useSyncExternalStore<string | null | undefined>(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const invoice = useMemo<SessionInvoiceData | null>(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionInvoiceData;
    } catch {
      return null;
    }
  }, [raw]);

  return (
    <div
      className={`${display.variable} ${mono.variable} ${body.variable} min-h-screen bg-[#F4F7F3] px-4 py-8 sm:px-6 sm:py-14 print:bg-white print:p-0`}
      style={{ fontFamily: "var(--font-body), ui-sans-serif, system-ui, sans-serif" }}
    >
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .animate-pop { animation: sg-pop 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.2) both; }
          .animate-ring { animation: sg-ring 1.8s ease-out 2; }
        }
        .animate-fade-up { animation: sg-fade-up 0.7s ease-out both; }
        @keyframes sg-pop {
          0% { transform: scale(0.4); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes sg-ring {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes sg-fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .font-display { font-family: var(--font-display), ui-sans-serif, system-ui, sans-serif; }
        .font-mono-brand { font-family: var(--font-mono), ui-monospace, SFMono-Regular, monospace; }
      `}</style>

      <div className="mx-auto w-full max-w-lg">
        {raw === undefined ? null : invoice ? (
          <InvoiceCard invoice={invoice} formHref={formHref} />
        ) : (
          <EmptyState formHref={formHref} />
        )}
      </div>
    </div>
  );
}

// ---------------- Invoice card ----------------
function InvoiceCard({
  invoice,
  formHref,
}: {
  invoice: SessionInvoiceData;
  formHref: string;
}) {
  const firstName = invoice.name?.trim().split(" ")[0];
  const invoiceNo =
    invoice.id != null ? `CC-${String(invoice.id).padStart(5, "0")}` : "—";

  const dateText = invoice.createdAt
    ? new Date(invoice.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "—";

  const academic = [
    invoice.department,
    invoice.session,
    invoice.roll ? `Roll ${invoice.roll}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="animate-fade-up relative">
      {/* ---------- Header ---------- */}
      <div className="relative overflow-hidden rounded-t-3xl bg-[#0E2B1C] px-6 pb-10 pt-9 text-center print:rounded-none">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        <div className="relative">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden
              className="animate-ring absolute inset-0 rounded-full bg-[#3FAE73]/40"
            />
            <span className="animate-pop relative flex h-16 w-16 items-center justify-center rounded-full bg-[#1F7A4D] text-white shadow-lg">
              <CheckCircle2 className="h-8 w-8" />
            </span>
          </div>

          <p className="font-mono-brand mt-5 flex items-center justify-center gap-1.5 text-[11px] tracking-[0.2em] text-[#C99A44]">
            <Terminal className="h-3.5 w-3.5" />
            {"// registration_complete"}
          </p>

          <h1 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
            Congratulations{firstName ? `, ${firstName}` : ""}!
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/70">
            Your registration for the CareerCraft workshop is complete. Here is your
            invoice — please keep it for your records.
          </p>
        </div>
      </div>

      {/* ---------- Ticket notches ---------- */}
      <div className="relative h-0 print:hidden">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#F4F7F3]" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#F4F7F3]" />
      </div>

      {/* ---------- Body ---------- */}
      <div className="rounded-b-3xl bg-white px-6 pb-7 pt-8 shadow-[0_1px_2px_rgba(16,24,40,0.06),0_20px_40px_-12px_rgba(14,43,28,0.18)] sm:px-8 print:rounded-none print:shadow-none">
        {/* Invoice meta */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Invoice no.</p>
            <p className="font-mono-brand mt-0.5 text-sm font-medium text-[#101913]">
              {invoiceNo}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Date</p>
            <p className="mt-0.5 text-sm font-medium text-[#101913]">{dateText}</p>
          </div>
        </div>

        <div className="mt-4">
          {invoice.isVerified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F7A4D]/10 px-3 py-1 text-xs font-medium text-[#1F7A4D]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Payment verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C99A44]/15 px-3 py-1 text-xs font-medium text-[#8A6A2E]">
              <Clock className="h-3.5 w-3.5" />
              Payment verification pending
            </span>
          )}
        </div>

        <div className="my-6 border-t border-dashed border-[#E4EAE3]" />

        {/* Registered by */}
        <p className="font-mono-brand text-[11px] tracking-wide text-[#1F7A4D]">
          <span className="text-[#C99A44]">{"//"}</span> registered_by
        </p>
        <div className="mt-3 space-y-1">
          <p className="text-base font-semibold text-[#101913]">{invoice.name ?? "—"}</p>
          {invoice.email && <p className="text-sm text-[#6B7280]">{invoice.email}</p>}
          {invoice.phone && <p className="text-sm text-[#6B7280]">{invoice.phone}</p>}
          {academic && <p className="text-sm text-[#6B7280]">{academic}</p>}
        </div>

        <div className="my-6 border-t border-dashed border-[#E4EAE3]" />

        {/* Workshop + payment */}
        <p className="font-mono-brand text-[11px] tracking-wide text-[#1F7A4D]">
          <span className="text-[#C99A44]">{"//"}</span> workshop_and_payment
        </p>
        <dl className="mt-3 space-y-3 text-sm">
          <InfoRow label="Workshop" value={invoice.eventName ?? DEFAULT_EVENT} />
          <InfoRow label="Payment method" value="bKash" />
          <InfoRow label="Transaction ID" value={invoice.transactionId ?? "—"} mono />
        </dl>

        <p className="mt-6 text-xs leading-relaxed text-[#6B7280]">
          We&apos;ll confirm your seat by email once your payment is verified. Please keep
          your Transaction ID safe until then.
        </p>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row print:hidden">
          <Link
            href={formHref}
            className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F7A4D] py-3.5 text-sm font-medium text-white shadow-[0_10px_24px_-8px_rgba(31,122,77,0.55)] transition hover:bg-[#186640] active:scale-[0.99]"
          >
            <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />
            Back to registration form
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E4EAE3] bg-white px-5 py-3.5 text-sm font-medium text-[#374151] transition hover:bg-[#F4F7F3]"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------- Empty state (page opened directly) ----------------
function EmptyState({ formHref }: { formHref: string }) {
  return (
    <div className="animate-fade-up rounded-3xl bg-white px-6 py-14 text-center shadow-[0_1px_2px_rgba(16,24,40,0.06),0_20px_40px_-12px_rgba(14,43,28,0.18)]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F7F3] text-[#9CA3AF]">
        <FileQuestion className="h-7 w-7" />
      </div>
      <h1 className="font-display mt-4 text-xl font-semibold text-[#101913]">
        No invoice found
      </h1>
      <p className="mx-auto mt-1.5 max-w-xs text-sm text-[#6B7280]">
        Your invoice appears right after you complete the registration form.
      </p>
      <Link
        href={formHref}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F7A4D] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#186640]"
      >
        <ArrowLeft className="h-4 w-4" />
        Go to registration form
      </Link>
    </div>
  );
}

// ---------------- Small building blocks ----------------
function InfoRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-[#6B7280]">{label}</dt>
      <dd
        className={`wrap-break-word text-right font-medium text-[#101913] ${
          mono ? "font-mono-brand break-all text-[13px]" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}