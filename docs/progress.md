Original prompt: start working locally, lets fucking go

Building a local Turkish breakfast simulator inspired by the Stulle research. The first cut uses an overhead table, original food artwork, a two-stage tea pour, movable dishes and shareable table photos.

Implemented the canvas table, two-pot tea, bread tearing and dipping, pantry, keyboard controls, local drafts, undo, PNG export and editable URL fragments. Generated and packed nine food cutouts and two pot cutouts into local WebP files.

Current setup and verification commands are in the [repository README](../README.md).

Verified in Chromium at desktop and phone dimensions with touch emulation. The playthrough covered pantry filters, drag and tap placement, bread tearing and dipping, dilution and glass capacity, persistence, reset and undo, keyboard controls, PNG download and URL-based remixing in a fresh browser context. Adjusted glass highlights and tea colour after inspecting the captures.

The built-in image generator supplied two transparent sprite sheets. The local runtime art is in assets/. The food prompt specified nine isolated top-down breakfast cutouts in a 3×3 grid under the same upper-left light: simit, menemen in a copper sahan, beyaz peynir, zeytin, tomato and cucumber, bal kaymak, an empty tulip glass on a red-patterned saucer, vişne reçeli, and sucuklu yumurta. The pot prompt specified the two separated components of a polished steel Turkish çaydanlık with burgundy handles, photographed in side profile with their spouts pointing left.

If work continues toward a public release, the first remaining checks are physical-device Safari and hosting the static files at a reachable address for sharing. The current link encodes an editable snapshot and requires no server-side storage.

Reworked the local UI into a full-viewport tabletop with one horizontally scrolling ingredient shelf. The camera and options button sit over the table. Dish actions appear at the selected food. The shelf supports touch swipes, trackpad and wheel input, keyboard navigation, tap-to-add, and pulling an item up to place it. The opening spread now starts with simit, menemen, bal kaymak, and çay. Existing table links and local drafts still use the same format.

The built-in image generator produced a walnut tabletop with a folded Turkish linen corner and a separate antique tinned-copper sini photographed from above. The runtime reads assets/walnut.webp and assets/sini.webp. The photographed scene is cached at display resolution, and the PNG export uses the same renderer as the game.

Checked the full desktop view, portrait and landscape phone-sized views, native touch gestures in Chromium emulation, keyboard and wheel controls, tea, torn bread and dipping, download, remix, and the options menu. Physical-device Safari remains unverified.

The current entry point is a simit-making game. In a hands-on browser session, the reference allowed knife strokes on bread, dragging overlapping slices, turning a slice from its edge and composing a photo from four angles. The local game uses a single split simit, three spreads and a horizontal rail of loose food. Its original generated textures include the split crumb, end-grain worktop, loose garnishes and butter knife. The sesame crust uses a strip unwrapped from the existing whole-simit photograph.

The local Three.js renderer traces the edible footprints, tests each drop against the bread and lower toppings, rounds olives, bends thin garnishes over changes in height, and renders a square photo from any of four views. Drafts and the numbered photo album stay in the browser. Earlier #sofra= links open table.html. New #simit= links reproduce ingredients and strokes.

Verified by hand in the in-app browser and in desktop Chromium and 390 × 844 touch emulation. Checked actual knife strokes, stacking, rotation, a drop through the ring, removal and undo, horizontal touch scrolling and upward placement, pouring tea, reload, photo angles, a 960 × 960 PNG download, IndexedDB photo storage and a recipe link opened in a fresh browser context. The game client also captured the spread and its canvas rendering. Physical-device testing remains open.

The bread chooser now offers simit, poğaça, açma and taş ekmek with a removable lid. Black and green olives come whole or in pitted rings. Kaşar, both onion rings, and revised fried and boiled eggs are individual toppings. Pul biber, karabiber, kekik and nane scatter differently. Ketçap and mayonez can be piped across a stack. Marks use the surface coordinates of the bread or topping they land on and follow it through dragging, rotation and recipe restoration.

The camera orbits freely in preparation and photo modes. Drag bare wood or use the right mouse button while building. Drag anywhere in Foto or use the arrow keys. The shutter exports the viewfinder crop and keeps the actual camera pose with the local photo. Opening a shared recipe restores the food in editing mode.

