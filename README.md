# Magnet puzzle gift (AR + no-camera mode)

Print the card, open the page on an Android phone in Chrome, point the camera at the card.
A stone statue and loose metal blocks appear on the card. Touch a block (it lifts with a cyan "magnet" glow),
drag it, and copy the statue. When the shape matches, a little spirit pops out, hops from side to side
playing its jingle and hands you a golden treasure. Tap the treasure to collect it.

There is also a **no-camera mode** (button on the start screen, and offered automatically if the camera fails).

## Look and feel
The card turns into a small floating forest island: grass that sways, flowers, mushrooms, rocks, low-poly trees, a mossy statue,
a stone plaza, metal blocks with a glowing inlay, light beams, fireflies and falling leaves. All of it is drawn by `decor.js`
(no image files). If a phone struggles, set `quality: "low"` in `config.js` (no shadows, less grass, no beams).

## Replace the character, gift picture and sounds
| What | File | Notes |
|---|---|---|
| Character picture | `assets/character.png` | Transparent PNG, roughly square (512x512 works well), **feet touching the bottom edge**. The leaf copter on its head is drawn by the code. |
| Character as 3D model | `assets/model.glb` + `model` in `config.js` | Optional. Copy a `.glb` file into `assets/`, then set `model: "assets/model.glb"` in `config.js`. It is scaled to `characterHeight`, stands on its feet and turns to face the camera. If it faces the wrong way set `model.yawOffset` to `3.1416`; adjust `model.scale` if it is too big or small; `propeller.enabled: false` removes the leaf copter. If the file has animations the first one loops. If it fails to load the picture is used. |
| Gift picture | `assets/gift.png` | Floats in the world and shows in the "item received" panel. |
| Sound cues | `assets/sfx_find.mp3`, `sfx_yahaha.mp3`, `sfx_seed.mp3`, `sfx_click.mp3`, `sfx_hehe.mp3` | Each plays on its own game event (solved / spirit pops out / gift appears / "Receive" tapped / spirit flies into the bag). Any `.mp3`, `.wav` or `.ogg`; paths are in `config.js`. |
| Block click | `assets/snap.wav` | Optional. |

All texts (dialog lines, the item panel, the message card) are in `config.js` under `TEXT`, in Spanish and English. There is no text-to-speech.

Timeline after the puzzle is solved: 0 s find chime, 2.3 s spirit pops out and hovers with its leaf copter while a dialog box talks, 4.2 s the gift appears with an "item received" panel, tap **Receive**, the spirit flies into the gift bag and the dialog says the last line, then your message card slides in.

Other things to edit in `config.js`: language (`en` / `es`), the gift message, the statue shape (`pattern`), how many blocks start loose, character size.

**If you use a model that has a license (for example CC BY), keep its credit line.** `modelCredit` in `config.js` is shown at the bottom of the start screen whenever a model is set.

## Put it online (GitHub Pages)
1. Create a new **public** repository on GitHub (for example `gift`).
2. Upload everything in this folder (drag and drop in the web page works; keep the folder structure and the hidden `.nojekyll` file if your browser shows it).
3. Repository **Settings > Pages**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
4. After a minute the site is at `https://YOUR-USER.github.io/gift/`.
5. Open `https://YOUR-USER.github.io/gift/print.html`, check the address in the box, and print the card (A5, 100% scale, matte paper).

## Testing before gifting
- Test on the actual phone, in Chrome, with the actual printed card (not a screen).
- Good light, card flat, hold the phone 25-40 cm away. Avoid glare and shadows across the black square.
- Links opened from inside WhatsApp, Instagram etc. use an in-app browser that blocks the camera: open the link in Chrome.
- If you change `marker.png`, the file `marker.patt` must be regenerated to match (otherwise the card will not be recognised). Easiest is to keep both as they are.

## Local testing
Camera access only works on `https://` pages or on `http://localhost`. From this folder run `python3 -m http.server 8000`
and open `http://localhost:8000` on the same computer (use no-camera mode, or a webcam).

## Credits
three.js (MIT, including its GLTFLoader) and AR.js / ARToolkit (LGPL/MIT) are included in `libs/`, QR code generator by Kazuhiko Arase (MIT).
