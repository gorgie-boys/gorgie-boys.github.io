NOT READY: the core of the festival only, with no act switched on, so a player sees no change; its present form has not been played in the game (no game browser came free).

# HANDOVER: mac/fringe

Job: more of the Fringe: flyerers and street performers where they would really be in August. Design: `handover/DESIGN.md`.

## State at this push

The branch holds the latest `main` (69ec5fc). On top of it: `js/fest.js` (new) and five short hooks in `js/fringe.js`. The five package files that hold the acts, the flyerers, the dressing and the play are still being built and are NOT in this branch.

## Finished and working

Nothing that a player can see. The core is written, and works as far as it has been tested (below):

- ten places outside the High Street, and the High Street itself, at measured city coordinates, the same in every district that shows them; pitches fitted to clear ground;
- rings of watchers that clap, cheer, laugh, gasp, photograph and wave on a cue; a hat on the ground that takes £1;
- caps: 90 people of the festival at once (26 on a phone), 8 full bodies (3), made only where the player is not looking, let go beyond 124 m;
- each package is fetched by itself in its own try/catch; a function of a package that throws is dropped, and the rest goes on. If the core itself throws, the festival switches off for that visit.

## Half done and switched off

- Everything the core is for. `export const ON = [];` near the top of `js/fest.js` is empty: no package is fetched. The package files (`js/festacts1.js`, `js/festacts2.js`, `js/festdress.js`, `js/festflyer.js`, `js/festplay.js`) come in a later push. Until then `?packs=...` asks for files that are not there; each is named in the console and skipped.

Address switches: `?oldfringe` (`js/fest.js` is not fetched), `?packs=flyer,dress` or `?packs=all` (adds packages), `?fest=flyer` (that one and nothing else), `?festmark` (a post at each place and pitch, stand-in crowds and hats).

## Existing files touched

- `js/fringe.js`: (1) after the imports, `wider()`, which fetches `./fest.js` unless `?oldfringe`; (2) `initFringe` calls it; (3) `say`, (4) `use` and (5) `tickFringe` ask the festival first. The six acts on the High Street are as they were.

No other existing file of the game is changed. The save gains `SV.once.fringe` (an object) the first time it is needed; the core writes only `tip`, the number of coins given.

## New files

- `js/fest.js`: the core.
- `handover/core-mound-markers.jpg`, `handover/core-mound-crowd.jpg`: the Mound with `?festmark` (the posts are test markers). Taken on an EARLIER form of `js/fest.js`.
- `handover/DESIGN.md` (already here).

## How it was tested, and the numbers

On this branch as pushed, plain page without the 3D game (the real modules on the real castle map data, nothing drawn), after `main` was merged:
- castle, and 3_-2 as a phone: `js/fringe.js` and `js/fest.js` load; no page error, nothing in the console; only `fest.js` is fetched, no package; no act, no ring, no prompt offered;
- the core's own script for one frame: 0.0007 ms (castle) and 0.0006 ms (3_-2) beside a place, 0.0002 ms and 0.0004 ms away from every place. No drawing is in these numbers.

On the same `js/fest.js`, plain page, earlier tonight (from the builder's notes):
- every pitch lands on the same city metre in each district that shows it;
- a cue starts within 0.1 s, all are in it by 0.7 s, over at 2.9 s; the hat opens again after 12.0 s; slowing the player: the same at 30, 60 and 120 frames a second;
- a `tick`, an `every` and a `say` that throw are each named once in the console and not called again.

In the game, on an EARLIER `js/fest.js` (01:54, castle, `?festmark`, from the builder's notes): a ring of twelve gathered at the Mound; the hat refused without a pound and took one with; nobody of ours left 300 m away; no page errors; with `?oldfringe` no festival file was requested and the High Street had the same 16 old acts as without it. The whole-game load check was clean at 01:45.

NOT done, because no game browser came free (one run was queued from 02:45 to 02:56 behind other teams, and one before it from 02:16 to 02:44):
- the whole-game load check (`gb.py check`) on this form of `js/fest.js` and on the merged branch;
- a run as a player in castle with the core on, one with `?oldfringe`, one as a phone;
- the frame time with the core on against `?oldfringe`. The only speed numbers are the script times above.

## Judges

No independent judge has looked at this. Known and open:
- all the game runs listed above as not done;
- changed since the last game run and so never seen in the game: West Parliament Square counts as open ground, people beyond 124 m are let go, `?fest=` loads one package alone.

## Questions for the lead

None. Module names to list in `js/tonight.js`: none; `js/fringe.js` fetches the core itself.
