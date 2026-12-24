/* Forest diorama: everything is generated in code (no image files).
   Units are "marker widths" like in main.js. */
window.Decor = (() => {
  const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const R = rng(24122026);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const rr = (a, b) => a + R() * (b - a);
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function canvasTex(w, h, fn, repeat) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  function blob(g, x, y, r, color, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  const MOSS = ["#4f8a2f", "#6aa83a", "#3d7a30", "#86b94a"];

  // ---------- textures ----------
  function stoneTexture(mossAmt) {
    return canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#b4b29d"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { g.globalAlpha = 0.08; g.fillStyle = R() < 0.5 ? "#6e6c5c" : "#e2dfca"; g.fillRect(R() * w, R() * h, 2 + R() * 10, 2 + R() * 10); }
      g.globalAlpha = 1;
      const b = 10;
      g.fillStyle = "rgba(255,255,240,.45)"; g.fillRect(0, 0, w, b); g.fillRect(0, 0, b, h);
      g.fillStyle = "rgba(40,38,28,.38)"; g.fillRect(0, h - b, w, b); g.fillRect(w - b, 0, b, h);
      g.strokeStyle = "rgba(50,48,38,.75)"; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
      g.strokeStyle = "rgba(55,50,40,.55)"; g.lineWidth = 2;
      for (let k = 0; k < 2; k++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += rr(-30, 30); y += rr(8, 30); g.lineTo(x, y); } g.stroke(); }
      for (let k = 0; k < mossAmt; k++) {
        const side = Math.floor(R() * 4); let x = R() * w, y = R() * h;
        if (side === 0) y = rr(0, 40); else if (side === 1) y = rr(h - 40, h); else if (side === 2) x = rr(0, 40); else x = rr(w - 40, w);
        blob(g, x, y, rr(18, 52), pick(MOSS), rr(0.55, 0.95));
      }
      for (let k = 0; k < mossAmt * 6; k++) { g.fillStyle = pick(MOSS); g.globalAlpha = 0.7; g.fillRect(R() * w, R() * h, 2, 2); } g.globalAlpha = 1;
    });
  }

  function blockTextures() {
    const map = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#37424b"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { g.globalAlpha = 0.06; g.fillStyle = R() < 0.5 ? "#000" : "#fff"; g.fillRect(R() * w, 0, 1 + R() * 2, h); } g.globalAlpha = 1;
      const b = 22, poly = (c, pts) => { g.fillStyle = c; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.fill(); };
      poly("#7b8b97", [[0, 0], [w, 0], [w - b, b], [b, b]]); poly("#62727e", [[0, 0], [b, b], [b, h - b], [0, h]]);
      poly("#232c33", [[0, h], [b, h - b], [w - b, h - b], [w, h]]); poly("#2c363e", [[w, 0], [w, h], [w - b, h - b], [w - b, b]]);
      g.fillStyle = "#2b353d"; g.fillRect(44, 44, w - 88, h - 88); g.strokeStyle = "#141a1f"; g.lineWidth = 4; g.strokeRect(44, 44, w - 88, h - 88);
      g.fillStyle = "#222b32"; g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.fill(); g.strokeStyle = "#8a6a30"; g.lineWidth = 5; g.stroke();
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([cx, cy]) => {
        const x = cx ? w : 0, y = cy ? h : 0, sx = cx ? -1 : 1, sy = cy ? -1 : 1;
        g.fillStyle = "#a8803c"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * 78, y); g.lineTo(x, y + sy * 78); g.fill();
        g.strokeStyle = "#5c4420"; g.lineWidth = 3; g.stroke();
        g.fillStyle = "#e8cf8a"; g.beginPath(); g.arc(x + sx * 26, y + sy * 26, 6, 0, 7); g.fill();
      });
      for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(120,70,30,.18)"; g.fillRect(R() * w, R() * h, 3 + R() * 8, 2); }   // a little rust
    });
    const emi = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#fff"; g.lineWidth = 6; g.lineCap = "round";
      g.strokeRect(80, 80, w - 160, h - 160);
      g.beginPath(); g.arc(w / 2, h / 2, 24, 0, 7); g.stroke();
      [[w / 2, 80, w / 2, h / 2 - 24], [w / 2, h - 80, w / 2, h / 2 + 24], [80, h / 2, w / 2 - 24, h / 2], [w - 80, h / 2, w / 2 + 24, h / 2]].forEach(([a, b2, c, d]) => { g.beginPath(); g.moveTo(a, b2); g.lineTo(c, d); g.stroke(); });
      g.fillStyle = "#fff"; [[80, 80], [w - 80, 80], [80, h - 80], [w - 80, h - 80]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); });
    });
    return { map, emi };
  }

  function groundTexture(edge) {
    return canvasTex(1024, 1024, (g, w, h) => {
      g.fillStyle = "#5d9a3c"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) blob(g, R() * w, R() * h, rr(30, 120), pick(["#6cab45", "#4e8a35", "#79b84a", "#548f38", "#8cc552"]), rr(0.22, 0.5));
      for (let i = 0; i < 7000; i++) { g.fillStyle = pick(["#3f7a2c", "#78b64a", "#a0d060", "#3b6e2a"]); g.globalAlpha = 0.5; g.fillRect(R() * w, R() * h, 2, 3 + R() * 3); } g.globalAlpha = 1;
      if (!edge) return;
      const gr = g.createRadialGradient(w / 2, h / 2, w * 0.43, w / 2, h / 2, w * 0.5);
      gr.addColorStop(0, "rgba(110,80,40,0)"); gr.addColorStop(1, "rgba(110,80,40,1)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
  }

  function plazaTexture() {
    const N = 7;
    return canvasTex(1024, 1024, (g, w, h) => {
      const cs = w / N;
      g.fillStyle = "#454a3d"; g.fillRect(0, 0, w, h);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const inner = i >= 1 && i <= 5 && j >= 1 && j <= 5, x = i * cs, y = j * cs, m = inner ? 7 : 4;
        g.fillStyle = inner ? pick(["#6d7464", "#737a69", "#686f60"]) : pick(["#8f9380", "#98998a", "#868a78"]);
        g.fillRect(x + m, y + m, cs - 2 * m, cs - 2 * m);
        for (let k = 0; k < 40; k++) { g.globalAlpha = 0.09; g.fillStyle = R() < 0.5 ? "#222" : "#fff"; g.fillRect(x + m + R() * cs, y + m + R() * cs, 3 + R() * 14, 3 + R() * 14); } g.globalAlpha = 1;
        g.fillStyle = "rgba(255,255,240,.28)"; g.fillRect(x + m, y + m, cs - 2 * m, 4); g.fillRect(x + m, y + m, 4, cs - 2 * m);
        g.fillStyle = "rgba(20,24,16,.35)"; g.fillRect(x + m, y + cs - m - 4, cs - 2 * m, 4); g.fillRect(x + cs - m - 4, y + m, 4, cs - 2 * m);
        if (inner) { g.strokeStyle = "rgba(77,225,255,.18)"; g.lineWidth = 3; g.strokeRect(x + cs * 0.3, y + cs * 0.3, cs * 0.4, cs * 0.4); }
        const mc = inner ? 2 : 5;
        for (let k = 0; k < mc; k++) blob(g, x + (R() < 0.5 ? 0 : cs) + rr(-12, 12), y + (R() < 0.5 ? 0 : cs) + rr(-12, 12), rr(14, 40), pick(MOSS), rr(0.5, 0.9));
      }
    });
  }

  function dirtTexture() {
    return canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = "#6b4a2f"; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) { g.fillStyle = pick(["#5a3d26", "#7a5636", "#4d3320"]); g.globalAlpha = 0.5; g.fillRect(0, R() * h, w, 3 + R() * 9); } g.globalAlpha = 1;
      for (let i = 0; i < 60; i++) { g.fillStyle = pick(["#8a8a80", "#6f6f66", "#9b9b90"]); g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 7, 2 + R() * 4, 0, 0, 7); g.fill(); }
      const gr = g.createLinearGradient(0, 0, 0, h * 0.28); gr.addColorStop(0, "rgba(90,150,60,1)"); gr.addColorStop(1, "rgba(90,150,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, [8, 1]);
  }

  const flowerTex = () => canvasTex(64, 64, (g) => {
    g.fillStyle = "#fff"; for (let k = 0; k < 5; k++) { g.save(); g.translate(32, 32); g.rotate(k * Math.PI * 2 / 5); g.beginPath(); g.ellipse(0, -15, 8, 15, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = "#ffe066"; g.beginPath(); g.arc(32, 32, 7, 0, 7); g.fill();
  });
  const glowTex = () => canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const beamTex = () => canvasTex(32, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,244,190,.0)"); gr.addColorStop(0.25, "rgba(255,244,190,.9)"); gr.addColorStop(1, "rgba(255,244,190,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, "rgba(0,0,0,1)"); e.addColorStop(0.5, "rgba(0,0,0,0)"); e.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = e; g.fillRect(0, 0, w, h); });
  const mushTex = () => canvasTex(128, 64, (g, w, h) => { g.fillStyle = "#d2483f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(R() * w, 8 + R() * (h - 8), 3 + R() * 5, 0, 7); g.fill(); } });
  const blobTex = () => canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

  // ---------- geometry helpers ----------
  function grassClump() {          // three crossed blades
    const pos = [], uv = [];
    for (let b = 0; b < 3; b++) {
      const a = b * Math.PI / 3 + rr(-0.2, 0.2), cx = Math.cos(a), sz = Math.sin(a), w = 0.0055, lean = rr(-0.25, 0.25);
      const v = [[-w, 0, 0], [w, 0, 0], [lean, 1, 0.1 * lean]];
      v.forEach(([x, y, z]) => { pos.push(x * cx - z * sz, y, x * sz + z * cx); uv.push(0, y); });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    return g;
  }
  function makeTree(h, hue) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * h, 0.02 * h, 0.18 * h, 6), new THREE.MeshStandardMaterial({ color: 0x5b3f26, roughness: 1 }));
    trunk.position.y = 0.09 * h; trunk.castShadow = true; g.add(trunk);
    const cols = hue === 1 ? [0x2f7a3c, 0x3c8f44, 0x4da24f] : [0x2a6e44, 0x34844c, 0x449a58];
    [[0.2, 0.1], [0.28, 0.078], [0.35, 0.052]].forEach(([y, r], k) => {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r * h * 1.1, 0), new THREE.MeshStandardMaterial({ color: cols[k], flatShading: true, roughness: 1 }));
      c.position.set(rr(-0.01, 0.01) * h, y * h, rr(-0.01, 0.01) * h); c.scale.y = 0.85; c.rotation.y = R() * 3; c.castShadow = true; g.add(c);
    });
    return g;
  }
  function makeMushroom(s) {
    const g = new THREE.Group();
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006 * s, 0.009 * s, 0.03 * s, 8), new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.9 }));
    st.position.y = 0.015 * s; g.add(st);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.02 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: mushTex(), roughness: 0.7 }));
    cap.position.y = 0.028 * s; cap.scale.y = 0.75; cap.castShadow = true; g.add(cap);
    return g;
  }

  // ---------- main builder ----------
  function build(o) {
    const { world, scene, demo, quality, leafTex, CELL, ZC, STATUE_Z, STATUE_Y0, renderer } = o;
    const high = quality !== "low";
    const out = { mats: {}, blobMesh: null };
    const mats = out.mats;

    // light
    world.add(new THREE.AmbientLight(0xcfe9cf, 0.62));
    const sun = new THREE.DirectionalLight(0xfff0c8, 0.85); sun.position.set(0.6, 1.2, 0.8); world.add(sun, sun.target);
    if (high && renderer) {
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
      const c = sun.shadow.camera; c.left = -0.75; c.right = 0.75; c.top = 0.75; c.bottom = -0.75; c.near = 0.2; c.far = 3.2; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.004;
    }
    out.sun = sun;

    // materials
    mats.stoneSet = [4, 8, 12].map((n) => new THREE.MeshStandardMaterial({ map: stoneTexture(n), roughness: 0.95 }));
    mats.stone = mats.stoneSet[0];
    mats.pedestal = new THREE.MeshStandardMaterial({ map: stoneTexture(14), roughness: 0.95 });
    const bt = blockTextures();
    mats.makeBlock = () => new THREE.MeshStandardMaterial({ map: bt.map, emissiveMap: bt.emi, emissive: new THREE.Color(0x4de1ff), emissiveIntensity: 0.3, metalness: 0.25, roughness: 0.5 });

    // island: grass top, dirt rim, hanging cone
    const island = new THREE.Group(); world.add(island); out.island = island;
    const ground = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), new THREE.MeshStandardMaterial({ map: groundTexture(!demo), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; island.add(ground);
    const dirt = new THREE.MeshStandardMaterial({ map: dirtTexture(), roughness: 1, side: THREE.DoubleSide });
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.07, 64, 1, true), dirt); rim.position.y = -0.035; island.add(rim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.3, 32, 1, true), dirt); cone.rotation.x = Math.PI; cone.position.y = -0.22; island.add(cone);
    if (demo) island.remove(rim), island.remove(cone);

    // stone plaza (flat, flush with the grass)
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(CELL * 7, CELL * 7), new THREE.MeshStandardMaterial({ map: plazaTexture(), roughness: 1 }));
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.001, ZC); plaza.receiveShadow = true; world.add(plaza);

    // grass clumps (instanced, swaying in the shader)
    const grassMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: "varying float vH; varying vec3 vC; uniform float uTime;\nvoid main(){ vH = position.y; vC = vec3(0.4,0.7,0.3);\n#ifdef USE_INSTANCING_COLOR\n vC = instanceColor;\n#endif\n vec4 wp = instanceMatrix * vec4(position,1.0); float sw = sin(uTime*1.7 + wp.x*9.0 + wp.z*7.0) * 0.02 * vH * vH; wp.x += sw; wp.z += sw*0.6; gl_Position = projectionMatrix * modelViewMatrix * wp; }",
      fragmentShader: "varying float vH; varying vec3 vC; void main(){ gl_FragColor = vec4(mix(vC*0.42, vC*1.3, vH), 1.0); }"
    });
    const nClump = high ? 900 : 380, nFar = demo ? (high ? 700 : 250) : 0;
    const grass = new THREE.InstancedMesh(grassClump(), grassMat, nClump + nFar); grass.frustumCulled = false;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    const greens = [0x4f9a35, 0x6fb53f, 0x3f8a3a, 0x86c24a, 0x5aa83c];
    const blocked = (x, z) => (Math.abs(x) < 0.285 && Math.abs(z - ZC) < 0.285) || (Math.abs(x) < 0.27 && z > STATUE_Z - 0.09 && z < STATUE_Z + 0.09) || ((x - 0.25) ** 2 + (z - 0.38) ** 2 < 0.011);
    let gi = 0;
    function placeGrass(rMin, rMax, tall) {
      for (let t = 0; t < 40; t++) {
        const a = R() * 6.2832, r = rMin + Math.sqrt(R()) * (rMax - rMin), x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (!demo && r > 0.59) continue; if (blocked(x, z)) continue;
        const h = (tall ? 0.07 : 0.03) + 0.075 * sstep(0.4, 0.6, r) + rr(0, 0.025), w = rr(0.8, 1.5);
        e.set(0, R() * 6.28, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(w, h, w));
        grass.setMatrixAt(gi, m4); col.setHex(pick(greens)); grass.setColorAt(gi, col); gi++; return;
      }
      m4.compose(new THREE.Vector3(0, -5, 0), q, new THREE.Vector3(0.001, 0.001, 0.001)); grass.setMatrixAt(gi, m4); col.setHex(0x4f9a35); grass.setColorAt(gi, col); gi++;
    }
    for (let i = 0; i < nClump; i++) placeGrass(0, 0.6, false);
    for (let i = 0; i < nFar; i++) placeGrass(0.62, 2.6, true);
    // dense tufts around the statue base
    world.add(grass); out.grass = grass; out.grassUsed = () => gi;

    // flowers
    {
      const n = high ? 90 : 40, p = new Float32Array(n * 3), c = new Float32Array(n * 3), cols = [0xffffff, 0xffe066, 0xff8fb1, 0x9ec9ff, 0xffb86b];
      for (let i = 0; i < n; i++) {
        let x, z, tries = 0; do { const a = R() * 6.28, r = Math.sqrt(R()) * 0.58; x = Math.cos(a) * r; z = Math.sin(a) * r; tries++; } while (blocked(x, z) && !(Math.abs(z - STATUE_Z) < 0.1 && Math.abs(x) < 0.3 && R() < 0.5) && tries < 30);
        p.set([x, 0.03 + rr(0, 0.05), z], i * 3); col.setHex(pick(cols)); c.set([col.r, col.g, col.b], i * 3);
      }
      const gm = new THREE.BufferGeometry(); gm.setAttribute("position", new THREE.BufferAttribute(p, 3)); gm.setAttribute("color", new THREE.BufferAttribute(c, 3));
      const fl = new THREE.Points(gm, new THREE.PointsMaterial({ size: 0.03, map: flowerTex(), vertexColors: true, alphaTest: 0.4, transparent: true })); fl.frustumCulled = false; world.add(fl);
    }

    // rocks and mushrooms
    const rockMat = new THREE.MeshStandardMaterial({ map: stoneTexture(10), roughness: 1, flatShading: true });
    for (let i = 0; i < 8; i++) {
      const a = R() * 6.28, r = rr(0.3, 0.56), x = Math.cos(a) * r, z = Math.sin(a) * r; if (blocked(x, z)) continue;
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(rr(0.018, 0.04), 0), rockMat); m.position.set(x, 0.01, z); m.scale.y = 0.6; m.rotation.set(R() * 3, R() * 3, R() * 3); m.castShadow = high; m.receiveShadow = true; world.add(m);
    }
    [[-0.3, -0.2, 1.1], [-0.34, -0.24, 0.8], [0.33, -0.3, 1], [0.37, -0.26, 0.7], [-0.4, 0.3, 0.9], [0.42, 0.18, 0.8], [-0.12, -0.42, 0.9]].forEach(([x, z, s]) => { const m = makeMushroom(s * 1.2); m.position.set(x, 0, z); m.rotation.y = R() * 6; world.add(m); });

    // trees and bushes
    const treeSpots = demo ? [] : [[-0.5, -0.4, 1.25, 1], [0.52, -0.38, 1.4, 2], [-0.25, -0.56, 1.7, 2], [0.22, -0.55, 1.5, 1], [-0.57, -0.02, 1.0, 1], [0.57, 0.0, 1.1, 2]];
    treeSpots.forEach(([x, z, s, hue]) => { const t = makeTree(s, hue); t.position.set(x, 0, z); t.rotation.y = R() * 6; world.add(t); });
    for (let i = 0; i < 7; i++) {
      const a = rr(0.3, 2.9) + (i % 2 ? Math.PI : 0), r = rr(0.5, 0.58), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!demo && z < -0.35) continue; if (blocked(x, z)) continue;
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(0.03, 0.05), 1), new THREE.MeshStandardMaterial({ color: pick([0x3f8a3a, 0x4f9a3a, 0x357a36]), flatShading: true, roughness: 1 }));
      b.position.set(x, 0.02, z); b.scale.y = 0.8; b.castShadow = high; world.add(b);
    }
    if (demo) {   // meadow and a ring of big trees for the no-camera mode
      const mead = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: groundTexture(false), roughness: 1 }));
      mead.material.map.repeat.set(7, 7); mead.material.map.wrapS = mead.material.map.wrapT = THREE.RepeatWrapping; mead.material.map.needsUpdate = true;
      mead.rotation.x = -Math.PI / 2; mead.position.y = -0.006; mead.receiveShadow = true; world.add(mead);
      for (let i = 0; i < 26; i++) { const a = -0.1 - R() * 3.0, r = rr(1.9, 4.0), t = makeTree(rr(5, 10), 1 + (i % 2)); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 0.2); t.rotation.y = R() * 6; world.add(t); }
      for (let i = 0; i < 8; i++) { const a = R() * 6.28, r = rr(1.2, 3); const t = makeTree(rr(2.5, 4), 2); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r + 0.5); world.add(t); }
      scene.fog = new THREE.Fog(0xcfe8c8, 2.6, 7.5);
    }

    // light beams, fireflies, falling leaves
    const beams = [];
    if (high) {
      const bt2 = beamTex();
      [[-0.12, -0.2, 0.28], [0.18, -0.12, 0.2], [0.05, 0.2, 0.16]].forEach(([x, z, w]) => {
        const g = new THREE.Group();
        for (let k = 0; k < 2; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.8), new THREE.MeshBasicMaterial({ map: bt2, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); p.rotation.y = k * Math.PI / 2; p.renderOrder = 9; g.add(p); }
        g.position.set(x + 0.2, 0.4, z - 0.15); g.rotation.z = -0.35; g.rotation.x = -0.15; world.add(g); beams.push(g);
      });
    }
    const FF = high ? 40 : 18, ffPos = new Float32Array(FF * 3), ffCol = new Float32Array(FF * 3), ffBase = [];
    for (let i = 0; i < FF; i++) ffBase.push([rr(-0.6, 0.6), rr(0.06, 0.55), rr(-0.55, 0.6), R() * 6, rr(0.4, 1.2)]);
    const ffGeo = new THREE.BufferGeometry(); ffGeo.setAttribute("position", new THREE.BufferAttribute(ffPos, 3)); ffGeo.setAttribute("color", new THREE.BufferAttribute(ffCol, 3));
    const ff = new THREE.Points(ffGeo, new THREE.PointsMaterial({ size: 0.03, map: glowTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); ff.frustumCulled = false; ff.renderOrder = 8; world.add(ff);
    const leaves = [];
    if (high) for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.035), new THREE.MeshBasicMaterial({ map: leafTex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      m.userData = { x: rr(-0.5, 0.5), z: rr(-0.4, 0.55), y: rr(0.05, 0.6), s: rr(0.04, 0.09), ph: R() * 6 }; world.add(m); leaves.push(m);
    }

    // soft shadow under the flying spirit
    const blobMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false }));
    blobMesh.rotation.x = -Math.PI / 2; blobMesh.position.y = 0.009; blobMesh.renderOrder = 4; blobMesh.visible = false; world.add(blobMesh); out.blobMesh = blobMesh;

    // moss and tufts on the statue (called by main.js once the statue exists)
    out.decorateStatue = (cubes, ped) => {
      const spots = [], half = CELL / 2;
      cubes.forEach((m) => {
        const exposed = !cubes.some((n) => n !== m && Math.abs(n.position.x - m.position.x) < 1e-3 && Math.abs(n.position.z - m.position.z) < 1e-3 && Math.abs(n.position.y - (m.position.y + CELL)) < 1e-3);
        if (exposed) for (let k = 0; k < 2; k++) if (R() < 0.75) spots.push([m.position.x + rr(-half * 0.8, half * 0.8), m.position.y + half, m.position.z + rr(-half * 0.8, half * 0.8), rr(0.012, 0.022)]);
        if (R() < 0.35) spots.push([m.position.x + rr(-half, half), m.position.y + rr(-half, half), m.position.z + half, rr(0.008, 0.014)]);   // clinging to the front face
      });
      for (let k = 0; k < 16; k++) spots.push([rr(-0.22, 0.22), STATUE_Y0, STATUE_Z + rr(-0.05, 0.06), rr(0.012, 0.024)]);
      const mm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), spots.length);
      spots.forEach(([x, y, z, r], i) => { m4.compose(new THREE.Vector3(x, y, z), q.identity(), new THREE.Vector3(r, r * 0.38, r * rr(0.8, 1.2))); mm.setMatrixAt(i, m4); col.setHex(pick([0x4f8a2f, 0x6aa83a, 0x3d7a30, 0x86b94a])); mm.setColorAt(i, col); });
      mm.castShadow = false; world.add(mm);
      // little grass and flowers at the base
      const baseG = new THREE.InstancedMesh(grassClump(), grassMat, 40); baseG.frustumCulled = false;
      for (let i = 0; i < 40; i++) { e.set(0, R() * 6, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(rr(-0.25, 0.25), 0, STATUE_Z + rr(0.07, 0.11)), q, new THREE.Vector3(1.2, rr(0.04, 0.08), 1.2)); baseG.setMatrixAt(i, m4); col.setHex(pick(greens)); baseG.setColorAt(i, col); }
      world.add(baseG);
    };

    out.update = (dt, time) => {
      grassMat.uniforms.uTime.value = time;
      for (let i = 0; i < FF; i++) {
        const b = ffBase[i], t = time * 0.35 * b[4] + b[3];
        ffPos[i * 3] = b[0] + Math.sin(t * 1.3) * 0.06; ffPos[i * 3 + 1] = b[1] + Math.sin(t * 0.9) * 0.05; ffPos[i * 3 + 2] = b[2] + Math.cos(t * 1.1) * 0.06;
        const tw = 0.35 + 0.65 * Math.max(0, Math.sin(time * 1.6 * b[4] + b[3] * 3)); ffCol[i * 3] = 0.85 * tw; ffCol[i * 3 + 1] = 1.0 * tw; ffCol[i * 3 + 2] = 0.45 * tw;
      }
      ffGeo.attributes.position.needsUpdate = true; ffGeo.attributes.color.needsUpdate = true;
      beams.forEach((b, i) => b.children.forEach((p) => { p.material.opacity = 0.09 + 0.045 * Math.sin(time * 0.7 + i * 2); }));
      leaves.forEach((m) => { const u = m.userData; u.y -= u.s * dt; if (u.y < 0.01) { u.y = 0.6; u.x = rr(-0.5, 0.5); u.z = rr(-0.4, 0.55); } m.position.set(u.x + Math.sin(time * 0.8 + u.ph) * 0.05, u.y, u.z + Math.cos(time * 0.6 + u.ph) * 0.04); m.rotation.set(time * 1.4 + u.ph, time * 1.1, time * 0.9 + u.ph); });
    };
    return out;
  }
  return { build };
})();