The built-in image generator supplied four transparent atlases, packed into WebP files under assets/. The bread brief requested overhead cut faces of poğaça, twisted açma, and a stone-baked somun with a matching top crust. The topping brief requested pitted green and black olive rings, whole olives, kaşar, separate white and red onion rings, a jammy boiled egg and a crisp fried egg. The seasoning brief requested six Turkish condiment bowls, photographed directly overhead. The spread brief specified a single left-to-right knife swipe of honey kaymak, sour cherry jam, and chunky menemen with thick starts and ragged ends. The renderer bends these swatches along each gesture and shows the remaining load on the blade.

Tested all four breads, both olive styles, new toppings, all three knife spreads, four seasonings, both squeeze sauces, moving a seasoned egg, ring placement, camera rotation by mouse, keyboard and emulated touch, viewfinder capture, local album, draft persistence and legacy and current share links. Rechecked the original game playthrough and inspected the new material renderings in Chromium and the in-app browser.

Recomposed Alçak at 26°, Eğik at 57° and Köşeden at 39° with perspective lenses. The lower presets take the position of the tea into account. The square viewfinder frames the actual food silhouettes and keeps its composition in the 960 × 960 export. Close views show rounded bread crusts and garnishes resting on the filling. The new side textures and painted Turkish saucer use original generated artwork. The glass, spoon, saucer and liquid have separate 3D geometry.

Tea takes its color from the ratio of dem to hot water. The pouring view and the 3D material share an amber-to-ruby palette. The served glass filters light from the saucer and tabletop according to the depth of tea along the viewing ray. Pour controls respond while the pot images load.

Compared all four viewfinder crops with their saved photos on a desktop poğaça and a closed taş ekmek in 390 px phone emulation. Checked clear water, açık çay, tavşan kanı and koyu çay in the pouring dialog, served the strong brew and verified its recipe after reload. The desktop and touch game playthroughs passed. The in-app browser was left on the user's existing breakfast in Alçak.

The table now has an original cotton print inspired by Tokat elmalısı, with red apple motifs on charcoal, and a glazed ivory plate with a cobalt tulip rim. The cloth texture repeats continuously. The plate's mesh and ingredient support use the same curved profile. Loose food can sit on the plate beside the bread or in the simit hole. The edit camera and photo viewfinder frame the rim. The textile reference is [Tokat İl Kültür ve Turizm Müdürlüğü, El Sanatları](https://tokat.ktb.gov.tr/TR-60623/el-sanatlari.html).

Selecting a piece reveals Kaldır. After removal the same control offers Geri al. The pouring dialog also allows removing the glass. Verified placement and stacking, deletion and restoration with mouse and emulated touch, restoring a filled tea glass, free rotation, angled picking, all four camera exports, recipe links and the album. The open local tab retained the user's 32 ingredients.

Kareli and Tokat swatches change the tablecloth in both edit and photo views. The original red-and-white woven gingham texture was generated for the game and packed as kareli-bezi.webp. New breakfasts start on kareli. Older recipes load on Tokat, and each new draft, album recipe and share link records the selected cloth. Changing bread retains it.

Sıfırla starts a fresh simit on kareli, clears toppings and marks, and returns the camera, shelf and active tool to their starting positions. Geri al restores the previous breakfast and cloth. The saved album is independent. Checked switching on a filled breakfast, switching in free orbit, exported photos, an album remix and shared link, reload, reset and undo on desktop, and touch controls at 320 and 390 px. The user's open breakfast was switched to kareli with all 31 ingredients.

The camera's Üst parça control arranges the matching bread top for the picture. Açık leaves the filling exposed, Yarı kapalı slides the top diagonally, Kapalı closes the sandwich, and Yanında sets the top beside the plate. The newly generated simit, açma and poğaça crusts follow the cut faces of the existing bread. The upper halves are 3D pieces with a crumb underside, and the square viewfinder includes them as the camera rotates.

