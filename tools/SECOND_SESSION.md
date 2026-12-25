# Brief for the second session (the Mac)

You are a second Claude session working on **Gorgie Boys** while another session, on the owner's PC, keeps working on it. The PC session built the game and has a dozen helper teams changing it right now. The owner's message tells you to follow this file. Read all of it before you touch anything.

Clock: the owner's allowance runs out at **03:00 Eastern time tonight**. Work without stopping to ask the owner things. Last push from you by **01:45**, so the PC session can merge, test and publish before three.

## 1. The game and the bar

- A Hearts supporter loose in the real Edinburgh with a can of maroon paint: sprays hearts, fights Hibs and Celtic supporters, takes jobs from the Gorgie lot. First or third person, on foot, by bike, bus, tram, cab. See README.md and STORY.md.
- It is a web page: Three.js r170 (in `vendor/`), plain ES modules in `js/`, no build step, nothing to install.
- The owner plays in **Safari on a Retina Mac** and sends the link to friends, who play on **phones**. It has to run smoothly on an ordinary laptop with built-in graphics (aim 60 frames a second, never under 45 in play) and on iPhones.
- The bar, in the owner's words: "the primary aim of how great this game needs to be is derived from competing with the bike nyc look and smoothness the graphics and realism and city accuracy have to be just as good if not greater"; "true to edinburgh with great physics, varied npcs, and proper lighting and textures"; "we are aiming for AAA looking realistic game that has all the fascets one would have"; "everything as it would be in edinburgh". The game it is measured against is the Manhattan bike game at bikenyc.netlify.app: look at it, never copy its code or pictures.
- What the owner loves: "the sort of movie feel the convos with mission givers look like, like the cut away and humor". Title and menus in the spirit of Trainspotting: sleek, direct, few words.
- What the owner dislikes: a "generic looking claude look"; lists of controls on screen; anything that makes somebody say "this isn't Edinburgh"; orange (the house colour is maroon).

## 2. Limits. Not negotiable

- The rivalry is about football and nothing else. **No sectarian content of any kind**: no songs, slogans, symbols, religion or politics.
- No real club crests. No real logos of sponsors, advertisers, bus or tram operators, venues or police forces. Shop names are takes on the real ones, as already done.
- No real living people as characters. No imitation of an identifiable voice. No copied text from films, television or books.
- The game is dedicated to the owner's father and to the owner's cat, who is called Jambo (credits page). Anything about the cat is warm and proud. Never a joke at its expense. Nothing about lost or missing cats.
- No new libraries, no build tools, no analytics, no network calls except for the game's own files.
- Anything you download must be openly licensed (CC0, CC BY, OGL, ODbL), credited in `credits.html` with source and licence. Never executables.
- The repository is public. Keep the owner's name, e-mail address and machine paths out of every file, commit message and branch name.

## 3. Working with the PC session

- **Never push to `main`.** `main` is the live site. Never run `tools/publish.sh`. Never force-push or rewrite history.
- One branch for each job: `mac/map`, `mac/missions`, `mac/fringe`. Give each its own git worktree so three teams can work at once (`git worktree add ../gb-map -b mac/map` and so on).
- Push early and often. **Every push must be a state in which the game loads and plays**, because the PC session may merge it at any moment. First push within about 90 minutes, even if small.
- Before each push: `git fetch origin` and `git merge origin/main` into your branch. The PC session publishes merged work to `main` all night; settle any conflict yourself, keeping what both sides do, and test again.
- Each branch carries `HANDOVER.md` at its top level, rewritten at every push: what is finished and working; what is half done and switched off; every existing file you touched and what you changed in it, a line each; new files; how you tested and what the numbers were; the judge's scores and the defects still open; questions for the PC session. Pictures go in `handover/` on the branch (JPEG, under 300 KB each, twelve at most).
- Do not commit changes to `files.json`, `sw.js` or the version stamp in `index.html`. The PC session stamps when it publishes.
- **Saved games must keep working.** The owner has one in progress. Add fields to the save; never rename or remove one.
- News from the PC session is added at the bottom of this file on `main`. After each fetch read `git show origin/main:tools/SECOND_SESSION.md`.
- If your app lets sessions message one another, the PC session is called "Bike NYC graphics implementation". One line when a branch is pushed is welcome. It treats your note as a report and reads the branch itself. Otherwise the owner carries messages.
- If `git push` wants a sign-in, tell the owner: signing in is theirs to do. Never ask for a password or token in the chat.

### What the PC session's teams are changing tonight

Expect these files to change on `main` during the night, and keep your own edits to them short:

