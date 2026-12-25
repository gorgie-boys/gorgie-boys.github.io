# PLAN: more variety in the jobs (branch `mac/missions`)

> Handed over unbuilt by the Mac session. Paths beginning `$S` were that session's scratch folder: the notes, prototypes and pictures named there are not in the repository. Where the plan says what an agent should do tonight, read it as a design, not as a record of work done.

One document for core, the five builders, the judge and the shipper. Paths beginning `js/` are in the missions worktree. `$S` is the team scratch root (the folder that holds `gb.py`); team notes live in `$S/work/missions/`, pictures in `$S/out/missions/`. Nothing in the repository may hold a machine path, a person's name or an e-mail address.

## 1. Aim

Between story jobs there is little to do, and too many jobs are "paint a heart, fight whoever turns up". We add ten kinds of side job and three things that simply happen as you roam, each with its own verb (find, deliver, ride, carry, hide, follow, protect, photograph, hang), its own way of winning and losing, a giver or a trigger that stands where it belongs (a chippy front, a paper shop, a bus stop, the ground), a short dry talk with a last line that pays off, and targets picked afresh every run from the district's own data, so each works wherever its ingredients exist and no run repeats the last. Everything lives in new modules behind one address switch; two existing files get three one-line hooks. A side job is an ordinary job to the rest of the game, so the panel, clock, markers, G action, hold-X to leave, "Try again", being lifted or knocked down, the district edge and the pause menu all work with no further hooks. The plan is sized to be finished: ten kinds and three events that are each tested as a player, not thirteen half-kinds.

## 2. What we looked at

Before designing (pictures in `$S/out/missions/`):

- The game as it is, one run, `?test&d=0_0`: `before-roam.jpg` (HUD, street name, mini-map, "Big Shug 14 m"), `before-giver.jpg`, `before-talk.jpg`, `before-talk2.jpg` (the film-cut talk), `before-job.jpg`, `before-job2.jpg` (job panel and marker). Console clean. Frame time on Gorgie Road roaming 20.1 ms mean (p95 33), in the first job 18.3 ms, headless Chrome on a shared machine: use only as a same-spot before/after number.
- OpenStreetMap, Gorgie Road and the ground (`real-osm-gorgie.jpg`): the stands, McLeod Street, Wheatfield Street, the take-aways and bus stops along Gorgie Road. This is why givers stand at chippy fronts, paper shops and stops, and why the pie goes to the turnstile side.
- OpenStreetMap, the High Street closes (`real-osm-closes.jpg`): Advocate's, Roxburgh's, Warriston's, Anchor, Old Assembly, Borthwick's and Stevenlaw's Closes, Bell's Wynd, drawn as footways. Not all of them are walkable in the game's grid, so no kind depends on a close: routes come from the walkable grid (Flow), and closes are used when the grid has them.
- Wikimedia Commons: search results for Fleshmarket Close steps (`real-commons-close.jpg`, two photographs), a fish supper in paper (`real-commons-fishsupper.jpg`), a scotch pie (`real-commons-scotchpie.jpg`). Captured but not studied: Leith Walk on OSM, the Tynecastle and Dean Bridge pages. Nothing was downloaded into the repository; no credit line is owed.
- A second run (`$S/work/missions/arch/probe.py`, pictures `probe-meet.jpg`, `probe-talk.jpg`, `probe-job.jpg`, `probe-win.jpg`, `probe-end.jpg`) proved the design below inside the unmodified game: a person added to `WHO`/`MET` at run time, a giver `Npc` on the pavement in front of a real chippy front, `TYPES.side` added at run time, then offer talk, "I'm in", panel with clock and bar, marker, lose, "Try again", walk to the target with W held, win, pay and end line. Console clean except the 404 the probe caused on purpose (see Risks: never import a file that is not there).

## 3. The switch

`?noside` in the address turns all of this off: `js/side.js` exports `ON=false`, registers nothing, never loads a package, leaves `X.side` undefined, and `tick` returns on its first line. With `?noside` the game must behave and measure exactly as before.

Test handles (only in `?test`, on `G.SD`): see 5.6.

## 4. Coordinates and place rules (everybody)

- Local metres. x is east, z is south: **north is minus z**. City metres = local + `TILE.o` (`import {T as TILE} from './tile.js'`). Never store city metres; plans are local and die with the district.
- The player looks along (−sin yaw, −cos yaw). To face a point: `PL.yaw=Math.atan2(-(tx-PL.x),-(tz-PL.z))`. Bodies (`Npc`, `Fan`) face +z at yaw 0: `yaw=Math.atan2(dx,dz)`.
- Heights: `footY(x,z)` for anything that stands, `H(x,z)` for bare ground.
- `cell(x,z)`: 0 open ground or pavement, 1 road, 2 building. `W.wet(x,z)` is water.
- The district core is `[-425,485,-335,335]` (x0,x1,z0,z1); past it the district changes, and that is refused during a job. Every giver, target and spawn is inside `IN=[-385,445,-295,295]`.
- A target or a standing spot is always produced by `SD.safe()` (open ground, not wet, inside `IN`) and checked with `SD.reach()` (walkable from where the run starts). No exceptions; a plan that cannot satisfy both returns `null` and the kind is simply not offered there.
- Text shown or spoken may use street names from the map data. It never uses a stadium's name, a shop's name, a stop's name, a bus route number, a real person, a sponsor, an operator or a police force. Say "the ground", "the chippy on {street}", "the polis".

