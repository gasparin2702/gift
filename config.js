// ============================================================
//  EDIT THIS FILE to personalise the gift. No other code needs touching.
// ============================================================
window.CONFIG = {

  // "en" or "es"  (texts are in the TEXT section below, edit them freely)
  lang: "en",

  // Files you can swap for your own (keep the same names, or change the paths here)
  assets: {
    character: "assets/character.png",   // transparent PNG, feet at the bottom edge, roughly square
    jingle:    "assets/jingle.wav",      // plays when the puzzle is solved (.wav / .mp3 / .ogg)
    snap:      "assets/snap.wav",        // tiny click when a block is dropped
    pattern:   "assets/marker.patt",     // marker pattern (generated together with marker.png)
    markerImg: "assets/marker.png",      // only used by the no-camera mode as a table top
    cameraParams: "libs/data/camera_para.dat"
  },

  // Size of the character, in "marker widths" (0.28 is a bit over a quarter of the card width)
  characterHeight: 0.28,

  // The statue. "X" = stone block. Always 5 columns x 5 rows. Top row is the far side.
  pattern: [
    ".X.X.",
    "XXXXX",
    "XXXXX",
    ".XXX.",
    "..X.."
  ],

  // How many blocks start out loose (the rest begin already in place). 1 = very easy, 5 = a bit longer.
  looseBlocks: 3,

  // Saved on the phone: how many golden treasures have been collected
  storageKey: "gift-gold-count",

  TEXT: {
    en: {
      title: "A little puzzle for you",
      sub: "You will need the printed card.",
      startAR: "Start (camera)",
      startDemo: "No camera? Play on screen",
      inApp: "This looks like an in-app browser. Open this link in Chrome or the camera will not work.",
      insecure: "The camera needs a secure (https) page.",
      camDenied: "The camera could not start. Allow camera access, or play on screen instead.",
      playDemo: "Play on screen",
      retry: "Try again",
      allowCam: "Allow the camera when asked...",
      findCard: "Point the camera at the card",
      lost: "Looking for the card...",
      drag: "Touch a block, hold it with the magnet and drag it. Copy the statue!",
      solved: "It matches!",
      tapGold: "Tap the golden treasure!",
      collected: "Collected",
      again: "Play again",
      message: "Happy birthday! (edit this message in config.js)"
    },
    es: {
      title: "Un pequeño acertijo para ti",
      sub: "Necesitarás la tarjeta impresa.",
      startAR: "Comenzar (cámara)",
      startDemo: "¿Sin cámara? Jugar en pantalla",
      inApp: "Parece un navegador dentro de otra app. Abre este enlace en Chrome o la cámara no funcionará.",
      insecure: "La cámara necesita una página segura (https).",
      camDenied: "No se pudo iniciar la cámara. Permite el acceso o juega en pantalla.",
      playDemo: "Jugar en pantalla",
      retry: "Reintentar",
      allowCam: "Permite la cámara cuando te lo pida...",
      findCard: "Apunta la cámara a la tarjeta",
      lost: "Buscando la tarjeta...",
      drag: "Toca un bloque, sujétalo con el imán y arrástralo. ¡Copia la estatua!",
      solved: "¡Coincide!",
      tapGold: "¡Toca el tesoro dorado!",
      collected: "Recogidos",
      again: "Jugar otra vez",
      message: "¡Feliz cumpleaños! (edita este mensaje en config.js)"
    }
  }
};