Compared all 16 bread and placement combinations with their 960 × 960 exports in desktop and phone-sized Chromium. Verified the original edit view after leaving the camera, free rotation, restoring the choice after reload and remixing an album photo.

In Foto, dragging visible crust moves the upper half while the camera stays fixed. The rim handle turns it continuously. The wheel or R and Shift+R allow fine turns, and the arrow keys move the bread while the handle has focus. Dragging the table or through the simit hole still orbits the camera. Serbest remembers the hand-placed top when switching between presets, saving a photo or opening its recipe link.

Tested mouse gestures on simit and poğaça and emulated touch gestures on açma and taş ekmek, including low-angle picking, cancelled drags and rotations, crop-to-PNG comparisons, reload and album remix. Dragged and turned a sample simit in the in-app browser. Physical phone testing remains open.

The top bar streams one Turku recording at a time from Wikimedia Commons. Muhabbet starts at 0:45, followed by Anadolu Kavağı, Bir Demet Yasemen and Üsküdar’a Gider İken. The playlist repeats. Play/stop and mute work in edit and photo modes. Yardım includes recording credits and license links.

Verified the opening cue, all four track transitions, stop and restart, gesture-triggered playback, and the saved mute setting in Chromium. Checked the toolbar on a 320px emulated touch screen with taş ekmek in edit and photo modes.

Bal kaymak, vişne reçeli and menemen now have three photographed serving shapes each. Their height fields follow cream folds, cooked cherries and egg curds. A tap serves a portion, a drag spreads or distributes it, and a drag from the shelf serves directly. The knife, spoon and squeeze bottles have distinct cursors. Holding a sauce bottle grows a bead, and drawing pipes a tapered ribbon. Each gesture is undoable, including a stroke that crosses the simit hole. Marks stay on their ingredients in saves, recipe links and photos.

The simit's top, inner and outer walls and underside now share ring vertices. The crown yields over local fillings. The radio has previous and next buttons in both modes. Tea with water is a little darker, and the pouring dialog names 80–100% dem “Tavşan kanı”. Checked desktop and emulated touch, cancellation, saved portions, keyboard placement, recipe links, four crown placements, low-angle dragging, the 960px exports, and the radio's cue and wraparound. The mobile toolbar was checked at widths from 320 to 700px.

Built-in ImageGen source art is packed into [the serving atlas](assets/servings.webp), [the spoon](assets/serving-spoon.webp), [the ketçap bottle](assets/bottle-ketcap.webp) and [the mayonez bottle](assets/bottle-mayonez.webp). [The relief atlas](assets/serving-relief.webp) is derived from the food silhouettes and colours.

<details><summary>Image prompts</summary>

One transparent square game texture atlas. Orthographic directly overhead macro food photography of NINE separate tiny Turkish breakfast spoonfuls, arranged as a precise 3 columns by 3 rows contact sheet. Each object fully isolated inside its own evenly sized cell, centered, about 73% of its cell width, with generous completely transparent gaps, no text or grid. Top row: three different low generous scoops of Turkish BAL KAYMAK, ivory thick folded clotted cream with glossy golden amber honey overflowing a fold and pooling in its creases, natural torn milk layers, visibly distinct white cream and liquid honey, not piped ice cream. Middle row: three different little pools of VIŞNE REÇELİ, translucent ruby sour cherry preserve with two to three cooked whole pitted burgundy cherries visibly sunken into the syrup in each pool. Bottom row: three different little servings of juicy Turkish MENEMEN, soft-set golden egg curds and diced cooked red tomato, a few small olive-green pieces of cooked green pepper in a modest pool of scarlet tomato juices. All nine shapes irregular and organic, varied but the same photographic scale. Fresh food seen at a Turkish breakfast table. Soft daylight from upper left. Crisp ingredient texture with moderate shadows only inside the food. No cast shadow outside the food silhouette. No utensils, dishware, plates, bread, garnish or background. No typography. Actual transparent alpha around each spoonful.

