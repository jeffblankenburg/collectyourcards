import type { ReactNode } from "react";

export const inp = "h-11 w-full min-w-0 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-ink outline-none focus:border-brand";

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <label className={`flex min-w-0 flex-col gap-1 ${className ?? ""}`}><span className="text-xs text-muted">{label}</span>{children}</label>;
}

export function Check({ v, set, label }: { v: boolean; set: (b: boolean) => void; label: string }) {
  return <label className="flex items-center gap-2 text-sm text-ink"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} className="accent-[var(--color-brand)]" /> {label}</label>;
}

export const idOrNull = (s: string) => (s ? Number(s) : null);

// Optional whole number: "" is null, anything that isn't one throws a readable error.
export function wholeOrNull(s: string, label: string): number | null {
  const t = s.trim();
  if (!t) return null;
  if (!/^\d+$/.test(t)) throw new Error(`${label} must be a whole number.`);
  return Number(t);
}
