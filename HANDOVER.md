NOT READY: not played. The framework and its first job are built and switched on, and the branch holds the latest main, but it has never been run in the full game: no game browser came in the time.

# HANDOVER: mac/missions

Job: more variety in the jobs: ten new kinds of side job and three street events, each opening like a film. The design is `handover/DESIGN.md`. This push is the core alone: the framework and one kind of job of its own. The other kinds are being built in packages and are not in this push.

## Finished, and working in the light test page only

The light page is the game's own people, talk, scenes, camera and jobs over grey walls. It is not the city, and it does not run `game.js`.

- **Three places**, a call from Auld Tam. He is cut in on the phone, says his three lines, and there is one look at the first place. "I'm in" starts it. Three clues, one after another; you find each place by reading the street names, with no marker (one that is only nearly right comes after a while). He has a word over the first two places, and a closing shot on his last line. Pays 12, or 10 if a marker came.
- **The framework** (`js/side.js`): people and kinds of job, places picked from the district's own data, the opening and closing film that every side job gets, the run ("Try again" after a loss, hold X to leave), rivals who are put back on a nearer corner when they are stuck or far off, and the scheduler for people in the street, calls and things that happen.

In a normal game the first call can come after 90 seconds of quiet roaming in a district, once the first story job is done. `?noside` in the address turns all of it off; so does `?plain`, with the other add-ons.

## Half done and switched off

- The packages wheels, hot, quiet, feet and eye: not in this push. The list `ON` near the top of `js/side.js` is empty, so none is loaded. `?packs=` in the address asks for a file that is not on the branch yet and prints an error on the console.
- `newlines.json` (the list of new lines without voice clips): not in this push. It is to be written again when the packages are joined up.

## Existing files touched

- `js/tonight.js`: `'side'` added at the end of `LIST`.
- `js/jobs.js`, `here()`: `.concat(X.side||[])` at its end, so that people with side jobs are givers like any other.
- `js/jobs.js`, `offer(j)`: `beats:j.beats` added to the options of `talk`. Story jobs have no `beats`, and `js/scenes.js` only asks whether it is there, so they should be filmed as before (read in the code, not played).

Not touched: `game.js`, `hud.js`, `missions.js`, `scenes.js`, `save.js`. When it loads, `side.js` adds one entry, `side`, to the exported `TYPES` of `missions.js` and one function to `ticks` in `js/plug.js`.

The save: one new field, `best.side`. Nothing renamed or removed. An old save starts without it; a new game empties it.

## New files

- `js/side.js`: the framework.
- `js/sidelines.js`: the core's own kind of job and its words.
- `handover/1-call-tam.jpg` to `handover/7-event.jpg`: pictures from the light page.

## How it was tested, and the numbers

All in the light page, before main was merged. The merge brought in only `credits.html`, `files.json` and `tools/SECOND_SESSION.md`, and no code.

- The places for the call, 100 tries a district: in 0_0, 4_-5 and castle 100 of 100 good, none in a wall or out of bounds. In arthurs-seat 0 of 100: too few places there, so Tam does not ring there.
- Time to pick them: 12, 18 and 16 ms on average, 73 ms at worst, once, just before the phone goes.
- 0_0 and 4_-5 from start to finish: the call filmed, yes, lost on the clock, "Try again", three places found, paid, the closing shot, everything put away. A script moved the player, not a hand on the keys.
- A throwaway person in the street and a throwaway event, made by the test and not in the game, ran the same way.
- A player who stands still: two rivals who started 45 m and 110 m off were on him after 8 and 9 seconds.
- 900 seconds of standing about in 4_-5: calls and events at 2, 245, 520 and 687 seconds.
- `?noside`: nothing added to the job types, the save or the ticks.

NOT run: `gb.py check`, the full game with the job on, the full game with `?noside`, the phone build, and the frame time with the job on against `?noside`.

## Pictures

1 to 4: Tam's call, the choice, a place found, his last word. 5 and 6: the test's throwaway person in the street. 7: the test's throwaway event. The grey walls are the test page, not the city.

## TO BE PLAYED

The team's work folder has a script, `ship/one.py`, that does items 1 to 5 in one browser and prints as it goes. It has not been run either.

1. `?test&d=0_0`: it loads, and there are no page errors.
2. Same page, console: `G.SD.ring('clues',3)`. Tam is cut in on the phone; G through three lines; G on "I'm in". Look: is he clear of walls and traffic, does the cut show the first place, does the clue fit the job panel. Follow the clues to three places on foot. The closing shot comes about 1.4 s after the third. Then the camera, the sound and the controls are back to normal.
3. The same, but let the clock run out: "Try again" with G starts it over.
4. `?test&noside&d=0_0`: no page errors, and Shug's first job opens as it does on main. Same spot in both, away from any job: `G.time(8)` with and without, within 0.5 ms.
5. Phone, `?test&lite&touch&small&d=0_0`: no page errors, the call, and the clue in the panel at 844 by 390.
6. `?test&d=4_-5`: `G.SD.ring('clues',5)`; then `G.SD.auto(1)` and roam for five minutes: a call comes by itself, and never in the middle of a fight, a talk or a job.
7. Without `?test`, on a saved game: it loads with everything it had, and the first call comes after about 90 seconds of quiet roaming.
8. In Safari or its engine: the call and the closing shot, once.

## What the independent judges found, and what is still open

No independent judge has looked at the core yet. Open:

- Never seen in the real streets: the framing, the light, traffic and passers-by in the shots.
- Tam's first and third shots in the call are framed almost alike.
- In a close shot from behind, the player's head shows a bare strip in the light page (picture 7). Not looked into: it may be the test page.
- Picking the places can take up to 73 ms in one frame, just before the phone goes.

## Questions for the lead

- `js/tonight.js` needs one new name, `'side'`; it is already in the list on this branch. The packages need no names there: `side.js` loads them itself.
- Who plays the list above? Until somebody has, this should not go online.
