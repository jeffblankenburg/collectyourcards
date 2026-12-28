"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColorSelect } from "./catalog-selects";
import { Check, Field, idOrNull, inp, wholeOrNull } from "./form-bits";
import { createSeries, seriesSlug, updateSeries } from "@/lib/admin/mutations";

export interface EditableSeries {
  series_id: number; name: string | null; slug: string; card_count: number | null; is_base: boolean | null;
  parallel_of_series_id: number | null; color_id: number | null; production_code: string | null;
  print_run: number | null; min_print_run: number | null; max_print_run: number | null; print_run_display: string | null;
}
export interface SeriesOption { series_id: number; name: string | null }

type PrintRun = Pick<EditableSeries, "print_run" | "min_print_run" | "max_print_run" | "print_run_display">;

// "99" or "/99" is one run, "10-99" a range, anything else ("Limited") is label only.
// Single runs are stored as "/99", matching the existing catalog.
export function parsePrintRun(text: string): PrintRun {
  const t = text.trim();
  if (!t) return { print_run: null, min_print_run: null, max_print_run: null, print_run_display: null };
  const one = /^\/?\s*(\d+)$/.exec(t);
  if (one) { const n = Number(one[1]); return { print_run: n, min_print_run: n, max_print_run: n, print_run_display: `/${n}` }; }
  const range = /^\/?\s*(\d+)\s*[-–]\s*\/?(\d+)$/.exec(t);
  if (range) {
    const [a, b] = [Number(range[1]), Number(range[2])];
    return { print_run: null, min_print_run: Math.min(a, b), max_print_run: Math.max(a, b), print_run_display: t };
  }
  return { print_run: null, min_print_run: null, max_print_run: null, print_run_display: t };
}

// Create a series in a set, or edit one when `series` is given. `siblings` are the
// set's series, offered as the parallel's parent.
export function SeriesForm({ setId, series, siblings, onDone, onCancel }: {
  setId: number; series?: EditableSeries; siblings: SeriesOption[]; onDone: (slug: string) => void; onCancel: () => void;
}) {
  const runText = series?.print_run_display ?? (series?.print_run != null ? `/${series.print_run}` : "");
  const [name, setName] = useState(series?.name ?? "");
  const [isBase, setIsBase] = useState(!!series?.is_base);
  const [parent, setParent] = useState(series?.parallel_of_series_id != null ? String(series.parallel_of_series_id) : "");
  const [color, setColor] = useState(series?.color_id != null ? String(series.color_id) : "");
  const [count, setCount] = useState(series?.card_count != null ? String(series.card_count) : "");
  const [run, setRun] = useState(runText);
  const [code, setCode] = useState(series?.production_code ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setBusy(true); setErr(null);
    try {
      // An untouched print run keeps its stored numbers rather than being re-parsed.
      const printRun: PrintRun = series && run === runText
        ? { print_run: series.print_run, min_print_run: series.min_print_run, max_print_run: series.max_print_run, print_run_display: series.print_run_display }
        : parsePrintRun(run);
      const values = {
        name: name.trim(), is_base: isBase, parallel_of_series_id: idOrNull(parent), color_id: idOrNull(color),
        card_count: wholeOrNull(count, "Published card count") ?? 0, production_code: code.trim() || null, ...printRun,
      };
      const id = series ? await updateSeries(series.series_id, values) : await createSeries({ set_id: setId, ...values });
      onDone(await seriesSlug(id));
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-xl rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Series name" className="col-span-2"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Base, Chrome Refractor" className={inp} /></Field>
        <Field label="Parallel of" className="col-span-2">
          <select value={parent} onChange={(e) => setParent(e.target.value)} className={inp}>
            <option value="">Not a parallel</option>
            {siblings.filter((s) => s.series_id !== series?.series_id).map((s) => <option key={s.series_id} value={s.series_id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Color"><ColorSelect value={color} onChange={setColor} className={inp} /></Field>
        <Field label="Print run"><input value={run} onChange={(e) => setRun(e.target.value)} placeholder="e.g. 99, 10-50" className={inp} /></Field>
        <Field label="Published card count"><input value={count} onChange={(e) => setCount(e.target.value)} inputMode="numeric" placeholder="0" className={inp} /></Field>
        <Field label="Production code"><input value={code} onChange={(e) => setCode(e.target.value)} maxLength={50} placeholder="e.g. CMP056688" className={inp} /></Field>
      </div>
      <div className="mt-3"><Check v={isBase} set={setIsBase} label="Base series" /></div>
      {err ? <p className="mt-3 text-sm text-gold">{err}</p> : null}
      <div className="mt-4 flex gap-2">
        <button onClick={save} disabled={busy || !name.trim()} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : series ? "Save" : "Create series"}</button>
        <button onClick={onCancel} className="rounded-xl border border-white/10 px-3 py-2 text-sm text-muted">Cancel</button>
      </div>
    </div>
  );
}

export function EditSeriesButton({ setId, series, siblings }: { setId: number; series: EditableSeries; siblings: SeriesOption[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!open) return <button onClick={() => setOpen(true)} className="text-sm text-brand">Edit series</button>;
  return (
    <SeriesForm setId={setId} series={series} siblings={siblings} onCancel={() => setOpen(false)}
      onDone={(slug) => { setOpen(false); if (slug !== series.slug) router.replace(`/admin/series/${slug}`); else router.refresh(); }} />
  );
}
