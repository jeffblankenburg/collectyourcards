"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SeriesForm, type SeriesOption } from "./series-form";

export function NewSeriesForm({ setId, siblings }: { setId: number; siblings: SeriesOption[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!open) return <button onClick={() => setOpen(true)} className="text-sm text-brand">+ New series</button>;
  return <SeriesForm setId={setId} siblings={siblings} onCancel={() => setOpen(false)} onDone={() => { setOpen(false); router.refresh(); }} />;
}
