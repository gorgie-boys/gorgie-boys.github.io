NOT READY: this state has not been loaded in the full game (no game browser came in the time). It holds the latest main; five kinds are on, eight are switched off.

# HANDOVER: mac/missions

Job: more variety in the jobs: ten new kinds of side job and three street events, each opening like a film. The design is `handover/DESIGN.md`.

Two words used below. "The full game": the city itself. "The plain page": a test page with the game's own modules and people over grey walls; it is not the city and does not run `game.js`.

Two states matter. The lead played commit b7aca10 in the full game on 25 December, 06:24 to 06:35. Everything since then (mends in `js/side.js`, `js/side_eye.js`, `js/side_feet.js`; main f1a1590 merged in; eight kinds switched off) has been on the plain page only.

## Finished and switched on

Won in the full game by the lead's test player, from the first word to the pay, at b7aca10:

| kind | who | what you do | package |
|---|---|---|---|
| stencil | Rhona, in the street | five small stencilled hearts with nobody watching | quiet |
| escort | Scarf Rab, in the street | walk the scarf seller to the ground, keep the scarves | feet |
| banner | The Banner Man, in the street | tie a banner along a bridge, wall or railing, keep two lads off the first knot | eye |
| mate | Wee Gav, an event | he is cornered two streets off: get there, see them off | feet |
| photo | a call from Auld Tam | find the chalk ring, photograph the rival tag | eye |

People in the street stand on the map like any giver. Calls and events come by themselves after 90 seconds of quiet roaming, once the first story job is done, then every two and a half to four and a half minutes; with only one call and one event switched on, mate and photo take turns. Every one opens as a film and ends on a closing shot with its last line.

`?noside` in the address turns all of it off; so does `?plain`, with the other add-ons.

## Built and switched off

A player does not see these. `?packs=all` in the address (with or without `?test`) switches all thirteen on for whoever tests.

| kind | why it is off |
|---|---|
| paper (package wheels) | never played in the full game |
| sprint (package wheels) | never played in the full game; on the plain page, with people in the street, one ride of four was won, the others lost by 135, 291 and 384 m at 2 to 5 m/s. Cause not found; it may be the test player |
| supper (package hot) | never played in the full game (no place for it in 0_0; try 4_-5) |
| pie (package hot) | lost in the full game: the player never moved, see "Found on main" 1. The queue "at the ground" stands on a lawn with no ground in the picture |
| clues (core) | lost in the full game, the same way |
| tail (package quiet) | lost in the full game, the same way |
| sweep (package quiet) | never seen to its end, and nobody has been lifted in it. Deek is not in the picture: his words lie under the player's own face |
| tagger (package feet) | won once, on the phone build. Isla is not in the picture: her words lie under the player's own face, so she reads as a man |

To switch on: near the top of `js/side.js`, add `'wheels'` or `'hot'` to `ON`; take `clues`, `tail`, `sweep` or `tagger` out of `LATER`.

## Existing files touched (against main)

- `js/tonight.js`: `'side'` added at the end of `LIST`.
- `js/jobs.js`, `here()`: `.concat(X.side||[])` at its end, so that people with side jobs are givers like any other.
- `js/jobs.js`, `offer(j)`: `beats:j.beats` added to the options of `talk`. Story jobs have no `beats`, so they should be filmed as before (read in the code; no story job has been played on this branch).

Nothing else: not `game.js`, `hud.js`, `missions.js`, `scenes.js`, `save.js` or `polis.js`. When it loads, `side.js` adds one entry, `side`, to the exported `TYPES` of `missions.js` and functions to `ticks` and `always` in `js/plug.js`.

The save: one new field, `best.side`. Nothing renamed or removed. Continue from an old save has not been tried in the full game.

## New files

