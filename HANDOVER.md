READY: no blocker left, played in the full game on main f1a1590 without an error. Nobody has listened to the new clips: the owner should.

# HANDOVER: mac/voices, real Scots voices

On `main` f1a1590 (merged in at 06:24, no conflict). `files.json`, `sw.js` and `index.html` are not touched: whoever publishes stamps them (three sound files are gone, 17 are new, so `files.json` must be made again).

**NOBODY HAS LISTENED TO THE NEW CLIPS.** Nobody on this Mac can hear. The words come from transcripts made by people; times, level, noise and pitch were measured. The owner should listen: the list is under "To be listened to".

## What changed

- 317 recorded sentences by 27 real people (main has 205 by 23). 130 of them are new. 152 written lines now open with a real voice (main: 71); of the story's own lines 73 (main: 46).
- The people of the story who had next to nothing: Big Shug 10 sentences (was 2), the Big Man 12 (2), Deek 11 (5), Isla 12 (9), her Gran 3 (1), the guide on the tour bus 10 (7). Shug and the Big Man got another speaker, so that one body has one voice and one voice one body.
- In the street two young women and two young men who were only read now speak, the man in the suit got another speaker, and six others have more to say.
- New recordings: AMI Meeting Corpus and ESPF DoubleTalk (both CC BY 4.0), LibriVox (public domain). No computer-made, cloned or imitated voice anywhere, no share-alike source added. Each speaker, address, licence and change is in `credits.html` and `tools/voices.json`.
- `js/voice.js`, `js/sound.js`: a person may have a second sound file (`map.json`, field `more`). An old `map.json` still works.
- `js/heard.js`: people who ring you up in the side jobs sound like a phone (the ids `sd_clues`, `sd_photo`, `sd_sweep`, `sd_tagger`, `sd_tail`), as they do in the story.
- The written Scots of the story, the shouts and the tales put right in 13 places (noo, aboot, haud, fower, efter, cooncil). `STORY.md` is made again from it; `tools/story.mjs` now also shows what opens Tam's words about the castle and the kirk.
- `js/history.js`: the plaques print a curly apostrophe and a proper dash (McCrae’s, 3–1), as every other word on the screen does.

After two judges: 29 clips taken out (cut short, somebody else audible, meaningless in the street, a chairman's sentences in the Big Man's fight) and nine openings that undercut their line; the end of "What can I say?" cut closer to the words; one transcript word put right; the credits name the makers of DoubleTalk as the dataset does.

## What a player notices

- Walk up to Shug at the start: "What's that?" is said by a real Scot, then "On ma cousin's shutter? In derby week?" is there to read. The words on the screen are the words heard.
- The Big Man, Deek, Isla, Gran and the tour guide do the same. The Big Man still shouts his written jokes on Arthur's Seat.
- Passers-by comment on your paint in more voices and repeat themselves less.
- Voices off in the settings: silence, and every line is still there to read.

## How it was checked

- Words: all 107 AMI and 49 DoubleTalk clips of the first cut were held against the transcripts fetched again from the source. The three of Gran's come from a book without times: likely, not proved.
- Every one of the 130 new clips lies within .12 ms of where `map.json` says, with quiet on both sides, also when a browser leaves the coder's run-up in. All 37 sound files unpack, and none has an odd clip.
- Level: -19.6 before packing for each new clip, the same as the old ones.
- `lines.js`, `voices.json` and `map.json` agree: no clip without a use, no opening without its clip.
- On a plain page with the game's own modules, in Chrome and in the Mac's Safari engine: all 37 files unpack, all 317 clips are there with silence before each, 56 of the 110 lines the story's people say open with a voice when read straight through, no error.
- **In the full game** (`?test&small&d=0_0`, Chrome, 06:47, on main f1a1590): no error from start to end.
  - Seven seconds after play began every voice of the story's people in this district was loaded (Shug 10 of 10, Deek 11 of 11, Isla 12 of 12, Tam 15 of 15, the Kitman 4 of 4, Jean 4 of 4; Gran comes later in the story, as meant).
  - Four passers-by who see paint spoke (F14, F07, M02, M17: the last two never had a voice before): the words over the head are the words heard, and the game's voice channel carried a signal (peak .11 to .18).
  - Shug's first talk, from the prompt to the choice: "What’s that? On ma cousin’s shutter? In derby week?", then "I don’t know. We lost it on the last day …" and "Right, come on. Start wi’ that yin." open with his voice (peaks .37, .25, .36); the line without a recording is silent and only read.
  - Voices at 0: three passers-by, no signal, the written line over the head. The value was set by the script, not with the slider.
