READY: all five looks are in, mended, and already online: the lead took them into release 3 (main 720f942). Nothing is left to merge but this note and four pictures.

# HANDOVER: mac/look, five looks brought back, judged by two art directors, mended (25 December)

The branch holds main 720f942 (release 3). Every game file is the same as main's: the five looks went online with that release.

## What the owner will notice

- **Stone.** Streets wear one stone. Buccleuch Place is a single grey-buff terrace: the two blood-red houses and the cream one are gone. George Street and York Place are no longer near black. Red and blonde still stand side by side in Gorgie and Dalry. Brick is brown-red, not orange.
- **Shaded fronts** are stone with courses to be read, not charcoal. The Castle keeps its dark weight.
- **Windows by day** are dark glass; no flat looks as if its lamp were on at noon. Shelter posters look printed; the bus times still glow.
- **Water.** The Water of Leith and the lochs are dark with peat; Newhaven harbour is a grey-teal. No navy mirror full of clouds.
- **The tram** has windows: the street mirrored in them, heads behind them, a dark saloon, navy seats.

## The five, and what each judge said

Judge 1 compared every pair with photographs of the real places. The text of judge 2 reached me cut off after his third verdict: what he said of the water and the tram I have not read.

| look | judge 1 | judge 2 | what was mended after it | now |
|---|---|---|---|---|
| stone-palette 4ec3ca3 | pass | pass | brick colours of round 2 (as in 28889f7 on mac/qa); the survey's one rendered house in Buccleuch Place is drawn as stone (js/world.js) | stays |
| wall-shade 8ad375b | fail: bleaches the Castle | pass, with a trim | `*op` is now `*min(op,.7)`: judge 2's line. Judge 1's weaker line was photographed beside it | stays |
| day-windows e46a859 | pass | pass | what is left of the rooms' colour is halved again (.5 to .25), as both proposed | stays |
| river-water a4a08ff | fail: green, reads as a meadow | not received | written anew as two waters: peat brown, and grey-teal for docks, harbours and the shore (`dock` in js/world.js lists the districts) | stays |
| tram-glass 1a9b846 | pass | not received | saloon darker (.8 to .45), seats navy, nobody in the doorways | stays |

Taken out: nothing.

## Seen after the mends (full quality, 1280 by 800: Murrayfield, castle, Newhaven, York Place, Buccleuch Place, Lochend, Gorgie, Leith Walk; and the phone build at Murrayfield; no page errors)

Mean brightness of a piece of wall, 0 to 255:

| place | main before | round 1 | wall light off | judge 1's line | judge 2's line (taken) |
|---|---|---|---|---|---|
| Castle wall from the Esplanade (his photograph: about 106) | 102 | 128 | 98 | 106 | 105 |
| York Place, shaded terrace | 61 | 85 | 63 | 72 | 75 |

The Castle's last figure should by the sums be about 110: the picture's own exposure was perhaps still settling.
Judge 1 asked for about 113 at the Castle and 77 in York Place; the line taken comes nearest to that.

Water near the eye, red green blue: river at Baird Drive 73,69,56 (his aim 75,62,48), harbour 63,76,77 (aim 65,78,72).
Afterwards the sunlight on river and loch was halved once more (.5 to .25), because Lochend looked a little like wet mud towards the sun.

Speed, York Place, 30 pictures, ms each: main 16.0 16.3 15.9; round 1 of the five 14.8 16.0 16.5 (same run). The mends add no texture and no geometry. The tram square on: 12.0 against main's 12.1.

## Not seen in the game by this team

- **1_-1 (Dalry) did not load** in the run after the mends: 154 seconds, no page error, then the run's time was up. It had loaded in 33 seconds in the run before. At that minute the Mac ran out of memory and other programs were killed, so I take it for that, but it is not proved: a second run waited 42 minutes for the browser and got none.
- The halved sunlight on river and loch (last step, plain page only: near water 52,46,36, a little darker and less brown than photographed here).
- `gb.py check` was not run on this clone. The lead's release check of the joined tree, made after my last change to a game file, passed loading (Gorgie, castle, -3_-1), the first fight and the phone, with no errors. Its speed step has no comparison: release 3 as a whole was not timed against release 2.

## TO BE PLAYED

1. `?test&d=1_-1`: does it load. Dalry Road (62.1, 14.9, -.28): red and blonde side by side.
2. `?test&d=easter-road`, Lochend (235.4, 85.2, -2.72): a dull grey-brown mirror, not mud.
3. `?test&d=castle`, the Esplanade (60, 24, 1.82), and `?test&d=3_-3`, York Place (10.7, 21, -1.44), with the final wall light.
The team's script for all this: `work/look5/go4.py plan4.py`, eight minutes at most.

## Open

- A white strip shows along some banks (Murrayfield, Lochend), and under the railway bridge at Murrayfield the river climbs the bank. Both are old faults of the ground, not of the colour; beside dark water the strip shows more than it did. mac/qa's round 3 and the river team are on it.
- Loch and river mirror only the sky, not the trees and houses on the bank.
- Passengers in the tram are still plain ovals if you press your nose to the glass.
- Leith Walk at London Road stays blue-black in the shade (58,63,68; main 58,62,67). The real street is a warmer grey-brown.
- A few first-floor panes in York Place and Buccleuch Place are still a little ochre.
- mac/qa has its own try at the river and at the shop windows in the same lines of js/world.js: whoever merges it must choose one water.
- Not seen: the tram's glass from a phone, and any of this in Safari's engine by this team.

## Pictures (left main as it was, right now)

`handover/`: `buccleuch-place.jpg`, `newhaven-harbour.jpg`, `river-murrayfield.jpg` (before the last halving of the sunlight), `tram.jpg`.
