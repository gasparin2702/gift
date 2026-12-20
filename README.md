# Magnet puzzle gift (AR + no-camera mode)

Print the card, open the page on an Android phone in Chrome, point the camera at the card.
A stone statue and loose metal blocks appear on the card. Touch a block (it lifts with a cyan "magnet" glow),
drag it, and copy the statue. When the shape matches, a little spirit pops out, hops from side to side
playing its jingle and hands you a golden treasure. Tap the treasure to collect it.

There is also a **no-camera mode** (button on the start screen, and offered automatically if the camera fails).

## Replace the character and the sound
| What | File | Notes |
|---|---|---|
| Character picture | `assets/character.png` | Transparent PNG, roughly square (512x512 works well), **feet touching the bottom edge** so the hop and squash look right. |
| Reward sound | `assets/jingle.wav` | Any `.wav`, `.mp3` or `.ogg`. Change the path in `config.js` if the name or format differs. |
| Block click | `assets/snap.wav` | Optional. |

Other things to edit in `config.js`: language (`en` / `es`), the gift message, the statue shape (`pattern`),
how many blocks start loose, character size.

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
three.js (MIT) and AR.js / ARToolkit (LGPL/MIT) are included in `libs/`, QR code generator by Kazuhiko Arase (MIT).
