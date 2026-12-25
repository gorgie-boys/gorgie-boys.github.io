NOT READY: not played. No work of this branch has ever been sprayed in the real game: no game browser came free (26 minutes this time, 40 and 32 for the judges before). Neither judge nor the verifier passed it. List under "TO BE PLAYED".

# HANDOVER: mac/graffiti, several kinds of graffiti (round 1)

On `main` a659a5d (release 2). `index.html`, `sw.js` and `files.json` are main's own. No library, no network call. Merging was clean, no conflicts; `act.js` was changed on both sides and both sides are in it.
"Plain page" below = the game's own wall materials, `paint.js`, `designs.js`, `save.js` and `act.js`'s own `begin()` and `can()` on a test page: one wall, one strong lamp, no city, no people.

## What a player gets (switched on)

With the can out, **T** (a "Kind" button on a phone, right stick pressed on a pad) opens a small card and goes through the designs. A chalk guide shows on the wall where the work will go; hold **F** and it goes on.
Finished works stay on the wall after a reload (14 a district, 60 in all). With a job on, the can makes hearts as before.

1. **Heart**: as on main.
2. **Tag**, free from the start: JAMBOS, GORGIE, GBOYS in turn. 2 s, +£1.
3. **Throw-up**, after three streets claimed: GORGIE, JAMBOS, HEARTS in fat outlined letters, 3.4 by 1.2 m. 9 s, +£6.
4. **Stencil**, £20 in the Kit: 1874, a winged heart, Jambo the cat sitting proud. 3.5 s, +£3.
5. **Piece**, after the derby: HEARTS or GORGIE on a bare gable or railway wall, four holds of 30 s, +£40 at the end.
6. The rivals' scribbles vary: every second one far from you is done again as a tag or a throw-up (HIBEES, LEITH, HOOPS).
7. All paint, hearts too, now shows the joints and grain of the wall it is on.

`?oneheart` in the address turns all of it off (main's behaviour).

## Half done and switched off

- **Roller slogan** (GORGIE BOYS, MON THE HEARTS): its letters can run into each other; the H and E of HEARTS share an upright (picture 10). Off by one condition at the end of `js/g_letters.js`; `?roller` in the address shows it.
  To mend: keep a least gap between what neighbouring letters really paint, not between their boxes (`rollPlan`).

## Existing files touched

- `js/tonight.js`: `designs` added at the end of LIST.
- `js/save.js`: new fields `graf: []` and `kinds: null`; `THINGS` is exported. Nothing renamed or removed.
- `js/act.js`: `begin()` asks `hook.begin` and `hook.same`; `can()` uses `s.run`, `s.cost` and `s.done` when a kind sets them, else the heart's own code; the "Keep ... held" words name the kind.

## New files (all five must go into files.json)

`js/designs.js` (the list of kinds, the held spray, guide, card, reload, the rivals' variety, the wall's relief in the paint), `js/strokefont.js`, `js/g_letters.js`, `js/g_stencil.js`, `js/g_piece.js`.
Name for `js/tonight.js`: `designs` (already in the list; it loads the other four).

## How it was tested, and the numbers

After main a659a5d was merged in, plain page only:
- All 129 modules but `main.js` load, no page errors, `PLUG.dead` empty, with the job on and with `?oneheart`; with `?oneheart` no kind is registered and `act.js` has no hook.
- The seven places in `paint.js`'s shader that `designs.js` changes are each still there exactly once.
- Tag, throw-up and stencil sprayed on tenement stone, rock-faced stone, brick or render, and tag and throw-up on the phone build (the piece was not sprayed again); a tag let go, T to Stencil, F makes a stencil; a locked kind paints nothing and says why; in a job T says a job wants a heart. No errors.
- With the roller switched off: picking it gives a heart; an old save without the new fields loads with its money, heart and paint kept; a save that holds a roller work loads too, and the can falls back to the heart.

NOT run at all on the merged branch: `gb.py check`, the player run, the `?oneheart` run, the phone run, and the frame time against `?oneheart`. The 0.5 ms limit is therefore NOT checked.
From earlier in the night: the core builder's game run (07:02, before either merge) loaded Gorgie with no page errors, showed the card, the lock words and T working, and sprayed nothing. Its first job, with a tag chosen, did not end in 200 s; the verifier traced that to the test script, not to the game.

## What the judges found, and what is still open

Two judges: FAIL and FAIL. The verifier after the mends: NOT PASSED. Of its 18 points 15 are gone on the plain page (joints through the paint, the cat's face, the 8 of 1874, runs, guide, order on the card, change of kind, words when locked), one was no fault in the sun, one is mended by reading only (5 below), one is open (1 below). Points 2 and the roller's letters are new. Open:
1. MAJOR: nothing has been seen in play (below).
2. On smooth tenement stone the level joints that cross the paint show as thin PALE lines over the white and the maroon, while the wall's own joints are dark (picture 1; also in the tag, picture 3). Seen under the test page's one lamp; look at it in the game's light first. It cannot be switched off by itself: the same code gives the paint its wall.
3. Maroon looks nearly black on the plain page. A heart in the game's sun on main is a clear maroon; not seen with the new paint shader.
4. In the tag JAMBOS the M and B touch.
5. Watching folk are taken in faster by a big work (`heat`): by reading only.

## TO BE PLAYED

One script does 1 to 6 in one browser, twelve minutes at most, and prints as it goes: `work/graffiti/ship/run.py` in the team's folder (its steps are in `steps.py`; they have never run). By hand:
1. `?test&d=0_0`, Q for the can, facing a tenement wall 2 to 3 m off on Wardlaw Street. T to Tag: chalk guide on the stone. Hold F 2 s: JAMBOS, +£1. Look from 2 m and from over the street: maroon, joints dark and not pale.
2. Console: `for(let i=0;i<3;i++)G.SV.hearts.push({st:'T'+i,k:'zz',x:9e3,z:9e3,y:1.5,nx:0,nz:1,sz:1.5});G.SV.own.stencil=1;G.SV.done.derby=1`. "New design" is said. Throw-up: hold F 9 s, +£6. Stencil three times: 1874, winged heart, the cat, +£3 each.
3. Piece: stand 3 m from the gable at x 133, z 216. Four holds of 30 s, +£40 once, at the end. No guide on walls with windows.
4. Same spot, same browser: `G.time(8)` with the can out, against `?test&d=0_0&oneheart`: within 0.5 ms. With `?oneheart` F makes a heart, T does nothing.
5. `?test&lite&touch&small` as a phone: Kind button, then the big button held: a tag. Nothing overlaps.
6. No `?test`: new game, spray a tag, reload, Carry on: it is on the wall.
7. With Tag chosen, play the first job: F paints a heart over the shutter and the job ends. This one matters most: it is the first thing a new player does.
8. Spray a throw-up with somebody watching: you are seen, the police come, you can run and come back and finish it.
9. A minute after the start: the rivals' new tags and throw-ups about the district look right, and the first job's shutter is as on main.
10. `G.errors` none and `PLUG.dead` empty throughout.

## Pictures (`handover/`): all from the plain page, none from the game; taken on main f1a1590, just before release 2 was merged

1 throw-up on tenement stone (the pale joints), 2 on brick, 3 tag and 1874, 4 the cat and 1874 on render, 5 from across the road, 6 the rivals', 7 a tag on the phone build, 8 the chalk guide, 9 a finished piece (made before the paint took the wall's relief), 10 the roller slogan that is switched off.