An original photoreal game utensil sprite sheet, landscape, transparent. Exactly THREE separate single utensils horizontally oriented, in THREE equally tall horizontal rows stacked vertically (one utensil per row). Perfectly top down. Each is isolated, entirely visible with generous transparent padding on all sides. TOP ROW: a plain attractive old Turkish stainless steel teaspoon lying horizontally, EMPTY oval bowl at LEFT and slender handle toward RIGHT. The spoon's silver bowl is seen from directly above, soft daylight shine. SECOND ROW: a real simple translucent ruby red ketchup squeeze bottle lying on its side with LONG POINTED ivory conical dispensing nozzle facing LEFT and red bottle base at RIGHT, capped only with the nozzle which is open. THIRD ROW: identical shape warm ivory mayonnaise squeeze bottle with a pale sand-colored dispensing nozzle facing LEFT and bottle base toward RIGHT. Bottles are squat and gently ribbed at grip; wide blank bodies, no labels, logos, text or graphic marks; plain kitchen objects not clip art. Each utensil fills around 80 percent of image width, maximum about 70 percent row height with a transparent gap between rows. No food, plate, markings, background or surrounding shadow. Detailed natural product photography, same soft light from above left throughout, natural materials. True transparent alpha.

</details>

The music note opens a compact player with pause/resume, previous/next, mute and ten-second seek buttons. A local bookmark remembers the selected recording, its playhead and whether the listener paused it. A fresh breakfast still starts Muhabbet at 0:45. The menu works in both the editor and photo mode.

Kaldır and Geri al are independent. Applying a serving selects the surface that received it. On coated food, Kaldır lists the coatings and offers to remove the whole ingredient separately. Removing bal kaymak preserves the cheese's position, rotation and other coatings. The draft stores up to 200 undo checkpoints as compact differences. Wheel rotation is grouped per gesture, and cancelled drawing leaves the history intact.

Exercised coating, rotating, removing, undoing and reloading with a mouse and a 320px touch viewport. Verified 42 keyboard undos after reload, the full 200-step serialization limit, resumed audio on both sides of the initial cue, ten-second seeking, strict autoplay, and recovery from a failed stream.

All four breads now start with their upper half resting on the cloth beside the plate. The workbench fits the plate and crust together and turns the initial overhead view on narrow screens. Dragging, turning and undoing the upper half work during assembly. The workbench saves its placement with the recipe and Foto inherits it. Photo-only poses remain independent.

Browser checks covered grabbing each bread, turning it, undoing to the initial placement, and composing a separate photo. Verified touch drags on a 360px viewport, restoration after reload, keyboard selection and nudging, stone sandwich opening, and 960px square photo export.

Restored the workbench camera's original plate-centred pivot, overhead direction, and viewport-based scale. The unplaced spare rests toward the available cloth on different screen shapes. The default Foto frame centres the meal, while the explicit Yanında composition frames both halves. The spare now supports Kaldır and Delete, including when it covers a stone sandwich. Removing it persists in drafts, photos and shared breakfasts, and undo restores its previous pose.

Compared the live camera matrices from the pre-halves build and the fix at desktop, tablet and phone sizes. Plate centre and scale stay fixed through orbit, placement and undo. All four default photo presets matched the former lens and position. Browser checks exercised top-half removal, persisted drafts, 960px export, album remixing, keyboard deletion and restoring a closed sandwich.

The food shelf ends with the simit, poğaça, açma and taş ekmek tops. Tapping serves a half on the bread and dragging places it on the plate or cloth. Extra halves use the existing crusts and cut faces and keep individual positions, rotation and coatings. Picking a removed matching top restores its photo controls. Browser checks covered all four shelf items on desktop and touch, undo, reload and 960px photo export.

Added sealed ayran, orange, sour cherry and apricot juice boxes, filter coffee and Turkish coffee beside çay on the shelf. The six shelf cutouts were rendered from the playable models with original generated paper labels, printed foil, İznik ornament and two coffee surfaces. Beverages sit upright, find separate serving spots on tap, and can be placed beside an already closed sandwich.

Exercised each drink in desktop and touch Chromium, including picking its 3D surface, rotating, removing and undoing, topping exclusion, storage, album remixing, tea service and square photo export. The bread halves remain the last four items on the shelf.

