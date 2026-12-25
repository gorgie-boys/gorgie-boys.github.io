NOT READY: not played. All five parts of the festival are switched on, but the full game has never been run with them (no game browser came free), and on the plain test page they cost more than the design allows.

# HANDOVER: mac/fringe

Job: more of the Fringe: flyerers and street performers where they would really be in August. Design: `handover/DESIGN.md`.

## State at this push

The branch holds the latest `main` (69ec5fc). On top of it: the core (`js/fest.js`), the five packages, and five short hooks in `js/fringe.js`.

To merge without a player seeing anything new: `export const ON = [];` near the top of `js/fest.js`. To leave out one part, take its id out of that list. The parts do not need one another.

## Built and switched on (seen on a plain test page only, not in the game)

- `acts1`: fire juggler on a tall unicycle (West Parliament Square), escape artist and silver statue (the Mound), magician (High Street), piper (the bandstand in West Princes Street Gardens).
- `acts2`: string quartet and a poet with a typewriter (Grassmarket), caricaturist (the Mound), five singers (Hunter Square), one-man band (George Square), silent disco tour (walks the High Street).
- `flyer`: people with flyers who step into your way, pitch, walk two steps with you and give up; the card of the show you took; six different shows give £10 once; paper on the ground and round the bins (not on a phone).
- `dress`: posters, flags, venue boards, box offices with queues, stalls that sell, two tents you can walk into on the Meadows, a ticket caravan, deckchairs, the bandstand's benches and banner.
- `play`: hide from police or rivals in an audience; a performer's circle you must not ride through; people who drift up and away; a murmur, claps and laughs near a crowd; one line the first time you come to a place; all six main places give £10 once.

All shows, venues, acts and people are invented. The six acts already on the High Street are as they were.

