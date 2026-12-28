"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LeagueSelect, PublisherSelect } from "./catalog-selects";
import { Check, Field, idOrNull, inp, wholeOrNull } from "./form-bits";
import { createSet, setSlug, updateSet } from "@/lib/admin/mutations";

export interface EditableSet {
  set_id: number; name: string | null; year: number | null; slug: string;
  organization_id: number | null; manufacturer_id: number | null; is_complete: boolean | null;
}

// Create a set, or edit one when `set` is given.
export function SetForm({ set, onDone, onCancel }: { set?: EditableSet; onDone: (slug: string) => void; onCancel: () => void }) {
  const [name, setName] = useState(set?.name ?? "");
  const [year, setYear] = useState(set?.year != null ? String(set.year) : "");
  const [org, setOrg] = useState(set?.organization_id != null ? String(set.organization_id) : "");
  const [mfr, setMfr] = useState(set?.manufacturer_id != null ? String(set.manufacturer_id) : "");
  const [complete, setComplete] = useState(!!set?.is_complete);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setBusy(true); setErr(null);
    try {
      const values = {
        name: name.trim(), year: wholeOrNull(year, "Year"),
        organization_id: idOrNull(org), manufacturer_id: idOrNull(mfr), is_complete: complete,
      };
      const id = set ? await updateSet(set.set_id, values) : await createSet(values);
      onDone(await setSlug(id));
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-xl rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Set name" className="col-span-2"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 2026 Topps" className={inp} /></Field>
        <Field label="Year"><input value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" className={inp} /></Field>
        <Field label="Publisher"><PublisherSelect value={mfr} onChange={setMfr} className={inp} /></Field>
        <Field label="Sport / league" className="col-span-2"><LeagueSelect value={org} onChange={setOrg} className={inp} /></Field>
      </div>
      <div className="mt-3"><Check v={complete} set={setComplete} label="Set is complete" /></div>
      {err ? <p className="mt-3 text-sm text-gold">{err}</p> : null}
      <div className="mt-4 flex gap-2">
        <button onClick={save} disabled={busy || !name.trim()} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : set ? "Save" : "Create set"}</button>
        <button onClick={onCancel} className="rounded-xl border border-white/10 px-3 py-2 text-sm text-muted">Cancel</button>
      </div>
    </div>
  );
}

export function EditSetButton({ set }: { set: EditableSet }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!open) return <button onClick={() => setOpen(true)} className="text-sm text-brand">Edit set</button>;
  return (
    <SetForm set={set} onCancel={() => setOpen(false)}
      onDone={(slug) => { setOpen(false); if (slug !== set.slug) router.replace(`/admin/sets/${slug}`); else router.refresh(); }} />
  );
}
