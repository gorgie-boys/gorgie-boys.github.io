# Defects of the look of the city, by cause

Source: four art directors looked at every picture of main at commit 25c80a3 (twelve districts, six street views and one top view each) and listed 155 defects.
Pictures are named district/vN.jpg (the scan pictures). Harm is 1 (small) to 5 (says "this is not Edinburgh"). Classes are ranked by the sum of harm.

**Status after round 2 (25 December, 11:30 Eastern): this branch has fixed no class.** Round 2 tried five classes (1, 2, 3, 8, 18). Its four commits were not verified (no game browser in 31 minutes) and all four are taken out again.
Main itself has moved: release 3 (720f942) took five looks from mac/look, which change classes 1, 8, 17 and 18. The pictures and counts below are of the older main 25c80a3 and have not been taken again, so the table still ranks the old main.
The other 20 classes are open as far as this team knows; other teams have changed main since, and nobody has checked the classes against it.

| # | class | what | how often | sum of harm | worst | districts | example | cause | status |
|---|---|---|---|---|---|---|---|---|---|
| 1 | stone-palette | Wall stone wrong for the place: near-black, orange-brown, brick-red or patchwork | 19 | 58 | 5 | 1_-1, 2_-2, 3_-1, 3_-2, 3_-3, 4_-2, 4_-5, castle, easter-road, murrayfield | 3_-1/v4.jpg | js/stone.js MIX and wear(): each zone draws from a short list of [layer, colour, soot]; a third of New Town and tenement picks are soot 4 to 6 (blackened 45 to 65 per cent by the wall shader); 42 per cent of buildings pick their own stone instead of the terrace's; the district "Quartermile" is in the SOUTH list, so Georgian George Square and Buccleuch Place get the red, pink and cream tenement mix. Shade side: the only light there is sky fill times openness plus a small bounce (js/render.js dress()). Orange, brown, blue and yellow rubble: CHROMA in js/stone.js lets 60 to 80 per cent of the colour of the photograph itself through on the rubble layers 5 to 8 (dressed stone: 25 to 45), and rear and end walls always take a rubble layer. The rule in js/world.js that warms fronts near the castle rock does not reach Johnston Terrace or the Mound (checked by arithmetic: both views are 275 m or more from its centre). Brick: BRICKC in js/stone.js is four orange-red tones; js/world.js building() gives sheds brick one time in three and untagged flats brick 38 per cent. | changed on main in 720f942 (release 3, taken from mac/look): seen there in York Place, Buccleuch Place, Gorgie, Leith Walk and at the Castle. The 19 defects have not been photographed again one by one. Still open by its hand-over: Leith Walk at London Road is blue-black in the shade; the corner tenement of 4_-5/v2 is blotched. Round 2 here (28889f7) adds nothing to main and is taken out (5d4d830) |
| 2 | paving | Pavements, roads and aprons one even or smeared tone; no slab joints or kerb | 12 | 32 | 3 | 0_0, 1_-1, 3_-1, 3_-2, 3_-3, 4_-2, 5_-6, castle, easter-road, murrayfield | murrayfield/v3.jpg | js/world.js ground(): only G.pave gets the slab material; every other hard surface (G.yard: footways the map does not class as pavement, aprons, back courts) is asphalt_04 stretched to 4.6 m a repeat with no joints. Wear (patches, gutter line) exists on some streets only. | open. Tried in round 2, never committed: plainly better by picture, but the suspect for 2 to 4 ms more a picture; a cheaper version has never run |
| 3 | green | Grass, parks, banks and yards: one even lawn, bare, faceted, toy-bright or wrong use | 11 | 30 | 4 | 0_0, 1_-1, 2_-2, 3_-2, 3_-3, 5_-6, castle, easter-road, murrayfield | 5_-6/top.jpg | js/world.js M.grass / M.yard: lawn colour comes from one texture and a green map; land use (cemetery, dock yard, waste ground) is not in the tile. Steep banks use flat x,z texture coordinates (v/2.6), which stretch on a slope. | open. Tried in dade7d8 (dry and worn patches, shaded lawns lighter): better by picture, not verified in the game, taken out (dc5a16b) |
| 4 | coursing | Stone blotchy, blurred or over-scaled; no courses readable | 10 | 26 | 3 | 0_0, 1_-1, 2_-2, 3_-1, 3_-2, 4_-5, 5_-6, murrayfield | murrayfield/v2.jpg | js/stone.js SCALE (metres a repeat for each of 15 layers) and the soot blotch terms; rubble layers 5 to 8 at 2 to 3 m a repeat. Not traced further. | open |
| 5 | landmarks | A landmark wrong, generic or missing | 7 | 24 | 4 | 0_0, 1_-1, 3_-2, 3_-3, 4_-2, 4_-5 | 1_-1/v4.jpg | Each is its own drawing (js/landmark.js, civic.js, heart.js, stadium.js, gothic.js) or has none. One building each: not a class with one cause. | open |
| 6 | empty-streets | Main streets and junctions nearly empty of vehicles, parked cars and people | 7 | 23 | 4 | 0_0, 1_-1, 3_-1, 3_-2, 3_-3, easter-road | 1_-1/v4.jpg | js/traffic.js (changed at 00:32 tonight: RATE primary 1.8, secondary 1.65) and js/cars.js for parked cars. Not traced: the pictures were taken seconds after the district loaded, which may be before the streets fill. | open |
| 7 | windows | Windows flat: no reveal, no reflection, same interior; warped interiors | 6 | 18 | 3 | 1_-1, 2_-2, 3_-1, 3_-2, 4_-5, castle | 1_-1/v2.jpg | js/world.js M.glass: office and wide panes (kd==1) show the room picture with a 12 cm painted reveal shadow only on house windows; glass is in the wall plane. Warped rooms: the room box projection for wide panes. Not traced further. | open |
| 8 | water | Rivers and lochs are a blue mirror at lawn level with a white strip beside them | 4 | 18 | 5 | easter-road, murrayfield | murrayfield/v3.jpg | js/world.js M.water: colour 0x10181a, roughness .07 (its envMapIntensity 1.6 has no effect: three.js gives the scene's own number to every material without its own picture of the sky), so the sheet shows nothing but the sky picture, clouds and all. ground() lays the water triangles 0.22 m under the surveyed ground with no bank. The pale strip is the "yard" ground (bare asphalt tone 1.05,1.02,.98) wherever the map has neither grass nor water (not proved in a browser). | half open. Colour changed on main in 720f942 (from mac/look). Open on main: the white strip at the bank and water that climbs its bank. Tried in 9478083: strip and blue gone by picture, not verified in the game, taken out (862f888). The river team has another answer (js/water.js, not on main): take one of the two, not both |
| 9 | new-build-skin | Recent flats and sheds drawn as Victorian stone tenements or cottages | 6 | 18 | 4 | 4_-5, 5_-6, easter-road | easter-road/v4.jpg | js/world.js building(): old=ten||school forces kind "s" (stone, bays, chimney stacks) on every block the tile calls a tenement, even where the survey tag says brick or render (b.m is "b" or "h" on a tenement only when the map data carries a material tag: 14 such blocks in The Shore, 13 on Leith Walk). Lochend Butterfly Way is tagged stone in the data, so only a by-hand list would fix it. Jane Street units are k "flats"/"house" 2 to 3 m high and get hip() slate roofs. | open |
| 10 | markings | Road markings missing, wrong colour or stray | 8 | 18 | 3 | 0_0, 2_-2, 3_-1, 3_-2, 3_-3, 4_-5, murrayfield | 3_-2/v2.jpg | js/marks.js and js/streetdata.js. Not traced. | open |
| 11 | repeat-fronts | One front or one window repeated along a long block | 5 | 17 | 4 | 1_-1, 2_-2, 3_-2, 4_-2, castle | 1_-1/v2.jpg | js/facade.js plan() sets one bay rhythm for a whole building outline; where the map has one 100 to 200 m outline (George Street south side, West Approach Road offices) it is one building. Not traced further. | open |
| 12 | flat-roof | Tenement-sized blocks end in a flat cut top: no slate pitch, no chimney stacks; too many storeys | 6 | 17 | 4 | 0_0, 3_-1, 3_-2, murrayfield | 3_-1/v4.jpg | js/world.js hip(): blocks of kind flats/house get a hipped roof set 1.6 to 4 m in from the wallhead rising only 0.6 of that, which cannot be seen from the pavement; chimney stacks only for tenements and stone flats. Storeys come from the surveyed height (Buccleuch Place h 21.9 m with lv 4 in the data draws seven floors). Roof flats use the road material. | open |
| 13 | road-surface | Setts where the real road is asphalt; ragged or hard seams between surfaces | 6 | 14 | 3 | 1_-1, 2_-2, 3_-1, 3_-2, 4_-5 | 3_-1/v2.jpg | js/tram.js line 32: where rails run in a road, three 1.13 m lanes are laid in "tset", a copy of the setts material; off the road they are "trk". G.setts polygons from the map meet G.road with no channel between them (not traced further). | open |
| 14 | blank-walls | Big walls, sheds and boxes one blank tone | 5 | 14 | 4 | 0_0, 3_-2, easter-road, murrayfield | murrayfield/v1.jpg | js/world.js building(): sheds get one flat wall quad a side in brick, harl or metal with no joints, gutters or doors; retaining walls likewise. Not traced further. | open |
| 15 | people | People in files, ranks, clumps or clones; one walks into the camera | 5 | 13 | 4 | 1_-1, 3_-1, 3_-2, 4_-2 | 3_-2/v4.jpg | js/folk.js, js/walk.js, js/crew.js (all changed tonight). Another team's files. | open |
| 16 | street-form | A road drawn as the wrong kind of street | 4 | 12 | 4 | 0_0, 1_-1, 3_-1, 3_-2 | 3_-1/v3.jpg | Tile data: road class and width; pavements are generated beside every road. Needs a by-hand list (js/byhand.js). | open |
| 17 | tram | The tram is a white box with an opaque black window band | 3 | 11 | 4 | 2_-2, 3_-3, castle | 2_-2/v1.jpg | js/tram.js make(): one procedural material "tram2"; glass is colour (.010,.012,.014) at roughness .06 with spec "indirectSpecular*=.7", and dress() cuts indirect specular to a tenth in a closed street, so the band is black. The bus (js/bus.js) uses SPEC, AXES and shineU from js/shine.js to mirror the street; the tram does not. No bogie skirts or panel joints are drawn. | windows changed on main in 720f942 (from mac/look). Open: no panel joints or bogie skirts; passengers are plain ovals close to |
| 18 | lit-windows | Windows and poster panels glow in daylight | 4 | 11 | 3 | 0_0, 2_-2, 3_-3, castle | 2_-2/v1.jpg | js/world.js M.glass: the room behind every house window is added as emitted light, room*(.05+.10*hash) tinted (1,.93,.82), the same in sun and in shade, so on a dark wall it reads as a lamp. Poster: js/kit.js bus shelter "lit poster at one end"; measured on a test page, its glow is only about 4 per cent of its light in the sun: the print itself reflects too much. | changed on main in 720f942 (from mac/look); a few first-floor panes in York Place and Buccleuch Place are still a little ochre. Round 2 here (e47a26d) was not verified and is taken out (e2cab07); its poster half is the same as main's |
| 19 | light-sky | Light flat and milky, haze too near, sky too saturated in some views | 5 | 11 | 3 | 1_-1, 3_-3, 4_-5, castle, murrayfield | castle/v6.jpg | js/render.js fog_fragment (two haze terms, one with a 900 m scale) and the sky dome; the view direction relative to the sun changes contrast. Not traced further. | open |
| 20 | grounding | No soft shadow or grime where walls and people meet the ground | 4 | 11 | 3 | 3_-2, 4_-5, castle, easter-road | 3_-2/v3.jpg | The wall shader darkens the bottom 0.34 m by a quarter (js/stone.js, last line of color) and the floor knows wall distance (js/floor.js), but there is no ambient occlusion pass. Not traced further. | open |
| 21 | plants | Trees one model, no tree pit; creeper and hedge artefacts | 5 | 10 | 3 | 0_0, 3_-3, 5_-6, castle | castle/v6.jpg | js/trees.js, js/yard.js, js/detail.js. Not traced. | open |
| 22 | shopfronts | Shopfronts flat or not matching their sign; blank ground floors | 3 | 9 | 4 | 1_-1, 3_-2, murrayfield | 3_-2/v4.jpg | js/front.js and js/shops.js (both changed at 22:37). Not traced. | open |
| 23 | stray | Objects standing where they cannot be | 3 | 7 | 3 | 3_-2, 4_-2, castle | 4_-2/v1.jpg | js/kit.js places furniture at surveyed points without testing the surface under it. Not traced further. | open |
| 24 | furniture | Street furniture plain or blank | 3 | 7 | 3 | 0_0, 1_-1, 4_-5 | 1_-1/v1.jpg | js/kit.js, js/lamps.js. Not traced. | open |
| 25 | names | A real name, a near-real name, a name used twice | 3 | 4 | 2 | 2_-2, 4_-5, murrayfield | 2_-2/v2.jpg | js/shops.js name lists; js/murrayfield.js sign text. For the lead. | open |
| 26 | reflection | Car paint reflects another place | 1 | 2 | 2 | 3_-3 | 3_-3/v4.jpg | js/shine.js: every vehicle mirrors one picture of Gorgie Road (pix/side.webp). By design; a second picture for stone districts would fix it. | open |

## Every defect

### 1. stone-palette: Wall stone wrong for the place: near-black, orange-brown, brick-red or patchwork

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-1 | Buccleuch Place, the whole row of fronts across the frame | 3_-1/v4.jpg | 5 | The street is drawn as flat-fronted slabs in alternating dark red brick, cream render and grey rubble. The real Buccleuch Place is one even Georgian terrace of grey-brown sandstone (checked against photographs): no brick anywhere. |
| 3_-3 | Leith Walk at London Road, long tenement on the left, and the terrace on the right | 3_-3/v5.jpg | 4 | The left tenement is almost black with a brick-like texture, though it faces the sun; the right side is dark slate grey. The real tenements at the top of the Walk are buff and grey sandstone. |
| 4_-2 | Viewcraig Street and Holyrood Road, the long curved block at left and the one behind it | 4_-2/v5.jpg | 4 | Six-storey slabs of dark brown rubble with small sash windows, flat-topped, one unbroken curve about 100 m long. The real corner is 1960s harled and concrete council flats with modern offices and student halls. |
| 4_-5 | Leith Walk west side, corner tenement filling the centre of the frame | 4_-5/v2.jpg | 4 | The five-storey tenement is near-black brown with vertical streaks running down the whole front. Leith Walk tenements are cleaned grey and honey sandstone; this reads as a sooty 1960s street or a smeared texture. |
| murrayfield | Riversdale Crescent, nearest house on the right | murrayfield/v3.jpg | 3 | The house is orange-red facing brick. The inter-war houses of Riversdale are harled or rendered with stone or brick trim only (from knowledge). |
| 1_-1 | Dalry Road, large block on the left | 1_-1/v3.jpg | 3 | The block is red brick with a few small flush windows. Photographs of Dalry Road show stone tenements, blonde and red sandstone, with tall regular sash windows. |
| 2_-2 | George Street, both sides, all buildings to the vanishing point | 2_-2/v3.jpg | 3 | Every building is the same dull grey stone; the side in shade drops to near charcoal with no light bounced up from the pavement. The real street mixes pale cleaned ashlar, soot-dark fronts and polished granite. |
| 2_-2 | West End junction, corner block on the left edge | 2_-2/v5.jpg | 3 | The corner of Princes Street at the West End is a plain block in coarse oversize rubble with blank grey windows. The real corner is dressed stone with a clock-tower corner; rubble is wrong for a West End commercial front. |
| 3_-3 | York Place, terrace on the right above the tram | 3_-3/v1.jpg | 3 | The whole shaded terrace is near charcoal and flat, the same tone as every other building in view. York Place is buff to grey sandstone with soot streaks, lighter and more varied than this. |
| 3_-3 | Picardy Place, right edge: end wall of the buff Georgian block (also the rubble stack at the left end of the terrace in 3_-3/v2.jpg) | 3_-3/v3.jpg | 3 | The front is pale buff ashlar but the end wall beside it is a different, near-black block material with a hard line between them. One building looks like two. |
| castle | Johnston Terrace, buildings on the right and the long block on the left | castle/v3.jpg | 3 | The right-hand fronts are an orange-tan and the left block a heavy chocolate brown, both saturated. Old Town stone is grey to grey-buff and blackened, not orange or brown. |
| castle | The Mound at Market Street, clock-tower building on the right edge | castle/v5.jpg | 3 | The stone is a strong orange-brown. The buildings at the head of the Mound are pale grey-buff and dark grey. |
| 3_-2 | East Princes Street Gardens, Scott Monument at left | 3_-2/v6.jpg | 3 | The monument is a near-black cut-out in full sun with no carving or stone tone readable. The real one is sooty but its sandstone and tracery show. |
| 4_-5 | Leith Walk west side, low frontage in the left third | 4_-5/v1.jpg | 3 | The two-storey frontage on the pavement is almost black, in sun as well as in shade, with small grey windows. Nothing on Leith Walk is this dark. |
| easter-road | Albion Road, buildings left of centre and centre | easter-road/v3.jpg | 3 | The red buildings are drawn in brick with pale bands. Albion Road's tenements by the stadium are red sandstone, rock-faced (Commons photograph with the stadium's green truss). |
| 3_-1 | North Meadow Walk, skyline right of centre | 3_-1/v3.jpg | 2 | A flat-roofed red block with a plain window grid stands above the trees where the old Infirmary's turreted sandstone and Quartermile's glass blocks should be. Reads as an English red-brick block of flats. |
| 4_-2 | Holyrood Road, the front above the dental sign | 4_-2/v4.jpg | 2 | The front is a cold blue-grey like painted metal beside buff rubble. No Edinburgh stone is that blue. |
| 4_-5 | Springfield, left edge | 4_-5/v4.jpg | 2 | A flat-roofed block shows as a pure black slab with no detail in its shaded face. |
| easter-road | Lochend Road South, three-storey terrace on the left | easter-road/v5.jpg | 2 | One terrace under one continuous slate roof changes from rubble stone to red brick and back to stone in flat panels. It reads as texture swatches. |

