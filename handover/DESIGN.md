# mac/map: the plan. A map that looks like Edinburgh, with our ground on it

> Handed over unbuilt by the Mac session. Paths beginning `$S` were that session's scratch folder: the notes, prototypes and pictures named there are not in the repository. Where the plan says what an agent should do tonight, read it as a design, not as a record of work done.

Everybody on the map team works from this file. `$S` is the Mac team's scratch folder (not in the repository), worktree `$S/map`.
Read `$S/TOOLS.md` first. Prototypes the architect tested on the real data are in `$S/work/map/proto/` (not in the repository).

> Changed by the lead at 21:50: the territory files are `js/hoods.js`, `data/hoods.json`, `tools/build_hoods.py` (a PC team is adding its own `js/turf.js` on main). Also treat `SV.best&&SV.best.won&&SV.best.won[k]` as: every neighbourhood whose seed lies in district `k` is wholly ours. See TOOLS.md, item 6.

## 1. Aim

Press M and see Edinburgh: a north-up printed city map in the game's own hand (warm paper, ink, the house maroon; Heros for
places, Barlow Condensed for streets), made from the game's own data so it agrees with the streets you walk. The Forth along
the top, the docks at Leith, the Water of Leith winding down to them, the Union Canal, the railway through the valley under the
Castle, the New Town grid, the Old Town ridge down to Holyrood, Calton Hill, Holyrood Park with Arthur's Seat, the Meadows and
the Links, the three grounds. Every neighbourhood under its real name, tinted by who holds it (maroon ours, green Hibs, green
hoops Celtic, plain paper nobody), with a count and what to take next. Drag, wheel, pinch; pick a place and see how to get
there; zoom right in on the district you are standing in and the map becomes the live view from the air that exists now. The
mini-map is the same map, small, turning with you. All of it drawn once into cached tiles; nothing heavy in a frame.

## 2. What we looked at

- The game as it is (pictures in `$S/out/map/`): `before-play.jpg` and `before-mini.jpg` (the mini-map: black square, grey
  blocks, white roads, could be any town), `before-M-open.jpg` (M: live oblique view of Gorgie, handsome, turned so north is not
  up), `before-M-city.jpg` (M zoomed out: blurred satellite ground, district names in white boxes, north to the left: not
  recognisable as Edinburgh). Speed on this shared Mac tonight: 29 ms a frame in play in Gorgie, 36 ms at the Castle, 46 ms with
  the old map open, 56 ms with it zoomed out. So compare A against B in the same run and trust `CM.stats` more than frame times.
- OpenStreetMap's own rendering (looking only): `real-osm-centre.jpg` (zoom 14: Castle, Gardens, Old and New Town, Calton Hill,
  Holyrood Park, the Meadows), `real-osm-gorgie.jpg` (zoom 15: Gorgie, Dalry, Haymarket, railways, canal, Water of Leith),
  `real-osm-leith.jpg` (zoom 14: the docks, the Shore, Leith Links), `real-osm-castle.jpg` (zoom 16: the Castle, Princes Street
  Gardens, Waverley and its tracks).
- Wikimedia Commons, search results for old printed plans of Edinburgh (`real-commons-plan.jpg`): cream paper, pale sea, tinted
  built-up blocks, fine ink. That is the feeling wanted, in the game's black, white and maroon, not a copy of any one of them.
- The data itself: every format below was opened and printed (sections 5 and 11).

## 3. The switch

`?oldmap` in the address turns ALL of this job off: `citymap.js` exports `on=false`, loads nothing, and every hook returns
false at once, so the game is main's, mini-map and M map included. It is how speed is compared in one build
(`?test&d=0_0` against `?test&d=0_0&oldmap`) and how the PC session can switch a fault off. A part that throws is switched off
by itself (section 6) and the old code takes over for it.

## 4. Coordinates

- City metres: x east, z SOUTH (north is minus z), origin the middle of Gorgie (55.9385 N, 3.2335 W).
  `x=(lon+3.2335)*62370`, `z=-(lat-55.9385)*110574`. Checked: Tynecastle (66,-51), Scott Monument (2509,-1533).
- Play is local to the loaded district: city = local + `T.o` (`window.G.tile.o`). District cores are `[-425,485]x[-335,335]`
  round `o`; 180 grid districts `i_j` with `o=[910*i,670*j]` and four special ones (`castle`, `easter-road`, `arthurs-seat`,
  `murrayfield`, marked `s:1` in `data/t/index.json`) that overlap the grid.
- You look along `(-sin yaw, -cos yaw)`. Heading-up drawing: `ctx.rotate(PL.yaw)` as the old mini-map does.
- A view is `{cx,cz,mpp,w,h}`: centre in city metres, metres per CANVAS pixel, canvas size in canvas pixels. North-up:
  `px=(x-cx)/mpp+w/2`, `py=(z-cz)/mpp+h/2`. Canvases are sized by the caller for the screen's pixel ratio (cap 2).
- The mapped area (`data.box`) is `[-7200,-6800,10200,5400]` (x0,z0,x1,z1): what `data/ground.gz` covers.

## 5. Data (core makes it; nothing is fetched from outside)

`tools/build_citymap.py` (standard library only: there is no numpy and no PIL here) reads the game's own files once and writes
`data/citymap.gz` (gzip of one JSON; aim 0.7 MB, never over 1.5 MB). Sources, all read and measured by the architect:

- `data/t/index.json`: `{key:{o:[x,z],n:'Gorgie',s?:1}}`, 184 entries.
- `data/t/<key>.json.gz` (182 MB in all; reading all of them took 18 s on a quiet machine and 160 s tonight: cache what you
  extract, see the core brief). Used fields: `roads` `[{n,w,c,l:[x,z,...]}]` local metres, classes motorway, trunk, primary,
  secondary, tertiary, unclassified, residential, living_street, pedestrian, service and `*_link`; `rails` `[{k:'rail'|'tram',l}]`;
  `stad` `[{n,c:[x,z,...]}]`; `G.water` and `G.grass`: `{v,i}` triangles, `v` pairs summed up and divided by 50, `i` summed up
  (see `decode` in `proto/rings.py`). `G.grass` is OpenStreetMap's parks, gardens, golf courses, cemeteries, woods.
  Outlines come back exactly: an edge used by ONE triangle is outline (tested: every vertex of the outline has 2 or 4 edges;
  `proto/rings.py`). Use directed edges of triangles turned the same way, so holes wind against their outsides and one
  `fill('nonzero')` draws them right even where pieces overlap.
- `data/ground.gz`: gzip of Int16, 580 x 406, each row summed up, divided by 20 = metres above the sea; 30 m grid from
  (-7185,-6785). The Forth is height <= 0.6 (checked: the coast from Cramond to Portobello). The dock basins at Leith are NOT
  in any district's water: they are dead flat ground at 2.2 to 3.6 m (impounded water). Cells with height in (0.6,4.5] whose
  four neighbours are within 0.1 m pick out the basins cleanly (checked on a print of the area).
- `data/far.gz` (container below): `wl` (67 lengths), `wy`, `wv` (all x then all z): the city's rivers, canal and lochs as
  polygons: Union Canal (h 73 m), Water of Leith, Duddingston Loch, St Margaret's and Dunsapie Lochs, the Almond.
