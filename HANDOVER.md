NOT READY
The last check was not done: the ship step began at 09:44 with the stop at 09:50 and the one game browser in use. This exact state (eight kinds on) has never been loaded in the game. The one run that decides is under "TO BE PLAYED".

# HANDOVER: mac/missions

Job: more variety in the jobs: thirteen kinds of side job and street event, each opening and closing like a film. The design is `handover/DESIGN.md`. This branch holds release 3 of main (720f942).

"The full game" is the city itself. The player in every test is a script with the game's own keys, not a person, and jobs were started by the test's helper, not met by chance.

What a player notices: people in the street with a word above them who want something done, and now and then a call or a shout for help. Each opens as a short film with captions, is played, and closes with a last shot and the money. It ends by itself and leaves nothing behind.

## Switched on: eight kinds

| kind | who | what you do | package | seen in the full game since its last change |
|---|---|---|---|---|
| clues | Auld Tam rings | three places from three clues, no marker | core | won 1 of 1 (3 of 3 in all) |
| paper | The Paper Wifie, in the street | papers thrown to doors from the bike | wheels | won 2 of 2; after that only her body list was cut to one, and she was seen in 4_-5. In all won 3, lost 2 |
| supper | The Chippy, in the street | a hot fish supper to a door before it is cold | hot | won 1 of 1 (3 of 3 in all) |
| pie | Pie Davie, in the street | a pie and a full cup to a man in a queue | hot | lost once (the test player stuck in the road), then won with "Try again" |
| sweep | Deek rings | keep out of the way of two polis for a minute and a half | quiet | won 2 of 2 |
| banner | The Banner Man, in the street | tie a banner along a bridge, wall or railing | eye | won 2 of 2 (2 of 4 before the mends) |
| mate | Wee Gav, an event | he is cornered: get there, see them off | feet | ONLY the opening film and the job beginning, 0_0. Won 1 of 1 before the change (new body for Gav, some words) |
| tagger | Isla rings, an event | two lads at a wall: see them off, paint the heart | feet | ONLY the opening film and the job beginning, 0_0. Won 2 of 3 before the change (some words) |

`?noside` in the address turns all of it off; so does `?plain`, with the other add-ons.

## Built and switched off: five kinds

The rule for this step: what no player has seen in the game since its last change is off. All five are in one list, `LATER`, near the top of `js/side.js`; take a name out to switch it on. `?packs=all` shows them all.

- `tail`: won 5 of 5, but the camera of its opening film was changed once more (parked cars) after the last time it was played. Nearest to coming back: look at its opening in 4_-5 and 0_0, first and second hearing.
- `stencil`: more time on long ways, a new count in the panel, one body for Rhona: not played since. Before: won in 0_0; cut off by the test at 240 of 282 s in 4_-5 with four of five done.
- `escort`: one recorded opener removed, one body for Rab, some words: not played since. Before: won 2 of 2.
- `photo`: some words changed: not played since. Before: won 1 of 6 by the test player, who stood still at one spot in the losses; also won by the lead at b7aca10.
- `sprint`: won 1 of 6. Nobody has shown whether the course or the test rider is at fault.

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

- Full game, 0_0 and 4_-5, one run of nine and a half minutes on this branch with release 3: tail (three times), pie, sweep (twice), banner (twice), supper, paper (twice), clues. All won in the end, no page errors, nothing left behind, the player walks on afterwards.
- As a player gets it (no switches), 4_-5, with twelve kinds on: no page errors; a picture took 17.6 to 21.9 ms with the jobs and 18.2 to 21.4 ms with `?noside`. Not measured again with eight.
- One more minute, 0_0: the openings of tagger and mate; both jobs begin; no page errors.
- After that `js/side.js` changed in one line (the list `LATER`). In the ship step: all modules parse in the JavaScript engine; by reading, stands, calls and events are drawn only from kinds that are not in that list. Nothing was run in a browser.

## TO BE PLAYED

One run at the plain address (no `?test`, no switches), real keys:
1. Load Gorgie; no page errors; a giver stands in the street; walk up, press the key, see the film, play it to the pay, walk on.
2. Each of the eight once; mate and tagger to their end first of all.
3. A saved game from before this branch: Continue, the money and the jobs done are still there.
4. The phone page, `?lite&touch&small`, 844 by 390: tap Start, it loads, one job shows and can be begun.
5. Milliseconds a picture with and without `?noside`, one after the other.
6. Also never run here: Safari, a story job from start to end, a giver met by chance, a call that comes by itself, `gb.py check`.

## Open

- Working out a place can take 50 to 140 ms in one picture (paper, stencil, tagger, photo; supper 224 ms the first time). Stands are worked out in the first seconds of a district, one a second; calls just before the phone goes.
- tagger: when it is lost there is no "Try again"; it is an event and comes round again.
- The way finder gives nothing from a few narrow spots. No job depends on it for the player.
- banner: the second shot at a bridge with a tree over it was not seen (the test found no such place again; with no tree near, the shot is the old one).
- sweep, first hearing in 4_-5: the street was empty in the opening, under the caption "Naebody. That’s how good they are."; it reads as a joke and was left.
- Marker labels of two lads can lie on each other; faces in full sun are burnt out in close-ups (the Banner Man). Neither file is this branch's.

## New files

`js/side.js` (the framework), `js/sidelines.js` (clues), `js/side_wheels.js`, `js/side_hot.js`, `js/side_quiet.js`, `js/side_feet.js`, `js/side_eye.js`. They want adding to `files.json` when it is stamped. `newlines.json` lists the new lines for whoever records voices; the game does not read it.

## Pictures

`handover/01` to `12`, from the full game in the last two runs: pie, sweep, banner, supper, paper, clues, mate, tagger. Taken with twelve kinds on; the eight shown are the ones that are on now.