### 2. paving: Pavements, roads and aprons one even or smeared tone; no slab joints or kerb

| district | place | picture | harm | defect |
|---|---|---|---|---|
| murrayfield | Riversdale Crescent, foreground left and centre | murrayfield/v3.jpg | 3 | Pavement and wall coping are one blank pale concrete with no slab joints, edges or dirt, and the road is one plain grey with no wear. |
| 1_-1 | Morrison Street at Morrison Link, left half of the frame | 1_-1/v5.jpg | 3 | The junction is one smooth mid-grey sheet: no wear, patches, lane arrows or stop line at the signals. |
| 0_0 | Gorgie Road, pavement, right half of the frame (also 1_-1/v3.jpg, 1_-1/v6.jpg, murrayfield/v1.jpg) | 0_0/v1.jpg | 3 | A wide spread of identical clean pale slabs: no tarmac patches, stains, gum or darker gutter line. A Gorgie pavement is patched and grubby. |
| 3_-3 | Picardy Place, road from the left edge to the centre | 3_-3/v3.jpg | 3 | The carriageway is a single clean grey from kerb to kerb with one taxi and one van on it: no patching, no stains, no cycle lane, no crossing in view. Picardy Place is never this empty or this clean. |
| 3_-2 | Princes Street, north pavement at left (also the pavement in v2 and the left pavement in v3) | 3_-2/v1.jpg | 3 | The pavement is one flat grey sheet with no slab joints and no visible kerb face, while the opposite pavement in the same frame is properly slabbed. |
| 5_-6 | Margaret Thomson Crescent, pavement in the lower centre | 5_-6/v3.jpg | 3 | The pavement is one blurred grey texture with curved dark cracks and no slab joints, the same stuff as a road. It looks out of focus beside the sharp kerb and bins. |
| easter-road | Albion Road, right half of the ground | easter-road/v3.jpg | 3 | A wide blank grey apron with no kerb, joints, markings or furniture runs from the road to the buildings. |
| easter-road | Easter Road, pavement in the lower left | easter-road/v2.jpg | 3 | The pavement is the same blurred joint-less grey texture as in 5_-6/v3.jpg. |
| castle | Johnston Terrace, right-hand pavement in the foreground | castle/v3.jpg | 2 | The pavement is a strip of plain pale concrete with no joints, then block paving with a pale droplet-shaped patch against the wall that belongs to nothing. |
| 3_-1 | George Square, pavement lower left | 3_-1/v1.jpg | 2 | The pavement is plain dark asphalt with pale blotches, no flags and no visible kerb face against the setts. |
| 4_-2 | Queen's Drive, both road edges (also v2) | 4_-2/v1.jpg | 2 | Asphalt meets grass on a ruler-straight line with no kerb or footway, and people walk on the grass. The real drive has kerbs and a footway on one side. |
| easter-road | Lochend Butterfly Way, pavement in the lower left | easter-road/v4.jpg | 2 | Blurred joint-less pavement again, lighter than the road but with no slabs. |

