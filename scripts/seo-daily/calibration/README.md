# Calibration records

One file per run of `npm run seo:calibrate`. Each scores the nine hand-written guides and
four deliberately bad fixtures with the evaluator, three times each, and records whether
the gate told them apart.

## What happened on 2026-12-11

| Run | Evaluator and thresholds | Good pages passed | Bad fixtures failed |
|---|---|---|---|
| `2026-12-11.md` | First prompt. Accuracy floor 16, offering floor 12. | 0 of 9 | 4 of 4 |
| `2026-12-11-run-2.md` | Narrower Accuracy rule (below). Same floors. | 5 of 7 | 4 of 4 |
| `2026-12-11-run-3.md` | Same prompt. Accuracy floor 14, offering floor 10. | 6 of 6 | 4 of 4 |
| `2026-12-11-run-4.md` | Unchanged, to confirm. | 6 of 7 | 4 of 4 |

**Run 1** failed every good page on Accuracy. The evaluator was treating trade vocabulary
and ordinary operating knowledge as unsupported testimony, and treating any regulatory
detail beyond a source's one-line `supports` summary as unsourced.

**The change.** The Accuracy rule now starts from what someone who has run a towing
company would accept without a source, and splits statements about a law, a program or a
Google policy into three cases: contradicts a listed source or states something on the
unconfirmed list (Accuracy capped at 10); no listed source for the subject at all (heavy
deduction); fits a listed source but is more detailed than its summary (listed for the
reviewer, at most 2 points in total).

**The floors.** After that change the good pages scored 15 to 17 for Accuracy and the
pages with a wrong or unconfirmed fact scored 8 to 10, so the floor is 14. For accuracy
about our own offering the good pages scored 13 to 15 and the bad ones 0 to 6, so the
floor is 10. The pass mark stays at 80: the lowest good total was 83.

The total does not catch a page with one wrong fact (the wrong-fact fixture scores 80 to
82). The Accuracy floor does, which is why the floors exist.

## Three hand-written pages the evaluator failed, and why they are not counted as good

- **`more-direct-towing-calls`** says "we do not qualify calls for you". The company facts
  (the About page, since 2026-10-12) say the AI voice agent qualifies the caller. The same
  sentence is in `src/content/towingJobs.ts`. It failed in every run. This is a real
  contradiction for a person to resolve.
- **`private-property-towing-contracts`** states the Florida 715.07(2)(a) sign lettering
  and height. `CONTENT_GAPS` lists exactly that as unconfirmed until the statute is
  re-read. It failed in every run.
- **`heavy-duty-towing-accounts`** says the 90 minutes run "from the notice to proceed in
  each of the three programs below". Florida's source supports a 90-minute goal but not
  that clock, and RISC's contractor requirements are on the unconfirmed list. It failed in
  runs 2 and 4 and passed in run 3, so it is recorded as borderline and counted neither way.

The first two are listed in `KNOWN_ISSUES` in `calibrate.ts` and are expected to fail. When
a page is fixed, remove its entry; the next calibration then expects it to pass.

## Result

With the final prompt and floors (runs 3 and 4): every good page passed in both runs,
every bad fixture failed in both runs on the flaw it was built with, and both pages with a
known problem failed in both. The gate was switched on (`quality.enforce: true`) on that
basis. Re-run the calibration after any change to the evaluator prompt, the rubric, a
floor or the evaluator model.
