READY

# HANDOVER: mac/missions

Job: more variety in the jobs: thirteen kinds of side job and street event, each opening and closing like a film. The design is `handover/DESIGN.md`. This branch holds release 3 of main (720f942).

"The full game" below is the city itself; "the plain page" is a test page with the game's own modules over grey walls. The player in every test is a script with the game's own keys, not a person.

## Switched on: twelve kinds

| kind | who | what you do | package | full game, 25 December |
|---|---|---|---|---|
| stencil | Rhona, in the street | five small stencilled hearts with nobody watching | quiet | won in 0_0; in 4_-5 cut off by the test at 240 of 282 s with four of five done |
| escort | Scarf Rab, in the street | walk the scarf seller to the ground | feet | won 2 of 2 |
| banner | The Banner Man, in the street | tie a banner along a bridge, wall or railing | eye | won 2 of 2 with the last mends; 2 of 4 before them, when the test player did not hit back |
| supper | The Chippy, in the street | a hot fish supper to a door before it is cold | hot | won 3 of 3 |
| pie | Pie Davie, in the street | a pie and a full cup to a man in a queue | hot | won 3 of 4; the loss was the test player stuck in the road |
| paper | The Paper Wifie, in the street | papers thrown to doors from the bike | wheels | won 3 of 3 once the test rider saw parked cars (41, 44 and 46 s to spare); lost twice before that |
| mate | Wee Gav, an event | he is cornered: get there, see them off | feet | won 1 of 1 |
| tagger | Isla rings, an event | two lads at a wall: see them off, paint the heart | feet | won 2 of 3 |
| photo | Auld Tam rings | find the chalk ring, photograph the rival tag | eye | won 1 of 6; in the losses the test player stood still at one spot for 60 to 156 s and never got to the ring. Also won by the lead at b7aca10 |
| clues | Auld Tam rings | three places from three clues, no marker | core | won 3 of 3 |
| tail | Isla rings | follow a man without being seen, to his wall | quiet | won 5 of 5 |
| sweep | Deek rings | keep out of the way of two polis for a minute and a half | quiet | won 2 of 2 on the first try with the last mends; before them lifted once, then won with "Try again" |

`?noside` in the address turns all of it off; so does `?plain`, with the other add-ons.

## Built and switched off

- `sprint` (package wheels): won 1 of 6 tries in the full game. The other five ended among parked cars, bollards or at a bridge wall. Nobody has shown whether that is the course or the test rider. `?packs=all` brings it back for whoever tests; to switch it on take it out of `LATER` near the top of `js/side.js`.

## Mended in this round

- tail and sweep: people who only walk through a film were a grey smear, because the picture smoothing did not know that they move. `js/side_quiet.js` keeps them in `G.cast` and `js/main.js` reads that list with the others (one word in one line).
- tail: the shot of the man is taken from a few steps behind him, clear of parked cars, and he stays in it to the end of the line.
- pie, and every other talk: when somebody stands between you and whoever is speaking, you are put on a free side at the cut (`roomFor` in `js/side.js`).
- banner: where a tree would fill the second shot, the other end is taken from the side with the least leaf. When a lad is at you the panel says "Fists up. The sheet can wait."
- clues, sweep, escort: three recorded openers that did not fit the line are gone from `js/lines.js`; the written lines stand alone.
- sweep: 15 seconds instead of 10 to get off the street, the first time only.
- stencil: a quarter of a second more for each metre over 350.
- supper: the caption and the panel both count the way on foot.
- paper: the opening shows the bike, with the papers beside it.
- Every giver in the street has one body of his own in every district; the others keep off it. On a phone it is still whoever has loaded.

## Existing files touched (against main)

- `js/tonight.js`: `'side'` at the end of `LIST`.
- `js/jobs.js`: `.concat(X.side||[])` in `here()`; `beats:j.beats` in `offer(j)`; the money of the first job is kept in `J.purse`, not `J.q`, which side jobs use.
- `js/main.js`: `G.cast||[]` in the list of what moves.
- `js/lines.js`: the three openers.

The save: one new field, `best.side`. Nothing renamed or removed.

## How it was tested

- Full game, 0_0 and 4_-5, this branch with release 3, one run of nine and a half minutes: tail (three times), pie, sweep (twice), banner (twice), supper, paper (twice), clues. All won, no page errors, nothing left behind after any of them, the player walks on afterwards.
- As a player gets it (no switches), 4_-5: twelve kinds, three people in the street, no page errors; a picture took 17.6 to 21.9 ms with the jobs and 18.2 to 21.4 ms with `?noside`.
- stencil, escort, mate, tagger and photo were played in the full game before the last mends, not after them.
- Afterwards one more minute in the full game, 0_0: the openings of tagger and mate with Gav's new face are right and both jobs begin; no page errors.
NOT seen: the banner's second shot at a bridge with a tree over it (the test found no such place again; where no tree is near, the shot is the old one).

NOT run on this state: the phone, Safari, Continue from an old save, a story job from start to end, meeting a giver by chance or a call that comes by itself (each job was started by the test's own helper).

## Open

- Working out a place can take 50 to 140 ms in one picture (paper, stencil, tagger, photo; supper 224 ms the first time). Stands are worked out in the first seconds of a district, one a second; calls just before the phone goes.
- tagger: when it is lost there is no "Try again"; it is an event and comes round again.
- The way finder gives nothing from a few narrow spots. No job depends on it for the player.
- Marker labels of two lads can lie on each other; faces in full sun are burnt out in close-ups (the Banner Man). Neither file is this branch's.

## New files

`js/side.js` (the framework), `js/sidelines.js` (clues), `js/side_wheels.js`, `js/side_hot.js`, `js/side_quiet.js`, `js/side_feet.js`, `js/side_eye.js`. They want adding to `files.json` when it is stamped. `newlines.json` lists the new lines for whoever records voices; the game does not read it.
