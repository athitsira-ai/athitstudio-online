/* บ้าน 3D แยกชั้น: ฝั่งหนึ่งเป็นโครงเส้น AI อีกฝั่งเป็นวัสดุจริง (โมเดลจำลองจากปกและรายการห้องในคลิป) */
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export async function mount(root, opt) {
  const still = opt.still, stage = root.querySelector('.hx-c'), range = root.querySelector('.hx-r'),
    btn = root.querySelector('[data-hx=split]'), rows = [...root.querySelectorAll('[data-hl]')], tags = [...root.querySelectorAll('.hx-t')];
  const small = () => innerWidth <= 1080;
  const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, small() ? 1.75 : 2));
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.localClippingEnabled = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200), house = new T.Group(); scene.add(house);
  try { await Promise.race([document.fonts.load('500 40px Prompt', 'ครัว'), new Promise(r => setTimeout(r, 1500))]); } catch (_) { }

  /* ---------- textures ---------- */
  function tex(w, h, draw, rx, ry) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    if (rx) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / rx, 1 / ry); } return t;
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } };
  const wood = (a, b) => (g, w, h) => {
    const n = 8; for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / n, 0, w / n, h); g.fillStyle = `rgba(0,0,0,${rnd() * .12})`; g.fillRect(i * w / n, 0, w / n, h);
      for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(40,18,6,${rnd() * .14})`; g.fillRect(i * w / n + rnd() * w / n, 0, 1, h); }
      g.fillStyle = 'rgba(20,8,2,.55)'; g.fillRect(i * w / n, 0, 1.5, h);
    }
  };
  const tFloor = tex(512, 512, wood('#B98B5E', '#C79A6C'), 1.6, 1.6), tWood = tex(256, 256, wood('#7A4B2C', '#8A5836'), 1.2, 1.2);
  const tRoof = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#7F848D'; g.fillRect(0, 0, w, h); const r = 8, c = 6;
    for (let y = 0; y < r; y++) for (let x = -1; x < c; x++) {
      const X = (x + (y % 2) / 2) * w / c; g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '20,24,34'},${rnd() * .1})`; g.fillRect(X, y * h / r, w / c, h / r);
      g.fillStyle = 'rgba(20,24,34,.38)'; g.fillRect(X, y * h / r, 2, h / r);
    }
    for (let y = 0; y < r; y++) { const q = g.createLinearGradient(0, y * h / r, 0, (y + 1) * h / r); q.addColorStop(0, 'rgba(10,12,20,.5)'); q.addColorStop(.18, 'rgba(10,12,20,0)'); q.addColorStop(1, 'rgba(255,255,255,.07)'); g.fillStyle = q; g.fillRect(0, y * h / r, w, h / r); }
  }, 2.4, 2.4);
  const tLawn = tex(256, 256, (g, w, h) => { g.fillStyle = '#55743A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { g.fillStyle = ['#48662F', '#668A45', '#3D5A29', '#7A9C52'][i % 4]; g.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 3); } }, 3, 3);
  const tPave = tex(256, 256, (g, w, h) => { g.fillStyle = '#A9A8A4'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, .1); g.strokeStyle = 'rgba(40,40,44,.45)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.strokeRect(-2, i * h / 2, w + 4, h / 2); g.beginPath(); const x = i % 2 ? w / 2 : 0; g.moveTo(x, i * h / 2); g.lineTo(x, (i + 1) * h / 2); g.stroke(); } }, 1.4, 1.4);
  const tTile = tex(256, 256, (g, w, h) => { g.fillStyle = '#D9D6CF'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, .05); g.strokeStyle = 'rgba(90,90,96,.4)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, .8, .8);

  /* ---------- materials ---------- */
  const pR = new T.Plane(), cut = { clippingPlanes: [pR], clipShadows: true };
  const M = (o) => new T.MeshStandardMaterial({ ...cut, roughness: .8, ...o });
  const m = {
    white: M({ color: 0xF1EEE8, side: 2 }), grey: M({ color: 0x8D8A8A, side: 2 }), inner: M({ color: 0xE9E2D6, side: 2 }),
    wood: M({ map: tWood, roughness: .55 }), oak: M({ map: tFloor, roughness: .45 }), tile: M({ map: tTile, roughness: .35 }), pave: M({ map: tPave }), lawn: M({ map: tLawn, roughness: 1 }),
    conc: M({ color: 0xB9B7B2 }), roof: M({ map: tRoof, color: 0x9AA1AE, roughness: .7, side: 2 }), dark: M({ color: 0x1C1F27, roughness: .4, metalness: .6 }),
    glass: new T.MeshStandardMaterial({ ...cut, color: 0x9DBAD6, roughness: .05, metalness: .9, transparent: true, opacity: .38, side: 2, depthWrite: false }),
    lamp: new T.MeshBasicMaterial({ ...cut, color: 0xFFE2B0 }), fab: M({ color: 0xCFC6B8, roughness: .95 }), fab2: M({ color: 0x5F6E86, roughness: .95 }), linen: M({ color: 0xFAF7F1, roughness: .9 }), gold: M({ color: 0xC9A25E, metalness: .85, roughness: .3 }),
    car: M({ color: 0xF6F7F9, roughness: .18, metalness: .25 }), tyre: M({ color: 0x14161B }), carg: M({ color: 0x10151D, roughness: .08, metalness: .8 }), leaf: M({ color: 0x47682F, roughness: 1, flatShading: true }), leaf2: M({ color: 0x5F8440, roughness: 1, flatShading: true }), bark: M({ color: 0x6B4F3A })
  };

  /* ---------- layers: รวมชิ้นส่วนเป็นก้อนเดียวต่อวัสดุ ---------- */
  const L = [0, 1, 2, 3].map(() => ({ parts: new Map(), edge: [], g: new T.Group() }));
  const X = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), ONE = new T.Vector3(1, 1, 1);
  function add(k, mat, geo, x = 0, y = 0, z = 0, ry = 0, edges = true) {
    X.compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(UP, ry), ONE); const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(X);
    if (!L[k].parts.has(mat)) L[k].parts.set(mat, []); L[k].parts.get(mat).push(g);
    if (edges && (big(geo) || mat === m.car || mat === m.carg)) L[k].edge.push(new T.EdgesGeometry(geo, 28).applyMatrix4(X));
  }
  const big = g => { g.computeBoundingBox(); const v = g.boundingBox.getSize(new T.Vector3()); return Math.max(v.x, v.y, v.z) > 1.15; };
  const box = (k, mat, x, y, z, w, h, d, ry, e) => add(k, mat, new T.BoxGeometry(w, h, d), x, y, z, ry, e);
  const span = (k, mat, x1, x2, y1, y2, z1, z2, e) => box(k, mat, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, x2 - x1, y2 - y1, z2 - z1, 0, e);
  function merge(list, uv) {
    let n = 0; list.forEach(g => n += g.attributes.position.count); const p = new Float32Array(n * 3), nm = uv && new Float32Array(n * 3), t = uv && new Float32Array(n * 2); let o = 0;
    list.forEach(g => { p.set(g.attributes.position.array, o * 3); if (uv) nm.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3));
    if (uv) {
      for (let i = 0; i < n; i++) {
        const a = Math.abs(nm[i * 3]), b = Math.abs(nm[i * 3 + 1]), c = Math.abs(nm[i * 3 + 2]), x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2];
        if (b > .95) { t[i * 2] = x; t[i * 2 + 1] = z; } else if (a > c) { t[i * 2] = z; t[i * 2 + 1] = b > .1 ? Math.hypot(y, x) : y; } else { t[i * 2] = x; t[i * 2 + 1] = b > .1 ? Math.hypot(y, z) : y; }
      }
      G.setAttribute('normal', new T.BufferAttribute(nm, 3)); G.setAttribute('uv', new T.BufferAttribute(t, 2));
    } return G;
  }
  const H = 2.85, plan = [];
  /* ผนังตามแกน พร้อมช่องเปิด [ระยะเริ่ม, กว้าง, ขอบล่าง, ขอบบน, ชนิด] */
  function wall(k, mat, x1, z1, x2, z2, ops = [], t = .16) {
    const alongX = z1 === z2, a = alongX ? Math.min(x1, x2) : Math.min(z1, z2), b = alongX ? Math.max(x1, x2) : Math.max(z1, z2), f = alongX ? z1 : x1;
    const seg = (s, e, y1, y2, mt, th) => { if (e - s < .01 || y2 - y1 < .01) return; const q = (th || t) / 2; alongX ? span(k, mt, s, e, y1, y2, f - q, f + q) : span(k, mt, f - q, f + q, y1, y2, s, e); };
    let c = a; ops.slice().sort((p, q) => p[0] - q[0]).forEach(([s, w, lo, hi, kind]) => {
      const S = a + s, E = S + w; seg(c, S, 0, H, mat); seg(S, E, 0, lo, mat); seg(S, E, hi, H, mat);
      if (kind === 'w') { seg(S, E, lo, hi, m.glass, .04); const r = .06; seg(S, E, lo, lo + r, m.dark, .1); seg(S, E, hi - r, hi, m.dark, .1); const n = Math.max(1, Math.round(w / .8)); for (let i = 0; i <= n; i++) { const u = S + (w - r) * i / n; seg(u, u + r, lo, hi, m.dark, .1); } }
      if (kind === 'd') seg(S + .05, E - .05, lo, hi - .04, m.wood, .07);
      c = E;
    }); seg(c, b, 0, H, mat); if (k === 1) plan.push([x1, z1, x2, z2, ops, alongX, a]);
  }
  function bed(k, x, z, ry, w = 1.7, col = m.fab2) {
    const c = Math.cos(ry), s = Math.sin(ry), p = (mt, dx, y, dz, a, b, d) => box(k, mt, x + dx * c + dz * s, y, z - dx * s + dz * c, a, b, d, ry);
    p(m.wood, 0, .17, 0, w + .1, .24, 2.05); p(m.linen, 0, .4, 0, w, .24, 1.95); p(col, 0, .46, .35, w + .06, .16, 1.25); p(m.wood, 0, .62, -1.05, w + .5, 1.05, .08);
    p(m.linen, -w * .24, .58, -.7, w * .4, .13, .4); p(m.linen, w * .24, .58, -.7, w * .4, .13, .4); p(m.wood, w / 2 + .32, .25, -.8, .42, .46, .4); p(m.lamp, w / 2 + .32, .62, -.8, .16, .22, .16);
  }
  const bath = (k, x, z, d = 1) => { box(k, m.linen, x, .22, z, .42, .44, .6); box(k, m.linen, x, .5, z - .28 * d, .42, .5, .16); };
  const chair = (k, x, z, r) => { box(k, m.fab, x, .42, z, .42, .07, .42, r); box(k, m.fab, x - Math.sin(r) * .2, .68, z - Math.cos(r) * .2, .42, .48, .05, r); box(k, m.dark, x, .2, z, .3, .38, .3, r, false); };

  /* 0 ที่ดินและแปลน */
  span(0, m.conc, -8, 8, -.45, -.2, -6.4, 9); span(0, m.lawn, -7.9, 7.9, -.2, 0, -6.3, 8.9, false); span(0, m.conc, -5.75, 5.75, 0, .06, -4.75, 4.6); span(0, m.pave, -5.6, -.05, 0, .05, 4.6, 8.9);
  [5.6, 6.5, 7.4, 8.3].forEach(z => span(0, m.pave, .9, 2.9, 0, .05, z - .32, z + .32)); [[4.5, 4.9, .3], [4.9, 5.3, .2], [5.3, 5.7, .1]].forEach(([a, b, h]) => span(0, m.conc, .2, 3.4, 0, h, a, b));
  const ico = new T.IcosahedronGeometry(1, 1), bush = (x, z, s, a) => { for (let i = 0; i < 4; i++) { const g = ico.clone().scale(s * (.6 + rnd() * .5), s * (.55 + rnd() * .4), s * (.6 + rnd() * .5)); add(0, a ? m.leaf2 : m.leaf, g, x + (rnd() - .5) * s * 1.6, s * .4, z + (rnd() - .5) * s * 1.6, rnd() * 3, false); } };
  [[4.4, 4.3, .55], [5.6, 3.7, .7, 1], [6.7, 2.4, .6], [6.9, .2, .75, 1], [6.8, -2.4, .6], [-7, 4.2, .6, 1], [-7.1, 1.6, .7], [-7, -1.2, .6, 1], [-6.9, -4, .75], [3.9, 6.2, .42, 1], [5, 7.4, .5], [6.8, 6.6, .6, 1], [-6.8, 7.4, .5]].forEach(b => bush(...b));
  const tree = (x, z, h) => { add(0, m.bark, new T.CylinderGeometry(.09, .15, h, 7), x, h / 2, z, 0, false); for (let i = 0; i < 6; i++) add(0, i % 2 ? m.leaf : m.leaf2, ico.clone().scale(.75, .62, .75), x + (rnd() - .5) * 1.3, h + (rnd() - .3) * .9, z + (rnd() - .5) * 1.3, rnd() * 3, false); };
  tree(6.9, 4.8, 2.3); tree(-7, -5.2, 2.6); tree(7, -4.8, 2.4);

  /* รถในโรงรถ อยู่ชั้นที่ดิน */
  function car(x, z) {
    const body = new T.Shape(); [[-2.1, .28], [-2.12, .72], [-1.95, .86], [-.95, .95], [1.5, .98], [2.05, .9], [2.1, .3]].forEach(([a, b], i) => i ? body.lineTo(a, b) : body.moveTo(a, b));
    const cab = new T.Shape(); [[-1.05, .92], [-.35, 1.4], [.95, 1.42], [1.65, .95]].forEach(([a, b], i) => i ? cab.lineTo(a, b) : cab.moveTo(a, b));
    const ex = (s, w, b) => new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, 0, -w / 2);
    const r = Math.PI / 2; add(0, m.car, ex(body, 1.55, .08), x, .06, z, r); add(0, m.carg, ex(cab, 1.3, .05), x, .06, z, r); const top = new T.Shape(); [[-.3, 1.42], [.9, 1.44], [.9, 1.5], [-.25, 1.48]].forEach(([a, b], i) => i ? top.lineTo(a, b) : top.moveTo(a, b)); add(0, m.car, ex(top, 1.25, .03), x, .06, z, r, false);
    [[-1.3, .78], [1.3, .78], [-1.3, -.78], [1.3, -.78]].forEach(([a, b]) => add(0, m.tyre, new T.CylinderGeometry(.33, .33, .24, 18).rotateZ(r), x + b, .38, z + a, 0, false));
    [-.6, .6].forEach(q => box(0, m.lamp, x + q, .76, z + 2.13, .34, .1, .06, 0, false));
  }
  car(-4.05, 3.1); car(-1.55, 3.1);

  /* 1 ชั้นล่าง */
  span(1, m.tile, -5.5, 0, 0, .06, -4.5, .5); span(1, m.oak, 0, 3.4, 0, .06, -4.5, 3.6); span(1, m.oak, 3.4, 5.5, 0, .06, -4.5, 2.7); span(1, m.conc, -5.6, 5.6, -.14, 0, -4.6, .5); span(1, m.conc, -.1, 5.6, -.14, 0, .5, 3.7); span(1, m.tile, 0, 3.5, -.14, 0, 3.7, 4.5);
  wall(1, m.white, -5.5, -4.5, 5.5, -4.5, [[.8, 1.9, 1.1, 2.3, 'w'], [4.2, 1, .06, 2.2, 'd'], [8.2, 1.7, .8, 2.3, 'w']]); wall(1, m.white, -5.5, -4.5, -5.5, .5, [[.8, 1.4, 1.1, 2.3, 'w'], [3.2, 1.1, .8, 2.3, 'w']]);
  wall(1, m.white, -5.5, .5, 0, .5, [[1, 1.6, .06, 2.3, 'w'], [3.4, 1.4, .9, 2.2, 'w']]); wall(1, m.white, 0, .5, 0, 3.6); wall(1, m.white, 0, 3.6, 3.4, 3.6, [[.35, .55, .06, 2.5, 'w'], [.95, 1.5, .06, 2.5, 'd'], [2.5, .55, .06, 2.5, 'w']]);
  wall(1, m.grey, 5.5, -4.5, 5.5, 2.7, [[1, 1.4, .9, 2.3, 'w'], [4.4, 1.4, .5, 2.4, 'w']]); wall(1, m.grey, 3.4, 2.7, 5.5, 2.7, [[1.2, .5, .3, 2.5, 'w']]); wall(1, m.grey, 3.4, 2.7, 3.4, 3.6);
  wall(1, m.inner, 2.3, -4.5, 2.3, -1.2, [[2.2, .85, .06, 2.1, 'd']], .12); wall(1, m.inner, 2.3, -1.2, 5.5, -1.2, [], .12); wall(1, m.inner, 3.4, -1.2, 3.4, 2.7, [[.3, .8, .06, 2.1, 'd'], [2.2, .85, .06, 2.1, 'd']], .12); wall(1, m.inner, 3.4, .5, 5.5, .5, [], .12); wall(1, m.inner, -2.4, -4.5, -2.4, -2, [], .12);
  span(1, m.white, -5.62, -5.38, -.1, H, 3.95, 4.95); span(1, m.white, -.12, .12, 0, H, 3.6, 4.95); /* เสาโรงรถ */
  span(1, m.dark, -5.3, -2.6, .06, .92, -4.4, -3.85); span(1, m.linen, -5.32, -2.55, .92, .97, -4.42, -3.8); span(1, m.dark, -5.42, -4.85, .06, .92, -3.8, -2.2); span(1, m.linen, -5.42, -4.8, .92, .97, -3.8, -2.2); span(1, m.wood, -5.3, -2.6, 1.75, 2.45, -4.42, -4.1); span(1, m.fab, -3.2, -2.55, .06, 1.95, -3.75, -3.1);
  span(1, m.wood, -1.9, .1, .72, .79, -2.6, -1.6); [-1.5, -.9, -.3].forEach(x => { chair(1, x, -2.95, 0); chair(1, x, -1.25, Math.PI); }); box(1, m.dark, -.9, .4, -2.1, .8, .68, .5, 0, false); box(1, m.lamp, -.9, 2.1, -2.1, 1.2, .07, .1);
  span(1, m.fab, .25, 1.05, .1, .45, .2, 2.7); span(1, m.fab, .2, .42, .45, .85, .2, 2.7); span(1, m.fab, .25, 1.05, .45, .65, .2, .4); span(1, m.fab, .25, 1.05, .45, .65, 2.5, 2.7); span(1, m.fab2, .35, .55, .45, .8, .7, 1.1); span(1, m.wood, 1.6, 2.2, .32, .4, .9, 2); span(1, m.linen, 1.2, 3, .06, .075, .4, 2.5); span(1, m.wood, 3.05, 3.32, .1, .5, .3, 1.9); span(1, m.dark, 3.28, 3.33, .8, 1.55, .5, 1.75);
  bed(1, 4, -3.2, 0, 1.6); bath(1, 4.9, -.75); span(1, m.dark, 3.75, 4.4, .5, .8, -1.1, -.7); span(1, m.wood, 4.1, 5.35, .72, .78, 1.9, 2.5); box(1, m.dark, 4.7, 1.05, 2.3, .7, .42, .04); chair(1, 4.7, 1.5, 0);
  for (let i = 0; i < 9; i++) span(1, m.wood, -5.35 + i * .3, -5.05 + i * .3, i * .3, .07 + i * .3 + .1, -.65, .35); /* บันได */

  /* 2 ชั้นบน */
  span(2, m.conc, -5.6, 3.5, -.2, 0, -4.6, 4.55); span(2, m.conc, 3.5, 5.6, -.2, 0, -4.6, 2.75); span(2, m.oak, -5.5, 3.4, 0, .05, -4.5, 2.4); span(2, m.oak, 3.4, 5.5, 0, .05, -4.5, 2.7); span(2, m.oak, -5.5, -1.4, 0, .05, 2.4, 4.4); span(2, m.oak, .5, 3.4, 0, .05, 2.4, 4.4); span(2, m.tile, -1.4, .5, 0, .06, 2.4, 4.5);
  wall(2, m.white, -5.5, -4.5, 5.5, -4.5, [[1.1, 1.8, .8, 2.3, 'w'], [5, .7, 1.5, 2.2, 'w'], [8.2, 1.7, .8, 2.3, 'w']]); wall(2, m.white, -5.5, -4.5, -5.5, 4.4, [[1, 1.4, .8, 2.3, 'w'], [6.2, 1.4, .8, 2.3, 'w']]);
  wall(2, m.white, -5.5, 4.4, -1.4, 4.4, [[2.1, 1.5, .5, 2.45, 'w']]); span(2, m.wood, -5.05, -3.5, .45, 2.5, 4.46, 4.56); wall(2, m.white, -1.4, 2.4, -1.4, 4.4); wall(2, m.white, .5, 2.4, .5, 4.4); wall(2, m.white, -1.4, 2.4, .5, 2.4, [[.3, 1.3, .06, 2.4, 'w']]); wall(2, m.white, .5, 4.4, 3.4, 4.4, [[.45, 2.1, .4, 2.5, 'w']]);
  wall(2, m.grey, 5.5, -4.5, 5.5, 2.7, [[1, 1.4, .8, 2.3, 'w'], [4.9, 1, .8, 2.3, 'w']]); wall(2, m.grey, 3.4, 2.7, 5.5, 2.7, [[1.2, .5, .3, 2.5, 'w']]); wall(2, m.grey, 3.4, 2.7, 3.4, 4.4);
  wall(2, m.inner, -5.5, -1.3, -1.4, -1.3, [[3, .85, .06, 2.1, 'd']], .12); wall(2, m.inner, -5.5, .6, -1.4, .6, [], .12); wall(2, m.inner, -1.4, .6, -1.4, 2.4, [[.4, .85, .06, 2.1, 'd']], .12); wall(2, m.inner, -1.4, -4.5, -1.4, -1.3, [], .12); wall(2, m.inner, .5, -4.5, .5, -2.4, [], .12); wall(2, m.inner, -1.4, -2.4, 1.6, -2.4, [[.6, .8, .06, 2.1, 'd']], .12); wall(2, m.inner, 1.6, -4.5, 1.6, -.6, [[2.6, .85, .06, 2.1, 'd']], .12); wall(2, m.inner, 1.6, -.6, 5.5, -.6, [], .12); wall(2, m.inner, .5, .9, 5.5, .9, [[.5, .85, .06, 2.1, 'd'], [3.6, .8, .06, 2.1, 'd']], .12); wall(2, m.inner, 3.4, -.6, 3.4, .9, [], .12);
  bed(2, -3.6, 2.6, Math.PI / 2, 1.8, m.fab); bed(2, -3.7, -3, 0, 1.6); bed(2, 3.6, -2.9, 0, 1.6, m.fab); bath(2, -.6, -3.9); span(2, m.linen, -1.25, .35, .06, .5, -3.4, -2.75); bath(2, 4.9, .1); bath(2, -4.9, -.4); span(2, m.dark, -3.4, -2.3, .5, .85, .1, .5); bed(2, 2.3, 2.7, Math.PI, 1.5, m.fab2); span(2, m.wood, -5.35, -4.8, .05, 2.2, .75, 1.7); span(2, m.wood, 4.8, 5.4, .05, 2.2, -2, -.8);
  span(2, m.fab, -.9, .4, .1, .45, -.4, .3); span(2, m.fab, -.9, .4, .45, .8, .15, .35);
  /* กรอบกล่องขาวมุมโค้ง */
  function frame(x1, x2, y1, y2, r, z, d, tk) {
    const s = new T.Shape(); s.moveTo(x1, y1); s.lineTo(x2, y1); s.lineTo(x2, y2 - r); s.quadraticCurveTo(x2, y2, x2 - r, y2); s.lineTo(x1, y2); s.closePath();
    const h = new T.Path(), a = x1 + tk, b = x2 - tk, c = y1 + tk, e = y2 - tk, q = r * .8; h.moveTo(a, c); h.lineTo(a, e); h.lineTo(b - q, e); h.quadraticCurveTo(b, e, b, e - q); h.lineTo(b, c); h.closePath(); s.holes.push(h);
    add(2, m.white, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 }), 0, 0, z);
  }
  frame(-5.62, -1.3, -.3, H, .02, 4.3, .75, .3); frame(.4, 3.62, -.3, H, .7, 4.3, .75, .3);
  span(2, m.glass, -1.3, .4, .1, 1.05, 4.44, 4.48); span(2, m.dark, -1.3, .4, 1.05, 1.1, 4.42, 4.5); span(2, m.conc, -1.3, .4, -.3, .02, 4.3, 4.75);

  /* 3 หลังคาปั้นหยา */
  { const a = 6.5, z1 = -5.4, z2 = 5.75, c = (z1 + z2) / 2, r = 1.7, h = 2.15, v = [[-a, 0, z2], [a, 0, z2], [a, 0, z1], [-a, 0, z1], [-r, h, c], [r, h, c]], f = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]], p = [];
    f.forEach(t => t.forEach(i => p.push(...v[i]))); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); add(3, m.roof, g, 0, .24, 0);
    span(3, m.white, -a, a, 0, .12, z1, z2); span(3, m.wood, -a + .02, a - .02, .12, .23, z1 + .02, z2 - .02, false); span(3, m.dark, -a - .06, a + .06, .16, .27, z2, z2 + .08); span(3, m.dark, -a - .06, a + .06, .16, .27, z1 - .08, z1); span(3, m.dark, a, a + .08, .16, .27, z1, z2); span(3, m.dark, -a - .08, -a, .16, .27, z1, z2); span(3, m.dark, -r, r, h + .2, h + .3, c - .08, c + .08);
    [-4, -2, 1.2, 2.6].forEach(x => span(3, m.lamp, x - .08, x + .08, -.02, .01, 4.9, 5.06, false)); }

  /* ---------- โครงเส้น AI ---------- */
  const holo = L.map(() => { const p = new T.Plane(); return { p, line: new T.LineBasicMaterial({ color: 0x86A4FF, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, clippingPlanes: [p] }), fill: new T.MeshBasicMaterial({ color: 0x4F62FF, transparent: true, opacity: .022, blending: T.AdditiveBlending, depthWrite: false, side: 2, clippingPlanes: [p] }) }; });
  holo[3].line.color.set(0xC9A6FF); holo[0].line.color.set(0x6FD3FF);
  L.forEach((l, k) => {
    l.real = new T.Group(); const all = [];
    l.parts.forEach((list, mat) => { const G = merge(list, true), M1 = new T.Mesh(G, mat); M1.castShadow = mat !== m.glass && mat !== m.lamp; M1.receiveShadow = true; l.real.add(M1); if (![m.lawn, m.leaf, m.leaf2, m.pave].includes(mat)) all.push(G); });
    l.holo = new T.Group(); if (k) l.parts.forEach((_, mat) => { }); all.forEach(G => k && l.holo.add(new T.Mesh(G, holo[k].fill))); l.holo.add(new T.LineSegments(merge(l.edge), holo[k].line));
    l.g.add(l.real, l.holo); house.add(l.g);
  });
  /* แปลนพิมพ์เขียวบนพื้น วาดจากผนังชั้นล่างชุดเดียวกัน */
  const bp = tex(2048, 1960, (g, w, h) => {
    const s = 128, X = x => (x + 8) * s, Z = z => (z + 6.4) * s * (h / (15.4 * s)); const lg = g.createRadialGradient(w / 2, h * .42, 100, w / 2, h * .42, w * .7); lg.addColorStop(0, '#1C2F86'); lg.addColorStop(1, '#0A1240'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    g.lineWidth = 1; for (let i = 0; i <= 64; i++) { g.strokeStyle = i % 4 ? 'rgba(130,160,255,.10)' : 'rgba(130,160,255,.24)'; g.beginPath(); g.moveTo(i * w / 64, 0); g.lineTo(i * w / 64, h); g.moveTo(0, i * h / 62); g.lineTo(w, i * h / 62); g.stroke(); }
    g.strokeStyle = '#EAF0FF'; plan.forEach(([x1, z1, x2, z2, ops, ax, a]) => {
      g.lineWidth = 11; g.lineCap = 'butt'; let c = a; const e = ax ? Math.max(x1, x2) : Math.max(z1, z2), ln = (p, q) => { g.beginPath(); ax ? (g.moveTo(X(p), Z(z1)), g.lineTo(X(q), Z(z1))) : (g.moveTo(X(x1), Z(p)), g.lineTo(X(x1), Z(q))); g.stroke(); };
      ops.slice().sort((p, q) => p[0] - q[0]).forEach(o => { ln(c, a + o[0]); g.lineWidth = 3; ln(a + o[0], a + o[0] + o[1]); g.lineWidth = 11; c = a + o[0] + o[1]; }); ln(c, e);
    });
    g.lineWidth = 4; g.setLineDash([22, 14]); g.strokeRect(X(-5.5), Z(.5), 5.5 * s, Z(4.95) - Z(.5)); g.setLineDash([]); g.strokeStyle = '#9DB7FF'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-5.5), Z(-5.5)); g.lineTo(X(5.5), Z(-5.5)); [-5.5, 0, 3.4, 5.5].forEach(x => { g.moveTo(X(x), Z(-5.75)); g.lineTo(X(x), Z(-5.25)); }); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = "500 44px Prompt,sans-serif"; [['ครัว', -3.9, -2.9], ['ทานอาหาร', -.8, -3.3], ['นั่งเล่น', 1.7, 1.4], ['ห้องนอน', 3.9, -2.7], ['ห้องน้ำ', 4.45, -.2], ['ทำงาน', 4.45, 1.7], ['จอดรถ', -2.75, 2.9]].forEach(([t, x, z]) => g.fillText(t, X(x), Z(z)));
  });
  const bpM = new T.MeshBasicMaterial({ map: bp, clippingPlanes: [holo[0].p], toneMapped: false }), bpMesh = new T.Mesh(new T.PlaneGeometry(16, 15.4).rotateX(-Math.PI / 2), bpM); bpMesh.position.set(0, .09, 1.3); L[0].holo.add(bpMesh);

  /* ---------- เส้นสแกน ---------- */
  const scanU = { h: { value: 1 }, a: { value: 1 } }, scan = new T.Mesh(new T.PlaneGeometry(17, 1, 1, 1).rotateY(Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: T.AdditiveBlending, uniforms: scanU, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float a;void main(){float e=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*smoothstep(1.,.75,v.y);float g=smoothstep(.93,1.,fract(v.y*22.))*.25+smoothstep(.95,1.,fract(v.x*20.))*.18;float b=exp(-v.y*26.)*1.3;gl_FragColor=vec4(mix(vec3(.42,.5,1.),vec3(1.,.82,.5),v.y)*(.05+g*.8+b)*e*a,1.);}' })); house.add(scan);

  /* ---------- แสง ---------- */
  { const s = new T.Scene(), pm = new T.PMREMGenerator(R), c = (col, x, y, z, w, h) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: col, side: 2 })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); };
    s.add(new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.MeshBasicMaterial({ color: 0x273350, side: 1 }))); c(new T.Color(9, 7.6, 5.6), -14, 14, 16, 16, 10); c(new T.Color(3, 3.8, 7), 18, 8, -12, 14, 12); c(new T.Color(2.4, 2.6, 3), 0, 22, 0, 18, 18); scene.environment = pm.fromScene(s, .035).texture; scene.environmentIntensity = .55; pm.dispose(); }
  const key = new T.DirectionalLight(0xFFE9CC, 2.3); key.position.set(-12, 22, 17); key.castShadow = true; key.shadow.mapSize.set(small() ? 1024 : 2048, small() ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -15, right: 15, top: 17, bottom: -14, near: 1, far: 62 }); key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 4; scene.add(key, key.target); key.target.position.y = 5;
  const rim = new T.DirectionalLight(0x7F93FF, 1.5); rim.position.set(16, 9, -14); scene.add(rim, new T.HemisphereLight(0x9FB4E8, 0x2A2420, .5));
  [[1, -.9, 2.1, -1.8, 3.4], [1, 1.9, 2.1, 1.4, 3.4], [2, -3.4, 2.1, 2.4, 3.4], [2, 2, 2.1, 2.6, 3]].forEach(([k, x, y, z, i]) => { const p = new T.PointLight(0xFFC27A, i, 6.5, 1.7); p.position.set(x, y, z); L[k].g.add(p); });
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const g = c.getContext('2d'), gr = (x, y, r, a, b) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 1024, 640); };
    g.fillStyle = '#080B14'; g.fillRect(0, 0, 1024, 640); gr(330, 330, 520, 'rgba(62,76,150,.62)', 'rgba(62,76,150,0)'); gr(90, 90, 420, 'rgba(201,162,94,.20)', 'rgba(201,162,94,0)'); gr(1000, 620, 460, 'rgba(120,84,190,.30)', 'rgba(120,84,190,0)'); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; scene.background = t; }
  const ring = (r, col, o) => { const p = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; p.push(Math.cos(a) * r, -.5, 1.3 + Math.sin(a) * r); } const l = new T.Line(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), new T.LineBasicMaterial({ color: col, transparent: true, opacity: o })); house.add(l); }; ring(12, 0xD9BC7E, .55); ring(12.5, 0x7C9BFF, .22);
  { const n = 150, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (rnd() - .5) * 26; p[i * 3 + 1] = rnd() * 16; p[i * 3 + 2] = (rnd() - .5) * 22; } const g = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(p, 3)); const d = new T.Points(g, new T.PointsMaterial({ color: 0xC9D4FF, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .4, depthWrite: false })); house.add(d); }

  /* ---------- สถานะและการควบคุม ---------- */
  const base = [0, .2, 3.25, 6.12], lift = [0, 1.35, 3.95, 6.05];
  const s = { e: 0, eT: 0, v: 0, vT: 0, ry: -.52, yT: -.52, drag: false, touched: false, focus: -1, t0: 0, auto: !still };
  if (still) { s.e = s.eT = 1; s.v = s.vT = .55; }
  const label = () => { btn.textContent = s.eT > .5 ? 'ประกอบบ้าน' : 'แยกชั้น'; btn.setAttribute('aria-pressed', s.eT > .5); };
  const paint = v => { range.style.setProperty('--v', v * 100 + '%'); range.setAttribute('aria-valuetext', 'งานจริง ' + Math.round(v * 100) + '%'); };
  range.addEventListener('input', () => { s.auto = false; s.vT = range.value / 100; paint(s.vT); wake(); });
  btn.addEventListener('click', () => { s.auto = false; s.eT = s.eT > .5 ? 0 : 1; if (!s.eT) focus(-1); label(); wake(); });
  function focus(k) { s.focus = s.focus === k ? -1 : k; if (s.focus >= 0) s.eT = 1; rows.forEach(r => r.setAttribute('aria-pressed', +r.dataset.hl === s.focus)); label(); }
  rows.forEach(r => r.addEventListener('click', () => { s.auto = false; focus(+r.dataset.hl); wake(); }));
  let px = 0, vel = 0; stage.addEventListener('pointerdown', e => { if (e.button) return; s.drag = true; s.touched = true; px = e.clientX; vel = 0; try { stage.setPointerCapture(e.pointerId); } catch (_) { } stage.classList.add('drag'); });
  stage.addEventListener('pointermove', e => { if (!s.drag) return; vel = (e.clientX - px) * .0065; s.yT += vel; px = e.clientX; wake(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => stage.addEventListener(n, () => { if (s.drag) { s.drag = false; s.yT += vel * 8; stage.classList.remove('drag'); wake(); } }));
  stage.addEventListener('keydown', e => { const d = e.key === 'ArrowLeft' ? -.25 : e.key === 'ArrowRight' ? .25 : 0; if (d) { e.preventDefault(); s.touched = true; s.yT += d; wake(); } });

  let W = 1, Hh = 1; function size() { W = stage.clientWidth || 1; Hh = stage.clientHeight || 1; R.setSize(W, Hh, false); cam.aspect = W / Hh; wake(); }
  const v3 = new T.Vector3(), ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), loc = new T.Plane(), NEG = new T.Vector3(-1, 0, 0), POS = new T.Vector3(1, 0, 0);
  function draw(now, dt) {
    if (s.auto) { if (!s.t0) s.t0 = now; const t = (now - s.t0) / 1000; s.vT = t < 1.1 ? 0 : t < 4.2 ? ease((t - 1.1) / 2.6) : 1 - .45 * ease((t - 5.4) / 2); s.v = s.vT; if (t > 3.6 && !s.eT) { s.eT = 1; label(); } if (t > 7.6) s.auto = false; range.value = s.v * 100; paint(s.v); }
    const q = 1 - Math.exp(-dt * 4.2); s.e += (s.eT - s.e) * q; s.v += (s.vT - s.v) * (1 - Math.exp(-dt * 9)); s.ry += (s.yT - s.ry) * (1 - Math.exp(-dt * 7));
    const sway = s.touched || still ? 0 : Math.sin(now * .00022) * .3; house.rotation.y = s.ry + sway;
    L.forEach((l, k) => { l.g.position.y = base[k] + lift[k] * s.e; const gh = s.focus >= 0 && s.focus !== k; l.real.visible = s.focus < 0 || (s.focus === k && k > 0); holo[k].line.opacity = gh ? .06 : s.focus === k ? .5 : .3; holo[k].fill.opacity = gh ? .005 : .022; });
    const y1 = base[3] + lift[3] * s.e + 2.6; house.updateMatrixWorld(true);
    const sx = -8.1 + 16.2 * s.v, on = s.focus < 0; loc.set(NEG, on ? sx : 99); pR.copy(loc).applyMatrix4(house.matrixWorld);
    holo.forEach((h, k) => { loc.set(POS, on ? -sx : k === s.focus && k ? -99 : 99); h.p.copy(loc).applyMatrix4(house.matrixWorld); });
    bpM.opacity = 1; scan.visible = on && s.v > .004 && s.v < .996; scan.position.set(sx, (y1 + .6) / 2 - .5, 1.3); scan.scale.y = y1 + .6;
    const sm = small(), side = sm ? 1 : .64, th = Math.tan(13 * Math.PI / 180), needH = 17 + 4.2 * s.e, needW = sm ? 19.5 : 20.5, D = Math.max(needH / 2 / th, needW / 2 / (th * cam.aspect * side)), el = .46, cy = y1 / 2 - (sm ? .6 : 1.7);
    cam.position.set(0, cy + Math.sin(el) * D, 1 + Math.cos(el) * D); cam.lookAt(0, cy, .6); cam.setViewOffset(W, Hh, sm ? 0 : W * .185, 0, W, Hh); cam.updateMatrixWorld();
    R.render(scene, cam);
    const cs = Math.cos(house.rotation.y), sn = Math.sin(house.rotation.y);
    tags.forEach(t => { const k = +t.dataset.k; let best = 1e9, bx = 0, by = 0; [[-6, 5], [6, 5], [-6, -5], [6, -5]].forEach(([x, z]) => { v3.set(x * cs + z * sn, l_y(k), -x * sn + z * cs).project(cam); if (v3.x < best) { best = v3.x; bx = v3.x; by = v3.y; } }); t.style.transform = `translate(${(innerWidth < 760 ? 8 : Math.max(18, ((bx + 1) / 2 * W) - 74)).toFixed(1)}px,${((1 - by) / 2 * Hh).toFixed(1)}px) translateY(-50%)`; t.style.opacity = ease((s.e - .45) * 2.4) * (s.focus < 0 || s.focus === k ? 1 : .28); });
    return s.auto || s.drag || (!s.touched && !still) || Math.abs(s.eT - s.e) + Math.abs(s.vT - s.v) + Math.abs(s.yT - s.ry) > .002;
  }
  const l_y = k => base[k] + lift[k] * s.e + [.1, 1.4, 1.4, .9][k];
  let raf = 0, vis = false, last = 0;
  function loop(now) { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (draw(now, dt) && vis && !document.hidden) raf = requestAnimationFrame(loop); }
  function wake() { if (!raf && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  stage.prepend(R.domElement); R.domElement.setAttribute('aria-hidden', 'true'); label(); paint(s.vT); range.value = s.vT * 100;
  new ResizeObserver(size).observe(stage); size();
  new IntersectionObserver(es => { vis = es[0].isIntersecting; wake(); }, { threshold: .12 }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('on'); });
  R.domElement.addEventListener('webglcontextrestored', () => { root.classList.add('on'); wake(); });
  await R.compileAsync(scene, cam).catch(() => { }); root.classList.add('on');
  return { s, draw, R, wake };
}
