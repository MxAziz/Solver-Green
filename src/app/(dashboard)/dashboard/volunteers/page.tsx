"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  X,
  Phone,
  Mail,
  GraduationCap,
  CalendarDays,
  Copy,
  Check,
  AlertTriangle,
  SearchX,
  RefreshCw,
  Languages,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Users,
} from "lucide-react";

// ---------- Types ----------
type Volunteer = {
  id: number;
  name: string;
  email: string;
  roll: string;
  department: string;
  session: string;
  phone: string;
  language: string;
  whyJoin: string;
  goal: string;
  skills: string[];
  createdAt: string;
  updatedAt: string;
};

type ApiResponse = {
  success: boolean;
  message: string;
  meta: { total: number; page: number; limit: number };
  data: Volunteer[];
};

const API_URL =
  process.env.NEXT_PUBLIC_SERVER_BASE_URL ??
  process.env.SERVER_BASE_URL ??
  "https://solver-green-server-production.up.railway.app/api/v1/volunteer";

// ---------- Department colors ----------
// The 14 departments in the data are grouped into 5 color families so a
// card's accent tells you at a glance what kind of department it is.
// (A visual grouping only — edit freely.)
const DEPARTMENT_GROUPS: { color: string; departments: string[] }[] = [
  {
    color: "#1F7A4D", // brand forest green — engineering & tech
    departments: ["CSE", "EEE", "ICE", "EECE", "CE", "Architecture", "URP"],
  },
  {
    color: "#2F6F8F", // steel blue — sciences
    departments: ["Math", "Physics", "Chemistry", "Statistics", "Pharmacy", "GE"],
  },
  {
    color: "#B07F2A", // brass — business
    departments: ["BBA", "THM", "Economics"],
  },
  {
    color: "#8A4F7D", // plum — humanities
    departments: ["Bangla", "English", "History"],
  },
  {
    color: "#5B6B7A", // slate — social studies
    departments: ["P-Ad", "SW"],
  },
];

const FALLBACK_COLOR = "#5B6B7A";

const departmentColor = (department: string): string =>
  DEPARTMENT_GROUPS.find((g) => g.departments.includes(department))?.color ?? FALLBACK_COLOR;

// ---------- Data cleanup helpers ----------
// Registrations are free text, so the same thing arrives in many shapes.

// "25-26", "2025/26", "2025-2026", "2025-26" -> "2025-26"
const normalizeSession = (session: string): string => {
  const m = session.match(/(\d{2,4})\s*[-/–]\s*(\d{2,4})/);
  if (!m) return session.trim();
  const start = m[1].length === 2 ? `20${m[1]}` : m[1];
  return `${start}-${m[2].slice(-2)}`;
};