### 3. green: Grass, parks, banks and yards: one even lawn, bare, faceted, toy-bright or wrong use

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 5_-6 | North and east of Salamander Street and Bath Road, right half of the frame | 5_-6/top.jpg | 4 | The dock estate is drawn as green meadow with large sheds standing in grass and roads with a blurred grey fringe. The real ground is concrete and tarmac yards, walls, fences, stacks and lorries. No dock water appears in the frame; the tile data holds only a sliver of water there (x 200 to 262, z -551 to -500), beyond the frame's north edge. |
| murrayfield | Baird Drive, the parkland across the middle and the road at right | murrayfield/v6.jpg | 3 | The ground is one even lawn with plain beige paths and nothing on it (no pitch lines, posts, benches or worn patches). The road and kerb at right are plain grey bands. |
| 0_0 | Slateford Road, the ground behind the wall, right two thirds | 0_0/v6.jpg | 3 | By its position on 0_0/top.jpg this is North Merchiston Cemetery, drawn as a park lawn with trees and not one headstone. |
| 2_-2 | West Princes Street Gardens, path across the foreground and the lawns | 2_-2/v6.jpg | 3 | The path is one flat pale concrete colour with angular, faceted edges and no edging; the grass is one even texture to the trees. No benches line the path, no worn or damp patches. |
| 3_-3 | Greenside Row, grass bank of Calton Hill, right half of the frame | 3_-3/v6.jpg | 3 | The grass texture on the steep bank is pulled into long diagonal streaks. The view is also murky: road and bank merge into one dark mass. |
| castle | West Princes Street Gardens, path from the centre to the bottom right and the lawns | castle/v6.jpg | 3 | The path is a flat pale concrete with angular corners at the junction; the lawn is one even green. No benches, no path edging, no wear. |
| 3_-2 | East Princes Street Gardens, lawn and paths across the frame | 3_-2/v6.jpg | 3 | Bare mown grass cut by tarmac paths about eight metres wide with straight-edged polygon corners. No flower beds, benches, hedges or railings at the path edge. |
| 1_-1 | Morrison Link, far left | 1_-1/v5.jpg | 2 | The empty site is a mown lawn with low white sheds. Waste ground in town is rough: gravel, weeds, hoardings. |
| 0_0 | West Approach Road, grass on the right | 0_0/v3.jpg | 2 | The grass is one bright even green like a golf green, and the trunks go into it with no bare earth, roots or darkening. |
| castle | Castle Rock, the band round the south and west flanks above Johnston Terrace | castle/top.jpg | 2 | The slope is a bright lime green, far more saturated than any other grass in the district. The real flank is dull rough grass and scrub broken by dark crag. |
| easter-road | Albion Road, grass patch lower right | easter-road/v3.jpg | 2 | The grass fades into the tarmac with a soft feathered edge and no kerb or edging. |

