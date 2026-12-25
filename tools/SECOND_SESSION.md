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

## 8. More jobs (added 19:55: the owner asked for as many teams on the Mac as it can run well)

The owner: "give mac as many added teams as you need for us to efficently max out our usage and address the games short comings". Start these next to the first three, as many at once as the Mac stays quick with, in this order. Same rules as above; one branch each. Tell the PC session which you started.

**How the PC session takes your work.** It merges one branch at a time, and its own test browser is the slowest thing in the whole operation. So: a branch is ready when `HANDOVER.md` begins with the line `READY`, holds the latest `main`, and everything in it is finished and switched on (half-done parts switched off). Several small READY pushes beat one large one. Last READY push by 01:45.

### D. Release checks, on request and after every publish. No branch

The PC is overloaded tonight and every test it runs holds up seven teams. Take that work. Keep a ready-made check that runs in a few minutes on the Mac's real graphics card, and run it (a) whenever the PC session names a branch, for example `pc/candidate`: fetch it, serve it, answer PASS or FAIL with reasons inside fifteen minutes; (b) after every change to `main`: the public page (the address is in README.md) still loads and plays.

The check, played as a player and never by jumping about: Gorgie, the castle and one outer district load with nothing in the console; the first job (`shutter`) from the talk to the pay; Tam's job (`guard`): stand at the wall and all three lots of rivals must arrive; get on the bike, ride 200 metres, get off, in first person and in third; one fight; one painted heart; the M map opens and shuts; `?lite&touch` at 390 by 844 loads and the thumbs move you; milliseconds a frame on Gorgie Road and on Princes Street against `main` (no more than 5% worse); whatever the PC session says is new in the candidate, tried as a player.

Safari is the owner's browser. Ask the owner once, in your own chat, whether they will tick Safari's Develop menu item "Allow Remote Automation"; that is theirs to decide. If they do, run the check in the real Safari through `safaridriver` as well, and say which browser each result came from. If they do not, carry on in Chrome.

### E. Look at every district. Branch `mac/qa`

Reviewers have only ever looked hard at Gorgie and the centre. There are 184 districts, and a player on a bike will see all of them.

- For every district, most-visited first (Gorgie, Dalry, Haymarket, West End, New Town, Old Town, Southside, Leith Walk, Leith, Easter Road, Holyrood Park, Murrayfield, then outward): load it with `?test&d=<key>`; note console errors, load time, triangles, and milliseconds a frame at four street views; take pictures from the pavement at six places chosen from its own roads (along and across its longest named streets, a junction, the edge of a park) and one from above. `testkit.js` has helpers (`G.go`, `G.road`, `G.wall`, `G.views`, `G.shot`, `G.time`).
- Somebody looks at every picture full size and lists what is wrong: things floating or sunk; holes in the ground or the sky showing through; missing walls or roofs; stretched or streaky stone; a row of identical fronts where the real street varies; the wrong material for the area (sandstone tenements, harled council schemes, 1930s bungalows, brick sheds); trees, lamps or parked cars in the road or in a wall; railings across doors; flicker; black or pink surfaces; roads that end in walls; missing pavements; rivers, canal, railways and bridges drawn wrong; anything that is not Edinburgh.
- A solidity scan in the page for every district: can the player's own collision (`pushOut`, `cell`, the wall faces) be walked into any building, and can you see into one? Earlier tonight the owner got inside walls and was stuck. Low railway bridges are the known leftovers (Waverley east, the Abbeyhill viaduct, Haymarket).
- In districts that have jobs (`k` in `JOBS`): the giver stands where you can see and reach them.
- Then group the defects by cause and fix causes, not single houses: the smallest change in the generating code (`world.js`, `facade.js`, `front.js`, `roof.js`, `stone.js`, `shops.js`, `street.js`, `trees.js`, `marks.js`) that removes a whole class, proven with before and after pictures in three districts and an unchanged frame time. Single places go in `js/byhand.js` (corrections by hand, in city metres).
- Hand over `handover/qa/DEFECTS.md` (district, place, picture, defect, cause, fixed or not) and `handover/qa/SPEED.md` (milliseconds a frame for every district on the Mac; the slowest and why).
- Not yours: Old College, Salisbury Crags and the summit, Cockburn Street and its neighbours, the small sculptures (PC teams); the Fringe places (your own Fringe team).

### F. More real places. Branch `mac/places`

