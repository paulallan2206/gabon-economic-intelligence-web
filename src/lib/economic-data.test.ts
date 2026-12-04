import { describe, it, expect } from "vitest";
import {
  latestObservation,
  observations,
  getCoverage,
  correlationSample,
  oilIds,
  pearson,
  observationsCsv,
} from "./economic-data";
describe("Economic data integrity", () => {
  it("imports exactly the source archive's observations without filling missing values", () => {
    expect(observations).toHaveLength(182);
    expect(observations.filter((row) => row.value === null)).toHaveLength(9);
    expect(latestObservation(observations, "gdp_growth", 2000, 2025)?.value).toBe(3.232343);
    expect(latestObservation(observations, "gdp_per_capita", 2000, 2025)?.value).toBe(8263.033216);
  });
  it("never turns a missing value into zero", () => {
    expect(
      latestObservation(
        [{ year: 2025, indicator: "gdp_growth", value: null, source: "test fixture" }],
        "gdp_growth",
        2000,
        2025,
      ),
    ).toBeNull();
  });
  it("calculates the latest available KPI within the selected period", () => {
    expect(
      latestObservation(
        [
          { year: 2000, indicator: "gdp_growth", value: 0, source: "test fixture" },
          { year: 2025, indicator: "gdp_growth", value: null, source: "test fixture" },
        ],
        "gdp_growth",
        2000,
        2025,
      )?.year,
    ).toBe(2000);
  });
  it("excludes observations outside the selected coverage", () => {
    expect(
      latestObservation(
        [{ year: 1999, indicator: "gdp_growth", value: 0, source: "test fixture" }],
        "gdp_growth",
        2000,
        2025,
      ),
    ).toBeNull();
  });
});

describe("Imported coverage and correlations", () => {
  it("preserves the actual coverage of each oil dimension", () => {
    expect(getCoverage("oil_rents")).toEqual({
      available: 22,
      missing: 4,
      first: 2000,
      last: 2021,
    });
    expect(getCoverage("fuel_exports")).toEqual({
      available: 24,
      missing: 2,
      first: 2000,
      last: 2023,
    });
    expect(getCoverage("oil_revenue")).toEqual({
      available: 23,
      missing: 3,
      first: 2000,
      last: 2024,
    });
    expect(latestObservation(observations, "oil_rents", 2022, 2025)).toBeNull();
  });
  it("retains the budgetary source status and revised Banque de France value", () => {
    expect(
      observations.find((row) => row.indicator === "oil_revenue" && row.year === 2021)?.status,
    ).toBe("preliminary");
    expect(latestObservation(observations, "oil_revenue", 2000, 2025)?.value).toBeCloseTo(
      40.23346043213593,
      12,
    );
    expect(latestObservation(observations, "oil_revenue", 2000, 2025)?.reference).toContain(
      "Banque de France",
    );
  });
  it("matches the archived Pearson correlation in levels on the 20 common observations", () => {
    const sample = correlationSample(observations, oilIds, 2000, 2025, false);
    expect(sample).toHaveLength(20);
    expect(pearson(sample, 0, 1)).toBeCloseTo(0.7934321131348611, 12);
    expect(pearson(sample, 0, 2)).toBeCloseTo(0.8994362136401856, 12);
  });
  it("excludes differences crossing missing 2006 and 2011 instead of treating them as annual", () => {
    const sample = correlationSample(observations, oilIds, 2000, 2025, true);
    expect(sample).toHaveLength(17);
    expect(sample.map((row) => row.year)).not.toContain(2007);
    expect(sample.map((row) => row.year)).not.toContain(2012);
    expect(pearson(sample, 0, 1)).toBeCloseTo(0.44015154919285754, 12);
  });
  it("uses only observations inside the selected filter for differences", () => {
    const sample = correlationSample(observations, oilIds, 2017, 2019, true);
    expect(sample.map((row) => row.year)).toEqual([2018, 2019]);
    expect(pearson(sample, 0, 1)).toBeNull();
  });
  it("does not claim a correlation with constant series or insufficient data", () => {
    expect(pearson([{ values: [1, 2] }, { values: [1, 3] }, { values: [1, 4] }], 0, 1)).toBeNull();
  });
  it("exports missing economic observations as empty cells with their original source", () => {
    const row = observations.find((item) => item.indicator === "oil_revenue" && item.year === 2006);
    if (!row) throw new Error("Missing source row");
    expect(row.value).toBeNull();
    expect(observationsCsv([row])).toContain(
      '"2006","Recettes pétrolières","% des recettes publiques",,"FMI · Banque de France"',
    );
  });
});

describe("Audit des statistiques", () => {
  it("computes descriptive statistics of real GDP growth from the source CSV", async () => {
    const { summaryStats } = await import("./economic-data");
    const s = summaryStats("gdp_growth", 2000, 2025);
    expect(s?.count).toBe(26);
    expect(s?.mean).toBeCloseTo(2.233970153846154, 10);
    expect(s?.median).toBeCloseTo(2.355954, 10);
    expect(s?.min).toBe(-3.633418);
    expect(s?.max).toBe(7.374775);
    expect([s?.positive, s?.negative]).toEqual([20, 6]);
  });
  it("matches the archived base 100 index and leaves missing years empty", async () => {
    const { baseIndex } = await import("./economic-data");
    expect(baseIndex("oil_rents", 2015)).toBeCloseTo(22.855660797552645, 10);
    expect(baseIndex("oil_revenue", 2015)).toBeCloseTo(58.03008048478614, 10);
    expect(baseIndex("oil_revenue", 2006)).toBeNull();
  });
  it("never labels an empty value as published", () => {
    expect(observations.filter((r) => r.value === null && r.status !== "missing")).toHaveLength(0);
  });
});