### 4. coursing: Stone blotchy, blurred or over-scaled; no courses readable

| district | place | picture | harm | defect |
|---|---|---|---|---|
| murrayfield | Roseburn Street, wall of the long block on the left | murrayfield/v2.jpg | 3 | The stone is large soft stains with no visible courses or joints; it looks like dirty plaster. |
| 1_-1 | West Approach Road, six-storey block on the left | 1_-1/v1.jpg | 3 | The wall is grey-green mottle with no courses, the windows are flush with coloured blinds, and the block meets the lawn in a razor line with no base or darkening. |
| 2_-2 | Castle Rock, right edge of the frame | 2_-2/v6.jpg | 3 | The crag face is soft and low in detail beside the sharp trees in front of it, and the castle wall on top is a plain block. The rock should be the hardest, darkest thing in the view. |
| 3_-1 | George Square, fronts on the left | 3_-1/v1.jpg | 3 | The stone is a clean cream-yellow from foot to cornice with no joints, staining or weathering readable, and the glass is flat. Toy colour. |
| 3_-2 | High Street, the wall behind the crowd | 3_-2/v4.jpg | 3 | The stone is a clean pale buff, even from pavement to top: no soot, no damp at the foot, no streaks under the sills. Old Town stone is dark and stained. |
| 5_-6 | Salamander Street, shop wall in the right third | 5_-6/v1.jpg | 3 | The rubble wall has stones 30 to 50 cm across in high-contrast brown. It reads as a fantasy-game wall, not Leith squared rubble. |
| murrayfield | Roseburn Street, tenement on the left | murrayfield/v5.jpg | 2 | The stone is one clean cream, like a new build: no dark weathering under sills and cornices, no soot or damp at the base. |
| 0_0 | Gorgie Road, tenement fronts on both sides | 0_0/v1.jpg | 2 | The stone is one even tone per block. Photographs show dark weathered rubble with paler dressed stone round every window and at the corners. |
| 3_-2 | Tron Kirk, side wall and tower | 3_-2/v5.jpg | 2 | The stone is a large soft blotch pattern, blurred, with no coursing readable at this distance. |
| 4_-5 | Springfield, boundary wall in the foreground | 4_-5/v4.jpg | 2 | The rubble wall has over-large stones in blue and yellow with blotchy white pointing. It reads as a painted texture. |

