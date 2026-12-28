"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Small catalog reference tables behind the admin selects. All public-read.

export interface Organization { organization_id: number; name: string | null; abbreviation: string | null; sport: string | null }
export interface Manufacturer { manufacturer_id: number; name: string | null }
export interface Color { color_id: number; name: string | null; hex_value: string | null }

async function read<T>(table: string, columns: string, order: string): Promise<T[]> {
  const { data, error } = await createClient().from(table).select(columns).order(order);
  if (error) throw error;
  return (data ?? []) as T[];
}

const loadOrganizations = () => read<Organization>("organization", "organization_id, name, abbreviation, sport", "organization_id");
const loadManufacturers = () => read<Manufacturer>("manufacturer", "manufacturer_id, name", "name");
const loadColors = () => read<Color>("color", "color_id, name, hex_value", "name");

function useLookup<T>(load: () => Promise<T[]>): T[] {
  const [rows, setRows] = useState<T[]>([]);
  useEffect(() => {
    let live = true;
    load().then((r) => { if (live) setRows(r); }).catch(() => { /* select stays empty; the saved value is kept */ });
    return () => { live = false; };
  }, [load]);
  return rows;
}

export const useOrganizations = () => useLookup(loadOrganizations);
export const useManufacturers = () => useLookup(loadManufacturers);
export const useColors = () => useLookup(loadColors);