- `data/park.gz`: `edge`, 93 points: the boundary of Holyrood Park.
- `data/lines.json`: `S` stops `[x,z,name]`, `L` lines `[number,'b'|'t'|'r',from,to,[stops there],[stops back]]`, `P` tram
  platforms. City metres.
- Read at run time by the painter, not copied (the game has fetched them already): `data/ground.gz` (relief),
  `data/land.gz` `tree` (Uint8, 1088 x 763, 16 m grid from (-7192,-6792), `class<<6 | height*2`: woods), `data/blocks2.gz` `b`
  (Int16, nine arrays of n=80065: x, z, base height*10, length, width, ?, roof*10, angle*1000, ?: every row of houses as a
  turned rectangle).
- Container of land/blocks2/far/park (`unpack` in js/park.js): uint32 n, n bytes of JSON `[[key,type,count],...]`, then the
  arrays in order, each padded to 4 bytes; type has `u1`/`uint8`, `i2`/`int16`, else int32.

Which district supplies a spot: every grid district gives what lies in its core; where the cell next door does not exist, it
also gives its margin strip on that side (bounds are `J.b`, about 200 m beyond the core). The four special districts are
skipped except `arthurs-seat`, clipped to the missing cells it covers. Overlap is harmless: fills are opaque and `nonzero`.
Missing cells are hills, golf courses, fields and sea: the painter tints them as open country unless they are sea.

Measured sizes: roads clipped to cores and thinned at 1.5 m: 13,700 pieces, 46,800 points, 4,542 names (127 KB gzipped as
int16; `proto/roads_est.py`). Parks: about 190 outlines over 250 m2 per district, about 1,000 points per core after thinning
at 2.5 m, so about 180,000 points in all.

### `data/citymap.gz` as JavaScript sees it after `CM.load()`

```
CM.data = {
  box:[-7200,-6800,10200,5400],
  districts:{key:{o:[x,z],n,s?}},              // index.json as it is
  own:[[x0,z0,x1,z1],...],                     // rectangles that have street data
  names:['', 'Gorgie Road', ...],
  roads:[{n:nameIndex(0 none), c:classIndex, w:metres, p:Float32Array[x,z,...], b:[x0,z0,x1,z1]}],
  rails:[{k:0 rail|1 tram, p, b}],
  water:[{p, b}], grass:[{p, b}], sea:[{p, b}], docks:[{p, b}],     // closed rings, city metres; fill nonzero
  park:Float32Array,                            // Holyrood Park boundary ring
  stad:[{n:'Tynecastle Park', p}],              // also 'Easter Road Stadium', 'Murrayfield Stadium' (deduplicated by name)
  stations:[{x,z,n,k:'r'|'t'}]                  // railway stations and tram stops (from lines.json lines of kind r and t)
}
CM.CLASS = ['motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','pedestrian','service']
```
`*_link` roads take their parent's class. Unnamed service roads are left out. In the file, coordinates are integers in half
metres, each feature its first point then differences; core is free in how it packs as long as `CM.data` is as above.

## 6. Modules

All new modules: readable lines under 160 characters, first line a `//` comment, plain ES modules. NONE of them imports a game
module or three.js: they take the game from `window.G` (set by main.js before anything runs; `G.SV`, `G.X`, `G.PL`, `G.tile`
(`k`,`o`,`name`,`L`), `G.W` (`map.roads`, `map.B`), `G.HUD`, `G.S`, `G.TR`, `G.P`, `G.streetAt`, `G.claims()` appear once
game.js has set up) or from what the hooks hand them. That keeps every part loadable on the plain test page, where `window.G`
is undefined: every part must work there (no game: no hearts, origin `[0,0]`).

### js/citymap.js (core). `// The city on paper: the game's own map data, cached map tiles, and the parts that draw on them.`

```
export const on                      // false with ?oldmap
export const LITE                    // phone build: ?lite, or window.LD.phone/LD.lite unless ?full
export const INK                     // the palette, section 7; parts read it, the draw part may add to it
export const LEVELS=[32,16,8,4,2,1,.5]   // metres per tile pixel; tiles are 512 px, anchored at (-7200,-6800)
export const CLASS
export let data                      // null until loaded
export const parts={}                // draw, marks, labels, turf, mini, big: whatever has registered
export const stats={mini:0,big:0,paint:0,tiles:0,queue:0}   // smoothed milliseconds and counts, for measuring
export function part(name,api)       // a part registers itself; draw registering calls flush()
export function load()               // Promise<data>: fetches and unpacks data/citymap.gz once
export const ready                   // Promise: data loaded and every part in PARTS imported or given up on
export const LL=(lat,lon)=>[x,z]
export function origin()             // [x,z] of the loaded district: window.G.tile.o, or test origin, or [0,0]
export function host()               // where full-screen pieces go: #ui in the game, document.body on the test page
export function gz(url)              // Promise<ArrayBuffer>, gunzipped; url relative to the game's folder ('data/ground.gz')
export function unpack(buf)          // the container of land/blocks2/far/park -> {key:typedArray}
export function ground()             // Promise<{w:580,h:406,s:30,x0:-7185,z0:-6785,y:Float32Array}> heights in metres
export function each(layer,box,fn)   // fn(feature) for every feature of data[layer] whose b meets box=[x0,z0,x1,z1]
export function tx(ctx,t)            // sets ctx so that drawing in city metres lands in tile t (line widths then in metres)
export function blit(ctx,v)          // draws the map for view v, north-up, from cached tiles (coarser ones stand in while a
                                     // tile is not painted yet); returns true when everything drawn was sharp
export function pump(ms)             // paints waiting tiles for up to ms milliseconds, one at least; call once a frame
export function flush()              // the painter or its inputs changed: repaint tiles as they are next needed
// called by the hooks in map.js and hud.js; each returns false when off, not ready, or the part is missing or has failed
export function open(mode,ctx,live)  // from map.js open(): parts.big.open(...)
export function tick(dt,goal)        // from map.js tick(): pump(), parts.turf.tick, parts.big.tick(dt,goal)
export function close()              // from map.js close(): parts.big.close()
export function mini(el,h)           // from hud.js map(): pump(), parts.turf.tick, parts.mini.draw(el,h)
```
- Paths: `new URL('../data/citymap.gz',import.meta.url)`, so it works from index.html and from tools/maptest.html.
- Parts are imported with `import('./'+name+'.js')` inside try/catch, in the order
  `PARTS=['mapdraw','mapmarks','maplabels','turf','minimap','bigmap']`. A part that fails to load, or throws when called, is
  logged once with console.error and set to null: the rest carries on and the hook returns false for it (old code runs).
  Every call into a part goes through one `safe(name,fn)` wrapper that does this.
- Tiles: a tile is `{L,mpp,i,j,x0,z0,x1,z1,px:512,c:canvas}`. `blit` picks the finest level with `LEVELS[L] >= v.mpp*.75`
  (one level coarser when LITE), draws whole tiles with their edges rounded to whole pixels (no seams), queues the ones that
  are missing nearest the middle first, keeps at most 48 tiles (16 when LITE), least recently drawn out first.
  The painter is `parts.draw.paint(ctx,t)`; until one registers, a plain painter inside citymap.js (paper, sea, parks, water,
  roads in two passes, rails) so that every other part has a map to work on from the first minute.