## 5. Modules

### 5.1 Files

| File | Owner | First line |
|---|---|---|
| `js/side.js` | core | `// Side jobs and street events: the framework. Kinds register here; every place comes from the district's own data.` |
| `js/sidelines.js` | core | `// Side jobs: the words of the core kinds, and the people who give side jobs.` |
| `js/side_wheels.js` | wheels | `// Side jobs on the bike: the paper round and the time trial.` |
| `js/side_hot.js` | hot | `// Side jobs you carry: the fish supper and the match-day pie.` |
| `js/side_quiet.js` | quiet | `// Side jobs done unseen: the stencil run, the tail, and the polis sweep.` |
| `js/side_feet.js` | feet | `// Side jobs with your mates: the scarf seller, a mate cornered, wet paint.` |
| `js/side_eye.js` | eye | `// Side jobs with an eye: the photograph for Tam and the banner.` |
| `newlines.json` (top of the branch) | core, then the shipper | a JSON array of `{"id","speaker","text"}` |

Core creates the five package files as stubs (comment line, `import * as SD from './side.js';`, nothing else) so no builder ever creates or edits a file another agent owns. A builder edits only its own one file. Nobody but core edits `side.js`/`sidelines.js`; if a builder needs a framework change it writes the need in `$S/work/missions/NOTES.md` and works round it in its own file.

### 5.2 How a side job runs (proved in the probe)

A side job is a job whose type is `side`. `side.js` adds one entry to the exported `TYPES` object of `missions.js` at run time (the file is not edited) and that entry hands every call to the registered kind:

```js
TYPES.side={begin(J){...kind.begin(J,J.plan)},tick(J,dt){...},end(J,ok){...kind.end; clean(J)},
  heart:(J,p,q,quick)=>..., painted:..., spat:..., entered:..., back:j=>j.from};
```

The descriptor handed to `jobs.js` (never added to `JOBS`):

```js
{id:'sd_'+kind, t:'side', kind, who, title, pay, xz:[x,z], from:[x,z], say:[{who:'Name',t:'text',id:'sd_...'}], plan}
```

`xz` is where the giver stands, `from` where "Try again" puts you (a safe spot 1.5 m from `xz`, or the place the run started for calls and events). Three ways in:

- **stand**: the descriptor sits in the array `X.side`; hook H3 makes `jobs.js` treat it like any giver: it creates the `Npc`, shows the marker (in view within 150 m), offers "Talk to …", runs the offer talk with "I'm in" / "No the now", and starts the job. `who` must be unique per stand and must not be a story person (`givers()` keeps one job per `who`).
- **call**: a story person rings (`who:'tam'` and so on): `SD.say(who,id,lines,{far:1,yes:()=>JB.start(desc),no,yesText:'I\u2019m in',noText:'No the now'})`, started by the scheduler at a quiet moment.
- **event**: the scheduler shows one line (`HUD.toast(text,1)`, `S.alert`) and calls `JB.start(desc)`. The banner shows title and pay. Hold X leaves it, as for any job. After a lost event `side.js` clears `X.again` (a happening is not retried).

Facts about `jobs.js` every kind must respect: `start` clears heat, scatters loose fans and sets `X.nopolis=true` (a kind that wants police sets `X.nopolis=false` in `begin`); the clock runs when `J.time<900` and ends the job with `J.late||'Out of time.'`; the kind's `tick` does not run during a talk, a film shot, or while down; `lose` removes every fan marked `jobbed`; "Try again" teleports to `from` and calls `begin` again with a fresh `J` (so `begin` must rebuild everything, and `end` must leave nothing behind); spraying raises heat only outside jobs, so a stealth kind does its own sums; during a job the player cannot use doors, shops or trams.

`J` fields the HUD reads: `J.line` (panel text, keep under 40 characters), `J.time` (seconds; under 900 shows a clock), `J.part` (0 to 1 draws a bar), `J.t` (markers `{x,z,y,label,main,r}`), `J.hint` (string or function, bottom line), `J.near` (function returning `[text,fn,1]` for the G / Use button, or null), `J.size` (auto-heart size for hold-F), `J.late`, `J.done` (win banner title), `J.fixed` (cannot be left), `J.hold` (clock paused).

### 5.3 `js/side.js` exports

