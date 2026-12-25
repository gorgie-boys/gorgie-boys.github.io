# PLAN: job C, "More of the Fringe" (branch mac/fringe)

> Handed over unbuilt by the Mac session. Paths beginning `$S` were that session's scratch folder: the notes, prototypes and pictures named there are not in the repository. Where the plan says what an agent should do tonight, read it as a design, not as a record of work done.

Everybody on this team builds from this one document. Read sections 1 to 8 whatever your package is, then your own package in section 9 or 10.
`$S` below means the Mac team's scratch folder (not in the repository). The worktree is `$S/fringe`. `$S/main` is a read-only copy of main.

## 1. Aim

Today the festival is six acts with thin, still rings on the High Street and nothing anywhere else. When this job is done the festival is in the places it is really in: the High Street and the two squares off it, the Mound precinct, the Grassmarket, Bristo Square and George Square, the Meadows, the bandstand, St Andrew Square and George Street. In each there are people with flyers who step into your way, make a pitch, follow two steps and give up; eleven new kinds of act with crowds that gather, clap and laugh on cue and drift away; posters on every railing, bunting, venue signs, box-office huts with queues, stalls and tents; and it is part of the game: flyerers slow you in a chase, a crowd hides you from the police, and you must not ride through a performer's circle. It costs nothing away from those places, is thinner but present on a phone, and one word in the address (`?oldfringe`) gives back the game exactly as on main.

Finished and excellent beats vast. Each package has a "drop first" list. Use it.

## 2. What we looked at

In the game (pictures in `$S/out/fringe/`):
- `before-mile-jug.jpg`: High Street by St Giles'. A juggler on a box in a rope circle, one sparse row of about thirty standing people, a poster drum, a hat, one flyer person. Thin and still, nothing overhead.
- `before-mile-pipe.jpg`: Lawnmarket. A loose half ring of twelve, the piper hidden behind them, nothing festive in view.
- `before-mile-stat.jpg`: the bronze statue against St Giles' wall, five watchers, a hat.
- Not photographed in the game: the Mound precinct, the Grassmarket and the bandstand (two runs died under machine load; one gave only numbers). What we do have from that run is the open/road/building grid of the Mound precinct: the paved area east of the Royal Scottish Academy is open ground about 35 m by 70 m, and the buildings are where the map says.
- Numbers from that run, under very heavy machine load, so not a fair baseline: at the juggler ring 281 people, 427 draw calls, 1.11 M triangles.

The real thing (looked at only, nothing copied):
- OpenStreetMap, three views (`real-osm-mound.jpg`, `real-osm-highstreet.jpg`, `real-osm-bristo.jpg`): the Mound precinct is a paved strip between the Royal Scottish Academy and the gardens, from Princes Street to the National Gallery; West Parliament Square is the open square west of St Giles', Parliament Square wraps round its south, the Mercat Cross stands at its east end, Hunter Square is the small square by the Tron Kirk; Bristo Square is a paved square about 55 m by 70 m with McEwan Hall and Teviot Row House on its south side and Middle Meadow Walk running south from its corner.
- Wikimedia Commons search pages, thumbnails only (`real-commons-a.jpg` "Edinburgh Fringe street performer", `real-commons-b.jpg` "Edinburgh Fringe Royal Mile", `real-commons-c.jpg` "Edinburgh Fringe flyers posters"). What they show: a circle show is one performer in a wide empty circle of cobbles, six to eight metres across, with a folding metal stand to climb on, a mat, a small black speaker on the ground and a case; the crowd stands three or four deep with the front row often sitting on the ground; fire torches and fire eating; a stilt walker in bright clothes head and shoulders over the crowd; a silver living statue; flags hung across the High Street from building to building; a board covered edge to edge in posters with no gap between them.
- The map data of the districts (names of squares, lanes, buildings), measured by script. The table in section 5.2 comes from it.

## 3. The switch

`?oldfringe` in the address. With it, `js/fringe.js` never fetches `js/fest.js`, so not one line of this job runs and not one of its files is requested: the game is main.

Two more, for us:
- `?fest=flyer,dress` loads only the named packages (ids from section 10). Use it to test a package alone and to find which one costs what.
- `?festmark` stands a tall coloured post at every place and every pitch, so a picture shows where things will go. With it, a pitch whose act kind nobody has registered gets a stand-in act: the post, a ring of twelve (`ring(a,{n:12})`) and a hat. That lets flyer and play be tested before the acts packages exist.

## 4. Coordinates and rules of the ground

- Everything in the scene is in local metres of the loaded district. Local = city metres minus `TILE.o` (`import {T as TILE} from './tile.js'`). East is +x, north is minus z.
- The places table is typed in CITY metres. Only `js/fest.js` converts. Packages receive and use local metres only.
- Height: `footY(x,z)` from `./world.js` (the ground under feet, kerbs and steps included).
- `cell(x,z)` from `./world.js`: 0 open ground, 1 roadway, 2 building.
- A `Walker` and a `Person` face along (sin yaw, cos yaw). To face a point: `Math.atan2(px-x, pz-z)`. The player looks along (minus sin `PL.yaw`, minus cos `PL.yaw`).
- A place is live in every district whose core, grown by 100 m, holds its anchor (`CORE=[-425,485,-335,335]` from `./tile.js`). So a place near an edge is there on both sides of the page load, in the same spot.
- Deterministic: every place has `p.R = rng(seed)` (`rng` from `./world.js`) seeded from its id. Use `p.R` or `a.R` for anything that decides where a thing stands or what it looks like, never `Math.random()`, so both sides of a district edge agree. `Math.random()` is fine for timing and behaviour.

## 5. Modules

Six new files. Line 1 of each is the comment given here; line 2 of each is `// Every show and act here is made up.`

