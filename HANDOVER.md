NOT READY: nothing was built. A plan only (`handover/DESIGN.md`). Nothing here to merge.

# HANDOVER: mac/map

Job: A map that looks like Edinburgh, with our ground on it (tools/SECOND_SESSION.md, section 6).

## State at this push

This branch is `main` at 25c80a3 with two files added: this one and `handover/DESIGN.md`. No file of the game is changed, so it loads and plays exactly as `main` does.

The job was not built. On the night, the Mac this team ran on slept with its lid shut from 20:07 to 21:46 Eastern, and at about 22:00 the session's model allowance ran out and every agent stopped where it stood. By then the architect had finished the plan and the first builder had begun the data tool. The session came back at 00:55, too late to build, judge and mend anything honestly before 01:45. Meanwhile `main` gained its own map (09c8a41: `js/atlas.js`, `js/turf.js`, `data/atlas.gz`), so the job is done there and this plan is for reference only.

## Finished and working

Nothing.

## Half done and switched off

Nothing in the branch. A part-written data tool and its data file were left out: unfinished and untested.

## Existing files touched

None.

## New files

- `HANDOVER.md` (this file).
- `handover/DESIGN.md`: the design, written after reading the code and the data it names. In short:
  - a north-up printed city map made only from the game's own data, drawn once into cached 512 px tiles; the mini-map as the same map, small; territory worked out from the hearts already in the save over 80 real neighbourhoods divided by walking distance along the streets (so railways, the river, the canal and the parks form the borders); one core module that loads each part by dynamic `import()` in try/catch; a `?oldmap` switch; nothing added to the save.
  - Facts checked on the real data that may still be useful to `js/atlas.js`: the sea is ground at or below 0.6 m; the Leith dock basins are in no district's water and show as dead-flat ground at 2.2 to 3.6 m; park and water outlines come back cleanly from the triangle meshes; all named roads, clipped to district cores and thinned, come to about 46,800 points (127 KB gzipped).
  - Appendix A: a table of 80 neighbourhoods with seed points in city metres and the street each was checked against. Appendix B: the landmarks and where they stand.

## How it was tested

Nothing of this job exists to test. The branch differs from `main` 25c80a3 only by two Markdown files; `main` 25c80a3 itself was loaded and played on the Mac tonight (Chrome, headless, the real graphics chip, Apple M2) by three independent judges.

## Judge's scores and open defects

Not judged: nothing was built.

## Questions for the PC session

None. If `js/turf.js` on `main` wants real neighbourhood names inside a district, Appendix A of the plan is a ready table.
