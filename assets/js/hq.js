// HIRE HQ: the payroll office at night. Fees trickle into the payroll machine, the dial counts to the next
// 5-minute slot, and on every slot USDC coins arc out to every desk. Built from primitives, no models.
import * as THREE from '/assets/vendor/three.module.min.js';

const H = window.HIRE || {};
const cv = document.getElementById('hq');
const hero = cv && cv.closest('.hero');
let gl = null;
try { gl = cv && (cv.getContext('webgl2') || cv.getContext('webgl')); } catch (e) {}
if (!cv || !gl) { if (hero) hero.classList.add('nogl'); }
else Promise.race([Promise.all([document.fonts.load('600 38px Plex'), document.fonts.load('700 60px Inter')]), new Promise(r => setTimeout(r, 1500))]).then(start, start);

function start() {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, context: gl, antialias: true });
  renderer.setClearColor(0x0B0D12, 1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0B0D12, 64, 104);

  // ---------- camera: orthographic, turned toward the window wall, offset right on wide screens ----------
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 220);
  let W = 1, Hh = 1, VIEW = 30, shift = 0, oyK = 0, intro = 0, AZ = Math.PI / 4;
  const target = new THREE.Vector3(0, 1.2, 0);
  function resize() {
    const r = cv.getBoundingClientRect(); W = Math.max(1, r.width); Hh = Math.max(1, r.height);
    const mobile = W < 860, a = W / Hh;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.setSize(W, Hh, false);
    VIEW = mobile ? 28 : Math.min(30, Math.max(19.5, 39 / a));
    shift = mobile ? 0 : W * 0.24;
    oyK = mobile ? -0.1 : 0.1;
    AZ = Math.PI / 4 + (mobile ? 0.16 : 0.28);
    project();
  }
  let spS = 0;
  function project() {
    const z = 1 + (1 - intro) * 0.65 + spS * 0.38, a = W / Hh, h = VIEW * z, w = h * a, sx = shift / W * w, oy = h * oyK;
    cam.left = -w / 2 - sx; cam.right = w / 2 - sx; cam.top = h / 2 + oy; cam.bottom = -h / 2 + oy;
    cam.updateProjectionMatrix();
  }

  // ---------- light ----------
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x0b0d12, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.25);
  sun.position.set(11, 26, 15); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 80 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x8fa8ff, 0.5); fill.position.set(-16, 10, -6); scene.add(fill);

  // ---------- materials ----------
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, ...o });
  const M = {
    deskTop: std(0xE9EDF4), deskLeg: std(0x1B2030), mon: std(0x10131B, { roughness: .5 }), chair: std(0x2A3142),
    head: std(0xCDD3DE), tie: std(0x2A5BFF), blue: std(0x2A5BFF, { roughness: .55 }), blueDark: std(0x1F45C9, { roughness: .6 }),
    white: std(0xF3F5F9), slabSide: std(0x0D1017), wall: std(0x171C28, { roughness: .92 }), cap: std(0x2E3647, { roughness: .85 }),
    frame: std(0x2A3142, { roughness: .6 }), sill: std(0xC9CFDB), leaf: std(0x2F7A55, { roughness: .9, flatShading: true }),
    leaf2: std(0x3E9466, { roughness: .9, flatShading: true }), soil: std(0x2A2420), cab: std(0x262E40, { roughness: .7 }), cabD: std(0x30394E, { roughness: .7 }),
  };
  const SHIRT = { INTERN: std(0xF2F4F8), ASSOCIATE: std(0xF2F4F8), ANALYST: std(0xE4EAF7), MANAGER: std(0xCFDBFF), DIRECTOR: std(0xB3C5FF), VP: std(0x9DB4FF), CEO: std(0x1B2030) };
  const boxM = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return o; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const markPath = (x, s, cx, cy, col) => {
    x.save(); x.translate(cx, cy); x.scale(s, s); x.translate(-500, -500); x.fillStyle = col;
    x.fillRect(300, 240, 110, 520);
    x.beginPath(); x.moveTo(300, 560); x.arc(500, 560, 200, Math.PI, 0); x.lineTo(700, 760); x.lineTo(590, 760); x.lineTo(590, 560); x.arc(500, 560, 90, 0, Math.PI, true); x.closePath(); x.fill();
    x.beginPath(); x.arc(645, 296, 56, 0, Math.PI * 2); x.fill(); x.restore();
  };

  // ---------- the room: a floor slab, two back walls, windows onto the city ----------
  const ROOM = 13, WH = 5.2, WT = 0.45, RING = 8.2;
  const floorTex = canvasTex(1024, 1024, x => {
    const U = 1024 / (ROOM * 2), C0 = 512;
    x.fillStyle = '#10131B'; x.fillRect(0, 0, 1024, 1024);
    x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2;
    for (let i = 0; i <= ROOM * 2; i++) { const p = i * U; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 1024); x.moveTo(0, p); x.lineTo(1024, p); x.stroke(); }
    x.fillStyle = '#151A27'; x.beginPath(); x.arc(C0, C0, 10.8 * U, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#232B3E'; x.lineWidth = 5; x.stroke();
    x.strokeStyle = 'rgba(76,119,255,.24)'; x.lineWidth = 3; x.setLineDash([10, 12]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + Math.PI / 12; x.beginPath(); x.moveTo(C0 + Math.cos(a) * 2.7 * U, C0 + Math.sin(a) * 2.7 * U); x.lineTo(C0 + Math.cos(a) * 7.0 * U, C0 + Math.sin(a) * 7.0 * U); x.stroke(); }
    x.setLineDash([]); x.strokeStyle = 'rgba(76,119,255,.3)'; x.lineWidth = 3; x.beginPath(); x.arc(C0, C0, 2.7 * U, 0, Math.PI * 2); x.stroke();
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(ROOM * 2, 0.7, ROOM * 2), [M.slabSide, M.slabSide, std(0xffffff, { map: floorTex }), M.slabSide, M.slabSide, M.slabSide]);
  slab.position.y = -0.35; slab.receiveShadow = true; scene.add(slab);

  const WM = [M.wall, M.wall, M.cap, M.wall, M.wall, M.wall], WEND = [M.cap, M.wall, M.cap, M.wall, M.wall, M.wall];
  const part = (w, h, d, x, y, z, m = WM) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const WIN = [[-6.3, -4.1], [-3.5, -1.3], [-0.7, 1.5]], S0 = 1.0, S1 = 4.0, zW = -ROOM - WT / 2;
  let px = -ROOM - WT;
  for (const [a, b] of WIN) {
    part(a - px, WH, WT, (px + a) / 2, WH / 2, zW);
    part(b - a, S0, WT, (a + b) / 2, S0 / 2, zW);
    part(b - a, WH - S1, WT, (a + b) / 2, (S1 + WH) / 2, zW);
    part(b - a + 0.2, 0.09, WT + 0.24, (a + b) / 2, S0 + 0.045, zW + 0.08, M.sill);
    part(0.08, S1 - S0, 0.1, (a + b) / 2, (S0 + S1) / 2, zW, M.frame);
    part(b - a, 0.08, 0.1, (a + b) / 2, S0 + (S1 - S0) * 0.7, zW, M.frame);
    px = b;
  }
  part(ROOM - px, WH, WT, (px + ROOM) / 2, WH / 2, zW, WEND);
  part(WT, WH, ROOM * 2, -ROOM - WT / 2, WH / 2, 0, [M.wall, M.wall, M.cap, M.wall, M.cap, M.wall]);
  // skirting in brand blue along both walls
  part(ROOM * 2, 0.16, 0.05, 0, 0.08, -ROOM + 0.025, M.blueDark);
  part(0.05, 0.16, ROOM * 2, -ROOM + 0.025, 0.08, 0, M.blueDark);

  // the city outside: three layers of towers, some windows switch on and off
  const CW = 2048, CH = 576;
  const city = (() => {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#0C1120'; x.fillRect(0, 0, CW, CH);
    x.fillStyle = 'rgba(205,214,235,.55)'; for (let i = 0; i < 70; i++) x.fillRect(rnd() * CW | 0, rnd() * 230 | 0, 2, 2);
    const wins = [];
    const layer = (col, h0, h1, w0, w1, ww, wh, p, lit) => {
      let bx = -10;
      while (bx < CW) {
        const bw = w0 + rnd() * (w1 - w0), bh = h0 + rnd() * (h1 - h0), top = CH - bh;
        x.fillStyle = col; x.fillRect(bx, top, bw, bh);
        if (rnd() < .3) { x.fillRect(bx + bw * .45, top - 26, 3, 26); }
        for (let wy = top + 14; wy < CH - 8; wy += wh + 9) for (let wx = bx + 9; wx < bx + bw - ww - 6; wx += ww + 8) {
          const on = rnd() < p, cc = lit[(rnd() * lit.length) | 0];
          if (on) { x.fillStyle = cc; x.fillRect(wx, wy, ww, wh); }
          wins.push({ x: wx, y: wy, w: ww, h: wh, on, cc, bg: col });
        }
        bx += bw + 6 + rnd() * 18;
      }
    };
    layer('#131B30', 300, 430, 90, 190, 5, 8, .12, ['#3C4C78', '#4A5B8C']);
    layer('#182139', 220, 330, 110, 210, 7, 10, .2, ['#E8D9A8', '#AFC2FF', '#F3F5F9']);
    layer('#0F1526', 140, 230, 130, 260, 9, 12, .26, ['#F0DFAA', '#C9D6FF']);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    let acc = 0;
    return {
      tex: t,
      tick(dt) {
        acc += dt; if (acc < 0.7) return; acc = 0;
        for (let k = 0; k < 6; k++) { const w = wins[(Math.random() * wins.length) | 0]; if (w.w < 6) continue; w.on = !w.on; x.fillStyle = w.on ? w.cc : w.bg; x.fillRect(w.x, w.y, w.w, w.h); }
        t.needsUpdate = true;
      },
    };
  })();
  const cityW = ROOM * 2 - 0.6, cityH = 5.6;
  const cityP = new THREE.Mesh(new THREE.PlaneGeometry(cityW, cityH), new THREE.MeshBasicMaterial({ map: city.tex }));
  cityP.position.set(-0.3, cityH / 2 - 2, -ROOM - WT - 1.4); scene.add(cityP);

  // the company sign on the wall
  const signTex = canvasTex(1024, 448, x => {
    x.fillStyle = '#2A5BFF'; x.beginPath(); x.roundRect(0, 0, 1024, 448, 44); x.fill();
    markPath(x, 0.42, 250, 224, '#FFFFFF');
    x.fillStyle = '#FFFFFF'; x.font = '700 250px Inter, sans-serif'; x.textBaseline = 'middle'; x.fillText('hire', 420, 236);
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.575, 0.12), [M.blueDark, M.blueDark, M.blueDark, M.blueDark, std(0xffffff, { map: signTex, roughness: .5 }), M.blueDark]);
  sign.position.set(-10.0, 2.95, -ROOM + 0.07); sign.castShadow = true; scene.add(sign);

  // wall clock: real local time
  const wcv = document.createElement('canvas'); wcv.width = wcv.height = 256; const wcx = wcv.getContext('2d');
  const wtex = new THREE.CanvasTexture(wcv); wtex.colorSpace = THREE.SRGBColorSpace;
  const wclock = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 40), [std(0x1B2030), std(0xffffff, { map: wtex, roughness: .5 }), std(0x1B2030)]);
  wclock.rotation.x = Math.PI / 2; wclock.rotation.y = Math.PI / 2; wclock.position.set(3.2, 3.35, -ROOM + 0.06);
  scene.add(wclock);
  let wcLast = -1;
  function drawWallClock() {
    const d = new Date(), s = d.getSeconds(); if (s === wcLast) return; wcLast = s;
    const m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    wcx.clearRect(0, 0, 256, 256); wcx.fillStyle = '#F3F5F9'; wcx.beginPath(); wcx.arc(128, 128, 126, 0, Math.PI * 2); wcx.fill();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; wcx.strokeStyle = '#0B0D12'; wcx.lineWidth = i % 3 ? 4 : 8; wcx.beginPath(); wcx.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); wcx.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); wcx.stroke(); }
    const hand = (a, len, w, col) => { wcx.strokeStyle = col; wcx.lineWidth = w; wcx.lineCap = 'round'; wcx.beginPath(); wcx.moveTo(128, 128); wcx.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); wcx.stroke(); };
    hand(h / 12 * Math.PI * 2, 58, 11, '#0B0D12'); hand(m / 60 * Math.PI * 2, 84, 7, '#0B0D12'); hand(s / 60 * Math.PI * 2, 92, 3, '#2A5BFF');
    wcx.fillStyle = '#2A5BFF'; wcx.beginPath(); wcx.arc(128, 128, 8, 0, Math.PI * 2); wcx.fill();
    wtex.needsUpdate = true;
  }

  // props: plants, a water cooler, filing cabinets
  function plant(x, z, s, tall) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.72, 20), M.white); pot.position.y = 0.36; pot.castShadow = pot.receiveShadow = true; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 20), M.soil); soil.position.y = 0.71; g.add(soil);
    if (tall) {
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + i, leaf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.3 + (i % 3) * 0.35, 5), i % 2 ? M.leaf : M.leaf2);
        leaf.position.set(Math.cos(a) * 0.12, 1.25 + (i % 3) * 0.16, Math.sin(a) * 0.12); leaf.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); leaf.castShadow = true; g.add(leaf);
      }
    } else {
      [[0, 1.15, 0, .55], [.22, 1.0, .12, .4], [-.2, 1.05, -.1, .42], [.05, 1.45, -.05, .36]].forEach(([bx, by, bz, r], i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), i % 2 ? M.leaf : M.leaf2); b.position.set(bx, by, bz); b.rotation.set(i, i * 2, 0); b.castShadow = true; g.add(b); });
    }
    scene.add(g); return g;
  }
  plant(-12.1, -12.1, 1.15, true);
  plant(2.3, -12.3, 1.0, false);
  (() => {
    const g = new THREE.Group(); g.position.set(-7.3, 0, -12.45);
    const base = boxM(0.66, 1.12, 0.62, M.white); base.position.y = 0.56; g.add(base);
    const tap = boxM(0.16, 0.08, 0.1, M.blue); tap.position.set(0, 0.84, 0.34); g.add(tap);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12), M.white); neck.position.y = 1.18; g.add(neck);
    const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.74, 20), new THREE.MeshStandardMaterial({ color: 0x7FA2FF, roughness: .25, transparent: true, opacity: .82 })); btl.position.y = 1.6; btl.castShadow = true; g.add(btl);
    scene.add(g);
  })();
  for (const cx of [7.0, 8.05]) {
    const g = new THREE.Group(); g.position.set(cx, 0, -12.55);
    const b = boxM(0.98, 1.55, 0.78, M.cab); b.position.y = 0.775; g.add(b);
    for (let i = 0; i < 3; i++) { const d = boxM(0.84, 0.42, 0.04, M.cabD); d.position.set(0, 0.3 + i * 0.49, 0.4); g.add(d); const hd = boxM(0.26, 0.05, 0.05, M.sill); hd.position.set(0, 0.4 + i * 0.49, 0.43); g.add(hd); }
    scene.add(g);
  }

  // ---------- the payroll machine ----------
  const logoTex = canvasTex(512, 512, x => { x.fillStyle = '#2A5BFF'; x.fillRect(0, 0, 512, 512); markPath(x, 0.52, 256, 256, '#fff'); });
  const face = std(0xffffff, { map: logoTex, roughness: .55 });
  const machine = new THREE.Group(); scene.add(machine);
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 3.4), [face, face, M.blue, M.blueDark, face, face]);
  body.position.y = 1.3; body.castShadow = body.receiveShadow = true; machine.add(body);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.22, 3.7), M.blueDark); lip.position.y = 2.71; lip.castShadow = true; machine.add(lip);
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 4.2), std(0x1B2030)); base.position.y = 0.09; base.receiveShadow = true; machine.add(base);

  // dial on top: counts down to the next 5-minute slot, in real time
  const dcv = document.createElement('canvas'); dcv.width = dcv.height = 512; const dx = dcv.getContext('2d');
  const dtex = new THREE.CanvasTexture(dcv); dtex.colorSpace = THREE.SRGBColorSpace; dtex.anisotropy = 8;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(1.45, 64), new THREE.MeshStandardMaterial({ map: dtex, roughness: .6 }));
  dial.rotation.x = -Math.PI / 2; dial.position.y = 2.83; machine.add(dial);
  const CAD = (H.CONFIG && H.CONFIG.cadenceMs) || 300000;
  let dialLast = '';
  function drawDial() {
    const now = Date.now(), nx = Math.floor(now / CAD) * CAD + CAD, left = nx - now, k = 1 - left / CAD;
    const txt = String(Math.floor(left / 60000)).padStart(2, '0') + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0');
    if (txt === dialLast) return; dialLast = txt;
    dx.clearRect(0, 0, 512, 512);
    dx.fillStyle = '#F3F5F9'; dx.beginPath(); dx.arc(256, 256, 250, 0, Math.PI * 2); dx.fill();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2, big = i % 5 === 0; dx.strokeStyle = big ? '#0B0D12' : '#AEB5C3'; dx.lineWidth = big ? 7 : 3; dx.beginPath(); dx.moveTo(256 + Math.cos(a) * (big ? 196 : 210), 256 + Math.sin(a) * (big ? 196 : 210)); dx.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232); dx.stroke(); }
    dx.strokeStyle = '#2A5BFF'; dx.lineWidth = 22; dx.lineCap = 'round'; dx.beginPath(); dx.arc(256, 256, 166, -Math.PI / 2, -Math.PI / 2 + Math.max(.02, k) * Math.PI * 2); dx.stroke();
    dx.fillStyle = '#0B0D12'; dx.textAlign = 'center'; dx.textBaseline = 'middle'; dx.font = '600 92px Plex, ui-monospace, monospace'; dx.fillText(txt, 256, 248);
    dx.fillStyle = '#7E879A'; dx.font = '600 30px Plex, ui-monospace, monospace'; dx.fillText('NEXT SLOT', 256, 330);
    dtex.needsUpdate = true;
  }

  // ---------- desks ----------
  const screens = [0, 1, 2].map(v => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
    x.fillStyle = '#0E1630'; x.fillRect(0, 0, 256, 320);
    for (let y = 14; y < 320; y += 18) { const w = 40 + ((y * 37 + v * 91) % 170); x.fillStyle = (y + v * 18) % 90 === 14 ? '#5FDB97' : (y % 54 === 14 ? '#4C77FF' : 'rgba(200,210,235,.55)'); x.fillRect(18 + ((y * 7 + v * 13) % 30), y, w, 6); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, .5); return t;
  });
  const screenMats = screens.map(t => new THREE.MeshBasicMaterial({ map: t }));
  const RANKS = ['INTERN', 'ANALYST', 'MANAGER', 'ASSOCIATE', 'DIRECTOR', 'INTERN', 'VP', 'ANALYST', 'MANAGER', 'CEO', 'ASSOCIATE', 'INTERN'];
  const MULT = { INTERN: 1, ASSOCIATE: 1.1, ANALYST: 1.25, MANAGER: 1.5, DIRECTOR: 1.75, VP: 2, CEO: 2.5 };
  const pillTex = (text, bg, fg) => canvasTex(320, 84, x => {
    x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, 312, 76, 38); x.fill();
    x.fillStyle = fg; x.font = '600 38px Plex, ui-monospace, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 160, 45);
  });
  const desks = [], hitList = [];
  const capsule = (r, l, m) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m); o.castShadow = true; return o; };
  function buildDesks() {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + Math.PI / 12, g = new THREE.Group(), rank = RANKS[i], shirt = SHIRT[rank];
      g.position.set(Math.cos(a) * RING, 0, Math.sin(a) * RING); g.rotation.y = -a + Math.PI / 2; // local -z points at the machine
      const top = boxM(2.0, 0.12, 1.1, M.deskTop); top.position.set(0, 0.92, 0); g.add(top);
      for (const sx of [-0.86, 0.86]) { const l = boxM(0.08, 0.86, 0.9, M.deskLeg); l.position.set(sx, 0.43, 0); g.add(l); }
      const mon = boxM(1.05, 0.68, 0.07, M.mon); mon.position.set(0, 1.42, -0.32); g.add(mon);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.58), screenMats[i % 3]); scr.position.set(0, 1.42, -0.284); g.add(scr);
      const stand = boxM(0.08, 0.32, 0.08, M.mon); stand.position.set(0, 1.12, -0.32); g.add(stand);
      const kb = boxM(0.66, 0.035, 0.22, M.chair); kb.position.set(0, 0.995, 0.2); g.add(kb);
      if (i % 2 === 0) { const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.17, 14), i % 4 ? M.white : M.blue); mug.position.set(0.72, 1.065, 0.12); mug.castShadow = true; g.add(mug); }
      const seat = boxM(0.7, 0.1, 0.62, M.chair); seat.position.set(0, 0.52, 0.95); g.add(seat);
      const back = boxM(0.7, 0.72, 0.1, M.chair); back.position.set(0, 0.9, 1.28); g.add(back);
      const post = boxM(0.08, 0.46, 0.08, M.deskLeg); post.position.set(0, 0.25, 0.95); g.add(post);
      const worker = new THREE.Group(); worker.position.set(0, 0, 0.95); g.add(worker);
      const torso = capsule(0.27, 0.42, shirt); torso.position.y = 1.02; worker.add(torso);
      const tie = boxM(0.09, 0.34, 0.04, rank === 'CEO' ? M.blue : M.tie); tie.position.set(0, 1.08, -0.27); worker.add(tie);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), M.head); head.position.y = 1.58; head.castShadow = true; worker.add(head);
      const arms = [-1, 1].map(s => {
        const sh = new THREE.Group(); sh.position.set(0.27 * s, 1.22, -0.04); worker.add(sh);
        const arm = capsule(0.075, 0.5, shirt); arm.rotation.x = Math.PI / 2; arm.position.z = -0.32; sh.add(arm);
        sh.rotation.set(-0.36, 0.2 * s, 0); return sh;
      });
      const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: pillTex(rank, 'rgba(21,25,36,.92)', '#C3C9D5'), depthTest: false, transparent: true }));
      tag.scale.set(1.5, 0.4, 1); tag.position.set(0, 2.12, 0.95); tag.renderOrder = 5; g.add(tag);
      const paid = new THREE.Sprite(new THREE.SpriteMaterial({ map: pillTex('PAID', '#103022', '#79E6AA'), depthTest: false, transparent: true, opacity: 0 }));
      paid.scale.set(1.45, 0.38, 1); paid.position.set(0, 2.62, 0.95); paid.renderOrder = 6; g.add(paid);
      scene.add(g);
      const land = new THREE.Vector3(0, 1.02, 0.22); g.updateMatrixWorld(); g.localToWorld(land);
      g.traverse(o => { if (o.isMesh) { o.userData.di = i; hitList.push(o); } });
      desks.push({ g, worker, head, arms, tag, paid, land, a, mult: MULT[rank], phase: Math.random() * 6, hopT: -9 });
    }
  }
  buildDesks();

  // ---------- coins ----------
  const coinFace = canvasTex(128, 128, x => { x.fillStyle = '#F3F5F9'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#2A5BFF'; x.lineWidth = 10; x.beginPath(); x.arc(64, 64, 44, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#2A5BFF'; x.font = '700 60px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 64, 68); });
  const coinGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.07, 28);
  const coinMats = [std(0x2A5BFF, { roughness: .45 }), std(0xffffff, { map: coinFace, roughness: .45 }), std(0xffffff, { map: coinFace, roughness: .45 })];
  const pool = []; const live = [];
  const getCoin = () => { const c = pool.pop() || new THREE.Mesh(coinGeo, coinMats); c.castShadow = true; c.visible = true; c.scale.setScalar(1); scene.add(c); return c; };
  const putCoin = c => { c.visible = false; scene.remove(c); pool.push(c); };

  // fees trickling into the machine
  let feeT = 0;
  function spawnFee() {
    const c = getCoin(); c.scale.setScalar(0.62);
    c.position.set((Math.random() - .5) * 2.2, 11 + Math.random() * 2, (Math.random() - .5) * 2.2);
    c.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    live.push({ c, kind: 'fee', v: 0 });
  }

  // a payroll run: one coin per desk, arcing out in a wave
  let lastRun = -1e9;
  function payroll() {
    const t0 = clock.elapsedTime; lastRun = t0;
    desks.forEach((d, i) => {
      const c = getCoin(); c.position.set(0, 2.9, 0); c.scale.setScalar(0.001);
      live.push({ c, kind: 'pay', d, t0: t0 + i * 0.07, dur: 1.25, from: new THREE.Vector3(0, 2.9, 0), to: d.land.clone(), size: 0.78 + 0.22 * d.mult, spin: (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 4) });
    });
  }
  if (H.onSlot) H.onSlot(() => payroll());

  // ---------- input: gentle orbit toward the pointer; hover or tap a desk and its worker hops ----------
  let mx = 0, my = 0, ax = 0, ay = 0, hoverDi = -1, pend = null;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (cx, cy) => {
    const r = cv.getBoundingClientRect(); if (cy < r.top || cy > r.bottom) return -1;
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(hitList, false)[0]; return hit ? hit.object.userData.di : -1;
  };
  const hopAt = di => { if (di < 0) return; const d = desks[di]; if (clock.elapsedTime - d.hopT > 0.7) d.hopT = clock.elapsedTime; };
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (e.pointerType === 'mouse') pend = [e.clientX, e.clientY]; }, { passive: true });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') hopAt(pick(e.clientX, e.clientY)); }, { passive: true });

  // ---------- loop ----------
  const clock = new THREE.Clock();
  let visible = true, raf = 0;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) { clock.getDelta(); raf = requestAnimationFrame(loop); } }, { threshold: 0 });
  io.observe(cv);
  resize(); addEventListener('resize', resize);
  drawDial(); drawWallClock();
  let firstRun = false;
  const ease = k => 1 - Math.pow(1 - k, 3);
  function loop() {
    raf = 0;
    if (!visible || document.hidden) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
    intro = RM ? 1 : Math.min(1, intro + dt / 2.4);
    if (!RM) { const spT = Math.min(1, Math.max(0, scrollY / Math.max(1, (hero ? hero.offsetHeight : Hh)))); spS += (spT - spS) * Math.min(1, dt * 7); }
    project();
    if (!firstRun && t > 2.0) { firstRun = true; payroll(); }
    // camera
    ax += ((RM ? 0 : mx * 0.3) - ax) * 0.04; ay += ((RM ? 0 : my * 0.12) - ay) * 0.04;
    const az = AZ + (RM ? 0 : Math.sin(t * 0.07) * 0.1) + ax + spS * 0.42, el = 0.62 - ay * 0.4 + (1 - ease(intro)) * 0.25 + spS * 0.46, dist = 60;
    cam.position.set(Math.cos(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.sin(az) * Math.cos(el) * dist);
    cam.lookAt(target);
    // workers type, screens scroll
    if (pend && !RM) { const di = pick(pend[0], pend[1]); pend = null; if (di !== hoverDi) { hoverDi = di; hopAt(di); } }
    for (const d of desks) {
      const hk = (t - d.hopT) / 0.6, hop = hk >= 0 && hk < 1 ? Math.sin(Math.PI * hk) : 0;
      d.worker.position.y = Math.sin(t * 7 + d.phase) * 0.012 + hop * 0.42; d.head.rotation.x = Math.sin(t * 1.3 + d.phase) * 0.12 - hop * 0.3;
      d.tag.scale.set(1.5 * (1 + hop * 0.22), 0.4 * (1 + hop * 0.22), 1);
      if (!RM) { d.arms[0].rotation.x = -0.36 + Math.max(0, Math.sin(t * 15 + d.phase)) * 0.09; d.arms[1].rotation.x = -0.36 + Math.max(0, Math.sin(t * 15 + d.phase + 2.2)) * 0.09; }
    }
    screens.forEach((s, i) => { s.offset.y = (t * (0.035 + i * 0.012)) % 1; });
    drawDial(); drawWallClock(); if (!RM) city.tick(dt);
    // fees
    feeT += dt; if (!RM && feeT > 0.32) { feeT = 0; spawnFee(); }
    // coins
    for (let i = live.length - 1; i >= 0; i--) {
      const o = live[i], c = o.c;
      if (o.kind === 'fee') {
        o.v += 22 * dt; c.position.y -= o.v * dt; c.rotation.x += dt * 4;
        if (c.position.y < 2.95) { c.scale.multiplyScalar(0.8); if (c.scale.x < 0.05) { putCoin(c); live.splice(i, 1); } }
      } else {
        const k = (t - o.t0) / o.dur;
        if (k < 0) continue;
        if (k <= 1) {
          const e = ease(k); c.position.lerpVectors(o.from, o.to, e); c.position.y += Math.sin(Math.PI * Math.min(1, k)) * 5.2;
          c.scale.setScalar(Math.min(1, k * 4) * o.size); c.rotation.x += o.spin * dt; c.rotation.z += o.spin * 0.4 * dt;
        } else {
          if (!o.landed) { o.landed = t; c.rotation.set(0, 0, 0); c.position.copy(o.to); o.d.paid.userData.t = t; }
          const age = t - o.landed;
          if (age > 1.6) { c.scale.multiplyScalar(0.86); c.position.y -= dt * 0.4; if (c.scale.x < 0.04) { putCoin(c); live.splice(i, 1); } }
        }
      }
    }
    // PAID tags
    for (const d of desks) {
      const p = d.paid, s = p.userData.t;
      if (s == null) continue;
      const age = t - s, m = p.material;
      m.opacity = age < 0.25 ? age / 0.25 : age > 1.9 ? Math.max(0, 1 - (age - 1.9) / 0.4) : 1;
      p.position.y = 2.62 + Math.min(1, age * 3) * 0.3;
      if (age > 2.4) { m.opacity = 0; p.userData.t = null; }
    }
    machine.scale.setScalar(1 + Math.max(0, 0.06 - (t - lastRun) * 0.12));
    renderer.render(scene, cam);
  }
  raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) { clock.getDelta(); raf = requestAnimationFrame(loop); } });
  window.__hq = { payroll, scene };
}
