# Gorgie Boys
A Hearts supporter in Gorgie, Edinburgh, in first or third person, on foot or on a bike. Run `play.ps1`, or open http://localhost:8787/gorgie/index.html with the server running.

Goal: hold eight streets with a maroon heart each. Hibs and Celtic fans fight you and paint over your hearts. Paint and trouble bring the police.

Jobs: five locals (yellow markers) have match-day work: a scarf run, a thief to catch, a wall to defend, a giant heart, and derby day once the other four are done. Cash buys kit in the pause menu (Esc). Hearts, cash, kit and settings are saved in the browser.

Keys: WASD move, Shift run, V first/third person, B bike on/off, left mouse spray, wheel changes the spray cap, F quick heart, G take a job, R shake the can, Q can or fists, right mouse block (just before a punch lands to counter), E shove. On the bike, left mouse rings the bell.

Test mode: add `?test`, then in the console `await import('./testkit.js')`.
Rebuild the map: `tools/build_map.py` (needs shapely, mapbox_earcut, numpy, Pillow). Rebuild the skyline: `tools/build_city.py`.

## Credits
- Streets and buildings: (c) OpenStreetMap contributors, ODbL
- Ground heights: Copernicus DEM through Open-Meteo
- Stone, slate, road, shutter and knit photos, bark, plaster and plank photos, room interiors, sky, street props: Poly Haven, CC0
- Leaves, road damage and old wall tags: ambientCG (LeafSet006, LeafSet015, AsphaltDamageSet001, GraffitiSet001), CC0
- Hills: Terrain Tiles (Mapzen/Tilezen) on AWS Open Data. Contains elevation data from several public sources: https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- Distant land colour: Sentinel-2 cloudless 2016, https://s2maps.eu by EOX IT Services GmbH, CC BY 4.0. Contains modified Copernicus Sentinel data 2016. Changed: brightened and resampled
- Sounds, all CC0 from Freesound: crowd (stomachache), can shake (Beenjamone), spray (C-V), punches (Kinoton), body fall (insanity54), block (mmasonghi), footsteps (Yoyodaman234), freewheel (stib), riding (unfa), bicycle bell (Kinoton), street (rucisko)
- Fonts: Barlow and Barlow Condensed by Jeremy Tribby, SIL Open Font License 1.1
- Cars: "Generic passenger car pack" by Comrade1280 (Sketchfab), CC BY 4.0. Changed: resprayed, parts merged
- Bus: from "Generic civil service vehicles pack" by Comrade1280 (Sketchfab), CC BY 4.0. Changed: maroon stripe, mirrored for driving on the left
- Bike: "Bicycle ^^" by andyvargas (Sketchfab), CC BY 4.0. Changed: resprayed maroon, split into moving parts
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
- People: Microsoft Rocketbox avatars, MIT
- Engine: three.js r170, MIT

Shop names are invented and no club crests are used. Not connected with any football club.

## The map
Press M, or use the Map button on the menu. It is the live town seen from above (`js/map.js`). Click a place to go there. Map data © OpenStreetMap contributors.

## Shops
Shopfronts are takes on the real ones in Gorgie: positions come from OpenStreetMap (`tools/build_shops.py`), names are altered, and colours follow the real fronts where a photo was found (`js/shops.js`). Geograph photos on Wikimedia Commons were used only to look at; none are in the game.
The `rock_2` stone photo is from Poly Haven, CC0.
