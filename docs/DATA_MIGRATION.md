# Data preservation and migration (plan item P0-3)

What this document is: the evidence that a person's saved progress, written by the **35.1.0** release, still opens, still displays and is not damaged by the current build. Run it with `npm run build && npm run test:data`.

## What was tested, and on what data

Three fixture files in `tests/fixtures/`. **None of them is a real person's data.** Say so wherever they are quoted.

| File | How it was made | Real or synthetic |
|---|---|---|
| `userdata-35.1.0-generated.json` | `tests/data/make-fixture.mjs` drives the **35.1.0 build** (commit `385045b`) through its own interface: seeded random clicks and control changes on all 20 routes, then deliberate actions for the stores a random session rarely reaches (profile and accent, settings, learner name, reviewer details, two captured lab runs, the start guide). Every value was written by 35.1.0's own code. | Written by the real app, **driven by a script**. 12 keys. |
| `userdata-35.1.0-dense.json` | The file above plus fills made by `tests/data/make-dense.mjs` so that every progress store holds realistic content: lessons and competencies (`comms-lms-v2`), formula and depth practice (`comms-depth-v1`), solved lab challenges (`comms-lab-v1`), two sign-offs (`comms-audit-v1`), one mock exam attempt (`comms-mock-v1`). The list of fills is in the file's `meta.synthetic`. | **Synthetic fills** shaped from the store schemas in the 35.1.0 source (`dSet`, `AU.cleanRec`, `MK.histEntry`, `INIT`). The ids in them are examples. |
| `userdata-legacy-v1.json` | One key, `comms-lms-v1`, the learning store from before v2 (lesson ids `A1..C4`), as `loadStore()` migrates it. | **Synthetic**, written by hand from the migration code. |

Fixtures are loaded into the browser **before the app's first script runs**, so the app sees them exactly as it would after a return visit.

## What is checked, and the result

| # | Check | Result |
|---|---|---|
| 1 | Open the app with the generated data and visit all 20 routes: no uncaught error, and every stored value is **byte-identical** afterwards (the two navigation keys `comms-recent-v1`, `comms-nav-cats` excluded: they change when you navigate, by design) | pass |
| 2 | The same with the dense data | pass |
| 3 | The stored data is **shown**: learner name and XP and lessons passed (module 5), sign-offs (module 13), the report preview holds both stored runs (module 19), profile name and accent (account dialog) | pass |
| 4 | A new action **adds to** the stored data: capturing a lab run turns 2 stored runs into 3, the first 2 unchanged, and the other seven progress stores stay byte-identical | pass |
| 5 | Legacy `comms-lms-v1`: learner, XP and lesson scores are migrated and shown; the old key is left in place | pass |
| 6 | **Progress file round trip**: "Save my progress to a file" in one browser, load it into a second browser through the real file input and the "Yes, load them" confirmation; all eight stores equal the originals; the second device's earlier review schedule is kept in `comms-sync-backup-v1`; "Restore the earlier copy" puts it back and clears the backup | pass |
| 7 | **Damaged data**: all 16 keys set at once to each of `{not json`, `[1,2,3]`, `"text"`, `null`, `1e999`, `{"v":99,"runs":"x","stores":7}`; all 20 routes still open with no uncaught error | pass |
| 8 | **Differential** (needs `OLD_DIST`, a 35.1.0 `dist/`): the same scripted session run on 35.1.0 and on this build, from the same dense data, with the clock and `Math.random` fixed and reduced motion on, ends with identical stored data. The session changed 5 of 8 stores (`lab`, `spec`, `review`, `mock`, `report`), and is first shown to be repeatable on this build | pass |
| 9 | **Downgrade** (needs `OLD_DIST`): data written by this build after a scripted session is opened by 35.1.0 and by this build; neither raises an error and both leave the stored data the same | pass |

Counts: 7 checks run in CI (`npm run test:data`); 9 with `OLD_DIST=/path/to/35.1.0/dist`. Run on the final source of this change.

### Does the suite catch a regression?

Negative control, run once and not kept in the repository: a copy of the build with one inline script added that resets `comms-lms-v2` XP to 0 at start-up. Five checks (1, 2, 3, 4, 6) failed, each naming the store. A suite that cannot fail would prove nothing, so this was done before the claims above were written.

### Difficulty found while writing the differential

