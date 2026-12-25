NOT READY: not played. All thirteen kinds are built and switched on and the branch holds the latest main, but nobody has seen them in the full game: no game browser came in the time.

# HANDOVER: mac/missions

Job: more variety in the jobs: ten new kinds of side job and three street events, each opening like a film. The design is `handover/DESIGN.md`. This push is the framework and all five packages together.

"The plain page" below means a test page with the game's own modules and people over grey walls. It is not the city, and it does not run `game.js`. Everything called tested was tested there, unless it says otherwise.

## Finished and switched on, working on the plain page

Thirteen kinds. People in the street stand on the map like any giver; calls and events come by themselves after 90 seconds of quiet roaming in a district, once the first story job is done, and then every two and a half to four and a half minutes. Every one opens as a film and ends on a closing shot with its last line.

| kind | who | what you do | package |
|---|---|---|---|
| clues | a call from Auld Tam | three places from three clues, no marker | core |
| paper | The Paper Wifie, a shop | ride past eight doors (six on a phone) and lob a paper at each | wheels |
| sprint | Skid, the main road | race him round the block, five chalked gates | wheels |
| supper | The Chippy | run a fish supper to a door before it is cold; two lads want a chip | hot |
| pie | Pie Davie | walk a pie and a hot cup to a mate in the queue; running spills it | hot |
| stencil | Rhona | five small stencilled hearts with nobody watching | quiet |
| tail | a call from Wee Isla | follow a rival tagger 14 to 34 m back, stand still when he looks | quiet |
| sweep | Deek, an event | the polis come down your street: get out of sight and stay there | quiet |
| mate | Wee Gav, an event | he is cornered two streets off: get there, see them off | feet |
| escort | Scarf Rab | walk the scarf seller to the ground, keep the scarves | feet |
| tagger | Wee Isla, an event | stop a crew before they finish their word, then a heart over it | feet |
| photo | a call from Auld Tam | find the chalk ring, photograph the rival tag | eye |
| banner | The Banner Man | tie a banner along a wall or railing, keep two lads off the first knot | eye |

`?noside` in the address turns all of it off; so does `?plain`, with the other add-ons.

## Half done and switched off

Nothing. To switch a package off, take its name out of the list `ON` near the top of `js/side.js`: `wheels`, `hot`, `quiet`, `feet`, `eye`.

## Existing files touched (against main)

- `js/tonight.js`: `'side'` added at the end of `LIST`.
- `js/jobs.js`, `here()`: `.concat(X.side||[])` at its end, so that people with side jobs are givers like any other.
- `js/jobs.js`, `offer(j)`: `beats:j.beats` added to the options of `talk`. Story jobs have no `beats`, so they should be filmed as before (read in the code, not played).

Not touched: `game.js`, `hud.js`, `missions.js`, `scenes.js`, `save.js`, `polis.js`. When it loads, `side.js` adds one entry, `side`, to the exported `TYPES` of `missions.js` and functions to `ticks` and `always` in `js/plug.js`.

The save: one new field, `best.side`. Nothing renamed or removed. An old save starts without it; a new game empties it.

## New files

