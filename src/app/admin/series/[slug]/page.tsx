import Link from "next/link";
import { notFound } from "next/navigation";
import { getSeriesBySlug, listSeriesForSet } from "@/lib/catalog/queries";
import { EditSeriesButton } from "@/components/admin/series-form";
import { SeriesCardManager } from "@/components/admin/series-card-manager";

export const instant = false;

export default async function AdminSeriesDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const series = await getSeriesBySlug(slug);
  if (!series) notFound();
  const set = Array.isArray(series.set) ? series.set[0] : series.set;
  const siblings = series.set_id != null ? await listSeriesForSet(series.set_id) : [];

  return (
    <main>
      {set ? <Link href={`/admin/sets/${set.slug}`} className="text-xs text-muted hover:text-ink">‹ {set.name}</Link> : null}
      <h1 className="mt-2 font-display text-2xl text-ink">{series.name}</h1>
      <p className="mt-1 text-sm text-muted">Published checklist: {series.card_count ?? 0} cards</p>
      <div className="mt-2"><EditSeriesButton key={series.series_id} setId={series.set_id} series={series} siblings={siblings.map((s) => ({ series_id: s.series_id, name: s.name }))} /></div>
      <div className="mt-5">
        <SeriesCardManager seriesId={series.series_id} />
      </div>
    </main>
  );
}
