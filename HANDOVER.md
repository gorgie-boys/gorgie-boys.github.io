NOT READY: nothing to merge. All five changes of round 1 were taken out again, because nobody has seen them in the game; the game files here are the same as main's (f1a1590).

# HANDOVER: mac/qa, the look of the city (round 1, 25 December)

## Fixes so far

None. The owner will notice no difference from main.

Round 1 found 155 defects in pictures of twelve districts and sorted them into 26 classes by cause: `handover/qa/DEFECTS.md`.
Five changes were made. An independent verifier waited 25 minutes for a game browser, got none, and passed none of the five.
Verdict on each: NOT PROVEN. That is not "proved wrong": each was seen on a plain test page only.

| change | commit | taken out by | file | seen on the test page | doubt |
|---|---|---|---|---|---|
| stone-palette: stone that belongs to its street | 4ec3ca3 | d58408a | js/stone.js | Replayed on the real tenements of nine more districts: fronts with heavy soot 6 to 16 per cent, now 0; neighbours of like stone up in all nine | Brick is still salmon-orange in sun: the commit's "no longer orange" is not true. Quartermile and Sciennes match a little less well at their border (11 to 3 per cent) |
| wall-shade: grey, not charcoal, on fronts facing away from the sun | 8ad375b | b7267aa | js/stone.js | Shaded rows 19 to 35 per cent brighter | The added light grows with open sky: the Castle, spires and park fronts get nearly twice as much and were not looked at. No matching picture proves that sunlit fronts stay as they were |
| day-windows: no lit rooms by day, posters like print | e46a859 | 2187519 | js/world.js, js/kit.js | Yellow glow gone from shaded windows; poster reads as print | A whole shaded street may look dead (Drummond Place) |
| river-water: dark green-brown, no mirrored clouds | a4a08ff | 94c2e1e | js/world.js | Clouds and navy blue gone | The likeliest to be wrong. With the sun behind you it reads as mossy ground. The open sea uses the same material |
| tram-glass: seats, passengers and the street through the windows | 1a9b846 | 97d2215 | js/tram.js | Plainly better than the black stripe | Passengers near the eye are plain ovals. Cost 0.27 to 0.83 ms a picture on the computer: the limit of 0.5 is not settled |

To bring one back: `git revert <the commit in "taken out by">`. Tried on top of main f1a1590: each of the five comes back by itself without a conflict, and so do all five together in the order of the table.

## Checked for this push

- The branch holds the latest main (f1a1590, put online at 06:22). `git diff origin/main` shows only this file and `handover/qa/`.
- NOT run for this push: the load check of the game, a player in 0_0, the phone build. The one game browser was taken and eight other runs stood ahead in the queue; the wait was ended after 6 minutes. No file the game uses differs from main, so such a run would test main, not this branch.
- No before and after pictures are here: no change is left to show, and no picture of any of the five in the game exists.

## TO BE PLAYED (before any of the five comes back)

Bring one back, open the address, stand at the place, compare with the scan picture of main. x, z and yaw are the game's own.

1. stone-palette. `?test&d=3_-1`, Buccleuch Place (90.9, 209.1, yaw -2.26): one even grey-buff terrace, no red, no cream. `?test&d=0_0`, Gorgie Road (38.6, 81.9, 2.09), and `?test&d=1_-1`, Dalry Road: blonde and red still side by side.
2. wall-shade. `?test&d=3_-3`, York Place: the shaded terrace on the right lighter, stone still readable. `?test&d=3_-2`, Cowgate: still a dim, closed street. `?test&d=castle`: Castle walls and spires not washed out. George Street (`?test&d=2_-2`): the sunlit side unchanged.
3. day-windows. `?test&d=3_-3`, Leith Walk at London Road (334.6, -160.7, 2.43): no yellow panes on shaded walls. Drummond Place (-332.2, -254.7, .91): must not look dead. `?test&d=2_-2`, Princes Street (-4.1, 2.5, -1.12): the poster reads as print and the bus times still glow.
4. river-water. `?test&d=murrayfield` (-284.4, 236.9, -.44) and (-154.1, -258.6, 2.51); `?test&d=easter-road`, Lochend Loch (235.4, 85.2, -2.72): dark green-brown, no clouds, not moss, also with the sun behind you. Then the sea: `?test&d=8_-2` Portobello and `?test&d=3_-7` Newhaven, against main.
5. tram-glass. `?test&d=3_-3`, York Place: a tram standing and passing: people and mirrored fronts in the windows, a maroon band, no shimmer. Drawing time against main in the same run: less than 0.5 ms more.
6. After each: no page errors in 0_0, on the phone build too (`?test&lite&touch`), and the phone's drawing time against main.

The team's scripts for all this are written but have never run: `verify1_run.py` (all five), `seen_in_game.py` (1, 2), `fix_world_run1.py` (3, 4), `tram_ab.py` (5).

## Still open, worst first (sum of harm, from DEFECTS.md)

1. Stone wrong for the place: near-black, orange, red brick (58)
2. Pavements and roads one smeared tone, no slab joints or kerb (32)
3. Grass, banks and yards one even lawn; the docks and a cemetery drawn as parks (30)
4. Stone blotchy, no courses to be read (26)
5. Landmarks wrong or missing: the Tron Kirk has no spire, a cottage stands at Haymarket, no Queen Victoria at the Foot of the Walk (24)
6. Main streets nearly empty (23). Main's traffic was changed at 00:32 and the pictures were taken seconds after loading: look again before working on it
7. Flat windows (18); rivers a blue mirror with a white strip at the bank (18); new flats drawn as old tenements (18); road markings missing or stray (18)
8. The other sixteen classes: DEFECTS.md

Found besides, already in main: a building near a district's edge can wear another stone when the next district is loaded (its seed is its place in that district's list). Worked out from the data, not seen in the game.

Speed in the twelve districts: `handover/qa/SPEED.md` (main as it was at 01:30, 960 by 600). Mean 9.3 ms to draw a picture; the slowest view is George Square, 18.1. Later in the night Princes Street at 1280 by 800, on a very busy Mac, took 23 to 35 ms.