Address switches: `?oldfringe` (`js/fest.js` is not fetched: main's behaviour), `?fest=flyer` (that part and nothing else), `?packs=flyer,dress` or `?packs=all` (adds parts that are off), `?festmark` (a post at each place and pitch).

## Half done and switched off

Nothing is switched off. Left out: the queues do not move up; nothing steams over the soup; the steward and the bollards of the design were dropped.

## Where each thing is

Prompts are used with G (a button on a phone), on foot, not during a job. x and z are the game's own, for the console: `G.look(x, z, 0)`.

| place | address | x, z | what is there |
|---|---|---|---|
| The Mound | `?test&d=castle` | 140, -297 | escape artist, caricaturist, statue, four stalls, box office, people with flyers |
| West Parliament Square | `?test&d=castle` | 388, -45 | unicycle and fire |
| Grassmarket | `?test&d=castle` | 115, 166 | quartet, poet (78, 149), five stalls |
| The bandstand | `?test&d=castle` | -137, -199 | piper, benches with listeners |
| High Street | `?test&d=3_-2` | -26, 88 | magician (-8, 88), silent disco, two box offices, the six older acts |
| Hunter Square | `?test&d=3_-2` | 123, 98 | five singers |
| Bristo Square | `?test&d=3_-1` | 55, -92 | three stalls, two box offices, people with flyers |
| George Square garden | `?test&d=3_-1` | 56, 85 | one-man band, box office, deckchairs |
| The Meadows | `?test&d=3_-1` | -130, 245 | two tents: (-128, 283) and (-150, 236), caravan |
| St Andrew Square | `?test&d=3_-3` | -215, 288 | deckchairs, posters, venue board |
| George Street | `?test&d=2_-2` | 340, -294 | posters, venue board, people with flyers |

## Existing files touched

- `js/fringe.js`: (1) after the imports, `wider()`, which fetches `./fest.js` unless `?oldfringe`; (2) `initFringe` calls it; (3) `say`, (4) `use` and (5) `tickFringe` ask the festival first.

No other existing file of the game is changed. The save gains `SV.once.fringe`: `tip`, `badges`, `fly`, `seen`, `got`. Nothing is renamed or removed.

## New files

`js/fest.js` (core), `js/festacts1.js`, `js/festacts2.js`, `js/festdress.js`, `js/festflyer.js`, `js/festplay.js`: the publisher must add all six to the file list. `handover/*.jpg`: twelve pictures, ALL from the plain test page (the real map, people and festival code, plain blocks for houses). None is a picture of the game. The two older pictures of test posts are taken out.

## How it was tested, and the numbers

On the plain page, all five parts on together:
- castle, 3_-2, 3_-1, 3_-3 and 2_-2, and castle, 3_-2 and 3_-1 as a phone: every part loads; no page errors (3_-3 and 2_-2 were loaded before the last mend of the core, the rest after it); no act, prop, person with flyers or watcher's place in a building, on an open road or in a prop. The exceptions: the end of one row of railings in castle and in 3_-2 stands partly in a wall or the road (near 372, -71 in castle; -143, 111 in 3_-2), and one watcher's place touched the caricaturist's easel, which was then mended in the core (`aside`).
- The core's own script for one frame beside a place: 0.01 to 1.4 ms, the highest at the Grassmarket (0.8 to 1.4).

From the builders' own plain-page runs, each part by itself, before the parts were joined:
- `dress`: walks at 30, 60 and 120 pictures a second through its props (327 in 3_-1, 519 in 3_-2, 522 in castle as a phone): none through a thing, none stuck;
- `play`: with officers 10, 15 and 22 m behind you are hidden after 3.3 to 4.1 s and never grabbed; at 6 m you are grabbed. Two rivals 6 to 22 m behind give up at 3.3 s;
- `acts1`, `acts2`: each act looked at beat by beat; a coin taken; sound measured as nothing beyond its range. Nobody has listened to it.

Milliseconds a picture, plain page, castle, computer build, busy Mac, two turns each way, one after the other. This is NOT the game:

| where | `?oldfringe` | all on | people |
|---|---|---|---|
| the Mound | 6.0, 3.2 | 7.8, 5.9 | 89 to 154 |
| the quartet | 9.7, 8.6 | 15.2, 10.2 | 88 to 141 |
| the magician | 13.4, 6.7 | 16.1, 9.6 | 204 to 276 |
| West Parliament Square | 9.6, 5.2 | 15.2, 13.7 | 227 to 288 (317) |
| 500 m from every place | 6.3, 4.1 | 6.2, 4.4 | 30 to 29 |

The design allows 2 ms at a new place and 0.5 ms on the High Street. West Parliament Square is 5.6 and 8.5 ms over the old build, the quartet 5.5 and 1.7, the magician 2.7 and 2.9, the Mound 1.8 and 2.7. Away from the places the difference was -0.1 and +0.3 ms, inside the 0.5 allowed.

NOT done, because no game browser came free (the integrator queued from 05:07 to 05:25; the run made for this push: see the end of this section):
- `gb.py check` on this branch; page errors in the full game, on a computer or a phone;
- the frame time in the game, at the places or away from them;
- the G key, the prompts and the phone's buttons;
- the sound of anything by ear; Safari.

The run made for this push (`fringe/ship/ship3.py`: castle, castle with `?oldfringe`, the phone) queued from 05:27, about eleven others ahead of it, and had no browser when this was pushed.

## The independent judges, and what is still open

Each of the five parts was judged on the plain page and mended after it. `flyer`, `acts1`, `dress` and `play`: mended after judging, and not judged again since. `acts2` was judged; still open:
- (major) it has never been run in the real game; the list below says what to look at;
- (minor) if you arrive within 64 m already looking at the poet's chair or the sitter's stool, that person appears on it after about 0.8 s, in view;
- (minor) silent disco: far off, where the leader is the cheap crowd figure, the flag pole is only beside his hand.

Also open:
- the cost, above. If the game shows the same, cut in the design's order: the second row of a ring, the size of a ring, the queues, the paper, the flags. The silent disco's ten walkers are not counted in the core's cap of 90 people;
- one passer-by near the George Square deckchairs stood with her arms straight out in a test picture: look whether it happens in the game;
- towers, boards and huts can stand some metres apart in two neighbouring districts at the Mound, Bristo Square and the Grassmarket (the stalls do not).

## TO BE PLAYED

1. `?test&d=castle`, `?test&d=3_-2`, `?test&d=3_-1`, `?test&d=0_0` and `?test&lite&touch&d=castle`: no page errors.
2. `G.time(8)` at (388, -45), (116, 172), (136, -292) and far away (-380, 300) in castle, then the same with `?oldfringe`.
3. The Mound: from the escape artist's ring press G at the hat with a pound and without one; G at the statue's hat (he bows once, then not for 26 s).
4. The Mound, (137, -313): walk past at an ordinary pace. Three in black step into your way. G takes the flyer: the card comes up, and the prompt goes.
5. A stall, G: the pound goes, health comes up. A box office, G: it tells you what is on.
6. The Grassmarket poet, G "Ask for a poem": the card over the real screen. Then walk through the nearest pub door while it is up: the card must go.
7. Ride through a ring: the act stops, you are slowed, the hat refuses your coin for 20 s. Listen to the piper afterwards: he plays on.
8. With two rivals, then two officers, about 11 m behind, run into the row at (136, -305) and stand still for 2 s: "Lost in the crowd." and they turn away.
9. 3_-2: the box offices at (-71, 103) and (21, 85) stand clear of cafe tables, arches and shop doors; a bike gets through the street. Wait for the silent disco to stop (every 14 s).
10. 3_-1: walk into both tents: matting flat on the grass, dark enough inside, sitters on the benches.
11. The paper on the real setts near (390, -65) in castle: flat on the ground, no flicker.
12. The phone: the prompt button and the poem card against the thumb buttons. Safari: load, and the sound of each act by ear.

Scripts for most of this are in the team's work folder: `fringe/integ/wait.py` (all places) and `fringe/ship/ship3.py` (errors, frame time, coin, phone). Neither has run against the game, so expect faults in the scripts too.

## Questions for the lead

- Is the crowd at West Parliament Square worth its cost? That is for you to say once it is measured in the game.
- Module names to list in `js/tonight.js`: none; `js/fringe.js` fetches the core itself.