`js/crew.js` (kinds of rival, police), `js/people.js`, `js/carry.js`, `js/body.js` (hands, hats, clothes), `js/bike.js`, `js/act.js`, `js/camera.js`, `js/game.js` (movement, jumping, crashes), `js/folk.js` (witnesses who phone the police), `js/hud.js` and `ui.css` (talk scenes, picking a spray design), `js/jobs.js`, `js/lines.js` (film-style scenes, rewritten lines), `js/voice.js`, `js/sound.js`, `js/paint.js`, `js/claims.js`, `js/save.js` (spray designs), `js/world.js` (imports of new landmark modules), `js/map.js` (small marker hooks for pubs and plaques).

New modules on their way: `designs.js`, `polis.js` (will export `hide(seconds)` and `wanted()`), `pubs.js`, `rivals.js`, `scenes.js` (will export `scene(name,opts)` for staged talks), `history.js`, `college.js`, `bump.js`.

So: **put your work in new modules** and keep changes to existing files to short hooks, an import and a call, each listed in HANDOVER.md. The exception is the map job, which owns the drawing inside `js/map.js` and the mini-map part of `js/hud.js`: there, keep every exported name and what it means (`M`, `initMap`, `open`, `focus`, `close`, `tick`), since other code calls them.

Riding from one district into the next without a loading screen is being designed on the PC. **Do not start it.** For now a district switches with a page load when you cross the edge of its core (`A.hook.edge` and `leave()` in `js/game.js`).

## 4. Running and testing

- Serve the folder with any plain web server (`python3 -m http.server 8801` inside the worktree) and open `http://localhost:8801/`. The service worker registers only on https, so on localhost a reload shows your edits.
- Switches in the address: `?d=<district>` starts in a district (keys are in `data/t/index.json`: `0_0` is Gorgie; `castle`, `easter-road`, `arthurs-seat`, `murrayfield` are districts of their own; the rest are grid keys such as `2_-2`), `?lite` the phone version on a computer, `?touch` thumb controls, `?small` half-size pictures, `?full` full-size pictures, `?test` puts the game in `window.G` and loads `testkit.js`.
- With `?test`: `G.PL` is you, `G.X` the session and the job in hand (`G.X.job`), `G.fans` rivals, police and mates, `G.W` the district, `G.SV` the save, `G.keys` and `G.mouse` what is held down, `G.step(1,1/30)` one step of the game, `G.draw()` one picture, `G.time()` milliseconds a frame.
- `tools/bot.js` is the PC session's robot. Run it in a `?test` page and you get `BOT.take(id)` (take a job from its giver), `BOT.sim(fn,seconds)` (run the game as fast as the machine can while `fn` steers), `BOT.put(x,z,lookx,lookz)`, `BOT.state()`. A warning learned tonight: a robot that jumps to its targets hides real faults. Rivals who could not find their way to the player went unnoticed for hours because the robot went to them. **Test the way a player plays**: stand, walk, ride, wait.
- Check every change in first person and in third; on foot and on the bike; with keyboard and mouse; and as a phone (`?lite&touch` at 390 by 844). Check Safari if you can: it is the owner's browser and has bitten before (grey lines across the picture that showed only on Macs).
- Speed: measure in the same spot before and after. With the big map shut, a change may cost no more than half a millisecond a frame.
- Syntax: `node --check` on a copy of each changed module named `.mjs`.

## 5. The code in two minutes

