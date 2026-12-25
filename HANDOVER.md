NOT READY: not played since main (release 1, f1a1590) was merged in: no game browser came free in 25 minutes (list under "TO BE PLAYED"). No mend in it failed its check.

# HANDOVER: mac/fixes, what the judges found wrong in 25c80a3

Holds main f1a1590. Against main it changes seven files in `js/` (`atlas.js`, `game.js`, `map.js`, `pubs.js`, `rider.js`, `scenes.js`, `touch.js`) and `ui.css`.
`index.html`, `sw.js` and `files.json` are main's own. No field of the save renamed or removed; one added (`SV.once.pint`). No library, no network call.

How it was checked. An independent verifier went through the mends at bfc1a59, BEFORE this merge: 18 passed, 2 were held because nobody had seen them in the game.
Both held ones are taken out (see "Taken out"). "game" = seen in the whole game; "plain page" = the game's own modules on a page without the city.
The verifier passed three of them partly on the mender's logged run and the code, not on his own eyes: the first pint, the hands on the bike, Tam's wall.

The merge. Conflicts in five files. `crew.js`, `jobs.js` and `missions.js` are now letter for letter main's: main already holds this team's first-fight and rivals mends in a newer form.
`touch.js` and `ui.css` hold both sides, joined by hand. 
After the merge, on a plain page in Chrome: all 124 modules but `main.js` load with no error; `main.js` passes a syntax check. On the phone page (844 by 390) the figures, the menu words,
the answers, the map's buttons, the hint on the bike and Credits measure the same as before the merge, no errors. The game itself, with its streets, has NOT been loaded since the merge.

## The mends that are new to main (15)

1. **A drawn map, never a blank sheet** (6c0e1df, `js/atlas.js`). Fault: pressing M early showed bare paper.
   Cause: the sheet was painted over while the drawing of the whole city was unfinished, and in play nothing worked on finishing it.
   Tested: game, castle, M at the start of play: drawn in the first picture. Phone map too.
2. **The map opens without freezing** (2d8468d, `js/atlas.js`, `js/map.js`). Fault: a long freeze on M.
   Cause: the nearest street was looked up for 2,697 pieces of road before asking if anything was won there (429 ms, now 0 to 6), and every closed path was measured again (1,772 ms, now 68; plain page).
   Tested: game: map up 214 ms after M; longest gaps 283 and 300 ms on a loaded Mac. Main was not measured beside it.
3. **One number of streets** (e98444c, `js/atlas.js`). Fault: the corner and the map gave different counts.
   Cause: one counts a district, the other every district of that name (25 places are like that). Now the map gives the corner's number, then the whole place.
   Tested: game, castle: "0 of 6 streets" and "0 of 6 streets here, 12 in the whole of it".
4. **Every pub on both maps** (6b7c02d, `js/atlas.js`, `js/map.js`). Fault: no pubs on the paper map or the little map; in the street view only those you had passed.
   Now a pint glass for each of the 433, thinned out when far off; the name on hover or press; the nearest one pulses when you are hurt.
   Tested: game: both maps, the key, hover, press, the nearest ringed at 30 health. Not seen: the glass turning maroon after a pint.
5. **Nobody walks through the closing picture** (3d9b312, `js/scenes.js`). HALF a mend. Fault: a passer-by between the two of you.
   Now whoever is coming your way stops 3 to 8 m short and waits. Tested: four walkers sent through: in the way in 393 and 308 of 481 pictures before, 0 and 0 after; one scene in the game, clear.
   Not mended: somebody already standing behind the pair can be held there.
6. **A hurt player is always served** (12b9d32, `js/pubs.js`). Fault: a pub could turn you away while hurt: five minutes a pub, after a third pint, in a fight, or for the scarf by Easter Road.
   Now health under 100 and the price in your pocket goes past all four. Tested: game: poured, health 100; four in a row (mender). Not played: a rival waiting at the door; Easter Road only on a plain page.
7. **You are told a pint heals** (5eca5f7, `js/pubs.js`). Fault: nothing said so. Now said once in a save, in the first quiet moment after you are hurt. Tested: game, twice; not said again (mender, game).
8. **Every pub has a door you can reach** (5a066d0, `js/pubs.js`). Fault: 15 pubs had no door, 13 had their shutters down, 1 stood in a lane too narrow to enter.
   Cause: no shopfront is built where the wall is short or the house is of another kind. Tested: game, a shuttered pub, health 40 to 100; plain page, all 109 pubs of four districts can be walked away from.
   Two pubs lie past the edge of the drawn city (The Woodhall Arms, Cramond Inn). The 15 have no sign over the door.
