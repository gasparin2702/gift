// ============================================================
//  EDIT THIS FILE to personalise the gift. No other code needs touching.
// ============================================================
window.CONFIG = {

  // "en" or "es"  (texts are in the TEXT section below, edit them freely)
  lang: "es",

  // Files you can swap for your own (keep the same names, or change the paths here)
  assets: {
    character: "assets/character.png",   // transparent PNG, feet at the bottom edge, roughly square
    // Sound cues. Replace any of them with your own file (.mp3 / .wav / .ogg).
    sfx: {
      find:   "assets/sfx_find.mp3",     // puzzle solved
      yahaha: "assets/sfx_yahaha.mp3",   // spirit pops out (+ a little background after it)
      seed:   "assets/sfx_seed.mp3",     // golden treasure appears
      click:  "assets/sfx_click.mp3",    // treasure tapped
      hehe:   "assets/sfx_hehe.mp3",     // spirit flies into the gift bag
      snap:   "assets/snap.wav"          // block dropped
    },
    gift:      "assets/gift.png",        // the picture of the gift (shown in the world and in the item panel)
    // Optional 3D model for the character (.glb). Leave "" to use character.png. See README.
    model:     "assets/model.glb",
    pattern:   "assets/marker.patt",     // marker pattern (generated together with marker.png)
    markerImg: "assets/marker.png",      // only used by the no-camera mode as a table top
    cameraParams: "libs/data/camera_para.dat"
  },

  // "high" = shadows, lots of grass, light beams, fireflies. "low" = lighter version if a phone struggles.
  quality: "high",

  // Size of the character, in "marker widths" (0.28 is a bit over a quarter of the card width)
  characterHeight: 0.28,

  // Only used when assets.model is set. yawOffset (radians) turns the model if it does not face the camera.
  model: { yawOffset: 0, scale: 1 },
  // Shown small on the start screen when a model is used (the model's license may require it)
  modelCredit: "Model: Makar from Wind Waker - The Legend Of Zelda by Jaspreet Singh, CC BY",

  // Leaf copter on its head: y = height as a fraction of the character image (0.9 = near the top),
  // width in marker units. enabled:false removes it. With a 3D model the copter is held in its hand on a stalk
  // (stalk = stalk length; hand = where the hand is, in the model's own units from the middle of its feet; the default fits the Makar model).
  propeller: { enabled: true, y: 0.9, width: 0.2, stalk: 0.12 /*, hand: [0.215, 0.198, -0.007] */ },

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

  // Saved on the phone: how many gifts have been received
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
      speaker: "Korok",
      dlgFound: "Yahaha! You found me!",
      itemTitle: "A little gift",
      itemDesc: "Something small that someone prepared for you... Open it to find out what it is!",
      itemBtn: "Receive",
      again: "Play again",
      openGift: "Open your little gift!",
      // The message accepts a little HTML: <b class="hl-red|hl-yellow|hl-cyan|hl-pink|hl-green">word</b> colours a word.
      message: '<b class="hl-red">Merry Christmas</b> my beautiful <b class="hl-yellow">little moon</b>, I wanted to bring a bit of this little world that <b class="hl-cyan">binds&nbsp;us</b> so much right in front of you and make it real.',
      signoff: '<b class="hl-pink">I love you</b>'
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
      speaker: "Kolog",
      dlgFound: "¡Yahaha! ¡Me encontraste!",
      itemTitle: "Un regalito",
      itemDesc: "Algo pequeño que alguien preparó para ti... ¡Ábrelo para descubrir qué es!",
      itemBtn: "Recibir",
      again: "Jugar otra vez",
      openGift: "¡Abre el regalito!",
      // The message accepts a little HTML: <b class="hl-red|hl-yellow|hl-cyan|hl-pink|hl-green">word</b> colours a word.
      message: '<b class="hl-red">Feliz navidad</b> mi <b class="hl-yellow">lunita</b> hermosa, quise brindar un poco de este mundito que <b class="hl-cyan">nos&nbsp;une</b> tanto al frente de ti y hacerlo realidad.',
      signoff: '<b class="hl-pink">Te amo</b>'
    }
  }
};