| file | owner | line 1 |
|---|---|---|
| `js/fest.js` | core | `// The wider festival: the places beyond the six acts on the Mile, the crowd rings, the hat, and the one door the other festival files come in by. ?oldfringe leaves all of it out.` |
| `js/festflyer.js` | flyer | `// The people with the flyers: they step into your way, make their pitch, follow two steps and give up. The card you are handed, and the paper that ends up round the bins.` |
| `js/festacts1.js` | acts1 | `// Street acts, the showmen: the statue who moves for a coin, fire on a tall unicycle, the escape artist, the magician inside his rope, and the piper at the bandstand.` |
| `js/festacts2.js` | acts2 | `// Street acts, the quieter end: a string quartet, five voices and no instruments, the silent disco tour, the caricaturist, the poet with a typewriter and the one-man band.` |
| `js/festdress.js` | dress | `// What the festival hangs on the town: posters on every railing, bunting, venue signs with numbers, box-office huts and their queues, stalls, tents on the Meadows, the bandstand.` |
| `js/festplay.js` | play | `// The festival as part of the game: a crowd to hide in, a circle you must not ride through, people who drift up to a show and away again, and what each place sounds like.` |

The five package files are first written by core as three-line stubs (the two comment lines and `export function init(){}`), so the game never asks for a file that is not there. From that moment each stub belongs to its package's builder alone, who replaces it whole. That is the one exception to "builders do not edit existing files".

### 5.1 How it hangs together

- `js/fringe.js` fetches `js/fest.js` with a dynamic `import()` (section 6). If that fails, the Mile carries on as before.
- `fest.js` `init` finds the live places, reserves the pitches, then fetches the five packages with `import()`, each in its own try/catch (`Promise.allSettled`). A package that is missing, half written or broken is skipped with one `console.warn`; the others and the game are untouched.
- Each package file does `import * as FE from './fest.js'` (safe: core is finished first, and `fest.js` only ever imports packages dynamically, so there is no circle) and exports exactly one thing: `export function init(){...}`. Inside `init` it registers what it has with `FE`. It may return a promise; core does not wait for it but catches its failure.
- Order: core reserves pitches, calls `init` of acts1 and acts2 (they register act kinds), builds the acts on the bill, then calls `init` of dress, flyer, play.
- Every call core makes into a package (`init`, `make`, `tick`, `say`, `use`, an `every` function) is inside try/catch. On a throw core warns once and stops calling that thing. A package can never stop the game loop.
- Packages import the game's own modules freely for READING and for the calls named in this plan (`three`, `./world.js`, `./state.js`, `./people.js`, `./folk.js`, `./crowd.js`, `./sound.js`, `./say.js`, `./few.js`, `./bike.js`, `./shut.js`, `./tile.js`, `./render.js`, `./cull.js`). No package imports another package. Nobody statically imports a file that is not on main today (`polis.js`, `scenes.js` and the rest).

### 5.2 The places (in `js/fest.js`)

