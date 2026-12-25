NOT READY: nothing to merge. All four changes of round 2 were taken out again, because they were not verified in the game; the game files here are the same as main's (bf194bb, release 4).

# HANDOVER: mac/qa, the look of the city (round 2, 25 December)

## Fixes so far

None. The owner will notice no difference from main.

Round 1's five looks are on main since release 3 (720f942), but by way of mac/look, which mended them and wrote the water anew. They did not come from this branch.

Round 2 made four commits. The independent verifier waited 31 minutes for a game browser, got none, and passed none of the four.
The verdict on each is NOT PROVEN. That is not "proved wrong". Three of them were photographed in the game by the people who made them; the verifier judged those pictures, the code and sums.

| change | commit | taken out by | file | what the pictures show | why it is not in |
|---|---|---|---|---|---|
| river-bank: water lies between grass banks and river walls | 9478083 | 862f888 | js/world.js | Plainly better at Murrayfield and Lochend: no white strip, no navy blue. Pair here: `handover/qa/river-bank-before.jpg`, `-after.jpg` (Baird Drive) | No check in other districts, no time, no phone. At Baird Drive the new bank is lighter and yellower than the lawn, with a hard edge. Lochend and Stockbridge still mirror a pale, blotchy sky. Never seen: The Shore, Dean Village, Holyrood's ponds, a district border |
| lawn-worn: dry and worn patches, shaded lawns lighter | dade7d8 | dc5a16b | js/world.js | Plainly better in Greenside Row: mean colour of the bank 32,36,21 to 50,55,32, near-black pixels 33 to 5 per cent. Pair: `lawn-worn-before.jpg`, `-after.jpg`. No visible change in 0_0 | Same. Black streaks upper left in Greenside Row are in both pictures. By sums a hill does not turn brown (strong earth on 2.8 per cent of a lawn); not seen |
| day-windows: calmer rooms by day | e47a26d | e2cab07 | js/world.js, js/kit.js | A small change: lit yellow pixels in the left block of Gorgie Road 1.10 to 0.00 per cent. Pair: `day-windows-before.jpg`, `-after.jpg` | Same. Main has its own version since release 3 |
| stone-palette: one stone a terrace, brown-red brick | 28889f7 | 5d4d830 | js/stone.js | This exact version was never seen in the game, so there is no pair | Nothing left to merge: put on top of main it gives main's js/stone.js byte for byte |

About the pairs: the "before" of river-bank and lawn-worn is main 25c80a3; the "after" holds the other round 2 changes too, and a paving change that was never committed. The day-windows pair is one frame with the old and the new numbers.

Speed, all of round 2 together with that paving, old shaders against new in one run: Baird Drive 13.3 and 13.3 ms, Albion Road 20.2 and 21.0, Gorgie Road 16.7 and 18.9, Leith Walk at London Road 13.9 and 17.6. The last two are over the 0.5 ms allowed. The paving is the suspect; not proved. Nobody timed the committed changes without it.

## What is worth bringing back

1. **lawn-worn**: nothing on main covers it. `git revert dc5a16b` meets one conflict (the line of M.grass also held a piece of river-bank). Each of its eight small edits still finds its place exactly once in main's js/world.js, so it can be put in by hand from `git show dade7d8`.
2. **river-bank**: main still has the white strip. But the river team has its own answer (js/water.js, rivers and canal at their own level, with banks; not on main). Take one, not both. `git revert 862f888` meets one conflict: main's new water colour; keep main's colour.
3. day-windows: leave it. Main's version does the same; two conflicts. stone-palette: leave it, main has it.

## Checked for this push

- The branch holds the latest main (bf194bb). `git diff origin/main` shows only this file and `handover/qa/`.
- No file the game uses differs from main (js, data, pictures, sound, index.html, sw.js, files.json: no difference), so the game here is release 4 as it is online.
- NOT run for this push: the load check of the game, a player in 0_0, the phone build. The one game browser was taken for the whole of the wait (11:24 to 11:33); the run was then ended. Such a run would test main, not this branch.

## TO BE PLAYED (only if lawn-worn or river-bank comes back)

x, z and yaw are the game's own.

1. lawn-worn. `?test&d=3_-3`, Greenside Row (244.1, 185.8, -1.65): the bank green with straw patches, not black. `?test&d=castle` and `?test&d=4_-2`: Castle Rock and Holyrood Park must not turn brown.
2. river-bank. `?test&d=murrayfield`, Baird Drive (-284.4, 236.9, -.44) and (-154.1, -258.6, 2.51); `?test&d=easter-road`, Lochend (235.4, 85.2, -2.72): no white strip, no step at the bank. Then `?test&d=5_-6` (The Shore), `?test&d=2_-3` (Stockbridge), `?test&d=4_-2` (Holyrood's ponds), and walk along the river over a district border: no gap, no step in the water.
3. Time of a picture, main against the change in the same run, 0_0 Gorgie Road (38.6, 81.9, 2.09) and 3_-3 Leith Walk (334.6, -160.7, 2.43): not more than 0.5 ms.
4. After each: no page errors in 0_0, on the phone build too (`?test&lite&touch`).

The verifier's script `verify2_run.py` is written for this and has never run.

## Still open, worst first (sum of harm in the pictures of main 25c80a3, from DEFECTS.md)

1. Stone wrong for the place (58): much changed on main by release 3, the 19 places not photographed again. Known to be left: Leith Walk at London Road is blue-black in the shade
2. Pavements and roads one smeared tone, no slab joints or kerb (32). A change was tried and looks plainly better; the first version is the suspect for 2 to 4 ms more a picture, a cheaper one has never run
3. Grass, banks and yards one even lawn; the docks and a cemetery drawn as parks (30)
4. Stone blotchy, no courses to be read (26)
5. Landmarks wrong or missing: the Tron Kirk has no spire, a cottage stands at Haymarket, no Queen Victoria at the Foot of the Walk (24)
6. Main streets nearly empty (23): the pictures were taken seconds after loading; look again before working on it
7. Flat windows (18); a white strip at the river bank and water that climbs its bank (18, the colour is mended); new flats drawn as old tenements (18); road markings missing or stray (18)
8. The other classes: `handover/qa/DEFECTS.md`

The table of defects is of a main four releases old. The most useful next step is to take the same 72 pictures of today's main and strike out what is gone.

Speed in the twelve districts: `handover/qa/SPEED.md` (main 25c80a3, 960 by 600). Mean 9.3 ms to draw a picture; the slowest view is George Square, 18.1, and nobody has found out why. Not timed again since.
