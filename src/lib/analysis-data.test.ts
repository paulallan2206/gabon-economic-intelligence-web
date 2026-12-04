import { describe, it, expect } from "vitest";
import baseCsv from "@/data/source/oil_dependency_index_base100.csv?raw";
import { correlationSample, observations, oilIds, pearson } from "./economic-data";
import { baseIndexRows, spearman, gdpComparison, populationValidation, gapSummary } from "./analysis-data";

describe("Complementary analyses", () => {
  it("reproduces every base-100 value of the source export and leaves non-common years empty", () => {
    const rows = baseIndexRows(2000, 2025);
    const lines = baseCsv.trim().split(/\r?\n/).slice(1);
    expect(lines).toHaveLength(20);
    for (const line of lines) {
      const c = line.split(",").map(Number);
      const row = rows.find((r) => r["year"] === c[0])!;
      expect(row["oil_rents"]).toBeCloseTo(c[4]!, 9);
      expect(row["fuel_exports"]).toBeCloseTo(c[5]!, 9);
      expect(row["oil_revenue"]).toBeCloseTo(c[6]!, 9);
    }
    for (const year of [2006, 2011, 2022, 2025]) {
      const row = rows.find((r) => r["year"] === year)!;
      expect(row["oil_rents"]).toBeNull();
      expect(row["oil_revenue"]).toBeNull();
    }
  });
  it("matches the project's Spearman level matrix on the 20-year common sample", () => {
    const sample = correlationSample(observations, oilIds, 2000, 2025, false);
    expect(sample).toHaveLength(20);
    expect(spearman(sample, 0, 1)).toBeCloseTo(0.7533834586466165, 10);
    expect(spearman(sample, 0, 2)).toBeCloseTo(0.8872180451127819, 10);
    expect(spearman(sample, 1, 2)).toBeCloseTo(0.793984962406015, 10);
    // validated Pearson stays untouched
    expect(pearson(sample, 0, 2)).toBeCloseTo(0.8994362136401856, 10);
  });
  it("gives tied values the average rank and refuses samples under three", () => {
    expect(spearman([{ values: [1, 1] }, { values: [2, 2] }, { values: [2, 3] }], 0, 1)).toBeCloseTo(0.866, 3);
    expect(spearman([{ values: [1, 2] }, { values: [2, 3] }], 0, 1)).toBeNull();
  });
  it("compares national and World Bank real GDP growth without filling gaps", () => {
    const rows = gdpComparison(2000, 2025);
    expect(rows).toHaveLength(26);
    expect(rows.find((r) => r.year === 2009)!.gap).toBeCloseTo(-1.326177, 5);
    const s = gapSummary(rows)!;
    expect(s.n).toBe(26);
    expect(s.over01).toBe(9);
  });
  it("keeps the population validation export unchanged", () => {
    const rows = populationValidation(2000, 2025);
    expect(rows).toHaveLength(26);
    expect(rows[0]!.gap).toBeCloseTo(0.03371161115960897, 12);
    expect(gapSummary(rows)!.maxAbs).toBeLessThan(0.07);
  });
});
import { recomputedMixedImplied, nationalPopulationCheck, yearsOver } from "./analysis-data";
describe("Third-pass methodology", () => {
  it("recomputes the export's mixed implied population growth exactly", () => {
    for (const r of populationValidation(2000, 2025)) expect(recomputedMixedImplied(r.year)).toBeCloseTo(r.implied!, 10);
  });
  it("lists WB vs Gabon Eco GDP years diverging by more than 0.1 point", () => {
    expect(yearsOver(gdpComparison(2000, 2025)).map((r) => r.year)).toEqual([2005, 2006, 2007, 2008, 2009, 2010, 2013, 2014, 2025]);
  });
  it("builds the national-only check on 26 years without filling gaps", () => {
    expect(nationalPopulationCheck(2000, 2025).filter((r) => r.gap !== null)).toHaveLength(26);
  });
});
