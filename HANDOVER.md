NOT READY: the merged branch has not been played yet by its shipper: no game browser came in the time (list under "TO BE PLAYED"). No mend failed its check.

# HANDOVER: mac/play, how you move (round 1)

On `main` 69ec5fc. 12 files in `js/`; `index.html`, `sw.js` and `files.json` are main's own. No field of the save was changed, no library, no network call.
The merge of main brought only `credits.html`, `files.json` and `tools/SECOND_SESSION.md`: the code in `js/` is letter for letter the code of ad746d9, which was checked.
All physical numbers against the real ones: `handover/PHYSICS.md`.

How it was checked. An independent checker went through the fourteen mends below: none failed, nothing got worse. Three numbers in a row are 30, 60 and 120 steps a second.
"game" = the game itself in Gorgie (`?test&d=0_0&lite&small`) or the castle district; "plain page" = the game's own modules on a test page without the city.
The full build (`?test`) of this same code loaded with no page errors at 03:47. "Before" comes from the audits of `main`.
Not checked by anybody: the phone build and the thumbs, a gamepad, Safari and a real iPhone, a fight played to its end by hand, main and this branch side by side.

## The mends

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

Also in the branch, from the first mender. Measured by him in the game; NOT part of the independent check:

15. **No walking off by yourself after a stall** (179e847). Cause: a key let go while the page hung was never seen. `js/input.js`, `js/main.js`: held keys are forgotten after a gap of over 1 s or when the page is hidden.
    W down, page hung 1.5 s, key lost: 7.16 m in the next 3 s before, 0.12 m after; on the bike 15.09 m, then 9.14 m rolling to a stop.
16. **No black hole beside a wall** over the shoulder (bb9799d). Cause: the picture began up to 0.8 m from the lens. `js/camera.js`.
17. **You arrive facing a way you can walk** (3ff2f7e). Cause: the facing was chosen without railings and low walls. `js/game.js`. Murrayfield, W for 5 s: 1.16 m before, 13.23 after. Eight districts were walked, not all; Arthur's Seat was not.

## TO BE PLAYED

1. `?test`: loads with no page errors (the full build of the same code did at 03:47).
2. `?test&d=0_0&lite&small`: W and Shift, Space, B, ride, A for half a second (the bike stays turned), S (it stands a moment, then goes back), B at speed (brakes, then a jog). Hit a rival with the mouse, hold C as he swings (it should cost next to nothing).
3. `?test&d=0_0&lite&touch&small` at 844 by 390, touch: thumb up walks, let go stops; the same on the bike; thumb down brakes, stands about a third of a second, then goes back; the Block button guards.
4. Gorgie Road at a walk: people step aside, nobody blinks out; a man on a bench stops you and lets you by after a second or so.
5. `?test`, full quality, any corner where a bus turns, about 13 m ahead of it: the top leans AWAY from the bend, 2 degrees at most, wheels on the road.
6. Princes Street (`?test&d=3_-3`), five minutes: no vehicle inside the tram. Seen once on the plain page: 4.5 s inside its outline in 300 s at 60; not known whether main does it too.

## Still open

Found by the check, on main as well, not mended:
- **Backing off with S swings the bike round**, up to 103 degrees in 2.6 s. This is what happens after every wall, so it comes first. `js/bike.js`, `ride()`: with no key held and `b.v<-.1` the wanted turn must be 0; the sign is right for A and D.
- Water: at 45 degrees into a bank that runs slantwise you go on at 0.17 m/s only (main stops dead). `bank()` tries only x or z alone.
- Johnston Terrace, castle: a scripted ride stood still after 94 of 365 m and gave 28 thumps in 40 s; probably held against something, not proved.

Put off on purpose:
- **Hills cost nothing on foot** (major): 5.50 m/s up any slope is false, but rivals and police do not slow, so every chase and timed job on a hill would change. If wanted in round 2: `sp` times `cl(1-1.2*slope,.8,1.05)`, which leaves you 4.4 m/s against their 4.35 on the steepest. Play one chase in the castle district before keeping it.
- **Backwards and sideways as fast as forwards**: changes the balance of the fights. Decide after the cover mend is in: .62 backwards, .85 sideways, in first person or with the fists up.
- **Your punch in third person lands before the arm is out** (`js/body.js`: .15 to .22 and `me.p.t=.16`), and the first-person fist ends low and to the right (`js/body.js`, view: move the shoulders with the punch). Looks only: each needs a picture before and after.
- **A drop is not a fall**: 0.15 s for any height. Nobody has counted where the city has drops without a wall. Count them first.
- **Stopping from a run in 1.30 m** (12 to 8.5 m/s2 gives 1.82 m): a matter of feel in the hand, and it also moves how far a blow throws you.
- **The quick step aside** is 2.00, 2.10 and 2.15 m at 30, 60 and 120. `js/act.js`: `const v=12.57*(PL.dash+dt*.5)/.35` is the change worked out for it; not tried.

For whoever holds the file:
- `js/crew.js` line 54: a rival's cover starts again with every punch, so a held button never breaks it (up to 46 punches in a row). It should run out after its .55 s. This is the worst thing left in the fights.
- `js/crew.js` line 111: a man is thrown 9% further at 30 than at 120, so 7 punches of 9 land at 30. `const e=1-Math.exp(-dt*7);this.x+=this.kx*e/7;this.z+=this.kz*e/7;this.kx*=1-e;this.kz*=1-e;` (another name if `e` is taken).
- `js/hud.js`, the list of keys, after 'shove': `['block','KeyC','Guard (hold)'],` so that C is in the list and can be changed; then in `js/game.js` `hint()` `<kbd>C</kbd>` becomes `${key('block')}`.
- `js/jobs.js` `hint()` keeps the line ("Big Shug wants a word") even with a rival in your face, so the guard hint is not seen before the first job is done.

## Merging

`js/act.js, bike.js, body.js, camera.js, folk.js, game.js, input.js, main.js, traffic.js, tram.js` are changed on `mac/bugs` as well. Number 5 needs number 9. Part of number 12 (your own body not drawn when the lens is nearly in it) is in the commit of number 3.