A tap on ayran or a carton now opens a close-up of that serving. The ayran has a printed foil lid that bends under the pull tab and reveals the drink. The six cartons have striped bendy straws, side sleeves and marked foil ports. Added çilekli, çikolatalı and muzlu süt with original bakkal-style labels and shelf cutouts rendered from the playable models.

Mouse and touch playthroughs exercised short and full peels, missed and successful insertions, interrupted gestures, and keyboard preparation. Each serving keeps its own opening state through undo, reload, sharing and album remixing. Photos frame the rolled foil and seated straws. Existing tea service still pours dem.

Ayran foil now holds its position when released and can be grabbed again from the exposed tab. A compact slider allows single-percent adjustments. Each cup carries its own peel amount through table movement, undo, saved breakfasts and photos. Existing half-open ayran loads at 50%. The last crimp stays at the back rim when the cup is fully open.

Mouse and touch checks pulled a lid to 23%, continued to 72%, folded it back to 40%, and reached both endpoints. Verified cancelled edits, keyboard and slider adjustments, undo, draft reload, old shared recipes, a second differently opened cup, straw insertion and a 960px album photo.

The radio now restores the track and cue in a paused state. Playing requires the music panel’s Play button. Hiding the page or navigating away pauses the media element and bookmarks its position.

Added Aynala for whole sivri biber and pepper rings. Dilimle offers thin, medium and thick cuts for peppers and whole olives, with a swipe or Kes to finish. Each ring is independently movable. Kalınlık changes the 3D thickness of sliced vegetables, olives, cheeses, boiled egg, sucuk and pastırma. The pepper cross-section uses original generated artwork. Undo, draft storage and shared recipes preserve the shapes, thickness and seasoning.

Desktop and touch playthroughs checked the reflected pepper silhouette, all eight thin rings, movement and undo, two olive colors, sliced toppings, 960px photos, album remix and radio bookmarks.

Gazete lays a single open issue of Ümraniye Postası beneath the plate, with red gingham showing at its edges. The original Turkish satire and generated press photos are typeset in artwork/sofra-postasi.html. To update the print, capture that page at 1840 × 1220 CSS pixels with device scale 1.25 and export the result to assets/gazete-kagidi.webp.

Domates salçası and biber salçası sit beside the other breakfast spreads. Each has its own bowl, knife mark and matching height field. A tap deposits paste and dragging the knife follows the gesture, including across coated toppings. The table surface and both pastes use the existing undo, save, sharing and photo paths.

Production bundles the game and gives its script, stylesheet and original artwork content-addressed URLs for browser caching. Meshes are built on first use. The board keeps the unchanged part of a food stack, caches stationary shadows during camera moves and preserves the viewfinder buffers across a 960px exposure. Cold-load and populated-table checks use the same viewport, connection profile and saved recipe for both builds. Reference renders covered edits, undo, drinks, alternative breads and saved photos.

The tea glass and its contents are 25% larger in all three dimensions. The saucer and spoon retain their original scale. Picking and photo framing follow the new rim, and the pouring close-up uses a tighter crop.

Both bread halves can be removed independently. The lower half can also be lifted out of a fully covered plate from Ekmek seç. Fillings settle onto the plate, and undo restores the bread with its spreads. The shelf includes avocado, strained yoghurt, chia seeds, banana, dark chocolate shards and strawberry. Chia is sprinkled, and the three fruit slices support thickness changes.

Tomato and pepper paste transfer from a visibly depleting knife into a raised heel and broken, thin streaks. The same transfer mask shapes the photo relief. Touch and mouse checks covered a curved scrape, a single dab, cancellation, stacked food, breadless saves, undo and a low-angle photo.

Sofra Panosu uses a dedicated D1 database, a static gallery and locally rendered recipe prints. Panoya as publishes an explicit public copy from the camera or a saved album photo. Votes use Istanbul days and Monday-start weeks, anonymous browser ownership and atomic daily limits. The board supports direct links, private removal links and reporting. The moderation queue and free-tier operating limits are documented in worker/README.md.

Opening current or legacy shared recipes now previews the incoming breakfast before replacing a draft and creates an undo checkpoint on acceptance. Public recipe validation bounds render work and only accepts string catalogue identifiers. Production pages use a restrictive script policy and embedding protections. Separate browsers exercised publishing, vote retries, the three rankings, reports, guarded imports, undo and removal.

