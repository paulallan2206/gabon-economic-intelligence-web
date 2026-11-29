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
}
export const indicators: Record<
  IndicatorId,
  { label: string; shortLabel: string; unit: string; source: string }
> = {
  gdp_growth: {
    label: "Croissance du PIB réel",
    shortLabel: "PIB réel",
    unit: "% annuel",
    source: "Banque mondiale · WDI",
  },
  gdp_per_capita_growth: {
    label: "Croissance du PIB réel par habitant",
    shortLabel: "PIB réel par habitant",
    unit: "% annuel",
    source: "Banque mondiale · WDI",
  },
  gdp_per_capita: {
    label: "PIB par habitant",
    shortLabel: "PIB par habitant",
    unit: "USD courants",
    source: "Banque mondiale · WDI",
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
    source: "FMI · Banque de France · Gabon Eco",
  },
};
// Only append observations from the project's verified source files. No synthetic data.
export const observations: Observation[] = [];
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