- `ctx` and `live` from the map hook are kept as `CM.ctx` and `CM.live`: `ctx` is map.js's own context (`PL`, `G`, `leave`,
  `streetAt`, `targets()`, `claims()`, `job()`, `moved()`, `arrived(n)`, `hud(v)`), `live={M,open,close,drop}`.

### The parts (each registers with `CM.part(name,api)` at the end of its module)

| part | file | package | api |
|---|---|---|---|
| draw | js/mapdraw.js | draw | `paint(ctx,t)` paints one whole tile, opaque, the same every time |
| marks | js/mapmarks.js | draw | `places:[{n,k,x,z,rank}]`, `draw(ctx,v)` the small drawings for view v, `hit(v,px,py)` -> place or null |
| labels | js/maplabels.js | mini | `draw(ctx,v,o)` names for view v without collisions (`o.rot` radians the map is turned, `o.max`), `hit(v,px,py)` -> `{n,k,x,z}` or null |
| turf | js/hoods.js | turf | below |
| mini | js/minimap.js | mini | `draw(el,h)` -> true once it has drawn the mini-map |
| big | js/bigmap.js | bigmap | `open(mode,ctx,live)` -> true, `tick(dt,goal)` -> true while the paper map shows, `close()` -> true if it handled it, `showing()` |

turf api:
```
areas:[{id,name,seed:[x,z],need,rival:'hibs'|'celtic'|null,streets:[[name,x,z],...],rings:[Float32Array,...],box,adj:[id,...]}]
at(x,z)            // the area a city point is in, or null (parks, sea, open country)
state(area)        // {owner:'hearts'|'hibs'|'celtic'|null, n, need, held:[street names], whole:bool}
paint(ctx,v,o)     // tints, borders, our streets in maroon, hearts, a raid in progress; ctx is in canvas pixels of view v
next()             // {area, streets:[names]} worth taking next, or null
summary()          // {ours, hibs, celtic, nobody, total}
tick(dt)           // cheap; notices streets taken and lost, fires the events
on(fn)             // fn({type:'took'|'lost'|'whole'|'slipped'|'raid', area, street})
setHearts(list)    // tests: pretend these hearts [{st,x,z}] in city metres are on the walls
```
Order of drawing on both maps: `CM.blit` (paper map) -> `turf.paint` -> `marks.draw` -> `labels.draw` -> the map's own
marks (you, jobs, pin). Every one of these is optional: test for the part before calling it.

## 7. The look (one hand for all parts)

`CM.INK` (core defines it; nobody hard-codes other colours for the same thing):
```
paper '#ebe5d6'  open '#dfe2c9' (open country)  built '#d9d0be' (blocks)  house '#c9bea9'  houseEdge '#a79c88'
park '#c3d1a8'  wood '#a3b98b'  pitch '#b4cc94'  rock '#b9b0a0'
sea '#b3cbd3'  water '#a7c3cf'  shore '#8fb0bd'
road '#ffffff'  main '#fff6d8' (pale straw, never orange)  casing '#8c8373'  path '#b8ae9c'
rail '#3a3836'  tram '#4d5b68'
ink '#1a1917'  soft '#5d564b' (lesser names)  halo '#ebe5d6'
ours '#7d1130'  oursBright '#b0123f'  hibs '#1f8a4c'  celtic '#1f8a4c' (drawn as hoops: level green and white bands)  nobody '#8e887c'
```
- The rival green follows the player's setting: `G.SV.set.rival` `green`|`blue`|`orange` -> `#1f8a4c`|`#2a6fd0`|`#b06a00` (turf does this).
- Type: place names Heros 700, caps, tight; neighbourhoods Heros 700 caps with wide spacing drawn letter by letter if need be;
  streets Barlow Condensed 600 along the street; water Barlow Condensed 600 italic-looking slant (skew), in `shore`.
  Halo: stroke in `halo` under the fill. Fonts come from ui.css (`Heros`, `"Barlow Condensed"`); wait for
  `document.fonts.load('700 16px Heros')` and the Barlow one before the first labels.
- Furniture on screen is the game's: square blocks, black, white and maroon, Heros 700, sizes in `calc(N*var(--u))`,
  no rounded corners, no shadows, no lists of controls. Parts add their own `<style>` element (ids and classes starting `cm`);
  nobody edits ui.css.
- Never the look of a map product: no orange or yellow trunk roads, no blue motorway shields, no pins shaped like drops.
- Maroon means ours and nothing else. `Map data (c) OpenStreetMap contributors` (with the real copyright sign) stays on the
  big map, bottom right, as now.

## 8. Hooks (core makes them; eight short changes in two existing files; each anchor was checked to occur exactly once)

js/map.js
1. after the line `import * as HUD from './hud.js';` add the line `import * as CM from './citymap.js';`
2. `export function open(m=''){if(M.on)return;` becomes
   `export function open(m='',at){if(M.on&&!at||!at&&CM.open(m,C,{M,open,close,drop}))return;`
3. `goal={x:PL.x*.6+60,z:PL.z*.6,d:680,y:-1.15};` becomes `goal=at?{...at}:{x:PL.x*.6+60,z:PL.z*.6,d:680,y:-1.15};`
4. `export function tick(dt){C.traffic(dt);` becomes `export function tick(dt){if(CM.tick(dt,goal))return;C.traffic(dt);`
5. `export function close(){if(!M.on||fly&&!fly.up)return;` becomes
   `export function close(){if(CM.close())return;if(!M.on||fly&&!fly.up)return;`
6. a new last line:
   `export function drop(){fly=null;unpick();if(M.wide)lens(false);if(save){cam.fov=save.fov;cam.updateProjectionMatrix()}if(rib)rib.visible=false;if(el)el.style.display='none'}`
   (ends the live view at once without the flight down; `M.on` stays as it is.)

js/hud.js
7. after the line `import {T as TILE} from './tile.js';` add the line `import * as CM from './citymap.js';`
8. in `function map(){`: `if(mv)return;const N=Math.round(180*u` becomes
   `if(mv)return;if(CM.mini(el,{PL,C,G,u,t:t0,P,rival}))return;const N=Math.round(180*u`

Every exported name of map.js keeps its meaning: `open(m)` with one argument is as before; `at` is only passed by our own
big map. With `?oldmap` all four `CM.` calls return false and nothing else runs.
No hook in game.js, claims.js, save.js, trips.js, jobs.js, ui.css, index.html. The PC session is editing map.js (markers for
pubs and plaques) and hud.js tonight: a merge may collide on one of these lines; keep both sides, the hook text is above.

What the hooks give: (4) and (8) are the two per-frame calls (map open; in play). (8) hands hud.js's own things:
`el` (`el.mp` the canvas, `el.mpw` its box, `el.mn` the N), `h={PL,C,G,u,t,P,rival}` where `C.targets()`, `C.claims()`,
`C.fans`, `C.touch`, `C.street()` are hud.js's context, `G.alert` the raid in progress (`{p,k,t}`), `u` the size of one unit
in CSS pixels, `P.patches` every painted patch (`team`,`px`,`pz`), `rival()` the rival colour.

