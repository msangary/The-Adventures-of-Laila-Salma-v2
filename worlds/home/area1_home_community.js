// ============================================================================
// AREA 1 — HOME COMMUNITY (apartment block, courtyard garden, gate + guard booth, roundabout & boulevard)
// v2: warm, green, lived-in. All repeated props are InstancedMesh batches sharing a handful of materials.
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';
  const DEG = Math.PI / 180;

  // Explicit-species trees for the hub tree system: [x, z, 'broad'|'pine', scale]
  LS.AREA1_TREES = [
    [-10.0, 5.4, 'broad', 0.68], [9.9, 6.0, 'broad', 0.66], [-10.4, -4.4, 'broad', 0.64], [10.7, -4.6, 'broad', 0.64],
    [10.8, 2.6, 'pine', 0.5], [-10.8, 2.8, 'pine', 0.5], [-6.6, -11.0, 'pine', 0.55], [6.9, -11.0, 'broad', 0.6]
  ];

  LS.area1 = LS.area1 || {};

  // Warm beige paving-stone sidewalk material (hub ring sidewalks)
  LS.area1.getPavingMat = function () {
    if (LS.area1._paving) return LS.area1._paving;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#9d8460'; x.fillRect(0, 0, 256, 256);
    const rows = 8, cols = 4, ph = 256 / rows, pw = 256 / cols;
    let s = 77; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const base = [[214, 188, 146], [205, 176, 132], [222, 197, 156], [196, 168, 126], [212, 182, 140]];
    for (let r = 0; r < rows; r++) {
      for (let k = -1; k < cols + 1; k++) {
        const ox = (r % 2) * pw * 0.5;
        const b = base[Math.floor(rnd() * base.length)];
        const j = (rnd() - 0.5) * 18;
        x.fillStyle = 'rgb(' + Math.round(b[0] + j) + ',' + Math.round(b[1] + j) + ',' + Math.round(b[2] + j * 0.8) + ')';
        const px = k * pw + ox + 2, py = r * ph + 2;
        x.fillRect(px, py, pw - 4, ph - 4);
        x.fillStyle = 'rgba(255,248,225,0.18)'; x.fillRect(px, py, pw - 4, 3);
        x.fillStyle = 'rgba(80,60,35,0.10)'; x.fillRect(px, py + ph - 7, pw - 4, 3);
      }
    }
    for (let i = 0; i < 700; i++) { x.fillStyle = 'rgba(' + (120 + rnd() * 60) + ',' + (95 + rnd() * 50) + ',70,0.10)'; x.fillRect(rnd() * 256, rnd() * 256, 2, 2); }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    LS.area1._paving = LS.makeStylizedPBRMat(0xffffff, { map: tex, microKind: 'stone', microRepX: 10, microRepY: 10, roughness: 0.86 });
    return LS.area1._paving;
  };

  // Slightly deeper warm asphalt-gravel for the roundabout ring road so kerbs, lane lines and paving read clearly
  LS.area1.getRingRoadMat = function () {
    if (!LS.area1._road) LS.area1._road = LS.makeSurfaceMat(LS.createGravelPathTexture(), { color: 0xb4a68c });
    return LS.area1._road;
  };

  // Junction angles (radians, atan2(z,x)) where radiating roads meet the ring
  function ringJunctions() {
    const cfg = LS.OPEN_HUB_CONFIG, out = [];
    ((cfg && cfg.roads && cfg.roads.splines) || []).forEach(sp => {
      [sp.pts[0], sp.pts[sp.pts.length - 1]].forEach(p => {
        const r = Math.hypot(p[0], p[1]);
        if (r > 12 && r < 26) out.push({ a: Math.atan2(p[1], p[0]), hw: sp.width * 0.5, r: r });
      });
    });
    return out;
  }
  function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); }

  LS.buildArea1HomeCommunity = function (worldGroup, W, H) {
    const { addCollider, addCircleCol, addObbCol } = H;
    const D = LS.OPEN_HUB_CONFIG && LS.OPEN_HUB_CONFIG.districts;
    const ha = D && D.homeApartment ? D.homeApartment : { x: 0, z: -6 };
    const hc = D && D.homeCourtyard ? D.homeCourtyard : { x: 0, z: 0, radius: 13.4 };
    let seed = 9091; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const rr = (a, b) => a + rnd() * (b - a);
    const bushAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.bushAmp) || 0.075;

    // ---- shared geometry ---------------------------------------------------
    const gBox = new THREE.BoxGeometry(1, 1, 1); gBox.translate(0, 0.5, 0);
    const gCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10); gCyl.translate(0, 0.5, 0);
    const gPot = new THREE.CylinderGeometry(0.5, 0.36, 1, 12); gPot.translate(0, 0.5, 0);
    const gCone = new THREE.ConeGeometry(0.5, 1, 12); gCone.translate(0, 0.5, 0);
    const gPuff = (function () {
      const g = new THREE.SphereGeometry(1, 9, 6), pp = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < pp.count; i++) {
        v.fromBufferAttribute(pp, i);
        const n = Math.sin(v.x * 4.3 + v.y * 2.1) * Math.cos(v.z * 3.9 + v.x * 1.7) * 0.5 + Math.sin(v.y * 6.1 + v.z * 5.3) * 0.25;
        v.multiplyScalar(1 + n * 0.22); pp.setXYZ(i, v.x, v.y, v.z);
      }
      g.computeVertexNormals();
      return g;
    })();
    const gBloom = new THREE.SphereGeometry(1, 7, 5);
    const gGlobe = new THREE.SphereGeometry(1, 10, 8);
    const mkRBox = function (r) {
      const g = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal;
      const h = 0.5 - r, v = new THREE.Vector3(), q = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        q.set(Math.max(-h, Math.min(h, v.x)), Math.max(-h, Math.min(h, v.y)), Math.max(-h, Math.min(h, v.z)));
        v.sub(q); const len = v.length();
        if (len > 1e-6) { v.multiplyScalar(1 / len); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r); }
      }
      g.translate(0, 0.5, 0);
      return g;
    };
    const gRBox = mkRBox(0.3), gHedgeBox = mkRBox(0.12);

    // ---- shared materials ---------------------------------------------------
    const mStone = LS.makeStylizedPBRMat(0xffffff, { microKind: 'stone', microRepX: 2, microRepY: 2, roughness: 0.86 });
    const mLeaf = LS.makeStylizedPBRMat(0xffffff, { roughness: 0.9, windSway: bushAmp * 0.8 });
    const mHedge = LS.makeStylizedPBRMat(0xffffff, { roughness: 0.92 });
    const mGlow = LS.makeEmissiveMat(0xfff0c8, 0xffd98a, 0.9);
    W.warmWindowMats.push({ mat: mGlow, mult: 0.85, dayMult: 0.3 });

    // ---- instance batches ----------------------------------------------------
    function Batch(geo, mat, cast) { this.geo = geo; this.mat = mat; this.cast = !!cast; this.items = []; }
    const B = {
      box: new Batch(gBox, mStone, true), cyl: new Batch(gCyl, mStone, true), pot: new Batch(gPot, mStone, true),
      cone: new Batch(gCone, mStone, true), puff: new Batch(gPuff, mLeaf, false), hedge: new Batch(gHedgeBox, mHedge, true), bloom: new Batch(gBloom, mLeaf, false),
      globe: new Batch(gGlobe, mGlow, false), rbox: new Batch(gRBox, mStone, true)
    };
    const col = new THREE.Color();
    function put(b, x, y, z, sx, sy, sz, ry, hex, rx, rz) { b.items.push([x, y, z, sx, sy, sz, ry || 0, hex, rx || 0, rz || 0]); }
    function jit(hex, a) { col.setHex(hex); col.offsetHSL((rnd() - 0.5) * a * 0.12, (rnd() - 0.5) * a * 0.25, (rnd() - 0.5) * a * 0.18); return col.getHex(); }
    const box = (x, y, z, sx, sy, sz, hex, ry, rx, rz) => put(B.box, x, y, z, sx, sy, sz, ry, hex, rx, rz);
    const cyl = (x, y, z, d, h, hex) => put(B.cyl, x, y, z, d, h, d, 0, hex);
    const BLOOMSET = new Set([0xe8407f, 0xffc61a, 0xff7a1a, 0x9a5be0, 0xfff1d6, 0xd62839, 0xff6fa3, 0xd9468f, 0xe5484d, 0xe9c46a]);
    const puff = (x, y, z, r, hex, sy) => {
      if (BLOOMSET.has(hex)) put(B.bloom, x, y, z, r * 0.85, r * 0.6, r * 0.85, rnd() * 6.28, hex);
      else put(B.puff, x, y, z, r, r * Math.min(1.15, sy || 0.85), r, rnd() * 6.28, hex);
    };
    const GREENS = [0x4f9a3f, 0x5ea84a, 0x3a7f3c, 0x6db04a, 0x468a3e];
    const BLOOM = [0xe8407f, 0xffc61a, 0xff7a1a, 0x9a5be0, 0xfff1d6, 0xd62839, 0xff6fa3];
    const green = () => jit(GREENS[Math.floor(rnd() * GREENS.length)], 1);
    const bloom = () => BLOOM[Math.floor(rnd() * BLOOM.length)];

    // building-local -> world (building group scale 0.76, 0.78, 0.72)
    const SX = 0.76, SY = 0.78, SZ = 0.72;
    const bx = lx => ha.x + lx * SX, by = ly => ly * SY, bz = lz => ha.z + lz * SZ;

    // =========================================================================
    // 1. FACADE — balconies (railings, flower boxes, pots), awnings, lobby lamps/planters, ivy
    // =========================================================================
    const awnCols = [[0x6f9f6a, 0xf3e7c8], [0xc8623f, 0xf3e7c8], [0x2a9d8f, 0xf3e7c8]];
    function awning(cx, topY, wallZ, w, proj, drop, cA) {
      const n = Math.round(w / 0.33), sw = w / n, len = Math.hypot(proj, drop), tilt = Math.atan2(drop, proj);
      for (let i = 0; i < n; i++) {
        const x = cx - w / 2 + sw * (i + 0.5);
        put(B.box, x, topY - drop * 0.5 - 0.02, wallZ + proj * 0.5, sw * 1.02, 0.05, len, 0, i % 2 ? cA[1] : cA[0], tilt, 0);
        put(B.box, x, topY - drop - 0.17, wallZ + proj - 0.01, sw * 1.02, 0.17, 0.04, 0, i % 2 ? cA[1] : cA[0]);
      }
      put(B.box, cx, topY - 0.04, wallZ + 0.03, w, 0.08, 0.08, 0, 0x8a5a36);
    }
    [-6.2, 0, 6.2].forEach((lx, bi) => {
      [5.6, 9.4].forEach(ly => {
        const cx = bx(lx);
        // top-floor window awnings
        if (ly > 8) awning(cx, by(ly + 0.98), bz(5.9), 2.3, 0.86, 0.38, awnCols[bi]);
        if (lx === 0 && ly < 7) return;
        const top = by(ly - 1.01), front = bz(7.15) - 0.05, back = bz(5.72), hw = 1.38;
        // railing: top rail, mid rail, posts
        put(B.box, cx, top + 0.9, front, hw * 2, 0.06, 0.07, 0, 0x6a4a30);
        put(B.box, cx, top + 0.46, front, hw * 2, 0.04, 0.05, 0, 0xf1e4c6);
        [-hw, hw].forEach(sx => {
          put(B.box, cx + sx, top + 0.9, (front + back) / 2, 0.07, 0.06, front - back, 0, 0x6a4a30);
          put(B.box, cx + sx, top + 0.46, (front + back) / 2, 0.05, 0.04, front - back, 0, 0xf1e4c6);
          put(B.box, cx + sx, top, back, 0.07, 0.9, 0.07, 0, 0xf1e4c6);
        });
        for (let k = 0; k < 8; k++) put(B.box, cx - hw + (k + 0.5) * (hw * 2 / 8), top, front, 0.04, 0.9, 0.04, 0, 0xf1e4c6);
        // hanging flower box (outside rail) with blooms + trailing greens
        put(B.box, cx, top + 0.5, front + 0.19, 2.1, 0.26, 0.26, 0, 0xb8613e);
        put(B.box, cx, top + 0.62, front + 0.19, 2.0, 0.08, 0.22, 0, 0x5a3a26);
        for (let k = 0; k < 11; k++) puff(cx - 0.95 + k * 0.19 + rr(-0.04, 0.04), top + rr(0.76, 0.9), front + 0.19 + rr(-0.05, 0.05), rr(0.07, 0.11), bloom());
        for (let k = 0; k < 7; k++) puff(cx - 0.9 + k * 0.3, top + rr(0.6, 0.7), front + 0.2, rr(0.1, 0.13), green());
        for (let k = 0; k < 6; k++) puff(cx - 0.85 + k * 0.34 + rr(-0.05, 0.05), top + rr(0.18, 0.36), front + 0.3, rr(0.07, 0.1), green(), 1.8);
        // corner pots on the slab
        [-1, 1].forEach(sd => {
          const px = cx + sd * (hw - 0.3), pz = back + 0.32;
          put(B.pot, px, top + 0.02, pz, 0.36, 0.34, 0.36, 0, 0xc2704a);
          puff(px, top + 0.62, pz, 0.28, green(), 1.0);
          puff(px + 0.06, top + 0.9, pz, 0.12, bloom());
          puff(px - 0.1, top + 0.82, pz + 0.05, 0.1, bloom());
        });
      });
    });
    // ground-floor window awnings (over flower planters)
    [-6.2, 6.2].forEach((lx, i) => awning(bx(lx), by(3.3), bz(5.9), 2.3, 0.8, 0.34, awnCols[i === 0 ? 0 : 2]));

    // lobby: wall lanterns, planters with topiary, door glass is added in the building block
    [-1, 1].forEach(sd => {
      const lx = sd * 2.12, lz = bz(6.55);
      put(B.box, lx, 1.62, lz - 0.05, 0.06, 0.08, 0.18, 0, 0x2b3a35);
      put(B.globe, lx, 1.78, lz + 0.05, 0.13, 0.16, 0.13, 0, 0xfff0c8);
      put(B.cone, lx, 1.92, lz + 0.05, 0.28, 0.14, 0.28, 0, 0x2b3a35);
      // stone planters flanking the steps with topiary + flowers
      const px = sd * 3.55, pz = bz(7.1);
      put(B.box, px, 0.0, pz, 1.1, 0.55, 0.62, 0, 0xcdb994);
      put(B.box, px, 0.5, pz, 1.18, 0.1, 0.7, 0, 0xe2d2ac);
      puff(px, 0.95, pz, 0.46, green(), 1.0);
      for (let k = 0; k < 8; k++) puff(px + rr(-0.45, 0.45), rr(0.72, 0.98), pz + rr(-0.2, 0.2), rr(0.1, 0.15), bloom());
    });
    // climbing ivy on corner pilasters + draping from the parapet
    [-1, 1].forEach(sd => {
      const x = ha.x + sd * 7.5;
      for (let k = 0; k < 26; k++) {
        const y = rr(0.3, 8.6);
        puff(x + rr(-0.1, 0.1), y, bz(5.9) + rr(-0.05, 0.3), rr(0.14, 0.26) * (1.0 - y / 20), green(), 1.1);
      }
      for (let k = 0; k < 14; k++) puff(x + rr(-0.15, 0.15), rr(0.8, 5.0), ha.z - 4.2 * 0.98 + rr(-0.15, 0.15) + 3.6, 0.2, green());
    });

    // =========================================================================
    // 2. ROOFTOP GARDEN
    // =========================================================================
    (function roofGarden() {
      const y0 = 9.16, cx = ha.x, zc = ha.z - 4.6;
      const wall = 0xead9b4, cap = 0xf3e8cc;
      // parapet
      const zf = ha.z + 6.6 * SZ, zb = ha.z - 6.6 * SZ;
      put(B.box, cx, y0, zf, 16.2, 0.55, 0.28, 0, wall); put(B.box, cx, y0 + 0.55, zf, 16.4, 0.08, 0.38, 0, cap);
      put(B.box, cx, y0, zb, 16.2, 0.55, 0.28, 0, wall); put(B.box, cx, y0 + 0.55, zb, 16.4, 0.08, 0.38, 0, cap);
      [-1, 1].forEach(sd => {
        put(B.box, cx + sd * 8.0, y0, ha.z, 0.28, 0.55, zf - zb, 0, wall);
        put(B.box, cx + sd * 8.0, y0 + 0.55, ha.z, 0.38, 0.08, zf - zb + 0.2, 0, cap);
      });
      // lawn + stepping slabs
      put(B.box, cx, y0, ha.z, 15.3, 0.12, zf - zb - 0.6, 0, 0x6aa84f);
      for (let i = 0; i < 9; i++) put(B.box, cx - 3.8 + i * 0.95 + rr(-0.05, 0.05), y0 + 0.12, ha.z + 1.6 + Math.sin(i * 0.8) * 0.5, 0.62, 0.04, 0.5, rr(-0.2, 0.2), jit(0xd9c59c, 1));
      // planters along the front parapet
      for (let k = 0; k < 5; k++) {
        const px = cx - 6.0 + k * 3.0, pz = zf - 0.55;
        put(B.box, px, y0 + 0.12, pz, 2.3, 0.45, 0.6, 0, 0x8a5a36);
        for (let j = 0; j < 4; j++) puff(px - 0.85 + j * 0.58, y0 + 0.78, pz + rr(-0.1, 0.1), rr(0.24, 0.33), green(), 1.0);
        for (let j = 0; j < 6; j++) puff(px - 0.95 + j * 0.38, y0 + 1.04, pz + rr(-0.12, 0.12), rr(0.09, 0.14), bloom());
      }
      // pergola with slatted roof, on the east side
      const px0 = cx + 4.5, pz0 = ha.z - 0.2;
      [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].forEach(o => put(B.box, px0 + o[0], y0 + 0.12, pz0 + o[1], 0.14, 2.3, 0.14, 0, 0x7a5233));
      [-1.2, 1.2].forEach(o => put(B.box, px0, y0 + 2.36, pz0 + o, 3.5, 0.12, 0.14, 0, 0x7a5233));
      for (let i = 0; i < 8; i++) put(B.box, px0 - 1.5 + i * 0.43, y0 + 2.46, pz0, 0.1, 0.07, 2.8, 0, 0x8a6240);
      for (let i = 0; i < 12; i++) puff(px0 + rr(-1.5, 1.5), y0 + 2.5, pz0 + rr(-1.2, 1.2), rr(0.18, 0.28), green(), 0.5); // vine on pergola
      put(B.box, px0, y0 + 0.12, pz0 + 0.1, 1.5, 0.4, 0.55, 0, 0xa9744a); // bench
      // little trees in pots
      [[cx - 6.2, ha.z + 0.8], [cx - 2.2, ha.z + 1.8]].forEach(p => {
        put(B.pot, p[0], y0 + 0.1, p[1], 0.7, 0.5, 0.7, 0, 0xc2704a);
        cyl(p[0], y0 + 0.5, p[1], 0.13, 1.2, 0x7d5f48);
        puff(p[0], y0 + 1.9, p[1], 0.7, green(), 0.9); puff(p[0] + 0.35, y0 + 1.6, p[1] + 0.2, 0.45, green(), 0.9); puff(p[0] - 0.35, y0 + 1.55, p[1] - 0.15, 0.45, green(), 0.9);
      });
      // stair-house
      const sx = cx - 1.2, sz = ha.z - 2.9;
      put(B.box, sx, y0, sz, 2.7, 2.1, 2.0, 0, 0xe9d4a8);
      put(B.box, sx, y0 + 2.1, sz, 3.0, 0.16, 2.3, 0, 0x9a3a26);
      put(B.box, sx, y0 + 0.0, sz + 1.01, 0.9, 1.5, 0.05, 0, 0x6b4630);
      put(B.box, sx + 0.85, y0 + 0.9, sz + 1.01, 0.5, 0.5, 0.05, 0, 0x7fb4cf);
      // drooping greens over the parapet edge (front)
      for (let k = 0; k < 20; k++) puff(cx - 7.6 + k * 0.8 + rr(-0.2, 0.2), y0 - 0.12, zf + 0.2, rr(0.18, 0.28), green(), 1.6);
    })();

    // =========================================================================
    // 3. COURTYARD — hedges, pillars, paths, beds, lamps, island curb
    // =========================================================================
    const yardR = hc.radius || 13.4;
    const HR = 12.2;
    const gaps = [[90 * DEG, 14 * DEG], [0, 9 * DEG], [180 * DEG, 9 * DEG]];
    function inGap(a, extra) { return gaps.some(g => angDiff(a, g[0]) < g[1] + (extra || 0)); }
    (function hedges() {
      const dth = (2 * Math.PI) / 58, segLen = dth * HR * 1.12;
      W.area1Hedges = 0;
      for (let k = 0; k < 58; k++) {
        const th = k * dth;
        if (inGap(th, 0.0)) continue;
        const x = hc.x + Math.cos(th) * HR, z = hc.z + Math.sin(th) * HR, ry = -th - Math.PI / 2;
        put(B.hedge, x, 0.05, z, segLen, rr(0.7, 0.82), 0.82, ry, jit(0x3f8a46, 1));
        addObbCol(x, z, ry, segLen * 0.5, 0.4); W.area1Hedges++;
      }
      // hedge-top rosettes of flowers in a few spots
      for (let k = 0; k < 12; k++) { const th = rr(0, 6.28); if (inGap(th, 0.12)) continue; puff(Math.cos(th) * HR, 0.82, Math.sin(th) * HR, rr(0.1, 0.15), bloom()); }
    })();
    // short stone pillars flanking exits and gate (gate pillars are built with the gate)
    [[0, 1], [0, -1], [180 * DEG, 1], [180 * DEG, -1]].forEach(o => {
      const th = o[0], sd = o[1];
      const half = 9 * DEG + 0.045;
      const a = th + sd * half, x = Math.cos(a) * HR, z = Math.sin(a) * HR;
      put(B.box, x, 0.0, z, 0.62, 0.95, 0.62, 0, 0xd8c7a0); put(B.box, x, 0.95, z, 0.78, 0.12, 0.78, 0, 0x9a3a26);
      put(B.globe, x, 1.2, z, 0.14, 0.16, 0.14, 0, 0xfff0c8);
      addCircleCol(x, z, 0.4);
    });
    // courtyard lamps
    function lamp(x, z, h) {
      const H0 = h || 3.1;
      put(B.cyl, x, 0, z, 0.34, 0.3, 0.34, 0, 0x2f4a3f); put(B.cyl, x, 0.3, z, 0.1, H0, 0.1, 0, 0x2f4a3f);
      put(B.cyl, x, H0 + 0.1, z, 0.2, 0.08, 0.2, 0, 0xc9a24a);
      put(B.globe, x, H0 + 0.36, z, 0.2, 0.24, 0.2, 0, 0xfff0c8);
      put(B.cone, x, H0 + 0.58, z, 0.42, 0.24, 0.42, 0, 0x2f4a3f);
      addCircleCol(x, z, 0.2);
    }
    [[-3.6, 11.0], [3.6, 11.0], [-8.4, 7.4], [8.2, 8.2], [-8.8, -0.2], [8.6, -0.2], [-4.6, -2.2], [4.6, -2.2]].forEach(p => lamp(p[0], p[1]));
    // inner sidewalk lamps
    for (let k = 0; k < 12; k++) {
      const th = (k + 0.5) * (2 * Math.PI / 12);
      if (inGap(th, 0.1)) continue;
      const lx = Math.cos(th) * 14.6, lz = Math.sin(th) * 14.6;
      lamp(lx, lz, 3.0);
    }

    // flagstone paths
    const bedRects = [];
    const plazaC = { x: 0, z: 3.0, r: 6.45 };
    function path(pts, width, step) {
      const crv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])));
      const len = crv.getLength(), n = Math.floor(len / (step || 0.62));
      for (let i = 0; i <= n; i++) {
        const u = i / n, p = crv.getPointAt(u), t = crv.getTangentAt(u), nx = -t.z, nz = t.x;
        for (let s = -1; s <= 1; s += 2) {
          const off = s * rr(0.22, 0.42) * (width / 1.5);
          const x = p.x + nx * off + rr(-0.06, 0.06), z = p.z + nz * off + rr(-0.06, 0.06);
          if (Math.hypot(x - plazaC.x, z - plazaC.z) < plazaC.r) continue;
          if (bedRects.some(b => Math.abs(x - b.x) < b.hx + 0.3 && Math.abs(z - b.z) < b.hz + 0.3)) continue;
          put(B.box, x, 0.02, z, rr(0.42, 0.62), 0.07, rr(0.38, 0.52), -Math.atan2(t.z, t.x) + rr(-0.25, 0.25), jit(0x7f6b4a, 1.2));
        }
      }
    }
    // raised beds
    function bed(x, z, w, d, rot, kind) {
      const c = Math.cos(rot), s = Math.sin(rot);
      const wood = 0x8a5a36, soil = 0x4a3426;
      const L = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
      put(B.box, x, 0.02, z, w - 0.1, 0.34, d - 0.1, rot, soil);
      [[0, d / 2 - 0.05, w, 0.1], [0, -d / 2 + 0.05, w, 0.1]].forEach(e => { const p = L(e[0], e[1]); put(B.box, p[0], 0.0, p[1], e[2], 0.42, e[3], rot, wood); });
      [[w / 2 - 0.05, 0], [-w / 2 + 0.05, 0]].forEach(e => { const p = L(e[0], e[1]); put(B.box, p[0], 0.0, p[1], 0.1, 0.42, d, rot, wood); });
      put(B.box, x, 0.42, z, w + 0.04, 0.05, d + 0.04, rot, 0xb07d4f);
      const nx = Math.max(3, Math.round(w / 0.42)), nz = Math.max(2, Math.round(d / 0.42));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const lx = (i + 0.5) / nx * (w - 0.35) - (w - 0.35) / 2 + rr(-0.06, 0.06), lz = (j + 0.5) / nz * (d - 0.35) - (d - 0.35) / 2 + rr(-0.06, 0.06);
        const p = L(lx, lz);
        if (kind === 'flower') {
          puff(p[0], 0.62, p[1], rr(0.17, 0.23), green(), 1.0);
          puff(p[0] + rr(-0.05, 0.05), rr(0.76, 0.92), p[1] + rr(-0.05, 0.05), rr(0.1, 0.16), bloom());
        } else {
          if ((j + i) % 3 === 0) { puff(p[0], 0.6, p[1], 0.2, jit(0x8cc152, 1), 0.7); }
          else if ((j + i) % 3 === 1) { puff(p[0], 0.68, p[1], 0.22, jit(0x3f8a46, 1), 1.0); puff(p[0] + 0.08, 0.84, p[1], 0.07, 0xe5484d); }
          else { puff(p[0], 0.58, p[1], 0.15, jit(0x4f9a4a, 1), 1.2); put(B.cone, p[0], 0.6, p[1], 0.07, 0.15, 0.07, 0, 0xf08a3d, Math.PI, 0); }
        }
      }
      bedRects.push({ x: x, z: z, hx: Math.max(w, d) / 2, hz: Math.max(w, d) / 2 });
      addObbCol(x, z, rot, w / 2 + 0.02, d / 2 + 0.02);
    }
    bed(-5.9, 9.7, 3.2, 1.2, 0.28, 'flower'); bed(5.9, 9.7, 3.2, 1.2, -0.28, 'flower');
    bed(-9.8, -6.6, 1.2, 3.0, 0.1, 'flower');
    bed(9.1, -2.2, 1.2, 3.0, 0.0, 'veg'); bed(9.1, -6.0, 1.2, 3.0, 0.0, 'veg');
    // bed registry used by path() is set up front for hedge-clear spacing; re-run paths after beds
    bedRects.length = 0;
    bedRects.push({ x: -5.9, z: 9.7, hx: 1.7, hz: 1.7 }, { x: 5.9, z: 9.7, hx: 1.7, hz: 1.7 }, { x: 9.1, z: -2.2, hx: 1.6, hz: 1.6 }, { x: 9.1, z: -6, hx: 1.6, hz: 1.6 }, { x: -9.8, z: -6.6, hx: 1.6, hz: 1.6 });
    path([[0.2, 13.7], [-1.0, 11.8], [1.0, 10.2], [-0.1, 9.0]], 1.6);
    path([[-6.0, 3.6], [-8.5, 1.1], [-10.9, 0.6], [-13.9, 0.2]], 1.5);
    path([[6.0, 3.6], [8.4, 1.5], [10.6, 0.4], [13.9, 0.0]], 1.5);
    // Mochi's pet corner: little stone plinth, flowers & a water bowl accent beside the existing doghouse
    for (let k = 0; k < 7; k++) puff(-8.6 + rr(-1.1, 1.1) - 0.9, 0.12, -1.8 + rr(-1.1, 1.1) - 1.1, rr(0.1, 0.16), bloom());

    // =========================================================================
    // 4. GATE + GUARD BOOTH
    // =========================================================================
    const gz = 12.5, gx = 2.75;
    [-1, 1].forEach(sd => {
      const x = sd * gx;
      put(B.box, x, 0, gz, 1.0, 0.3, 1.0, 0, 0xc9b58c); put(B.box, x, 0.3, gz, 0.82, 2.2, 0.82, 0, 0xe6d3a8);
      put(B.box, x, 2.5, gz, 1.08, 0.14, 1.08, 0, 0x9a3a26); put(B.cone, x, 2.64, gz, 0.9, 0.34, 0.9, 0, 0xc2704a);
      put(B.globe, x, 3.02, gz, 0.16, 0.2, 0.16, 0, 0xfff0c8);
      for (let k = 0; k < 14; k++) puff(x + rr(-0.45, 0.45), rr(0.4, 2.3), gz + (rnd() < 0.5 ? 1 : -1) * 0.44, rr(0.1, 0.18), k % 3 === 0 ? 0xd9468f : green(), 1.0);
      addCollider(x, gz, 0.52, 0.52);
      // stone planters outside the pillars
      const px = sd * (gx + 1.55);
      put(B.box, px, 0, gz, 1.4, 0.5, 0.8, 0, 0xcdb994); put(B.box, px, 0.46, gz, 1.5, 0.08, 0.9, 0, 0xe2d2ac);
      for (let k = 0; k < 5; k++) puff(px + rr(-0.55, 0.55), rr(0.62, 0.78), gz + rr(-0.2, 0.2), rr(0.18, 0.26), green(), 1.0);
      for (let k = 0; k < 8; k++) puff(px + rr(-0.6, 0.6), rr(0.8, 0.98), gz + rr(-0.25, 0.25), rr(0.09, 0.14), bloom());
      addCollider(px, gz, 0.72, 0.42);
    });
    // iron arch (curved chain of rails) between pillar tops
    (function arch() {
      const cy = 2.62, rx = gx, ry = 1.1, N = 16;
      for (let i = 0; i < N; i++) {
        const a0 = Math.PI - (i / N) * Math.PI, a1 = Math.PI - ((i + 1) / N) * Math.PI;
        const x0 = Math.cos(a0) * rx, y0 = cy + Math.sin(a0) * ry, x1 = Math.cos(a1) * rx, y1 = cy + Math.sin(a1) * ry;
        const len = Math.hypot(x1 - x0, y1 - y0) + 0.05, ang = Math.atan2(y1 - y0, x1 - x0);
        put(B.box, (x0 + x1) / 2, (y0 + y1) / 2 - 0.07, gz, len, 0.14, 0.16, 0, 0x2f4a3f, 0, ang);
        if (i % 2 === 0 && i > 1 && i < N - 1) puff((x0 + x1) / 2, (y0 + y1) / 2 + 0.04, gz + (i % 4 === 0 ? 0.08 : -0.08), rr(0.12, 0.2), i % 4 === 0 ? 0xd9468f : green(), 0.9);
      }
    })();
    // hanging sign board (two-sided)
    const signTex = LS.createSignTexture('🌿 HOME COMMUNITY 🏡', { bg: '#2f5d46', border: '#e9c46a', color: '#fff8e7', font: 'bold 30px sans-serif', width: 512, height: 96 });
    if (signTex) signTex.encoding = THREE.sRGBEncoding;
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signG = new THREE.Group(); signG.position.set(0, 3.15, gz);
    const sBoard = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.82, 0.1), LS.makeStylizedPBRMat(0x6b4630, { microKind: 'wood', roughness: 0.6 }));
    signG.add(sBoard);
    [0.056, -0.056].forEach((zo, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.38, 0.7), signMat); p.position.z = zo; if (i) p.rotation.y = Math.PI; signG.add(p); });
    worldGroup.add(signG);
    // boom arm (animated by world_home.js through W.gateArmPivot)
    const armPivot = new THREE.Group(); armPivot.position.set(gx - 0.55, 1.0, gz - 0.62);
    const armR = LS.makeToonMat(0xe63946), armW = LS.makeToonMat(0xfffdf8);
    for (let i = 0; i < 6; i++) { const seg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.08), i % 2 ? armW : armR); seg.position.x = -0.38 - i * 0.75; armPivot.add(seg); }
    worldGroup.add(armPivot); W.gateArmPivot = armPivot;
    // guard booth for Uncle Tariq
    (function booth() {
      const bxp = 6.9, bzp = 12.9, ry = 0;
      put(B.box, bxp, 0, bzp, 2.1, 0.18, 2.1, 0, 0xc9b58c);
      put(B.box, bxp, 0.18, bzp, 1.8, 2.0, 1.8, 0, 0xf2dfae);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(o => put(B.box, bxp + o[0] * 0.9, 0.18, bzp + o[1] * 0.9, 0.16, 2.0, 0.16, 0, 0x7a5233));
      put(B.box, bxp, 2.18, bzp, 2.2, 0.14, 2.2, 0, 0x7a5233);
      put(B.cone, bxp, 2.3, bzp, 2.8, 1.15, 2.8, 0, 0x9a3a26);
      put(B.globe, bxp, 3.5, bzp, 0.12, 0.14, 0.12, 0, 0xe9c46a);
      // serving windows (glass) on the gate-facing (-x) and road-facing (+z) sides
      put(B.box, bxp - 0.91, 1.05, bzp, 0.04, 0.8, 1.1, 0, 0x7fb4cf);
      put(B.box, bxp, 1.05, bzp + 0.91, 1.1, 0.8, 0.04, 0, 0x7fb4cf);
      put(B.box, bxp - 1.0, 0.98, bzp, 0.2, 0.06, 1.4, 0, 0x7a5233);
      put(B.box, bxp, 0.98, bzp + 1.0, 1.4, 0.06, 0.2, 0, 0x7a5233);
      // flower box + pot
      put(B.box, bxp - 1.0, 0.18, bzp + 0.95, 0.3, 0.3, 0.8, 0, 0xb8613e);
      for (let k = 0; k < 6; k++) puff(bxp - 1.0, 0.62, bzp + 0.6 + k * 0.14, 0.12, bloom());
      put(B.pot, bxp + 1.25, 0, bzp + 0.9, 0.46, 0.42, 0.46, 0, 0xc2704a); puff(bxp + 1.25, 0.72, bzp + 0.9, 0.34, green(), 1.0);
      addCollider(bxp, bzp, 1.05, 1.05);
      const tex = LS.createSignTexture('🛡️ GATE · UNCLE TARIQ', { bg: '#fff8ec', border: '#2a9d8f', color: '#2b3a34', font: 'bold 30px sans-serif', width: 512, height: 96 });
      if (tex) tex.encoding = THREE.sRGBEncoding;
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.28), new THREE.MeshBasicMaterial({ map: tex }));
      sp.position.set(bxp, 1.98, bzp + 0.93); worldGroup.add(sp);
      const sp2 = sp.clone(); sp2.position.set(bxp - 0.93, 1.98, bzp); sp2.rotation.y = -Math.PI / 2; worldGroup.add(sp2);
    })();

    // =========================================================================
    // 5. ROUNDABOUT — island curb, ring curbs with gaps, centre lane dashes, crosswalks, parked car
    // =========================================================================
    const curbMat = LS.makeStylizedPBRMat(0xa8956f, { microKind: 'stone', microRepX: 6, microRepY: 1, roughness: 0.8 });
    function curbGeo(r0, r1, h, arcs) {
      const parts = [];
      arcs.forEach(a => {
        const pts = [new THREE.Vector2(r0, 0), new THREE.Vector2(r0, h), new THREE.Vector2(r1, h), new THREE.Vector2(r1, 0)];
        const segs = Math.max(2, Math.ceil(a[1] / (5 * DEG)));
        parts.push(new THREE.LatheGeometry(pts, segs, a[0], a[1]));
      });
      let total = 0; parts.forEach(g => { total += g.attributes.position.count; });
      // merge (indexed -> keep index offsets)
      const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), idx = [];
      let vo = 0;
      parts.forEach(g => {
        pos.set(g.attributes.position.array, vo * 3); nor.set(g.attributes.normal.array, vo * 3);
        const gi = g.index.array; for (let i = 0; i < gi.length; i++) idx.push(gi[i] + vo);
        vo += g.attributes.position.count;
      });
      const m = new THREE.BufferGeometry();
      m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setIndex(idx);
      return m;
    }
    // lathe phi is measured from +Z toward +X; our angles are atan2(z,x): phi = PI/2 - theta
    function arcsExcluding(gapList) {
      // returns [[phiStart, phiLen]] covering the circle minus gaps (gapList in theta radians: [center, halfWidth])
      const pts = [];
      gapList.forEach(g => { pts.push([g[0] - g[1], g[0] + g[1]]); });
      // normalise to [0, 2pi)
      const norm = a => { while (a < 0) a += Math.PI * 2; while (a >= Math.PI * 2) a -= Math.PI * 2; return a; };
      const cuts = [];
      pts.forEach(p => cuts.push([norm(p[0]), norm(p[1])]));
      // sample the circle finely and build runs of "solid"
      const N = 720, runs = []; let start = -1;
      const solid = i => { const th = (i + 0.5) / N * Math.PI * 2; return !cuts.some(c => (c[0] <= c[1]) ? (th >= c[0] && th <= c[1]) : (th >= c[0] || th <= c[1])); };
      for (let i = 0; i <= N; i++) {
        const s = i < N && solid(i);
        if (s && start < 0) start = i;
        if (!s && start >= 0) { runs.push([start, i]); start = -1; }
      }
      return runs.map(r => { const t0 = r[0] / N * Math.PI * 2, t1 = r[1] / N * Math.PI * 2; return [Math.PI / 2 - t1, t1 - t0]; });
    }
    const junc = ringJunctions();
    const innerGaps = [[90 * DEG, 14.5 * DEG], [0, 9.5 * DEG], [180 * DEG, 9.5 * DEG]];
    const outerGaps = junc.map(j => [j.a, (j.hw + 0.7) / 22.6]).concat([[90 * DEG, 8 * DEG], [-90 * DEG, 8 * DEG], [0, 8 * DEG], [180 * DEG, 8 * DEG]]);
    const islandGaps = [[90 * DEG, 14.5 * DEG], [0, 9.5 * DEG], [180 * DEG, 9.5 * DEG]];
    [[yardR - 0.05, yardR + 0.28, 0.16, islandGaps], [15.15, 15.5, 0.13, innerGaps], [22.5, 22.85, 0.13, outerGaps]].forEach(c => {
      const mesh = new THREE.Mesh(curbGeo(c[0], c[1], c[2], arcsExcluding(c[3])), curbMat);
      mesh.position.set(hc.x, 0.014, hc.z); mesh.receiveShadow = true; mesh.castShadow = false; worldGroup.add(mesh);
    });
    // lane dashes (centre line) + zebra crosswalks across the ring road
    const paint = 0xf6efd6;
    for (let k = 0; k < 120; k++) {
      const th = k * (Math.PI * 2 / 120);
      if (junc.some(j => angDiff(th, j.a) < (j.hw + 1.6) / 19) || [90, -90, 0, 180].some(d => angDiff(th, d * DEG) < 0.13)) continue;
      put(B.box, hc.x + Math.cos(th) * 19, 0.046, hc.z + Math.sin(th) * 19, 1.35, 0.006, 0.11, -th - Math.PI / 2, 0xf1d98a);
    }
    [90, -90, 0, 180].forEach(d => {
      const th = d * DEG;
      for (let i = -3; i <= 3; i++) {
        const t = i * 0.95, c = Math.cos(th), s = Math.sin(th);
        for (let r = 0; r < 1; r++) put(B.box, hc.x + c * 19 - s * t, 0.046, hc.z + s * 19 + c * t, 0.55, 0.006, 6.0, -th - Math.PI / 2 + Math.PI / 2 * 0, paint, 0, 0);
      }
    });
    // solid white edge lines along both kerbs of the ring road
    [[16.0, 16.12, innerGaps], [21.88, 22.0, outerGaps]].forEach(c => {
      const mesh = new THREE.Mesh(curbGeo(c[0], c[1], 0.006, arcsExcluding(c[2])), new THREE.MeshStandardMaterial({ color: 0xf3ead0, roughness: 0.9 }));
      mesh.position.set(hc.x, 0.046, hc.z); mesh.receiveShadow = true; worldGroup.add(mesh);
    });
    // parked family car near the gate (on the ring road, kerb-side)
    (function car() {
      const x = -5.9, z = 16.7, th = Math.atan2(z, x), tx = -Math.sin(th), tz = Math.cos(th), ry = Math.atan2(tx, tz);
      const body = 0x7c8a96;
      const L = (lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];
      const put3 = (b, lx, y, lz, sx, sy, sz, hex) => { const p = L(lx, lz); put(b, p[0], y, p[1], sx, sy, sz, ry, hex); };
      put3(B.rbox, 0, 0.3, 0, 1.85, 0.72, 4.3, body);
      put3(B.rbox, 0, 0.9, -0.15, 1.66, 0.6, 2.4, 0x5a7a92);
      put3(B.rbox, 0, 1.46, -0.15, 1.7, 0.1, 2.2, body);
      [[-0.88, 1.32], [0.88, 1.32], [-0.88, -1.32], [0.88, -1.32]].forEach(w => {
        const p = L(w[0] + (w[0] < 0 ? -0.05 : 0.17), w[1]); put(B.cyl, p[0], 0.34, p[1], 0.68, 0.24, 0.68, ry, 0x2b2b2b, 0, Math.PI / 2);
      });
      [-0.6, 0.6].forEach(o => { put3(B.box, o, 0.55, 2.16, 0.4, 0.14, 0.05, 0xfff3c4); put3(B.box, o, 0.55, -2.16, 0.4, 0.14, 0.05, 0xe5484d); });
      addObbCol(x, z, ry, 1.0, 2.2);
    })();

    // =========================================================================
    // flush batches into InstancedMeshes
    // =========================================================================
    const dm = new THREE.Object3D(), c2 = new THREE.Color(), lin = new THREE.Color();
    let totalInst = 0;
    Object.keys(B).forEach(key => {
      const b = B[key], n = b.items.length; if (!n) return;
      const im = new THREE.InstancedMesh(b.geo, b.mat, n);
      im.castShadow = b.cast; im.receiveShadow = true; im.frustumCulled = false; im.userData.noBatch = true; im.name = 'area1_' + key;
      for (let i = 0; i < n; i++) {
        const it = b.items[i];
        dm.position.set(it[0], it[1], it[2]); dm.rotation.set(it[8], it[6], it[9], 'YXZ'); dm.scale.set(it[3], it[4], it[5]); dm.updateMatrix();
        im.setMatrixAt(i, dm.matrix); c2.setHex(it[7]); lin.setHex(it[7]).convertSRGBToLinear(); c2.lerp(lin, 0.8); im.setColorAt(i, c2);
      }
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      worldGroup.add(im); totalInst += n;
    });
    W.area1Stats = { instances: totalInst, batches: Object.keys(B).filter(k => B[k].items.length).length, hedges: W.area1Hedges };
  };
})(window.LailaSalma);
