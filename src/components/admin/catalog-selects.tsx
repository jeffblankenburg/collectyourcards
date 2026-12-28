"use client";

import { useColors, useManufacturers, useOrganizations, type Organization } from "@/lib/admin/lookups";

// Selects shared by the admin set / series / card / team forms. Values are ids as
// strings ("" = none) so they drop straight into form state.

interface SelectProps { value: string; onChange: (v: string) => void; className?: string }

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// A set's sport comes from its league, so leagues are grouped under their sport.
export function LeagueSelect({ value, onChange, className }: SelectProps) {
  const orgs = useOrganizations();
  const bySport = new Map<string, Organization[]>();
  for (const o of orgs) {
    const k = o.sport ? cap(o.sport) : "Other";
    bySport.set(k, [...(bySport.get(k) ?? []), o]);
  }
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="">Not set</option>
      {[...bySport].map(([sport, list]) => (
        <optgroup key={sport} label={sport}>
          {list.map((o) => <option key={o.organization_id} value={o.organization_id}>{o.name}{o.abbreviation && o.abbreviation !== "NONE" ? ` (${o.abbreviation})` : ""}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

export function PublisherSelect({ value, onChange, className }: SelectProps) {
  const rows = useManufacturers();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
      <option value="">Not set</option>
      {rows.map((m) => <option key={m.manufacturer_id} value={m.manufacturer_id}>{m.name}</option>)}
    </select>
  );
}

export function ColorSelect({ value, onChange, className }: SelectProps) {
  const rows = useColors();
  const hex = rows.find((c) => String(c.color_id) === value)?.hex_value;
  return (
    <span className="flex items-center gap-2">
      <select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
        <option value="">No color</option>
        {rows.map((c) => <option key={c.color_id} value={c.color_id}>{c.name}</option>)}
      </select>
      {hex ? <span className="size-6 shrink-0 rounded-full ring-1 ring-inset ring-white/20" style={{ backgroundColor: hex }} /> : null}
    </span>
  );
}