Anchors are city metres, measured tonight from the map data by name; "from" says which named thing each came from, and core uses that name at load to orient the place where the data has it (direction of the square's lanes, the long side of the building). `tier` is build order: A first.

| id | what | anchor (city x, z) | r | from (map data) | tier | districts where it is live (local x, z) |
|---|---|---|---|---|---|---|
| `mile` | the shut High Street | from `mile()` in `./shut.js` | len/2 | `shut.js` | A | castle (x 330..485), 3_-2 (x -185..135) |
| `wps` | West Parliament Square | 2603, -1203 | 16 | west of building `St Giles' Cathedral` | A | castle (388,-45), 3_-2 (-127,137) |
| `hunter` | Hunter Square | 2853, -1242 | 11 | ways named `Hunter Square`, class 17 | A | 3_-2 (123,98) |
| `mound` | the Mound precinct | 2355, -1455 | 32 | east of building `Royal Scottish Academy`, towards `National Gallery` | A | castle (140,-297), 3_-2 (-375,-115) |
| `grass` | Grassmarket | 2330, -992 | 48 | ways named `Grassmarket`, class 17 | A | castle (115,166), 3_-2 (-400,348) |
| `bristo` | Bristo Square | 2785, -762 | 34 | ways named `Bristo Square`, class 22; building `Teviot Row House` | A | 3_-1 (55,-92) |
| `gsq` | George Square garden | 2786, -585 | 45 | ways named `George Square Gardens` | B | 3_-1 (56,85) |
| `meadow` | the Meadows, west of Middle Meadow Walk | 2600, -425 | 45 | road `Middle Meadow Walk`, `North Meadow Walk` | B | 3_-1 (-130,245), 3_0 (-130,-425) |
| `band` | the bandstand in West Princes Street Gardens | 2078, -1357 | 26 | the unnamed square of class 20 inside the `West Princes Street Gardens` paths; the stage is the buildings just south of it | B | castle (-137,-199), 2_-2 (258,-17) |
| `sas` | St Andrew Square garden | 2515, -1722 | 26 | ways `St Andrew Square Garden`, building `Melville's Monument` | C | 3_-3 (-215,288), 3_-2 (-215,-382) |
| `asm` | George Street outside the Assembly Rooms | 2160, -1634 | 14 | building `Assembly Rooms`, road `George Street` | C | 2_-2 (340,-294), 2_-3 (340,376) |

Left out on purpose: the Pleasance (it sits on a corner where four districts meet, so every way in is a page load) and Cockburn Street (a through road with no room).

The bill: which act stands on which pitch. Hints are city metres; core fits each to a clear circle (section 5.3 `spot`). If a kind is not registered when the acts are built, the pitch stays empty.

| place | acts (kind, hint) |
|---|---|
| `mile` | `magic` (2722,-1252: the gap between the old chair act and the old fire act, 22 m east of the district edge); `disco` (no pitch: it walks the street) |
| `wps` | `unicycle` (the anchor: this is the big circle) |
| `hunter` | `acap` (the anchor) |
| `mound` | `escape` (2351,-1463), `caric` (2362,-1440), `statue` (2349,-1445) |
| `grass` | `quartet` (2330,-992), `poet` (2290,-1006) |
| `gsq` | `oneman` (the anchor) |
| `band` | `piper` (2087,-1341: the front of the stage, facing north to the benches) |
| `bristo`, `meadow`, `sas`, `asm` | no act: venues, queues, stalls, tents and flyerers |

Flyerers wanted per place, computer | `?lite`: mile takes over the old ones (section 10 flyer); wps 2|1; hunter 2|1; mound 4|2; grass 3|1; bristo 6|2; gsq 3|1; meadow 2|1; sas 1|1; asm 2|1; band 0.

### 5.3 `js/fest.js`: exports

Signatures are fixed from core's first push, even where the first body is simple. Builders code against these.

```js
export const ON      // true (the file is never loaded with ?oldfringe)
export const LITE    // PHN from ./few.js: a phone, or ?lite
export let G, SV     // the game object (G.scene, G.cam), the save
export const places  // live places only: {id,name,tier,x,z,r,dir,d,near,here,R,lanes}
                     //   x,z local metres; dir = yaw of its long side; d = metres from the player (updated 4 times a second)
                     //   near = d < r+130 (things are made and ticked); here = d < r+10 (the player is in it)
export const acts    // every act built: {kind,place,x,z,yaw,r,R,d,on,t,ring,def, ...whatever make() adds}
                     //   d metres from the player; on = d<64; t = seconds this act has been on
export const rings   // every ring made by ring()
export const SHOWS   // the invented shows, section 5.4
export function place(id)                // the live place or undefined
export function spot(p, r, o={})         // claim a clear circle of radius r in place p -> {x,z,yaw} or null
   // o.x,o.z: a hint in CITY metres (default the anchor); o.reach: how far to look (default 14); o.wall: prefer a spot against a building
   // clear means: cell()===0 at the centre and at 8 points round it (roadway allowed only where shut(x,z) is true),
   // no W.cars box, tree or lamp inside it, not keepOff(x,z), inside the district's data, and not overlapping
   // a circle already claimed, an old ring on the Mile (day.rings) or a pitch on the bill. Deterministic.
export function clearAt(x, z, r)         // the same test without claiming
export function bubble(f, text, hold)    // HUD.bubble (f needs x,z; give it stay:1 if it is not a Walker)
export function toast(text, w)           // HUD.toast
export function mem()                    // SV.once.fringe, made {} when absent (section 7)
export function keep()                   // write the save
export function hide(seconds)            // the one door to the police: section 5.6
export function slow(k)                  // this frame, multiply the player's speed by k (0..1): PL.vx, PL.vz, and BK.v when on the bike
export function chased()                 // true while the police or rivals are after the player within 40 m (looked up 4 times a second)

// drawing
export class Bits                        // merged still geometry, one draw call
   // add(geometry, [r,g,b], uvRect|null, Matrix4|null) -> this ; uvRect [u0,v0,u1,v1] into the atlas, null = plain colour
   // mesh({cast=true}) -> THREE.Mesh using the shared festival material (vertex colours times the atlas)
export function atlas()                  // {canvas, ctx, tex, white:[u,v]} the shared 2048 canvas; dress draws on it, then sets tex.needsUpdate=true
export function put(mesh)                // add a STILL mesh to the scene and hand it to the culling list (./cull.js still())
export function live(obj)                // add something that MOVES: sets userData.dyn=1 on it and its children
export function solid(x, z, l, w, yaw)   // a box people and the player walk round (pushes into W.cars, as fringe.js does)
export function hideFar(p, ...meshes)    // these meshes get visible=false while the player is further than p.r+230 from place p

// people
export function body(a, name, o={})      // one full performer -> handle h: {p, on, x, z, yaw}
   // name from CAST in ./people.js; o.x,o.z,o.yaw (default the act's), o.look, o.lift (metres above the ground)
   // core asks for the body at 130 m, makes the Person at 64 m, shows it, picks its detail by distance, hides it beyond 64 m.
   // h.p is the Person or null until it is ready. Pose it yourself in tick: h.p.play(k), h.p.rot(bone,x,z), h.p.reach(L,target,pole,k), then h.p.update(dt).
   // At most 8 bodies are shown at once (3 on ?lite), nearest first; h.on says whether yours is.
export function stander(p, x, z, yaw, o={})  // one cheap person standing still (a Walker: drawn in the instanced crowd, a full body only within 13 m) -> post {x,z,yaw,w}
   // o.does (animation while standing), o.stand (array to change between), o.look, o.name, o.pose(person,dt) (called only while a full body is lent)
   // made when the player is within 98 m and not looking at the spot, exactly as fringe.js fills its rings; post.w is the Walker or null
export function ring(a, o={})            // the audience of act a -> ring {x,z,r,a,q,cue,count}
   // o.n people wanted (default 24; core scales it on ?lite), o.rows (1 or 2), o.arc (radians, default all round; PI for an act against a wall), o.face (yaw of the arc's middle)
   // q: slots [{x,z,yaw,row,w}] (w = Walker or null). Slots on roadway that is not shut, in a building or blocked are left out.
   // cue(kind, secs=2.2): kind 'clap' | 'cheer' | 'laugh' | 'gasp' | 'photo' | 'wave'; each watcher changes within 0.7 s and goes back after secs. 'cheer' also plays S.cheer by distance.
   // count(): how many are standing there now. The ring is also pushed into day.rings so passers-by walk round it.
export function hat(a, x, z, o={})       // a hat or open case on the ground at local x,z. Within 2.2 m the use key says o.say||'Drop £1 in the hat';
   // it takes £1 (toast 'Not a penny on you' if broke), plays the coin, counts it in mem().tip, and calls a.def.tip(a). 12 s before it can be used again.

// registering (called from a package's init)
export function act(kind, def)           // an act kind: section 5.5
export function every(fn)                // fn(dt) each frame, but ONLY while some place is near
export function thing(t)                 // something to use: {x,z,r,say(),use(),on()} ; x,z may change (a walking flyerer).
   // say() returns the words after the key ('Take the flyer'); use() does it; on() false hides it. The nearest one within its r wins.

// called by fringe.js only
export async function init(g, c)         // -> true when set up
export function tick(dt)
export function say()                    // '' when nothing of ours is in reach
export function use()                    // false when nothing of ours was used
```

Also: core sets `G.fest` to the module, so a test can read `G.fest.places`, `G.fest.acts`, `G.fest.rings`.

Away from every place `tick` does one thing: four times a second it measures the distance to at most eleven anchors. Nothing else runs, nothing of ours is drawn (section 8).

### 5.4 `SHOWS` (in core, so the posters and the flyers agree)

`SHOWS[i] = {a, b, venue, no, time, bg, fg, stars, quote}`: two title lines in capitals, an invented venue and its number, a time, two colours, a joke rating out of five and a made-up remark with nobody's name on it. Twenty of them. Colours: maroon first (`#7d1130`), cream, deep blue, bottle green, teal, pink, mustard, black. No orange.

Starting list (core types these; flyer and dress may suggest more to the lead, they do not edit core): MACBETH / ON A PEDALO; A MAN READS / HIS OWN TEXTS; CEILIDH / FOR INTROVERTS; NINE HOURS / OF KING LEAR; MIME / BUT LOUDER; JAZZ FOR PEOPLE / WHO HATE JAZZ; MY GRANDA'S SHED / THE OPERA; THE IMPROVISED / TAX RETURN; BATTERED / CHEKHOV; ONE WOMAN / TWELVE HATS; STAND-UP / FOR DOGS; INTERPRETIVE / WHEELIE BIN; FREE SHOW / (£12); A CAPPELLA / ROADWORKS; ROMEO AND JULIET / AND STEVE; HAAR / A WEATHER CABARET; PUPPETS / WITH OPINIONS; CLOWN / SEEKS FLAT; THE HISTORY OF / THE QUEUE; SAD MAGIC / FOR ADULTS.
Venues (invented, numbers are jokes): The Damp Cellar 12; Upstairs at the Chippy 47; The Sideways Tent 108; The Drookit Dome 212; The Wee Shed 3; Lecture Room Q 366; The Tartan Yurt 91; The Cold Hall 154; The Bothy 27; Back of a Van 412.
Remarks, examples: "Four stars. One fell in."; "Two stars, both from his mum"; "Three stars. The fourth is in the post"; "Five stars, says a spaniel"; "One star, but a big one"; "Better than the queue for it"; "Bring a cushion".
Stars are DRAWN (five-pointed shapes on a canvas or in CSS). Do not rely on a star character being in the game's typefaces.

### 5.5 An act kind

```js
FE.act('escape', {
  r: 3.4,                       // metres kept clear for the performer
  ring: {n: 34, rows: 2},       // the audience core makes (omit for none); arc and face as in ring()
  hat: 1,                       // core puts a hat at the edge of the circle
  bodies: ['Male_Adult_12'],    // names core should start loading early (from CAST in ./people.js)
  say: ['...', '...'],          // patter: core shows one in a bubble every 14 to 28 s while the player is within 16 m
  make(a) {},                   // once, when the place is made: props (Bits, put, solid), bodies (FE.body), standers
  tick(a, dt) {},               // every frame while a.on (the player is within 64 m)
  far(a) {},                    // once when the player goes beyond 64 m: stop sounds, hide moving props
  tip(a) {}                     // a coin landed in the hat
})
```

`a` is `{kind, place, x, z, yaw, r, R, d, on, t, ring, def}` plus anything `make` hangs on it. `a.yaw` faces the open side of the place (towards most of the audience).

### 5.6 The police

`FE.hide(seconds)` is the only place the festival touches the law. Core's body: keep the longest time asked for; the first time it is called, look in `performance.getEntriesByType('resource')` for `/js/polis.js` and only if the game has already loaded it `import('./polis.js')` inside try/catch; while hidden, call its `hide(seconds)` if there is one, else lower `PL.heat` by 9 a second. Nothing statically imports `polis.js`. A missing file is never requested.

## 6. Hooks

All five are in `js/fringe.js`, which is not on the PC session's list. Core makes them and nobody else touches the file. There is no hook in `js/game.js` or anywhere else.

1. New line after `import * as S from './sound.js';` (line 14):
```js
// The wider festival is in js/fest.js. It is fetched only when wanted (?oldfringe leaves it out), and if it fails the Mile carries on as before.
let FE=null;const wider=(g,c)=>{if(!/[?&]oldfringe/.test(location.search))import('./fest.js').then(async m=>{if(await m.init(g,c))FE=m}).catch(e=>console.warn('fest.js',e))};
```
2. In `initFringe`, anchor `({bubble,toast,PL,SV,save}=c);const m=mile();` becomes `({bubble,toast,PL,SV,save}=c);wider(g,c);const m=mile();` (before the early return, so districts without the Mile get the festival).
3. Anchor `export function tickFringe(dt){if(!acts.length||W.room)return;` becomes `export function tickFringe(dt){if(FE)FE.tick(dt);if(!acts.length||W.room)return;`
4. Anchor `export const say=()=>{const a=acts.length&&near();` becomes `export const say=()=>{const f=FE&&FE.say();if(f)return f;const a=acts.length&&near();`
5. Anchor `export function use(){const a=acts.length&&near();` becomes `export function use(){if(FE&&FE.use())return true;const a=acts.length&&near();`

The six old acts on the Mile, their rings, drums, arches and tables stay exactly as they are. We add to the Mile; we do not rebuild it. The old flyer people on the Mile are taken over without a hook (section 10, flyer).

`index.html`, `files.json`, `sw.js`, `ui.css`, `save.js`, `game.js`: not touched. Anything we need on the page (the flyer card) is a DOM element and a `<style>` element made by our own module.

## 7. Saved game

One field added, nothing renamed or removed, `js/save.js` not edited: `SV.once.fringe`, an object. `SV.once` is already in the save and is merged key by key on load, so an old save simply has no `fringe` and `FE.mem()` makes `{}`.

| key | what | when absent |
|---|---|---|
| `fly` | `{showIndex: 1}` flyers taken | `{}` |
| `tip` | number of coins dropped in hats | 0 |
| `seen` | `{placeId: 1}` places visited | `{}` |
| `got` | `{name: 1}` small rewards already given | `{}` |

Always read with a default (`(m.fly||{})`), write through `FE.mem()` then `FE.keep()`. Save only on an event (a flyer taken, a coin given, a place first seen), never every frame. With `?test` saving is off; that is expected.
Money: a flyer or a place never gives more than £10 at once and the whole festival never more than £30 in total (`got` flags); a coin in a hat costs £1.

## 8. Speed budget

Rule from the brief: measure at the same spot before and after; with the big map shut a change may cost no more than half a millisecond a frame.

- Away from every place (further than r+130 from all of them): budget 0.05 ms. One distance loop four times a second, nothing drawn, nothing ticked, no people. Still meshes are in the culling list and have `visible=false` beyond r+230.
- On the Mile (the heaviest crowd in the game is already there): at most 0.5 ms over `?oldfringe` at the same spot.
- In a new place that was empty before (the Mound precinct, Bristo Square and so on), people cost what people cost: at most 2.0 ms over `?oldfringe` on a computer and 1.5 ms on `?lite`, measured and written into HANDOVER.md place by place with its number. If a place is over, cut in this order: second ring row, ring size, queue length, paper on the ground, bunting.
- Hard caps in core: festival people alive at once 90 (26 on `?lite`), nearest places first; full performer bodies shown at once 8 (3); still meshes per place 4 at most per package (merge with `Bits`); no light, no shadow-casting transparent thing, no new texture bigger than the one shared 2048 atlas (1024 on `?lite`).
- On `?lite`: rings a third of the size and one row; flyerers per place halved (never fewer than one); no paper on the ground; bunting at half density; queues of three; tents and posters stay.

How to measure, one browser run per side: `Game($S+'/fringe','?test&d=castle')`, `g.ready(timeout=400)`, `G.look(x,z,yaw,-.03)` to the spot, wait 8 s, `g.frame_ms(5)` three times and take the middle one; also `G.r.info.render.calls`, `G.r.info.render.triangles`, `G.folk.length`. Then the same with `?test&oldfringe&d=castle`. Spots: the Mile at 3_-2 local (-30,96) looking east; the Mound at castle local (140,-297); Bristo Square at 3_-1 local (55,-92); and a spot with nothing, castle local (-300,100). Run `uptime` first: if the load is high the numbers are noise; say so and give the counts instead.

## 9. The core package (one agent, about 30 minutes, pushed on its own)

Files: `js/fest.js` (new), `js/fringe.js` (the five hooks of section 6), and the five three-line stubs `js/festflyer.js`, `js/festacts1.js`, `js/festacts2.js`, `js/festdress.js`, `js/festplay.js`.

Build in this order; every export of section 5.3 must exist after step 3 even if its body is one line, because five builders start from them:
1. The hooks and the stubs. `fest.js` with `init` returning true and an empty `tick`, `say` returning `''`, `use` returning false. Check the game loads with and without `?oldfringe`.
2. Places: the table of 5.2, city to local, live test, `near`/`here`/`d` four times a second, `spot`/`clearAt`, the pitches of the bill reserved before any package runs. `?festmark` posts. `G.fest`.
3. The door: package loading (`?fest=` filter), `act`, `every`, `thing`, `say`/`use` dispatch, try/catch round every call out, acts built from the bill (and the stand-in act of `?festmark`, section 3).
4. Drawing: `Bits` (copy the class and `solid` from `js/fringe.js` lines 30 to 38), the shared material (`dress(new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.72,side:2}),{key:'fest2'})` from `./render.js`), `atlas`, `put` (`scene.add` then `still(mesh)` from `./cull.js`), `live`, `hideFar`.
5. People: `ring` (copy how `watchers()` in `js/fringe.js` line 119 fills slots: `new Walker(slot,{yaw,rest:1e6,does,stay:1,fixed:1})`, `keep=1`, only when within 98 m and `isFresh()||unseen(...)` and `faces().some(ready)`), `cue`, `stander`, `body` (copy `begin` and the show/detail lines of `tickFringe`), `hat`, the patter bubbles, the caps of section 8.
6. `SHOWS`, `mem`, `keep`, `hide`, `slow`, `chased`.

Done means: `python3 $S/gb.py check $S/fringe` passes; in one browser run with `?test&d=castle&festmark`, `G.fest.places` lists mile, wps, mound, grass and band with the local coordinates of 5.2 (within a few metres), the marker posts are in a picture taken at the Mound, and `g.errors()` is empty; with `?test&oldfringe&d=castle` there is no `G.fest` and no `/js/fest` entry in `performance.getEntriesByType('resource')`, and `G.fringe.length` is the same as with the festival on. If time runs short, drop first: the second ring row, `hideFar`, the patter bubbles. Never drop a signature.

## 10. The five packages

Common to all five:
- You own ONE file (your stub) and replace it whole. You edit no other file in the repository. If you need something from core that is not there, ask the lead; do not patch `fest.js`.
- `import * as FE from './fest.js'`, export `init()`, register inside it. Work only in places that are live (`FE.places`), build things for a place once, tick only through `FE.every` or an act's `tick`.
- Test alone with `?fest=<your id>` (plus `?test&d=<district>` and `G.look(x,z,yaw,pitch)`): your own scratch script in `$S/work/fringe/<id>/`, pictures to `$S/out/fringe/<id>-*.jpg`, looked at with Read. One run, many checks, close it. In the same run check `g.errors()`. Once more with `&lite`. Once with `&oldfringe` to see that nothing of yours is there.
- The limits bind every line and every drawing: invented shows, venues and names only; no real people, logos, sponsors or venue names; football rivalry only and none of it needed here; nothing sectarian, religious or political; no copied lines from films, television or books; maroon is the house colour, no orange; no emoji; no new files other than your one module (no downloads, no sounds, no libraries). Sound is made with what `./sound.js` has (`S.desk()` gives the audio context and the group gains; `S.once`, `S.cheer`, `S.coin`, `S.good`).
- Funny lines are short, dry and Scottish in ear, not in spelling: at most one Scots word a line.

### flyer: `js/festflyer.js`

Build, most valuable first:
1. The flyerer. A `Walker` at a post (`FE.spot(p,.5)`, made like `FE.stander`, or made directly as `fringe.js` does) with instance-level `think` and `mind` replaced. States: waiting at the post (animation `show`, flyer held out); the player comes within 9 m on foot and is heading roughly towards them: step into the way (aim for the point 1.6 m ahead of the player along `PL.vx,PL.vz`, `want` 2.2, `fixed` off so walls stop them); pitch (face the player, a bubble with the line); the player walks past: follow two steps (about 2.5 m) with a second, smaller line; give up (a third line, shoulders down: `stand` or `lookabout`), walk back to the post; 25 to 40 s before they try again. Never more than two after the player at once. When `this.fear>0` call `Walker.prototype.think.call(this,dt)` so they still run from a fight. Not while `X.talk`, `X.shot`, `X.quiet` or a menu.
2. The casts, by look and by line (seeded per flyerer): three drama students in black who speak in turn and finish each other's pitch; the weary comedian flyering his own show ("It's my own show. I'm in it. Please."); a man in a toga (white top and bottom; a green wreath on the head only while a full body is lent); a student in a lab coat; someone who has clearly been made to do this by a relative. At least 30 lines in all, a pitch, a follow and a give-up for each cast. Fresh, none from `js/fringe.js`.
3. Taking one. `FE.thing` on each flyerer in pitch range: 'Take the flyer'. Then the card: a small DOM element of our own (appended to `#ui`, styled by a `<style>` we add; `HUD.card` is a full-screen veil and is not for this) set a few degrees off straight: the show's two title lines in "Barlow Condensed" 800, venue and number, time, the drawn stars and the remark, in the show's colours. Four seconds, then it slides away. Record `mem().fly[i]=1`, `FE.keep()`. The flyerer says thanks and leaves you alone for two minutes. Six different shows: one toast and £10, once (`mem().got.six`).
4. In the way. While a flyerer is within 0.9 m in front of the player and pitching, call `FE.slow(.55)`, for at most 1.2 s per flyerer, then they are brushed aside. Only when the player is not on a job (`!X.job`) or `FE.chased()` is true; when chased, flyerers within 14 m all step in at once (that is the joke and the game). On the bike they jump clear and shout after you instead.
5. The Mile. Take over the old flyer people without touching `fringe.js`: for each entry of `G.fringe` with `kind==='fly'` set `done=1` (the old code then leaves it alone apart from making its Walker and the pile of flyers in its other hand), and when its `w` exists and is not gone, give that Walker the new behaviour. If this proves fiddly, leave the old ones as they are and add none on the Mile.
6. The paper. In the flyerer's hand a small quad in the show's colours (one mesh for all of them, positions written each frame from the hand bone with `boneAt(w.m,BONE('L_Hand'),...)` as `sheets()` in `fringe.js` does). On the ground and round the bins of each place (bins are the `W.cars` entries with `l===.29&&w===.29`): one merged mesh per place of flat quads, a heap on each bin within the place. Not on `?lite`.

Plugs in through: `FE.places`, `FE.spot`, `FE.thing`, `FE.every`, `FE.slow`, `FE.chased`, `FE.SHOWS`, `FE.mem`, `FE.keep`, `FE.bubble`, `FE.toast`, `FE.live`, `FE.put`, `FE.Bits`.
Test alone: `?test&fest=flyer&d=3_-1`, `G.look(55,-92,0,-.03)` (Bristo Square), walk the player through them with the keys (`g.kit()` / `g.bot()` in `$S/TOOLS.md`), pictures of a pitch, the card, a give-up.
Done: at Bristo Square and the Mound, walking through, a flyerer steps in, pitches, follows, gives up; the card shows and reads well; nobody follows for ever, blocks a doorway or stands in a ring; nothing on the bike traps you; `g.errors()` empty.
Drop first: the paper on the ground, the toga's wreath, the Mile take-over, the drama students speaking in turn.

### acts1: `js/festacts1.js` (kinds `unicycle`, `escape`, `magic`, `statue`, `piper`)

Each is one full performer made with `FE.body`, props merged with `FE.Bits`, a show that loops on `a.t` with beats that call `a.ring.cue(...)`, patter lines, a hat. Read `begin` and `perform` in `js/fringe.js` first: that is how a performer is posed (`p.reach`, `p.palm`, `p.rot`, a ball cascade).
1. `unicycle` (West Parliament Square, the big circle: `r` 4, ring 40 in two rows): a fire juggler on a tall unicycle. The unicycle is a prop (wheel, a 1.6 m post, saddle) that rocks a few centimetres forward and back; the body sits on it (`lift`), arms juggle three torches (the cascade from `fringe.js`, torches as small emissive cylinders with a flame quad; no light). A loop of about 40 s: talk, mount (gasp), juggle (clap), one torch high (cheer). A folding stand, a mat, a small speaker and a case on the ground as in the real pictures.
2. `escape` (the Mound: `r` 3.4, ring 34): the escape artist, wrapped in chain (a few dark torus links round the torso, following the spine bone), wriggling; every 45 s the chain drops (cheer), arms up, then it is put back on while the patter runs. A sign on a stand: the time he claims and the time it takes.
3. `magic` (the Mile: `r` 2.6, ring 26): a magician inside a rope circle laid on the ground (the rope is drawn at the act's radius; play makes it matter). Cards fanned, a hand held out, a wand; every 30 s a reveal (gasp then clap).
4. `statue` (the Mound, against the edge: `r` 1, ring 10 in an arc of PI): silver from head to foot on a plinth, perfectly still. A coin in the hat (`tip`) and it moves: a slow bow, a tip of the hat, a wink line in a bubble, then still again for at least 20 s. Different from the bronze one on the Mile in colour, pose and what it does.
5. `piper` (the bandstand: `r` 1.5, no ring; benches are dress's): a piper at the front of the stage. Pipes as on the Mile's piper but our own sound (`S.desk()`, drones and a chanter, only within 60 m, stopped in `far`), a slow march on the spot.

Plugs in through: `FE.act`, `FE.body`, `FE.Bits`, `FE.put`, `FE.live`, `FE.solid`, the ring's `cue`, `FE.bubble`.
Test alone: `?test&fest=acts1&d=castle`, the Mound at local (140,-297), West Parliament Square at (388,-45), the bandstand at (-137,-199); `&d=3_-2` and `G.look(-8,92,...)` for the magician.
Done: each kind built is in its place, moves, has its crowd reacting on the beat, takes a coin; pictures of each from 6 m and from 30 m look like the act; no body stands in a wall or floats; `g.errors()` empty.
Drop first: `piper`, then the escape artist's sign, then the speaker and mat. Three excellent acts beat five rough ones; build in the order given.

### acts2: `js/festacts2.js` (kinds `quartet`, `acap`, `caric`, `poet`, `oneman`, `disco`)

Groups are made of `FE.stander` people (cheap far away, full bodies only close up, posed through `o.pose`); soloists with `FE.body`.
1. `quartet` (Grassmarket: `r` 2.4, ring 18 in an arc of 4 radians): four players in black on folding chairs in a shallow arc, music stands, a cello standing between one player's knees, an open case as the hat. Seated people: either `FE.body` with animation `sit`, or folk posts (`more.push(put=>put('sit',x,z,yaw,{must:1}))` from `./folk.js`, as `fringe.js` does for cafe chairs) with your own chairs under them. Sound: four soft voices in an invented phrase (not a known tune), within 40 m.
2. `acap` (Hunter Square: `r` 2.2, ring 20): five singers in matching waistcoats in a half circle, one stepping forward in turn, the rest swaying and clicking (`clap` slowed, `dance`). Sound: stacked sung-vowel tones.
3. `caric` (the Mound: `r` 1.6, ring 6 in an arc of PI behind the sitter): the caricature artist at an easel, a sitter on a stool trying not to move, finished drawings pegged on a board (drawn faces on the atlas if dress has left room, else flat cartoon shapes in plain colour: no real person, no likeness of anyone). A price sign.
4. `poet` (Grassmarket: `r` 1.2, no ring, two people waiting): a poet at a folding table with a typewriter and a sign: POEMS WHILE YOU WAIT. Use key within 2 m: 'Ask for a poem' costs £1 and gives a two-line poem about the player, the bike or the cat Jambo (warm and proud only), in a bubble or on the flyer-card style of your own. Twelve poems.
5. `oneman` (George Square garden: `r` 1.6, ring 12): bass drum on the back, cymbals at the knees, a mouth organ on a frame, a small guitar. He marches on the spot; drum, cymbal and reed are three synthesised sounds on one beat.
6. `disco` (the Mile, no pitch): a silent disco walking tour. A leader with a flag on a pole and eight to ten followers in headphones (a dark band on the head only when a full body is lent) who walk the shut street in a loose pack and every 20 s all do the same move together (`dance`, `wave`, arms up) in complete silence. Walkers with `think` replaced to follow a point moving along `mile().at(s,lat)`; turn round at each end. Half the number on `?lite`.

Plugs in through: `FE.act`, `FE.stander`, `FE.body`, `FE.Bits`, `FE.put`, `FE.live`, `FE.thing` (the poet), `FE.every` (the disco), the ring's `cue`.
Test alone: `?test&fest=acts2&d=castle` (the Mound (140,-297), Grassmarket (115,166)), `&d=3_-2` (Hunter Square (123,98), the Mile), `&d=3_-1` (George Square (56,85)).
Done: as for acts1; and the disco pack walks the Mile without walking through a ring, a drum or a wall.
Drop first: `disco`, then `oneman`, then the caricaturist's pegged drawings.

### dress: `js/festdress.js`

A kit of parts, each a function that adds into one `FE.Bits` per place, then a short recipe per place. At most four still meshes per place; `FE.put` each; `FE.hideFar` them. Everything that takes ground asks `FE.spot` first (never on a pitch, in a doorway or across a road that has traffic).
1. The atlas: draw on `FE.atlas()` the twenty `FE.SHOWS` as posters (title in "Barlow Condensed" 800, venue and number, time, drawn stars and the remark, each with its own simple graphic shape: no faces of real people), venue signs VENUE 12 and so on in maroon and cream, a BOX OFFICE board, stall fronts, tent stripes, bunting flags. `await document.fonts.load('800 64px "Barlow Condensed"')` before drawing. Half size on `?lite`.
2. Posters: the poster tower (a square pillar 2.4 m high, four posters a side, tops peeling) and the poster run (a 2 m high board or the railing of the place, covered edge to edge with no gap, as in the real picture). Two to four towers and one or two runs in every place.
3. Bunting: strings of small triangular flags between lamp posts of the place (`W.map.lamps`), or between our own 5 m poles where there are none; over the High Street from one side to the other every 25 m. Maroon, cream, teal, pink, deep blue. One merged mesh; it does not move.
4. Box-office hut and queue: a small timber hut with a hatch and the BOX OFFICE board, a rope line, and a queue of people (`more.push(put=>put('bus',x,z,yaw,{must:1}))` from `./folk.js` puts waiting people on spots; six to ten in a line, three on `?lite`). At bristo two, at mound, gsq, meadow and asm one.
5. Venue signs: a hanging or standing board with the venue's name and number at each place (the venue names of 5.4 shared out among the places).
6. Stalls: food and craft stalls with striped roofs in a row, along the lanes of the Grassmarket and the east edge of the Mound, three at Bristo Square; invented fronts (TATTIE SCONES, HOT SOUP, WAFFLES, BADGES). A stallholder behind each (`FE.stander`).
7. The Meadows: two circus tents (round, 14 m and 10 m across, striped maroon and cream, teal and cream, a flag on each mast), a ticket caravan, a low fence, a queue. `FE.solid` round them.
8. The bandstand: a banner across the front of the stage and six rows of benches facing it (bench boxes with `FE.solid`, and `put('sit',...)` posts on them).
9. Bollards and stewards: a row of bollards and one steward in a bib (`FE.stander` with a look; no real company name on the bib) at the entrances of the Mound precinct and Bristo Square. Deckchairs and people on the grass (`put('lawn',...)`) in George Square garden and St Andrew Square.

Plugs in through: `FE.places`, `FE.atlas`, `FE.Bits`, `FE.put`, `FE.hideFar`, `FE.solid`, `FE.spot`, `FE.stander`, `FE.SHOWS`, `more` from `./folk.js`.
Test alone: `?test&fest=dress&d=castle` (the Mound, Grassmarket, the bandstand), `&d=3_-1` (Bristo Square, George Square, the Meadows at (-130,245)), `&d=3_-2` (the Mile). A picture of each place from eye height and one from 25 m up (`G.look(x,z,yaw,-.9)`).
Done: tier A places are plainly a festival in one glance; a poster can be read from 4 m; nothing blocks a road with traffic, a door or a pitch; nothing floats or sinks; draw calls added per place at most 4.
Drop first: item 9, the bandstand benches, St Andrew Square and George Street, stallholders, the bunting over the High Street.

### play: `js/festplay.js`

1. A crowd to hide in. While the player is on foot, inside a ring's band (between the act's radius and the ring's outer radius plus 1 m) with at least six watchers standing in it (`ring.count()`), and has stood nearly still for 2 s: call `FE.hide(3)` every second, and once say so (`FE.toast('Lost in the crowd.')`). Running, the bike, a fight or paint in hand ends it at once. The crowd closes up a little round the player (two or three watchers shuffle half a step).
2. The circle you must not ride through. Entering an act's own circle (distance less than `a.r`) on the bike or at a run: the act stops (`a.stopped=6`: acts read it and hold still; say so to the lead if an acts package ignores it), the performer says one of eight lines ("That's my office, pal."), the ring does 'gasp' then turns to look at the player, the bike is slowed (`FE.slow(.5)` while inside), and for 20 s the hat of that act will not take the player's coin. No heat, no fight. Walking in slowly is allowed: the performer picks the player as the volunteer (a line, the ring laughs), once per act per visit.
3. Drift. Every 12 to 30 s per ring that is near: one watcher in the back row leaves (give it a `think` that walks it straight out from the ring for 12 m, clear its slot, and let it go when out of sight: `gone=1` only when `unseen`), and one arrives (make a `Walker` 12 to 16 m out where the player is not looking, `think` walking it to an empty slot, then stand, `fixed`, `keep`, and put it in the slot's `w`). A cue is louder the fuller the ring. Not on `?lite`.
4. What each place sounds like. A murmur by place through `X.floor` exactly as `tickFringe` does it (only raise it, never fight the Mile's own value: set it only when `!X.floor` or it is ours); claps as a short burst of filtered noise through `S.desk()` when a ring cues 'clap', a laugh as a softer one for 'laugh' (wrap `ring.cue` for the rings in `FE.rings`); all scaled by distance and silent beyond 40 m.
5. Arriving. The first time the player is `here` in a place: one banner line with its name and what is on ("The Mound. A man is about to get out of some chains.") through `FE.toast`, `mem().seen[id]=1`, `FE.keep()`. All tier A places seen: £10 once.
6. In a chase. When `FE.chased()` and the player passes through a ring's band, the police lose sight more quickly: `FE.hide(1.5)` on entering, once per ring per chase.

Plugs in through: `FE.rings`, `FE.acts`, `FE.places`, `FE.every`, `FE.hide`, `FE.slow`, `FE.chased`, `FE.toast`, `FE.bubble`, `FE.mem`, `FE.keep`; `Walker`, `unseen` from `./folk.js`; `PL`, `X`, `fans` from `./state.js`; `BK` from `./bike.js`.
Test alone: `?test&fest=play&festmark&d=castle` gives a stand-in act with a ring of twelve and a hat on every pitch (section 3), so nothing here waits for the acts packages. Go to the Mound at local (140,-297). Raise heat with `G.PL.heat=80`, stand in the ring, watch it fall, step out, watch it stop falling; ride the bike through the circle. When acts1 has landed, once more with `?fest=play,acts1`.
Done: each of 1, 2 and 3 can be seen happening in a run and in a picture; heat falls in a crowd and not outside it; nothing fires away from a place; `g.errors()` empty.
Drop first: 6, the volunteer part of 2, the crowd closing up in 1, the laugh sound.

## 11. Risks and fallbacks

- Machine load. Tonight a game took 34 to 170 s to load and one screenshot timed out. Use `g.ready(timeout=400)`, `life=900`, try/except round each `g.shot`, print `g.errors()` early, one run per test.
- A spot that is not clear in one district. `spot` returns null and the thing is simply not made there; under `?test` core logs which. Tier A anchors were checked clear in the data with these radii: wps 18 m, mound 16 to 18 m, grass 19 m at the anchor (6 m at the west hint), bristo 23 m south of the lanes' middle, hunter 7 to 9 m (it is a small square: one act and no more), gsq 30 m, meadow 30 m, band 30 m on the audience side.
- The district edge on the High Street is at city x about 2700 (castle local x 485). Nothing new stands within 15 m of it; the magician is 22 m east.
- Late arrival. `fest.js` arrives after the game has started (it is fetched, not preloaded). Things appear a moment after the district does. That is why still meshes go through `put` (the culling list takes them late) and people are only made out of sight.
- The dynamic import means a broken `fest.js` cannot stop the game, and a broken package cannot stop `fest.js`. The price is that mistakes are quiet: every builder must look at the console (`g.errors()` and the warnings) and at a picture, not just at "it loaded".
- `polis.js` is not on main yet. `hide` works without it and uses it when it is there. Nothing else of the PC session's new modules is used.
- Too many people. The caps of section 8 are in core. If the Mile is over its half millisecond, the first cut is the new ring on the Mile, then the disco pack.
- A saved game. Only `SV.once.fringe` is written, only through `mem()`. If anything about it is doubtful, do not write it: the festival works with no memory at all.
- The PC session is changing `folk.js`, `people.js`, `hud.js`, `sound.js`, `world.js` tonight. We call only what is listed in this plan and replace `think`/`mind` on our own instances only. If a merge on their side renames one of those, the try/catch keeps the game up and the HANDOVER names every outside call we make, file by file.
- Never: push to main, publish, force-push, rewrite history, `git stash`, edit `files.json`, `sw.js` or the version stamp, put a person's name, an e-mail address or a path of this machine in any file or commit. The six new files will need adding to `files.json` by the PC session; HANDOVER.md says so.
