import importedObservations from "@/data/observations.json";
export type IndicatorId =
  | "gdp_growth"
  | "gdp_per_capita_growth"
  | "gdp_per_capita"
  | "population_growth"
  | "oil_rents"
  | "fuel_exports"
  | "oil_revenue";
export interface Observation {
  year: number;
  indicator: IndicatorId;
  value: number | null;
  source: string;
  status?: string;
  sourceFile?: string;
  reference?: string;
}
export const indicators: Record<
  IndicatorId,
  { label: string; shortLabel: string; unit: string; source: string }
> = {
  gdp_growth: {
    label: "Croissance du PIB réel",
    shortLabel: "PIB réel",
    unit: "% annuel",
    source: "Gabon Eco",
  },
  gdp_per_capita_growth: {
    label: "Croissance du PIB réel par habitant",
    shortLabel: "PIB réel par habitant",
    unit: "% annuel",
    source: "Gabon Eco",
  },
  gdp_per_capita: {
    label: "PIB par habitant",
    shortLabel: "PIB par habitant",
    unit: "USD courants",
    source: "Gabon Eco",
  },
  population_growth: {
    label: "Croissance démographique",
    shortLabel: "Population",
    unit: "% annuel",
    source: "Banque mondiale · WDI",
  },
  oil_rents: {
    label: "Rentes pétrolières",
    shortLabel: "Dépendance productive",
    unit: "% du PIB",
    source: "Banque mondiale · WDI",
  },
  fuel_exports: {
    label: "Exportations de combustibles",
    shortLabel: "Dépendance commerciale",
    unit: "% des exportations de marchandises",
    source: "Banque mondiale · WDI",
  },
  oil_revenue: {
    label: "Recettes pétrolières",
    shortLabel: "Dépendance budgétaire",
    unit: "% des recettes publiques",
    source: "FMI · Banque de France",
  },
};
// Generated exclusively from the uploaded project's CSV exports; nulls are preserved.
export const observations: Observation[] = importedObservations.map((row) => {
  if (!(row.indicator in indicators))
    throw new Error("Indicateur inconnu dans les fichiers sources");
  return { ...row, indicator: row.indicator as IndicatorId };
});
export function latestObservation(
  rows: Observation[],
  indicator: IndicatorId,
  start: number,
  end: number,
) {
  return (
    rows
      .filter(
        (row) =>
          row.indicator === indicator &&
          row.year >= start &&
          row.year <= end &&
          row.value !== null &&
          Number.isFinite(row.value),
      )
      .sort((a, b) => b.year - a.year)[0] ?? null
  );
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Gabon Economic Intelligence` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Gabon Economic Intelligence` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

export const formatNumber = (value: number | null, digits = 2) =>
  value === null
    ? "—"
    : new Intl.NumberFormat("fr-FR", {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
      }).format(value);
export const statusLabels: Record<string, string> = {
  final: "Final (source)",
  realized: "Réalisé",
  preliminary: "Préliminaire",
  estimate: "Estimé",
  reported: "Publié WDI",
  missing: "Manquant",
};
export function getCoverage(id: IndicatorId, start = 2000, end = 2025) {
  const rows = observations.filter(
    (row) => row.indicator === id && row.year >= start && row.year <= end,
  );
  const available = rows.filter((row) => row.value !== null);
  return {
    available: available.length,
    missing: end - start + 1 - available.length,
    first: available[0]?.year ?? null,
    last: available.at(-1)?.year ?? null,
  };
}
export function chartRows(ids: IndicatorId[], start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, i) => {
    const year = start + i;
    const row: Record<string, number | null> = { year };
    for (const id of ids)
      row[id] =
        observations.find(
          (observation) => observation.indicator === id && observation.year === year,
        )?.value ?? null;
    return row;
  });
}
export function meanValue(id: IndicatorId, start: number, end: number) {
  const values = observations
    .filter(
      (row) => row.indicator === id && row.year >= start && row.year <= end && row.value !== null,
    )
    .map((row) => row.value)
    .filter((value): value is number => value !== null);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}
