// Generated from eligibility.ts by build-engine.mjs. Do not edit.
const PLAN = Object.freeze({ number: 771, uin: "512N363V02", minBsa: 5e5, annualRate: 0.1, flexiRate: 0.055, maxDraw: 0.75 });
const TERMS = Object.freeze(Array.from({ length: 12 }, (_, i) => {
  const ppt = i + 5;
  return {
    ppt,
    minCompleted: ppt <= 8 ? 8 : ppt === 16 ? 0 : 16 - ppt,
    minDays: ppt === 16 ? 30 : 0,
    maxNearest: Math.min(65, 75 - ppt),
    startYear: ppt <= 8 ? 11 : ppt + 3
  };
}));
function validPpts(age) {
  const a = typeof age === "number" ? { nearest: age, completed: age } : age;
  if (!Number.isInteger(a.nearest) || !Number.isInteger(a.completed) || a.completed < 0 || a.nearest < a.completed || a.nearest > a.completed + 1 || a.nearest > 65) return [];
  return TERMS.filter((t) => a.nearest <= t.maxNearest && a.completed >= t.minCompleted && (!t.minDays || a.completed > 0 || (a.days ?? 0) >= t.minDays) && a.completed + t.startYear - 1 >= 18).map((t) => t.ppt);
}
function incomeStartYear(ppt) {
  const t = TERMS.find((x) => x.ppt === ppt);
  if (!t) throw new RangeError("PPT must be 5\u201316 years");
  return t.startYear;
}
function isValidBsa(bsa) {
  return Number.isSafeInteger(bsa) && bsa >= PLAN.minBsa && (bsa <= 24e5 ? bsa % 25e3 === 0 : bsa % 1e5 === 0);
}
function stepBsa(bsa, direction) {
  if (!isValidBsa(bsa)) throw new RangeError("Invalid Basic Sum Assured");
  if (direction > 0) return bsa + (bsa < 24e5 ? 25e3 : 1e5);
  return Math.max(PLAN.minBsa, bsa - (bsa <= 24e5 ? 25e3 : 1e5));
}
function planFor(age, ppt, bsa) {
  if (!validPpts(age).includes(ppt)) throw new RangeError("PPT not eligible for age");
  if (!isValidBsa(bsa)) throw new RangeError("Invalid Basic Sum Assured");
  const first = incomeStartYear(ppt);
  return {
    age,
    ppt,
    bsa,
    annualIncome: bsa / 10,
    startYear: first,
    startAge: age + first,
    premiumCeaseAge: age + ppt,
    gaAnnual: bsa * 40 / 1e3,
    gaTotal: bsa * 40 / 1e3 * ppt,
    switchDeadlineYears: first - 1.5
  };
}
export {
  PLAN,
  TERMS,
  incomeStartYear,
  isValidBsa,
  planFor,
  stepBsa,
  validPpts
};