How the M key now runs: game.js `openMap` (unchanged) stops play, hides the HUD and calls `BM.open(mode)`; hook 2 gives it to
the big map, which sets `live.M.on=true` (game.js then calls `BM.tick` every frame and input.js leaves the keys alone), sets
`window.G.still=1` (main.js then draws no 3D and does not adapt its sharpness), shows its canvas. M or Escape: map.js's own
key listener calls `close()`, hook 5 gives it to the big map: `M.on=false`, `G.still=0`, `ctx.hud(true)` (shows the HUD and
starts play), pointer lock asked for again unless touch. Zooming in over the loaded district: the big map calls
`live.open(mode,{x,z,d:1000,y:0})` (local metres): the old live view flies up from the street; the paper fades out;
`G.still=0`; from then `big.tick` returns false and the old code runs. Zooming the live view out past `goal.d>1250`:
`live.drop()`, `G.still=1`, the paper map back at that spot.

Three things the big map must get right, read from map.js as it is:
- map.js has one keydown listener: while `M.on`, `KeyM` and `Escape` call `close()` (an old selection first, which is
  empty while the paper shows). So closing arrives through hook 5 and the big map never listens for `KeyM` itself. To let
  the first Escape clear its own card, the big map adds its own `keydown` listener in the capture phase and stops the
  event (`stopImmediatePropagation`) only in that one case.
- `close()` in live mode: `big.close()` notes that the map is over (so the next M opens the paper again) and returns
  false: the old `close()` then flies down and gives the HUD back itself. In paper mode `big.close()` does everything
  and returns true.
- While the paper shows, the old overlay `#big` and its ribbons must be hidden (`live.drop()` does it); while the live
  view shows, our canvas is hidden and takes no pointer events.

## 9. Saved game

Nothing is added, renamed or removed. Territory is worked out from what the save already holds: `SV.hearts` (`st` street,
`k` district, `x`,`z` local to that district: city = local + `districts[k].o`; `k` missing means `0_0`; entries with `boss`
are not street hearts) and `SV.done`. So the owner's progress shows the moment this lands. Neighbourhoods already whole when
the page loads are not announced again; the banner is for the moment it happens. The only thing kept between visits is the
last zoom of the big map, in its own `localStorage['gorgie-boys-map']` (`{mpp}`; absent or unreadable: defaults), which the
save never reads.

## 10. Speed

- In play with the big map shut: all of ours (mini-map, turf tick, tile pump) at most 0.5 ms a frame more than `?oldmap`,
  measured as `CM.stats.mini` (smoothed ms spent inside `CM.mini`) against the old mini-map timed the same way with `?oldmap`
  (`stats.mini` is then the time of the old drawing: core times both paths), and as `g.frame_ms(3)` at the same spot
  alternating `?test&d=0_0` and `?test&d=0_0&oldmap` three times each (this Mac is shared: single runs lie).
- The mini-map: one `drawImage` of a cached base and a few marks per frame. The base is rebuilt when you have moved 25 m or a
  tile under it has sharpened, never more often than every 0.4 s, in under 4 ms.
- Tiles: painted once, at most 6 ms of painting a frame (`pump(6)`, 8 when LITE), a tile over 12 ms is a defect to report.
- Big map open: our work under 8 ms a frame while dragging (blit about 1.5 ms, turf 2, marks 1, labels drawn from a cached
  placement and re-placed at most every 120 ms). No 3D is drawn while the paper shows.
- Memory: 48 tiles of 1 MB (16 when LITE). `citymap.gz` under 1.5 MB, `turf.json` under 150 KB.
- Phone (`?lite`, `phone=True` in gb.py): 16 tiles, one level coarser, no rows-of-houses layer and no woods raster, at most
  24 names (70 on a computer), mini-map base at 1 m a pixel (0.5 on a computer), half the small drawings, drag and pinch.
- Safari is the owner's browser: no `ctx.filter`, no OffscreenCanvas, feature-test `ctx.letterSpacing` and `roundRect`.

## 11. Core package (one agent, about 30 minutes, pushed on its own)

Files: `tools/build_citymap.py`, `data/citymap.gz`, `js/citymap.js`, `tools/maptest.html`, the hooks of section 8 in
`js/map.js` and `js/hud.js`, and six placeholders `js/mapdraw.js`, `js/mapmarks.js`, `js/maplabels.js`, `js/hoods.js`,
`js/minimap.js`, `js/bigmap.js`: each three lines, a first-line comment naming the part and its package, and nothing else
(they register nothing). The placeholders exist so that the part list loads without a missing-file error from the first
push; each belongs to the package that will write it and is replaced whole by that package's builder.

Order of work:
1. `tools/build_citymap.py`. Two passes, because reading the districts is slow tonight: pass one (`--extract DIR`) reads each
   district once and pickles only what is needed (roads, rails, stad, the outline rings of water and grass already clipped,
   in city metres) into `DIR` outside the repository (`$S/work/map/cache`); START IT IN THE BACKGROUND FIRST and write the
   rest while it runs (about 5 minutes). Pass two builds `data/citymap.gz` from the cache in seconds, so numbers can be tuned.
   Reuse `proto/rings.py` (`decode`, ring walking, `dp`) and `proto/roads_est.py` (`clip_line`), turning the ring walk to
   directed edges. Rings are clipped to the district's rectangle with Sutherland-Hodgman, each ring by itself.
   Thinning: roads 1.5 m; water 1.5 m, drop under 30 m2; grass 2.5 m, drop under 300 m2; sea 6 m.
   Sea: marching squares at 0.6 m on the 580 x 406 heights (linear along the cell edges), rings closed along the edge of the
   grid. Docks: the flat cells described in section 5, groups of 12 cells and more, marching squares on the mask.
   Also: far.gz water polygons into `water`; park.gz `edge` into `park`; `stad` by name; stations from lines.json; `own`.
   Print a summary: counts, points, bytes. If time is short drop in this order: docks, stations, stad (the draw builder can
   make docks from `CM.ground()`).
2. `js/citymap.js` as in section 6, with the plain painter. `tools/maptest.html`: links `../ui.css` (fonts), one full-window
   canvas, imports `../js/citymap.js`, sets `window.CM` and `window.T={ready,view,set(x,z,mpp),draw(),canvas}`; draws
   blit -> turf.paint -> marks.draw -> labels.draw every frame with `pump(6)`; drag pans, wheel zooms. Address:
   `x`,`z`,`mpp` the view (default the whole city), `parts=a,b` load only these parts, `o=<district key>` pretend that district
   is loaded (`origin()`), `hearts=demo` (calls `turf.setHearts` with a dozen hearts round Gorgie Road, Dalry Road and
   Easter Road), `mini=1` (also calls `parts.mini.draw` each frame with a stand-in for hud.js's `el` and `h`, standing at the
   view's centre, `yaw=` radians; the stand-in canvas is 180 CSS pixels at the bottom left), `big=1` (instead of the page's own
   drawing, calls `parts.big.open('test',null,null)` and `parts.big.tick(dt,null)` every frame).
3. Hooks, then `python3 $S/gb.py check $S/map`, then one game run: `?test&d=0_0` plays, M opens the old map (no big part yet),
   mini-map is the old one, `?oldmap` the same; and one light run of `tools/maptest.html` with a picture of the whole city and
   of the centre (`x=2400&z=-1300&mpp=3`) in `$S/out/map/core-*.jpg`: the Forth, the docks, the Water of Leith, the canal,
   the railways and the street grid must be there.
