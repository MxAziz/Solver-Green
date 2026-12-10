"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast, Toaster } from "sonner";
import { usePathname, useRouter } from "next/navigation";
import { Space_Grotesk, JetBrains_Mono, Inter } from "next/font/google";
import {
  UserRound,
  Mail,
  MessageCircle,
  Hash,
  GraduationCap,
  CalendarDays,
  Languages,
  MessageSquare,
  Target,
  Terminal,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";

// ---------- Fonts ----------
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
type VolunteerFormValues = {
  name: string;
  email: string;
  roll: string;
  department: string;
  session: string;
  phone: string;
  language: string;
  skills: string[];
  whyJoin: string;
  goal: string;
};

const DEPARTMENTS = [
  "CSE",
  "EEE",
  "ICE",
  "EECE",
  "CE",
  "Architecture",
  "URP",
  "Math",
  "Physics",
  "Pharmacy",
  "Chemistry",
  "Statistics",
  "BBA",
  "THM",
  "Economics",
  "Bangla",
  "SW",
  "English",
  "P-Ad",
  "History",
  "GE",
];

const API_URL = "https://solver-green-server-production.up.railway.app/api/v1/volunteer/";
const MAX_SKILLS = 20;
const MAX_TEXT = 2000;

// Small floating code glyphs scattered across the hero — a nod to the
// club's programming/skill-development focus. Purely decorative, gated
// behind prefers-reduced-motion via the .animate-float class below.
const FLOATING_GLYPHS = [
  { symbol: "</>", top: "12%", left: "8%", size: "text-lg", delay: "0s" },
  { symbol: "{ }", top: "68%", left: "5%", size: "text-xl", delay: "1.2s" },
  { symbol: "01", top: "20%", left: "88%", size: "text-sm", delay: "0.6s" },
  { symbol: ";", top: "78%", left: "90%", size: "text-2xl", delay: "1.8s" },
  { symbol: "( )", top: "45%", left: "94%", size: "text-base", delay: "2.4s" },
  { symbol: "#!", top: "85%", left: "20%", size: "text-sm", delay: "0.3s" },
];

// ---------- Error parsing ----------
// Backend (Zod) can respond with a few different shapes depending on the
// error handler: a raw ZodError issues array, { errorSources: [...] },
// { errors: [...] }, or a plain { message }. This tries all of them so the
// toast always shows the *real* validation message instead of a generic one.
function extractErrorMessage(result: unknown, fallback: string): string {
  if (!result || typeof result !== "object") return fallback;

  const responseBody = result as Record<string, unknown>;

  const issues =
    (Array.isArray(responseBody.errorSources) && responseBody.errorSources) ||
    (Array.isArray(responseBody.errors) && responseBody.errors) ||
    (Array.isArray(responseBody.issues) && responseBody.issues) ||
    (Array.isArray(result) ? (result as unknown[]) : null);

  if (issues && issues.length > 0) {
    const messages = issues
      .map((issue) => {
        const i = issue as { path?: (string | number)[]; message?: string };
        const field = i.path?.[i.path.length - 1];
        return field ? `${field}: ${i.message}` : i.message;
      })
      .filter(Boolean);
    if (messages.length > 0) return messages.join("\n");
  }

  if (typeof responseBody.message === "string") return responseBody.message;

  return fallback;
}

export default function VolunteerRegisterPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VolunteerFormValues>({
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      roll: "",
      department: "",
      session: "",
      phone: "",
      language: "",
      skills: [],
      whyJoin: "",
      goal: "",
    },
  });

  const onSubmit = async (data: VolunteerFormValues) => {
    setSubmitting(true);
    try {
      const payload = {
        name: data.name.trim(),
        email: data.email.trim(),
        roll: data.roll.trim(),
        department: data.department,
        session: data.session.trim(),
        phone: data.phone.trim(),
        language: data.language.trim(),
        whyJoin: data.whyJoin.trim(),
        goal: data.goal.trim(),
        skills: data.skills,
      };

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          extractErrorMessage(result, "Registration failed. Please try again."),
        );
      }

      // Hand the data over to the invoice page. A storage failure must not
      // turn a successful registration into an error, so it's swallowed.
      try {
        sessionStorage.setItem(
          "volunteerInvoice",
          JSON.stringify({
            ...payload,
            ...(result?.data ?? {}), // id, createdAt from the API
          }),
        );
      } catch {
        // ignore
      }

      toast.success("Registration successful!");
      // Keep the button disabled while navigating so it can't be submitted twice.
      router.push(`${pathname}/invoice`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      toast.error(message, { style: { whiteSpace: "pre-line" } });
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`${display.variable} ${mono.variable} ${body.variable} min-h-screen bg-[#F4F7F3] px-3 py-8 sm:px-6 sm:py-14 lg:py-20`}
      style={{
        fontFamily: "var(--font-body), ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <Toaster position="top-center" richColors closeButton />
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .animate-float { animation: sg-float 6s ease-in-out infinite; }
          .animate-blink { animation: sg-blink 1.1s step-start infinite; }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-float, .animate-blink { animation: none; }
        }
        .animate-fade-up { animation: sg-fade-up 0.7s ease-out both; }
        @keyframes sg-float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-14px) rotate(6deg); }
        }
        @keyframes sg-blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes sg-fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .font-display { font-family: var(--font-display), ui-sans-serif, system-ui, sans-serif; }
        .font-mono-brand { font-family: var(--font-mono), ui-monospace, SFMono-Regular, monospace; }
      `}</style>

      <div className="mx-auto w-full max-w-xl lg:max-w-6xl">
        {/* ---------------- Hero / terminal header ---------------- */}
        <div className="animate-fade-up relative overflow-hidden rounded-3xl bg-[#0E2B1C] px-6 py-10 text-center sm:px-10 sm:py-14">
          {/* floating code glyphs */}
          {FLOATING_GLYPHS.map((g, idx) => (
            <span
              key={idx}
              aria-hidden
              className={`font-mono-brand animate-float pointer-events-none absolute select-none text-[#C99A44]/25 ${g.size}`}
              style={{ top: g.top, left: g.left, animationDelay: g.delay }}
            >
              {g.symbol}
            </span>
          ))}

          {/* subtle dot-grid backdrop */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          <div className="relative">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg sm:h-20 sm:w-20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo/sg-logo.png"
                alt="Solver Green logo"
                className="h-11 w-11 object-contain sm:h-14 sm:w-14"
              />
            </div>

            <div className="font-mono-brand mt-5 flex items-center justify-center gap-2 text-[11px] tracking-[0.25em] text-[#C99A44] sm:text-xs">
              <Terminal className="h-3.5 w-3.5" />
              SOLVER GREEN — SKILL DEVELOPMENT CLUB
            </div>

            <h1 className="font-display mt-3 text-3xl font-semibold text-white sm:text-4xl lg:text-5xl">
              Volunteer Registration Closed
            </h1>

            <p className="font-mono-brand mt-3 text-sm text-white/70 sm:text-base">
              {/* &gt; join_the_team */}
              &gt; Thank you for your interest in joining Solver Green!
              <span className="animate-blink text-[#3FAE73]">_</span>
            </p>
          </div>
        </div>

        {/* ---------------- Form card ---------------- */}
        <div className="animate-fade-up relative z-10 -mt-6 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.06),0_20px_40px_-12px_rgba(14,43,28,0.18)] sm:-mt-8 sm:p-8 lg:p-12">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-6 lg:gap-x-8"
          >
            {/* ---- Section: About you ---- */}
            <SectionLabel text="about_you" />

            <div className="sm:col-span-2">
              <Field
                label="Full name (As per Academic Records) *"
                error={errors.name?.message}
              >
                <IconInput icon={UserRound} hasError={!!errors.name}>
                  <input
                    {...register("name", { required: "Name is required" })}
                    type="text"
                    placeholder="Enter your full name"
                    className={inputClass(!!errors.name)}
                  />
                </IconInput>
              </Field>
            </div>

            <Field label="Email *" error={errors.email?.message}>
              <IconInput icon={Mail} hasError={!!errors.email}>
                <input
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                  type="email"
                  placeholder="aziz@example.com"
                  className={inputClass(!!errors.email)}
                />
              </IconInput>
            </Field>

            <Field label="Whatsapp number *" error={errors.phone?.message}>
              <IconInput icon={MessageCircle} hasError={!!errors.phone}>
                <input
                  {...register("phone", {
                    required: "Whatsapp number is required",
                    pattern: {
                      value: /^01[3-9]\d{8}$/,
                      message:
                        "Enter a valid Bangladeshi number, e.g. 01312345678",
                    },
                  })}
                  type="tel"
                  placeholder="Enter a valid Bangladeshi Whatsapp number"
                  className={inputClass(!!errors.phone)}
                />
              </IconInput>
            </Field>

            {/* ---- Section: Academic details ---- */}
            <SectionLabel text="academic_details" />

            <Field label="Roll Number *" error={errors.roll?.message}>
              <IconInput icon={Hash} hasError={!!errors.roll}>
                <input
                  {...register("roll", {
                    required: "Roll Number is required",
                  })}
                  type="text"
                  placeholder="Enter your Roll Number"
                  className={`${inputClass(!!errors.roll)} font-mono-brand`}
                />
              </IconInput>
            </Field>

            <Field label="Department *" error={errors.department?.message}>
              <IconInput icon={GraduationCap} hasError={!!errors.department}>
                <select
                  {...register("department", {
                    required: "Select a department",
                  })}
                  defaultValue=""
                  className={inputClass(!!errors.department)}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </IconInput>
            </Field>

            <div className="sm:col-span-2 lg:col-span-1">
              <Field label="Session *" error={errors.session?.message}>
                <IconInput icon={CalendarDays} hasError={!!errors.session}>
                  <input
                    {...register("session", {
                      required: "Session is required",
                    })}
                    type="text"
                    placeholder="2022-23"
                    className={inputClass(!!errors.session)}
                  />
                </IconInput>
              </Field>
            </div>

            {/* ---- Section: Volunteer profile ---- */}
            <SectionLabel text="volunteer_profile" />

            <div className="sm:col-span-2">
              <Field label="Language *" error={errors.language?.message}>
                <IconInput icon={Languages} hasError={!!errors.language}>
                  <input
                    {...register("language", {
                      required: "Language is required",
                    })}
                    type="text"
                    placeholder="e.g. Bangla, English etc."
                    className={inputClass(!!errors.language)}
                  />
                </IconInput>
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Controller
                name="skills"
                control={control}
                rules={{
                  validate: (value) =>
                    value.length > 0 || "Add at least one skill",
                }}
                render={({ field, fieldState }) => (
                  <SkillsInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                  />
                )}
              />
            </div>

            {/* ---- Section: Your story ---- */}
            <SectionLabel text="your_story" />

            <div className="sm:col-span-2">
              <Field
                label="Why do you want to join Solver Green as a volunteer? *"
                error={errors.whyJoin?.message}
              >
                <IconInput
                  icon={MessageSquare}
                  hasError={!!errors.whyJoin}
                  align="top"
                >
                  <textarea
                    {...register("whyJoin", {
                      required: "Please tell us why you want to join",
                      maxLength: {
                        value: MAX_TEXT,
                        message: `Maximum ${MAX_TEXT} characters`,
                      },
                    })}
                    rows={4}
                    placeholder="Tell us what motivates you to volunteer..."
                    className={`${inputClass(!!errors.whyJoin)} resize-none`}
                  />
                </IconInput>
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field
                label="What is your goal? *"
                error={errors.goal?.message}
              >
                <IconInput icon={Target} hasError={!!errors.goal} align="top">
                  <textarea
                    {...register("goal", {
                      required: "Please tell us your goal",
                      maxLength: {
                        value: MAX_TEXT,
                        message: `Maximum ${MAX_TEXT} characters`,
                      },
                    })}
                    rows={4}
                    placeholder="What do you want to achieve with Solver Green?"
                    className={`${inputClass(!!errors.goal)} resize-none`}
                  />
                </IconInput>
              </Field>
            </div>

            {/* ---- Submit ---- */}
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F7A4D] py-4 text-[15px] font-medium text-white shadow-[0_10px_24px_-8px_rgba(31,122,77,0.55)] transition hover:bg-[#186640] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : (
                  <>
                    Complete Registration
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
              <p className="mt-3 text-center text-xs text-[#e34916]">
                বিঃদ্রঃ সার্ভার জটিলতার কারণে রেজিস্ট্রেশন প্রক্রিয়া কিছুটা
                ধীরগতির হতে পারে। অনুগ্রহ করে একটু অপেক্ষা করুন।
              </p>
              <p className="mt-3 text-center text-xs text-[#6B7280]">
                Developed by{" "}
                <a
                  href="https://www.facebook.com/mxaziz10"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1F7A4D] hover:underline"
                >
                  Muhammad Aziz
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ---------- Skills tag input ----------
// Free-form: the user types any skill and presses Enter or comma (or taps
// "Add") to turn it into a chip. Backspace on an empty box removes the last
// chip. Duplicates (case-insensitive) are ignored.
function SkillsInput({
  value,
  onChange,
  onBlur,
  error,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  onBlur: () => void;
  error?: string;
}) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const limitReached = value.length >= MAX_SKILLS;

  const addSkills = (items: string[]) => {
    const next = [...value];
    for (const item of items) {
      const skill = item.trim();
      if (!skill || next.length >= MAX_SKILLS) continue;
      if (next.some((s) => s.toLowerCase() === skill.toLowerCase())) continue;
      next.push(skill);
    }
    if (next.length !== value.length) onChange(next);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    if (text.includes(",")) {
      // Typing "," or pasting "a, b, c" turns finished parts into chips.
      const parts = text.split(",");
      addSkills(parts.slice(0, -1));
      setDraft(parts[parts.length - 1].trimStart());
    } else {
      setDraft(text);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // never submit the form from this box
      addSkills([draft]);
      setDraft("");
    } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const handleBlur = () => {
    if (draft.trim()) {
      addSkills([draft]);
      setDraft("");
    }
    onBlur();
  };

  const removeSkill = (skill: string) => {
    onChange(value.filter((s) => s !== skill));
    inputRef.current?.focus();
  };

  return (
    // Not a <label>: a label would "click" the first chip's remove button.
    <div>
      <label
        htmlFor="skills-input"
        className="mb-1.5 block text-sm font-medium text-[#374151]"
      >
        Skills * (add as many as you have)
      </label>

      <div
        onClick={() => inputRef.current?.focus()}
        className={`flex min-h-11.5 cursor-text flex-wrap items-center gap-1.5 rounded-xl border bg-[#F9FAFB] px-2.5 py-2 transition focus-within:border-[#1F7A4D] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1F7A4D]/15 ${
          error ? "border-red-400" : "border-[#E5E7EB]"
        }`}
      >
        {value.map((skill) => (
          <span
            key={skill}
            className="flex items-center gap-1 rounded-full bg-[#1F7A4D]/10 py-1 pl-2.5 pr-1.5 text-xs font-medium text-[#1F7A4D]"
          >
            {skill}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeSkill(skill);
              }}
              aria-label={`Remove ${skill}`}
              className="rounded-full p-0.5 transition hover:bg-[#1F7A4D]/15"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}

        <input
          id="skills-input"
          ref={inputRef}
          type="text"
          value={draft}
          maxLength={40}
          disabled={limitReached}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={
            limitReached
              ? `Maximum ${MAX_SKILLS} skills`
              : value.length === 0
                ? "e.g. Web Development, Graphic Design, Video Editing, Canva Design, Public Speaking, etc."
                : "Add another skill..."
          }
          className="min-w-32 flex-1 bg-transparent px-1 py-1 text-sm text-[#151A23] outline-none placeholder:text-[#9CA3AF] disabled:cursor-not-allowed"
        />

        {draft.trim() && (
          <button
            type="button"
            onClick={() => {
              addSkills([draft]);
              setDraft("");
              inputRef.current?.focus();
            }}
            className="rounded-lg bg-[#1F7A4D] px-2.5 py-1 text-xs font-medium text-white transition hover:bg-[#186640]"
          >
            Add
          </button>
        )}
      </div>

      <p className="mt-1 text-xs text-[#6B7280]">
        Type a skill and press Enter or comma to add it.
      </p>
      {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
    </div>
  );
}

// ---------- Small building blocks ----------
function SectionLabel({ text }: { text: string }) {
  return (
    <div className="sm:col-span-2">
      <div className="font-mono-brand flex items-center gap-2 text-[11px] tracking-wide text-[#1F7A4D]">
        <span className="text-[#C99A44]">{"//"}</span>
        {text}
        <span className="h-px flex-1 bg-[#E4EAE3]" />
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[#374151]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
    </label>
  );
}

function IconInput({
  icon: Icon,
  hasError,
  align = "center",
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  hasError: boolean;
  align?: "center" | "top";
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <span
        className={`pointer-events-none absolute left-3 ${
          align === "top" ? "top-3" : "top-1/2 -translate-y-1/2"
        } text-[#9CA3AF] ${hasError ? "text-red-400" : ""}`}
      >
        <Icon className="h-4 w-4" />
      </span>
      {children}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded-xl border bg-[#F9FAFB] py-2.5 pl-10 pr-3.5 text-sm text-[#151A23] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#1F7A4D] focus:bg-white focus:ring-2 focus:ring-[#1F7A4D]/15 ${
    hasError ? "border-red-400" : "border-[#E5E7EB]"
  }`;
}