9. **The first pint is one film** (148bafe, `js/pubs.js`). Fault: two films talking over each other. Cause: the count of pints went up at the start of the bar film, which set off the other. It goes up when the glass is empty.
   Tested: game (mender's log) and the code.
10. **Hands on the handlebar** (153694b, `js/rider.js`): one of the owner's own complaints. Fault: wrists wrung, fingers through the bar, no cuffs, a collar poking up when you look over your shoulder.
    Cause: the whole palm-down turn (82 and 84 degrees) was put on the wrist alone; now 41 and 41, 42 and 42, wrist and forearm. Fingers now run 25 to 27 mm from the middle of a 19 mm grip (12 to 13 before).
    Tested: game (mender's pictures: down, left, braking, third person, getting off). Left: a speck of pale trim at the right cuff in sunlight.
11. **Phone: the figures clear of the menu words** (6097198, `ui.css`). MAJOR 1 of the judge. Cause: the line had no limit to its width. Tested: game and the Safari engine, sideways and upright, also with the longest figures.
12. **Phone: words a thumb high** (cbee7b6, `ui.css`). Fault: pause rows 28.6 points high, 5.9 between yes and no. Now 44 and 19.3. Tested: game; a press between the answers does nothing.
    Price: the maroon band is 180 points high, 148 before; Picture and Your season moved to the left, under the figures.
13. **Phone: the first page** (0a4577f, `ui.css`). Fault: small print 6 points high. Never under 12 now; Credits is 65 by 50 to the finger. Tested: game and the Safari engine.
14. **Phone: the hint gives way to the button** (6fa28b7, `js/touch.js`, `ui.css`). Fault: on the bike the hint lay half under "Talk to". Tested: game: hidden beside Shug, back after riding off.
15. **Your heart stays on top of the green** (bfc1a59, `js/game.js`). Fault: on Carry on, the green tag lay over your saved heart. Cause: hearts were put back before the tag was drawn; the two calls change places.
    Tested: game, a real reload: heart on top, the job goes on. The holes in the heart are another fault: see below.

Already in main in a newer form, nothing left of them here: c517019 (your eyes go round to the job), 4f1680f (the first fight), 3d1dc0f (the rivals always turn up).

## Taken out: never seen in the game, no fault found in either

- 61443ce: a claim on Gorgie Road West or East coloured on the little map (undone in d33c6a5). The fault is real and still there.
- 0033dca: the officer holds your arm instead of standing with his fists up (undone in 488428e). The fault is real and still there.
To put one back: revert its revert, then play it.

## Found by the judges and NOT mended here

This list comes from the menders' and the verifier's notes; the copy of the judge's report given for this file broke off after the two majors.
1. MAJOR 2: **after a reload your heart comes back full of holes** and the green shows through (`handover/8-NOT-MENDED-heart-with-holes.jpg`; 55 of 100 parts bare by a model of the paint).
   Cause: every twelfth dab is saved and only those are put back. Mended on mac/real (db8df27, `js/claims.js`): put the two online together.
2. The officer who has caught you stands with his fists up (0033dca, above). In the angry stance his head also turns away from you while he holds you.
3. The west and east ends of Gorgie Road stay uncoloured on the little map (61443ce, above).
4. A speech bubble can lie over the job panel: `js/hud.js` lets it down to 110 units, the panel ends at about 183. By the code and the judge's picture.
5. The title does not say that a job was half done when you left (`js/back.js`).
6. Credits on the first page does nothing until the game has loaded (`js/hud.js`; main too).
7. A person already behind the pair when a scene starts can be held in the picture. A way to mend it, not built: take away whoever is within 2.2 m of the line between the two while he is outside the picture.
8. One gap of 300 to 400 ms about 1.4 s after M, under the paper: two shaders are built when the street view beneath widens its lens.
Not tried by anybody: a real iPhone; 30 and 120 pictures a second for the first job; the hands on the bike and the big map in the Safari engine.

## TO BE PLAYED

1. `gb.py check` (not run on this branch by the verifier either), then `?test&d=0_0&small` as a player: walk, sprint, M, then on the bike look down, left, right, brake, get off. `errors()` empty.
2. The phone, `?test&lite&touch&small`, 844 by 390: pause (sideways and upright), map and a spot on it, the bike beside Shug, his talk, "I'm in". `errors()` empty.
3. Milliseconds a picture against main in the same run, `?test&d=0_0&small`: `G.time(8)`.
4. Hurt, with a rival chasing you within 16 m, G at a pub door: a pint is poured and he is waiting when you come out.
5. Tam's "Hold the wall": nine rivals sent, nine come.

## Pictures in handover/

1 hands on the bar. 2 pubs on the map. 3 the phone's pause page. 4 the phone's answers. 5 the hint gone under the button. 6 a shuttered pub that serves. 7 the first fight's hint. 8 NOT mended: the heart with holes.
All were taken before this merge.