Ekmek seç can remove the base, its matching top and all extra shelf breads with one undoable edit. The menu works on a closed sandwich and preserves the remaining food, drink and seasoning. Yeni tarifler lists recent posts. Bugün and Bu hafta include recipes published in the period before their first vote.

The editor frames the plate and all placed food, including loose bread, drinks and tall stacks. Rising layers progressively tilt the default view. Manual orbit and an explicit overhead view take priority. The camera refits after a placement or turn ends. Desktop and phone viewport checks exercised a 40-layer sandwich, moving the top tomato, undo, Foto round-trips and building up from an empty plate.

Made Foto/album/publishing, Pano detail, pointer ownership, radio intent and bread-half edits explicit. Added six TLA+ configurations with a negative control and repeatable Chromium/SQLite checks in formal/. The stale-photo counterexample takes four events after initialization. The model bounds and reproduction commands are in formal/README.md.

The editor and Pano now load the artwork required by each recipe. Shelf and cloth previews have small dedicated images, and both pages share a cacheable 3D module. The public print studio renders each photo in its export pass. Camera input shares a draw within a display frame, and restacking food reuses its GPU buffers.

On local Chromium with software WebGL, a 920×740 viewport and a 1 MiB/s downlink, the median of three cold loads reached playable in 2.12 s (previously 5.77 s). Four board photos finished in 3.49 s (previously 8.09 s). Turning the lowest food on a 24-piece stack used zero new geometry buffers per turn (previously 192). Fourteen editor and full-resolution photo comparisons across two saved breakfasts matched pixel for pixel. Mobile checks covered delayed shelf inputs, cloths, slicing, shared imports, saved undo and photos.

Pano draws a small overhead preview, then renders the published camera view in an OffscreenCanvas worker on supported browsers. Only visible cards request finished prints. Opening a recipe shows its card photo immediately and gives the larger portrait priority. A versioned IndexedDB cache holds up to 48 card and detail images per browser. The editor loads recipe artwork alongside its 3D module, restricts support calculations to nearby toppings, and coalesces held-food and bread drags to a display frame.

Verified the five public recipes with 25–80 toppings on a 390×844 viewport. Chromium and WebKit both reopened completed photos without starting the 3D renderer. An eight-event touch drag used 11 WebGL draws instead of 77 and landed at the same coordinates. Fourteen editor views and full-resolution photo comparisons matched pixel for pixel. The checks also covered the main-thread renderer, the overhead fallback, scrolling away from queued work, closing a pending detail, and concurrent cache eviction across two tabs.

Median of three Chromium runs at 390×844, 2× pixel density, 4× main-thread CPU throttling, and a shared 1 MiB/s local link with 60 ms latency: first finished photo 4.86 s → 2.83 s, all five cold 15.77 s → 10.96 s, all five on reload 10.73 s → 0.21 s. These are emulated timings. Physical iPhone frame times remain unmeasured.

The tea glass, saucer and spoon share lighting baked from the original reflection generator. Only a recipe with tea loads the 167 KiB lossless map. If the download or decode fails, the original generator supplies the reflections. Both bread halves now share their cut-face texture. Drinks prepare individual label textures on demand, and Pano can reuse the shadow map when rendering the same recipe at a larger size.

Compared with release 870556e using the same mobile Pano fixture and throttling as above, the median first finished photo moved from 2.93 s to 2.76 s and all five from 11.30 s to 10.30 s. Cached reloads took 0.20 s and 0.21 s respectively. In a separate unthrottled loopback test with three fresh Chromium mobile contexts per build and software WebGL, placing the first tea glass used 31 draw calls, down from 73. Median first-glass time fell from 2.57 s to 2.24 s.

All 14 editor and export images and all six Pano prints matched the previous release pixel for pixel in Chromium. Blocking the map reproduced the original tea rendering in all seven tested views. Across seven WebKit images the largest channel difference was one level out of 255. On the 960 × 960 export it affected 86 pixels.