- `js/side.js`: the framework (people and kinds, places from the district's data, the films, the run, rivals who are put back on a nearer corner when stuck, the scheduler). Since the last push: `ON` holds the five packages; a giver whose body has not loaded no longer keeps the others off the street; `G.SD.show()` clears away the same giver first.
- `js/sidelines.js`: the core's own kind, `clues`, and its words.
- `js/side_wheels.js`, `js/side_hot.js`, `js/side_quiet.js`, `js/side_feet.js`, `js/side_eye.js`: the packages.
- `newlines.json`: 205 new lines, text only, for whoever records voices. The game does not read it.
- `handover/*.jpg`: twelve pictures, all from the plain page.

## How it was tested, and the numbers

Plain page, all five packages on together:

- Opening film to the choice and into the run: all thirteen in 0_0; eight in 4_-5; three as a phone.
- Run, pay and filmed last word, with a script moving the player: clues, supper, pie, mate, escort, tagger, photo, banner, sweep and tail in 0_0 and in 4_-5; supper, mate and tagger as a phone. The rivals were sent off by the script, not beaten in a fight.
- paper, sprint and stencil: their runs were not repeated with everything on. Alone, a rider who only holds W won 12 races of 12; paper and stencil were last won by their builders' own test players, before the last mends.
- Each kind begun, left after 4 seconds and the next begun: no lock, arm pose, prop or rival left behind.
- Places are found for all thirteen in 0_0, 4_-5 and -3_-1. arthurs-seat has too few for clues and paper; those two do not come there.
- No page errors in 0_0, 4_-5 and -3_-1. With `?noside`: no kinds, no people, no save field, no job type.
- Cost away from any job: the add-on functions take under 0.001 ms a frame, 0.003 ms beside a giver. This is the script alone; the picture's own cost was not measured.
- Standing still loses every kind that was tried that way; rivals who started 45 m and 110 m off reached a player who stood still in 8 and 9 seconds.

NOT run: `gb.py check`, the full game with the jobs on, the full game with `?noside`, the phone build, frame time with the picture drawn, a real fight, real thumbs, Safari.

## Pictures (plain page, not the city)

1 to 4: Tam's call, the choice, a place found, his last word. 5: the fish supper from the opening to the last word. 6: the pie. 7: the chalk of the race. 8: a paper thrown. 9: the man to tail, going past you. 10: Gav cornered. 11: the polis coming down your street. 12: the closing shot along the banner. The maroon doors on bare walls are drawn by the test page.

## What the independent judges found, and what is still open

- wheels, hot, feet: judged, faults mended, the mends seen by the same team on the plain page only. No second judging.
- quiet: judged; no fault known now, but never seen in the city: the stencilled heart on real stone, whether the chosen walls look right, spraying with F while folk pass, being lifted in the sweep, the sweep's film with parked cars about.
- eye: judged; never seen in the city: the print on real stone, the banner on real walls and railings, the carrying and tying poses, a real fight at the knot, the map opened with the camera up.
- eye, small: in Gorgie and Leith Walk the banner goes on garden walls and railings, since neither has a bridge parapet in its data. A bridge comes first where there is one; not tried in such a district.
- eye, small: 1 chalk ring of 60 in 4_-5 lies partly over the kerb.
- hot, to be judged by a player: walking only just gets the supper there warm (0.08 to 0.14 left), and one stolen handful then loses it.
- feet, to be judged by a player: the escort may be too easy for somebody who hits well. The third lot of rivals on the longest walk was never met in a run.
- wheels, to be judged by a player: the race in 0_0 may be on the easy side.
- core: picking places for a call can take up to 73 ms in one frame, just before the phone goes.

## TO BE PLAYED

Console handles with `?test`: `G.SD.show('paper',2)` puts a giver out and returns [x,z]; `G.SD.ring('tail',3)` makes a call or an event come; `G.SD.force('supper',5)` starts a run without its film. The number is a seed: if there is no place, try the next. G is "next line" and "yes"; hold X leaves a job.

1. `?test&d=0_0`: it loads with no page errors. `G.SD.kinds()` lists thirteen.
2. The same page, with real keys, film to last word: `show` for paper, sprint, supper, pie, stencil, escort, banner; `ring` for clues, tail, sweep, mate, tagger, photo. Look for: faces clear of walls and traffic, the cut-away showing what the job is about, the camera, sound and controls normal afterwards.
3. Fists, for real: mate, escort, tagger, and the two lads at the banner's first knot.
4. F at a wall: stencil (stop while somebody can see you) and the heart over the word in tagger.
5. On the bike among traffic: paper, and sprint in 4_-5 (`G.SD.force('sprint',6)`), where the tram lines are.
6. Stand still in sweep: lifted, the cells, and out again with no job and no polis left.
7. `?test&lite&touch&small&d=0_0` and `d=4_-5`: supper, tagger, paper (Bell must not waste papers, Throw shows near a door), photo.
8. `?test&noside&d=0_0` against `?test&d=0_0`, same spot away from the givers: `G.time(8)` within 0.5 ms; Shug's first job opens as it does on main.
9. Without `?test`, on a saved game: everything is still there, and the first call comes after about 90 seconds of quiet roaming.
10. In Safari or its engine: one opening film, one closing shot, the photograph.

The team's work folder has one script, `ship/built.py`, that does items 1, 8, part of 7 and as many kinds of item 2 as fit in twelve minutes.

## Questions for the lead

- `js/tonight.js` needs one new name, `'side'`; it is already in the list on this branch. The packages need no names there: `side.js` loads them itself.
- `files.json` was not touched, as agreed: the seven new modules (`js/side.js`, `js/sidelines.js`, `js/side_*.js`) want adding when it is stamped.
- Who plays the list above? Until somebody has, this should not go online. If only some of it can be played, leave only those packages in `ON`.