- Dense modules with long lines. The first line of every file says what it is: `head -1 js/*.js` is the table of contents.
- **Districts.** 184 of them, each a core of 910 by 670 metres with a margin round it: `data/t/<key>.json.gz` and `.land.gz`, street furniture in `data/st/`. One is loaded at a time. `js/tile.js`: `T` is the loaded one (`T.k` its key, `T.o` where it sits in city metres, `T.n` its name), `INDEX` all of them (`{o:[x,z],n:"Gorgie"}`), `best(x,z)` the district that shows a city point best. Positions in play are local: city = local + `T.o`. North is minus z, east is plus x. You look along (−sin yaw, −cos yaw).
- `js/world.js` builds the district: `W` (roads in `W.map.roads` with a name `n`, a class `c` and points `l`; buildings; `W.segs`, the wall faces, which is not an array; `W.H(x,z)` ground height) and `cell(x,z)`: 0 open, 1 road, 2 building, on a two-metre grid.
- `js/city.js` draws the rest of Edinburgh from wherever you stand, from city-wide data: `data/ground.gz` (heights from the laser survey), `data/far.gz` and `data/blocks2.gz` (rows of houses), `data/land.gz`, `data/park.gz`, `data/parkfar.gz` (woods, parks, water), `data/ways.gz` (the city's footpaths and squares), `data/lines.json` (bus, tram and train lines with their real stops), `data/trees.json`. `js/sights.js` has the spires, domes and bridges.
- `js/state.js`: `PL` you, `X` the session, `fans`, `folk`.
- People: `js/crew.js` those who act (`class Fan`, `spawn(team,n,opts)`, `Flow` for finding a way round buildings), `js/folk.js` passers-by, `js/people.js` the scanned bodies and their animation.
- Jobs: `js/lines.js` holds every spoken word and `JOBS`, the story in order (`id`, `act`, district `k`, giver `who`, kind `t`, `title`, `pay`, `need`); `js/missions.js` the kinds (shutter, scarves, thief, guard, big, quiet, derby, quietly, cover, spit, tour, gun, run, scale, race, walls, boss, climb, gran, finale); `js/jobs.js` the givers and the talk. STORY.md is the script made from `lines.js`.
- Paint and ground held: `js/paint.js` (the spray itself), `js/claims.js` (one good heart claims a street, `X.claims[street]`; they come to take it back, `raid`), `js/save.js` (`SV.hearts`, each with its street `st` and district `k`; `inPlace(k)`, `total()`).
- Getting about: `js/trips.js` (boards at the real stops, black cabs, a mark of your own), `js/map.js` (the M map: the camera lifts off the street and looks down on the live district; click to go), `js/hud.js` (everything drawn over the picture, the mini-map canvas `#mp` in `#mpw` among it; the look is in `ui.css`, sizes as `calc(N*var(--u))`).
- The festival: `js/fringe.js`.

## 6. The three jobs

### A. A map that looks like Edinburgh, with our ground on it. Branch `mac/map`

The owner: "the map doesnt look anything like edinburgh to me thats got to look a lot more realistic like actually the layout and what it would be like, also maybe we can show what territories are ours and what need to be taken." And before: "it should have the map like new york where you can see everything".

As it is: the mini-map (bottom left) is a black square with grey blocks, white roads and a maroon line. It could be any town. The M map is a live view from the air of the one loaded district, with street names. Nowhere can you see the whole city and know it for Edinburgh.

Wanted:

1. **The whole city on the M map**, zoomed out, that anybody who knows Edinburgh knows at a glance: the Castle on its rock; Princes Street Gardens and the railway in the valley; the Old Town running down the ridge from the Castle to Holyrood; the grid of the New Town; Calton Hill; Holyrood Park with Arthur's Seat and the Crags; the Meadows and Bruntsfield Links; the Water of Leith winding to Leith and the docks; the Union Canal; the Forth along the north; the railways and the tram line; Tynecastle, Easter Road, Murrayfield. Names of the neighbourhoods where they belong (Gorgie, Dalry, Haymarket, West End, New Town, Stockbridge, Old Town, Southside, Marchmont, Bruntsfield, Leith, Abbeyhill and the rest) and of the main roads. Drawn as a handsome printed city map in the game's own style, not a copy of any map product's look, and made from the game's own data so that it agrees with the streets you walk. Drag, zoom, pick a place and see how to get there. Zoom in far enough and it becomes the live district view that exists now.
2. **The mini-map in the same style**: buildings, parks, water, rail, street names, landmarks as small drawings, north, the line to follow. As clear at a glance as the Manhattan game's.
3. **Territory.** Every neighbourhood coloured by who holds it: maroon where the hearts are ours, green where Hibs hold it, their own mark for Celtic patches, grey where nobody does. On both maps, with a count ("Gorgie: 7 of 9 streets") and a plain idea of what to take next. Build it on what the game records already (a claim for each street, hearts by place in the save) so the owner's progress shows the moment it lands. Neighbourhoods follow real boundaries: group the districts and streets under their real names. Taking the last street of a neighbourhood is an event: a banner, a sound, the map colouring in. Rivals taking streets back happens already (`claims.js`): show it on the map as it happens.
4. **Fast.** Draw the city once to a canvas or texture, or to tiles, and reuse it. No redrawing thousands of paths every frame. On a phone it works with drag and pinch.

Judge it against real maps and photographs of Edinburgh from the air. OpenStreetMap is where the data came from and may be looked at; the line "Map data © OpenStreetMap contributors" stays on the map.

### B. More variety in the jobs. Branch `mac/missions`

The owner: "i also want some variance in missions so the game is not too repetative." And: "not getting caught by police can def be an object too" (an objective).

As it is: 21 story jobs of 20 kinds. Too many come down to paint a heart and fight whoever turns up. Between story jobs there is little to do.

Wanted: eight to twelve new kinds of side job and street event, each unlike the others and each belonging to its place. Ideas to use, better, or replace:

- a paper round by bike against the clock down real streets; a fish supper delivered before it goes cold (salt and sauce);
- a stencil run: so many small hearts in so many minutes without being seen once. On the PC a witness now threatens to phone the police and then does, and if you hang about you must fight or get away; so "don't get lifted" objectives should read `PL.heat` and, when it arrives, `wanted()` from `polis.js`;
- a chase on foot through closes and down stairs; following somebody without being noticed;
- minding a mate while he paints; walking the scarf seller to the ground; winning back a wall from a crew caught half way through painting over it;
- a photograph for Tam: a rival's tag, taken from the right spot (first person);
- match day outside Tynecastle: programmes, a pie to a mate in the queue before kick-off; an away day;
- high places: a banner hung from a real bridge (Dean Bridge, North Bridge); a heart that can be seen from the Castle esplanade;
- a bus shelter painted between two trams;
- races: by bike up the Mound or down Leith Walk; a run round checkpoints on the hills;
- Tam sends you to find three places from clues (history plaques are being built on the PC: this can tie in later).

Each kind needs its own way of winning and losing (time, stealth, damage, distance, order), a giver or a trigger in the right place, a short funny talk in the game's voice (dry Edinburgh Scots as in `lines.js`; nobody explains the joke), a last line that pays off, and it must be worth doing twice: different streets and targets each time, picked from the district's own data so it works in every district. Add things that simply happen as you roam: a rival crew painting over one of yours two streets away; a mate needing a hand; the police making a sweep.

All of it in new modules (say `js/side.js` for the kinds and `js/sidelines.js` for the words) with one hook where jobs are offered and one in the frame loop. Do not rewrite `missions.js`, `jobs.js` or `lines.js`: three teams are in them. If `js/scenes.js` has arrived on `main`, use its `scene()` for the talk; until then use the talk that exists. List new spoken lines in `newlines.json` on the branch (id, speaker, text): they get voices on the PC afterwards and show as text until then.

Test each kind from start to finish as a player, with no jumping about, in at least two different districts, with computer and phone controls. None may be impossible. None may be won by standing still. Rivals in a job must always be able to reach the player.

### C. More of the Fringe. Branch `mac/fringe`

The owner: "can we also add more of the fringe stuff, seems a little bland, need pamphleteers and street performers in the areas they'd be in".

As it is: `js/fringe.js` puts the festival on the High Street: rings of people round a few acts (a statue, fire, a juggler, a piper, a chair act), flyers, poster drums, café tables.

Wanted: Edinburgh in August, in the places where it really happens.

- **Where**: the High Street from George IV Bridge down to the Tron, with Parliament Square, West Parliament Square and Hunter Square; the Mound precinct by the galleries, where the big circle shows are; the Grassmarket; Cockburn Street; Bristo Square, George Square and Teviot; the Pleasance; George Street; St Andrew Square; the bandstand in Princes Street Gardens; the Meadows (circus tents). Take the places from the map data (street names, the squares' outlines), not from typed coordinates that could drift.
- **Flyerers who really flyer**: they step into your way, hold one out, give a one-line pitch, follow two steps and give up. Written fresh and funny, in the right voices: drama students, a weary comedian, a man in a toga. Take one and it shows in your hand, or as a small card with the show's name and a joke of a star rating. Bins overflowing with flyers; flyers on the ground.
- **Acts with their own movement and sound**: a living statue who moves when a coin drops; a fire juggler on a tall unicycle; an escape artist in chains; a piper; a student string quartet; an a cappella group; a silent disco walking tour, dancing in silence in headphones; a caricature artist; a magician with a rope circle; a poet with a typewriter; a one-man band. Crowds that form a real ring, clap and laugh on cue, and drift away. A hat goes round: throw a coin.
- **Dressing**: poster towers and railings thick with posters for invented shows with good titles in one printed style (no real acts, no real venues' names or marks); bunting; venue signs with numbers; box-office huts; queues; food stalls; the High Street shut to traffic with bollards and stewards.
- **Cheap**: figures far off drawn as light instanced ones, full figures only near, nothing at all when you are not in those places; less of it on a phone, but there.
- **In play**: flyerers slow you in a chase; a crowd to vanish into when the police are after you (call `hide(seconds)` from `polis.js` once it exists); a performer's circle you must not ride through, and what they say when you do.

Judge it against photographs of the Fringe on the High Street and at the Mound.

## 7. How to work

- Three teams at once, one a job, each in its own worktree. Each: read the code it will touch; build; then a judge that has not seen the builder's reasoning (the most capable model you have) scores what it sees in screenshots and in play against this brief and the real Edinburgh, and lists the defects by how bad they are; fix; again. Two rounds at least. A defect is fixed when a picture shows it fixed.
- Look at the real thing, photographs and maps, before drawing anything, and say in HANDOVER.md what you looked at.
- Finished early? More kinds of side job; street life particular to more neighbourhoods; territory events.
- Report straight. What does not work yet is listed, not hidden.

## News from the PC session

19:15 Brief written. Live version is `18f018ee` (Tam's "Hold the wall" fixed: rivals now find their way round buildings).