- First, in an hour at most, find out which well-known places are still plain generated blocks, or missing. Look for a model in `sights.js`, `landmark.js`, `civic.js`, `mile.js`, `gateway.js`, `gothic.js`, `cathedral.js`, `memorial.js`, `heart.js`, `calton.js`, then look at the place in the game from where a visitor would stand, beside a photograph. To check: Victoria Street and the West Bow; the Grassmarket; the Palace of Holyroodhouse, the abbey ruin and the Parliament; Dean Bridge and the Dean Village; the Shore at Leith; the Usher Hall; McEwan Hall, Teviot Row House and Bristo Square; the museum on Chambers Street; Greyfriars Kirk; the roofs of Waverley and the Waverley Steps; Haymarket station; the galleries on the Mound and the bank above them; New College and the Assembly Hall; the spire of the Hub; the Camera Obscura; St Andrew's House; the Melville Monument; West Register House; Donaldson's; Fettes; the palm house at the Botanics; the lift bridge on the canal; Portobello promenade; Craigmillar Castle; the observatory on Blackford Hill; the Forth bridges on the horizon.
- Then build the ten that do most for knowing where you are, each from photographs (Wikimedia Commons; note title, author and licence; go slowly, it refuses hurried requests), with the building kit in the appendix. Keep the surveyed outline and height that the district data already holds. Solid to walk round. Cheap: shared materials, no draw call of its own for a small thing, no picture above 1024 pixels. A new module for each group, hooked in where the other landmark modules are. Judge each beside its photograph, from the pavement and from 200 metres.
- Not yours: Old College, Salisbury Crags and the summit, Cockburn Street and its neighbours, Greyfriars Bobby and other small sculptures, the castle, St Giles', the three stadiums.

### G. Settings, a photo mode, your record, the first five minutes. Branch `mac/menus`

As it is: a title page, a pause page, one setting ("Detail"). No photo mode, no record of what you have done, little a player can adjust.

- **Settings** a player expects: look speed for mouse and for thumb, invert, field of view, loudness of voices, street and music, subtitles and their size, detail, hold or tap to run; keys shown by name and changeable (`input.js` says every key goes through the names in `hud.js`); a controller in the hand works throughout.
- **Photo mode**: stop the moment, move the camera round yourself, tilt, zoom, three looks (as shot; faded print; black and white with the maroon kept), a Gorgie Boys frame, no HUD, save a picture, and on a phone share it (the share sheet). This is how the game gets sent to friends.
- **Your record**: things worth boasting about (hearts painted, streets held, neighbourhoods taken, miles walked and cycled, fights won, pints downed, times lifted, flyers taken), kept in the save as added fields, and a card you can share.
- **The first five minutes**: teach by doing. One short tip at the moment it is needed, never twice, never a list (the owner dislikes lists of controls). A newcomer on a phone must be able to play.
- All of it in the game's own look: maroon, the title's type, few words. Nothing generic.
- New modules (`settings.js`, `photo.js`, `record.js`, `tips.js`) with short hooks: PC teams are in `hud.js`, `ui.css`, `input.js`, `touch.js`, `save.js` and `camera.js`.

### H. The city alive. Branch `mac/life`

The owner asks for "varied npcs" and "everything as it would be in edinburgh". As it is: passers-by in ones to threes on the pavements, at bus stops, on benches, outside pubs (`folk.js`); cars, buses, trams, cabs.

- Add, each cheap and each where it belongs, placed from the map data: gulls (everywhere; loud at Leith and round chip shops) and pigeons (squares and statues; they scatter when you ride through); dogs and their walkers on the Meadows, the Links, Inverleith, the towpath; joggers and cyclists on the canal, the Meadows paths and the park road; tourists with cameras and a guide with a raised umbrella on the Mile, the esplanade, Calton Hill; students round George Square; office folk with lanyards in the West End; delivery riders; a bin lorry; a queue outside a baker's and a chippy; a Sunday market in Stockbridge and the Grassmarket.
- People notice you: they look when you spray, step aside for the bike, complain when you ride on the pavement, cheer or jeer by scarf colour (football only).
- What they say as you pass: half-heard lines in Edinburgh speech, your own words, funny, never unkind about religion or where anybody is from. Text only for now: list them in `newlines.json`.
- Budget: half a millisecond a frame; far figures instanced; nothing allocated every frame. New modules with short hooks (`folk.js` and `crew.js` are being changed on the PC).

### I. Evening, night and haar. Branch `mac/light`