### 5. landmarks: A landmark wrong, generic or missing

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 1_-1 | Haymarket, West Maitland Street: behind and left of the memorial clock | 1_-1/v4.jpg | 4 | A single-storey pink rendered cottage with a slate roof stands at the junction. Photographs show the clock in front of a curved four-storey stone tenement with a pub at its foot, with tenements and the stone station around it. |
| 0_0 | McLeod Street, right third: the main stand of the ground | 0_0/v4.jpg | 4 | The stand is pale lilac-white panels with a black band on top, like a retail shed. The real front is mostly maroon over a brick base (from knowledge; the photo search for it returned nothing). Only the turnstile doors are maroon. |
| 3_-2 | Tron Kirk at the High Street and South Bridge corner, left half of frame | 3_-2/v5.jpg | 4 | The Tron Kirk has no spire: the tower ends in a flat top with a thin pole and the kirk is a plain gabled hall. The tall stone spire is the mark of this corner (checked against photographs). |
| 3_-3 | Picardy Place, dark gabled building left of centre with a van in front | 3_-3/v3.jpg | 3 | The cathedral front is one near-black gable with a few arched windows, like a shed. The real front is pale stone with three gables and pinnacles and is the landmark of this corner. |
| 4_-2 | Canongate, the Parliament wall filling the left third | 4_-2/v3.jpg | 3 | The Parliament's Canongate front is a bare concrete shell that bulges over the pavement in visible polygon steps with stretched banding. The real wall is flat, with inset stones, carved lines and oak and steel window panels. |
| 4_-2 | Our Dynamic Earth, the oval roof at centre | 4_-2/top.jpg | 3 | From above Our Dynamic Earth is a plain dark oval. Its white tented roof with masts is the landmark of this end of Holyrood Road. Seen in the top view only; no ground view shows it. |
| 4_-5 | Foot of the Walk, north side, centre right | 4_-5/v5.jpg | 3 | A strip of lawn with one tree and bollards where the paved plaza with the Queen Victoria statue on its plinth stands. An Edinburgh person looks for the statue first. |

### 6. empty-streets: Main streets and junctions nearly empty of vehicles, parked cars and people

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 1_-1 | Haymarket junction, right half of the frame | 1_-1/v4.jpg | 4 | One bus on a bare plain: no cars, taxis, islands, railings or queue at the lights. Haymarket is among the busiest junctions in the city. |
| 3_-2 | Princes Street, the whole carriageway | 3_-2/v2.jpg | 4 | No vehicle at all on Princes Street; v1 shows two buses far off and nothing else. It is the busiest bus and taxi street in the city. |
| 1_-1 | Dalry Road, both kerbs | 1_-1/v3.jpg | 3 | No parked cars, vans or loading at either kerb and one car moving. Photographs show the kerbs lined with vehicles, bollards and signs. |
| 0_0 | Gorgie Road, the carriageway | 0_0/v1.jpg | 3 | One bus far off and no cars on the main road. Gorgie Road in daytime is a steady line of buses, vans and cars. |
| 3_-3 | Leith Walk at London Road, the whole carriageway | 3_-3/v5.jpg | 3 | One of the busiest junctions in the city holds two cars and a distant bus on a wide sheet of even asphalt. |
| 3_-1 | George Square, whole frame | 3_-1/v2.jpg | 3 | One person in the university's main square in daylight. The real square is full of students on foot and on bikes. |
| easter-road | Easter Road looking south, both kerbs | easter-road/v1.jpg | 3 | No parked car on either side for the length of the street, one shopfront in view and about seven people. Easter Road is parked nose to tail both sides with bus shelters, bins and near-continuous shops. |

### 7. windows: Windows flat: no reveal, no reflection, same interior; warped interiors

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 1_-1 | West Approach Road, ground-floor windows of the long block (also 1_-1/v6.jpg, right edge) | 1_-1/v2.jpg | 3 | The rooms behind the glass are swirling, warped patterns, the same in each bay. |
| 2_-2 | Princes Street north side, upper floors of the concrete block, centre and left | 2_-2/v2.jpg | 3 | Every window shows the same pale office picture, flat in the wall, with no reflection of sky or of the street opposite. The glass reads as stickers. |
| castle | Princes Street north side, upper floors of the concrete block, top right | castle/v2.jpg | 3 | Windows are flat pale panels with the same interior picture in each and no reflection of the sky or the castle side of the street. |
| 3_-1 | George Square, the large block filling the centre | 3_-1/v2.jpg | 3 | One concrete grid repeated eight storeys by about twenty bays, glass flush with the face, no depth at any window and no variation. It reads as a texture on a box. |
| 3_-2 | Cowgate, the rubble wall on the right | 3_-2/v3.jpg | 3 | Plate-glass windows three metres tall with flat grey curtain panes sit flush in the stone above a bare concrete plinth. Scale and flatness make them read as stickers. |
| 4_-5 | Leith Walk, upper floors of the corner tenement | 4_-5/v2.jpg | 3 | Upper windows are pale flat rectangles flush with the wall: no reveal, no sill shadow, no reflection, every one the same. |

### 8. water: Rivers and lochs are a blue mirror at lawn level with a white strip beside them

| district | place | picture | harm | defect |
|---|---|---|---|---|
| murrayfield | Riversdale Crescent, left third of the frame, behind the railings | murrayfield/v3.jpg | 5 | The Water of Leith is a flat pale sky-blue ribbon lying on a flat beige plane, like a painted pool. The real river here is narrow, shallow and brown-green, set down between flood walls and tree-lined banks (from knowledge; the photo search for it returned nothing). |
| murrayfield | Baird Drive, river edge: centre of frame and again at far left | murrayfield/v6.jpg | 5 | A flat pure-white band lies between the grass and the water, like snow or an unpainted surface, with a razor-straight polygon corner. |
| murrayfield | Baird Drive, lower left half | murrayfield/v6.jpg | 4 | The river is a wide navy mirror at lawn level with straight polygon edges: no bank, stones, reeds or trees. It reads as an ornamental pond, not the Water of Leith. |
| easter-road | Lochend Loch, left two thirds | easter-road/v6.jpg | 4 | The loch is bright ultramarine with large painted cloud shapes, and mown grass runs to a straight-edged polygon bank. The real loch is murky green-brown, choked with willow and reeds, and fenced with railings all round (Commons photographs). |

