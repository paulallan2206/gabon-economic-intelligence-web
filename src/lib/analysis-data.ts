// Browser-safe complementary analyses: computed from imported observations or read from the original CSV exports.
import wbGdpCsv from "@/data/source/wb_gdp_real_growth.csv?raw";
import popValidationCsv from "@/data/source/population_growth_validation.csv?raw";
import { correlationSample, observations, oilIds, type IndicatorId } from "./economic-data";

function parseCsv(text: string) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const keys = (header ?? "").split(",");
  return lines.map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(keys.map((key, i) => [key, cells[i] ?? ""])) as Record<string, string>;
  });
}
const num = (value: string | undefined) =>
  value === undefined || value.trim() === "" || !Number.isFinite(Number(value)) ? null : Number(value);

/** Average ranks (ties share the mean rank), then Pearson on ranks. */
function ranks(values: number[]) {
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const out = new Array<number>(values.length);
  for (let k = 0; k < order.length; ) {
    let j = k;
    while (j + 1 < order.length && order[j + 1]!.v === order[k]!.v) j++;
    for (let m = k; m <= j; m++) out[order[m]!.i] = (k + j) / 2 + 1;
    k = j + 1;
  }
  return out;
}
export function spearman(sample: { values: (number | null)[] }[], a: number, b: number) {
  const pairs = sample.flatMap((row) => {
    const x = row.values[a], y = row.values[b];
    return x != null && y != null ? [{ x, y }] : [];
  });
  if (pairs.length < 3) return null;
  const rx = ranks(pairs.map((p) => p.x));
  const ry = ranks(pairs.map((p) => p.y));
  const mean = (pairs.length + 1) / 2;
  let num_ = 0, dx = 0, dy = 0;
  for (let i = 0; i < pairs.length; i++) {
    num_ += (rx[i]! - mean) * (ry[i]! - mean);
    dx += (rx[i]! - mean) ** 2;
    dy += (ry[i]! - mean) ** 2;
  }
  return dx > 0 && dy > 0 ? num_ / Math.sqrt(dx * dy) : null;
}

export const BASE_YEAR = 2000;
/** Base-100 index on the three-dimension common sample, base year fixed at 2000 (method of oil_dependency_index_base100.csv). */
export function baseIndexRows(start: number, end: number) {
  const common = correlationSample(observations, oilIds, BASE_YEAR, 2025, false);
  const base = common.find((row) => row.year === BASE_YEAR);
  const commonYears = new Set(common.map((row) => row.year));
  return Array.from({ length: end - start + 1 }, (_, i) => {
    const year = start + i;
    const row: Record<string, number | null> = { year };
    oilIds.forEach((id, k) => {
      const value = observations.find((o) => o.year === year && o.indicator === id)?.value ?? null;
      const b = base?.values[k] ?? null;
      row[id] = commonYears.has(year) && value !== null && b ? (value / b) * 100 : null;
    });
    return row;
  });
}

export interface ComparisonRow {
  year: number;
  national: number | null;
  wb: number | null;
  gap: number | null;
}
const wbGdp = new Map(parseCsv(wbGdpCsv).map((r) => [Number(r["year"]), num(r["wb_gdp_growth_pct"])]));
/** Gabon Eco real GDP growth vs World Bank WDI real GDP growth (same definition: annual %, constant prices). */
export function gdpComparison(start: number, end: number): ComparisonRow[] {
  return Array.from({ length: end - start + 1 }, (_, i) => {
    const year = start + i;
    const national = valueOf("gdp_growth", year);
    const wb = wbGdp.get(year) ?? null;
    return { year, national, wb, gap: national !== null && wb !== null ? national - wb : null };
  });
}
function valueOf(id: IndicatorId, year: number) {
  return observations.find((o) => o.year === year && o.indicator === id)?.value ?? null;
}
const popValidation = parseCsv(popValidationCsv).map((r) => ({
  year: Number(r["year"]),
  implied: num(r["implied_population_growth_pct"]),
  wb: num(r["wb_population_growth_pct"]),
  gap: num(r["difference_pp"]),
}));
/** Rows of population_growth_validation.csv, unchanged. */
export function populationValidation(start: number, end: number) {
  return popValidation.filter((r) => r.year >= start && r.year <= end);
}
export function gapSummary(rows: { gap: number | null }[]) {
  const gaps = rows.map((r) => r.gap).filter((g): g is number => g !== null);
  if (!gaps.length) return null;
  const abs = gaps.map(Math.abs);
  return {
    n: gaps.length,
    meanAbs: abs.reduce((s, v) => s + v, 0) / abs.length,
    maxAbs: Math.max(...abs),
    over01: abs.filter((v) => v > 0.1).length,
  };
}
/** Recomputes the export's implied growth: (1 + WB real GDP growth) / (1 + Gabon Eco per-capita growth) − 1. */
export function recomputedMixedImplied(year: number) {
  const g = wbGdp.get(year) ?? null;
  const pc = valueOf("gdp_per_capita_growth", year);
  return g === null || pc === null ? null : ((1 + g / 100) / (1 + pc / 100) - 1) * 100;
}
/** Implied growth from Gabon Eco series only (GDP and GDP per capita) against WDI population. */
export function nationalPopulationCheck(start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, i) => {
    const year = start + i;
    const g = valueOf("gdp_growth", year);
    const pc = valueOf("gdp_per_capita_growth", year);
    const implied = g === null || pc === null ? null : ((1 + g / 100) / (1 + pc / 100) - 1) * 100;
    const wb = valueOf("population_growth", year);
    return { year, implied, wb, gap: implied !== null && wb !== null ? implied - wb : null };
  });
}
export function yearsOver(rows: { year: number; gap: number | null }[], threshold = 0.1) {
  return rows.filter((r) => r.gap !== null && Math.abs(r.gap) > threshold);
}
