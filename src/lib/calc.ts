/**
 * Calculator maths, ported 1:1 from the old WordPress React plugins:
 *  - twc-solar-calculator        (home page)
 *  - twc-opex-calculator         (OPEX On Grid)
 *  - twc-opex-calculator-offgrid (OPEX Off Grid)
 * Keep the numbers identical unless the client gives new tariffs.
 */
import config from "../data/calculators.json";

/** Round to 2 decimals (same as the plugins' RoundOff helper). */
export const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

/** 2-decimal rounding + thousands separators, e.g. 12345.678 -> "12,345.68". */
export const formatNumber = (v: number) => {
  const parts = (Math.round(100 * v) / 100).toString().split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return parts.join(".");
};

export const stripCommas = (v: string) => v.split(",").join("");

export type Tariff = "domestic" | "commercial";

/** Monthly units -> monthly bill (LKR). */
export function unitsToBill(units: number, tariff: Tariff): number {
  let t = units;
  let fixed = 0;
  let charge = 0;

  if (tariff === "commercial") {
    return units <= 300 ? 20 * t + 960 : 20 * t + 1500;
  }

  if (units <= 60) {
    if (units <= 30) return 8 * t + 120;
    charge = 240;
    fixed = 240;
    charge += 10 * (t - 30);
  } else {
    charge += 960;
    t -= 60;
    fixed = 0;
    if (units <= 90) return charge + 16 * t + 360;
    charge += 480;
    t -= 30;
    fixed = 90;
    if (units <= 120) return charge + 50 * t + 960;
    charge += 1500;
    t -= 30;
    fixed = 960;
    if (units <= 180) return charge + 50 * t + 960;
    charge += 3000;
    t -= 60;
    charge += 75 * t;
    fixed = 1500;
  }
  return charge + fixed;
}

/** Monthly bill (LKR) -> monthly units. Returns NaN outside the plugin's ranges. */
export function billToUnits(bill: number, tariff: Tariff): number {
  const t = bill;
  if (tariff === "commercial") {
    return bill <= 5730 ? (t - 240) / 18.3 : (t - 240) / 22.85;
  }
  if (bill <= 280.5) return bill > 105 ? 30 + (t - 220.5 - 60) / 4.85 : (t - 30) / 2.5;
  if (bill <= 471) return t / 7.85;
  if (bill > 4003.5) return 180 + (t - 3523.5 - 540) / 45;
  if (bill > 2083.5) return 120 + (t - 1603.5 - 480) / 32;
  if (bill > 861) return 90 + (t - 771 - 480) / 27.75;
  if (bill > 471) return 60 + (t - 471 - 90) / 10;
  return NaN;
}

/** Recommended system size (kW) for a monthly usage in units. */
export const recommendedKw = (units: number) => round2(units / 120);

/** OPEX On Grid figures from roof area (sqft) and transformer capacity (KVA). */
export function opexOnGrid(roofSqft: number, transformerKva: number) {
  const c = config.opexOnGrid;
  const byRoof = round2(roofSqft / c.sqftPerKva);
  const capacity =
    byRoof && transformerKva ? (byRoof > transformerKva ? round2(transformerKva) || 0 : byRoof) : 0;
  const monthlyGeneration = round2(c.monthlyGenerationPerKva * capacity);
  const monthlyFirst7 = round2(c.first7Years.days * monthlyGeneration * c.first7Years.rate);
  const monthlyAfter7 = round2(c.after7Years.days * monthlyGeneration * c.after7Years.rate);
  return {
    capacity,
    monthlyGeneration,
    monthlyFirst7,
    monthlyAfter7,
    annualFirst7: round2(12 * monthlyFirst7),
    annualAfter7: round2(12 * monthlyAfter7),
  };
}

/** OPEX Off Grid: (wattage / plan value) / 0.95, shown to 1 decimal. */
export function opexOffGrid(wattage: number, planValue: number) {
  const ratio = round2(wattage / planValue) || 0;
  return round2(ratio / config.opexOffGrid.efficiency).toFixed(1);
}
