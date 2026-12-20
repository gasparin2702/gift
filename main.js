/* Magnet-block puzzle in AR (marker based) with a no-camera fallback.
   Everything is in "marker units": 1 unit = width of the black marker square. */
(() => {
  const C = window.CONFIG;
  const T = C.TEXT[C.lang] || C.TEXT.en;
  const $ = (id) => document.getElementById(id);

  // ---------- layout constants ----------
  const CELL = 0.075;            // block size
  const ZC = 0.05;               // z of board centre row
  const BOARD = 2;               // board spans -2..2 in both directions
  const STATUE_Z = -0.30, STATUE_Y0 = 0.03;
  const LIM_I = 5, LIM_J_MIN = -3, LIM_J_MAX = 5;
  const REST_Y = CELL / 2, LIFT_Y = CELL / 2 + 0.05;
  const SPOTS = [[-4,-1],[-4,1],[-4,3],[4,-1],[4,1],[4,3],[-3,4],[-1,4],[1,4],[3,4]];

  const cellX = (i) => i * CELL;
  const cellZ = (j) => ZC + j * CELL;
  const key = (i, j) => i + "," + j;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

  // ---------- state ----------
  let renderer, scene, camera, world, mode = null;
  let source = null, arCtx = null, markerRoot = null;
  let everSeen = false, lostFor = 0;
  const clock = new THREE.Clock();
  let raf = 0;
  let blocks = [], occ = new Map();
  let held = null, grabOff = new THREE.Vector2(), ring;
  let phase = "idle";            // idle | play | celebrate | collect | done
  let ct = 0;                    // celebration clock
  let spirit = null, gold = null, glow = null, statueMats = [], boardTiles = [];
  const particles = [];
  const targetCells = [];
  C.pattern.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "X") targetCells.push([c - BOARD, r - BOARD]); }));
  const targetSet = new Set(targetCells.map(([i, j]) => key(i, j)));

  // ---------- audio ----------
  const sfx = { jingle: new Audio(C.assets.jingle), snap: new Audio(C.assets.snap) };
  sfx.jingle.preload = sfx.snap.preload = "auto";
  function unlockAudio() {
    Object.values(sfx).forEach((a) => {
      a.muted = true;
      const p = a.play();
      if (p && p.then) p.then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; });
    });
  }
  function playSnap() { try { const a = sfx.snap.cloneNode(); a.play().catch(() => {}); } catch (e) {} if (navigator.vibrate) navigator.vibrate(25); }
  function playJingle() { try { sfx.jingle.currentTime = 0; sfx.jingle.play().catch(() => {}); } catch (e) {} }

  // ---------- UI text ----------
  $("tTitle").textContent = T.title; $("tSub").textContent = T.sub;
  $("btnAR").textContent = T.startAR; $("btnDemo").textContent = T.startDemo;
  $("errDemo").textContent = T.playDemo; $("errRetry").textContent = T.retry;
  $("again").textContent = T.again;
  $("n").textContent = String(parseInt(localStorage.getItem(C.storageKey) || "0", 10) || 0);
  const hintEl = $("hintText");
  const setHint = (s) => { hintEl.textContent = s || ""; };
  if (/(FBAN|FBAV|Instagram|Line\/|WhatsApp|Messenger|MicroMessenger|Snapchat|TikTok|; wv\))/i.test(navigator.userAgent)) $("warn").textContent = T.inApp;
  if (!window.isSecureContext) $("warn").textContent = T.insecure;

  $("btnAR").onclick = () => { unlockAudio(); $("start").classList.add("hidden"); startAR(); };
  $("btnDemo").onclick = () => { unlockAudio(); $("start").classList.add("hidden"); startDemo(); };
  $("errDemo").onclick = () => { $("err").classList.add("hidden"); startDemo(); };
  $("errRetry").onclick = () => location.reload();
  $("reset").onclick = () => { if (world) resetPuzzle(); };
  $("again").onclick = () => resetPuzzle();

  // ---------- textures ----------
  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    return new THREE.CanvasTexture(c);
  }
  const leafTex = () => canvasTex(64, 64, (g) => {
    g.fillStyle = "#6fd15b"; g.beginPath(); g.moveTo(8, 56); g.quadraticCurveTo(8, 8, 56, 8); g.quadraticCurveTo(56, 56, 8, 56); g.fill();
    g.strokeStyle = "#2f8a3a"; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 54); g.lineTo(46, 18); g.stroke();
  });
  const starTex = () => canvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "#fff"); gr.addColorStop(.25, "#ffe27a"); gr.addColorStop(1, "rgba(255,200,40,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(32, 2); g.lineTo(37, 27); g.lineTo(62, 32); g.lineTo(37, 37); g.lineTo(32, 62); g.lineTo(27, 37); g.lineTo(2, 32); g.lineTo(27, 27); g.fill();
  });
  let LEAF, STAR;

  // ---------- three.js setup ----------
  function initRenderer(transparent) {
    cancelAnimationFrame(raf);
    if (renderer) renderer.dispose();
    if (source && source.domElement && source.domElement.srcObject) source.domElement.srcObject.getTracks().forEach((t) => t.stop());
    source = null; arCtx = null; markerRoot = null; world = null; held = null; phase = "idle";
    blocks = []; occ.clear(); statueMats = []; boardTiles = []; particles.length = 0;
    renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    scene = new THREE.Scene();
    LEAF = leafTex(); STAR = starTex();
    document.body.classList.toggle("demo", !transparent);
    document.body.classList.toggle("ar", transparent); document.documentElement.classList.toggle("ar-html", transparent);
  }

  function buildWorld() {
    world = new THREE.Group(); scene.add(world);
    world.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dl = new THREE.DirectionalLight(0xffffff, 0.55); dl.position.set(0.6, 1.2, 0.9); world.add(dl, dl.target);

    // soft disc under everything
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ color: 0x0a2016, transparent: true, opacity: 0.22, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; disc.renderOrder = 1; world.add(disc);

    // board tiles
    for (let i = -BOARD; i <= BOARD; i++) for (let j = -BOARD; j <= BOARD; j++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(CELL * 0.93, CELL * 0.93), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, depthWrite: false }));
      m.renderOrder = 2; m.rotation.x = -Math.PI / 2; m.position.set(cellX(i), 0.004, cellZ(j)); world.add(m); boardTiles.push(m);
    }

    // statue: pedestal + stone blocks
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcfc9b4, roughness: 0.9, metalness: 0.0 });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x5b5a4e });
    statueMats.push(stoneMat);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(CELL * 5.8, STATUE_Y0, CELL * 1.6), stoneMat);
    ped.position.set(0, STATUE_Y0 / 2, STATUE_Z); world.add(ped);
    const boxG = new THREE.BoxGeometry(CELL * 0.98, CELL * 0.98, CELL * 0.98);
    const edgesG = new THREE.EdgesGeometry(boxG);
    C.pattern.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== "X") return;
      const m = new THREE.Mesh(boxG, stoneMat);
      m.position.set(cellX(c - BOARD), STATUE_Y0 + (4 - r) * CELL + CELL / 2, STATUE_Z);
      m.add(new THREE.LineSegments(edgesG, edgeMat)); world.add(m);
    }));

    // magnet ring under held block
    ring = new THREE.Mesh(new THREE.RingGeometry(CELL * 0.55, CELL * 0.7, 32), new THREE.MeshBasicMaterial({ color: 0x4de1ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    ring.renderOrder = 3; ring.rotation.x = -Math.PI / 2; ring.position.y = 0.007; ring.visible = false; world.add(ring);

    // spirit (sprite anchored at its feet)
    const tex = new THREE.TextureLoader().load(C.assets.character);
    const sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    spirit = new THREE.Sprite(sm); spirit.center.set(0.5, 0.0); spirit.visible = false; spirit.renderOrder = 5;
    world.add(spirit);

    gold = makeGold(); gold.visible = false; world.add(gold);
    initPuzzle();
  }

  function makeGold() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffc928, metalness: 0.55, roughness: 0.28, emissive: 0x6b4a00, emissiveIntensity: 0.6 });
    [[0.055, 0.0, 1.0], [0.042, 0.055, 0.9], [0.028, 0.098, 0.85]].forEach(([r, y, sy]) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); s.scale.y = 0.62 * sy; s.position.y = y; g.add(s);
    });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 16), mat); tip.position.y = 0.14; tip.rotation.z = 0.35; g.add(tip);
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x2b1b00 });
    [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), eyeM); e.position.set(s * 0.02, 0.062, 0.04); g.add(e); });
    const glowMat = new THREE.SpriteMaterial({ map: starTex(), color: 0xffe27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    glow = new THREE.Sprite(glowMat); glow.scale.set(0.5, 0.5, 1); glow.position.y = 0.07; g.add(glow);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial()); hit.visible = false; hit.position.y = 0.07; hit.name = "goldhit"; g.add(hit);
    g.userData.hit = hit;
    return g;
  }

  // ---------- puzzle ----------
  const steelMat = () => new THREE.MeshStandardMaterial({ color: 0x8ea3b8, metalness: 0.35, roughness: 0.42, emissive: 0x000000 });
  const boxG = new THREE.BoxGeometry(CELL * 0.96, CELL * 0.96, CELL * 0.96);
  const edgesG = new THREE.EdgesGeometry(boxG);

  function makeBlock(i, j) {
    const obj = new THREE.Group();
    const mesh = new THREE.Mesh(boxG, steelMat());
    const edges = new THREE.LineSegments(edgesG, new THREE.LineBasicMaterial({ color: 0x22313f }));
    const hit = new THREE.Mesh(new THREE.BoxGeometry(CELL * 1.5, CELL * 1.5, CELL * 1.5), new THREE.MeshBasicMaterial()); hit.visible = false;
    obj.add(mesh, edges, hit);
    obj.position.set(cellX(i), REST_Y, cellZ(j));
    world.add(obj);
    const b = { obj, mesh, edges, hit, i, j, wob: Math.random() * 6 };
    hit.userData.block = b;
    occ.set(key(i, j), b);
    return b;
  }

  function initPuzzle() {
    blocks.forEach((b) => world.remove(b.obj)); blocks = []; occ.clear();
    const shuffled = targetCells.slice().sort(() => Math.random() - 0.5);
    const nLoose = clamp(C.looseBlocks, 1, targetCells.length);
    const loose = shuffled.slice(0, nLoose).map((c) => key(c[0], c[1]));
    const spots = SPOTS.slice().sort(() => Math.random() - 0.5);
    targetCells.forEach(([i, j]) => {
      if (loose.includes(key(i, j))) { const s = spots.pop(); blocks.push(makeBlock(s[0], s[1])); }
      else blocks.push(makeBlock(i, j));
    });
    statueMats.forEach((m) => m.emissive && m.emissive.set(0x000000));
  }

  function resetPuzzle() {
    phase = "play"; held = null; ring.visible = false;
    spirit.visible = false; gold.visible = false; gold.scale.set(1, 1, 1);
    particles.splice(0).forEach((p) => world.remove(p.m));
    $("card").classList.remove("show");
    initPuzzle();
    setHint(T.drag);
  }

  function checkWin() {
    for (const k of targetSet) if (!occ.has(k)) return false;
    let onBoard = 0;
    occ.forEach((b) => { if (Math.abs(b.i) <= BOARD && b.j >= -BOARD && b.j <= BOARD) onBoard++; });
    return onBoard === targetSet.size;
  }

  // ---------- input ----------
  const ndc = new THREE.Vector2();
  const tmpInv = new THREE.Matrix4();
  function rayFromEvent(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld();
    if (mode === "ar") camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const origin = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    const dir = new THREE.Vector3(ndc.x, ndc.y, 0.5).unproject(camera).sub(origin).normalize();
    return { origin, dir };
  }
  function groundHit(ray, y) {           // returns point in world-local coords
    world.updateMatrixWorld(true);
    tmpInv.copy(world.matrixWorld).invert();
    const o = ray.origin.clone().applyMatrix4(tmpInv);
    const d = ray.dir.clone().transformDirection(tmpInv);
    if (Math.abs(d.y) < 1e-5) return null;
    const t = (y - o.y) / d.y; if (t < 0) return null;
    return o.add(d.multiplyScalar(t));
  }

  function onDown(e) {
    if (!world || !world.visible) return;
    e.preventDefault();
    const ray = rayFromEvent(e);
    const rc = new THREE.Raycaster(ray.origin, ray.dir);
    if (phase === "collect") {
      const h = rc.intersectObject(gold.userData.hit, false);
      if (h.length) collectGold();
      return;
    }
    if (phase !== "play") return;
    const hits = rc.intersectObjects(blocks.map((b) => b.hit), false);
    if (!hits.length) return;
    held = hits[0].object.userData.block;
    occ.delete(key(held.i, held.j));
    const p = groundHit(ray, REST_Y);
    grabOff.set(p ? held.obj.position.x - p.x : 0, p ? held.obj.position.z - p.z : 0);
    renderer.domElement.setPointerCapture && renderer.domElement.setPointerCapture(e.pointerId);
    setHint("");
  }
  function onMove(e) {
    if (!held) return;
    e.preventDefault();
    const p = groundHit(rayFromEvent(e), REST_Y);
    if (!p) return;
    held.tx = clamp(p.x + grabOff.x, cellX(-LIM_I), cellX(LIM_I));
    held.tz = clamp(p.z + grabOff.y, cellZ(LIM_J_MIN), cellZ(LIM_J_MAX));
  }
  function onUp(e) {
    if (!held) return;
    const b = held; held = null; ring.visible = false;
    const x = b.tx !== undefined ? b.tx : b.obj.position.x, z = b.tz !== undefined ? b.tz : b.obj.position.z;
    let bi = clamp(Math.round(x / CELL), -LIM_I, LIM_I), bj = clamp(Math.round((z - ZC) / CELL), LIM_J_MIN, LIM_J_MAX);
    if (occ.has(key(bi, bj))) {         // nearest free cell
      let best = null, bd = 1e9;
      for (let di = -3; di <= 3; di++) for (let dj = -3; dj <= 3; dj++) {
        const ii = clamp(bi + di, -LIM_I, LIM_I), jj = clamp(bj + dj, LIM_J_MIN, LIM_J_MAX);
        if (occ.has(key(ii, jj))) continue;
        const d = (cellX(ii) - x) ** 2 + (cellZ(jj) - z) ** 2; if (d < bd) { bd = d; best = [ii, jj]; }
      }
      if (best) { bi = best[0]; bj = best[1]; }
    }
    b.i = bi; b.j = bj; b.tx = b.tz = undefined; occ.set(key(bi, bj), b);
    playSnap();
    if (checkWin()) startCelebration();
  }
  function bindInput() {
    const c = renderer.domElement;
    c.addEventListener("pointerdown", onDown, { passive: false });
    c.addEventListener("pointermove", onMove, { passive: false });
    c.addEventListener("pointerup", onUp); c.addEventListener("pointercancel", onUp);
  }

  // ---------- celebration ----------
  const SP_Z = cellZ(6) - 0.03;          // where the spirit hops (in front of the board)
  function startCelebration() {
    phase = "celebrate"; ct = 0; setHint(T.solved);
    spirit.visible = false; spirit.userData.popped = false; spirit.userData.jingle = false; spirit.userData.gold = false;
    burst(new THREE.Vector3(0, 0.05, SP_Z), 26);
  }
  function burst(pos, n) {
    for (let k = 0; k < n; k++) {
      const leaf = Math.random() < 0.55;
      const m = leaf
        ? new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ map: LEAF, transparent: true, side: THREE.DoubleSide, depthWrite: false }))
        : new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      if (!leaf) m.scale.set(0.06, 0.06, 1);
      m.position.copy(pos); world.add(m);
      const a = Math.random() * Math.PI * 2, s = 0.15 + Math.random() * 0.3;
      particles.push({ m, leaf, v: new THREE.Vector3(Math.cos(a) * s, 0.3 + Math.random() * 0.45, Math.sin(a) * s), spin: (Math.random() - 0.5) * 8, life: 1.3 + Math.random() * 0.8, age: 0 });
    }
  }

  function updateCelebration(dt) {
    ct += dt;
    // blocks flash gold
    const pulse = 0.5 + 0.5 * Math.sin(ct * 8);
    blocks.forEach((b) => { b.mesh.material.emissive.setRGB(0.5 * pulse, 0.35 * pulse, 0); b.mesh.material.color.lerp(new THREE.Color(0xffd54a), 0.04); });
    statueMats.forEach((m) => m.emissive.setRGB(0.3 * pulse, 0.22 * pulse, 0));

    if (ct > 0.45 && !spirit.userData.popped) { spirit.userData.popped = true; spirit.visible = true; spirit.userData.t0 = ct; }
    if (ct > 0.7 && !spirit.userData.jingle) { spirit.userData.jingle = true; playJingle(); }
    if (spirit.userData.popped) animateSpirit(ct - spirit.userData.t0);

    if (ct > 3.0 && !spirit.userData.gold) {
      spirit.userData.gold = true; gold.visible = true; gold.userData.t0 = ct;
      burst(new THREE.Vector3(spirit.position.x, 0.12, SP_Z), 18);
      phase = "collect"; setHint(T.tapGold);
    }
  }

  function animateSpirit(t) {
    const H = C.characterHeight * (512 / 429);           // image canvas height for the visible figure
    const pop = clamp(t / 0.55, 0, 1), sc = easeOutBack(pop);
    // hopping: A <-> B
    const A = 0.26, HOP = 0.62, PAUSE = 0.22, CYC = HOP + PAUSE;
    const th = Math.max(0, t - 0.6);
    const n = Math.floor(th / CYC), local = th - n * CYC;
    const dirR = n % 2 === 0;                            // moving left->right first
    const u = clamp(local / HOP, 0, 1);
    const xs = dirR ? -A : A, xe = dirR ? A : -A;
    const ease = u * u * (3 - 2 * u);
    let x, y, squash = 0, tilt = 0;
    if (t < 0.6) { x = -A; y = 0; }
    else if (local <= HOP) {
      x = xs + (xe - xs) * ease; y = 4 * 0.11 * u * (1 - u);
      squash = u < 0.12 ? -(1 - u / 0.12) * 0.0 : 0; tilt = (dirR ? -1 : 1) * Math.sin(u * Math.PI) * 0.22;
      squash = Math.sin(u * Math.PI) * -0.10;            // stretch while in the air
    } else {
      x = xe; y = 0; const k = (local - HOP) / PAUSE; squash = Math.sin(clamp(k, 0, 1) * Math.PI) * 0.22;   // squash on landing
    }
    // fresh hop start crouch
    if (t >= 0.6 && local <= HOP && u < 0.1) squash = Math.max(squash, (1 - u / 0.1) * 0.12);
    spirit.position.set(x, y + 0.012, SP_Z + (dirR ? 0 : 0));
    spirit.scale.set(H * sc * (1 + squash * 0.7), H * sc * (1 - squash), 1);
    spirit.material.rotation = tilt;
  }

  function updateGold(dt) {
    if (!gold.visible) return;
    const t = ct - gold.userData.t0;
    const tx = 0, ty = 0.36, tz = 0.12, GS = 1.4;
    if (t < 0.9) {            // toss from the spirit up to the hover spot
      const u = t / 0.9, sx = spirit.position.x;
      gold.position.set(sx + (tx - sx) * u, 0.1 + (ty - 0.1) * u + Math.sin(u * Math.PI) * 0.22, SP_Z + (tz - SP_Z) * u);
      const s = easeOutBack(Math.min(1, t / 0.4)) * GS; gold.scale.setScalar(s);
    } else {
      gold.position.set(tx, ty + Math.sin(t * 3) * 0.02, tz);
    }
    gold.rotation.y += dt * 2.2;
    glow.material.opacity = 0.6 + 0.3 * Math.sin(t * 6);
    glow.scale.setScalar(0.24 + 0.04 * Math.sin(t * 6));
    if (t >= 0.9) gold.scale.setScalar(GS * (1 + 0.04 * Math.sin(t * 5)));
    if (phase === "collect" && Math.random() < 0.15) burst(gold.position.clone().add(new THREE.Vector3(0, 0.06, 0)), 1);
  }

  function collectGold() {
    phase = "done"; setHint("");
    const n = (parseInt(localStorage.getItem(C.storageKey) || "0", 10) || 0) + 1;
    try { localStorage.setItem(C.storageKey, String(n)); } catch (e) {}
    gold.userData.collect = 0;
    burst(gold.position.clone(), 30);
    $("n").textContent = String(n);
    const el = $("count"); el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 300);
    $("cardMsg").textContent = T.message;
    setTimeout(() => $("card").classList.add("show"), 500);
  }

  function updateParticles(dt) {
    for (let k = particles.length - 1; k >= 0; k--) {
      const p = particles[k]; p.age += dt;
      if (p.age > p.life) { world.remove(p.m); particles.splice(k, 1); continue; }
      p.v.y -= 0.55 * dt; p.m.position.addScaledVector(p.v, dt);
      if (p.leaf) { p.m.rotation.x += p.spin * dt; p.m.rotation.z += p.spin * dt * 0.6; }
      const f = 1 - p.age / p.life; if (p.m.material.opacity !== undefined) p.m.material.opacity = Math.min(1, f * 2);
    }
  }

  // ---------- per-frame ----------
  function updateBlocks(dt, time) {
    blocks.forEach((b) => {
      const o = b.obj, isHeld = b === held;
      let tx = cellX(b.i), tz = cellZ(b.j), ty = REST_Y;
      if (isHeld) {
        tx = b.tx !== undefined ? b.tx : o.position.x; tz = b.tz !== undefined ? b.tz : o.position.z;
        ty = LIFT_Y + Math.sin(time * 6 + b.wob) * 0.006;
        ring.visible = true; ring.position.x = o.position.x; ring.position.z = o.position.z;
        ring.scale.setScalar(1 + 0.12 * Math.sin(time * 8));
      }
      const k = 1 - Math.pow(isHeld ? 0.0005 : 0.0001, dt);
      o.position.x += (tx - o.position.x) * k; o.position.z += (tz - o.position.z) * k; o.position.y += (ty - o.position.y) * k;
      o.rotation.z += ((isHeld ? Math.sin(time * 5 + b.wob) * 0.07 : 0) - o.rotation.z) * k;
      o.rotation.x += ((isHeld ? Math.cos(time * 4 + b.wob) * 0.07 : 0) - o.rotation.x) * k;
      if (phase === "play") {
        b.mesh.material.emissive.setRGB(isHeld ? 0.05 : 0, isHeld ? 0.45 : 0, isHeld ? 0.6 : 0);
        b.edges.material.color.set(isHeld ? 0x4de1ff : 0x22313f);
      }
    });
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
    if (mode === "ar") {
      if (source && source.ready && arCtx) arCtx.update(source.domElement);
      if (markerRoot.visible) {
        world.matrix.copy(markerRoot.matrix); world.matrixWorldNeedsUpdate = true;
        if (!everSeen) { everSeen = true; world.visible = true; resetPuzzle(); }
        lostFor = 0;
        if (phase === "play" && hintEl.textContent === T.lost) setHint(T.drag);
      } else if (everSeen) {
        lostFor += dt; if (lostFor > 0.8 && !held && phase === "play") setHint(T.lost);
      }
    } else {
      camera.position.x = Math.sin(time * 0.25) * 0.06; camera.lookAt(0, 0.04, 0.1);
    }
    if (world && world.visible) {
      updateBlocks(dt, time);
      if (phase === "celebrate" || phase === "collect") { updateCelebration(dt); updateGold(dt); }
      else if (phase === "done") { ct += dt; updateCelebration(dt); if (spirit.visible) animateSpirit(ct - spirit.userData.t0); updateGold(dt); collectAnim(dt); }
      updateParticles(dt);
    }
    renderer.render(scene, camera);
  }
  function collectAnim(dt) {
    if (gold.userData.collect === undefined) return;
    gold.userData.collect += dt; const u = Math.min(1, gold.userData.collect / 0.45);
    if (u >= 1) { gold.visible = false; gold.userData.collect = undefined; return; }
    gold.scale.setScalar(1.4 + u * 1.2); gold.position.y += dt * 0.5; glow.material.opacity = 1 - u;
  }

  // ---------- AR mode ----------
  function fitAR() {
    source.onResize(arCtx, renderer, camera);
    const cv = renderer.domElement;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(parseFloat(cv.style.width) || window.innerWidth, parseFloat(cv.style.height) || window.innerHeight, false);
  }

  function failCamera(err) {
    console.warn("camera error", err);
    $("errMsg").textContent = T.camDenied;
    $("err").classList.remove("hidden");
    setHint("");
  }

  function startAR() {
    mode = "ar"; initRenderer(true);
    camera = new THREE.Camera(); scene.add(camera);
    buildWorld(); world.matrixAutoUpdate = false; world.visible = false;
    markerRoot = new THREE.Group(); markerRoot.visible = false; scene.add(markerRoot);
    bindInput();
    setHint(T.allowCam);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { failCamera("no mediaDevices"); return; }
    const portrait = window.innerHeight > window.innerWidth;
    const SW = portrait ? 480 : 640, SH = portrait ? 640 : 480;
    source = new THREEx.ArToolkitSource({ sourceType: "webcam", sourceWidth: SW, sourceHeight: SH });
    source.init(() => {
      arCtx = new THREEx.ArToolkitContext({ cameraParametersUrl: C.assets.cameraParams, detectionMode: "mono", maxDetectionRate: 30, canvasWidth: SW, canvasHeight: SH });
      arCtx.init(() => {
        camera.projectionMatrix.copy(arCtx.getProjectionMatrix());
        new THREEx.ArMarkerControls(arCtx, markerRoot, { type: "pattern", patternUrl: C.assets.pattern, smooth: true, smoothCount: 6, minConfidence: 0.5 });
        fitAR(); setTimeout(fitAR, 400);
        if (!everSeen) setHint(T.findCard);
        window.addEventListener("resize", () => setTimeout(fitAR, 200));
        window.addEventListener("orientationchange", () => setTimeout(() => location.reload(), 500));
      });
    }, failCamera);
    clock.start(); frame();
    try { navigator.wakeLock && navigator.wakeLock.request("screen").catch(() => {}); } catch (e) {}
  }

  // ---------- no-camera mode ----------
  function fitDemo() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h); camera.aspect = w / h;
    const dist = 1.2 / Math.min(1, camera.aspect * 1.25);
    camera.position.set(0, 0.95 * dist, 1.1 * dist); camera.updateProjectionMatrix();
  }
  function startDemo() {
    mode = "demo"; initRenderer(false);
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.05, 20);
    buildWorld(); world.visible = true;
    // tabletop card
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load(C.assets.markerImg) }));
    card.rotation.x = -Math.PI / 2; card.position.y = -0.01; world.add(card);
    fitDemo(); window.addEventListener("resize", fitDemo);
    bindInput(); everSeen = true; resetPuzzle(); clock.start(); frame();
  }

  // for tests / debugging
  window.__puzzle = { get phase() { return phase; }, get blocks() { return blocks; }, get mode() { return mode; }, screen(i, j, y) { const v = new THREE.Vector3(cellX(i), y === undefined ? REST_Y : y, cellZ(j)); world.updateMatrixWorld(true); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); v.applyMatrix4(world.matrixWorld).project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }, goldScreen() { const v = gold.position.clone(); v.y += 0.07; world.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); v.applyMatrix4(world.matrixWorld).project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }, cellX, cellZ, startCelebration, targetCells, get occ() { return occ; } };
})();