// "MD ROKNUZZAMAN SOHAN" -> "Md Roknuzzaman Sohan" (only when ALL CAPS)
const formatName = (name: string): string => {
  const trimmed = name.trim();
  const isAllCaps = trimmed === trimmed.toUpperCase() && trimmed !== trimmed.toLowerCase();
  if (!isAllCaps) return trimmed;
  return trimmed
    .toLowerCase()
    .replace(/(^|[\s.])([a-z])/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
};

// "Bangla,English" / "Bangla and English" -> ["Bangla", "English"]
const splitLanguages = (language: string): string[] =>
  language
    .split(/,|\band\b|\//i)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.charAt(0).toUpperCase() + l.slice(1));

// Some people typed "No", "None", "Nothing"... in the skills box.
const NO_SKILL = /^(no|none|nothing|nil|n\/a|na|no skills?)\.?$/i;
const meaningfulSkills = (skills: string[]): string[] =>
  skills.map((s) => s.trim()).filter((s) => s && !NO_SKILL.test(s));

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => Array.from(w)[0]?.toUpperCase() ?? "")
    .join("");

const SKILLS_PREVIEW = 4;
const LONG_TEXT = 120;

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(API_URL, { signal: controller.signal });
        const result: ApiResponse | null = await res.json().catch(() => null);

        if (!res.ok || !result?.success) {
          throw new Error(result?.message || "Failed to load volunteers.");
        }

        setVolunteers(result.data ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Something went wrong while loading volunteers.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  // [department, count], biggest first
  const departmentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of volunteers) {
      counts.set(v.department, (counts.get(v.department) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [volunteers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return volunteers.filter((v) => {
      const matchesSearch =
        q === "" || v.name.toLowerCase().includes(q) || v.roll.toLowerCase().includes(q);
      const matchesDepartment = department === "all" || v.department === department;
      return matchesSearch && matchesDepartment;
    });
  }, [volunteers, search, department]);

  const topDepartment = departmentCounts[0];
  const isFiltering = search.trim() !== "" || department !== "all";

  return (
    <div className="w-full bg-[#F4F7F3] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      {/* ---------------- Header ---------------- */}
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#1F7A4D]">
            <HeartHandshake className="h-4 w-4" />
            <span className="font-mono-brand text-[11px] tracking-[0.2em]">
              VOLUNTEER RECRUITMENT
            </span>
          </div>
          <h1 className="font-display mt-1.5 text-2xl font-semibold text-[#101913] sm:text-3xl">
            Volunteers
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Everyone who applied to volunteer with Solver Green — Skill Development Club.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <StatChip label="Total" value={String(volunteers.length)} />
          <StatChip label="Departments" value={String(departmentCounts.length)} />
          {topDepartment && (
            <StatChip
              label="Top department"
              value={`${topDepartment[0]} · ${topDepartment[1]}`}
              color={departmentColor(topDepartment[0])}
            />
          )}
        </div>
      </div>

      {/* ---------------- Search + filters ---------------- */}
      <div className="mb-6 space-y-3 rounded-2xl border border-[#E4EAE3] bg-white p-3 shadow-sm sm:p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or roll number..."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] py-2.5 pl-10 pr-10 text-sm text-[#151A23] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#1F7A4D] focus:bg-white focus:ring-2 focus:ring-[#1F7A4D]/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9CA3AF] transition hover:bg-[#F4F7F3] hover:text-[#374151]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Department filter — dropdown on phones, chips from sm up */}
        {volunteers.length > 0 && (
          <>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              aria-label="Filter by department"
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#151A23] outline-none transition focus:border-[#1F7A4D] focus:bg-white focus:ring-2 focus:ring-[#1F7A4D]/15 sm:hidden"
            >
              <option value="all">All departments ({volunteers.length})</option>
              {departmentCounts.map(([dept, count]) => (
                <option key={dept} value={dept}>
                  {dept} ({count})
                </option>
              ))}
            </select>

            <div className="hidden flex-wrap gap-1.5 sm:flex">
              <FilterChip
                label="All"
                count={volunteers.length}
                active={department === "all"}
                color="#1F7A4D"
                onClick={() => setDepartment("all")}
              />
              {departmentCounts.map(([dept, count]) => (
                <FilterChip
                  key={dept}
                  label={dept}
                  count={count}
                  active={department === dept}
                  color={departmentColor(dept)}
                  dot
                  onClick={() => setDepartment(dept)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ---------------- Content ---------------- */}
      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <ErrorState message={error} onRetry={handleRetry} />
      ) : filtered.length === 0 ? (
        <EmptyState hasQuery={isFiltering} />
      ) : (
        <>
          <p className="mb-4 text-xs text-[#6B7280]">
            Showing <span className="font-medium text-[#101913]">{filtered.length}</span> of{" "}
            {volunteers.length} volunteers
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {filtered.map((volunteer) => (
              <VolunteerCard key={volunteer.id} volunteer={volunteer} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---------------- Volunteer card ----------------
function VolunteerCard({ volunteer: v }: { volunteer: Volunteer }) {
  const [expanded, setExpanded] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const color = departmentColor(v.department);
  const name = formatName(v.name);
  const languages = splitLanguages(v.language);
  const skills = meaningfulSkills(v.skills);
  const visibleSkills = skillsOpen ? skills : skills.slice(0, SKILLS_PREVIEW);
  const hiddenSkills = skills.length - SKILLS_PREVIEW;
  const hasLongText = v.whyJoin.length > LONG_TEXT || v.goal.length > LONG_TEXT;

  const appliedOn = new Date(v.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(v.phone);
      setCopied(true);
      toast.success("Number copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error(`Couldn't copy — number is ${v.phone}`);
    }
  };

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E4EAE3] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:shadow-[0_12px_28px_-10px_rgba(14,43,28,0.18)]">
      {/* department-colored top accent */}
      <div className="h-1 w-full" style={{ backgroundColor: color }} />

      <div className="flex flex-1 flex-col p-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
            style={{
              backgroundColor: `${color}1A`,
              color,
              border: `1px solid ${color}33`,
            }}
          >
            {initialsOf(name)}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-semibold text-[#101913]" title={name}>
              {name}
            </h3>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              <span className="font-mono-brand">Roll {v.roll}</span> ·{" "}
              {normalizeSession(v.session)}
            </p>
            <span
              className="mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
              style={{ backgroundColor: `${color}14`, color }}
            >
              <GraduationCap className="h-3 w-3" />
              {v.department}
            </span>
          </div>
        </div>

        {/* Contact */}
        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <a
              href={`tel:${v.phone}`}
              className="flex min-w-0 items-center gap-2 text-[#374151] transition hover:text-[#1F7A4D]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
              <span className="truncate">{v.phone}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyPhone}
              aria-label="Copy phone number"
              className="shrink-0 rounded-md p-1 text-[#9CA3AF] transition hover:bg-[#F4F7F3] hover:text-[#1F7A4D]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          <a
            href={`mailto:${v.email}`}
            className="flex items-center gap-2 text-[#374151] transition hover:text-[#1F7A4D]"
          >
            <Mail className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
            <span className="truncate">{v.email}</span>
          </a>

          {languages.length > 0 && (
            <div className="flex items-start gap-2">
              <Languages className="mt-1 h-4 w-4 shrink-0 text-[#9CA3AF]" />
              <div className="flex flex-wrap gap-1.5">
                {languages.map((l) => (
                  <span
                    key={l}
                    className="rounded-md border border-[#E4EAE3] px-2 py-0.5 text-[11px] font-medium text-[#374151]"
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="my-4 h-px bg-[#E4EAE3]" />

        {/* Skills */}
        <div>
          <p className="font-mono-brand text-[10px] uppercase tracking-[0.15em] text-[#9CA3AF]">
            Skills
          </p>
          {skills.length === 0 ? (
            <p className="mt-2 text-xs italic text-[#9CA3AF]">No specific skills listed</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {visibleSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#F4F7F3] px-2.5 py-1 text-[11px] font-medium text-[#374151]"
                >
                  {skill}
                </span>
              ))}
              {hiddenSkills > 0 && (
                <button
                  type="button"
                  onClick={() => setSkillsOpen((o) => !o)}
                  className="rounded-full px-2.5 py-1 text-[11px] font-medium transition hover:bg-[#F4F7F3]"
                  style={{ color }}
                >
                  {skillsOpen ? "Show less" : `+${hiddenSkills} more`}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Why join + goal */}
        <div className="mt-4 space-y-3 rounded-xl bg-[#F9FAFB] p-3.5">
          <TextBlock label="Why join" text={v.whyJoin} expanded={expanded} />
          <TextBlock label="Goal" text={v.goal} expanded={expanded} />
          {hasLongText && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="flex items-center gap-1 text-[11px] font-medium"
              style={{ color }}
            >
              {expanded ? (
                <>
                  Show less <ChevronUp className="h-3 w-3" />
                </>
              ) : (
                <>
                  Read more <ChevronDown className="h-3 w-3" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between pt-4 text-[11px] text-[#9CA3AF]">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            Applied {appliedOn}
          </span>
          <span className="font-mono-brand">#{v.id}</span>
        </div>
      </div>
    </article>
  );
}

// ---------------- Small building blocks ----------------
function TextBlock({
  label,
  text,
  expanded,
}: {
  label: string;
  text: string;
  expanded: boolean;
}) {
  return (
    <div>
      <p className="font-mono-brand text-[10px] uppercase tracking-[0.15em] text-[#9CA3AF]">
        {label}
      </p>
      <p
        className={`mt-1 whitespace-pre-line wrap-break-word text-xs leading-relaxed text-[#4B5563] ${
          expanded ? "" : "line-clamp-2"
        }`}
      >
        {text}
      </p>
    </div>
  );
}

function StatChip({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div
      className="flex items-center gap-2 rounded-xl px-3.5 py-2"
      style={
        color
          ? { backgroundColor: `${color}1A`, color }
          : { backgroundColor: "rgba(14,43,28,0.05)", color: "#101913" }
      }
    >
      <span className="text-lg font-semibold leading-none">{value}</span>
      <span className="text-xs font-medium opacity-80">{label}</span>
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  color,
  dot,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  color: string;
  dot?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
      style={
        active
          ? { backgroundColor: color, borderColor: color, color: "#fff" }
          : { backgroundColor: "#fff", borderColor: "#E4EAE3", color: "#374151" }
      }
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: active ? "#fff" : color }}
        />
      )}
      {label}
      <span className={active ? "text-white/80" : "text-[#9CA3AF]"}>{count}</span>
    </button>
  );
}

function SkeletonGrid() {
  return (
    <div>
      <p className="mb-4 text-xs text-[#6B7280]">
        Loading volunteers… the server may take a few seconds to wake up.
      </p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse overflow-hidden rounded-2xl border border-[#E4EAE3] bg-white"
          >
            <div className="h-1 w-full bg-[#E4EAE3]" />
            <div className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-[#E4EAE3]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/3 rounded bg-[#E4EAE3]" />
                  <div className="h-2.5 w-1/2 rounded bg-[#E4EAE3]" />
                </div>
              </div>
              <div className="mt-5 h-2.5 w-full rounded bg-[#E4EAE3]" />
              <div className="mt-2 h-2.5 w-5/6 rounded bg-[#E4EAE3]" />
              <div className="mt-5 h-20 w-full rounded-xl bg-[#F4F7F3]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E4EAE3] bg-white px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-medium text-[#101913]">Couldn&apos;t load volunteers</p>
      <p className="mt-1 max-w-sm text-xs text-[#6B7280]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 flex items-center gap-2 rounded-xl bg-[#1F7A4D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#186640]"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}

function EmptyState({ hasQuery }: { hasQuery: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E4EAE3] bg-white px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F7F3] text-[#9CA3AF]">
        {hasQuery ? <SearchX className="h-6 w-6" /> : <Users className="h-6 w-6" />}
      </div>
      <p className="mt-4 text-sm font-medium text-[#101913]">
        {hasQuery ? "No volunteers match your search" : "No volunteer applications yet"}
      </p>
      <p className="mt-1 max-w-sm text-xs text-[#6B7280]">
        {hasQuery
          ? "Try a different name or roll number, or choose another department."
          : "New applications will show up here as soon as people register."}
      </p>
    </div>
  );
}