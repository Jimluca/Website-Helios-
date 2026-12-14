// Gegevens voor Zoek per school en Zoek per sector, uit het Helios-platform (GET /api/opleidingen/...).
import { EDUCATIONS_API } from "@/lib/app-links";

export type School = { id: number; name: string; places: string[] };
export type SchoolDetail = {
  school: { id: number; name: string; website: string | null; places: string[] };
  levels: { level: string; programmes: { id: number; name: string; forms: string[] }[] }[];
};
export type Sector = { code: string; title: string };
export type SectorResult = {
  sectors: string[];
  total: number;
  levels: { level: string; programmes: { id: number; name: string; schools: number; schoolNames: string[] }[] }[];
  suggestions?: { codes: [string, string]; count: number }[];
};

export type Offer = {
  institution: number;
  school: string;
  cities: string[];
  forms: string[];
  duration: string | null;
  website: string | null;
  start: { value: string; text: string } | null;
};
export type Programme = {
  id: number;
  name: string;
  level: string;
  language: string | null;
  sectors: string[];
  description: string;
  admission: string;
  professions: { count: number; opportunities: number; items: { name: string; level: string; opportunity: boolean }[] };
  salaryRange: { low: number; high: number } | null;
  offersTotal: number;
  offers: Offer[];
};

export async function load<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${EDUCATIONS_API}${path}`, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as T;
}

/** Zoeken zonder op hoofdletters en accenten te letten ("eindhoven" vindt "Eindhoven", "economie" vindt "Économie"). */
export function plain(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Het adres van de pagina bijwerken zonder te herladen, zodat een zoekopdracht te delen is. */
export function setQuery(key: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(null, "", url);
}