export const oilIds: IndicatorId[] = ["oil_rents", "fuel_exports", "oil_revenue"];
export function correlationSample(
  rows: Observation[],
  ids: IndicatorId[],
  start: number,
  end: number,
  changes: boolean,
) {
  const full = Array.from({ length: end - start + 1 }, (_, i) => {
    const year = start + i;
    const values = ids.map(
      (id) => rows.find((row) => row.year === year && row.indicator === id)?.value ?? null,
    );
    return { year, values };
  });
  if (!changes) return full.filter((row) => row.values.every((value) => value !== null));
  return full.flatMap((row, index) => {
    const previous = full[index - 1];
    if (
      !previous ||
      row.values.some((value) => value === null) ||
      previous.values.some((value) => value === null)
    )
      return [];
    const values = row.values.map((value, i) => {
      const before = previous.values[i];
      return value !== null && before !== null && before !== undefined ? value - before : null;
    });
    return [{ year: row.year, values }];
  });
}
export function pearson(sample: { values: (number | null)[] }[], a: number, b: number) {
  const pairs = sample.flatMap((row) => {
    const x = row.values[a],
      y = row.values[b];
    return x !== null && x !== undefined && y !== null && y !== undefined ? [{ x, y }] : [];
  });
  if (pairs.length < 3) return null;
  const meanX = pairs.reduce((sum, pair) => sum + pair.x, 0) / pairs.length;
  const meanY = pairs.reduce((sum, pair) => sum + pair.y, 0) / pairs.length;
  const numerator = pairs.reduce((sum, pair) => sum + (pair.x - meanX) * (pair.y - meanY), 0);
  const denominator = Math.sqrt(
    pairs.reduce((sum, pair) => sum + (pair.x - meanX) ** 2, 0) *
      pairs.reduce((sum, pair) => sum + (pair.y - meanY) ** 2, 0),
  );
  return denominator > 0 ? numerator / denominator : null;
}
export function observationsCsv(rows: Observation[]) {
  const escape = (value: string | number | null | undefined) =>
    value === null || value === undefined ? "" : '"' + String(value).replaceAll('"', '""') + '"';
  return [
    "annee,indicateur,unite,valeur,source,statut,fichier,reference",
    ...rows.map((row) =>
      [
        row.year,
        indicators[row.indicator].label,
        indicators[row.indicator].unit,
        row.value,
        row.source,
        row.status,
        row.sourceFile,
        row.reference,
      ]
        .map(escape)
        .join(","),
    ),
  ].join("\r\n");
}
export function exportObservations(
  start: number,
  end: number,
  ids = Object.keys(indicators) as IndicatorId[],
) {
  const rows = observations.filter(
    (row) => row.year >= start && row.year <= end && ids.includes(row.indicator),
  );
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + observationsCsv(rows)], { type: "text/csv;charset=utf-8;" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `gabon-donnees-${start}-${end}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
export function summaryStats(id: IndicatorId, start: number, end: number) {
  const values = observations
    .filter((row) => row.indicator === id && row.year >= start && row.year <= end)
    .map((row) => row.value)
    .filter((value): value is number => value !== null && Number.isFinite(value))
    .sort((a, b) => a - b);
  if (!values.length) return null;
  const mid = Math.floor(values.length / 2);
  return {
    count: values.length,
    mean: values.reduce((sum, value) => sum + value, 0) / values.length,
    median: values.length % 2 ? values[mid]! : (values[mid - 1]! + values[mid]!) / 2,
    min: values[0]!,
    max: values[values.length - 1]!,
    positive: values.filter((value) => value > 0).length,
    negative: values.filter((value) => value < 0).length,
  };
}
export function baseIndex(id: IndicatorId, year: number, baseYear = 2000) {
  const find = (y: number) =>
    observations.find((row) => row.indicator === id && row.year === y)?.value ?? null;
  const base = find(baseYear);
  const value = find(year);
  return base === null || value === null || base === 0 ? null : (value / base) * 100;
}
