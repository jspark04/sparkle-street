# Sparkle Street

A pastel 3D toy town for young children to dress up, paint, draw and decorate. Made for touch and pen; no reading needed. It runs in the browser, installs like an app and works offline.

- **Me** – make your own character, pick a pet that follows you, and walk around with the thumb stick
- **A big town** – shops in the middle, a market street with a café, a park with a playground, a beach, a farm with a garden, and a picture map to hop between them
- **Play** – walk up to a thing and she uses it: swings, slides, a seesaw her pet rides too, benches, pools, and more
- **At home** – walk up to furniture and a button lets her sit, sleep, bathe, ride or play; an easel indoors can be drawn on, and so can the sign by her front door
- **Ride** – a scooter, a bike and a unicorn get her around town faster; she hops off by herself to use things
- **Photos** – a camera button frames the town; she picks a pose, takes the picture, can draw on it, and it joins her art to hang at home
- **Sticker book** – 60 stickers for things to do, make and find, with a spoken hint for each one still to get
- **Bead necklaces** – at the art house she threads beads on a string, and wears what she made (friends can wear it too)
- **Her own shop** – a market stall by the café (it has its own card on the map). It is hers to run: she chooses what goes on the counter (the cakes she made at the café, her bead necklaces, her drawings in a frame, the shells and vegetables she found), paints the shop (roof, counter, a topper, the trim) and draws its sign. Friends come and ask for something from her counter, or say "you choose" and love whatever she picks
- **Fashion show** – tap the gold star by the dress shop: a carpet rolls out, friends gather, music plays, and she walks and poses
- **Time passes** – a long day, a pink sunset, a short night with lamps and stars, then sunrise; a new season every other morning. The moon and flower buttons still let her choose, and sleeping in her bed at night brings the morning
- **The woods** – west of the fountain a sandy trail winds through a flower meadow, over a wooden bridge across the brook, past a lily lake and into the woods (logs to sit on, mushrooms, stumps). Trees squash down when they would hide her. Hills, a lighthouse, little islands and rocky coves break up the shoreline. The map has a *woods* stop.
- **Little games in the playground** – the sandbox opens a sand table (press sand shapes with moulds, draw furrows with a finger, pour a river, add shells and flags; what she builds stays in the sandbox), the trampoline has trick buttons (flip, spin, high), and a songbird by the singing keys plays a memory game: the camera lifts so the keys fill the screen, the bird sings a short tune, she taps it back, dots show how far she has got, a star shows the next key if she is stuck, and the tunes grow longer
- **Dance** – on the park bandstand the band plays a dance tune while she dances
- **Her bag** – shells, starfish and garden crops fly into her bag; she can set them out as decorations, in town or inside her house, or give them to friends who ask
- **My land** – a building site with builder bears: design your house and watch it go up, then clear eight plots and choose what goes on each
- **My house** – go inside: add up to eight rooms, with furniture, toys, wallpaper and floors, and your own drawings framed on the wall; the house grows on the outside too
- **Café** – make cakes, cupcakes and ice cream for yourself or a hungry friend
- **Shop** – dress yourself and the townsfolk: dresses, or tops with skirts and trousers, fabrics, a picture on the shirt, hats, glasses, jewels, wings, shoes and socks
- **Salon** – hair, and makeup painted straight onto the face
- **Art** – free drawing and colouring pages that hang in town, fabric and shirt pictures you can wear, shop signs (tap a sign in town to draw a new one), and pets that come alive
- **Build** – houses, trees, food, beach things and animals, bought with hearts
- Four seasons, day and night
- Four saved games per device

## Run it

There is no build step. Serve the folder and open it:

```
python3 -m http.server 8000
```

Host it anywhere that serves static files over HTTPS (needed for offline play and installing).

## Install

- **iPad:** open the link in Safari, tap Share, then Add to Home Screen.
- **Android:** open the link in Chrome, tap the menu, then Add to Home screen / Install.

The town is saved on each device separately. Clearing the browser's website data erases it. There are no accounts, ads or tracking.

## Updating

Raise `VERSION` in `sw.js` whenever any file changes, so installed copies fetch the new files. If you add a file, list it in `FILES` there. There are two ways to fetch the newest version on demand: the round arrow button on the title screen, and the **update** card in her own menu (tap her picture, top left). They show the version on the device ("ver 10"). A pink ring pulses around her picture when a newer version is ready. Saved games are kept.

On an iPad home-screen app, do not delete the icon to force an update: that also deletes the saved games.

## Code

`js/main.js` starts the game and switches between screens. `town.js`, `shop.js` and `studio.js` are the main screens; `models.js` and `character.js` build the 3D models; `home.js` holds her house, the building site and her pet, and `maker.js` is where they are designed; `room.js` is the inside of the house, `fun.js` is what she does with each thing, `places.js` holds the park, beach and farm, `treats.js` the café treats, and `world.js` where the places are. `store.js` saves. `music.js` holds the tunes and instruments.

Third-party: [three.js](https://threejs.org) (MIT) and the Fredoka font (OFL); licences are in `vendor/`.