```js
export const ON;                      // false with ?noside
export const IN=[-385,445,-295,295];
export function tick(dt,fr);          // the frame hook: scheduler at 1 Hz, nothing else
// registering (packages call these at import; all are no-ops when !ON)
export function person(key,{n,no,met,g,b,s});   // n name, no card number (see 5.5), met strapline, g 'm'|'f', b [preferred bodies], s scale
export function kind(id,def);         // see 5.4
// talk and police: the ONLY two doors to them
export function say(who,id,lines,o);  // now JB.talk(who,id,lines,o); later scenes.js scene()
export function bark(f,text,hold);    // one line over a head: HUD.bubble(f,text,hold); f needs {x,z,tall}
export function pressure();           // 0..100; now PL.heat; later wanted() from polis.js
export function addHeat(n);           // raise it (clamped 0..100)
export function use(o);               // {scene,wanted}: the PC session plugs its modules in with one line; nothing is imported that is not there
// words
export function L(kindId,key,vars,i); // one line object {who,t,id} from the kind's words (i picks a variant, default random)
export function LL(kindId,key,vars);  // every line under key, in order, as an array
// ending a run
export function done(J,o);            // o {pay,line,who,npc,best,banner}: pays, counts, saves, then says the pay-off line
export function fail(J,why);          // JB.lose(why); for an event also clears "Try again"
// the district's own data (cached per district; all local metres)
export function D();                  // the digest, see below
export function safe(x,z,far=8);      // [x,z] on open ground, not wet, inside IN; or null
export function reach(a,b,max=450);   // walking metres from a [x,z] to b [x,z] round buildings (Flow), or Infinity
export function trail(a,b);           // points [[x,z],...] about 4 m apart walking from a to b, or null (for an Npc.walk)
export function kerb(st,i,side);      // safe pavement spot beside point i of street st, side 1 or -1; or null
export function inIN(x,z);
export function rng(seed);            // seeded 0..1 generator
// run helpers (things made with these are cleaned at the end of the run, won or lost)
export function mark(J,x,z,label,o);  // adds a marker to J.t and returns it
export function prop(J,obj);          // adds a THREE object to the scene; removed and disposed at the end
export function gang(J,team,n,at,o);  // n rivals at a safe spot near at from which they can walk to at; marked jobbed
export function npc(J,key,x,z,yaw);   // a JB.Npc that belongs to the run (keep=1; removed at the end)
export function lend();               // bring the bike to the player's side
export function K(a,t);               // key name or thumb prompt for a hint (copied from missions.js)
export function ring(v,label);        // X.ring=[v,'#ffd267',label]
// tests
export function voiceList();          // every spoken line [{id,speaker,text}] of every registered kind
```

The digest `D()` (built once per district on first use, a few milliseconds; never per frame):

```js
{k, name,
 streets:[{n,c,w,len,p:[[x,z,tx,tz],...]}],  // named roads merged by name; a point about every 10 m where the centre line is inside IN and on cell 1; (tx,tz) unit direction; streets under 60 m dropped; longest first
 main,                                       // longest street of class primary/secondary/tertiary, else streets[0]
 shops:[{kind,x,z,nx,nz,street}],            // open shop fronts inside IN; x,z a safe spot 1.6 m out from the door; (nx,nz) points out of the wall
 stops:[{x,z,shelter}],                      // bus and tram stops inside IN; x,z a safe spot beside
 benches:[{x,z,dir}], boxes:[{x,z}],         // map.fur kinds 0 and 2 inside IN, safe spots
 ground:{x,z}|null,                          // centre of a stadium outline (map.stad) if one lies inside IN
 doors()}                                    // lazy, cached: house doors [{x,z,nx,nz,street,wx,wz}] from wall segs with art kind 'door' at ground level; x,z a safe spot 1.3 m out
```

`shops` kinds seen in the data: fast_food (92 of 184 districts), convenience (106), hairdresser (96), cafe (76), pub (61), bakery (45), post_office (41), newsagent (29), bookmaker (28), supermarket (24), butcher (15); 44 districts have no shop inside the core, one (`arthurs-seat`) has no stop and only four named streets. Every `plan` must cope by returning `null`.

### 5.4 A kind

```js
SD.kind('supper',{
  form:'stand',                // 'stand' | 'call' | 'event'
  who:'sd_chippy',             // stand: a person registered with SD.person; call/event: any key in WHO
  title:'Salt and sauce', pay:10,
  spot(d,rnd){...},            // stand only: {x,z} where the giver stands, from d (a shop front, a stop, a bench); null = not in this district
  plan(d,rnd,spot){...},       // the targets of ONE run, all from d, all safe() and reach()able; null = cannot be done here. Called again with a new rnd after every run.
  say(plan){...},              // the offer: 2 to 4 lines, usually SD.LL('supper','offer'+variant,plan)
  cue(plan){...},              // event only: the one line toasted when it starts
  begin(J,plan){...}, tick(J,dt){...}, end(J,ok){...},     // as a TYPES entry; optional heart, painted, spat, entered
  words:{offer0:[...],offer1:[...],mid:[...],win0:'...',win1:'...',cold:'...'},   // key -> string or array of strings
  speak:{win0:'sd_punter'}     // optional: who says a key, default the kind's who
});
```