### 9. new-build-skin: Recent flats and sheds drawn as Victorian stone tenements or cottages

| district | place | picture | harm | defect |
|---|---|---|---|---|
| easter-road | Lochend Butterfly Way, block filling the left two thirds | easter-road/v4.jpg | 4 | A six-storey, hundred-metre slab of streaked Victorian sandstone with one window repeated in a grid and two doors. Lochend Butterfly Way is post-2000 housing beside the stadium: brick and coloured render, four storeys, balconies. It reads as a mill or a prison. |
| 4_-5 | Jane Street, buildings left and centre | 4_-5/v3.jpg | 3 | The yard buildings are stone cottages under large hipped slate roofs with tiny windows. Jane Street is brick and profiled-metal units with roller doors, signs, fences and vans; here it is bare tarmac with two parked cars. |
| 4_-5 | Jane Street, left foreground | 4_-5/v3.jpg | 3 | The nearest building has its slate eaves and black fascia at the eye line, about 1.7 m above the pavement. It looks sunk into the ground or built at half size. |
| 5_-6 | Salamander Place, whole frontage | 5_-6/v4.jpg | 3 | Five-storey Victorian bay-window tenements in grey rock-faced stone that reads as granite. This is the recent housing off Salamander Place (the three formal courtyard gardens are in top.jpg): flat-roofed brick flats with balconies. |
| 5_-6 | Margaret Thomson Crescent, right half | 5_-6/v3.jpg | 3 | Bay-window sandstone tenements on a street of the same recent development. The real fronts are modern brick flats. |
| 4_-5 | Side street off Leith Walk, right of centre | 4_-5/v2.jpg | 2 | A low building whose slate roof is twice the height of its walls, eaves barely above the parked cars. |

### 10. markings: Road markings missing, wrong colour or stray

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-2 | Princes Street, road surface in the foreground | 3_-2/v2.jpg | 3 | Yellow dashed lines cross the carriageway on a diagonal like an American centre line. British centre and lane lines are white; yellow belongs only at the kerb and the bus-stop cage. |
| 4_-5 | Foot of the Walk junction, whole lower half | 4_-5/v5.jpg | 3 | The busiest junction in Leith is an empty sheet of tarmac: in this frame no signal heads, stop lines, crossing studs, guard rail or tram stop, and one moving car. |
| murrayfield | Roseburn Street at Roseburn Avenue, side road mouth on the right | murrayfield/v5.jpg | 2 | Yellow lines sweep round the corner but there are no give-way dashes across the side road. |
| 0_0 | McLeod Street, the junction in the foreground | 0_0/v4.jpg | 2 | A broad sheet of tarmac with no give-way dashes or centre line where the roads meet. |
| 2_-2 | West End junction, kerb of the pavement island, right of centre | 2_-2/v5.jpg | 2 | Two short red curved lines lie on the road at the kerb and stop after a metre, joined to nothing. |
| 3_-3 | Leith Walk at London Road, kerb curve in the foreground | 3_-3/v5.jpg | 2 | A double red line runs round the kerb. That reads as a London red route; the real thing here is a red-surfaced cycle track. |
| 3_-1 | George Square, at the kerb lower left | 3_-1/v2.jpg | 2 | Two columns of white squares lie along the kerb beside the double yellow lines; they match no British marking in that position. |
| 3_-2 | Princes Street, road surface lower centre | 3_-2/v1.jpg | 2 | A white line with right-angle kinks runs up the kerb side and there are no lane lines or bus lane on a wide main street. |

### 11. repeat-fronts: One front or one window repeated along a long block

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 1_-1 | West Approach Road, the building across the road, whole width | 1_-1/v2.jpg | 4 | One office front repeats without a break to the vanishing point, about 200 m, the same window in every bay and every floor. Nothing in Dalry is that long or that uniform. |
| 2_-2 | George Street looking east, whole right-hand (south) side from mid-frame to the right edge | 2_-2/v3.jpg | 4 | One unbroken dark wall about 200 m long with the same tall window repeated on every floor. The real street is banks with columns and porticoes, a church front, palazzo fronts of different heights and stone, and a statue at each crossing; none of that is in view. |
| castle | The Mound at Market Street, tall tenement in the centre | castle/v5.jpg | 3 | The wall is blotched with dark patches like camouflage and carries one small window repeated in a rigid grid for nine floors. The backs of the Old Town lands are irregular: different windows, pipes, stair towers. |
| 3_-2 | Princes Street, north side, left third of frame | 3_-2/v1.jpg | 3 | Three near-identical plain grey blocks with small sash windows and flat cut tops, one chimney stack between them. The real north side is a jumble of ornate Victorian stores, 1930s fronts and 1960s panel blocks. |
| 4_-2 | the same long block, whole front | 4_-2/v5.jpg | 3 | One window pattern repeats without a break over the whole front: no doors, stairs, balconies or downpipes. |

### 12. flat-roof: Tenement-sized blocks end in a flat cut top: no slate pitch, no chimney stacks; too many storeys

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-1 | Buccleuch Place, tops and feet of the same fronts | 3_-1/v4.jpg | 4 | Fronts are six to seven storeys with a flat cut top: no slate roof, no chimney stacks, no fanlit doors with steps, no basement areas or railings. The real terrace is four storeys and attic. |
| murrayfield | Roseburn Street, long block on the left | murrayfield/v2.jpg | 3 | A tenement-sized four-storey block has a flat roof, no chimney stacks, no bays and one small window repeated in a grid, so it reads as a mill. Photographs of Roseburn Street show sandstone tenements with slate pitches, chimney rows and gables. |
| 0_0 | Gorgie Road, tenement block on the left | 0_0/v1.jpg | 3 | The skyline of the block is a ruled flat line with no slate pitch or chimney stacks. Photographs of Gorgie Road show rows of stacks and pots and gabled wallheads against the sky. |
| 3_-2 | Princes Street beyond the gardens, grey block at centre | 3_-2/v6.jpg | 3 | The grey tenement block ends in a flat cut top with no roof or chimneys. |
| 3_-1 | whole district from above; dome left of centre | 3_-1/top.jpg | 2 | Every roof is the same near-black and McEwan Hall's dome is plain white. Slate should be mid grey with lead and glass showing, the dome grey-green. |
| 3_-2 | whole district from above; Waverley station right of centre | 3_-2/top.jpg | 2 | Every roof is the same near-black, and Waverley's glass roof is as dark as the tenements. |

