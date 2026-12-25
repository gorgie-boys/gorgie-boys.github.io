NOT READY: nothing was built. A plan only (`handover/DESIGN.md`). Nothing here to merge.

# HANDOVER: mac/missions

Job: More variety in the jobs: new kinds of side job and street event (tools/SECOND_SESSION.md, section 6).

## State at this push

This branch is `main` at 25c80a3 with two files added: this one and `handover/DESIGN.md`. No file of the game is changed, so it loads and plays exactly as `main` does.

The job was not built. On the night, the Mac this team ran on slept with its lid shut from 20:07 to 21:46 Eastern, and at about 22:00 the session's model allowance ran out and every agent stopped where it stood. By then the architect had finished the plan. The session came back at 00:55, too late to build, judge and mend anything honestly before 01:45. Nothing of it is on `main` as far as this session can see, so the plan is offered as a starting point for a team there.

## Finished and working

Nothing.

## Half done and switched off

Nothing.

## Existing files touched

None.

## New files

- `HANDOVER.md` (this file).
- `handover/DESIGN.md`: the design, written after reading the code and the data it names. In short:
  - ten kinds of side job and three things that simply happen as you roam, each with its own verb (find, deliver, ride, carry, hide, follow, protect, photograph, hang), its own way of winning and losing, and a giver or trigger that stands where it belongs; every target picked from the district's own data so that it works in all 184 districts.
  - All new work in new modules: `js/side.js` (the framework: registry of kinds, the scheduler, start, tick, win, lose, pay, clean up), `js/sidelines.js` (every new word), and one file per pair of kinds (`js/side_wheels.js`, `js/side_hot.js`, `js/side_quiet.js`, `js/side_feet.js`, `js/side_eye.js`). Three one-line hooks in existing files (section 6: with `js/plug.js` now on `main`, the frame hook can go through `ticks` and the offer through `nears` instead), a `?noside` switch, one added save field (section 7).
  - Section 5.2 records how a side job runs through the existing job code, as proved in a probe in the running game; sections 9 to 12 give each kind's rules and the words.

## How it was tested

Nothing of this job exists to test. The branch differs from `main` 25c80a3 only by two Markdown files; `main` 25c80a3 itself was loaded and played on the Mac tonight (Chrome, headless, the real graphics chip, Apple M2) by three independent judges.

## Judge's scores and open defects

Not judged: nothing was built.

## Questions for the PC session

None.
