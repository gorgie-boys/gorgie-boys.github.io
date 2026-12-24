# Gorgie Boys

A Hearts supporter loose in Edinburgh with a can of maroon paint. First or third person, on foot, by bike, bus, tram or black cab. It runs in a browser, on a computer or a phone.

**Play:** https://stephenarnichol-star.github.io/gorgie-boys/

The city is the real one: every street, building outline, roof shape, hill and tree comes from open survey data, and the landmarks are modelled from photographs. Shop names are takes on the real ones. No club crests, no real people. Not connected with any football club.

## Running it yourself
Any plain web server will do, for example `python -m http.server` in this folder, then open the address it prints. Nothing to build.

- `index.html`, `ui.css`, `js/` – the game. `js/main.js` starts it, `js/world.js` builds a district, `js/game.js` runs play.
- `data/t/` – 184 districts, `data/st/` – markings, signs, lamps and furniture for each, `pix/` – pictures and shapes, `snd/` – sound (who recorded what: `credits.html` and `snd/voice/CREDITS.md`).
- `sw.js` keeps what has been downloaded, so a second visit starts from the disk. It goes by the fingerprints in `files.json`.
- `tools/` – the scripts that made all of it from the source data. They need the originals, which are not in here.
- `bash tools/publish.sh "what changed" push` stamps the files and puts them online.

Useful switches in the address: `?d=castle` starts in another district, `?lite` is the phone version on a computer, `?touch` shows the thumb controls.

## Credits
Maps © OpenStreetMap contributors (ODbL). Heights from the Scottish Government's laser survey (Open Government Licence). Everything else, with names and licences, is on the [credits page](https://stephenarnichol-star.github.io/gorgie-boys/credits.html).