### 13. road-surface: Setts where the real road is asphalt; ragged or hard seams between surfaces

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-1 | George Square, road surface lower right | 3_-1/v2.jpg | 3 | A black asphalt patch lies over the setts with a torn, ragged edge, like spilled tar. |
| 4_-5 | Leith Walk carriageway and side-street mouth, lower half | 4_-5/v2.jpg | 3 | The carriageway is a patchwork of sett pattern and tarmac cut along straight arbitrary edges. It reads as decals, not as a laid road. |
| 1_-1 | Haymarket junction, carriageway on the right | 1_-1/v4.jpg | 2 | The tram rails run in broad bands of brown setts across the whole road. It reads as a paved square; the track here is set in dark road surface (from knowledge). |
| 2_-2 | Princes Street carriageway, foreground and right, around the tram rails (also 2_-2/v5.jpg and 3_-3/v2.jpg York Place) | 2_-2/v2.jpg | 2 | The tram lanes are laid in setts. The real tram track on Princes Street, Shandwick Place and York Place is black asphalt with the rails in concrete strips. |
| 3_-2 | junction of High Street and the Bridges, centre left | 3_-2/v5.jpg | 2 | Setts stop against asphalt on a straight hard diagonal with no channel, kerb or drain line between them. |
| 4_-5 | Leith Walk tram tracks, lower right | 4_-5/v1.jpg | 2 | The tram track bed is drawn in setts. On Leith Walk the rails sit in pale concrete strips and black asphalt (Commons photographs of the finished line show this). |

### 14. blank-walls: Big walls, sheds and boxes one blank tone

| district | place | picture | harm | defect |
|---|---|---|---|---|
| murrayfield | Roseburn Street, right third of the frame | murrayfield/v1.jpg | 4 | The retaining wall under the railway and tram line is one smooth grey plane about 8 m high: no joints, panels, coping, stains or drain holes. It fills a quarter of the picture and reads as an unfinished model. |
| murrayfield | West Approach Road, left two thirds | murrayfield/v4.jpg | 3 | The shed is a single blotchy beige surface some 60 m long with a row of slit windows at the top and one door; the next unit is orange-red brick. A box, not a building. |
| 0_0 | West Approach Road, sheds on the left | 0_0/v3.jpg | 3 | The beige shed is blank flat walls with one door and the next is bright orange-red brick. Both are boxes with no joints, gutters, signs or stains. |
| 3_-2 | Cowgate, skyline at centre top | 3_-2/v3.jpg | 2 | A blank windowless slab with a narrower stub on top stands above the roofs like a factory chimney. |
| easter-road | Albion Road, beige block against the brick gable | easter-road/v3.jpg | 2 | A plain beige flat-roofed box with a few small windows is stuck on the gable: no base course, eaves, pipes or door. |

### 15. people: People in files, ranks, clumps or clones; one walks into the camera

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-2 | High Street, the row of people across the middle | 3_-2/v4.jpg | 4 | A dozen onlookers stand in one straight, evenly spaced rank in the same upright pose, like an identity parade, and the nearest figure's hands are oversized against the lens. |
| 4_-2 | Canongate, left pavement in the foreground | 4_-2/v3.jpg | 3 | Four walkers are bunched into one overlapping clump, one body passing through another. |
| 1_-1 | Morrison Street, along the wall on the right | 1_-1/v5.jpg | 2 | Five walkers go in single file at even spacing, like a procession. |
| 1_-1 | West Coates, foreground | 1_-1/v6.jpg | 2 | A passer-by walks straight into the viewer and her face fills the frame with a fixed stare. |
| 3_-1 | George Square, right edge beside the blue car | 3_-1/v1.jpg | 2 | Three walkers abreast wear the same blue top: visible clones. |

### 16. street-form: A road drawn as the wrong kind of street

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-1 | North Meadow Walk, centre and right of frame | 3_-1/v3.jpg | 4 | The walk is drawn as a full-width asphalt carriageway with kerbs and a slabbed pavement beside it. It is a kerbless tarmac foot and cycle path about four metres wide with a white centre line, trees close on both sides. |
| 1_-1 | West Approach Road, left half: pavement, lawn, hedge | 1_-1/v1.jpg | 3 | The road is drawn as a boulevard with a wide slabbed pavement, mown lawn and street lamps. The real one is an old railway line: walls, embankments and fences, no frontages and little footway. |
| 0_0 | West Approach Road, right half | 0_0/v3.jpg | 3 | The road has a wide slabbed pavement beside open mown lawn with specimen trees, like a business park. The real one is an old railway line with walls, banks and fences. |
| 3_-2 | Cowgate, right-hand pavement | 3_-2/v3.jpg | 2 | The pavement is about four metres wide and clean. The real Cowgate pavements are barely a person wide and grimy. |

### 17. tram: The tram is a white box with an opaque black window band

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 2_-2 | Princes Street, tram filling the left third of the frame | 2_-2/v1.jpg | 4 | The tram is a white box with a maroon stripe and an opaque black band for windows: no glass, no reflection, no interior, no bogies or skirts, no rails seen under it. It reads as a model at arm's length. |
| 3_-3 | York Place, tram along the right half of the frame | 3_-3/v1.jpg | 4 | Same tram: a long white box with an opaque black window band, no reflections, nothing seen under the body, and no rails visible in the asphalt it stands on. |
| castle | Princes Street, tram flank along the left edge of the frame | castle/v1.jpg | 3 | Close to, the tram side is a blank white sheet with a maroon skirt: no panel joints, no dirt, no glass. |

### 18. lit-windows: Windows and poster panels glow in daylight

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 2_-2 | Princes Street south pavement, bus shelter in the centre of the frame | 2_-2/v1.jpg | 3 | The poster panel shines full-bright yellow in sunlight with no shading or glass over it, and the shelter is one slab and a roof: no glazed sides, no seat, no timetable. It looks pasted on. |
| 3_-3 | Leith Walk at London Road, windows of the left tenement | 3_-3/v5.jpg | 3 | Scattered windows glow warm yellow at midday on the black wall. Lit windows in full daylight read as a night texture left on. |
| castle | The Mound at Market Street, lower rows of windows of the tall tenement | castle/v5.jpg | 3 | Windows in the bottom four floors glow orange in daylight. |
| 0_0 | Gorgie Road, windows of the block on the left | 0_0/v1.jpg | 2 | Every window glows the same cream-yellow in full daylight, in a regular grid. |

### 19. light-sky: Light flat and milky, haze too near, sky too saturated in some views