The editor now orbits the center of the plate. A spare bread half on the cloth leaves both the pivot and zoom alone. Once the player moves the half, the camera uses its crust outline when fitting the recipe. Wide placements can widen the view around the plate, and a tall sandwich can raise the focus just enough to keep the top editable.

On a 390 × 844 Chromium touch viewport, a drag on a fresh simit previously moved the plate 84 CSS pixels sideways and reduced its scale to 54% of the original calibration. The same drag now retains the centered pivot and full size. Browser checks covered moving and turning the spare, picking and moving the top tomato on a 40-layer sandwich, undo, and returning from Foto. The four Foto presets matched the original camera calibration on desktop, phone and tablet.

Food can be picked up from its exposed sides. A stationary touch that just misses an outside edge can select food within six CSS pixels. Starting a drag on the cloth still orbits the dish. Holes remain open to the food underneath, and spreading uses the top surface. The picker caches world bounds and tests small groups of triangles on dense surfaces. The same geometry still renders the food.

Across six-piece and 80-piece recipes in two camera poses, the picker agreed with an exhaustive mesh search on all 6,192 grab and spread samples, including depth and texture coordinates. On a 390 × 844 emulated phone with 4× CPU throttling, the 80-piece opening view averaged 0.36 ms per exact grab query, down from 7.22 ms. The low view went from 2.83 to 0.38 ms. Each value is the median of three viewport sweeps. The extra work for assisted taps was at most 2.3 ms at the 95th percentile across the four fixtures.

A compatibility double-click after a quick touch drag could reset the camera when the food moved away from the release point. The camera shortcut now requires two completed empty taps. The browser regression delivers a double-click after dragging cheese and also exercises an intentional double-click on the cloth.

The frontend now lives in `src/editor`, `src/scene`, `src/pano`, `src/table` and `src/shared`. The build emits one copy of each artwork file and preserves the original image URLs through static redirects. The 2D table has a separate bundle, keeping the 3D editor at seven module preloads. Both tested recipe photos matched byte for byte across the previous build, the reorganized build and the unbundled source. The browser suite also imports an original table link and exports its photo.

Each pile can hold ten bread layers across all four loaves. The base and a top placed on the pile each count once. Separate piles have their own limit. The editor checks placements, moves, rotations and photo covers before committing an edit, and Pano checks new submissions. Existing drafts and published recipes remain readable.

Mobile Pano draws feed previews from small food images and renders a full 3D photograph when a recipe opens. Printed coatings share a texture budget across decorated foods. The album stores PNG bytes and reads the selected original on demand, including older Blob records. Publishing and recipe links compact dense brush paths while retaining each ingredient and stroke. An iPhone 16 Pro simulator running Safari 18 saved, published, reopened and remixed a 68,959-byte recipe with 45 sauce strokes. Firefox at a phone viewport scrolled the live-feed fixtures, switched rankings and opened the 80-piece portrait in the same document.

Long brush paths can now be shared from existing albums. The renderer spaces impressions along very long strokes and keeps the recorded turns in continuous ribbons. Pano paginates large recipes by their stored size. Chromium and WebKit saved a 100-stroke breakfast that the previous release refused, copied its link, published it and remixed it in a fresh browser context. The Worker regression also posts and reads back all 32,000 points of a densely folded drawing.

Mobile Pano keeps up to 48 compressed card previews per tab within a 3 MiB budget, including browsers that encode previews as PNG. Switching rankings can reuse a recipe that is already visible, and an opened recipe's full 3D photo takes priority when returning to the board. On a 390 × 844 Chromium touch viewport with 4× CPU throttling, showing the same six recipes after a ranking change took a median of 15 ms, down from 137 ms across 15 switches per build. Each repeat previously took 529 canvas draws and six image encodes. The updated board needed zero of either, and all six previews matched the previous images byte for byte.

The simit mesh builder samples each radial line from its ends and writes into preallocated geometry buffers. Building both halves from their artwork took a median of 45 ms on the first build in a fresh page, down from 69 ms on the same browser setup. After warm-up, the median fell from 40.7 ms to 17.4 ms. All positions, normals, texture coordinates and triangle indices matched the previous build.