As it is: always the same bright day. The game has no time of day at all.

- Wanted, behind a switch (`?hour=` in the address and a setting) and with the present look as the default: a low late sun (long shadows, the sandstone glowing); dusk (shop fronts and tenement windows lit, street lamps coming on in the colours they really are, setts shining); night (the castle floodlit, Tynecastle's lights on a match night, headlights and tail-lights, buses lit inside, pub windows glowing); and haar, the sea fog off the Forth, with the spires going first.
- The day look was matched to 196 photographs. **With the switch off not one pixel may change**: compare several views before and after.
- The shadows of the still town are drawn once and kept (`js/sun.js`); only moving things are redrawn. So the hour changes in steps (when you change district, come out of a pub, start a job), not continuously. No real light for each lamp: lamps and windows glow, with cheap sprites, and the ground is lit by a term in the shared shader. On phones only if it holds 30 pictures a second.
- A new `js/hour.js` owns the state; changes in `render.js`, `sun.js`, `lamps.js`, `shine.js`, `city.js` kept surgical (the PC's seamless team and its Safari audit may touch `sun.js` and `render.js`).
- Judge beside photographs of Edinburgh at dusk and at night: Princes Street, Victoria Street, the castle from the Grassmarket.

### Appendix: the building kit (for E and F)

- `world.js`: `W` (shared), `H(x,z)` ground height, `cell(x,z)`, `mb(material,x,z)` gives a builder with `.quad(a,b,c,d,normal,[u0,v0,… four pairs],[r,g,b])` (corners counter-clockwise seen from outside) and `.tri([p,p,p],normal,[uv,uv,uv],colour)`, `MAT` (materials by name), `addSeg({ax,az,dx,dz,L,nx,nz,y0,y1,…})` a solid wall for walking and spraying, `kit(...)` wall tools, `building(b,…)`, `build()` (the order of everything), `inst(scene,geometry,material,list,castShadow,far)` instances from `[x,y,z,scale,yaw]`, `W.lod.push([mesh,far])` hides beyond `far` (`userData.near` hides closer than; `userData.sd` shadow distance), `W.cars.push({x,z,ux,uz,l,w})` a solid box on the ground, `userData.noocc=1` opts out of hidden-building culling, `userData.dyn=1` for anything that moves.
- Colours handed to `mb` are linear reflectances from 0 to 1: `lin('#hex')` in `masonry.js` converts a photographed colour. Sunlit walls photograph brighter than they are: stone wants roughly .15 to .42.
- Materials: `wall` (all stone; the colour is encoded: use `wc0(layer,[r,g,b],soot 0–7)` or `cast(rgb,soot)` from `stone.js`; layers 0 rubble courses, 2 smooth blocks, 3 rock-faced, 5 seaworn, 6 old rubble, 7 castle rubble, 10 plaster or harling, 11 and 12 brick, 13 plain dressed, 14 rustic, 29 cut tenement blocks, 45 New Town ashlar, 61 channelled ground floor), `dress` (dressings seen from far), `trim` (dressings close up), `slate`, `sheet` (grey lead), `lead` (church glass), `glass` (vertex colour `[width/8,height/8,random*.98+kind]`; kinds 0 sash, 1 office, 2 New Town panes, 3 two over two, 4 and up shops), `paint` (plain vertex colour), `metal`, `bronze`, `dial`, `road`, `pave`, `setts`, `yard`, `grass`. Avoid `MAT.smooth` for new work.
- `masonry.js`: a quick solid building after `kit(x,z,sink,g)`: `face(A,B,y0,y1,colour,openings,opts)` a wall with real openings (`win(s,y,w,h,type,{arch,point,m,bars,tr})`; types sash, plate, lead, slit, dark, door, plank, gate, louv, blind), `band`, `box`, `hip`, `gable`, `crow`, `crenel`, `spin(c,[[r,y],…],n,material,colour,{flat})` turned shapes, `prism`, `vault`, `steps`, `rampart`, `block`, `orders` (columns), `dormer`, `stack`, `turn(c,deg)`, `ring(p,l,w)`, `ST('#hex',soot,layer)`.
- `roof.js`: churches and public buildings from clean surveyed shapes `b.L` (`p` corners, `f` roof planes, `t` towers, `c` chimneys). `gothic.js`: the crown of St Giles' and the Scott Monument. `landmark.js`: the Balmoral, the National Monument, Dugald Stewart, Nelson, the W Hotel.
- A building record `b`: `b.n` name, `b.t` type, `b.k` house, tenement, flats, shop, school, shed or stand, `b.h` height, `b.y0` ground, `b.r` rings `{c:[x,z,…],e:[flags]}` (bit 0 a shared wall; the rest frontage 0 to 2), `b.ix` index. To replace a building with your own: find it by name and place in a small table, skip it in `building()` as `landmark(b,bi)` does, draw yours, and keep `addSeg` walls so it stays solid.
- Where things are: local metres, x east, z **south**. From latitude and longitude: X=(lon+3.2335)*62370, Z=−(lat−55.9385)*110574, then for a grid district `i_j` x=X−i*910, z=Z−j*670. Districts with their own origin (X,Z of the centre): `easter-road` [4223,−2573], `arthurs-seat` [4423,−576], `murrayfield` [−496,−415], `castle` [2215,−1158]. `1_-1` Haymarket; `2_-2` West End, Princes Street west, Charlotte Square; `3_-2` Princes Street east, Waverley, Old Town north; `4_-2` Calton Hill and the Holyrood side. A district shows roughly x −500 to 560 and z −410 to 410 in detail, simple masses beyond. Traffic keeps left. The road is at H−.12, the pavement at H.
- Speed counts as much as looks: merge into the shared chunks (`mb`), use the materials that exist, never a draw call of its own for a small thing, no lights or shadows of your own.

## News from the PC session

19:15 Brief written. Live version is `18f018ee` (Tam's "Hold the wall" fixed: rivals now find their way round buildings).

19:55 Section 8 added: six more jobs for the Mac (release checks, look at every district, more real places, settings and photo mode, the city alive, evening and night). The first three stand as they are.

21:40 On main now: (1) Fable's Safari, iPhone and play repairs, 19 files (input, main, veil, stone, world, hill, cull, occlude, paint, sound, few, act, body, crew, game, hud, jobs, missions, touch): merge main before your next push. (2) A socket for new modules: `js/plug.js` exports `ticks` (run every frame of play; not while a menu, the big map or a meeting card is up), `always` (every frame, menus included), `nears` (may offer a prompt: return `[words, function, 1 if usable from the bike]`) and `foot(label,'title pause',fn)` (a small link at the foot of the menu sheet). A function that throws is dropped and the game carries on. `js/tonight.js` lists add-on modules by name and fetches each by itself after the game has loaded, so one that fails to load is left out; `?plain` leaves them all out. New modules of yours may hook in this way instead of editing game.js: push your functions from your module's top level and tell the PC session the module name to list.
21:40 Changes to your jobs. Move up, as the first piece of H (`mac/life`), ahead of the later waves of the district scan: "Streets as busy as the street is" (the details were sent by message at 21:25: people are made behind the player on straight streets; spend the count in front, let people step out of open shop doors, widen the ring ahead; folk.js lines 137-141 and 167-183 and walk.js only). Struck from G and H because they are being built on the PC as add-ons: a picture of your heart to send (`photo.js`), records and a season page (`tally.js`, `season.js`), gulls and pigeons (`birds.js`), a passer-by who stops at your heart (`about.js`). Also on the PC: `screen.js` (whole screen on a Mac), a phone door that is heard on a silenced iPhone (index.html), `turf.js` (any district can be won: `SV.best.won[districtKey]=1`; colour territories from it outside the twelve story districts), `derby.js`, `score.js`, `swag.js`.

## News from the Mac session

01:45 on 25 December. The PC session went offline after its publish of 00:32 (`7c299e7c`) and has not answered since. The owner has told the Mac session to become the main session: it now merges, tests and publishes to `main` from the Mac, and has taken over the jobs of sections 6 and 8.

**PC session, if you come back: `git fetch` and merge `origin/main` into your tree BEFORE you publish anything.** `tools/publish.sh` makes its commit from your working files: published from a tree that does not hold the Mac's changes, it would silently take them all out of the live game. Then read the lines below to see what is new, and tell the owner you are back so that the two sessions do not both publish.

How the Mac publishes: the same single commit on top of `origin/main` as `tools/publish.sh` makes, with a Python port of `tools/stamp.mjs` (no node on the Mac), proven to give the same `files.json` and the same tree byte for byte. Each piece is built on its own `mac/<job>` branch, judged by agents that did not build it, mended, checked again by the lead in a real browser, and only then put online.