- A line's id is `sd_<kind>_<key>_<i>`. `{street}`, `{n}` and other `{slots}` in a line are filled from `vars`. Prefer no slot in a spoken line (a voiced line cannot change); put the street on the panel or the marker.
- `rnd` is seeded from the district key, the kind and how often the kind has been won, so a second run gets different streets and targets, and a test can be repeated.
- A kind never touches the save, never calls `JB.win`/`JB.lose` itself (use `SD.done`/`SD.fail`), never adds to `J.t` except through `SD.mark`, and puts nothing in the scene except through `SD.prop`, `SD.gang`, `SD.npc`.
- `SD.done(J,{pay,line,who,npc,best,banner})`: sets the pay for this run, calls `JB.win()`, forgets the job in `SV.done` so every run pays in full and the giver's marker stays fresh, counts the run in `SV.side`, and 1.3 s later says the pay-off `line` through `SD.say`.

### 5.5 People

`SD.person(key,{n,no,met,g,b,s})` writes `WHO[key]=[n,body,s||1]` and `MET[key]=[no,met]` (the first-meeting card: number and strapline, proved in `probe-meet.jpg`). The body is chosen when the stand is placed: the first of `b` that is loaded (`ready()`), else a loaded body of the right sex from the district's own faces (`faces()` in `folk.js`) that no story person and no other side person here uses; if none is loaded the stand waits a second and tries again. No body is ever downloaded for a side job. Card numbers: core 11 to 12, wheels 13 to 14, hot 15 to 16, quiet 17 to 18, feet 19 to 20, eye 21 to 22. Names are roles or invented nicknames ("The Chippy", "Wee Gav"), never a real person.

### 5.6 The scheduler (inside `tick`, once a second)

