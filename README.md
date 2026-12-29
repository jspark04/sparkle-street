# Sparkle Street

A pastel 3D toy town for young children to dress up, paint, draw and decorate. Made for touch and pen; no reading needed. It runs in the browser, installs like an app and works offline.

- **Shop** – dress the townsfolk: outfits, fabrics, colours, hats, glasses, wings, shoes
- **Salon** – hair, and makeup painted straight onto the face
- **Art** – free drawing and colouring pages that hang in town, fabric you can wear, shop signs, and pets that come alive
- **Build** – houses, trees, food, beach things and animals, bought with hearts
- Four seasons, day and night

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

Raise `VERSION` in `sw.js` whenever any file changes, so installed copies fetch the new files. If you add a file, list it in `FILES` there.

## Code

`js/main.js` starts the game and switches between screens. `town.js`, `shop.js` and `studio.js` are the three main screens; `models.js` and `character.js` build the 3D models; `store.js` saves. `music.js` holds the tunes and instruments.

Third-party: [three.js](https://threejs.org) (MIT) and the Fredoka font (OFL); licences are in `vendor/`.