- `js/side.js`: the framework (people and kinds, places from the district's data, the films, the run, rivals who are put back on a nearer corner when stuck, the scheduler).
- `js/sidelines.js`: the core's own kind, `clues`, and its words.
- `js/side_wheels.js`, `js/side_hot.js`, `js/side_quiet.js`, `js/side_feet.js`, `js/side_eye.js`: the packages. `side_wheels.js` and `side_hot.js` are not fetched while they are off.
- `newlines.json`: 205 new lines, text only, for whoever records voices. The game does not read it. It includes the kinds that are off.
- `handover/*.jpg`: eleven pictures.

## New since the lead's play (b7aca10), plain page only

- You can say no to a street event, and after a no it is quiet for longer.
- Pressed nose to nose with a giver, you are set 1.9 m back at the cut into the film, so that no face fills the picture (lens 1.38 to 2.96 m off; 0.34 to 0.43 m before).
- The second time a kind is done it pays half, as a story job does.
- The two lads reach the first knot of the banner about 7.5 s after it is tied; three runs that ignored them lost the sheet, one that went back won.
- The photograph can be taken after a fight, and a head that will not move no longer blocks it for ever.
- Nobody in the street has Rab's or Gav's face in their films.
- Eight kinds switched off.

## How it was tested, and the numbers

- Full game, b7aca10, 0_0 (lead): no page errors with the jobs on, with `?noside`, or as a phone; drawing a picture took 23.4 ms with the jobs on and 23.6 ms with `?noside` (16 readings each, same spot, same browser). The game's own step, measured apart, took 10.2 and 8.1 ms with them on, 7.3 and 5.9 ms with `?noside`: see Open. The five kinds in the first table won, and tagger.
- Plain page, an independent verifier, with the mends: stencil and photo won to the closing line and lost by the clock and begun again with "Try again"; banner and the three events as above.
- Plain page, 0_0, the state of this push (main merged, eight kinds off), no page errors: as a player five kinds load; in thirty minutes of roaming the phone went nine times, 160 to 250 seconds apart, mate and photo in turn, each filmed and begun; each of the five begins and can be left, with no job, rival, camera or police left behind. With `?packs=all` all thirteen load. Nothing was played to its end in this pass.

NOT run on this state: `gb.py check`, a player's run in 0_0, `?noside`, the phone, frame time, Safari, Continue from an old save, a story job.

## What the independent judges found, and what is still open

Two judges and a verifier. The verifier's verdict: does not pass. Of the ten faults it was given it counts seven as gone (six of them seen only on the plain page) and three as only partly proved: the finish of paper and sprint, a full-game run of the mends, and a story job with Continue from an old save.

Open in what is switched on:

- Nothing seen as a fault, but the mends listed above have never been loaded in the full game.
- A dark or grey band lies across the hair in close-ups of Gav and Rab (pictures 5 and 7). `people.js` is not this team's file; not checked whether main shows it on the same bodies.
- The inside of the photograph's frame is dark (picture 10).
- escort may be too easy for somebody who hits well; its third lot of rivals was never met in a run.
- The game's own step was 2 to 3 ms slower with the jobs on in the lead's run (two readings each, at the same spot; the reading fell by 1.4 to 2 ms from first to second in both). Whether the jobs cause it is not known; the side jobs' own functions took under 0.001 ms a frame on the plain page. To be measured again.
- Picking places for a call can take up to 73 ms in one frame, just before the phone goes (measured on clues, which is off; not measured for photo).

Found on main, not made by this branch (the same lines are in f1a1590), and not mended here:

1. The first pint with no job on can leave the player unable to walk for the rest of the session. `js/pubs.js` counts the pint before the pub's film starts; within about 2.5 s `watch()` in `js/scenes.js` starts the scene `pint` on top of it, and that scene saves `X.hold=1`. A key or a click ends the pub's film and sets `X.hold` to 0; then the scene ends and puts back 1. Shown on the plain page with the pub's film stood in for by its two `X.hold` lines; the lead's log of the full game fits it (hold 1 in every state after a pint); not seen at a real pub door by anybody who was looking for it. Smallest mend, not tried: `watch()` returns while `X.shot` or `X.skip` is set. It is worth doing whatever becomes of this branch.

## TO BE PLAYED

1. `gb.py check`, then `?test&d=0_0` as a player: no page errors; `G.SD.kinds()` lists stencil, mate, escort, photo, banner.
2. `?test&noside&d=0_0`: no page errors; `G.time(8)` at the same spot within 0.5 ms; Shug's first job opens and pays as on main.
3. `?test&lite&touch&small&d=0_0`: no page errors; one of the five from film to pay.
4. The five again with real keys: `G.SD.show('stencil',3)`, `show('escort',1)`, `show('banner',1)`, `G.SD.ring('mate',3)`, `ring('photo',3)`. Say no to mate once.
5. Without `?test`, on a saved game: everything is still there; the first call comes after about 90 seconds of quiet roaming.
6. A pint at a real pub door with no job on, G pressed during the film: can you walk after it?
7. `?test&packs=all` in 0_0 and 4_-5: paper, sprint, supper, pie, clues, tail, sweep to its end and lifted, tagger. Each one that is won and looks right can be switched on.

The team's work folder has two scripts for this: `ship2/gates.py` (items 1 to 3, then as many kinds as fit) and `ver/run.py` (items 5 to 7).

## Pictures (full game, b7aca10, before the mends)

1 Rhona. 2 Stencil: the fourth wall of five. 3 to 5 Mate: the film, the fight, the last word. 6 and 7 Escort: on the way, the last word. 8 and 9 Banner: carrying the roll, the closing shot. 10 and 11 Photo: the frame, the last word.

## Questions for the lead

- `js/tonight.js` needs one new name, `'side'`; it is already in the list on this branch. The packages need no names there.
- `files.json` was not touched, as agreed: the seven new modules (`js/side.js`, `js/sidelines.js`, `js/side_*.js`) want adding when it is stamped.
- Do you want the eight held back until they are played, or switched on as they were at b7aca10? It is two lines at the top of `js/side.js`.