The first version of the differential was not repeatable even on a single build: running this build twice gave different review stores, and slowing the clicks made 35.1.0 differ from itself too. The cause was in the test, not the app: canvas animations draw random numbers once per frame, so the sequence seen by question generators depends on timing. Running with reduced motion (which the app honours by pausing those loops) made both builds repeatable. The check now refuses to compare unless this build reproduces its own result first.

## Observed behaviour worth knowing

These are descriptions of what happens, measured on both 35.1.0 and this build (they are the same), not a statement that they are the right design.

1. **A damaged value is kept until the app next writes that store, then it is overwritten.** Opening every route left seven of the eight progress stores and both profile keys exactly as found. In a second measurement all eight progress stores held a truncated value (`{"damaged": tru`), then a seeded session of 14 random clicks per module ran: six stores (lessons, lab, specialty, review, mock, report) had been replaced by a fresh value built from defaults plus what the session did; depth practice and sign-offs had not been written and still held the damaged text. **No copy of the damaged text existed anywhere afterwards** (every key was searched).
2. **The review schedule (`comms-review-v1`) is replaced at start-up**, before any user action, by a fresh seeded store if its value cannot be read. So a truncated or damaged review schedule is lost the moment the app opens, even if only a few characters were wrong.
3. **An unfinished mock sitting is closed on the next open once its time limit has passed.** It is recorded in the history with the reason `time`; unanswered questions count as blank (the observed entry had 60 questions, all blank). Both builds do this.
4. The two navigation keys change as you move around; nothing else was observed to change on open.

Measurements 1 and 2 were run on 35.1.0 and on this build with the same results, so they are existing behaviour, not something this change introduced.

Items 1 and 2 are logged as a limitation and a to-do (`docs/KNOWN_LIMITATIONS.md`, `TODO.md`): keeping the raw text of an unreadable value under a separate key before replacing it would make both recoverable. It was not done here because it changes what is stored, which this item is meant to leave alone.

## Key coverage

| Key | In generated fixture | In dense fixture | Other coverage |
|---|---|---|---|
| `comms-lms-v2` | yes (learner, enrolment) | filled (scores, competencies, quiz bee) | checks 1 to 3, 6 |
| `comms-lms-v1` (legacy) | no | no | legacy fixture, check 5 |
| `comms-depth-v1` | no (not reached by clicking) | filled | checks 2, 6 |
| `comms-lab-v1`, `comms-spec-v1` | yes (recent items) | `lab` filled with solved challenges; `spec` as generated | checks 1, 2, 6, 8 |
| `comms-review-v1` | yes | as generated | checks 1, 2, 6, 8 |
| `comms-mock-v1` | yes (settings) | filled (one attempt) | checks 2, 6, 8, 9 |
| `comms-audit-v1` | yes (reviewer details only) | filled (two sign-offs) | checks 2, 3, 6 |
| `comms-report-v1` | yes (two captured runs) | as generated | checks 3, 4, 6, 8 |
| `comms-account-v1`, `comms-settings-v1` | yes | as generated | checks 1 to 3 |
| `comms-start-v1`, `comms-recent-v1`, `comms-nav-cats` | yes | as generated | checks 1, 2 |
| `comms-sync-backup-v1` | created by check 6 | | check 6, including restore |
| `comms-sync-v1` (sync meta, device id) | **no** | **no** | not covered: it only exists after signing in, which needs the Claude artifact host |

## Not covered

* **Any real person's data.** The fixtures are script-driven (see above). A learner's real history could contain shapes a script does not reach.
* **Sync with the server** (sign-in, push, pull): needs the Claude artifact host, which is not reachable from the test environment. Only the file route is tested.
* **Other browsers, private mode, a full disk or a blocked `localStorage`**, and **two tabs writing at once**. Chromium only; one tab.
* **Very large stores.** The report store in the fixtures is 48 KB.
* **Data written by builds earlier than 35.1.0**, other than the one legacy key.

## Files

`tests/data/run.mjs` (the suite), `tests/data/make-fixture.mjs` (drive a build, dump its storage), `tests/data/make-dense.mjs` (derive the dense and legacy fixtures), `tests/fixtures/userdata-*.json`. Usage: `node tests/data/make-fixture.mjs <dist folder> <out.json> [steps per route]`.
