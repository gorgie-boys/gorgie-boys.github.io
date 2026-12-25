NOT READY: the whole festival is switched off (`ON = []` in `js/fest.js`), because this joined tree (online release 720f942 plus the last mends) was never loaded in the full game. A player notices nothing.

# HANDOVER: mac/fringe

Job: more of the Fringe: flyerers and street performers where they would really be in August. Design: `handover/DESIGN.md`.

## State at this commit

**What a player notices: nothing.** `ON` in `js/fest.js` is empty. The older High Street acts of the online game are as they were. `js/fringe.js` still fetches `js/fest.js`, which then stops at once. That too was only read in the code, not loaded in the full game with `ON` empty.

ON: nothing.

OFF, ready to be tried first: the Mound, the Grassmarket and the bandstand. They were played in the full game at 95b26bf, before the online release was merged in and before the last mends (chain, flags, unicycle, statue's hat, the toast, the lists `OPEN` and `SHUT`). Nobody has played them since. **To switch them on: `ON = ['acts1', 'acts2', 'dress', 'flyer', 'play']`.** `OPEN` and `SHUT` beside it then give a player these three places only, without the statue, and nothing on a phone. `?packs=all` shows every place and act now, on a phone too.

- The Mound: escape artist, caricaturist, stalls, box office, posters, bunting, people with flyers.
- The Grassmarket: quartet, poet, stalls. Measure it again: best of five 23.3 against 22.9 ms, but the middle value was 30.1 against 25.6 ms.
- The bandstand: piper, benches, banner. Sound never heard, cost never measured.
- At all three: the hats, hiding in an audience (never tried with real pursuers there), the ring you must not ride through.

OFF, with more to do:
- West Parliament Square: about 6 ms a picture dearer than without in the full game (23.7 against 17.7 ms, best of five), not thinned; the unicyclist's jump, now half a second, still looks stiff in the air.
- the silver statue: his coin hat hung in the air in the full game. The mend is not proved.
- the High Street and Hunter Square: no whole show watched, no story job played there with the festival on.
- Bristo Square, George Square, the Meadows, St Andrew Square, George Street: never seen in the full game. In both tents the mast stands between door and stage, and no performer was seen in the big one.
- phones: never run.

Seen in the full game (branch at 95b26bf, 1280x800, castle with everything on, castle with `?oldfringe`, part of 3_-2): no page errors; a flyer taken, a badge bought, a poem typed, the hat with and without a pound, a walk and a ride through a ring. Cost, best of five, with and without: the Mound 13.0 and 13.1 ms, the quartet 23.3 and 22.9 ms, on a busy Mac; the middle values were 1.1 and 4.5 ms dearer.

Mended since, seen on the plain page only: the chain is dark steel, thinner and closer to him; no string of flags where any flag would hang less than 2.6 m above the ground, two metres to either side included (the fault was a terrace edge with a drop of 2.1 m on the Mound); "Lost in the crowd." only when somebody is after you; the unicycle and the statue's hat as above.

**The one run that decides**, with `ON` filled as above, `?test&d=castle`: no page errors; the Mound at (156, -285): no flags at face height; the escape artist's chain; `G.time(8)` at (136, -292) and (116, 172) against `?oldfringe`; one story job that starts or ends in castle; then 3_-2 loads without errors (the Mound and the Grassmarket reach into it). After it: a saved game from before (without `test`) loads with its money and jobs; the phone page `?lite&touch&small` at 844 by 390 loads.

What follows was written before that run in the full game; where it differs, the lines above hold.

## The five packages

- `acts1`: fire juggler on a tall unicycle (West Parliament Square, Bristo Square), escape artist and silver statue (the Mound), magician (High Street), piper (the bandstand in West Princes Street Gardens).
- `acts2`: string quartet and a poet with a typewriter (Grassmarket; a quartet in St Andrew Square too), caricaturist (the Mound, Bristo Square), five singers (Hunter Square), one-man band (George Square), silent disco tour (walks the High Street).
- `flyer`: people with flyers who step into your way, pitch, walk two steps with you and give up; the card of the show you took; six different shows give £10 once; paper on the ground and round the bins (not on a phone).
- `dress`: posters on both faces of railings and boards, flags, venue boards, box offices with queues, stalls that sell, two tents you can walk into on the Meadows, a ticket caravan, deckchairs, the bandstand's benches and banner. It also reprints the posters of the older High Street drums and boards in the same style.
- `play`: hide from police or rivals in an audience; a performer's circle you must not ride through; people who drift up and away; a murmur, claps and laughs near a crowd; one line the first time you come to a place; all six main places give £10 once.

All shows, venues, acts and people are invented. The six acts already on the High Street are as they were.

Address switches: `?packs=all` or `?packs=flyer,dress` (adds parts that are off), `?fest=flyer` (that part and nothing else), `?oldfringe` (`js/fest.js` is not even fetched), `?festmark` (a post at each place and pitch).

Left out of the design: the queues do not move up; nothing steams over the soup; no steward and no bollards; no flags in St Andrew Square.

## Still open, worst first

1. (major) Never run in the full game. Unproved there: page errors, a saved game loading, the High Street story jobs, Gorgie (0_0), a real police chase into a crowd, the real bike at a circle, sound by ear, the phone, Safari, frame times. See TO BE PLAYED.
2. (major) The cost at the places. Plain page, best of 5, milliseconds a picture, `?oldfringe` then festival, two pairs some minutes apart on a busy Mac:

| place | pair 1 | pair 2 | triangles | people |
|---|---|---|---|---|
| West Parliament Square | 9.9 to 18.0 | 6.3 to 17.8 | 462,000 to 723,000 | 180 to 234 |
| the Mound | 7.4 to 10.6 | 5.5 to 8.4 | 403,000 to 532,000 | 89 to 112 |
| the quartet | 10.8 to 15.3 | 11.0 to 12.9 | 434,000 to 558,000 | 88 to 104 |
| the magician | 12.3 to 12.1 | 9.4 to 15.3 | 489,000 to 612,000 | 193 to 245 |
| far from every place | 6.8 to 7.3 | 6.1 to 6.2 | the same | the same |

   Of that, script: West Parliament Square 0.6-0.9 to 3.9-4.4 ms, the Mound 0.4-0.6 to 1.5-2.3 ms. West Parliament Square needs work first. The phone is undecided: one pair showed no rise, the other did (Mound 4.9 to 10.1, West Parliament Square 7.0 to 10.1).
3. (major, `flyer`) Of three people with flyers at the Mound, the one who talks to you is still the plain far-off figure at 1.6 m: blurred face, arms hanging, nothing held out (`handover/flyerers-fault.jpg`). Seen in every run. `pose()` in `js/festflyer.js` skips such figures. Cause not proved: either all ten places for whole bodies are taken and `js/folk.js` (lines 219 and 220) never gives one back for somebody nearer, or the body is not loaded yet and `lend()` (line 43) returns without one. A phone gives only three people whole bodies, so expect it more there.
4. (minor, `acts1`) The acts draw their lines at random with no memory: in one walk the magician said the same line three times, and the escape artist ended two shows running with the same one. `patter()` in `js/fest.js` does it right.
5. (minor, `acts1`, `dress`) 18 stiff lines in `js/festacts1.js` without contractions ("And that is why I do not own a bike lock."), and one in `js/festdress.js` line 408 ("That is £... You have £...").
6. (minor, core, phone) 5 of 11 watchers are the same woman in different clothes: `js/few.js` loads six bodies for a phone district. Mend: never the same body twice in one group or side by side.
7. (minor) If you arrive within 64 m already looking at the poet's chair or the sitter's stool, that person appears on it after about 0.8 s, in view.
8. (minor) The end of one row of railings in castle (near 372, -71) and in 3_-2 (near -143, 111) stands partly in a wall or the road; towers, boards and huts can stand some metres apart in two neighbouring districts.

## Where each thing is

Prompts are used with G (a button on a phone), on foot, not during a job. x and z are the game's own, for the console: `G.look(x, z, 0)`.

| place | address | x, z | what is there |
|---|---|---|---|
| The Mound | `?test&packs=all&d=castle` | 140, -297 | escape artist, caricaturist, statue, four stalls, box office, people with flyers |
| West Parliament Square | `?test&packs=all&d=castle` | 388, -45 | unicycle and fire |
| Grassmarket | `?test&packs=all&d=castle` | 115, 166 | quartet, poet (78, 149), five stalls |
| The bandstand | `?test&packs=all&d=castle` | -137, -199 | piper, benches with listeners |
| High Street | `?test&packs=all&d=3_-2` | -26, 88 | magician (-8, 88), silent disco, two box offices, the six older acts |
| Hunter Square | `?test&packs=all&d=3_-2` | 123, 98 | five singers |
| Bristo Square | `?test&packs=all&d=3_-1` | 55, -92 | three stalls, two box offices, people with flyers |
| George Square garden | `?test&packs=all&d=3_-1` | 56, 85 | one-man band, box office, deckchairs |
| The Meadows | `?test&packs=all&d=3_-1` | -130, 245 | two tents: (-128, 283) and (-150, 236), caravan |
| St Andrew Square | `?test&packs=all&d=3_-3` | -215, 288 | deckchairs, posters, venue board |
| George Street | `?test&packs=all&d=2_-2` | 340, -294 | posters, venue board, people with flyers |

## Existing files touched

- `js/fringe.js`: (1) after the imports, `wider()`, which fetches `./fest.js` unless `?oldfringe`; (2) `initFringe` calls it; (3) `say`, (4) `use` and (5) `tickFringe` ask the festival first. With `ON` empty none of the last three finds anything to ask.

No other existing file of the game is changed. With the festival on, the save gains `SV.once.fringe`: `tip`, `badges`, `fly`, `seen`, `got`. Nothing is renamed or removed.

## New files

`js/fest.js` (core), `js/festacts1.js`, `js/festacts2.js`, `js/festdress.js`, `js/festflyer.js`, `js/festplay.js`: the publisher must add all six to the file list. `handover/*.jpg`: twelve pictures, ALL from the plain test page (the real map, people and festival code, plain blocks for houses). None is a picture of the game.

## How it was tested, and the numbers

- After main f1a1590 was merged in, on the plain page: castle, 3_-2 and castle as a phone with `?packs=all`: all six files load, `js/fringe.js` loads, every act is built, no page errors. Castle with nothing asked for: no act, no place, no errors.
- All seven files pass a syntax check.
- Before the merge, same page: 3_-1, 2_-2 and 3_-3 as well, no page errors; 77 lines on a walk and a run past ten people with flyers, no line twice; 90 s beside the caricaturist and the quartet, no line twice; 88 to 90 people within 20 m of the acts in Bristo Square.
- From the builders' own runs of single parts: walks at 30, 60 and 120 pictures a second through the props of `dress` (327 in 3_-1, 519 in 3_-2, 522 in castle as a phone), none through a thing, none stuck; `play` with officers 10, 15 and 22 m behind: hidden after 3.3 to 4.1 s; at 6 m you are grabbed.

NOT done: `gb.py check`, the run as a player, the run with `?oldfringe`, the phone and the frame time in the full game. One script for all of it (`fringe/ship7/run.py`) joined the queue for the one game browser at 07:07 with five runs ahead of it and had no browser when this was pushed. The verifier before it waited 1300 s for nothing.

## The independent judges

Each part was judged by itself and mended, then two judges looked at the whole on the plain page and it was mended again. The verifier then passed 14 of 18 points; not passed: never played, the cost, repeated lines (half mended), stiff lines (half mended). It found the fault of the person with flyers. All of it is in "Still open".

## TO BE PLAYED

All with `packs=all` in the address.

1. `?test&packs=all&d=castle`, then `d=3_-2`, `d=3_-1`, `d=0_0`, then `?test&lite&touch&packs=all&d=castle`: no page errors. `?packs=all` without `test`: an old save loads with its money and jobs.
2. `G.time(8)` at (388, -45), (116, 172), (136, -292) and far away (-380, 300) in castle, then the same with `?oldfringe`.
3. The Mound: from the escape artist's ring press G at the hat with a pound and without one; G at the statue's hat (he bows once, then not for 26 s).
4. The Mound, (137, -313): walk past at an ordinary pace. Three in black step into your way. G takes the flyer: the card comes up, and the prompt goes. Look at the one who talks (Still open 3).
5. A stall, G: the pound goes, health comes up. A box office, G: it tells you what is on.
6. The Grassmarket poet, G "Ask for a poem": the card over the real screen. Then walk through the nearest pub door while it is up: the card must go.
7. Ride through a ring: the act stops, you are slowed, the hat refuses your coin for 20 s. Listen to the piper afterwards: he plays on.
8. With two rivals, then two officers, about 11 m behind, run into the row at (136, -305) and stand still for 2 s: "Lost in the crowd." and they turn away.
9. 3_-2: the box offices at (-71, 103) and (21, 85) stand clear of cafe tables, arches and shop doors; a bike gets through the street; the story jobs on the High Street still start and end. Wait for the silent disco to stop (every 14 s).
10. 3_-1: walk into both tents: matting flat on the grass, dark enough inside, sitters on the benches.
11. The paper on the real setts near (390, -65) in castle: flat on the ground, no flicker.
12. The phone: the prompt button and the poem card against the thumb buttons. Safari: load, and the sound of each act by ear.

The team's script for one run of points 1 to 4 is `fringe/ship7/run.py` in its work folder.

## Questions for the lead

- Is the crowd at West Parliament Square worth its cost? If not, cut in the design's order: the second row of a ring, the size of a ring, the queues, the paper, the flags.
- Module names to list in `js/tonight.js`: none; `js/fringe.js` fetches the core itself.