- On a plain page with the game's own talk box and sound: with voices at 0 Shug is silent too and "See that? On ma cousin’s shutter? In derby week?" is there to read.

## Seen in that run, not mended

After "No the now" to Shug the prompt "Talk to Big Shug" did not come back within eight seconds, with the player set 2 m from him by the script. It may be the test (Shug walks, or a rival was near) or a fault: `js/jobs.js` and `js/scenes.js` are not touched by this branch. Worth one look: say no to Shug, wait, walk up again.

## To be listened to, in this order

1. Isla's Gran, "And what was that?" and "What's all this?": no page of the source says that the reader is a Scot, and the lines are spoken by men in the book.
2. Big Shug and the Big Man: do they sound like Gorgie and like Glasgow? The source only says "Scotland".
3. A passer-by, "I don't have any goats, any goats at all." (BF03.11): the source is slightly overdriven. Drop it if it crackles.
4. A passer-by, "Them, they're terrible." (F09.16): a quiet click of the tongue in the pause. Left in, it is natural.
5. "Fine. Good." (Deek) and "Where are we?" (a young man) may be a little quieter than the rest.

## Known, and left

- 51 clips were cut from the copy the makers of the AMI corpus keep on huggingface.co, because their own server answered "busy". Same recording, same licence, marked `"copy":1` in `tools/voices.json`. In that copy there is no room sound outside the words.
- Side jobs (branch mac/missions): their callers are never beside you, so their voices are only there where `map.json` fetches them. When that branch is merged, add `sd_clues`, `sd_photo`, `sd_sweep`, `sd_tagger`, `sd_tail` with their districts to `RADIO` in `tools/voices.py` and run `python3 tools/voices_mac.py KIT pack`, or have `voice.js` fetch the caller when the job is offered. Until then those lines are simply read.
- An opening whose clip is not in `CLIPS` stops the page while it loads. `python3 tools/voices_mac.py KIT pack` refuses to pack when that is so: run it after every change to either list.

## For the merge

- `mac/missions`, `mac/graffiti`, `mac/fixes`, `mac/fringe`, `mac/map`, `mac/play`, `mac/lines`: no conflict but this file, `HANDOVER.md` (tried at 06:23).
- `mac/real` conflicts in four files, all small:
  - `js/lines.js`: take their new places of the Diggers, the farm and the clock and their shouts of the passers-by; keep "fower thousand" in `murray` and "Ye’re a gem!" from here. Of the openings, theirs drops `every_end_0`: drop that row only, the rest stay. Their guide's fifth line is about closes, not trams: then `t_tour_4` must read `t_tour_4 GD.5`.
  - `js/sound.js`: their `shout`, `siren` and `breeze`, but `say()` from here (`VO.find(v=>v.who===who&&v.m[n-1])`); with theirs the second files of a speaker stay silent.
  - `js/history.js`: their loop, with `neat(p.q[1])` from here.
  - `STORY.md`: make it again with `tools/story.mjs`.

## For the PC session

- `tools/voices.py ... pack` deletes every mp3 in `snd/voice/` and writes `map.json` again. The second files are `.m4a` and it leaves those alone; it skips clips with `"file":2` in `tools/voices.json` and carries the field `more` over. That change was read through, not run (it needs packages this Mac does not have). After running it, check that `map.json` still has `more` with 17 speakers.
- M05, BM04 and BM07 have no mp3 any more: all they say is in the second file.
- `tools/voices_mac.py` is the same cutting room with Python's own library and macOS `afconvert`; its first lines say how to use it.
- `README.md` and `tools/voices.py` name a file `snd/voice/CREDITS.md` that is not in the repository. The credits are in `credits.html`.
