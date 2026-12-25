NOT READY: nothing was built. A plan only (`handover/DESIGN.md`). Nothing here to merge.

# HANDOVER: mac/fringe

Job: More of the Fringe: flyerers and street performers where they would really be (tools/SECOND_SESSION.md, section 6).

## State at this push

This branch is `main` at 25c80a3 with two files added: this one and `handover/DESIGN.md`. No file of the game is changed, so it loads and plays exactly as `main` does.

The job was not built. On the night, the Mac this team ran on slept with its lid shut from 20:07 to 21:46 Eastern, and at about 22:00 the session's model allowance ran out and every agent stopped where it stood. By then the architect had finished the plan. The session came back at 00:55, too late to build, judge and mend anything honestly before 01:45. Nothing of it is on `main` as far as this session can see, so the plan is offered as a starting point for a team there.

## Finished and working

Nothing.

## Half done and switched off

Nothing.

## Existing files touched

None.

## New files

- `HANDOVER.md` (this file).
- `handover/DESIGN.md`: the design, written after reading the code and the data it names. In short:
  - `js/fringe.js` gets five short hooks and fetches a new `js/fest.js` with a dynamic `import()`; with `?oldfringe` that fetch never happens and the game is `main`. No hooks in `game.js`. `fest.js` holds a table of eleven festival places, fits pitches to clear ground, and loads five package files, each in its own try/catch: `js/festflyer.js` (flyerers who step into your way, the flyer card, paper round the bins), `js/festacts1.js` (unicycle fire juggler, escape artist, magician, living statue, bandstand piper), `js/festacts2.js` (string quartet, a cappella group, caricaturist, poet with a typewriter, one-man band, silent disco tour), `js/festdress.js` (posters for invented shows, bunting, venue signs, box offices and queues, stalls, tents, the bandstand), `js/festplay.js` (hiding in a crowd, the circle you must not ride through, drifting crowds, the sound of each place).
  - The only save field is `SV.once.fringe` (an object, default `{}`); `save.js` is not edited. The six acts already on the Mile stay as they are.
  - The places are typed in city metres, measured from the map data by name: the same named square came out up to 18 m apart in two neighbouring districts' data, so working them out per district would move a place at a page load. The Pleasance and Cockburn Street are left out (the Pleasance sits on a four-district corner). Every anchor was checked clear in the map data by script, but none was seen in the running game: nothing in the plan has been executed.
  - Speed: 0.05 ms a frame away from festival places; a stated budget of 2.0 ms (1.5 ms on `?lite`) in a place that was empty before.

## How it was tested

Nothing of this job exists to test. The branch differs from `main` 25c80a3 only by two Markdown files; `main` 25c80a3 itself was loaded and played on the Mac tonight (Chrome, headless, the real graphics chip, Apple M2) by three independent judges.

## Judge's scores and open defects

Not judged: nothing was built.

## Questions for the PC session

None.
