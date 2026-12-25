READY

Why: three small mends, each seen in this very build in Safari's engine, no page errors (Gorgie and the castle district, 25 December, 05:47);
the load check in Chrome is clean (05:50); the latest main is in. **It does not cure the owner's main complaint:** see below.

# mac/lines: the grey lines "in the corners"

On main 69ec5fc. Three small mends are in. **The largest cause of the owner's complaint, the pairs of thin lines up the corners of
houses, is NOT mended here:** its mend (a9bc1fc) failed the independent check and is taken out again. See "Still open", 1.

## What is in

1. **Corner stones (long and short stones at the corners of stone houses).**
   He will notice: no dark dashed groove up the edge; the stones close round the corner.
   Cause: the stones of the two walls each stopped at the edge of their own wall, 35 mm short of each other.
   Change: `js/facade.js`, `quoins`: the stones run on round the corner by their own depth.
   Proven: this build beside main at the same spot in Gorgie, Safari's engine (picture). The groove is gone. A thin light broken line still runs up
   the very edge of the stones: that is "Still open", 1, which the groove used to swallow.
   The checker's PASS was for these stones with a9bc1fc in and a joint of 7 mm between them. That joint only suited the smaller lap of a9bc1fc:
   with main's lap it is filled up and the joints go patchy (plain page, right-hand pair of pictures). So the joint is main's 12 mm again.
2. **Bay windows.**
   He will notice: no short dark strokes at the corners of every bay, at each storey.
   Cause: sills, lintels and bands of the bay's three faces did not meet at its corners.
   Change: `js/facade.js`, `bayWin`: they run on by the depth they need to meet, and back to the wall behind.
   Proven: this build beside main, Gorgie Road, Safari's engine (picture): no strokes at any storey. The checker passed it too, with a9bc1fc in.
3. **The church by Victoria Terrace.**
   He will notice: no loose slanting line in the sky beside the roof.
   Cause: the coping of the gable had a front and a top and no back.
   Change: `js/mile.js`: a back to the gable at both ends.
   Proven: the mender's picture before and after; seen again in this build from Castlehill, Safari's engine: joined to the roof, no loose line.
   The gable at the other end was seen from Johnston Terrace, from its front only: nothing loose there.

Nothing else differs from main: `js/pack.js` is main's again. The message of the revert (b361c4d) names the commit it takes back with wrong
last figures; the commit meant is a9bc1fc.

## Taken out: a9bc1fc

It stopped the walls' upright sides lapping over each other. The pairs of lines at corners did go (seen at Gorgie, Muirhouse and Leith), but main
does not have these new ones: where two lengths of wall lie in one plane the map leaves up to 8 mm between them, and the lap was what hid it.
- Leith, `?test&d=4_-5`, `G.look(-262.97,-444.18,2.848,.1)`: a bright white line up a brick wall above a door.
- Leith, `G.look(237.95,37.24,2.642,.1)`: a thin dark line the full height of the stone pier between two shops.
- New Town, `?test&d=3_-3`, `G.look(441.27,265.28,-.111,.1)`: a black line the full height of a plain wall.

## Still open

1. **The pairs of thin lines, one light and one dark, up outside corners of houses, bays and window openings, nearer than about 8 m.** Still in
   main and in this branch. Cause, known: `js/pack.js`, `lap()` makes every wall 5 mm wider at each side, and `js/turn.js` writes the list of faces
   down twice, so it happens twice: 10 mm. At a corner each wall then stands out past the other. Two ways the checker proposes, neither tried:
   keep the lap at an upright side where another wall carries on in the same plane, and have none at corners; or bring the two uprights of a
   joint to one shared place. Walking the list once (`g.drawRange.count`) alone would halve the lines, but 5 mm a side has not been tried against the
   8 mm joints. Any new try must be looked at from the three places above.
2. Muirhouse, `?test&d=-2_-5`, `G.look(-261.0,174.2,-1.49,.05)`: two small white specks where the gutters meet. In main too.
3. Gorgie, `G.look(-27.9,36.0,.96)`: squares, like a coarse mosaic, on rough stone in low sun beside the bay window. In main too.
4. Speed: not settled. No reason for a difference is to be seen in the code.
5. Real Safari and a real iPhone: not tried. All pictures are from the Mac's own WebKit in a test program. The phone layout was looked at only with a9bc1fc in.
6. This build was looked at standing still. Turning was looked at only with a9bc1fc in: blur, no lines. The mends are plain shapes, so no difference is expected.

## Where to look

`?test&d=0_0`: `G.look(-27.9,36.0,1.2,.25)` corner stones; `G.look(-93.2,147.8,.345,.22)` bay windows; `G.look(-10.3,44.2,-2.18)` the lines still open.
`?test&d=castle`: `G.look(199,-10,4.712,.1)` the church.

## Pictures (handover/)

- `corner_stones_before_after.jpg`, `bay_before_after.jpg`: main, then this build.
- `church_before_after.jpg`: main, then the mend (taken with a9bc1fc in, which does not touch the gable's shape).
- `corner_stones_plain_page_main_now_7mm.jpg`: a test page with one corner, not the game: main; this build; this build with the 7 mm joint, for comparison.
  Above from 1.6 m, below from 3.5 m.
- `still_open_corner_lines.jpg`: left, the thin light lines beside the window and at the corner as they still are; right, with a9bc1fc.
- `taken_out_slits_leith.jpg`: why it was taken out: two places, each main and then a9bc1fc.
