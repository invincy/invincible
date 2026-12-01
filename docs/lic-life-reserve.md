# Life Reserve — Jeevan Utsav 771

Native presentation: `lic/jeevan-utsav/`, launched from LIC → Plans → Life Reserve. It is a local, session-only educational planner; no customer data is saved or sent to Firebase. The seven full-viewport scenes follow the approved aspiration → plan → activation → income option → multi-goal simulator → summary progression. The reserve is original SVG artwork, not a bank account or a depiction of a surrender value.

## Canonical rules and model

Official sources: [LIC Plan 771 product page (UIN 512N363V02)](https://licindia.in/en/web/guest/lic-s-jeevan-utsav2), including the sales brochure effective 22 September 2025 and the policy document. Use the exact issued policy and official LIC Benefit Illustration for customer-specific quotations.

- `eligibility.ts`: full PPT age table (minimum completed age, maximum age nearer birthday); adulthood UI accepts age nearer birthday 18–65. Exact policy-year commencement (11 for PPT 5–8, PPT+3 for PPT 9–16). Displayed future ages are approximate because no DOB or commencement date is collected. Basic Sum Assured minimum ₹5 lakh; ₹25,000 increments through ₹24 lakh, ₹1 lakh increments thereafter. Planner UI cap ₹10 crore is a technical limit, not a product limit; actual maximum depends on underwriting.
- Annual eligible benefit = 10% BSA for the assumed in-force, fully paid policy and survival. Guaranteed Additions = ₹40 per ₹1,000 BSA per premium-paying year, contributing to death benefit, not the Flexi ledger. Option-change deadline is six months before the **beginning** of the first income policy year. No maturity benefit.
- `flexiLedger.ts`: sequential, annual-anniversary-only scenario model. Each eligible year adds annual benefit after interest on the prior unwithdrawn balance, with annual compounding at 5.5%; withdrawal is capped at 75% of available benefits including interest, rounded down to paise, and a second positive draw in that policy year is blocked. Requests remain visible when capped. Moving a goal recomputes all later years. The UI allows one milestone per selected goal category; same-year milestones can be moved to different years, but cannot create a second withdrawal.
- The real policy uses completed-month calculation for interest and written requests; this planner is *not* a servicing calculator, is not a binding quote, and excludes loans, lapse, paid-up, tax and other servicing adjustments. Premiums are not estimated without verified rate tables. Use official LIC BI for premium and exact personalized benefits.
- Source TS compiles to checked-in browser ES modules using `node lic/jeevan-utsav/build-engine.mjs` (the repository's esbuild dependency).

## Verification

Run `node --test tests/lic-jeevan-utsav.mjs` and `node tests/lic-jeevan-utsav-browser.cjs`. Browser test uses Playwright's Chromium headless shell by default (or CHROMIUM_PATH). It exercises five goals, invalid BSA, age-65 term filtering, cap, duplicate-year block, shared PNG download, Regular versus Flexi and no-goal paths, and scene containment at 320×568, 390×844, 430×932 and 1366×768. The existing LIC hub browser checks cover the new plan link and the unchanged other cards. No actual policy servicing transaction is performed.
