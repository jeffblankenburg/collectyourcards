"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EntitySearch } from "@/components/admin/entity-search";
import { SetForm } from "@/components/admin/set-form";

export function SetsAdmin() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  return (
    <main>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Sets &amp; series</h1>
        <button onClick={() => setCreating((c) => !c)} className="text-sm text-brand">{creating ? "Cancel" : "+ New set"}</button>
      </div>

      {creating ? (
        <div className="mt-3"><SetForm onCancel={() => setCreating(false)} onDone={(slug) => router.push(`/admin/sets/${slug}`)} /></div>
      ) : null}

      <p className="mt-4 text-sm text-muted">Search a set to manage its series and cards.</p>
      <div className="mt-2 max-w-md">
        <EntitySearch kind="sets" placeholder="Search a set…" onPick={(s) => router.push(`/admin/sets/${s.slug}`)} />
      </div>
    </main>
  );
}
