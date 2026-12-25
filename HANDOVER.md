NOT READY: not played since main f1a1590 was merged in: no game browser came free in 25 minutes (list under "TO BE PLAYED"). Every mend in it passed its independent check before the merge.

# HANDOVER: mac/play, how everything moves (rounds 1 and 2)

On `main` f1a1590. Changed against it: 12 files in `js/` (act, bike, body, bump, camera, folk, game, input, main, traffic, tram, walk) and this handover; `index.html`, `sw.js` and `files.json` are main's own.
No field of the save was changed, no library, no network call. All physical numbers against the real ones: `handover/PHYSICS.md`.

How it was checked. Two independent checks: round 1 (numbers 1 to 14) and round 2 (numbers 18 to 30, at b403314). No mend failed, nothing measured came out worse than main. Both were made BEFORE main f1a1590 was merged in.
Three numbers in a row are 30, 60 and 120 steps a second. "game" = the game itself; "plain page" = the game's own modules on a test page without the city; "engine" = the same modules in the Mac's bare JavaScript engine, no browser.
"Before" is main as it was before these mends, measured with the same rig or taken from the audits. "(builder)" = the builder's own number, read by the checker and not repeated.
After the merge (no game browser came free, so nothing below is the game itself): all 125 modules parse; 124 load on a plain page with no page errors (`main.js` is the page's own); in the engine the feet (falls, seven banks, hills, stairs, jump, step aside),
the bike (backing off a wall, braking) and the traffic (Gorgie, Princes Street, real roads) give the numbers of the check again.
Not checked by anybody: a gamepad, Safari and a real iPhone, the tram with real traffic behind it, a car in a bend by eye, main and this branch side by side.

## Round 1

1. **Walls and water** (b189ecb). Notice: against a wall your feet stop; along the canal you walk on instead of sticking to the bank.
   Cause: a wall stopped you but not your speed, and one wet step undid the whole step. `js/bump.js`: `halted()` and `bank()`, new. `js/act.js`: calls them in `player()`.
   Square to a wall 2.70 m/s and 2.56 steps a second before; 0 and 0 after (game). Bank at 20 degrees: stuck after 0.76 m before; 1.49, 1.45, 1.44 m/s after, never in the water (game).
2. **Breath** (dde31a8). Notice: out of breath you jog two seconds, then run again; no stutter.
   Cause: running was allowed again the moment breath was over 2, so it went on and off. `js/act.js`: once empty it must come back to 35 first.
   On and off 14.6, 29.3, 58.6 times a second before; 11, 12, 12 changes in a minute after, mean 4.76, 4.75, 4.75 m/s (game).
3. **Fists** (1cf97b9). Notice: your fists come up at once when a rival squares up, even with a half-made heart behind you, and that heart can still be finished. You hit as fast on a slow phone as on a Mac.
   Cause: a dropped heart held your hands for ten seconds; the wait between punches and the pause of a blow were counted in pictures. `js/act.js`, `js/body.js`, `js/game.js`.
   Hands up after 10.03 s before, 0.03 s after; the heart goes on from 0.236 to 0.299 (game). Button held 3 s: 6, 8, 8 punches landed before; 7, 9, 9 in one test after and 9, 9, 9 in another. Pause of a blow 57, 43, 43 ms before, 38 at all three after.
4. **Guard key** (b7f956d). Notice: hold C to guard, as well as the right mouse button. Needed on a trackpad.
   Cause: there was no key. `js/act.js`, `js/input.js` (the setting "tap" works too), `js/game.js` (the hint).
   A blow of 10 costs 10 open and 1.2 with C held (game, real key).
5. **Off the bike** (ad746d9; needs number 9). Notice: B at speed brakes first, then you step off at a jog; B again jumps off at once.
   Cause: getting off set the speed to 0 in one picture. `js/game.js`: `getOff()`, `stepOff()`.
   From 8.4 m/s: 0 in one picture before; off after .867, .867, .858 s and 4.97, 5.14, 5.20 m, then on foot at 3.0 to 3.1 m/s after (game).
6. **Steering** (e59e9b1). Notice: turn with A or D and the bike stays turned; the view comes round with it.
   Cause: the bike steered back to where you looked as soon as the key was let go. `js/bike.js`.
   A for 1 s at 6 m/s, what is left of the turn 1.6 to 2 s later: none (-0.7 degrees) before; 64.3, 64.1, 63.8 degrees after, view 63.5, 63.3, 63.1 (game). With no key it still steers to the view.
7. **Hills** (1b6b82f). Notice: no shake and no rattle of steps downhill; a kerb thumps once for each wheel.
   Cause: a slope counted as a kerb in every picture. `js/bike.js`: only a step between the wheels counts.
   The Mound down on W: 426 of 490, 850 of 979, 1706 of 1957 pictures shaken before; 0 of 480, 959, 1918 after (game, castle district). A kerb: 0 to 9 thumps before, 2 after, at 3, 6 and 12 m/s.
8. **Scrape** (d09f8b3). Notice: clip a wall or a parked car and you scrape along it; ride square into one and you hear it.
   Cause: any touch over 12 degrees stopped the bike dead, in silence. `js/bike.js`.
   8 m/s at 15, 20, 25 degrees: 0 before; 6.1 to 6.25, 4.2 to 4.5, 2.6 to 2.85 m/s left after (game). From about 27 degrees still over the bars. 24 rides at random: never in a house or a car, never stuck.
9. **Brakes** (ff6d267). Notice: S stops the bike and holds it a moment before you walk it back.
   Cause: reverse began in the same picture as the stop. `js/bike.js`.
   Stands .033, .017, .017 s before; .367, .367, .358 s after (game).
10. **People are solid** (a7cef6a). Notice: people step out of your way at a human pace, nobody is ridden through, nobody blinks out in front of you, and passing close no longer slows the bike. Somebody on a bench stops you.
    Cause: people had no body, slid aside at up to 5 m/s, and were not drawn within 1.3 m of your eye. `js/folk.js`.
    Bike straight at a man: 0.05 m (through him) before, 0.80 m and no speed lost after. Bike past at 0.95 m, 8 m/s: 4.4 before, 8.0 after. On foot: nearest 0.62 m, he moves 0.57 m (1.4 before). Hidden only within 0.6 m of your eye. Checked on the plain page; its mender walked 60 s along Gorgie Road in the game.
11. **Waiting at the kerb** (ee7f812). Notice: people wait for the green man, as long on a fast screen as on a slow one.
    Cause: the wait was counted in pictures. `js/folk.js`.
    80, 40, 20 s at a light and 14, 7, 3.5 s at a side street before; 95 s and 12 s at all three after (plain page).
12. **The lens** (11b9fa2). Notice: over the shoulder the camera never swings through the wall behind you.
    Cause: it was eased in after the wall instead of put before it, and never came nearer than half a metre. `js/camera.js`; your own body is not drawn when the lens is nearly in it (`js/body.js`).
    Behind the wall for up to 533 ms in a turn before; 0 pictures in 27 turns after (plain page).
13. **The tram** (a173d59). Notice: it pulls away and brakes like sixty tonnes, stops for people and vehicles on its rails, and comes in to the platform while you wait on it. People crossing look out for it.
    Cause: its speed was set, not driven, and it saw only you. `js/tram.js`, `js/walk.js`.
    Pulls away at 3.15 m/s2 before, 1.1 after. Brakes for you at up to 21.6 m/s2, on and off, before; 3.0 at most after. Stops 3.1 m short of you from 16 m; from 12 m it hits you at 3.8 m/s, from 8 m at 6.2 (plain page; pulling away and the platform also in the game).
14. **Weight of cars and buses** (6f18f67). Notice: the nose dips as they brake, the top leans out of a bend, a bus takes its time, the brake lamps no longer flicker.
    Cause: the dip was set anew in every picture; there was no lean; a bus was driven as a car. `js/traffic.js`.
    Nose jumps up to 7.3 and 10.1 cm in a picture before, 0.68 after. Lean 0 before, 2.05 degrees at most after. Lamps 9 to 12 changes a minute before, 4.3 to 6.6 after. No vehicle through another (plain page; not seen by eye).

From the first mender, measured by him in the game; not part of the independent check:

15. **No walking off by yourself after a stall** (179e847). Cause: a key let go while the page hung was never seen. `js/input.js`, `js/main.js`: held keys are forgotten after a gap of over 1 s or when the page is hidden.
    W down, page hung 1.5 s, key lost: 7.16 m in the next 3 s before, 0.12 m after; on the bike 15.09 m, then 9.14 m rolling to a stop.
16. **No black hole beside a wall** over the shoulder (bb9799d). Cause: the picture began up to 0.8 m from the lens. `js/camera.js`.
17. **You arrive facing a way you can walk** (3ff2f7e). Cause: the facing was chosen without railings and low walls. `js/game.js`. Murrayfield, W for 5 s: 1.16 m before, 13.23 after. Eight districts were walked, not all; Arthur's Seat was not.

## Round 2

18. **A drop is a fall** (f95c94d). Notice: step off a height and you fall, with a thump at the bottom; steps and the rows of a stand are walked down as before.
    Cause: your height was eased to the ground in 0.15 s whatever the drop. `js/bump.js`: `fallen()`, called from `halted()`. `js/camera.js`: over the shoulder a fall is seen whole.
    1, 2, 3 m: 0 s in the air before; .467 .467 .458, .667 .650 .642, .800 .783 .783 s after (engine). Castle district, 3.9 m: .900 .883 .883 s (game). No health is lost.
19. **Any bank** (1f6e4e1). Notice: along any canal or river edge you walk on, whichever way the bank runs.
    Cause: only the two directions of the map grid were tried. `js/bump.js`: `bank()` asks in a ring round you where the water lies.
    Seven banks met at 20 and 45 degrees: 0 to .02 m/s before; 1.93 to 2.54 and 1.32 to 1.91 after (engine); never in the water.
20. **Hills are felt on foot** (6c87e43). Notice: a tenth slower up a steep one, a touch quicker down; not while a job is on.
    Cause: no slope counted. `js/bump.js`: `climb()`. `js/act.js`: used in `player()`.
    5.50 m/s everywhere before; Cockburn Street up 4.94 to 5.03, down 5.58 to 5.72, the Mound up 4.96 to 5.24 after (game). A Casual runs 4.9, an officer 4.6: you still get away uphill.
21. **The quick step aside** (ad71198) is as long on every screen. Cause: its speed was summed from the end of each step. `js/act.js`.
    2.060 2.095 2.183 m before, 2.095 2.100 2.099 after (engine).
22. **The lens on raised ground** (152ef16). Notice: over the shoulder the camera stays above the floor you stand on. Cause: it was kept above the ground under the floor. `js/camera.js`.
    1.06 to 1.68 m under the floor before (builder); .22 m or more above it in 16 of 16 directions at two places after (game).
23. **S after a wall backs the bike straight out** (1f06114). Cause: rolling back it still steered to where you look, the wrong way round. `js/bike.js`. A and D still turn it.
    S for 2.6 s: swung round 103.8 101.6 100.5 degrees before (engine), .1 .1 .1 after (game, at a shop front).
24. **Your punch lands with your arm out**, over the shoulder (e571e0e). Cause: the arm began at the click, .29 of its reach behind. `js/body.js`.
    The arm at the blow (1 = straight): -.29 -.26 -.23 before, .89 .96 .91 after.
25. **The screen tells you how to guard** (1428462). Notice: with a rival within 4 m it says guard, step aside, hit, before the first job and during one, until you have done guard and step three times each.
    Cause: the job's line always came first. `js/game.js`: `hint()`. Seen in the game with an empty save: "C / Right mouse Guard as he swings, Left mouse Hit him".
26. **In your own eyes your fist reaches the man** (83df1ae). Cause: the shoulders stayed where they were and the arm was too short. `js/body.js`: `view()`.
    Fist at the blow 59% across, 78% down, .49 m in front before; 51%, 60%, .75 m after (builder). Both hands photographed in the check: in the middle, no inside of the sleeve.
27. **Cars and buses take a tight bend smoothly** (c55b079). Notice: no flick of the tail, no spinning on the spot; they slow down for it.
    Cause: the back axle looked back over one piece of road only, and nothing slowed for a bend. `js/traffic.js`: `c.pv` is the last five pieces, `bends()` and `slow()` are new.
    Fastest turn, rad/s: Gorgie 1.67 2.80 5.31 before, .92 1.04 1.05 after; Princes Street 4.21 4.03 4.03 before, 1.25 1.31 1.34 after (engine, real roads).
28. **Ride hard into somebody who cannot step aside** (a bench, a post) and you go over the handlebars; slowly, you stop as before (b403314). Cause: 8 m/s became 0 in one picture and you sat upright. `js/folk.js`.
    4 m/s: stopped. 5, 8, 12 m/s: 3, 10.7, 26.8 health, up after 2.6 to 3.1 s (builder). Whoever can walk still steps aside.
29. **A driver who stopped for you takes a moment** before he drives on (616ae97). Cause: he pulled away as soon as you were clear. `js/traffic.js`: `c.gd`.
    .35 .37 .34 s before, 1.13 1.17 1.14 after; a bus .52 before, 1.30 after (engine).
30. **Cars keep their distance behind a moving tram** (136b41d). Cause: they took it for a parked car. `js/traffic.js`.
    Hardest braking behind something at a tram's speed: 4.2 to 8.5 m/s2 before, 0 to 2.7 after (engine). Not seen with the tram itself.

What round 2 costs, all of it known and kept:
- Over 4.5 m/s on the bike you come off for anybody posted (bus stop, pub door, steward), on the pavement too: 3 to 27 health and 2.6 to 3.1 s on the ground.
- While a rival is within 4 m the job's own line is hidden until guard and step have each been done three times.
- Vehicles creep round the tightest bends of Princes Street at 1.2 m/s: mean speed there 4.92 to 4.52 m/s, stuck over 10 s .6 to .9% of the time with ten people crossing (builder); no loss in the checker's three runs.
- A kerb at a run costs 2.4% of your speed for a moment (.13 m).

## TO BE PLAYED

1. `?test`: loads with no page errors.
2. `?test&d=0_0&lite&small`: W and Shift, Space, B, ride, B at speed (it brakes, then a jog); a rival: he comes, the screen says how to guard, hit him with the mouse till he runs. No page errors.
3. `?test&lite&touch&small`, touch, 844 by 390: thumb up walks, let go stops, the same on the bike. No page errors.
4. The first job (Big Shug) from its start, on the merged code: main changed how the first rival comes and what the screen says; within 4 m of him this branch's guard line stands in place of main's "Hit him before he hits you".

## Still open

- **Backwards and sideways as fast as forwards** (2.70 m/s; real 1.3 to 1.8 and 1.8 to 2.2). The mend of a rival's cover in `js/crew.js` is not in yet, and slower backing off would make the first fight harder, which is the owner's own complaint. Later: .62 backwards, .85 sideways.
- **A square kerb over 5.4 m/s throws you over the bars** (17 health at 8.5 m/s). Realistic and hinted at, but it meets every ride on to a pavement. To soften it: `js/bump.js`, `hazards()`, `if(v>5.4)` to `if(v>7)`. Taste: a question for the owner.
- **Stopping from a run in 1.30 m** (real 1.8 to 2.2): quick feet answer the hand, and the number also moves how far a blow throws you.
- **The bike pulls away about twice as fast as a real one**: jobs timed on the bike would get about half a second harder at each start.
- **The bike's easings as exponentials**: stopping distance would go from 5.95, 6.15, 6.25 to 6.02, 6.15, 6.22 m (sum). Too little gained to touch it.
- **The way out of a traffic jam** that drives one vehicle through the others in plain view (`js/traffic.js`, `c.gh`): it never happened in 540 s of simulation.
- **People waiting at tram stops** stand on the pavement, not on the platform (`js/walk.js`, `K.locate`), and anybody in the road within 1.63 m of the middle of the track stops the tram (`js/tram.js`, `see()`).
- A fall of 3.9 m costs no health, and on the bike a height is still no fall (`js/bike.js` eases to the ground at 22 a second).
- W held with the bike's nose at a shop front: it scrapes along the wall at .3 to 1.3 m/s instead of stopping or going round. Main does the same.
- A bank met at 70 degrees still holds you (.07 m/s).
- Walking UP a ledge or a garden wall is still an ease of about .2 s whatever its height.

For whoever holds the file:
- FIRST. `js/crew.js` line 54, `Fan.hit`: a rival's cover starts again with every punch, so a held button never breaks it. `{this.cv=.55;this.q=0;` to `{if(!(this.cv>0))this.cv=.55;this.q=0;`. This is the worst thing left in the fights.
- `js/rivals.js`, the same fault in the Top Boy (needs the one above): `if(k.guard&&f.p.stag<.25` to `if(k.guard&&!(f.cv>0)&&f.p.stag<.25`.
- `js/crew.js` line 111: a punch throws a man 9% further at 30 pictures than at 120. `const e9=1-Math.exp(-dt*7);this.x+=this.kx*e9/7;this.z+=this.kz*e9/7;this.kx*=1-e9;this.kz*=1-e9;`
- `js/crew.js` and `js/rivals.js`, 12 places: `sp*=.8`, `*=.7`, `*=.85` once a picture; right is `sp*=Math.pow(.8,dt*60)` and so on.
- `js/hud.js`, the list of keys, after 'shove': `['block','KeyC','Guard (hold)'],` so that C is in the list and can be changed; then in `js/game.js` `hint()` `<kbd>C</kbd>` becomes `${key('block')}`.

## Merging

How main f1a1590 was merged, where both had changed one line: `js/bike.js` keeps this branch's test for a kerb (only a step between the wheels counts; it covers main's mend for slopes); `js/folk.js` takes main's `dt` for the waits at the kerb and keeps this branch's times;
`js/traffic.js` has both (main's `x.fy` stands before the springs); `js/tram.js` keeps this branch's `see()`, which already stops the tram behind a car, a cab or a bus. Everything else of main's is in as it was.
Number 5 needs number 9. Part of number 12 (your own body not drawn when the lens is nearly in it) is in the commit of number 3. To take out number 29 and number 27, take out 29 (616ae97) first.
