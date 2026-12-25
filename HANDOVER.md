NOT READY: the first job plays from talk to pay on the Mac with no page error, but Gorgie Road measured 2.9 ms a frame slower than main (limit 0.5), the phone was not played, and main has moved on to a659a5d.

# HANDOVER: mac/real (light, faces, shops, new flats, hearts, sound, words)

On `main` f1a1590, merged word by word from the common ground ee08a42 with no clash. Played: 25 December, 08:21 to 08:29, one browser, `work/real/cam/run3.py`. The pictures are of 384904b; two small commits after it (ui.css, js/hud.js) were only loaded, in the last speed pass.
`files.json`, `sw.js` and the version stamp in `index.html` are main's own and out of date for this tree: stamp before it goes online.

## Why not ready
1. **Speed.** Gorgie Road, 30 s standing, one browser, main first and this tree straight after, one pass each: main 43.3 ms, this tree 46.2 ms (6.7 per cent more; slow twentieth 56.8 and 61.3 ms).
   The main measured was a659a5d, not f1a1590. The Mac was busy and this tree had 6 per cent more triangles in view, so the exact size is not certain. But the light group had measured the same thing by itself: 25.1 to 26.7 ms, about 6 in 100. Take it as real.
   Earlier the castle went the other way (main 33.6, this tree 30.0 ms, before the merge and the mends).
   First thing to take back: `SOFT=10` to `0` in js/sun.js (soft edge of roof shadows). The light group reckoned that at about half a millisecond, so it will not be enough alone. NOT tried in the game.
2. **Phone.** Not played. My script did not tap "Start", so the game never began to load; that is read from index.html, not proved. The script now taps it (not tried).
3. **Newer main.** a659a5d was published at 08:13, while this waited for a browser. It is not in here. Word by word it clashes in five files: ui.css (21 places), js/lines.js (4), js/shops.js (4), STORY.md (4), js/rivals.js (1).
   js/history.js, js/missions.js, js/polis.js and js/sound.js clash by line but not by word. For the phone's pause sheet take main's rules, it has its own cure. Script: `work/real/mt2.py`.

## What a player notices, best first
"Seen" = looked at in pictures of this tree in the game. "Read" = code or sums only. "Before" = seen in the game before the merge and the mends, not again since.
1. New flats and offices (St Leonard's, Dumbiedykes, Rockstar, Roseburn, Lochend) no longer look like Victorian sandstone. Before.
2. The grey lids over the Old Town are gone. Before (Ramsay Garden, Silk Mill); Parliament House and the National Library were hidden in the pictures.
3. The first talk with Big Shug plays on an empty pavement: nobody within 6 m in any of its eight cuts, nobody in front of him. Seen.
4. Faces: hair without the grey dome, a plain maroon jacket, people look at whoever speaks and mouths rest when they are silent. Seen in stills.
5. Film shots no longer burn out, and the street goes soft only behind true close-ups; the pie man and the shutter have clean edges. Seen.
6. Shop boards read like real shops, garages have shutters. Seen on Gorgie Road, before elsewhere. Lamp, carpet and flower shops no longer sell keys: read.
7. Tar is grey and not sand, streets in shade are lighter, roof shadows have a soft edge. Seen on Gorgie Road.
8. The bike looking down: a ribbed cuff over the join of glove and sleeve. Seen.
9. Hearts painted for a job count and are there next time; a heart by hand gets a mark and pay; fifty hearts have an ending. The mark was seen; the rest is read and tested on a stand-in.
10. Sound: the street bed lies lower, fights and sirens are heard, the piper is lower. Measured, never listened to.
11. The key cutter's window has keys, soles and polish. Seen on the Mac; the phone's smaller sheet is new and was only looked at as a sheet.
12. The dedication on the title sheet from the first moment, August and the Festival in the opening. Seen.
13. One Big Shug: his body is out of the street crowd. No double seen in this run.

## What the judges said, and what became of it
Judge 1: better overall, not to ship as it stood. Judge 2: pass, no blocker. Judge 3: no proven blocker, merge and stamp first.
- Burnt film shots: mended. White points on the hero's sunlit forehead: 65 per cent then, 11 now (aim was 5). Key Man board in the talk: 63 then, 0 now; close up about 60 then, 7 now (the pieces measured are not quite the same). The Salvation Shop board is still 43 per cent white, but it is a white board and its letters read again.
- Soft street with stepped edges: mended, seen.
- Merge with f1a1590: done, played on the Mac.
- Strangers in the first film, a second Big Shug: mended, seen.
- Second coat spoiling a kept heart, letter V taken for a heart in a job, passers-by without a box, two boxes on top of each other, the opening line that went too fast, lamp shop with keys: mended, read only. No ordinary passer-by spoke in the pictures, so the plain words without a box have not been seen.
- Phone pause sheet, numbers under the menu: mended, seen on a plain page only.
- Found in this run and mended: a new speech box stood for one picture in the corner over the street's name. Read only; the last speed pass loaded the mended file without an error.

## TO BE PLAYED
All but the last three: `python3 -u work/real/cam/run3.py` (one browser, about 8 minutes).
- `?lite&touch&small`, 844 by 390: tap Start, New game, talk to Big Shug, tap the yes. The job begins, words clear of the notch, the key cutter's window has keys.
- The same, pause: the line of numbers ends left of the menu.
- Speed of Gorgie Road against main, both ways round and twice, on a quiet Mac.
- Gorgie Road, a fight: "Hibees! Come on then!" never stands in the top left corner.
- District 1_0, 1_-1 or 3_-2, a lamp or carpet shop: paintings and a bronze in the window, no keys.
- By ear: Gorgie Road, a pub door, a fight, the piper on the Mile, the polis arriving.
- By hand: "Three walls", paint a second coat over the heart, save, load: the heart is whole.
- By hand: an old save loads, the streets won are still won.

## Left
- The hero's hair is one smooth cap with corners in its outline, and his eyes are nearly shut in his close-up.
- A faint second wheel hung behind a passing bus in the earlier pictures, in main too. Not mended.
- A group of supporters stands in the street behind the pie man, more than 6 m off.
- mac/fixes held the same block in js/scenes.js ("nobody walks into the picture"); it was copied word for word.

## Pictures (handover/)
start, shug-02, shug-05, shug-06, shug-07, fists, pay-1, key-man, shop-3m, bike-down, gorgie-sun: this tree in the game. phone-pause-plain-page: the menu alone, without the game.
