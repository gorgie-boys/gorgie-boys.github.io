NOT READY: this state of the branch (main release 5 with the round 2 mends on top) has not been played: no game browser came free in 25 minutes. No defect is known that stops it; the list is under "TO BE PLAYED".

# HANDOVER: mac/graffiti, several kinds of graffiti (round 2)

Holds `main` 7bb2497 (release 5). `main` already has round 1 of this work; what this branch adds to it is three files: `js/designs.js`, `js/g_piece.js`, `js/g_stencil.js`.
`index.html`, `sw.js`, `files.json` are main's own. No library, no network call.

**Why it is worth playing soon: the game that is online has the faults below.** The worst: a £40 piece under the rail bridge on Wheatfield Road reads FARTS, because the bridge's pier hides the H. This branch mends it.

"Plain page" below = the game's own wall materials, `paint.js`, `act.js` and these modules on a test page: one wall, one lamp, no city.

## What a player gets (switched on)

As in round 1: with the can out **T** ("Design" on a phone) goes through heart, tag, bubble writing, stencil (£20 in the Kit), piece (after the derby). New in this branch:

1. A piece only goes on a wall with nothing in front of it: no pier, garden wall, bins or parked car within 1.3 m. Elsewhere no chalk plan shows and F says "It wants a bare wall, nothing on it."
2. Every mark the rivals had on the walls at the start (they were in a typeface) is done again by hand, same place and word, in three hands and with four endings.
3. Tags end in a flick, an arrow, three dots or two lines. The G and B of GBOYS stand apart.
4. A heart sprayed over your own work comes back over it after a reload, not under it.
5. Words go beside a rain pipe where there is wall for it, not behind it.
6. Joints stay dark under the paint, with no white sparks along them; the edge of the coat is thinner.
7. The chalk guide can be read on pale walls.
8. Stencils: overspray in round droplets of many sizes; a small round eye for Jambo.
9. A tag worries folk who are watching less than a heart does, a piece or bubble writing more.
10. When the oldest of your works is dropped (14 a district, 60 in all) the game says so, once a visit.

`?oneheart` in the address turns all of it off.

## Half done and switched off

- **Roller slogan**: letters can run into each other. Off by one condition at the end of `js/g_letters.js`; `?roller` shows it. Unchanged since round 1.

## Existing files touched, against main 7bb2497

- `js/designs.js`: rivals' marks by hand (`tickMarks`), hearts over works (`heartsOver`), rain pipes (`pipesOn`), tag endings, guide, heat, works put back in one go, the wall's picture taken without shadows.
- `js/g_piece.js`: `clear`, `lands`, `hidden`: is the wall bare and in plain view.
- `js/g_stencil.js`: droplets, the cat's eye.
- `HANDOVER.md`, `handover/`.

`js/act.js`, `js/save.js`, `js/tonight.js`, `js/g_letters.js`, `js/strokefont.js` are the same as main's. Main's own words are kept (Bubble writing, Design, no words on a locked design).

New files: none that main does not have. Names for `js/tonight.js`: none to add (`designs` is there).

## How it was tested, and the numbers

On this merged state:
- Plain page: five kinds register, nothing in `PLUG.dead`; seven tags, three stencils and one bubble writing sprayed on stone, brick, harl and shutter; a heart over the bubble writing goes on (+£1); saved, reloaded; no page errors.
- By reading: the eight places in `paint.js` that `designs.js` changes are each there exactly once; every name the five modules import exists in main's files.
- NOT run: `gb.py check`, a player run in Gorgie, `?oneheart`, the phone, and the frame time against `?oneheart` (limit 0.5 ms). All five are in one script that waited 25 minutes for the browser and did not get it (below).

Before release 5 was merged in:
- Real game, Gorgie, 11:08, one commit or two before the last code: 17 rivals' marks all by hand, no page errors, a tag (2.7 s, +£1), bubble writing (9.8 s, +£6), a heart over it (+£5). `PLUG.dead` empty.
- Plain page, the real bridge walls of Gorgie: places with stone in front that a piece accepted: 18 before, 0 now; walls with a place for one: 54 before, 37 now. At the judge's place: refused now.
- Heart over bubble writing and over a tag after a reload, full and phone build: over the word, whole (the heart was put into the save by the test).

## What the judges found, and what is still open

Two judges, round 2: FAIL and FAIL, on the version before the mends above. The verifier after the mends: NOT PASSED, with no blocker or major defect found again; the reason is that nobody has seen it in the real game.
Open:
1. MAJOR, proof and not a defect: the last code has not been seen in the real game.
2. Minor: with `?test` the first two seconds show the old typed HIBEES on the Kebabs Express shutter, then the new one. From a normal start the title screen may hide it: not timed.
3. Minor: a stencil can lie half on a window's stone surround (picture 6). In shade, maroon on red sandstone is hard to read.
4. Minor: a half-done tag, stencil or bubble writing is lost on a reload. A half-done piece is kept.
5. Minor: in dry paint, from 1.3 m, a faint upright step where two sheets meet.
6. Minor: in the tag JAMBOS the foot of the B still touches the M. It reads as JAMBOS.
7. Not looked at: the Castle, your own paint on a real shutter, the chalk guide on shop glass, a person's shadow falling on fresh paint.

## TO BE PLAYED (one browser, about ten minutes)

`work/graffiti/ship3/run.py` in the team's folder does 1 to 5 (but not Murieston Crescent in 3) and prints as it goes; the script itself has never run. By hand:
1. `?test&d=0_0`: no page errors, `PLUG.dead` empty. The rivals' marks are by hand and can be read.
2. Unlock: `for(let i=0;i<3;i++)G.SV.hearts.push({st:'T'+i,k:'zz',x:9e3,z:9e3,y:1.5,nx:0,nz:1,sz:1.5});G.SV.own.stencil=1;G.SV.done.derby=1`. Tag, stencil and bubble writing on Wheatfield Terrace.
3. Piece: `G.look(-265.99,-46.53,.5066,0)`, can out: no chalk plan, and F says it wants a bare wall. Hold D until a plan shows; four holds of F; step back 8 m: it must read HEARTS.
   `G.look(325.5,-257.2,-1.909,0)` and `G.look(335.9,-270.9,1.294,0)` (Murieston Crescent): no plan behind the corner.
4. `?test&d=0_0&oneheart`: F makes a heart, T does nothing, no errors. `G.time(8)` at one spot with and without `?oneheart`: within 0.5 ms.
5. `?test&lite&touch&small` as a phone: Design button, then Spray held: a tag. No errors.
6. No `?test`: bubble writing at x -250.2, z -54.2, a heart over it, reload, Carry on, wait 30 s: the heart lies over a whole GORGIE.
7. `?test&d=castle&lite&touch`: tag, bubble writing, stencil.

## Pictures (`handover/`)

From the real game, before release 5 was merged in: 1 a rival's mark by hand, 2 a tag beside a pipe, 3 bubble writing, 4 a heart over it, 5 the phone (before the pipe rule and the "Design" label), 6 the stencil half on a window surround (open, no. 3).
From the plain page: 7 tags on brick, 8 stencils on a shutter, 9 a heart over bubble writing after a reload, 10 a piece clear of a pier and bins (a thin pole is let be). 7 and 8 are of this merged state.
