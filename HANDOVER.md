READY: no blocker left, no JavaScript error in the played runs, the first job played through to the pay. The two strings changed after that play are named under "Changed after the play".

# HANDOVER: mac/bugs

Confirmed bugs only, each mended by exact strings, on `main` 69ec5fc. 26 files: 25 modules in `js/` and `ui.css`. `files.json`, `sw.js` and `index.html` are not touched: whoever publishes stamps them. The save keeps all its fields.

## What a player notices

- Phone: the last job can be finished. The Heart button stays while the biggest heart is laid, also after the thumb lifts.
- Skipping the film of the first pint no longer leaves you unable to walk.
- iPhone: there is sound with the switch on silent.
- "New game" is no longer started by a double click or a held key, so a save is not wiped by accident.
- Riding down a hill is smooth: no shaking picture and no rattle of footsteps.
- However often you have turned, the view no longer whips round when you hold Heart, throw a punch or start a talk; a parked bike no longer rides a circle by itself.
- "Three walls" no longer stops for good when a rival paints a wall over: he comes for you.
- Phone: banners, name cards and menu pages stay clear of the notch; the menu fits above Safari's toolbar; no pinch zoom by accident on the menu.
- Phone held upright: the sheet names the rotation lock.
- "Job done" steps aside for the closing scene and comes back after it, at every size of window.
- No car knocks you down while you look at the map, and none on a bridge does while you are below it.
- The tram stops behind cars, cabs and buses.
- Traffic lights no longer all jump after about 17 minutes in one district.
- After a raid you did not answer, rivals keep turning up.
- A giver stays till his last words are said.
- Smaller: no bike out of an arrest; no thump of saved-up footsteps at the first touch; a cab can be hailed again after a knock-out; rival tags in hand lettering on an iPhone; houses round a corner appear sooner on a phone; stone the right way up in Safari 16; Arthur's Seat opens without its picture; the nod over a wall, clapping and waiting at the kerb go by time.

## Changed after the play

The play was of commit ee08a42. Two strings differ since; neither has run in a browser:

- `js/main.js`, `adapt()`: number 33 (a browser held to 30 pictures) is taken out. After one heavy second it left a phone at 30 until the next district. The whole block is letter for letter the one on `main` again, so this is what players have now.
- `js/scenes.js`, `go()`: a job's own title does not come back after a scene inside that job (it would have stood in the short film of "A cold wash"). "Job done" still comes back.

## Seen in the game (headless Chrome, a busy Mac, not a real phone)

- Loaded without a JavaScript error: Gorgie on the computer (twice), Gorgie on the phone build, the Castle district. On three of the pages one file did not arrive (a picture or a font: connection reset by the test's own server). A second load of the Castle did not finish in 150 s: `js/roof.js` did not arrive, for the same reason.
- First job at 1280 by 800: talk, paint, fight, closing scene, paid. No banner was covered by the words of a scene.
- The bike on West Approach Road (8 %): 8 s at speed, no shake; the old rule would have shaken 319 of 372 pictures. A real kerb is still felt.
- After six full turns: holding Heart and punching do not spin the view.
- First pint: film skipped, walked on.
- Map open in front of a moving car: not hurt. The same with the map shut: knocked down.
- "New game": two double clicks and Enter held for 2 s leave the save; one more click on purpose starts afresh.
- Phone: the upright sheet; Settings, Jobs, Kit and the banner with insets of 59 px; the last job with the thumb off twice, painted to the end and paid.

## TO BE PLAYED (only read, or worked out with the game's own lines)

`?test` starts straight in play; add `&small` when only the function matters.

1. `?test&d=castle`, Princes Street: wait for the tram with a car or bus in front of it. It should stop about 2 m behind and go on when the car does. Not seen at all.
2. `?test&d=castle`, ride down The Mound at speed: no shaking. (Seen in Gorgie only; the ride did not start here.)
3. The job "A cold wash" (Isla, Gorgie): the title shows once, not again in the film of the flag.
4. The job "Three walls", Leith Walk: let one lot finish a wall, then repaint it. The man should come for you.
5. Old Town, a job of Auld Tam's: he should stay in front of you till his closing words are said.
6. Cowgate under South Bridge: nothing pushes you; buses above do not stop for you.
7. Bike key while an officer has hold of you: nothing happens.
8. The last job twice in one visit: the second heart can be painted.
9. Leave a raid alone, wait some minutes: new rivals still turn up.
10. Knocked out just after hailing a cab: another can be hailed.
11. A real iPhone: sound with the switch on silent; a new district, thumb on the stick at once, then lifted: no thump; the bottom row of the title with Safari's toolbar showing; a pinch on the menu; the lettering of rival tags.
12. Safari 16: stonework lit from above.
13. Arthur's Seat with `park.webp` blocked; the nod over the castle wall at 120 pictures a second; the lights after 17 minutes in one district.

## Left out

- 33, see above. A later version should ask for a long unbroken stretch at 33 ms (10 s or more) and be able to go back to 60.
- 26 (memory for hearts): not proved that no heart a job needs is ever let go.

## Seen, not mended (not made by this branch as far as reading shows)

- Phone, pause menu at 844 by 390: the line "Kit" lies over the line of statistics.
- Phone with a notch: the big street name and the statistics line of the menu start inside the inset.
- Phone, after the last job: name tags of two people standing together overlap.
- After the very last job its banner shows once more after the closing scene.

## Proof

All 25 modules parse. The script that holds the changes, run on a fresh copy of `main` 69ec5fc, gives the same 129 files as this branch (`js/`, `ui.css`, and the three that are stamped).