Done means: game loads and plays with and without `?oldmap`, no page errors, the two pictures, `CM.data` as specified,
NOTES.md and PLAYGUIDE.md sections written (what exists, exact names, anything that differs from this plan).

## 12. The four packages (at the same time, after core)

Rules for all four: only your own files; never edit a core file, an existing game file or another package's file. Your
placeholder already exists: replace it whole. Other builders are in the same worktree: the other parts appear and change
under you; call them only through `CM.parts.<name>` and only if present. Keep your module loading at every moment (write the
whole file in one go; a syntax error switches your part off and is a console error for everybody). Test on
`tools/maptest.html` first (two seconds), in the game last. Append to NOTES.md (what you built, as built) and PLAYGUIDE.md
(how a player and a tester reach it). Pictures to `$S/out/map/<id>-*.jpg`. Do not commit.

### draw: the printed map. Files `js/mapdraw.js`, `js/mapmarks.js`
`// The printed look of the city map: paints one map tile, layer on layer, from the city's own data.` and
`// The small drawings on the map, made in code: the Castle on its rock, the hill, the monuments, the three grounds.`
Build, most valuable first:
1. `paint(ctx,t)` with levels of detail. Bottom to top: paper; open-country tint where no `own` rectangle and no sea covers;
   relief (hillshade from `CM.ground()`, light from the north-west, made once into a small canvas and drawn smoothed with
   low alpha, darker on the steep faces so the Castle rock, Calton Hill, Arthur's Seat and the Crags stand up); sea with a
   darker `shore` line and two or three fine ripple lines following the coast; parks (`grass`) and Holyrood Park (`park`);
   woods (`land.gz` tree raster as a soft darker green, computer only); rivers, canal, lochs, docks (stroke every water ring
   1.2 px in `water` as well as filling it: a 10 m river must not vanish at 12 m a pixel); built ground: rows of houses from
   `blocks2.gz` as `built` blocks from 6 m a pixel in; exact buildings of the loaded district (`window.G.W.map.B`, rings
   `b.r[i].c` in local metres, add `CM.origin()`) from 2 m a pixel in; the three grounds from `stad` (stand ring, green pitch);
   roads by class (table below); railways (dark line, sleepers as dashes from 3 m a pixel in; the fan of tracks into Waverley
   and Haymarket must read as railway land); tram (its own dashed line in `tram`).
   Roads: above 16 m a pixel only trunk and primary (1.3 px, `casing`); 16 to 8 add secondary and tertiary (1 px) and the
   rest as 0.5 px hairlines in `path`; 8 to 3 main roads cased and filled `main`, others 1 px white on a thin casing;
   under 3 true widths (`w` metres, never under 1.6 px) with casing, service roads only under 2. Draw each class in one path.
2. Check against `real-osm-*.jpg` at the same places and scales: whole city, the centre (`x=2400&z=-1300&mpp=3`), Gorgie
   (`x=300&z=-100&mpp=2`), Leith (`x=3900&z=-4300&mpp=4`), the Castle (`x=2300&z=-1250&mpp=1`).
3. `js/mapmarks.js`: `places` (the table in the appendix, plus exact spots from js/sights.js: Scott Monument (2509,-1533),
   St Giles' (2658,-1214), Balmoral clock (2742,-1585), Nelson Monument (3175,-1753), National Monument (3225,-1797),
   Holyrood Palace (3830,-1574), Castle rock centre (2085,-1112), Arthur's Seat (4467,-616), Tynecastle (66,-51), Easter
   Road (4259,-2573), Murrayfield (-466,-415)) and `draw(ctx,v)`: ink drawings made in code, each drawn once into a small
   canvas and reused, standing on its spot, about 46 px high for rank 1 at city scale, smaller ranks appearing as you zoom
   (`rank` as in the appendix). First the ones the brief names: the Castle on its rock, Arthur's Seat with the Crags, Calton
   Hill (the column and the unfinished temple), the Scott Monument, Tynecastle (maroon seats), Easter Road (green), Murrayfield
   (the big bowl), a ship on the Forth, a crane at the docks. Then Holyrood Palace, St Giles' crown, the Balmoral clock,
   Dean Bridge, the glasshouse at the Botanics, the observatory dome. No crests, no logos, no real signs.
Plugs in: `CM.part('draw',{paint})`, `CM.part('marks',{places,draw,hit})`; call `CM.flush()` when ground, woods or houses arrive.
Test alone: `Game(S+'/map','tools/maptest.html?parts=mapdraw,mapmarks&x=2400&z=-1300&mpp=3',light=True)`, `g.eval('await T.ready')`,
`g.eval('CM.stats')` for paint times, pictures at the five places above.
Done: somebody who knows Edinburgh names the city from the whole-city picture with no names on it; the list in the
brief's point 1 is all visible; a tile paints in under 12 ms; LITE path works (`&lite`).
Drop first: ripples, woods, sleepers, the later drawings (keep the nine named ones).

### turf: whose ground it is. Files `tools/build_hoods.py`, `data/hoods.json`, `js/hoods.js`
`# Neighbourhoods under their real names: which streets belong to which, from the city map's own roads.` and
`// Territory: every neighbourhood, who holds it, how many streets we have in it, what to take next, and the news when it changes.`
Build, most valuable first:
1. `tools/build_hoods.py` (standard library; reads `data/citymap.gz` only) -> `data/hoods.json`
   `{areas:[{id,name,seed,need,rival,streets,rings,adj}],grid:{x0,z0,s:20,w,h,rle}}`.
   The areas are the table in the appendix (80 real neighbourhoods; lat/lon by the architect, checked against the street
   names round each: `proto/anchors.txt`). Each seed snaps to the nearest point of its anchor street if that is within
   350 m, else to the nearest named road. Membership is by foot, the way people mean it: join road ends that meet (2 m),
   run one shortest-path search over the road graph from all seeds at once, and every road piece belongs to the seed it is
   nearest to along the streets. Railways, the river, the canal and the parks then divide neighbourhoods by themselves,
   as they do in the city, because streets cross them only at bridges. Add extra seeds to an area where a picture shows it
   needs them (New Town: George Street, Great King Street, York Place; Leith: Great Junction Street).
   Then a 20 m grid: each cell within 90 m of a road takes that road's area; trace each area's outline from the grid
   (marching squares), smooth it (two rounds of corner cutting), keep rings over 2 ha. `streets`: the named, non-service
   streets with 60 m or more inside the area, with a middle point. `need`: the table's number where given (they are the
   story's own counts from `PLACES` in js/lines.js), else `clamp(round(streets*.2),3,9)`. `rival`: the table (`hibs` for
   the Leith side as in `locals()` in js/crew.js, `celtic` for St Leonards beside the hill, else none). `adj`: areas whose
   cells touch.