| district | place | picture | harm | defect |
|---|---|---|---|---|
| castle | West Princes Street Gardens looking to Princes Street, skyline behind the trees | castle/v6.jpg | 3 | Buildings about 200 m away are faded almost to sky colour, as if miles off, and only two blocks show with open sky between. Princes Street should stand as a continuous dark wall of fronts along that skyline. |
| murrayfield | Riversdale Crescent, whole frame | murrayfield/v3.jpg | 2 | The picture is milky and low in contrast; shadows are weak and nothing looks grounded. |
| 1_-1 | Haymarket, sky (also 1_-1/v5.jpg) | 1_-1/v4.jpg | 2 | The sky is near white with thin streaks and the light is flat, unlike the blue sky and firm shadows of the other views in the same district. |
| 3_-3 | Picardy Place, pale island with the bench on the left, and the whole frame | 3_-3/v3.jpg | 2 | The island burns out to white and the whole view is hazy and low in contrast compared with the other pictures of the same district. |
| 4_-5 | Sky, top quarter | 4_-5/v5.jpg | 2 | The upper sky is a deep saturated cobalt. It reads as Mediterranean, not the paler east-coast sky. |

### 20. grounding: No soft shadow or grime where walls and people meet the ground

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-2 | Cowgate, whole street and the people on both pavements | 3_-2/v3.jpg | 3 | The Cowgate is evenly lit like open ground: no deep shade from the tall fronts, no darkening at the foot of the walls, and the walkers cast no shadow so they float on the slabs. The real street is a dark canyon. |
| 4_-5 | Foot of the Walk, both tenement blocks | 4_-5/v5.jpg | 3 | Fronts are lit flat and evenly and meet the pavement in a clean hard line: no darkening at the wall foot, no dirt band, no shade under cornices or shop fascias. |
| easter-road | Lochend Butterfly Way, foot of the block | easter-road/v4.jpg | 3 | The block meets the pavement in a hard line with no darkening, and the stain streaks run evenly from parapet to ground on every bay. |
| castle | Grassmarket, foot of the corner building and shop row, centre | castle/v4.jpg | 2 | Walls meet the setts on a clean hard line: no grime, damp or soft shadow at the foot of the buildings, so they sit on the ground like a model on a board. |

### 21. plants: Trees one model, no tree pit; creeper and hedge artefacts

| district | place | picture | harm | defect |
|---|---|---|---|---|
| castle | West Princes Street Gardens, all the trees across the middle of the frame | castle/v6.jpg | 3 | Every tree is the same round-crowned model at nearly the same size. The gardens have big old limes and elms, cherries, conifers and gaps. |
| 3_-3 | Greenside Row, tree trunks on the bank, left and centre | 3_-3/v6.jpg | 2 | The trunks are the same fat pale peg repeated, flaring where they meet the slope, with no roots or bare earth round them. |
| 5_-6 | Links Place, hedge in the foreground | 5_-6/v6.jpg | 2 | A black band runs through the middle of the hedge where the buried railing shows as a dark slot. |
| 5_-6 | John's Place corner, tree on the left pavement | 5_-6/v5.jpg | 2 | The street tree's trunk goes straight into paving slabs with no tree pit, grille or soil. |
| 0_0 | McLeod Street, corner of the tenement, centre | 0_0/v4.jpg | 1 | The creeper is a flat green strip a metre wide running dead straight up three storeys. |

### 22. shopfronts: Shopfronts flat or not matching their sign; blank ground floors

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-2 | High Street, the front filling the frame | 3_-2/v4.jpg | 4 | The ground floor on the Royal Mile is blank wall with house windows and one green door. Every real ground floor here is a shopfront, a pub or a close mouth. |
| 1_-1 | Dalry Road, shopfront in the right foreground | 1_-1/v3.jpg | 3 | The front is flat saturated orange-red beside flat blue-grey: no mouldings, grain or grime, and a blank beige behind the glass. It reads as plastic, and it is nearer orange than maroon. |
| murrayfield | Roseburn Street, the two garages on the right | murrayfield/v2.jpg | 2 | Signs say garage, MOT and tyres, but the fronts are cafe windows with tables inside: no roller door, ramp or forecourt clutter. |

### 23. stray: Objects standing where they cannot be

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 4_-2 | Queen's Drive, foreground centre | 4_-2/v1.jpg | 3 | A litter bin stands on the edge of the carriageway on top of the double yellow lines. |
| castle | Grassmarket, car park right of centre, in front of the blue car | castle/v4.jpg | 2 | A short length of black railing on a kerb stands by itself across the parking bay, joined to no wall or gate. |
| 3_-2 | East Princes Street Gardens, path junction left of centre | 3_-2/v6.jpg | 2 | A lone round shrub sits on the tarmac where the paths meet, among the walkers. |

### 24. furniture: Street furniture plain or blank

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 1_-1 | West Approach Road, centre of the frame, on a pole at the kerb | 1_-1/v1.jpg | 3 | A blank white rectangle on a post: a sign with nothing on it, in the middle of the view. |
| 0_0 | Gorgie Road at Westfield Road, signal post in the centre of the frame | 0_0/v5.jpg | 2 | The post is a smooth untextured grey tube and the back of the signal head is a blank flat slab: no button box, bands, stickers or base. |
| 4_-5 | Leith Walk kerb, centre of frame | 4_-5/v1.jpg | 2 | The overhead-line pole is a plain pale cylinder with no base flange, collar, bracket or shading. Real poles carry signals, lamps and span-wire fittings. |

### 25. names: A real name, a near-real name, a name used twice

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 2_-2 | Princes Street north side, first shop sign from the left | 2_-2/v2.jpg | 2 | The sign reads 'Vodafoney', one letter from a real phone company's name. Shop names are meant to be invented. |
| murrayfield | Roseburn Street, blue sign at far left | murrayfield/v1.jpg | 1 | The sign reads MURRAYFIELD EAST TURNSTILES. That is the real venue's name on a sign; the rules say venue names are invented. For the lead to decide. |
| 4_-5 | Foot of the Walk, shop on the right | 4_-5/v5.jpg | 1 | The shop name 'Royal Food Store' appears here and again on Salamander Street in 5_-6/v1.jpg, a few hundred metres away. |

### 26. reflection: Car paint reflects another place

| district | place | picture | harm | defect |
|---|---|---|---|---|
| 3_-3 | Drummond Place, car roof in the bottom right corner | 3_-3/v4.jpg | 2 | The car's paint reflects red-brick houses that are not in this street or anywhere in the New Town. |

