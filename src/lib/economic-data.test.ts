import { describe, it, expect } from "vitest";
import { latestObservation, observations } from "./economic-data";
describe("Economic data integrity", () => {
  it("does not fabricate observations before source import", () => {
    expect(observations).toEqual([]);
    expect(latestObservation(observations, "gdp_growth", 2000, 2025)).toBeNull();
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