2. `js/hoods.js`: loads `data/hoods.json` (`new URL('../data/hoods.json',import.meta.url)`), the api of section 6.
   `state`: hearts of ours in the area (from `G.SV.hearts`, section 9; `at()` of the heart's city point), distinct streets,
   `n=min(count,need)`, `owner='hearts'` when whole, else the area's rival, else null. `paint`: whole areas ours in maroon
   wash with a firm maroon border; part-held areas a maroon share (a wash whose strength follows `n/need`, the rival's or
   nobody's colour underneath); Hibs green wash; Celtic green and white hoops (level bands); nobody no wash, a dotted
   `nobody` border; our streets as maroon lines along the road pieces (find them by name within the area from `CM.data.roads`);
   a small heart at each heart from 3 m a pixel in; the area being raided pulses in the rival colour (`G.X.G.alert` in play:
   `{p:{px,pz},k:street,t}` local metres). At city scale washes only.
   `tick`: twice a second compare `G.SV.hearts.length` and the last entry with what it saw: a new street -> `took`; one gone
   -> `lost`; an area reaching `need` -> `whole`: after 3.5 s a banner through `G.HUD.banner(name+' is maroon', n+' of '+m+
   ' neighbourhoods', 4)` and `G.S.good(1)`, unless claims.js has just said the same of this district (`G.X.over` turned true
   and `PLACES` names it): then a toast only; an area that was whole and is not -> `slipped`, a toast. A raid starting
   (`G.X.G.alert` appears) -> `raid`. Words dry and short, in the game's voice; nothing explains itself.
   `next()`: not ours, most nearly taken first, then touching one of ours, then nearest to you; with the three nearest
   streets of it that have no heart.
3. Test hearts: `setHearts`; on the test page `?hearts=demo`.
Plugs in: `CM.part('turf',api)`. The mini-map and big map call `paint`, `at`, `state`, `next`, `summary`, `on`.
Test alone: `python3 tools/build_hoods.py` prints areas, streets per area, areas with under 8 streets or over 400 (a seed is
wrong); `tools/maptest.html?parts=turf&hearts=demo&x=600&z=-300&mpp=4`; in the game put a save in with
`pre='localStorage.setItem("gorgie-boys-1", ...)'` (without `?test`; hearts `{st:'Gorgie Road',k:'0_0',x:..,z:..}` on eight
Gorgie streets) and see Gorgie whole; then paint one more heart as a player in `?test` and watch `took` arrive.
Done: borders fall on the railways, the Water of Leith, the canal and the park edges in the picture; Gorgie, Dalry,
Haymarket, West End, New Town, Stockbridge, Old Town, Southside, Marchmont, Bruntsfield, Leith, Abbeyhill sit where they
are; a saved game's hearts colour the map; the last street gives the banner once.
Drop first: `adj`, the hoops (plain lighter green), the raid pulse.
If the partition will not come right in 40 minutes: fall back to one area per district name from `CM.data.districts`
(rectangles), keep everything else, and say so.

### mini: names, and the mini-map. Files `js/maplabels.js`, `js/minimap.js`
`// Names on the map: neighbourhoods, places, water and streets, set so that none sits on another.` and
`// The mini-map: the same paper map, small, turning with you, with what matters near you marked on it.`
Build, most valuable first:
1. `js/maplabels.js` FIRST (the big map is blind without it). `draw(ctx,v,o)`: neighbourhood names (from
   `CM.parts.turf.areas` name and seed; until turf is there, `CM.data.districts` names at `o`), places
   (`CM.parts.marks.places`; until then nothing), station names, street names along the street. What shows when: above 10 m
   a pixel neighbourhood names only where they fit, rank 1 places; 10 to 4 all neighbourhoods, rank 2, names of trunk and
   primary roads; 4 to 1.5 rank 3, secondary and tertiary names; under 1.5 every named street. A street name sits along its
   longest straight run, turned to read left to right, repeated every 600 px, only where the run is longer than the
   words. Collisions on a coarse grid of boxes, most important first (neighbourhood, place, main road, street).
   Placement is cached: place again only when the view has moved 12 px or zoomed 3%, at most every 120 ms; between times
   draw the placed list shifted. `o.rot`: the map under the names is turned by this much (mini-map): place in the turned
   frame, draw every name upright or along its turned street. `hit` returns the name under a point.
2. `js/minimap.js`: `draw(el,h)`. Keep `el.mp`'s box and place (ui.css decides them; on touch it is top right). Size the
   canvas as the old one does. A north-up base canvas (side = the diagonal of the box) from `CM.blit` at 1.3 m a CSS pixel
   (about 120 m to each side; ease out to 190 m on the bike) centred on you in city metres (`h.PL.x+CM.origin()[0]`),
   then `turf.paint` and `labels.draw` (with `rot`) into the base; rebuild it by the rules of section 10. Each frame: turn by
   `h.PL.yaw`, draw the base, then live marks: hearts and rival tags near you (`h.P.patches`), the raid ring (`h.G.alert`),
   rivals and police (`h.C.fans`: `team`, `x`, `z`, `d`, `state`), job marks from `h.C.targets()` (`main` ones held at the
   rim), you as the white arrow in the middle, north: keep `el.mn` on the rim as the old code does. All positions local;
   the old `map()` in hud.js is the reference for every mark.
3. The strip on the mini-map: the neighbourhood you stand in and its count (`Gorgie 3/8`), in the block style, a maroon
   block when it is ours. And a short flash of the box when turf fires `took`, `whole` or `lost`.
4. The line to follow: to the first `main` target: shortest way along the loaded district's roads (`window.G.W.map.roads`,
   join ends that meet, search at most once a second), drawn as a maroon dashed line under the marks; straight dashed line
   when no way is found.
Plugs in: `CM.part('labels',...)`, `CM.part('mini',{draw})`. If `CM.blit` has nothing sharp yet, draw what there is.
Test alone: `tools/maptest.html?parts=maplabels&x=2400&z=-1300&mpp=3` and at `mpp=12`, `mpp=1`; `...&mini=1&yaw=0.8&o=0_0`;
then in the game `?test&d=0_0`: walk (`g.hold('KeyW',3)`), turn, get on the bike (`KeyB`), pictures of the corner
(`g.shot(path, clip=(x,y,w,h))`); and as a phone (`'?test&lite&touch'`, `phone=True`). `CM.stats.mini` under 0.35 ms.
Done: no name on another at any of the three scales; the mini-map reads at a glance (streets, buildings, parks, water,
rail, the street's name, north, where to go) in first and third person, on foot and on the bike, on a phone.
Drop first: the line along roads (keep the straight one), the flash, names on the mini-map other than streets.

### bigmap: the M map. Files `js/bigmap.js`, `js/mapway.js`
`// The M map: the whole city on paper. Drag, wheel, pinch; pick a place; zoom in on your own district and it comes alive.` and
`// How to get there: the stop near you and the stop near the place that share a bus, the tram or a train.`
Build, most valuable first:
1. `open(mode,ctx,live)`: a full-window canvas in `CM.host()` (above the game's canvas, under nothing of ours), the flow of
   section 8. First view: centred on you, 2.4 m a CSS pixel (the last zoom if stored). Each `tick`: blit, turf, marks,
   labels, own marks: you (maroon block and arrow by `PL.yaw`), job targets from `ctx.targets()` (label, `main`, `done`),
   your pin (`G.TR.pin()`), the loaded district's edge as a fine line. Whole city fits at about 13 m a pixel: clamp to
   `CM.data.box`; closest 1 m a pixel.
2. Hands: drag to pan with a little glide, wheel to zoom about the pointer, two fingers to pinch (no turning: north stays
   up), double tap or double click to zoom in, keys `+` `-` and arrows, `M`/`Escape` handled through `close()`. Buttons as
   the old map has them: `Back to the street` top right; title block top left: the neighbourhood under the middle of the map
   and the line under it (`Hearts hold 3 of 8 streets`, `Hibs ground`, `Nobody's`); bottom left the tally from
   `turf.summary()` and what to take next from `turf.next()` (one line: `Next: Dalry. Dalry Road, Orwell Place.`);
   bottom right `Map data (c) OpenStreetMap contributors`. `mode==='cab'` (from a hailed cab): title `Whaur tae, pal?`.
3. Picking: click or tap a place (a name via `labels.hit`, a drawing via `marks.hit`, else the street nearest in
   `CM.data.roads`, else the neighbourhood): a card in the old `.go` style: the name; who holds the neighbourhood and the
   count; `Cab, £4` (`G.TR.cabWord()`, hidden while `ctx.job()`; `G.TR.cabTo(x,z,name)` city metres, it changes district
   by itself); `Mark it` (`G.TR.mark(x,z,name)`); and how to get there from `js/mapway.js`: stops within 420 m of you and
   within 450 m of the place on one line of `G.tile.L` (`S`, `L`; `G.TR.linesAt(x,z)` gives the lines at a stop):
   `22 from Gorgie Road to Elm Row, 9 stops, £2`, the stops drawn along the map as a dotted maroon line with both ends
   ringed and the walks dashed; `No bus goes near.` when none. A place inside the loaded district also offers
   `See it live` (the hand-over below). Escape or a click elsewhere clears the card (first Escape clears, second closes).
4. Hand-over (section 8): zoom in past 1 m a pixel with the middle inside the loaded district's core -> live view; out of
   it -> paper again. Fade the canvas over 0.5 s both ways. Elsewhere the zoom stops at 1 m a pixel.
5. Phone: `'?test&lite&touch'`, 844 by 390: blocks smaller, card at the bottom, pinch and drag with `g.pinch`, `g.swipe`.
   Gamepad: `live.M.pad=(axes,buttons,was)=>...` pans and zooms (input.js calls it while the map is on).
Plugs in: `CM.part('big',{open,tick,close,showing})`.
Test alone: `tools/maptest.html?big=1` (no game: `ctx` and `live` are null: no cab, no hand-over, everything else works);
then the game: `g.tap_key('KeyM')`, drag, wheel out to the whole city and in to the hand-over, click a far place, cab there
(the district changes: a page load), mark a place and see the mark in play; `?oldmap` for the old one; phone.
Done: M shows Edinburgh at once and at every zoom runs smoothly; the hand-over to the live view and back works both ways
without a jump in place; closing always returns to play with the HUD back, pointer caught, speed as before
(`g.frame_ms` before M and after closing within noise; `G.still===0`).
Drop first: gamepad, glide, the walks in the way-finder, the district edge line. If the hand-over is not solid, keep the
paper map to 1 m a pixel and put `See it live` on the card only.

## 13. Risks, and what we fall back to

| risk | fallback |
|---|---|
| The data tool is slow or the outlines go wrong | Two passes with a cache. Without park outlines: woods raster plus Holyrood Park plus far.gz water still give a map; say so. |
| A part breaks the game | Parts load by dynamic import in try/catch and run inside `safe()`: a broken part is off, the old code runs, one console error names it. `?oldmap` turns all off. |
| The PC session edits the same lines of map.js or hud.js | Eight short anchored edits, listed in section 8 and in HANDOVER.md; on a conflict keep both. |
| Tile painting makes the game stutter | 6 ms a frame, coarser tiles stand in, no painting at all while `CM.blit` is not called; `CM.stats` shows it. |
| Phones run out of canvas memory | 16 tiles, one level coarser, no heavy layers; the cap is one number in citymap.js. |
| The neighbourhoods come out wrong | More seeds where the picture says so; last resort one area per district name (rectangles). |
| The hand-over to the live view glitches (camera, lens, HUD) | `drop()` restores what `open` changed; if not solid in time, no automatic hand-over: `See it live` on the card. |
| Two counts on screen (the strip top left counts the district, the map the neighbourhood) | `need` for the story's own places equals the story's number; elsewhere the map's count is the neighbourhood's. Listed as open in HANDOVER.md for the PC session to settle in claims.js. |
| Safari differences | No `ctx.filter`, no OffscreenCanvas; fonts awaited; tested in Chrome only here: say so. |
| The clock | Each package has its drop-first list; `python3 $S/left.py`; under 15: stop, leave it loading and playing. |

## Appendix A. Neighbourhoods (turf package). City metres from the architect's latitude and longitude

`id | name | x | z | anchor street | rival | need (- = work it out)`. Checked against the street names round each seed
(`proto/anchors.txt`): 76 of 80 anchors found, most within 150 m. Not found or in a cell with no district: fairmilehead,
barnton (use the nearest named road), craigmillar, silverknowes (move the seed to the nearest road: the cell is empty).
The same table as Python is `proto/tables.py` (`AREAS`, with lat/lon): copy it into `tools/build_hoods.py`.

```
gorgie | Gorgie | -94 | 55 | Gorgie Road | - | 8
dalry | Dalry | 655 | -332 | Dalry Road | - | 5
haymarket | Haymarket | 936 | -796 | Haymarket Terrace | - | -
westend | West End | 1372 | -1238 | Shandwick Place | - | -
roseburn | Roseburn | -231 | -741 | Roseburn Terrace | - | -
murrayfield | Murrayfield | -892 | -851 | Murrayfield Avenue | - | 4
balgreen | Balgreen | -1310 | 0 | Balgreen Road | - | -
saughton | Saughton | -1559 | 697 | Stenhouse Drive | - | -
slateford | Slateford | -655 | 1294 | Slateford Road | - | -
shandon | Shandon | 281 | 608 | Ashley Terrace | - | -
polwarth | Polwarth | 780 | 221 | Polwarth Gardens | - | -
fountainbridge | Fountainbridge | 1341 | -442 | Fountainbridge | - | -
tollcross | Tollcross | 1871 | -498 | Home Street | - | -
lothianroad | Lothian Road | 1684 | -885 | Lothian Road | - | 5
bruntsfield | Bruntsfield | 1622 | 221 | Bruntsfield Place | - | -
merchiston | Merchiston | 1216 | 719 | Merchiston Avenue | - | -
morningside | Morningside | 1466 | 1106 | Morningside Road | - | -
marchmont | Marchmont | 2495 | 166 | Marchmont Road | - | -
grange | The Grange | 2838 | 719 | Grange Road | - | -
sciennes | Sciennes | 3137 | -33 | Sciennes Road | - | -
newington | Newington | 3555 | 221 | Minto Street | - | -
southside | Southside | 3100 | -663 | Nicolson Street | - | -
oldtown | Old Town | 2713 | -1238 | High Street | - | 6
canongate | Canongate | 3306 | -1426 | Canongate | - | -
holyrood | Holyrood | 3555 | -1238 | Holyrood Road | - | 4
newtown | New Town | 2089 | -1659 | George Street | - | 5
stockbridge | Stockbridge | 1497 | -2211 | Raeburn Place | - | -
dean | Dean Village | 967 | -1493 | Dean Path | - | -
comelybank | Comely Bank | 873 | -2267 | Comely Bank Road | - | -
canonmills | Canonmills | 2245 | -2654 | Canonmills | - | -
broughton | Broughton | 2713 | -2267 | Broughton Street | - | -
inverleith | Inverleith | 1559 | -3129 | Inverleith Row | - | -
calton | Calton | 3243 | -1880 | Regent Road | hibs | -
abbeyhill | Abbeyhill | 3960 | -1935 | Abbeyhill | hibs | 4
meadowbank | Meadowbank | 4802 | -2068 | London Road | hibs | -
easterroad | Easter Road | 4035 | -2510 | Easter Road | hibs | 1
leithwalk | Leith Walk | 3474 | -2820 | Leith Walk | hibs | 6
pilrig | Pilrig | 3243 | -3129 | Pilrig Street | hibs | -
bonnington | Bonnington | 2807 | -3395 | Bonnington Road | hibs | -
leith | Leith | 3960 | -3981 | Constitution Street | hibs | -
theshore | The Shore | 3929 | -4202 | Shore | hibs | -
leithlinks | Leith Links | 4509 | -3616 | Links Gardens | hibs | -
lochend | Lochend | 4634 | -2731 | Lochend Road | hibs | -
restalrig | Restalrig | 5364 | -2598 | Restalrig Road South | hibs | -
newhaven | Newhaven | 2370 | -4644 | Newhaven Main Street | hibs | -
trinity | Trinity | 1559 | -4202 | Trinity Road | - | -
granton | Granton | 499 | -4699 | Granton Road | - | -
pilton | Pilton | -312 | -3815 | Pilton Drive | - | -
muirhouse | Muirhouse | -1403 | -3947 | Pennywell Road | - | -
drylaw | Drylaw | -904 | -2985 | Easter Drylaw Drive | - | -
craigleith | Craigleith | -405 | -2046 | Craigleith Road | - | -
blackhall | Blackhall | -1435 | -2289 | Hillhouse Road | - | -
ravelston | Ravelston | -405 | -1493 | Ravelston Dykes | - | -
craigentinny | Craigentinny | 6175 | -2377 | Craigentinny Avenue | hibs | -
portobello | Portobello | 7453 | -1603 | Portobello High Street | - | -
willowbrae | Willowbrae | 5489 | -1493 | Willowbrae Road | - | -
duddingston | Duddingston | 5395 | -442 | Duddingston Road West | - | -
prestonfield | Prestonfield | 4397 | 475 | Prestonfield Avenue | - | -
stleonards | St Leonards | 3511 | -475 | St Leonard's Street | celtic | -
craigmillar | Craigmillar | 5832 | 1106 | Niddrie Mains Road | - | -
niddrie | Niddrie | 6985 | 586 | Niddrie Mains Road | - | -
mayfield | Mayfield | 3711 | 829 | Mayfield Road | - | -
blackford | Blackford | 2682 | 1548 | Blackford Avenue | - | -
liberton | Liberton | 4459 | 2709 | Liberton Brae | - | -
gilmerton | Gilmerton | 6206 | 3704 | Gilmerton Road | - | -
fairmilehead | Fairmilehead | 1840 | 3981 | Comiston Road | - | -
oxgangs | Oxgangs | 468 | 3317 | Oxgangs Avenue | - | -
colinton | Colinton | -1528 | 3483 | Bridge Road | - | -
craiglockhart | Craiglockhart | -281 | 2046 | Craiglockhart Avenue | - | -
longstone | Longstone | -1497 | 1714 | Longstone Road | - | -
sighthill | Sighthill | -3212 | 1603 | Calder Road | - | -
westerhailes | Wester Hailes | -3274 | 2598 | Wester Hailes Road | - | -
corstorphine | Corstorphine | -3087 | -365 | St John's Road | - | -
southgyle | South Gyle | -4335 | 166 | South Gyle Broadway | - | -
clermiston | Clermiston | -3274 | -1603 | Clermiston Road | - | -
davidsonsmains | Davidson's Mains | -2526 | -2842 | Main Street | - | -
silverknowes | Silverknowes | -2277 | -3726 | Silverknowes Road | - | -
barnton | Barnton | -3836 | -2598 | Whitehouse Road | - | -
cramond | Cramond | -4054 | -4279 | Cramond Road North | - | -
junipergreen | Juniper Green | -3212 | 3793 | Lanark Road | - | -
```

## Appendix B. Places (draw package, `js/mapmarks.js`)

`name | kind | x | z | rank` (rank 1 shows from the whole-city view, 2 from 6 m a pixel, 3 from 3 m a pixel).
Kinds: sea, water, river (name set along the water, slanted), park, hill, station, street, sight. `proto/tables.py` `PLACES`.

```
Firth of Forth | sea | 1778 | -5971 | 1
Leith Docks | water | 3742 | -4832 | 1
Granton Harbour | water | 561 | -5164 | 2
Newhaven Harbour | water | 2389 | -4777 | 3
Water of Leith | river | 1017 | -1526 | 2
Water of Leith | river | 2788 | -3373 | 2
Water of Leith | river | -356 | -686 | 2
Water of Leith | river | -1154 | 1106 | 2
Union Canal | river | 455 | 276 | 2
Union Canal | river | -1590 | 1570 | 2
Duddingston Loch | water | 5208 | -276 | 2
St Margaret's Loch | water | 4509 | -1570 | 3
Dunsapie Loch | water | 5008 | -829 | 3
Portobello Beach | sea | 7796 | -1847 | 2
Holyrood Park | park | 4584 | -940 | 1
The Meadows | park | 2620 | -299 | 1
Bruntsfield Links | park | 1902 | -22 | 2
Princes Street Gardens | park | 1996 | -1360 | 1
Inverleith Park | park | 979 | -2875 | 2
Royal Botanic Garden | park | 1516 | -2952 | 2
Leith Links | park | 4385 | -3627 | 2
Saughton Park | park | -998 | 553 | 3
Harrison Park | park | 437 | 442 | 3
Pilrig Park | park | 3137 | -3284 | 3
Lochend Park | park | 4534 | -2576 | 3
Regent Gardens | park | 3399 | -1935 | 3
Dean Gardens | park | 1310 | -1802 | 3
Queen Street Gardens | park | 2027 | -1913 | 3
Braidburn Valley | park | 1435 | 2433 | 3
Corstorphine Hill | hill | -2588 | -1493 | 1
Blackford Hill | hill | 2464 | 1659 | 1
Braid Hills | hill | 2089 | 2820 | 1
Craiglockhart Hill | hill | 31 | 2101 | 2
Calton Hill | hill | 3162 | -1858 | 1
Arthur's Seat | hill | 4472 | -619 | 1
Salisbury Crags | hill | 3929 | -774 | 2
Castle Rock | hill | 2058 | -1128 | 3
Waverley | station | 2775 | -1493 | 1
Haymarket | station | 923 | -807 | 1
Royal Mile | street | 2900 | -1272 | 2
Princes Street | street | 2183 | -1493 | 2
Grassmarket | street | 2339 | -995 | 3
The Zoo | sight | -2183 | -442 | 2
Ocean Terminal | sight | 3493 | -4666 | 3
Dean Bridge | sight | 1204 | -1603 | 3
Holyrood Palace | sight | 3823 | -1570 | 2
The Parliament | sight | 3661 | -1493 | 3
Meadowbank Stadium | sight | 4721 | -2046 | 3
Craigmillar Castle | sight | 5788 | 1404 | 2
Royal Observatory | sight | 2838 | 1714 | 3
Fettes | sight | 455 | -2798 | 3
```