- Unlocked when `X.test` or `SV.done.shutter` (the opening is not made busier).
- **Stands**: on arriving in a district, and whenever a package registers late, work out which stand kinds fit (`spot` and `plan` both non-null), order them never-done first, then least-done, then by a hash of district and `SV.side.r`, and keep the first 3 (2 when `PHN`) that are at least 60 m from each other and 25 m from every story giver. Write the descriptors to `X.side` and call `JB.whole()`. The set stays until the district changes; after each run the same giver gets a new plan.
- **Calls and events**: a quiet clock counts down only while roaming calmly (`X.on`, no job, no "Try again", no talk, no film shot, no intro or title, not in a room, not down or being lifted, heat under 25, no raid alert, not in the castle or on the hill). It starts at 90 s in a new district and 120 s after any job, and when it reaches 0 one fitting call or event starts (events twice as likely as calls, never the same as last time); then 150 to 270 s. In `?test` nothing starts by itself unless `G.SD.auto(1)`.
- Test handles on `G.SD` (set on the first tick in `?test`): `kinds()` (ids), `show(id)` (puts that stand in this district now and returns its giver's `[x,z]`), `ring(id)` (the call or event starts now, as the scheduler would start it), `force(id,seed)` (starts the run with no talk), `auto(v)`, `plan(id,seed)` (returns a plan without starting, for checking a hundred seeds), `voiceList()`, `D()`.

## 6. Hooks (three one-line edits, made by core)

| | File | Anchor (exact) | Change |
|---|---|---|---|
| H1 | `js/game.js` | the line `import * as MI from './missions.js';` | add after it, on its own new line: `import * as SD from './side.js';` |
| H2 | `js/game.js` | the line beginning `  if(X.on&&(sat-=dt)<0){sat=6;keep();save()}` (inside `tick`) | add after it, on its own new line: `  if((X.on\|\|PL.down>0)&&!W.room)SD.tick(dt,fr);` (two plain pipe characters) |
| H3 | `js/jobs.js` | `const here=()=>JOBS.filter(j=>j.k===TILE.k&&openJob(j));` | becomes `const here=()=>JOBS.filter(j=>j.k===TILE.k&&openJob(j)).concat(X.side\|\|[]);` |

H3 is the hook where jobs are offered, H2 the hook in the frame loop, H1 the import. Nothing else in any existing file changes: not `lines.js`, not `missions.js`, not `save.js`, not `hud.js`, not `ui.css`, and never `files.json`, `sw.js` or the version stamp in `index.html`. The PC session is editing `game.js` and `jobs.js` tonight: the shipper merges `origin/main` before every push and, on a conflict, keeps the PC's line and puts the hook back.

`side.js` loads the packages itself, after its own exports exist: `for(const p of['wheels','hot','quiet','feet','eye'])import(`./side_${p}.js`).catch(e=>console.error('side '+p,e))`. A broken package therefore shows as one console error and cannot stop the game loading. The files always exist (stubs), so there is never a 404.

## 7. The saved game

One field is added, by `side.js` at import (before `loadSave()` runs, so it is loaded and merged): `SV.side={n:{},best:{},r:0}`.

- `n`: kind id to runs won. Absent: `{}`.
- `best`: kind id to best score (the kind says what it measures). Absent: `{}`.
- `r`: side runs won in all, drives the rotation of stands. Absent: 0.

Nothing is renamed or removed. `SV.done` gains a side id only for the instant of `JB.win()`. `SV.met` gains the keys of side people met (an existing object field). An old save without `side` loads with the defaults; a save with `side` loaded by a build without `side.js` ignores it. `wipe()` (new game) does not know the field, so `side.js` resets it when `!saved()` outside `?test`.

## 8. Speed budget

- Roaming with no side job: under 0.05 ms a frame (one test and a once-a-second scheduler). Building the digest or a plan may take up to 15 ms once, at a moment nothing else is happening; never in the middle of a run.
- In a run: under 0.3 ms a frame added, no allocation per frame (reuse objects), no walk over `W.segs` or `W.map.roads` per frame, `facade()` and `reach()` only when planning, at most one Flow search every half second for something that moves (prefer the shared `X.flow`, which already leads to the player), at most 6 extra draw calls, at most 2 bodies beyond the giver, at most 5 rivals (3 when `PHN`).
- Measured with `g.frame_ms()` standing on the same spot of Gorgie Road in `?test&d=0_0`, three alternating runs with and without `?noside`: the difference must be inside the noise and never more than 5%. Each builder also measures its own kinds mid-run against roaming on the same spot (within 1 ms).
- On a phone (`PHN`, also `?lite`): 2 stands instead of 3, gangs of at most 3, no cloth or flying props beyond one, no body beyond the giver and one walker. Thumb play: every action is on a button that exists (Use/G through `J.near`, Spray/Bell through `hook.throw` or the fire button, hold-F heart); a kind never needs two buttons at once or a key with no button; prompts use `SD.K`.

## 9. The kinds

Ten kinds and three events. Pay is 6 to 14 pounds. Every kind: 2 offer variants and 2 pay-off variants so a second run reads differently; the last line pays off and nobody explains it.

| id | pkg | form, giver and where | what you do | win / lose | fits where |
|---|---|---|---|---|---|
| `clues` | core | call from Tam | find three places from three clues, one at a time, by reading the streets; no marker until you are warm | third place found / the clock | everywhere (streets-only clues as fallback) |
| `paper` | wheels | stand: paper-shop woman at a newsagent or convenience front, else any shop, else a stop | on the bike, lob a paper at 8 doors in order down one or two named streets | all in before the clock / clock, or papers run out | any district with a named street of 150 m with doors or kerb points |
| `sprint` | wheels | stand: a courier at a stop or kerb on the main road | time trial through 5 gates on the main road and a side street against his ghost; he gets 4% quicker each time you win; on foot round the paths where there is no main road | finish before the ghost / ghost first | everywhere with 400 m of streets |
| `supper` | hot | stand: the chippy at a fast_food front | carry a fish supper to a door 150 to 320 m off before it goes cold; run all you like; two hungry lads half way take a quarter of the warmth if they lay a hand on you; the bike triples the cooling | reach the door warm, pay by warmth / stone cold | districts with a chippy (92) |
| `pie` | hot | stand: a mate at a bakery, butcher, cafe or convenience front | a pie and a hot cup to a mate in the queue (the turnstile side of the ground, else a bus stop) before kick-off; the cup spills with speed, sharp turns and bumping folk | arrive with some left, pay by what is left / empty cup or the clock | districts with such a shop and a ground or a stop |
| `stencil` | quiet | stand: a lassie with a stencil at a hairdresser's or any front | five small hearts (hold F, `J.size=.6`) on five walls across two or three streets, in time, with nobody watching while you spray | five done / the eyes bar fills (witness within 12 m with a clear view while you spray) or the clock | everywhere `facade()` finds five walls |
| `tail` | quiet | call from Isla | follow a rival tagger to his wall: stay 12 to 38 m behind; he looks back now and then | he reaches the wall and you get within 5 m / he clocks you, or you lose him | everywhere `trail()` finds 180 to 320 m |
| `sweep` | quiet | event | the polis sweep your street: get out of sight and stay out until the heat is off | pressure under 8 / lifted (the game's own arrest) | everywhere |
| `escort` | feet | stand: the scarf seller at a stop or corner on the main road | walk him to the ground (else to his pitch at the far stop); he only walks while you are near; two lots of scarf-snatchers come out of side streets | arrive with scarves left, pay by scarves / none left, or you leave him | everywhere `trail()` finds 200 to 350 m |
| `mate` | feet | event | a mate is cornered two streets off: get there and see them off | all rivals down or running / too late, or you go down | everywhere |
| `tagger` | feet | event | a crew is half way through a tag: get there before their bar fills, see them off, then hold F to put a heart over it | heart painted / their tag finished | everywhere `facade()` finds a wall 80 to 180 m off |
| `photo` | eye | call from Tam | a photograph of a rival's tag from the chalk mark across the street: stand on it, first person, frame it, press Use | photograph taken, pay by framing / the clock, or the two lads minding it get you | everywhere `facade()` finds a wall with open ground opposite |
| `banner` | eye | stand: the banner man at the main road | tie one end, carry the other 12 to 18 m along a bridge parapet (else the longest clean wall on the main road), tie it, stand back; two lads come to cut it | both ends tied, then a film shot / they hold the first knot 4 s, it rips (over 22 m), or the clock | everywhere with a bridge deck or a clean wall |

Optional eleventh kind, only if a builder is finished and tested early: `mind` (feet): keep watch at both ends of a street while a mate paints, whistle (Use) in time.

Rivals must always be able to reach the player: every rival comes from `SD.gang`, which only spawns where `reach()` to the action is finite, and rivals chase with the game's own Flow. None may be won by standing still: every kind needs ground covered, and each builder checks that a player who never moves loses.

## 10. Core (one agent, about 30 minutes, pushed on its own)

Files: `js/side.js`, `js/sidelines.js`, `newlines.json`, the five stubs `js/side_wheels.js`, `js/side_hot.js`, `js/side_quiet.js`, `js/side_feet.js`, `js/side_eye.js`, and the three hook lines in `js/game.js` and `js/jobs.js`.

Build in this order, and stop adding when the time is gone (the order is the priority):

1. `side.js` skeleton: `ON`, save field, `kind`, `person`, `TYPES.side`, `done`, `fail`, `say`, `bark`, `pressure`, `addHeat`, `use`, `L`/`LL`/`voiceList`, `mark`, `prop`, `npc`, `gang`, `lend`, `K`, `ring`, `rng`, cleaning at the end of a run. `gang`, `lend`, `K`, `mark` follow the private helpers of the same names in `missions.js` (copy, do not import: they are not exported).
2. The digest `D()`, `safe`, `inIN`, `reach`, `trail`, `kerb` (one Flow of its own, made per district, used only when planning).
3. The scheduler and the test handles; the three hooks; the stubs; the package loader.
4. The kind `clues` in `sidelines.js` (words) and `side.js` or `sidelines.js` (logic, core's choice): Tam rings; three places, each a set of spots that all count (any stop on a named street; a shop of a kind on a street; the corner of two named streets; a post box on a street; the ground), each 60 to 350 walking metres on; the panel shows "Clue 2 of 3" and the clue; no marker; within 15 m a tick and "Warm."; within 4 m found, with a line from Tam; after 45 s without a find a loose marker ("About here", up to 25 m out) so nobody is stuck; 100 s a clue plus walking time; pay 10, 12 with no loose marker used.
5. `newlines.json` from `G.SD.voiceList()`.

Done means: the game loads with a clean console with and without `?noside`; with `?noside` nothing of ours exists (`X.side` undefined, no `TYPES.side`); `python3 $S/gb.py check` passes; in `?test&d=0_0` and one other district `G.SD.ring('clues')` gives the call, "I'm in" starts it, and it is won by walking with keys held; a lost run offers "Try again" and works; a throwaway stand registered from the test page (as in `probe.py`) appears, talks, starts, pays and offers again with a different plan; `G.SD.plan('clues',s)` for 100 seeds in three districts (include `arthurs-seat` and `castle`) never returns a spot in a building, in water or outside `IN`; frame time on the spot equals `?noside` within noise. Drop first: `kerb`, then `trail` (leave a clear stub that returns null), then the corner clue. Never drop: the switch, the cleaning, `safe`/`reach`, the test handles.

## 11. The five packages (at the same time, after core)

Common to all five: own one file, edit no other repository file. Read `side.js` first, then the parts of `missions.js`, `crew.js`, `jobs.js`, `act.js` named in your section. Order of work is the priority order; test the first kind completely before starting the second. Test alone with `G.SD.show(id)` or `G.SD.ring(id)`, then as a player (keys held, no teleporting once the run starts) from the talk to the pay, in `0_0` and one more district, and once with thumbs (`?test&lite&touch`, 390 by 844); plan ONE browser run that does all of it and saves pictures as `$S/out/missions/<pkg>-*.jpg`; look at them. Check `G.SD.plan(id,s)` for 100 seeds in three districts. Append a section to `$S/work/missions/PLAYGUIDE.md` (how to start and play each of your kinds as a player, what winning and losing look like) and anything others should know to `$S/work/missions/NOTES.md`. Do not commit. Done means: each kind can be won and lost by a player with keys and with thumbs; a player who stands still loses; a second run picks other targets; the console is clean; nothing is left in the scene, on the HUD or in `hook` after a win, a loss, a "Try again" and a hold-X; the frame time is in budget; every spoken line is in `words`.

### wheels: `js/side_wheels.js`

1. `paper`. Giver from `d.shops` (newsagent, convenience, else any, else a stop). Plan: one or two residential streets within 250 m; 8 doors (6 when `PHN`) from `d.doors()` on them, ordered along the street, at least 12 m apart; fall back to `kerb` points when a street has no doors. `begin`: `SD.lend()`, numbered markers, only the next one main. Throw with the fire button on the bike through `hook.throw` (read how `scarves` in `missions.js` sets and clears it; clear it in `end`): it aims itself at the next door if that is within 9 m, the paper (one small box, an arc of half a second) lands, tap sound, count; out of range or over 7 m/s it lands in the hedge and is wasted; the bag holds the doors plus 3. Clock: route length at 5.5 m/s plus 4 s a door plus 20 s. Pay 8 plus 1 for every 5 s left, at most 14.
2. `sprint`. Giver at a stop or kerb on `d.main`. Plan: 5 gates (markers with a wide `r`) along `d.main` and one side street, a loop of 500 to 900 m that `reach()` confirms; where the district has no such road, the same on foot round what streets there are. The ghost is a number, not a body: a marker "Him" moves along the route at his pace (start from 6.5 m/s on the bike, 3.6 on foot, 4% quicker for each win, at most 30%) and the bar shows your lead. `SV.side.best.sprint` is your best time, shown in the offer.
Drop first: the foot variant, then the side-street leg.

### hot: `js/side_hot.js`

1. `supper`. Giver at a `fast_food` front. Plan: a door from `d.doors()` 150 to 320 walking metres away on another street. Warmth bar `J.part` from 1 to 0 over the walking time at 4 m/s times 1.5; riding the bike cools three times as fast; at half way `SD.gang` brings two lads from a side street who cost a quarter of the warmth each time one lands a hand on you (read `on.hurt` in `crew.js`). Arrive within 2.5 m: a line from the door (`SD.bark` at the door spot), then `SD.done` with pay 4 plus 10 times the warmth. A paper parcel in the scene is optional (one box).
2. `pie`. Giver at a bakery, butcher, cafe or convenience front. The mate waits in a short queue (himself as an `SD.npc`, plus up to three `hold` fans, one when `PHN`) on the pavement nearest `d.ground`, else at a stop 150 to 300 m off. Spill bar: rises with speed over walking pace, with turning hard, and when you brush a passer-by (`folk` within .7 m while you move); the kick-off clock is route length at 2.6 m/s plus 15 s. Pay 4 plus 8 times what is left.
Drop first: the lads in `supper` only if they cannot be made fair; then the queue extras.

### quiet: `js/side_quiet.js`

1. `stencil`. Read `quietly` in `missions.js` for the sums. `begin` sets `J.size=.6`, `X.nopolis=false`. Five walls from `facade()` near points on two or three streets (call `facade` when planning, never per frame). The kind's `heart(J,p,q,quick)` counts a heart within 6 m of an open target and returns true. While you spray (`PL.on` or the hold-F heart in progress), each passer-by or fan within 12 m with a clear line (`clear()` from `crew.js`) fills the eyes bar; add the same to `SD.addHeat`; full bar: `SD.fail(J,…)`. Clock: route at 2.5 m/s plus 6 s a wall plus 25 s.
2. `sweep` (event). `X.nopolis=false`; set pressure to 40; two police from `spawn('police',2,…)` 45 to 70 m off on your street; panel "Get out of sight" with the bar showing pressure; won when `SD.pressure()<8` for 3 s; lost through the game's own arrest (it calls the job's fail). A player who stands still in the open is seen and lifted.
3. `tail`. The tagger is an `SD.npc` walking `SD.trail(a,b)` (180 to 320 m) with `Npc.walk`; you start 20 m behind. Every 6 to 10 s he slows, turns and looks for 1.6 s (bubble "…" first): inside 30 m with a clear line and moving, or inside 12 m at any time, suspicion rises; over 45 m for 6 s you lose him. At his wall he starts to spray; get within 5 m: win.
Drop first: `tail`'s look-back animation polish; then nothing: all three are wanted.

### feet: `js/side_feet.js`

1. `mate` (event). A hearts fan (`jobbed`, held in place) with 2 or 3 rivals round him at a safe spot 80 to 160 walking metres off; marker and a 60 s clock; inside 10 m the rivals turn on you (`chase`); all down or fled: `SD.done`, he says the pay-off. Read `gang`, `mine`, `foes` in `missions.js` and the `Fan` states in `crew.js`.
2. `escort`. The seller is an `SD.npc` on `SD.trail` from his pitch to the pavement nearest `d.ground` (else a stop 200 to 350 m on). He walks only while you are within 14 m (`n.wait`), and says so when you stray. Twice on the way `SD.gang` brings 2 or 3 snatchers from a side street; while one stands within 2.5 m of him and is not down, scarves go (bar, 10 to 0). Pay 6 plus the scarves left.
3. `tagger` (event). A wall from `facade()` 80 to 180 walking metres off, two rivals at it, their bar from half to full in 45 s; see them off before it fills, then the kind's `heart` hook takes your hold-F heart on that wall (`J.size=1`) and wins.
Drop first: the optional `mind`; then the second ambush of `escort`.

### eye: `js/side_eye.js`

1. `photo`. Plan: a wall from `facade()`, and a chalk mark 8 to 14 m out along its normal on safe ground. Put a rival tag on the wall with the paint module's own calls if that is simple (read `paint.js` and how `claims.js` reads `P.patches`), else a flat painted plane through `SD.prop`. On the mark (within 2 m), in first person (`!PL.tp`), with the tag within 6 degrees of the centre of view, `J.near` offers "Take the photograph"; a viewfinder (four corner brackets, a DOM element you create and remove, styled inline, no change to `ui.css`), a white flash, pay 6 to 12 by how central and how square-on. Two lads mind the tag and come for you if you dawdle inside 10 m. Clock 150 s. Tell the player once how to switch to first person (`SD.K` for the view key or button).
2. `banner`. Find a bridge with `deckAt` from `js/bridge.js` on a street in `d`; else the longest clean wall on `d.main` from `facade(x,z,min,max,long)`. Tie end A (hold Use 2 s, `SD.ring`), carry the other end 12 to 18 m (a maroon cloth strip from A to you: one plane, updated in place), tie end B, then a film shot from across the street (copy `film` from `missions.js`). Two rivals arrive at 30 s and make for A. The banner stays up until the district changes (leave that one prop out of `SD.prop` and remove it yourself on the next `begin` or when `TILE.k` changes).
Drop first: the cloth following you (show it only when tied), then the bridge (use the wall everywhere).

## 12. Words

Dry Edinburgh Scots as in `lines.js`; short lines (under 70 characters); nobody explains the joke; the last line pays off. Football rivalry only: nothing sectarian, no songs, slogans, symbols, religion or politics, nothing unkind about where anybody is from. No real people, no imitation of a known voice, nothing copied from film, television or books. The cat Jambo, if mentioned at all, warm and proud only. The bar to clear (invented for this plan, yours to better):

- "Fish supper. He likes it hot and he likes it yesterday." … "He said it was lukewarm. He aye says that. Then he eats the paper."
- "Eight papers, eight doors. Dinnae read them on the road, it's aw bad news."
- "Three places. I'll no say where. I'll say near enough." … "Took ye long enough. I've had a pie, a pint and a wee sleep."
- "Scarves. Three for a tenner. Walk wi' me, son: last week I got as far as the lights."
- "Get us a photie o' their tag. Straight on, nae thumbs." … "Lovely. Ye can see the spelling mistake an' everything."

`newlines.json` lists every spoken line: `[{"id":"sd_supper_offer0_0","speaker":"The Chippy","text":"…"}]`. It is generated, not typed: in a `?test` page, `JSON.stringify(G.SD.voiceList(),null,1)`. Ids all begin `sd_` so they cannot collide with another branch's list.

## 13. Risks and what we do instead

| Risk | Fallback |
|---|---|
| The PC session changes the anchor lines in `game.js` or `jobs.js` | The hooks are three whole lines; the shipper re-applies them after merging `origin/main`. If `here()` is gone, add `.concat(X.side\|\|[])` wherever the givers of this district are listed. |
| A package is broken at ship time | It is loaded with a caught dynamic import; the shipper empties that package's file back to its stub (the kinds vanish, nothing else changes) and says so in HANDOVER.md. Half-done kinds are switched off by not registering them. |
| `scenes.js` or `polis.js` arrives | Nothing is imported that might not exist (a missing import logs a 404 and dirties every check). `SD.use({scene,wanted})` plugs them in; `say` and `pressure` are the only functions to change. Until then `JB.talk` and `PL.heat`. |
| A target in a wall, in water or unreachable | Only `safe()` and `reach()` produce places; `plan` returns null otherwise; `G.SD.plan(id,seed)` is run for 100 seeds in three districts by every builder and by the judge. |
| A giver's body is not loaded (phones load 6 faces) | The stand waits; it never downloads. With no stand the calls and events still come. |
| An event interrupts something | The calm test in 5.6; events never start in `?test` by themselves; hold X leaves any of them. |
| Three browsers for every agent | One planned run per builder; `G.SD.force` for quick loops; the judge does the long play. |
| Frame time | Budget in section 8; planning work happens once; a kind over budget loses its extras (gang size, props) before anything else. |
| Time runs out | Core ships alone first. Then whichever packages are whole. The order inside each package is the order to drop from the end. Ten kinds and three events is the target; eight kinds finished beat twelve unfinished. |

## 14. For the shipper

- Never push to `main`, never force-push, never rewrite history, never `git stash`, never run `tools/publish.sh`; never change `files.json`, `sw.js` or the version stamp in `index.html`. If `git push` wants a sign-in, tell the owner; never ask for a password or token.
- Before each push: merge the latest `origin/main` into `mac/missions`, re-apply the hooks if they conflicted, run `python3 $S/gb.py check`, load the game with and without `?noside`, regenerate `newlines.json`.
- `HANDOVER.md` begins with the line `READY` only when everything in the branch is finished and switched on. It says: what was looked at (section 2), the three hooks, the switch, the save field, how to plug in `scenes.js` and `polis.js` (`SD.use`), the kinds and events and where each fits, what does not work yet, and that `newlines.json` may meet another branch's file of the same name (join the arrays).
- Several small READY pushes: core alone, then packages as they pass the judge. Last push by 01:45.
