// ============================================================================
// STUDIO GHIBLI SCULPTED INTERIOR FURNITURE LIBRARY (LS.aptFurniture)
// High-detail beveled, lathe-turned, cloth-draped & hand-painted 3D furniture
// for Laila & Salma's Blueprint Apartment (zero primitive cubes!).
// ============================================================================
(function (LS) {
  'use strict';

  const F = {};
  LS.aptFurniture = F;

  // --------------------------------------------------------------------------
  // SHARED HAND-PAINTED GHIBLI TEXTURES (Cached once per session!)
  // --------------------------------------------------------------------------
  const texCache = {};

  function getOakTex(variant) {
    const key = 'oak_' + (variant || 'warm');
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const palettes = {
      warm:  { base: '#b07a48', mid: '#9d6839', grain: 'rgba(72,40,16,0.34)',  hi: 'rgba(255,232,200,0.16)' },
      light: { base: '#c99c6e', mid: '#ba8b5c', grain: 'rgba(84,52,24,0.26)',  hi: 'rgba(255,240,218,0.16)' },
      taupe: { base: '#87786b', mid: '#78695c', grain: 'rgba(48,38,30,0.22)',  hi: 'rgba(245,236,224,0.12)' },
      cream: { base: '#dfd0ba', mid: '#d1be9f', grain: 'rgba(88,68,48,0.18)',  hi: 'rgba(255,250,240,0.16)' }
    };
    const p = palettes[variant || 'warm'] || palettes.warm;
    ctx.fillStyle = p.base; ctx.fillRect(0, 0, 512, 512);
    // Soft watercolor wood washes
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? p.mid : p.hi;
      ctx.globalAlpha = 0.30;
      ctx.fillRect(0, i * 32, 512, 18 + (i % 3) * 6);
    }
    ctx.globalAlpha = 1.0;
    // Flowing organic grain lines
    ctx.strokeStyle = p.grain;
    ctx.lineWidth = 2.4;
    for (let g = 0; g < 38; g++) {
      const y0 = g * 13.8;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(160, y0 + Math.sin(g) * 6, 350, y0 - Math.cos(g * 0.7) * 6, 512, y0 + Math.sin(g * 1.3) * 4);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache[key] = tex;
    return tex;
  }

  function getPatchworkQuiltTex() {
    if (texCache.patchwork) return texCache.patchwork;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const cols = ['#df7d93', '#e8c45e', '#75b58c', '#6ba3cc', '#a98bc7', '#e59b6c'];
    const grid = 6, sz = 512 / grid;
    for (let r = 0; r < grid; r++) {
      for (let col = 0; col < grid; col++) {
        ctx.fillStyle = cols[(r * 2 + col * 3) % cols.length];
        ctx.fillRect(col * sz, r * sz, sz, sz);
        // Soft hand-painted inner glow
        ctx.fillStyle = 'rgba(255,250,240,0.14)';
        ctx.fillRect(col * sz + 6, r * sz + 6, sz - 12, sz - 12);
        // Crisp stitched seam lines
        ctx.strokeStyle = 'rgba(68,44,36,0.42)';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 4]);
        ctx.strokeRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
      }
    }
    ctx.setLineDash([]);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.patchwork = tex;
    return tex;
  }

  function getRainbowThrowTex() {
    if (texCache.rainbowThrow) return texCache.rainbowThrow;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const bands = ['#e07889', '#eba663', '#ebd465', '#7ec296', '#6da4d8', '#ae90d4', '#e07889'];
    const bh = 512 / bands.length;
    bands.forEach((hex, i) => {
      ctx.fillStyle = hex;
      ctx.fillRect(0, i * bh, 512, bh + 2);
      // Soft woven knit stripes
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let x = 0; x < 512; x += 14) {
        ctx.fillRect(x, i * bh + 4, 4, bh - 8);
      }
      ctx.fillStyle = 'rgba(72,46,38,0.18)';
      ctx.fillRect(0, i * bh, 512, 3);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.rainbowThrow = tex;
    return tex;
  }

  function getColorfulFloralDuvetTex() {
    if (texCache.floralDuvet) return texCache.floralDuvet;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    // Cheerful sky-periwinkle & soft aqua watercolor base with subtle striped quilting
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, '#74b7dc');
    bg.addColorStop(0.5, '#8ac7df');
    bg.addColorStop(1, '#9d9ce0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
    // Soft diagonal pastel scallop/stripe waves
    for (let i = -2; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 246, 224, 0.22)' : 'rgba(244, 152, 174, 0.24)';
      ctx.fillRect(0, i * 64, 512, 24);
    }
    // Hand-painted whimsical Studio Ghibli flowers, stars & mint leaves!
    const petals = ['#ff8fab', '#ffd166', '#fff3d6', '#ff9f68', '#c7a4ff'];
    for (let r = 0; r < 6; r++) {
      for (let col = 0; col < 6; col++) {
        const fx = 42 + col * 84 + ((r % 2) * 32);
        const fy = 42 + r * 84;
        // Mint leaves
        ctx.fillStyle = '#6ec292';
        ctx.beginPath(); ctx.ellipse(fx - 16, fy + 10, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + 16, fy + 10, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
        // 5-petal blossom
        ctx.fillStyle = petals[(r * 3 + col) % petals.length];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffe169';
        ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Subtle soft fabric shadow folds
    for (let i = 0; i < 12; i++) {
      const grad = ctx.createLinearGradient(0, i * 44, 512, i * 44 + 24);
      grad.addColorStop(0, 'rgba(54,48,88,0)');
      grad.addColorStop(0.5, 'rgba(54,48,88,0.14)');
      grad.addColorStop(1, 'rgba(54,48,88,0)');
      ctx.fillStyle = grad; ctx.fillRect(0, i * 44, 512, 24);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.floralDuvet = tex;
    return tex;
  }

  F.createColorfulSistersCarpetTex = function () {
    if (texCache.sistersCarpet) return texCache.sistersCarpet;
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 768;
    const ctx = c.getContext('2d');
    // Warm cream braided outer border
    ctx.fillStyle = '#f5e8d2'; ctx.fillRect(0, 0, 1024, 768);
    // Decorative scalloped fringe trim around edges
    ctx.fillStyle = '#e88b9c'; ctx.fillRect(28, 28, 968, 712);
    ctx.fillStyle = '#f7d16c'; ctx.fillRect(48, 48, 928, 672);
    ctx.fillStyle = '#6ec2b8'; ctx.fillRect(64, 64, 896, 640);
    // Joyful woven rainbow-pastel bands across the center!
    const bands = ['#f28da4', '#f7b267', '#fae178', '#78c99e', '#6cb8e6', '#a98fe0', '#f28da4', '#f7b267', '#fae178'];
    const innerY = 82, innerH = 604;
    const bh = innerH / bands.length;
    bands.forEach((hex, idx) => {
      const y = innerY + idx * bh;
      ctx.fillStyle = hex;
      ctx.fillRect(82, y, 860, bh + 1);
      // Woven yarn texture horizontal stitches
      ctx.fillStyle = 'rgba(255,252,244,0.22)';
      for (let x = 88; x < 934; x += 22) {
        ctx.fillRect(x, y + 6, 12, 4);
        ctx.fillRect(x + 8, y + bh - 12, 12, 4);
      }
      // Cheerful repeating cream diamonds & little stars on alternating stripes!
      ctx.fillStyle = 'rgba(255, 250, 238, 0.72)';
      for (let x = 128; x < 910; x += 72) {
        const cy = y + bh * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, cy - 11); ctx.lineTo(x + 11, cy); ctx.lineTo(x, cy + 11); ctx.lineTo(x - 11, cy);
        ctx.closePath(); ctx.fill();
      }
    });
    // Cute woven border stitch lines
    ctx.strokeStyle = 'rgba(92,62,48,0.25)'; ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]); ctx.strokeRect(18, 18, 988, 732); ctx.setLineDash([]);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.sistersCarpet = tex;
    return tex;
  };

  F.createGhibliWindowVistaTex = function () {
    if (texCache.ghibliVista) return texCache.ghibliVista;
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 640;
    const ctx = c.getContext('2d');
    // Luminous Studio Ghibli morning sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#3a90dc');
    sky.addColorStop(0.45, '#72c2f4');
    sky.addColorStop(0.78, '#c5ebfc');
    sky.addColorStop(1, '#fff3cf');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1024, 640);

    // Warm golden morning sun & soft atmospheric halo
    const sunGrad = ctx.createRadialGradient(785, 138, 16, 785, 138, 180);
    sunGrad.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
    sunGrad.addColorStop(0.28, 'rgba(255, 238, 176, 0.55)');
    sunGrad.addColorStop(1, 'rgba(255, 238, 176, 0)');
    ctx.fillStyle = sunGrad; ctx.fillRect(580, 0, 420, 340);

    // Sculpted multi-layered Ghibli Cumulus Clouds (periwinkle undersides + cream sunlit tops!)
    function drawCloud(cx, cy, sc) {
      const puffs = [[-64, 18, 42], [-22, 4, 56], [28, -4, 64], [78, 14, 46], [0, 22, 54]];
      ctx.fillStyle = 'rgba(148, 178, 218, 0.48)';
      puffs.forEach(p => { ctx.beginPath(); ctx.arc(cx + p[0] * sc, cy + (p[1] + 10) * sc, p[2] * sc, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = 'rgba(255, 253, 246, 0.96)';
      puffs.forEach(p => { ctx.beginPath(); ctx.arc(cx + p[0] * sc, cy + p[1] * sc, p[2] * sc, 0, Math.PI * 2); ctx.fill(); });
    }
    drawCloud(210, 148, 1.15);
    drawCloud(565, 118, 0.88);
    drawCloud(895, 215, 0.78);

    // Far misty blue-violet mountain ridge
    ctx.fillStyle = '#8db4cf';
    ctx.beginPath();
    ctx.moveTo(0, 415); ctx.quadraticCurveTo(185, 315, 390, 382);
    ctx.quadraticCurveTo(620, 290, 840, 365); ctx.quadraticCurveTo(960, 335, 1024, 372);
    ctx.lineTo(1024, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();

    // Sparkling sunlit blue bay / river ribbon in the valley
    const water = ctx.createLinearGradient(0, 395, 0, 455);
    water.addColorStop(0, '#6bc0ea'); water.addColorStop(1, '#9be0f7');
    ctx.fillStyle = water; ctx.fillRect(0, 396, 1024, 62);
    ctx.fillStyle = 'rgba(255,250,224,0.65)';
    for (let i = 0; i < 14; i++) ctx.fillRect(680 + (i % 5) * 32 - i * 8, 404 + i * 3.5, 38 - i * 1.4, 2.5);

    // Midground sunlit rolling emerald hills
    ctx.fillStyle = '#6db364';
    ctx.beginPath();
    ctx.moveTo(0, 458); ctx.quadraticCurveTo(220, 392, 470, 446);
    ctx.quadraticCurveTo(750, 492, 1024, 418); ctx.lineTo(1024, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();

    // Charming Ghibli Mediterranean / Garden Town Houses with warm terracotta roofs!
    function drawVilla(x, y, w, h, wallHex, roofHex) {
      ctx.fillStyle = wallHex; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = roofHex;
      ctx.beginPath(); ctx.moveTo(x - 8, y + 2); ctx.lineTo(x + w * 0.5, y - h * 0.45); ctx.lineTo(x + w + 8, y + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(x + w * 0.22, y + h * 0.28, w * 0.18, h * 0.28);
      ctx.fillRect(x + w * 0.60, y + h * 0.28, w * 0.18, h * 0.28);
    }
    drawVilla(245, 416, 62, 46, '#faeed9', '#cf6a4c');
    drawVilla(322, 424, 52, 40, '#f4e3c8', '#d97b54');
    drawVilla(695, 434, 68, 48, '#fbf2e0', '#c86044');
    drawVilla(782, 426, 54, 42, '#f3e5cc', '#d77852');

    // Foreground lush sunlit garden terrace, cypress trees & blossoming sakura canopy!
    ctx.fillStyle = '#4e964b';
    ctx.beginPath();
    ctx.moveTo(0, 520); ctx.quadraticCurveTo(320, 472, 640, 518);
    ctx.quadraticCurveTo(860, 545, 1024, 490); ctx.lineTo(1024, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();

    // Tall Mediterranean cypress silhouettes
    [[148, 465, 16, 72], [435, 476, 13, 56], [892, 462, 18, 82]].forEach(tr => {
      ctx.fillStyle = '#2f6a3c';
      ctx.beginPath(); ctx.ellipse(tr[0], tr[1], tr[2], tr[3], 0, 0, Math.PI * 2); ctx.fill();
    });

    // Lush foreground Ghibli leafy boughs & blossoming pink sakura branches framing the corners!
    function drawTreeCanopy(cx, cy, r, cDark, cMid, cHi) {
      ctx.fillStyle = cDark;
      for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.35 + 14, r * 0.62, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = cMid;
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.30, r * 0.55, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = cHi;
      for (let i = 0; i < 4; i++) { const a = i * 1.4 - 0.8; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.35, cy - r * 0.20 + Math.sin(a) * r * 0.15, r * 0.36, 0, Math.PI * 2); ctx.fill(); }
    }
    drawTreeCanopy(72, 540, 115, '#2e6b3a', '#4fa052', '#8cd46c');
    drawTreeCanopy(955, 535, 125, '#c96f8c', '#f2a4bc', '#ffdce8');
    drawTreeCanopy(530, 588, 95, '#357740', '#5eb05c', '#9ee078');

    // Distant gliding white birds in the morning sky
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [[410, 210, 11], [442, 198, 9], [468, 214, 8]].forEach(b => {
      ctx.beginPath(); ctx.moveTo(b[0] - b[2], b[1] + 4); ctx.quadraticCurveTo(b[0] - b[2] * 0.4, b[1] - 4, b[0], b[1] + 2);
      ctx.quadraticCurveTo(b[0] + b[2] * 0.4, b[1] - 4, b[0] + b[2], b[1] + 4); ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.ghibliVista = tex;
    return tex;
  };

  function getCatSketchTex(bgHex) {
    const key = 'cat_' + (bgHex || 'white');
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex || '#fffdf7'; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#4e423b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    // Cute hand-drawn cat face doodle!
    ctx.beginPath(); ctx.arc(128, 138, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(82, 102); ctx.lineTo(74, 52); ctx.lineTo(116, 86); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(174, 102); ctx.lineTo(182, 52); ctx.lineTo(140, 86); ctx.stroke();
    ctx.fillStyle = '#4e423b';
    ctx.beginPath(); ctx.arc(108, 132, 6, 0, Math.PI * 2); ctx.arc(148, 132, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(120, 148); ctx.quadraticCurveTo(128, 158, 136, 148); ctx.stroke();
    // Whiskers
    [136, 150].forEach(wy => {
      ctx.beginPath(); ctx.moveTo(54, wy); ctx.lineTo(86, wy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(202, wy); ctx.lineTo(170, wy + 2); ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(c);
    texCache[key] = tex;
    return tex;
  }

  // --------------------------------------------------------------------------
  // SCULPTED 3D GEOMETRY PRIMITIVES (Beveled, Organic, Lathe & Cloth!)
  // --------------------------------------------------------------------------
  function makeRoundedShape(w, h, r) {
    const rad = Math.min(r || 0.03, w * 0.45, h * 0.45);
    const hw = w * 0.5, hh = h * 0.5;
    const s = new THREE.Shape();
    s.moveTo(-hw + rad, -hh);
    s.lineTo(hw - rad, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
    s.lineTo(hw, hh - rad);
    s.quadraticCurveTo(hw, hh, hw - rad, hh);
    s.lineTo(-hw + rad, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
    s.lineTo(-hw, -hh + rad);
    s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
    return s;
  }

  // Smooth beveled 3D block centered at origin (replaces harsh BoxGeometry!)
  function createRoundedBox(w, h, d, radius, bevel, mat) {
    const b = Math.min(bevel || 0.015, w * 0.2, h * 0.2, d * 0.2);
    const shape = makeRoundedShape(Math.max(0.01, w - b * 2), Math.max(0.01, h - b * 2), radius || 0.03);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.005, d - b * 2),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 5
    });
    geo.center();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Plump sculpted pillow with pinched seams & soft organic center puff!
  function createSculptedPillow(w, h, d, mat, seed) {
    const geo = new THREE.BoxGeometry(w, h, d, 10, 6, 8);
    const pos = geo.attributes.position;
    const s = seed || 1.0;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nx = x / (w * 0.5), ny = y / (h * 0.5), nz = z / (d * 0.5);
      // Pinch edges & puff center organically
      const puff = Math.cos(nx * Math.PI * 0.46) * Math.cos(nz * Math.PI * 0.46);
      const pinch = 0.28 + 0.72 * Math.max(0, puff);
      const crease = Math.sin(nx * 3.1 + s) * Math.cos(nz * 2.5 + s) * 0.014;
      y = y * pinch + (ny > 0 ? puff * h * 0.18 + crease : -puff * h * 0.08);
      // Slightly flare corners like real sewn pillow ears
      const cornerFlare = 1.0 + 0.06 * Math.abs(nx * nz);
      pos.setXYZ(i, x * cornerFlare, y, z * cornerFlare);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Organic draped blanket/duvet wrapping over a mattress with wavy side & foot folds!
  function createDrapedBlanket(w, len, thickness, sideDrop, footDrop, mat, opts) {
    const cfg = opts || {};
    const segX = cfg.segX || 22, segZ = cfg.segZ || 24;
    const geo = new THREE.PlaneGeometry(w + sideDrop * 2, len + footDrop, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const halfW = w * 0.5;
    const halfL = len * 0.5;
    const waveAmp = cfg.waveAmp !== undefined ? cfg.waveAmp : 0.028;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let z = pos.getZ(i) + footDrop * 0.5; // shift so back stays aligned, front drapes over foot
      let y = thickness;

      // Natural organic ripples across top of duvet
      y += Math.sin(x * 5.2 + z * 2.6 + (cfg.seed || 0)) * waveAmp
        + Math.cos(z * 6.5 - x * 3.1) * (waveAmp * 0.6);

      // Softly bend down over Left & Right edges of the mattress
      const ax = Math.abs(x);
      if (ax > halfW) {
        const over = ax - halfW;
        const t = Math.min(1, over / Math.max(0.01, sideDrop));
        const fold = Math.sin(z * 11.0 + (x > 0 ? 0.5 : 2.1)) * 0.025 * t;
        x = Math.sign(x) * (halfW + Math.sin(t * Math.PI * 0.5) * 0.07 + fold);
        y -= (1 - Math.cos(t * Math.PI * 0.5)) * sideDrop + Math.abs(fold) * 0.4;
      }

      // Softly drape over the foot edge (+Z)
      if (z > halfL && footDrop > 0.01) {
        const overZ = z - halfL;
        const tz = Math.min(1, overZ / Math.max(0.01, footDrop));
        const foldZ = Math.sin(x * 12.5 + 1.2) * 0.028 * tz;
        z = halfL + Math.sin(tz * Math.PI * 0.5) * 0.07 + foldZ;
        y -= (1 - Math.cos(tz * Math.PI * 0.5)) * footDrop;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Tapered wooden furniture leg
  function createTaperedLeg(h, rTop, rBot, mat) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 10), mat);
    m.castShadow = true;
    return m;
  }

  // Sleek metallic U-shaped cabinet handle
  function createUHandle(len, depth, radius, mat, horizontal) {
    const hl = len * 0.5;
    const pts = horizontal
      ? [new THREE.Vector3(-hl, 0, 0), new THREE.Vector3(-hl, 0, depth), new THREE.Vector3(hl, 0, depth), new THREE.Vector3(hl, 0, 0)]
      : [new THREE.Vector3(0, -hl, 0), new THREE.Vector3(0, -hl, depth), new THREE.Vector3(0, hl, depth), new THREE.Vector3(0, hl, 0)];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.25);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius || 0.008, 6, false), mat);
  }

  // Sculpted terracotta potted succulent (matches the desks in the sisters' room art!)
  function buildPottedSucculent(scale) {
    const g = new THREE.Group();
    const potPts = [
      new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.055, 0.0),
      new THREE.Vector2(0.074, 0.11), new THREE.Vector2(0.082, 0.118),
      new THREE.Vector2(0.082, 0.135), new THREE.Vector2(0.068, 0.135),
      new THREE.Vector2(0.062, 0.115)
    ];
    const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 14), LS.makeToonMat(0xc96b45));
    pot.castShadow = true; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.02, 10), LS.makeToonMat(0x523725));
    soil.position.y = 0.118; g.add(soil);
    const leafMat = LS.makeToonMat(0x5e8f56);
    const leafMat2 = LS.makeToonMat(0x74a867);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const tier = i < 4 ? 0 : 1;
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.024, tier === 0 ? 0.12 : 0.095, 6), tier === 0 ? leafMat : leafMat2);
      lf.position.set(Math.cos(a) * (tier === 0 ? 0.024 : 0.042), 0.165, Math.sin(a) * (tier === 0 ? 0.024 : 0.042));
      lf.rotation.z = -Math.cos(a) * (tier === 0 ? 0.28 : 0.52);
      lf.rotation.x = Math.sin(a) * (tier === 0 ? 0.28 : 0.52);
      g.add(lf);
    }
    if (scale) g.scale.setScalar(scale);
    return g;
  }

  // Sculpted cup of colorful pencils!
  function buildPencilCup() {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.11, 12), LS.makeToonMat(0xeae0d2));
    cup.position.y = 0.055; cup.castShadow = true; g.add(cup);
    const cols = [0xe76f51, 0xf4a261, 0xe9c46a, 0x2a9d8f, 0x457b9d, 0x9b5de5];
    cols.forEach((hex, i) => {
      const a = (i / cols.length) * Math.PI * 2;
      const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.17, 6), LS.makeToonMat(hex));
      pen.position.set(Math.cos(a) * 0.018, 0.105, Math.sin(a) * 0.018);
      pen.rotation.z = -Math.cos(a) * 0.14;
      pen.rotation.x = Math.sin(a) * 0.14;
      g.add(pen);
    });
    return g;
  }

  // Adorable tan floppy-eared plush bunny (for Salma's slatted bed!)
  function buildFloppyPlushBunny() {
    const g = new THREE.Group();
    const furMat = LS.makeToonMat(0xb99373);
    const bellyMat = LS.makeToonMat(0xdec4aa);
    const noseMat = LS.makeToonMat(0x52392d);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), furMat);
    body.scale.set(0.95, 1.15, 0.85); body.position.set(0, 0.12, 0); body.castShadow = true; g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), bellyMat);
    belly.position.set(0, 0.12, 0.06); g.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), furMat);
    head.position.set(0, 0.27, 0.01); head.castShadow = true; g.add(head);
    // Floppy ears draping down sides of head!
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), furMat);
      ear.scale.set(0.75, 2.35, 0.55);
      ear.position.set(side * 0.095, 0.22, 0.0);
      ear.rotation.z = side * 0.34;
      g.add(ear);
      // Cute arms & stubby sitting legs
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), furMat);
      arm.scale.set(0.85, 1.55, 0.85);
      arm.position.set(side * 0.10, 0.14, 0.05); arm.rotation.z = side * 0.55; g.add(arm);
      const leg = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), furMat);
      leg.scale.set(0.9, 0.8, 1.55);
      leg.position.set(side * 0.072, 0.04, 0.095); g.add(leg);
      // Eyes
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 6, 6), noseMat);
      eye.position.set(side * 0.035, 0.285, 0.088); g.add(eye);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), noseMat);
    nose.position.set(0, 0.26, 0.096); g.add(nose);
    return g;
  }

  // --------------------------------------------------------------------------
  // 1. SALMA'S SLATTED-HEADBOARD OAK TWIN BED (Top-Left of Sisters' Sheet!)
  // --------------------------------------------------------------------------
  // 1. SALMA'S PANELED-HEADBOARD OAK SINGLE BED (Layered Patchwork Quilt, Pastel Throw & Plush Bunny!)
  F.buildSalmaSlattedBed = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const fab = getGreyLinenFabricTextures();
    const oakMat = M.oakWarm;
    const oakLightMat = M.oakLight;
    const mattMat = LS.makeStylizedPBRMat(0xf5ecdd, { map: fab.map, bumpMap: fab.bumpMap, bumpScale: 0.012, roughness: 0.90 });
    const quiltMat = LS.makeStylizedPBRMat(0xffffff, { map: getPatchworkQuiltTex(), bumpMap: fab.bumpMap, bumpScale: 0.016, roughnessMap: fab.roughnessMap, roughness: 0.88 });
    const throwMat = LS.makeStylizedPBRMat(0xffffff, { map: getRainbowThrowTex(), bumpMap: fab.bumpMap, bumpScale: 0.018, roughness: 0.90 });
    const pilSharedMat = texCache.linenTintMat || (texCache.linenTintMat = LS.makeStylizedPBRMat(0xffffff, { map: fab.map, bumpMap: fab.bumpMap, bumpScale: 0.014, vertexColors: true, roughness: 0.88 }));

    // Floor contact shadow anchoring the single bed cleanly
    g.add(makeContactShadow(1.62, 2.38, 0.004, false));

    // 4 Sculpted Corner Posts + Turned Finial Caps + Brass Ferrules
    [[-0.64, -1.02, 1.18], [0.64, -1.02, 1.18], [-0.64, 1.02, 0.64], [0.64, 1.02, 0.64]].forEach(p => {
      const post = createRoundedBox(0.088, p[2], 0.088, 0.018, 0.008, oakMat);
      post.position.set(p[0], p[2] * 0.5, p[1]); g.add(post);
      const cap = createRoundedBox(0.104, 0.036, 0.104, 0.016, 0.006, oakMat);
      cap.position.set(p[0], p[2] + 0.012, p[1]); g.add(cap);
    });
    // Framed 2-Panel Wooden Headboard (molded crown rail + lower rail + 2 recessed beveled Shaker panels + center stile)
    const hTop = createRoundedBox(1.36, 0.095, 0.072, 0.018, 0.008, oakMat);
    hTop.position.set(0, 1.14, -1.02); g.add(hTop);
    const hMid = createRoundedBox(1.26, 0.070, 0.058, 0.012, 0.006, oakMat);
    hMid.position.set(0, 0.46, -1.02); g.add(hMid);
    const hStile = createRoundedBox(0.065, 0.62, 0.056, 0.010, 0.005, oakMat);
    hStile.position.set(0, 0.80, -1.02); g.add(hStile);
    [-0.31, 0.31].forEach(px => {
      const hPanel = createRoundedBox(0.56, 0.56, 0.038, 0.012, 0.005, oakLightMat);
      hPanel.position.set(px, 0.80, -1.025); g.add(hPanel);
    });
    // Paneled Footboard & Side Rails
    const fPanel = createRoundedBox(1.24, 0.34, 0.055, 0.014, 0.006, oakLightMat);
    fPanel.position.set(0, 0.38, 1.02); g.add(fPanel);
    const fTop = createRoundedBox(1.34, 0.075, 0.072, 0.014, 0.006, oakMat);
    fTop.position.set(0, 0.57, 1.02); g.add(fTop);
    [-0.63, 0.63].forEach(sx => {
      const rail = createRoundedBox(0.055, 0.22, 2.02, 0.012, 0.006, oakMat);
      rail.position.set(sx, 0.28, 0); g.add(rail);
    });
    // Rounded Mattress
    const matt = createRoundedBox(1.20, 0.24, 1.94, 0.06, 0.03, mattMat);
    matt.position.set(0, 0.44, 0); g.add(matt);

    // Layered Sculpted Patchwork Quilt & Wavy Rainbow-Pastel Throw Blanket + Tassels
    const quilt = createDrapedBlanket(1.18, 1.38, 0.605, 0.20, 0.14, quiltMat, { waveAmp: 0.016, seed: 1.4 });
    quilt.position.set(0, 0, 0.26); g.add(quilt);
    const throwBlanket = createDrapedBlanket(1.22, 0.64, 0.645, 0.26, 0.04, throwMat, { waveAmp: 0.016, seed: 3.1 });
    throwBlanket.position.set(0, 0, 0.56); g.add(throwBlanket);
    const tasMat = LS.makeToonMat(0xf0e1cc);
    for (let t = 0; t < 11; t++) {
      const tas = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.075, 5), tasMat);
      tas.position.set(0.66, 0.36, 0.24 + t * 0.064);
      tas.rotation.z = 0.18; g.add(tas);
    }

    // Two Soft Rounded Sculpted Pillows + Floppy Plush Bunny
    const pinkPil = tintMesh(createSculptedPillow(0.52, 0.18, 0.38, pilSharedMat, 1.2), '#dc99ab');
    pinkPil.position.set(-0.27, 0.64, -0.74); pinkPil.rotation.x = 0.32; pinkPil.rotation.y = 0.08; g.add(pinkPil);
    const yelPil = tintMesh(createSculptedPillow(0.52, 0.19, 0.38, pilSharedMat, 2.7), '#ebd288');
    yelPil.position.set(0.27, 0.65, -0.73); yelPil.rotation.x = 0.34; yelPil.rotation.y = -0.10; g.add(yelPil);

    const bunny = buildFloppyPlushBunny();
    bunny.position.set(0.06, 0.58, -0.54);
    bunny.rotation.set(-0.22, -0.15, 0.06);
    g.add(bunny);
    return g;
  };

  // --------------------------------------------------------------------------
  // 2. LAILA'S PANELED-HEADBOARD COLORFUL OAK SINGLE BED (Closest to East Wall!)
  // --------------------------------------------------------------------------
  F.buildLailaPlatformBed = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const fab = getGreyLinenFabricTextures();
    const oakMat = M.oakWarm;
    const oakLightMat = M.oakLight;
    const mattMat = LS.makeStylizedPBRMat(0xf5e9d8, { map: fab.map, bumpMap: fab.bumpMap, bumpScale: 0.012, roughness: 0.90 });
    const duvetMat = LS.makeStylizedPBRMat(0xffffff, { map: getColorfulFloralDuvetTex(), bumpMap: fab.bumpMap, bumpScale: 0.016, roughnessMap: fab.roughnessMap, roughness: 0.88 });
    const pilSharedMat = texCache.linenTintMat || (texCache.linenTintMat = LS.makeStylizedPBRMat(0xffffff, { map: fab.map, bumpMap: fab.bumpMap, bumpScale: 0.014, vertexColors: true, roughness: 0.88 }));

    // Floor contact shadow anchoring Laila's single bed cleanly
    g.add(makeContactShadow(1.62, 2.38, 0.004, false));

    // 4 Tapered Oak Legs + Clean Rounded Oak Platform Frame
    [[-0.56, -0.92], [0.56, -0.92], [-0.56, 0.92], [0.56, 0.92]].forEach(lp => {
      const leg = createTaperedLeg(0.22, 0.044, 0.036, oakMat);
      leg.position.set(lp[0], 0.11, lp[1]); g.add(leg);
    });
    const base = createRoundedBox(1.32, 0.13, 2.06, 0.03, 0.015, oakMat);
    base.position.set(0, 0.24, 0); g.add(base);

    // Matching Framed 2-Panel Wooden Headboard + Crown Rail + Corner Posts!
    [-0.62, 0.62].forEach(hx => {
      const hPost = createRoundedBox(0.080, 0.94, 0.080, 0.018, 0.008, oakMat);
      hPost.position.set(hx, 0.72, -1.00); g.add(hPost);
    });
    const hCrown = createRoundedBox(1.34, 0.085, 0.072, 0.018, 0.008, oakMat);
    hCrown.position.set(0, 1.15, -1.00); g.add(hCrown);
    const hBotRail = createRoundedBox(1.24, 0.065, 0.058, 0.012, 0.005, oakMat);
    hBotRail.position.set(0, 0.45, -1.00); g.add(hBotRail);
    const hStile = createRoundedBox(0.062, 0.64, 0.054, 0.010, 0.005, oakMat);
    hStile.position.set(0, 0.80, -1.00); g.add(hStile);
    [-0.30, 0.30].forEach(px => {
      const panel = createRoundedBox(0.54, 0.58, 0.036, 0.012, 0.005, oakLightMat);
      panel.position.set(px, 0.80, -1.005); g.add(panel);
    });
    // Low Beveled Footboard Apron Lip
    const footLip = createRoundedBox(1.28, 0.16, 0.052, 0.014, 0.006, oakMat);
    footLip.position.set(0, 0.34, 1.00); g.add(footLip);

    // Soft Rounded Mattress
    const matt = createRoundedBox(1.22, 0.24, 1.94, 0.06, 0.03, mattMat);
    matt.position.set(0, 0.40, 0); g.add(matt);

    // Layered Colorful Floral Duvet w/ Coral-Peach Folded Top Cuff & Draped Corners!
    const duvet = createDrapedBlanket(1.22, 1.46, 0.575, 0.24, 0.26, duvetMat, { waveAmp: 0.016, seed: 2.3 });
    duvet.position.set(0, 0, 0.24); g.add(duvet);
    const cuff = tintMesh(createSculptedPillow(1.24, 0.11, 0.22, pilSharedMat, 4.1), '#f29c8a');
    cuff.position.set(0, 0.60, -0.46); g.add(cuff);

    // Soft Rounded Layered Pillows (Periwinkle-Lavender Back + Sky-Blue Main + Sunny Yellow Accent!)
    const backPil = tintMesh(createSculptedPillow(0.78, 0.16, 0.38, pilSharedMat, 0.8), '#b69ce0');
    backPil.position.set(0.04, 0.60, -0.79); g.add(backPil);
    const topPil = tintMesh(createSculptedPillow(0.70, 0.19, 0.36, pilSharedMat, 2.1), '#7fc4e8');
    topPil.position.set(-0.04, 0.72, -0.66); topPil.rotation.x = 0.42; g.add(topPil);
    const accPil = tintMesh(createSculptedPillow(0.36, 0.17, 0.25, pilSharedMat, 3.4), '#f7d265');
    accPil.position.set(0.26, 0.69, -0.52); accPil.rotation.set(0.28, -0.25, 0.08); g.add(accPil);

    return g;
  };

  // --------------------------------------------------------------------------
  // 3. TWO-TONE NATURAL OAK & TAUPE-GREY WARDROBE (Contact Shadow + Ferrules!)
  // --------------------------------------------------------------------------
  F.buildTwoToneWardrobe = function (mirrorSides) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const oakMat = M.oakLight;
    const oakDarkMat = M.oakWarm;
    const taupeMat = LS.makeSurfaceMat(getOakTex('taupe'));
    const creamMat = LS.makeSurfaceMat(getOakTex('cream'));
    const metalMat = M.darkMetal;

    // Floor contact shadow under Wardrobe
    g.add(makeContactShadow(1.36, 0.84, 0.004, false));

    // 4 Short Tapered Feet + Brass Ferrules
    [[-0.46, -0.24], [0.46, -0.24], [-0.46, 0.24], [0.46, 0.24]].forEach(fp => {
      const foot = createTaperedLeg(0.11, 0.042, 0.032, oakDarkMat);
      foot.position.set(fp[0], 0.055, fp[1]); g.add(foot);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.022, 8), M.brass);
      fer.position.set(fp[0], 0.011, fp[1]); g.add(fer);
    });
    // Rounded Cabinet Outer Shell
    const body = createRoundedBox(1.12, 1.88, 0.62, 0.055, 0.025, oakMat);
    body.position.set(0, 1.04, 0); g.add(body);

    const s = mirrorSides ? -1 : 1;
    // Tall Full-Height Matte Taupe-Grey Door (one side)
    const tallDoor = createRoundedBox(0.50, 1.74, 0.04, 0.02, 0.008, taupeMat);
    tallDoor.position.set(s * 0.26, 1.04, 0.305); g.add(tallDoor);
    const tallHandle = createUHandle(0.20, 0.036, 0.009, metalMat, false);
    tallHandle.position.set(s * 0.055, 1.02, 0.325); g.add(tallHandle);

    // Shorter Cream/Pale-Oak Upper Door (opposite side)
    const shortDoor = createRoundedBox(0.50, 1.24, 0.04, 0.02, 0.008, creamMat);
    shortDoor.position.set(-s * 0.26, 1.29, 0.305); g.add(shortDoor);
    const shortHandle = createUHandle(0.20, 0.036, 0.009, metalMat, false);
    shortHandle.position.set(-s * 0.055, 1.02, 0.325); g.add(shortHandle);

    // 2 Stacked Lower Drawers under the Shorter Door (Taupe top drawer + Cream bottom drawer)
    const drw1 = createRoundedBox(0.50, 0.22, 0.04, 0.015, 0.007, taupeMat);
    drw1.position.set(-s * 0.26, 0.53, 0.305); g.add(drw1);
    const h1 = createUHandle(0.18, 0.032, 0.008, metalMat, true);
    h1.position.set(-s * 0.26, 0.53, 0.325); g.add(h1);

    const drw2 = createRoundedBox(0.50, 0.22, 0.04, 0.015, 0.007, creamMat);
    drw2.position.set(-s * 0.26, 0.28, 0.305); g.add(drw2);
    const h2 = createUHandle(0.18, 0.032, 0.008, metalMat, true);
    h2.position.set(-s * 0.26, 0.28, 0.325); g.add(h2);

    return g;
  };

  // --------------------------------------------------------------------------
  // 4. HAIRPIN-LEG LAPTOP STUDY DESK & CUSHIONED OAK CHAIR (Bottom-Left!)
  // --------------------------------------------------------------------------
  F.buildHairpinLaptopDesk = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const fab = getGreyLinenFabricTextures();
    const oakMat = M.oakWarm;
    const ironMat = M.darkMetal;
    const silverMat = M.steel;
    const darkScreenMat = LS.makeEmissiveMat(0x4a738c, 0x38bdf8, 0.24);
    const creamMat = LS.makeStylizedPBRMat(0xf4e8d4, { map: fab.map, bumpMap: fab.bumpMap, bumpScale: 0.012, roughness: 0.88 });
    const sharedBookMat = getSharedBookMat();
    const lampMat = LS.makeToonMat(0xc8b298);

    // Floor contact shadow under desk and chair
    const sh = makeContactShadow(1.82, 1.46, 0.004, false);
    sh.position.set(0, 0.004, 0.22); g.add(sh);

    // Warm Beveled Oak Tabletop + Brass Side Drawer Tray Trim
    const top = createRoundedBox(1.48, 0.065, 0.76, 0.025, 0.012, oakMat);
    top.position.set(0, 0.74, 0); g.add(top);

    // 4 Sleek Dark-Iron Hairpin V-Legs!
    [[-0.64, -0.30], [0.64, -0.30], [-0.64, 0.30], [0.64, 0.30]].forEach(lp => {
      const sx = Math.sign(lp[0]), sz = Math.sign(lp[1]);
      const pts = [
        new THREE.Vector3(lp[0], 0.71, lp[1] - sz * 0.05),
        new THREE.Vector3(lp[0] + sx * 0.06, 0.015, lp[1] + sz * 0.03),
        new THREE.Vector3(lp[0], 0.71, lp[1] + sz * 0.05)
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
      const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.012, 6, false), ironMat);
      leg.castShadow = true; g.add(leg);
    });

    // Open Brushed-Silver Laptop (Keyboard Base + Angled Illuminated Screen!)
    const lapG = new THREE.Group();
    lapG.position.set(-0.20, 0.775, -0.02);
    lapG.rotation.y = 0.08;
    const lBase = createRoundedBox(0.36, 0.018, 0.25, 0.01, 0.004, silverMat);
    lBase.position.y = 0.009; lapG.add(lBase);
    const lKeys = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.004, 0.12), ironMat);
    lKeys.position.set(0, 0.020, -0.02); lapG.add(lKeys);
    const lLidG = new THREE.Group();
    lLidG.position.set(0, 0.018, -0.12);
    lLidG.rotation.x = -0.32;
    const lLid = createRoundedBox(0.36, 0.24, 0.014, 0.01, 0.004, silverMat);
    lLid.position.set(0, 0.12, 0); lLidG.add(lLid);
    const lScr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.20), darkScreenMat);
    lScr.position.set(0, 0.12, 0.009); lLidG.add(lScr);
    lapG.add(lLidG);
    g.add(lapG);

    // Small Terracotta Succulent (Far Left)
    const plant = buildPottedSucculent(0.88);
    plant.position.set(-0.58, 0.772, -0.18); g.add(plant);

    // Stacked Colorful Notebooks + Pen (Front Left)
    ['#60829c', '#d88373', '#f2e4cf'].forEach((hex, idx) => {
      const nb = tintMesh(createRoundedBox(0.22, 0.024, 0.17, 0.006, 0.003, sharedBookMat), hex);
      nb.position.set(-0.54, 0.785 + idx * 0.024, 0.16);
      nb.rotation.y = 0.18 - idx * 0.07; g.add(nb);
    });

    // Rainbow Pencil Cup + Curved Gooseneck Desk Lamp (Center-Back)
    const pCup = buildPencilCup();
    pCup.position.set(0.08, 0.772, -0.18); g.add(pCup);

    const lampG = new THREE.Group();
    lampG.position.set(0.24, 0.772, -0.20);
    const lFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.02, 12), lampMat);
    lFoot.position.y = 0.01; lampG.add(lFoot);
    const neckPts = [
      new THREE.Vector3(0, 0.02, 0),
      new THREE.Vector3(0, 0.34, -0.02),
      new THREE.Vector3(-0.04, 0.44, 0.06)
    ];
    const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neckPts), 12, 0.01, 6, false), lampMat);
    lampG.add(neck);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.11, 12), lampMat);
    shade.position.set(-0.06, 0.40, 0.09); shade.rotation.set(0.45, 0, 0.35); lampG.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), LS.makeEmissiveMat(0xfff8de, 0xffd27a, 0.92));
    bulb.position.set(-0.07, 0.36, 0.10); lampG.add(bulb);
    g.add(lampG);

    // Upright & Stacked Hardcover Books (Back Right) + Open Spiral Sketchpad (Front Right)
    [['#5d8272', 0.42, 0.22], ['#c98a5b', 0.47, 0.19], ['#6e8fa3', 0.52, 0.24]].forEach(bk => {
      const b = tintMesh(createRoundedBox(0.044, bk[2], 0.18, 0.005, 0.003, sharedBookMat), bk[0]);
      b.position.set(bk[1], 0.772 + bk[2] * 0.5, -0.18); g.add(b);
    });
    ['#8a7560', '#6f966e', '#99b88e'].forEach((hex, i) => {
      const sb = tintMesh(createRoundedBox(0.24, 0.032, 0.18, 0.006, 0.003, sharedBookMat), hex);
      sb.position.set(0.56, 0.788 + i * 0.032, 0.10); sb.rotation.y = -0.12 + i * 0.05; g.add(sb);
    });
    const pad = createRoundedBox(0.22, 0.014, 0.18, 0.004, 0.002, creamMat);
    pad.position.set(0.24, 0.78, 0.16); pad.rotation.y = -0.16; g.add(pad);

    // Sculpted Curved-Back Oak Study Chair with Plump Woven Tufted Cream Seat Cushion!
    const chG = new THREE.Group();
    chG.position.set(0.02, 0, 0.56);
    chG.rotation.y = Math.PI - 0.18;
    [[-0.20, -0.19], [0.20, -0.19], [-0.20, 0.19], [0.20, 0.19]].forEach(lp => {
      const leg = createTaperedLeg(0.45, 0.022, 0.016, oakMat);
      leg.position.set(lp[0], 0.225, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.08;
      leg.rotation.x = Math.sign(lp[1]) * 0.06;
      chG.add(leg);
    });
    const cSeat = createRoundedBox(0.46, 0.04, 0.44, 0.03, 0.01, oakMat);
    cSeat.position.y = 0.45; chG.add(cSeat);
    const cush = createSculptedPillow(0.44, 0.09, 0.42, creamMat, 1.7);
    cush.position.y = 0.50; chG.add(cush);
    [-0.19, 0.19].forEach(bx => {
      const stile = createTaperedLeg(0.44, 0.02, 0.02, oakMat);
      stile.position.set(bx, 0.66, -0.20); stile.rotation.x = -0.14; chG.add(stile);
    });
    const backCurve = createRoundedBox(0.46, 0.24, 0.036, 0.03, 0.01, oakMat);
    backCurve.position.set(0, 0.78, -0.23); backCurve.rotation.x = -0.14; chG.add(backCurve);
    g.add(chG);

    return g;
  };

  // --------------------------------------------------------------------------
  // 5. COZY CRAFT SIDE TABLE & SAGE-GREEN UPHOLSTERED CHAIR (Bottom-Center!)
  // --------------------------------------------------------------------------
  F.buildCraftTableAndSageChair = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const sageMat = LS.makeToonMat(0x5c8052);

    // Compact Splayed-Leg Oak Side Table
    const tTop = createRoundedBox(0.92, 0.055, 0.62, 0.028, 0.012, oakMat);
    tTop.position.set(-0.22, 0.64, 0); g.add(tTop);
    const tApron = createRoundedBox(0.80, 0.08, 0.50, 0.01, 0.005, oakMat);
    tApron.position.set(-0.22, 0.58, 0); g.add(tApron);
    [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]].forEach(lp => {
      const leg = createTaperedLeg(0.62, 0.028, 0.019, oakMat);
      leg.position.set(-0.22 + lp[0], 0.30, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.09;
      leg.rotation.x = Math.sign(lp[1]) * 0.07;
      g.add(leg);
    });
    // Tabletop Details: Potted Succulent, Stacked Red/Green Books, Closed Sketchpad
    const plant = buildPottedSucculent(0.95);
    plant.position.set(-0.48, 0.668, -0.12); g.add(plant);
    [0xc8645c, 0x628c61].forEach((hex, i) => {
      const bk = createRoundedBox(0.24, 0.036, 0.18, 0.006, 0.003, LS.makeToonMat(hex));
      bk.position.set(-0.40, 0.686 + i * 0.036, 0.12); bk.rotation.y = 0.22; g.add(bk);
    });
    const sketch = createRoundedBox(0.28, 0.018, 0.22, 0.008, 0.004, LS.makeToonMat(0xeee5d8));
    sketch.position.set(0.02, 0.678, -0.02); sketch.rotation.y = -0.12; g.add(sketch);

    // Sage-Green Upholstered Armless Chair facing the Table!
    const chG = new THREE.Group();
    chG.position.set(0.46, 0, 0.08);
    chG.rotation.y = -Math.PI / 2 - 0.18;
    [[-0.20, -0.19], [0.20, -0.19], [-0.20, 0.19], [0.20, 0.19]].forEach(lp => {
      const leg = createTaperedLeg(0.42, 0.024, 0.016, oakMat);
      leg.position.set(lp[0], 0.21, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.07;
      chG.add(leg);
    });
    const sSeat = createRoundedBox(0.48, 0.10, 0.46, 0.045, 0.02, sageMat);
    sSeat.position.y = 0.45; chG.add(sSeat);
    const sBack = createRoundedBox(0.48, 0.44, 0.09, 0.05, 0.022, sageMat);
    sBack.position.set(0, 0.69, -0.19); sBack.rotation.x = -0.12; chG.add(sBack);
    g.add(chG);

    return g;
  };

  // --------------------------------------------------------------------------
  // 6. DESKTOP CREATIVE COMPUTER DESK & STICKY-NOTE STATION (Bottom-Right!)
  // --------------------------------------------------------------------------
  F.buildCreativeDesktopDesk = function () {
    const g = new THREE.Group();
    const oakMat = LS.makeSurfaceMat(getOakTex('warm'));
    const oakLightMat = LS.makeSurfaceMat(getOakTex('light'));
    const silverMat = LS.makeToonMat(0xd2d6db);
    const screenMat = LS.makeToonMat(0x3a404a);
    const whiteKeyMat = LS.makeToonMat(0xf5f2eb);

    // Tapered-Leg Oak Desk
    const top = createRoundedBox(1.52, 0.068, 0.78, 0.024, 0.012, oakMat);
    top.position.set(0, 0.74, 0); g.add(top);
    [[-0.66, -0.30], [0.66, -0.30], [-0.66, 0.30], [0.66, 0.30]].forEach(lp => {
      const leg = createTaperedLeg(0.71, 0.032, 0.022, oakMat);
      leg.position.set(lp[0], 0.355, lp[1]); g.add(leg);
    });

    // Sleek iMac-Style Widescreen Monitor with Curved Aluminum Stand + Sticky Notes!
    const monG = new THREE.Group();
    monG.position.set(0.06, 0.774, -0.16);
    const mBase = createRoundedBox(0.22, 0.012, 0.18, 0.02, 0.004, silverMat);
    mBase.position.y = 0.006; monG.add(mBase);
    const mNeck = createRoundedBox(0.08, 0.18, 0.022, 0.008, 0.004, silverMat);
    mNeck.position.set(0, 0.10, -0.02); mNeck.rotation.x = -0.18; monG.add(mNeck);
    const mBody = createRoundedBox(0.64, 0.42, 0.028, 0.022, 0.008, silverMat);
    mBody.position.set(0, 0.34, 0.01); monG.add(mBody);
    const mScr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.33), screenMat);
    mScr.position.set(0, 0.365, 0.026); monG.add(mScr);
    // Colorful Pastel Sticky Notes stuck right onto the Monitor Bezel!
    [[-0.31, 0.48, 0xf7b28a], [-0.31, 0.38, 0xfae588], [-0.14, 0.19, 0xd8f3a2], [0.22, 0.19, 0xfae588]].forEach(sn => {
      const note = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), LS.makeToonMat(sn[2]));
      note.position.set(sn[0], sn[1], 0.029);
      note.rotation.z = (sn[0] > 0 ? -0.08 : 0.09);
      monG.add(note);
    });
    g.add(monG);

    // Wireless Keyboard + Mouse on Mousepad
    const kb = createRoundedBox(0.38, 0.016, 0.14, 0.008, 0.004, whiteKeyMat);
    kb.position.set(0.02, 0.782, 0.14); g.add(kb);
    const pad = createRoundedBox(0.20, 0.006, 0.17, 0.012, 0.002, LS.makeToonMat(0x525760));
    pad.position.set(0.36, 0.777, 0.14); g.add(pad);
    const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), whiteKeyMat);
    mouse.scale.set(0.85, 0.45, 1.35); mouse.position.set(0.36, 0.79, 0.14); g.add(mouse);

    // Wooden 3-Slot Desktop Organizer Caddy (Right)
    const caddy = createRoundedBox(0.24, 0.16, 0.16, 0.012, 0.005, oakLightMat);
    caddy.position.set(0.58, 0.854, -0.06); caddy.rotation.y = -0.25; g.add(caddy);

    // Pencil Cup + Upright Hardcover Books (Left) + Hand-Drawn Cat Sketches!
    const cup = buildPencilCup();
    cup.position.set(-0.34, 0.774, -0.14); g.add(cup);
    [[0x5e7d9a, -0.56, 0.24], [0xc87d65, -0.51, 0.21], [0x829f78, -0.46, 0.23]].forEach(bk => {
      const b = createRoundedBox(0.042, bk[2], 0.17, 0.005, 0.003, LS.makeToonMat(bk[0]));
      b.position.set(bk[1], 0.774 + bk[2] * 0.5, -0.18); g.add(b);
    });
    const catMat = new THREE.MeshBasicMaterial({ map: getCatSketchTex('#fffdf7') });
    [[-0.44, 0.14, 0.18], [-0.36, 0.20, -0.14]].forEach(dr => {
      const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.22), catMat);
      pg.rotation.x = -Math.PI / 2;
      pg.rotation.z = dr[2];
      pg.position.set(dr[0], 0.778 + (dr[2] < 0 ? 0.003 : 0), dr[1]);
      g.add(pg);
    });

    // Wall Sticky-Note Cluster (including Cat Doodle Note!) right behind Monitor!
    const wallNotes = new THREE.Group();
    wallNotes.position.set(0.56, 1.24, -0.37);
    [
      [0.0, 0.08, 0xf2a7b8, false],
      [-0.06, -0.04, 0xfae588, false],
      [0.08, -0.03, 0xa8d8ea, true]
    ].forEach(wn => {
      const mat = wn[3] ? new THREE.MeshBasicMaterial({ map: getCatSketchTex('#b8e2f2') }) : LS.makeToonMat(wn[2]);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), mat);
      n.position.set(wn[0], wn[1], 0);
      n.rotation.z = wn[0] * 1.1;
      wallNotes.add(n);
    });
    g.add(wallNotes);

    return g;
  };

  // --------------------------------------------------------------------------
  // 7. SCULPTED OAK TOY CUBBY SHELF & PLEATED LINEN CURTAINS!
  // --------------------------------------------------------------------------
  F.buildSculptedToyCubby = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const oakMat = M.oakLight;
    const oakWarm = M.oakWarm;
    const basketMat = texCache.rattanBasketMat || (texCache.rattanBasketMat = LS.makeSurfaceMat(getWovenRattanTex()));
    const sharedBookMat = getSharedBookMat();

    // Floor contact shadow under Toy Cubby
    g.add(makeContactShadow(2.28, 0.72, 0.004, false));

    // 4 Tapered Oak Legs + Brass Ferrules
    [[-0.92, -0.20], [0.92, -0.20], [-0.92, 0.20], [0.92, 0.20]].forEach(lp => {
      const leg = createTaperedLeg(0.14, 0.032, 0.024, oakWarm);
      leg.position.set(lp[0], 0.07, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.021, 0.022, 8), M.brass);
      fer.position.set(lp[0], 0.011, lp[1]); g.add(fer);
    });
    // Beveled Open Cubby Frame (Top, Bottom, Mid Shelf, Back, Side Walls & Dividers)
    const topP = createRoundedBox(2.08, 0.055, 0.50, 0.02, 0.01, oakWarm);
    topP.position.y = 1.02; g.add(topP);
    const midP = createRoundedBox(2.00, 0.04, 0.46, 0.01, 0.005, oakMat);
    midP.position.y = 0.58; g.add(midP);
    const botP = createRoundedBox(2.06, 0.05, 0.48, 0.015, 0.008, oakWarm);
    botP.position.y = 0.15; g.add(botP);
    const backP = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.88, 0.03), oakMat);
    backP.position.set(0, 0.58, -0.22); g.add(backP);
    [-0.99, -0.33, 0.33, 0.99].forEach(dx => {
      const dv = createRoundedBox(0.045, 0.86, 0.46, 0.008, 0.004, oakWarm);
      dv.position.set(dx, 0.58, 0); g.add(dv);
    });
    // 3 Woven Rattan Storage Baskets on the Bottom Cubbies!
    [-0.66, 0.0, 0.66].forEach(bx => {
      const bask = createRoundedBox(0.54, 0.32, 0.38, 0.04, 0.015, basketMat);
      bask.position.set(bx, 0.34, 0.02); g.add(bask);
    });
    // Storybooks, Sticker Album & Cute Plushies on Upper Shelves & Top!
    const cols = ['#ff8fab', '#ffd166', '#72c8f5', '#b5e48c', '#c77dff', '#f4a261'];
    for (let i = 0; i < 6; i++) {
      const bk = tintMesh(createRoundedBox(0.055, 0.24 + (i % 3) * 0.03, 0.22, 0.005, 0.003, sharedBookMat), cols[i]);
      bk.position.set(-0.82 + i * 0.068, 0.72, 0.0); g.add(bk);
    }
    const album = tintMesh(createRoundedBox(0.38, 0.045, 0.28, 0.012, 0.005, sharedBookMat), '#f48fb1');
    album.position.set(0.0, 1.07, 0.02); album.rotation.y = 0.14; g.add(album);
    const miniBunny = buildFloppyPlushBunny();
    miniBunny.scale.setScalar(0.85);
    miniBunny.position.set(-0.62, 1.05, 0.0); miniBunny.rotation.y = 0.35; g.add(miniBunny);
    const potted = buildPottedSucculent(1.1);
    potted.position.set(0.66, 1.05, -0.02); g.add(potted);

    return g;
  };

  // Soft Pleated Floor-Length Linen Curtains on a Brass Rod!
  F.buildPleatedCurtains = function (winW, height, hexColor) {
    const g = new THREE.Group();
    const brassMat = LS.makeToonMat(0xdcb45c);
    const clothMat = LS.makeToonMat(hexColor || 0xf6eee2);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, winW + 0.90, 8), brassMat);
    rod.rotation.z = Math.PI / 2; rod.position.y = height * 0.5 + 0.12; g.add(rod);
    [-1, 1].forEach(side => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), brassMat);
      finial.position.set(side * (winW * 0.5 + 0.46), height * 0.5 + 0.12, 0); g.add(finial);
      // 5 Soft Vertical Cylinder Folds per Curtain Panel!
      for (let f = 0; f < 5; f++) {
        const fx = side * (winW * 0.5 + 0.04 + f * 0.082);
        const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, height, 8), clothMat);
        fold.position.set(fx, 0.10, (f % 2 === 0 ? 0.02 : -0.015));
        g.add(fold);
      }
    });
    return g;
  };

  // --------------------------------------------------------------------------
  // 8. STUDIO GHIBLI CHEF KITCHEN COLLECTION (All 11 Bespoke Reference Pieces!)
  // --------------------------------------------------------------------------
  function getKitchenMarbleTex() {
    if (texCache.kitchenMarble) return texCache.kitchenMarble;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0, '#fcfbf8');
    bg.addColorStop(0.5, '#f6f4ef');
    bg.addColorStop(1, '#eeeae2');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
    // Soft cloudy mineral patches for authentic Carrara depth
    for (let p = 0; p < 18; p++) {
      const gx = (p * 173) % 512, gy = (p * 227) % 512, gr = 48 + (p % 4) * 26;
      const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
      g.addColorStop(0, 'rgba(182,180,176,0.14)');
      g.addColorStop(1, 'rgba(182,180,176,0)');
      ctx.fillStyle = g; ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    }
    // Primary & secondary branched hand-painted white/grey marble veins
    for (let v = 0; v < 18; v++) {
      const strong = v % 3 === 0;
      ctx.strokeStyle = strong ? 'rgba(124,126,130,0.34)' : 'rgba(168,168,166,0.22)';
      ctx.lineWidth = strong ? 3.0 : 1.3;
      ctx.beginPath();
      const y0 = (v * 34) % 512;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(
        130, y0 + Math.sin(v * 1.4) * 64,
        340, y0 - Math.cos(v * 0.9) * 68,
        512, (y0 + 78) % 512
      );
      ctx.stroke();
      if (strong) {
        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, y0 + 3);
        ctx.bezierCurveTo(
          130, y0 + 3 + Math.sin(v * 1.4) * 64,
          340, y0 + 3 - Math.cos(v * 0.9) * 68,
          512, (y0 + 81) % 512
        );
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.kitchenMarble = tex;
    return tex;
  }

  function getBrushedSteelTex() {
    if (texCache.brushedSteel) return texCache.brushedSteel;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#eef2f6');
    grad.addColorStop(0.5, '#dde3ea');
    grad.addColorStop(1, '#cdd4dc');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    // Fine anisotropic brushed-silver hairline grain
    for (let y = 0; y < 256; y++) {
      ctx.fillStyle = y % 3 === 0 ? 'rgba(255,255,255,0.20)' : (y % 2 === 0 ? 'rgba(92,102,114,0.08)' : 'rgba(130,140,152,0.05)');
      ctx.fillRect(0, y, 256, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.brushedSteel = tex;
    return tex;
  }

  function getWovenRattanTex() {
    if (texCache.wovenRattan) return texCache.wovenRattan;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c89b66'; ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 16; col++) {
        const even = (row + col) % 2 === 0;
        ctx.fillStyle = even ? '#d8ad78' : '#b48552';
        ctx.fillRect(col * 16 + 1, row * 16 + 1, 14, 14);
        ctx.strokeStyle = 'rgba(84,54,28,0.28)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(col * 16 + 1, row * 16 + 1, 14, 14);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    texCache.wovenRattan = tex;
    return tex;
  }

  function makeKitchenOakMats() {
    if (texCache.kitchenOakMats) return texCache.kitchenOakMats;
    const oakLightTex = getOakTex('light');
    oakLightTex.encoding = THREE.sRGBEncoding;
    const oakWarmTex = getOakTex('warm');
    oakWarmTex.encoding = THREE.sRGBEncoding;
    const woodBump = LS.ghibli ? LS.ghibli.getMicroDetailMaps('wood', 2, 2).normalMap : null;
    const marbleMat = LS.makeSurfaceMat(getKitchenMarbleTex(), {
      roughness: 0.25,
      metalness: 0.05
    });
    const steelMat = LS.makeSurfaceMat(getBrushedSteelTex(), {
      roughness: 0.28,
      metalness: 0.65
    });
    steelMat.envMapIntensity = 0.95;
    texCache.kitchenOakMats = {
      oakLight: LS.makeSurfaceMat(oakLightTex, { normalMap: woodBump, roughness: 0.72, metalness: 0.03 }),
      oakWarm: LS.makeSurfaceMat(oakWarmTex, { normalMap: woodBump, roughness: 0.74, metalness: 0.03 }),
      marble: marbleMat,
      steel: steelMat,
      chrome: LS.makeToonMat(0xeef2f6, { roughness: 0.20, metalness: 0.75 }),
      darkMetal: LS.makeToonMat(0x2c3035, { roughness: 0.44, metalness: 0.38 }),
      brass: LS.makeToonMat(0xdcb45c, { roughness: 0.32, metalness: 0.64 }),
      glassClear: new THREE.MeshStandardMaterial({
        color: 0xe6f4fb,
        roughness: 0.10,
        metalness: 0.08,
        transparent: true,
        opacity: 0.28,
        depthWrite: false
      }),
      glassDark: new THREE.MeshStandardMaterial({
        color: 0x1e252c,
        roughness: 0.14,
        metalness: 0.24,
        transparent: true,
        opacity: 0.72
      })
    };
    return texCache.kitchenOakMats;
  }

  // Helper: Recessed Shaker Cabinet Door or Drawer Front with Brass Knob
  function createShakerFront(w, h, oakFrame, oakInset, brassMat, knobPos) {
    const g = new THREE.Group();
    const panel = createRoundedBox(w, h, 0.022, 0.008, 0.004, oakInset);
    g.add(panel);
    const railW = Math.min(0.055, w * 0.16, h * 0.22);
    // Top & bottom stiles
    [-1, 1].forEach(sy => {
      const r = createRoundedBox(w, railW, 0.030, 0.006, 0.004, oakFrame);
      r.position.set(0, sy * (h * 0.5 - railW * 0.5), 0.005);
      g.add(r);
    });
    // Left & right stiles
    [-1, 1].forEach(sx => {
      const s = createRoundedBox(railW, h - railW * 1.6, 0.030, 0.006, 0.004, oakFrame);
      s.position.set(sx * (w * 0.5 - railW * 0.5), 0, 0.005);
      g.add(s);
    });
    if (knobPos) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.018, 7), brassMat);
      stem.rotation.x = Math.PI / 2;
      stem.position.set(knobPos[0], knobPos[1], 0.020);
      g.add(stem);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.017, 9, 7), brassMat);
      knob.position.set(knobPos[0], knobPos[1], 0.032);
      g.add(knob);
    }
    return g;
  }

  // Helper: Small Terracotta Potted Kitchen Herb (Basil / Rosemary / Thyme)
  function buildTerracottaHerbPot(scale, leafHex, styleIdx) {
    const g = new THREE.Group();
    const s = scale || 1.0;
    const potMat = texCache.terracottaMat || (texCache.terracottaMat = LS.makeToonMat(0xc46b47, { roughness: 0.85 }));
    const soilMat = texCache.soilMat || (texCache.soilMat = LS.makeStylizedPBRMat(0xffffff, { map: getPottingSoilTex(), bumpMap: getPottingSoilTex(), bumpScale: 0.018, roughness: 0.94 }));
    const leafMat = texCache.herbLeafMat || (texCache.herbLeafMat = LS.makeToonMat(0x4e964b));
    const leafHi = texCache.herbLeafHiMat || (texCache.herbLeafHiMat = LS.makeToonMat(0x6eb85e));
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.056 * s, 0.042 * s, 0.095 * s, 10), potMat);
    pot.position.y = 0.048 * s; pot.castShadow = true; g.add(pot);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.062 * s, 0.059 * s, 0.020 * s, 10), potMat);
    rim.position.y = 0.090 * s; g.add(rim);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * s, 0.052 * s, 0.010 * s, 9), soilMat);
    soil.position.y = 0.094 * s; g.add(soil);
    const sprigs = styleIdx === 1 ? 7 : 6;
    for (let i = 0; i < sprigs; i++) {
      const ang = (i / sprigs) * Math.PI * 2 + styleIdx * 0.4;
      const r = (i === 0 ? 0.0 : 0.024 * s);
      const h = (0.045 + (i % 3) * 0.018) * s;
      const lf = new THREE.Mesh(
        new THREE.SphereGeometry((styleIdx === 2 ? 0.022 : 0.028) * s, 7, 6),
        i % 2 === 0 ? leafMat : leafHi
      );
      lf.scale.set(styleIdx === 1 ? 0.65 : 1.05, styleIdx === 1 ? 1.55 : 0.92, 0.85);
      lf.position.set(Math.cos(ang) * r, 0.105 * s + h * 0.55, Math.sin(ang) * r);
      lf.rotation.z = Math.cos(ang) * 0.25;
      g.add(lf);
    }
    return g;
  }

  // Helper: Curved Tube Handle for Fridge / Oven / Microwave
  function createCurvedBarHandle(length, standoff, radius, horizontal, mat) {
    const pts = [];
    const half = length * 0.5;
    if (horizontal) {
      pts.push(
        new THREE.Vector3(-half, 0, 0),
        new THREE.Vector3(-half * 0.85, 0, standoff),
        new THREE.Vector3(0, 0, standoff * 1.12),
        new THREE.Vector3(half * 0.85, 0, standoff),
        new THREE.Vector3(half, 0, 0)
      );
    } else {
      pts.push(
        new THREE.Vector3(0, -half, 0),
        new THREE.Vector3(0, -half * 0.85, standoff),
        new THREE.Vector3(0, 0, standoff * 1.12),
        new THREE.Vector3(0, half * 0.85, standoff),
        new THREE.Vector3(0, half, 0)
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 14, radius || 0.012, 8, false);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    return m;
  }

  // 8.0 Matching Warm-Oak Paneled Counter Cabinet w/ White Marble Countertop & Backsplash
  F.buildKitchenCounterUnit = function (w, d, opts) {
    const cfg = opts || {};
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cw = w || 1.40;
    const cd = d || 0.78;
    const h = 0.90;

    // Floor contact shadow under counter cabinet
    g.add(makeContactShadow(cw + 0.22, cd + 0.22, 0.004, false));

    // Recessed plinth toe-kick
    const plinth = createRoundedBox(cw - 0.06, 0.09, cd - 0.10, 0.01, 0.005, M.oakWarm);
    plinth.position.set(0, 0.045, -0.03); g.add(plinth);
    // Main beveled oak cabinet carcass
    const body = createRoundedBox(cw - 0.02, h - 0.14, cd - 0.06, 0.015, 0.008, M.oakLight);
    body.position.set(0, 0.09 + (h - 0.14) * 0.5, -0.01); g.add(body);
    // White-veined marble countertop slab + chamfered trim band + low marble backsplash
    const top = createRoundedBox(cw + 0.03, 0.058, cd + 0.03, 0.016, 0.010, M.marble);
    top.position.set(0, h - 0.024, 0.01); g.add(top);
    if (cfg.backsplash !== false) {
      const splash = createRoundedBox(cw + 0.01, 0.15, 0.028, 0.008, 0.004, M.marble);
      splash.position.set(0, h + 0.072, -cd * 0.5 + 0.016); g.add(splash);
    }

    // Shaker top drawers (w/ curved brass bar handles) & bottom recessed panel doors (w/ brass knobs)
    const doorCount = Math.max(2, Math.round(cw / 0.48));
    const slotW = (cw - 0.08) / doorCount;
    for (let i = 0; i < doorCount; i++) {
      const cx = -(cw - 0.08) * 0.5 + slotW * (i + 0.5);
      const drw = createShakerFront(slotW - 0.022, 0.155, M.oakWarm, M.oakLight, null, null);
      drw.position.set(cx, h - 0.14, cd * 0.5 - 0.032);
      g.add(drw);
      const barH = createUHandle(Math.min(0.14, slotW * 0.34), 0.022, 0.006, M.brass, true);
      barH.position.set(cx, h - 0.14, cd * 0.5 - 0.014);
      g.add(barH);
      const knobSide = (i % 2 === 0) ? (slotW * 0.30) : (-slotW * 0.30);
      const door = createShakerFront(slotW - 0.022, 0.52, M.oakWarm, M.oakLight, M.brass, [knobSide, 0.14]);
      door.position.set(cx, 0.37, cd * 0.5 - 0.032);
      g.add(door);
    }
    return g;
  };

  // 8.1 WARM-OAK PANELED SINK BASE CABINET w/ Marble Top, Brushed Silver Sink, Gooseneck Faucet & 3 Potted Herbs!
  F.buildKitchenSinkCabinet = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cw = 1.78, cd = 0.78, h = 0.90;

    // Floor contact shadow
    g.add(makeContactShadow(cw + 0.24, cd + 0.24, 0.004, false));

    // Recessed toe-kick + warm-oak carcass
    const plinth = createRoundedBox(cw - 0.06, 0.09, cd - 0.10, 0.01, 0.005, M.oakWarm);
    plinth.position.set(0, 0.045, -0.03); g.add(plinth);
    const body = createRoundedBox(cw - 0.02, h - 0.14, cd - 0.06, 0.015, 0.008, M.oakLight);
    body.position.set(0, 0.09 + (h - 0.14) * 0.5, -0.01); g.add(body);

    // Left 2 tall shaker doors under sink + Right 1 top drawer (with brass bar handle) & 1 lower shaker door
    const leftDoorW = 0.52;
    [-0.57, -0.02].forEach((dx, idx) => {
      const kSide = idx === 0 ? 0.18 : -0.18;
      const d = createShakerFront(leftDoorW, 0.70, M.oakWarm, M.oakLight, M.brass, [kSide, 0.22]);
      d.position.set(dx, 0.46, cd * 0.5 - 0.032); g.add(d);
    });
    const rDrawer = createShakerFront(0.56, 0.165, M.oakWarm, M.oakLight, null, null);
    rDrawer.position.set(0.56, 0.73, cd * 0.5 - 0.032); g.add(rDrawer);
    const rDrwHandle = createUHandle(0.16, 0.024, 0.007, M.brass, true);
    rDrwHandle.position.set(0.56, 0.73, cd * 0.5 - 0.014); g.add(rDrwHandle);
    const rDoor = createShakerFront(0.56, 0.51, M.oakWarm, M.oakLight, M.brass, [-0.20, 0.15]);
    rDoor.position.set(0.56, 0.37, cd * 0.5 - 0.032); g.add(rDoor);

    // White-veined beveled marble countertop + low marble backsplash
    const top = createRoundedBox(cw + 0.03, 0.058, cd + 0.03, 0.016, 0.010, M.marble);
    top.position.set(0, h - 0.024, 0.01); g.add(top);
    const splash = createRoundedBox(cw + 0.01, 0.15, 0.028, 0.008, 0.004, M.marble);
    splash.position.set(0, h + 0.072, -cd * 0.5 + 0.016); g.add(splash);

    // Undermount Brushed Silver Sink Basin (Left-Center)
    const sinkRim = createRoundedBox(0.76, 0.020, 0.50, 0.05, 0.006, M.steel);
    sinkRim.position.set(-0.28, h + 0.003, 0.02); g.add(sinkRim);
    const sinkWell = createRoundedBox(0.68, 0.022, 0.42, 0.04, 0.005, M.darkMetal);
    sinkWell.position.set(-0.28, h + 0.006, 0.02); g.add(sinkWell);
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 12), M.chrome);
    drain.position.set(-0.28, h + 0.016, 0.02); g.add(drain);

    // Curved Chrome Gooseneck Faucet + Twin Lever Handles + Soap Dispenser
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.04, 10), M.chrome);
    fBase.position.set(-0.28, h + 0.02, -0.26); g.add(fBase);
    const gooseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, h + 0.03, -0.26),
      new THREE.Vector3(-0.28, h + 0.28, -0.26),
      new THREE.Vector3(-0.28, h + 0.35, -0.17),
      new THREE.Vector3(-0.28, h + 0.27, -0.09)
    ]);
    const faucet = new THREE.Mesh(new THREE.TubeGeometry(gooseCurve, 16, 0.014, 8, false), M.chrome);
    faucet.castShadow = true; g.add(faucet);
    [-0.10, 0.10].forEach(hx => {
      const hPost = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.05, 8), M.chrome);
      hPost.position.set(-0.28 + hx, h + 0.025, -0.26); g.add(hPost);
      const lever = createRoundedBox(0.052, 0.014, 0.018, 0.004, 0.002, M.chrome);
      lever.position.set(-0.28 + hx * 1.15, h + 0.052, -0.26); g.add(lever);
    });
    const soapPump = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.055, 10), M.steel);
    soapPump.position.set(-0.04, h + 0.030, -0.25); g.add(soapPump);
    const soapNozzle = createRoundedBox(0.038, 0.010, 0.012, 0.004, 0.002, M.chrome);
    soapNozzle.position.set(-0.04, h + 0.058, -0.232); g.add(soapNozzle);

    // 3 Cute Terracotta Potted Herbs lined up along the right side!
    [[0.36, -0.18, 0.96, 0x4b9448, 0], [0.56, -0.14, 1.06, 0x5aa352, 1], [0.74, -0.19, 0.90, 0x3f8444, 2]].forEach(hb => {
      const pot = buildTerracottaHerbPot(hb[2], hb[3], hb[4]);
      pot.position.set(hb[0], h + 0.002, hb[1]);
      g.add(pot);
    });
    return g;
  };

  // 8.2 BRUSHED SILVER FREESTANDING 4-BURNER GAS STOVE / OVEN w/ Cast-Iron Burner Grates, Knobs & Glass Door
  F.buildKitchenStoveOven = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.88, d = 0.78, h = 0.90;

    // Floor contact shadow under range
    g.add(makeContactShadow(w + 0.24, d + 0.24, 0.004, false));

    // Main brushed silver range body (metalness: 0.65, roughness: 0.28)
    const body = createRoundedBox(w, h, d, 0.024, 0.010, M.steel);
    body.position.set(0, h * 0.5, 0); g.add(body);
    // Raised sloped backguard control panel + decorative side trims
    const backguard = createRoundedBox(w, 0.22, 0.13, 0.02, 0.008, M.steel);
    backguard.position.set(0, h + 0.10, -d * 0.5 + 0.065); g.add(backguard);
    const clockPanel = createRoundedBox(0.26, 0.074, 0.018, 0.008, 0.003, M.darkMetal);
    clockPanel.position.set(0, h + 0.11, -d * 0.5 + 0.132); g.add(clockPanel);
    const clockGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.006), LS.makeEmissiveMat(0xa8f5d2, 0x62e6b0, 0.85));
    clockGlow.position.set(0, h + 0.11, -d * 0.5 + 0.142); g.add(clockGlow);

    // Recessed dark enamel cooktop well + 4 dark burners + raised cast-iron spider burner grates
    const cooktopWell = createRoundedBox(w - 0.07, 0.018, d - 0.18, 0.02, 0.005, M.darkMetal);
    cooktopWell.position.set(0, h + 0.005, 0.03); g.add(cooktopWell);
    const grateMat = texCache.castIronMat || (texCache.castIronMat = LS.makeToonMat(0x202328, { roughness: 0.52, metalness: 0.38 }));
    [[-0.21, -0.12, 0.115], [0.21, -0.12, 0.100], [-0.21, 0.16, 0.100], [0.21, 0.16, 0.120]].forEach(bn => {
      const burnerBase = new THREE.Mesh(new THREE.CylinderGeometry(bn[2] * 0.66, bn[2] * 0.72, 0.014, 14), M.darkMetal);
      burnerBase.position.set(bn[0], h + 0.016, bn[1]); g.add(burnerBase);
      const flameCap = new THREE.Mesh(new THREE.CylinderGeometry(bn[2] * 0.44, bn[2] * 0.46, 0.008, 12), M.brass);
      flameCap.position.set(bn[0], h + 0.024, bn[1]); g.add(flameCap);
      // Raised cast-iron perimeter grate + crossed spider support bars
      const grateRing = new THREE.Mesh(new THREE.TorusGeometry(bn[2] * 1.15, 0.008, 6, 16), grateMat);
      grateRing.rotation.x = Math.PI / 2;
      grateRing.position.set(bn[0], h + 0.031, bn[1]); g.add(grateRing);
      [0, Math.PI / 2].forEach(ang => {
        const bar = createRoundedBox(bn[2] * 2.45, 0.010, 0.014, 0.003, 0.002, grateMat);
        bar.position.set(bn[0], h + 0.032, bn[1]);
        bar.rotation.y = ang + Math.PI / 4;
        g.add(bar);
      });
    });

    // 5 Distinct Front Control Knobs (bezel + metallic dial + indicator pip)
    for (let k = 0; k < 5; k++) {
      const kx = -0.31 + k * 0.155;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.029, 0.012, 12), M.darkMetal);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(kx, h - 0.068, d * 0.5 + 0.004); g.add(bezel);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.023, 0.028, 12), M.chrome);
      knob.rotation.x = Math.PI / 2;
      knob.position.set(kx, h - 0.068, d * 0.5 + 0.016); g.add(knob);
      const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.014, 0.008), M.darkMetal);
      indicator.position.set(kx, h - 0.056, d * 0.5 + 0.028); g.add(indicator);
    }

    // Beveled Brushed Silver Oven Door w/ Framed Tinted Glass Window, Wire Racks & Curved Handle
    const ovenDoor = createRoundedBox(w - 0.08, 0.52, 0.036, 0.02, 0.008, M.steel);
    ovenDoor.position.set(0, 0.51, d * 0.5 + 0.008); g.add(ovenDoor);
    const ovenBezel = createRoundedBox(0.62, 0.35, 0.016, 0.014, 0.004, M.darkMetal);
    ovenBezel.position.set(0, 0.49, d * 0.5 + 0.018); g.add(ovenBezel);
    for (let r = 0; r < 2; r++) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.008, 0.008), M.chrome);
      rack.position.set(0, 0.43 + r * 0.10, d * 0.5 + 0.025); g.add(rack);
    }
    const ovenGlass = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.31, 0.010), M.glassDark);
    ovenGlass.position.set(0, 0.49, d * 0.5 + 0.027); g.add(ovenGlass);
    const ovenHandle = createCurvedBarHandle(0.64, 0.052, 0.013, true, M.chrome);
    ovenHandle.position.set(0, 0.71, d * 0.5 + 0.022); g.add(ovenHandle);

    // Bottom warming drawer
    const botDrawer = createRoundedBox(w - 0.08, 0.18, 0.030, 0.015, 0.006, M.steel);
    botDrawer.position.set(0, 0.13, d * 0.5 + 0.006); g.add(botDrawer);
    const drwGrip = createRoundedBox(0.32, 0.018, 0.022, 0.005, 0.003, M.darkMetal);
    drwGrip.position.set(0, 0.18, d * 0.5 + 0.018); g.add(drwGrip);

    // Simmering Red-Copper Saucepan w/ Domed Lid & Long Handle perched cleanly on Front-Right Grate!
    const panG = new THREE.Group();
    panG.position.set(0.21, h + 0.036, 0.16);
    const copperMat = texCache.copperMat || (texCache.copperMat = LS.makeToonMat(0xcc633f, { roughness: 0.28, metalness: 0.62 }));
    const panPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.105, 0.0),
      new THREE.Vector2(0.118, 0.03),
      new THREE.Vector2(0.122, 0.118),
      new THREE.Vector2(0.128, 0.126),
      new THREE.Vector2(0.112, 0.126)
    ];
    const panBody = new THREE.Mesh(new THREE.LatheGeometry(panPts, 18), copperMat);
    panBody.castShadow = true; panG.add(panBody);
    const lidPts = [
      new THREE.Vector2(0.120, 0.124),
      new THREE.Vector2(0.095, 0.145),
      new THREE.Vector2(0.040, 0.158),
      new THREE.Vector2(0.0, 0.162)
    ];
    const panLid = new THREE.Mesh(new THREE.LatheGeometry(lidPts, 16), copperMat);
    panG.add(panLid);
    const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 9, 7), M.darkMetal);
    lidKnob.position.y = 0.174; panG.add(lidKnob);
    const panHandle = createRoundedBox(0.20, 0.022, 0.028, 0.008, 0.004, M.darkMetal);
    panHandle.position.set(0.18, 0.115, 0.05);
    panHandle.rotation.y = -0.32;
    panHandle.rotation.z = 0.14;
    panG.add(panHandle);
    g.add(panG);

    return g;
  };

  // Sculpted Brushed-Silver Chimney Range Hood (mounts above Stove)
  F.buildRangeHood = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const canopy = createRoundedBox(0.92, 0.12, 0.62, 0.02, 0.01, M.steel);
    canopy.position.set(0, 0, 0); g.add(canopy);
    const slope = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.44, 0.24, 4), M.steel);
    slope.rotation.y = Math.PI / 4;
    slope.scale.set(1.38, 1.0, 0.92);
    slope.position.set(0, 0.18, -0.04); g.add(slope);
    const chimney = createRoundedBox(0.34, 0.78, 0.28, 0.015, 0.008, M.steel);
    chimney.position.set(0, 0.64, -0.14); g.add(chimney);
    const lampStrip = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.08), LS.makeEmissiveMat(0xfff6dc, 0xffd27a, 0.92));
    lampStrip.position.set(0, -0.062, -0.10); g.add(lampStrip);
    return g;
  };

  // 8.3 BRUSHED SILVER & WARM-OAK COUNTER STOOL w/ Contoured Seat, Brass Collars, Footrest & Contact Shadow!
  F.buildIndustrialBarStool = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const seatH = 0.66;

    // Soft radial floor contact shadow under single kitchen stool
    g.add(makeContactShadow(0.56, 0.56, 0.004, true));

    // Rounded beveled warm-oak main seat + subtle inset contoured seat pad
    const seat = createRoundedBox(0.40, 0.048, 0.37, 0.065, 0.014, M.oakWarm);
    seat.position.set(0, seatH, 0); g.add(seat);
    const seatPad = createRoundedBox(0.32, 0.016, 0.29, 0.050, 0.006, M.oakLight);
    seatPad.position.set(0, seatH + 0.025, 0); g.add(seatPad);
    // Steel under-seat mounting frame
    const under = createRoundedBox(0.31, 0.022, 0.29, 0.02, 0.004, M.darkMetal);
    under.position.set(0, seatH - 0.032, 0); g.add(under);

    // 4 Splayed Tapered Brushed-Silver Legs + Brass Upper Collars + Floor Glides
    const topR = 0.135, botR = 0.185;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(s => {
      const pTop = new THREE.Vector3(s[0] * topR, seatH - 0.03, s[1] * topR);
      const pBot = new THREE.Vector3(s[0] * botR, 0.01, s[1] * botR);
      const dir = new THREE.Vector3().subVectors(pBot, pTop);
      const len = dir.length();
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.011, len, 8), M.steel);
      leg.position.copy(pTop).addScaledVector(dir, 0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      leg.castShadow = true;
      g.add(leg);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.017, 0.022, 8), M.brass);
      collar.position.copy(pTop).addScaledVector(dir, 0.06);
      collar.quaternion.copy(leg.quaternion);
      g.add(collar);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.018, 8), M.darkMetal);
      foot.position.set(pBot.x, 0.009, pBot.z); g.add(foot);
    });

    // 4 Horizontal Brushed-Silver Footrest Stretcher Bars at y = 0.24m
    const stretchY = 0.24;
    const tFrac = (seatH - 0.03 - stretchY) / (seatH - 0.04);
    const sr = topR + (botR - topR) * tFrac;
    [-1, 1].forEach(side => {
      const barX = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, sr * 2, 7), M.steel);
      barX.rotation.z = Math.PI / 2;
      barX.position.set(0, stretchY, side * sr); g.add(barX);
      const barZ = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, sr * 2, 7), M.steel);
      barZ.rotation.x = Math.PI / 2;
      barZ.position.set(side * sr, stretchY, 0); g.add(barZ);
    });
    return g;
  };

  // 8.4 ROUNDED-CORNER BRUSHED SILVER FRIDGE / FREEZER w/ Dispenser, Chrome Handles & Pastel Magnets!
  F.buildKitchenFridge = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.92, h = 2.06, d = 0.80;
    const sharedCeramicMat = getSharedCeramicMat();
    const sharedBookMat = getSharedBookMat();

    // Floor contact shadow under refrigerator
    g.add(makeContactShadow(w + 0.26, d + 0.24, 0.004, false));

    // 4 short leveling feet + top chrome hinge cover caps
    [[-0.36, -0.30], [0.36, -0.30], [-0.36, 0.30], [0.36, 0.30]].forEach(fp => {
      const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.06, 8), M.darkMetal);
      ft.position.set(fp[0], 0.03, fp[1]); g.add(ft);
    });
    [-0.36, 0.36].forEach(hx => {
      const cap = createRoundedBox(0.08, 0.024, 0.09, 0.008, 0.004, M.darkMetal);
      cap.position.set(hx, h + 0.008, d * 0.5 - 0.06); g.add(cap);
    });
    // Rounded brushed silver cabinet chassis (metalness: 0.65, roughness: 0.28)
    const chassis = createRoundedBox(w, h - 0.05, d - 0.07, 0.06, 0.022, M.steel);
    chassis.position.set(0, 0.05 + (h - 0.05) * 0.5, -0.035); g.add(chassis);
    // Dark gasket recess
    const gasket = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.08, 0.025), M.darkMetal);
    gasket.position.set(0, 0.05 + (h - 0.05) * 0.5, d * 0.5 - 0.065); g.add(gasket);

    // Top Freezer Door + Bottom Refrigerator Door (rounded beveled brushed silver slabs!)
    const freezerDoor = createRoundedBox(w - 0.015, 0.58, 0.068, 0.048, 0.018, M.steel);
    freezerDoor.position.set(0, 1.74, d * 0.5 - 0.025); g.add(freezerDoor);
    const fridgeDoor = createRoundedBox(w - 0.015, 1.36, 0.068, 0.048, 0.018, M.steel);
    fridgeDoor.position.set(0, 0.74, d * 0.5 - 0.025); g.add(fridgeDoor);

    // Recessed Ice & Water Dispenser Niche on Fridge Door
    const dispBezel = createRoundedBox(0.24, 0.30, 0.020, 0.018, 0.005, M.darkMetal);
    dispBezel.position.set(0.10, 1.12, d * 0.5 + 0.005); g.add(dispBezel);
    const dispPaddle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 0.010), M.chrome);
    dispPaddle.position.set(0.10, 1.11, d * 0.5 + 0.012); g.add(dispPaddle);
    const dispTray = createRoundedBox(0.20, 0.022, 0.040, 0.006, 0.003, M.steel);
    dispTray.position.set(0.10, 0.99, d * 0.5 + 0.020); g.add(dispTray);
    const dispLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.006), LS.makeEmissiveMat(0xbef0ff, 0x67d8ff, 0.85));
    dispLed.position.set(0.10, 1.24, d * 0.5 + 0.015); g.add(dispLed);

    // Curved Vertical Chrome Handles w/ Cylindrical Mounting Standoff Bosses
    const hTop = createCurvedBarHandle(0.32, 0.055, 0.013, false, M.chrome);
    hTop.position.set(-w * 0.5 + 0.095, 1.66, d * 0.5 + 0.005); g.add(hTop);
    const hBot = createCurvedBarHandle(0.54, 0.055, 0.013, false, M.chrome);
    hBot.position.set(-w * 0.5 + 0.095, 1.06, d * 0.5 + 0.005); g.add(hBot);
    [1.50, 1.82, 0.79, 1.33].forEach(hy => {
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.020, 10), M.chrome);
      boss.rotation.x = Math.PI / 2;
      boss.position.set(-w * 0.5 + 0.095, hy, d * 0.5 + 0.012); g.add(boss);
    });

    // Subtle embossed silver brand badge
    const badge = createRoundedBox(0.15, 0.026, 0.010, 0.006, 0.003, M.chrome);
    badge.position.set(0, 1.94, d * 0.5 + 0.012); g.add(badge);

    // 3 Cute Pastel Sticky-Notes & Round Magnets on Freezer Door!
    [
      [0.08, 1.72, '#fbe588', '#e76f51', 0.07],
      [0.24, 1.74, '#b7ebd2', '#3a86ff', -0.09],
      [0.18, 1.56, '#ffcad4', '#ffbe0b', 0.05]
    ].forEach(nt => {
      const note = tintMesh(new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.005), sharedBookMat), nt[2]);
      note.position.set(nt[0], nt[1], d * 0.5 + 0.013);
      note.rotation.z = nt[4];
      g.add(note);
      const mag = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.009, 10), sharedCeramicMat), nt[3]);
      mag.rotation.x = Math.PI / 2;
      mag.position.set(nt[0], nt[1] + 0.038, d * 0.5 + 0.018);
      mag.castShadow = true; mag.receiveShadow = true;
      g.add(mag);
    });
    return g;
  };

  // 8.5 WARM-OAK GLASS-FRONT PANTRY HUTCH CABINET w/ Jars, Canisters & Woven Baskets!
  F.buildGlassPantryHutch = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 1.22, h = 2.14, d = 0.52;
    const rattanMat = texCache.rattanBasketMat || (texCache.rattanBasketMat = LS.makeSurfaceMat(getWovenRattanTex()));
    const corkMat = LS.makeToonMat(0xb68652);
    const sharedCeramicMat = getSharedCeramicMat();

    // Floor contact shadow under pantry cabinet
    g.add(makeContactShadow(w + 0.26, d + 0.24, 0.004, false));

    // 4 Short Tapered Oak Legs + Brass Ferrules
    [[-w * 0.43, -d * 0.38], [w * 0.43, -d * 0.38], [-w * 0.43, d * 0.38], [w * 0.43, d * 0.38]].forEach(lp => {
      const leg = createTaperedLeg(0.12, 0.032, 0.022, M.oakWarm);
      leg.position.set(lp[0], 0.06, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.019, 0.024, 8), M.brass);
      fer.position.set(lp[0], 0.012, lp[1]); g.add(fer);
    });

    // Cabinet Box (Open Front): Back, Left/Right Sides, Bottom, Top & Molded Crown Cornice
    const back = createRoundedBox(w - 0.04, h - 0.16, 0.032, 0.008, 0.004, M.oakLight);
    back.position.set(0, 0.12 + (h - 0.16) * 0.5, -d * 0.5 + 0.018); g.add(back);
    [-1, 1].forEach(sx => {
      const side = createRoundedBox(0.048, h - 0.16, d - 0.02, 0.012, 0.006, M.oakWarm);
      side.position.set(sx * (w * 0.5 - 0.024), 0.12 + (h - 0.16) * 0.5, 0); g.add(side);
    });
    const botP = createRoundedBox(w, 0.048, d, 0.014, 0.007, M.oakWarm);
    botP.position.set(0, 0.14, 0); g.add(botP);
    const topP = createRoundedBox(w + 0.06, 0.058, d + 0.05, 0.016, 0.009, M.oakWarm);
    topP.position.set(0, h - 0.025, 0.01); g.add(topP);

    // 3 Interior Warm-Oak Shelves (creating 4 stocked pantry tiers!)
    const shelfYs = [0.60, 1.06, 1.54];
    shelfYs.forEach(sy => {
      const sh = createRoundedBox(w - 0.10, 0.030, d - 0.08, 0.008, 0.004, M.oakLight);
      sh.position.set(0, sy, -0.01); g.add(sh);
    });

    // TIER 4 (Top Shelf y = 1.555): 4 Clear Glass Pasta & Grain Jars with Cork Lids!
    [[-0.38, 0.24, 0xf2c96d], [-0.14, 0.28, 0xf6eedc], [0.12, 0.22, 0xd88c52], [0.36, 0.26, 0xe8b95b]].forEach(jr => {
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, jr[1] * 0.72, 10), LS.makeToonMat(jr[2]));
      fill.position.set(jr[0], 1.56 + jr[1] * 0.36, -0.03); g.add(fill);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, jr[1], 12), M.glassClear);
      jar.position.set(jr[0], 1.56 + jr[1] * 0.5, -0.03); g.add(jar);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.050, 0.042, 10), corkMat);
      cork.position.set(jr[0], 1.56 + jr[1] + 0.014, -0.03); g.add(cork);
    });

    // TIER 3 (y = 1.075): 3 Cream Ceramic Canisters w/ Oak Lids + Honey Jar!
    [[-0.36, 0.20, 0.072], [-0.10, 0.25, 0.082], [0.18, 0.19, 0.072]].forEach(cn => {
      const can = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(cn[2], cn[2] * 0.96, cn[1], 12), sharedCeramicMat), '#f5efe4');
      can.position.set(cn[0], 1.08 + cn[1] * 0.5, -0.02); can.castShadow = true; can.receiveShadow = true; g.add(can);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(cn[2] * 1.02, cn[2] * 1.02, 0.024, 12), M.oakWarm);
      lid.position.set(cn[0], 1.08 + cn[1] + 0.012, -0.02); g.add(lid);
    });
    const honey = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.058, 0.15, 10), LS.makeToonMat(0xe6a135));
    honey.position.set(0.40, 1.155, -0.02); g.add(honey);
    const hLid = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.024, 10), M.brass);
    hLid.position.set(0.40, 1.24, -0.02); g.add(hLid);

    // TIER 2 (y = 0.615): Stacked Pastel Ceramic Bowls + Spice Jars!
    ['#9ecae1', '#f6b8c4', '#f7e396'].forEach((bHex, bi) => {
      const bowl = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.075, 0.068, 12), sharedCeramicMat), bHex);
      bowl.position.set(-0.28, 0.65 + bi * 0.058, -0.02); bowl.castShadow = true; bowl.receiveShadow = true; g.add(bowl);
    });
    [[0.08, '#89a870'], [0.24, '#d4785a'], [0.40, '#f2e4c9']].forEach(sp => {
      const jar = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.18, 10), sharedCeramicMat), sp[1]);
      jar.position.set(sp[0], 0.705, -0.02); jar.castShadow = true; jar.receiveShadow = true; g.add(jar);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.032, 9), corkMat);
      cork.position.set(sp[0], 0.805, -0.02); g.add(cork);
    });

    // TIER 1 (Bottom Shelf y = 0.165): 2 Hand-Woven Rattan Storage Baskets!
    [-0.28, 0.28].forEach(bx => {
      const bask = createRoundedBox(0.48, 0.34, 0.38, 0.035, 0.012, rattanMat);
      bask.position.set(bx, 0.34, -0.01); g.add(bask);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.018), M.oakWarm);
      slot.position.set(bx, 0.43, 0.185); g.add(slot);
    });

    // 2 Tall Glass-Paneled Framed Oak Doors with Wooden Muntins & Brass Knobs!
    const doorW = (w - 0.11) * 0.5;
    const doorH = h - 0.22;
    [-1, 1].forEach(side => {
      const dg = new THREE.Group();
      dg.position.set(side * (doorW * 0.5 + 0.008), 0.16 + doorH * 0.5, d * 0.5 - 0.012);
      const fw = 0.052;
      [-1, 1].forEach(ry => {
        const rail = createRoundedBox(doorW, fw, 0.028, 0.006, 0.004, M.oakWarm);
        rail.position.y = ry * (doorH * 0.5 - fw * 0.5); dg.add(rail);
      });
      [-1, 1].forEach(rx => {
        const stile = createRoundedBox(fw, doorH - fw * 1.6, 0.028, 0.006, 0.004, M.oakWarm);
        stile.position.x = rx * (doorW * 0.5 - fw * 0.5); dg.add(stile);
      });
      [-0.48, -0.02, 0.46].forEach(my => {
        const mun = new THREE.Mesh(new THREE.BoxGeometry(doorW - fw * 1.6, 0.022, 0.018), M.oakWarm);
        mun.position.y = my; dg.add(mun);
      });
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(doorW - fw * 1.7, doorH - fw * 1.7), M.glassClear);
      pane.position.z = 0.002; dg.add(pane);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 9, 7), M.brass);
      knob.position.set(-side * (doorW * 0.5 - 0.032), -0.04, 0.028); dg.add(knob);
      g.add(dg);
    });

    return g;
  };

  // 8.6 WARM-OAK PANELED KITCHEN ISLAND w/ Drawers, Recessed Doors, Beveled Marble Top & Colorful Ceramic Fruit Bowl!
  F.buildKitchenIsland = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const sharedCeramicMat = getSharedCeramicMat();
    const w = 2.16, d = 0.98, h = 0.90;

    // 1. Floor Contact Shadow under Island Base
    g.add(makeContactShadow(w + 0.36, d + 0.36, 0.004, false));

    // 2. 4 Sturdy Beveled Oak Corner Post Legs + Recessed Toe-Kick Plinth
    [[-w * 0.46, -d * 0.42], [w * 0.46, -d * 0.42], [-w * 0.46, d * 0.34], [w * 0.46, d * 0.34]].forEach(lp => {
      const post = createRoundedBox(0.088, h - 0.04, 0.088, 0.016, 0.008, M.oakWarm);
      post.position.set(lp[0], (h - 0.04) * 0.5, lp[1]); g.add(post);
    });
    const plinth = createRoundedBox(w - 0.18, 0.095, d - 0.30, 0.012, 0.005, M.oakWarm);
    plinth.position.set(0, 0.050, -0.05); g.add(plinth);
    const cabBody = createRoundedBox(w - 0.14, h - 0.20, d - 0.24, 0.015, 0.008, M.oakLight);
    cabBody.position.set(0, 0.14 + (h - 0.20) * 0.5, -0.06); g.add(cabBody);

    // 3. Top Row of 3 Drawers w/ Brass Bar Handles + Bottom Row of 3 Recessed Shaker Doors w/ Knobs (North & South!)
    [-0.64, 0.0, 0.64].forEach(px => {
      // South (+Z) drawer + door
      const sDrw = createShakerFront(0.58, 0.145, M.oakWarm, M.oakLight, null, null);
      sDrw.position.set(px, 0.725, d * 0.34 - 0.04); g.add(sDrw);
      const sBar = createUHandle(0.16, 0.024, 0.007, M.brass, true);
      sBar.position.set(px, 0.725, d * 0.34 - 0.022); g.add(sBar);
      const sDoor = createShakerFront(0.58, 0.44, M.oakWarm, M.oakLight, M.brass, [px < 0 ? 0.20 : -0.20, 0.13]);
      sDoor.position.set(px, 0.405, d * 0.34 - 0.04); g.add(sDoor);

      // North (-Z) drawer + door
      const nDrw = createShakerFront(0.58, 0.145, M.oakWarm, M.oakLight, null, null);
      nDrw.rotation.y = Math.PI;
      nDrw.position.set(px, 0.725, -d * 0.42 + 0.02); g.add(nDrw);
      const nBar = createUHandle(0.16, 0.024, 0.007, M.brass, true);
      nBar.rotation.y = Math.PI;
      nBar.position.set(px, 0.725, -d * 0.42 + 0.002); g.add(nBar);
      const nDoor = createShakerFront(0.58, 0.44, M.oakWarm, M.oakLight, M.brass, [px < 0 ? 0.20 : -0.20, 0.13]);
      nDoor.rotation.y = Math.PI;
      nDoor.position.set(px, 0.405, -d * 0.42 + 0.02); g.add(nDoor);
    });
    [-1, 1].forEach(sx => {
      const pSide = createShakerFront(d - 0.28, 0.62, M.oakWarm, M.oakLight, null, null);
      pSide.rotation.y = sx * Math.PI / 2;
      pSide.position.set(sx * (w * 0.46 - 0.015), 0.49, -0.05); g.add(pSide);
    });
    // Brass Towel Rail Bar mounted on East Side Panel
    const towelBar = createCurvedBarHandle(0.44, 0.045, 0.010, true, M.brass);
    towelBar.rotation.y = Math.PI / 2;
    towelBar.position.set(w * 0.46 + 0.018, 0.72, -0.05); g.add(towelBar);

    // 4. Thick Beveled White/Grey Veined Carrara Marble Countertop Slab (breakfast bar overhang on +Z!)
    const top = createRoundedBox(w + 0.12, 0.076, d + 0.15, 0.026, 0.015, M.marble);
    top.position.set(0, h - 0.032, 0.04); g.add(top);

    // 5. Colorful Hand-Glazed Ceramic Fruit Bowl w/ Contrasting Painted Rim, Red Apples, Oranges, Lemon & Pear!
    const bowlG = new THREE.Group();
    bowlG.position.set(-0.34, h + 0.006, -0.02);
    const bowlShadow = makeContactShadow(0.42, 0.42, 0.002, true);
    bowlG.add(bowlShadow);
    const bowlPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.175, 0.036),
      new THREE.Vector2(0.220, 0.108),
      new THREE.Vector2(0.204, 0.116),
      new THREE.Vector2(0.158, 0.044),
      new THREE.Vector2(0.0, 0.028)
    ];
    const bowl = tintMesh(new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), sharedCeramicMat), '#3b8da0');
    bowl.castShadow = true; bowl.receiveShadow = true; bowlG.add(bowl);
    const bowlRim = tintMesh(new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.011, 8, 22), sharedCeramicMat), '#e27d5f');
    bowlRim.rotation.x = Math.PI / 2; bowlRim.position.y = 0.112;
    bowlRim.castShadow = true; bowlRim.receiveShadow = true; bowlG.add(bowlRim);

    const stemMat = texCache.stemGreenMat || (texCache.stemGreenMat = LS.makeStylizedPBRMat(0x3a703d, { roughness: 0.55 }));
    const leafMat = texCache.herbLeafMat || (texCache.herbLeafMat = LS.makeToonMat(0x4e964b));
    [[-0.072, 0.088, 0.040, '#d63638'], [0.072, 0.088, 0.052, '#d63638'], [-0.012, 0.128, -0.028, '#c92a2a']].forEach(ap => {
      const a = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), sharedCeramicMat), ap[3]);
      a.scale.set(1.04, 0.94, 1.04);
      a.castShadow = true; a.receiveShadow = true;
      a.position.set(ap[0], ap[1], ap[2]); bowlG.add(a);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 5), stemMat);
      st.position.set(ap[0], ap[1] + 0.056, ap[2]); bowlG.add(st);
    });
    [[0.082, 0.085, -0.056], [-0.086, 0.085, -0.056]].forEach(or => {
      const o = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), sharedCeramicMat), '#f08c2b');
      o.castShadow = true; o.receiveShadow = true;
      o.position.set(or[0], or[1], or[2]); bowlG.add(o);
    });
    const lemon = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), sharedCeramicMat), '#f6cc3d');
    lemon.scale.set(1.32, 0.88, 0.92); lemon.castShadow = true; lemon.receiveShadow = true;
    lemon.position.set(-0.07, 0.125, -0.01); lemon.rotation.y = 0.5; bowlG.add(lemon);
    // Sculpted Green Pear
    const pearB = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), sharedCeramicMat), '#7eb647');
    pearB.castShadow = true; pearB.receiveShadow = true;
    pearB.position.set(0.01, 0.088, 0.075); bowlG.add(pearB);
    const pearT = tintMesh(new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.068, 10), sharedCeramicMat), '#7eb647');
    pearT.castShadow = true; pearT.receiveShadow = true;
    pearT.position.set(0.01, 0.145, 0.075); bowlG.add(pearT);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.022, 7, 5), leafMat);
    leaf.scale.set(1.4, 0.32, 0.65); leaf.position.set(0.032, 0.175, 0.075); leaf.rotation.z = 0.4; bowlG.add(leaf);
    g.add(bowlG);

    // 6. Beveled Warm-Oak Cutting Board & Bread Loaf Accent beside the Fruit Bowl
    const board = createRoundedBox(0.46, 0.028, 0.32, 0.035, 0.008, M.oakLight);
    board.position.set(0.46, h + 0.018, -0.04); board.rotation.y = -0.08; g.add(board);

    return g;
  };

  // 8.7 BRUSHED SILVER COUNTERTOP MICROWAVE w/ Dark Glass Door, Turntable, Digital Clock & Contact Shadow!
  F.buildMicrowave = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.56, h = 0.34, d = 0.38;

    // Subtle countertop contact shadow
    g.add(makeContactShadow(w + 0.12, d + 0.10, 0.002, false));

    const body = createRoundedBox(w, h, d, 0.024, 0.012, M.steel);
    body.position.set(0, h * 0.5 + 0.012, 0); g.add(body);
    [-0.08, 0.02].forEach(vz => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.022), M.darkMetal);
      vent.position.set(-0.04, h + 0.013, vz); g.add(vent);
    });
    [[-0.22, -0.13], [0.22, -0.13], [-0.22, 0.13], [0.22, 0.13]].forEach(fp => {
      const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.016, 8), M.darkMetal);
      ft.position.set(fp[0], 0.008, fp[1]); g.add(ft);
    });
    // Left Dark Glass Door + Interior Turntable Ring + Vertical Chrome Handle
    const door = createRoundedBox(0.37, 0.27, 0.022, 0.014, 0.005, M.darkMetal);
    door.position.set(-0.075, h * 0.5 + 0.012, d * 0.5 + 0.005); g.add(door);
    const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.008, 14), M.chrome);
    turntable.position.set(-0.085, h * 0.5 - 0.055, d * 0.5 + 0.010); g.add(turntable);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.20, 0.010), M.glassDark);
    win.position.set(-0.085, h * 0.5 + 0.012, d * 0.5 + 0.015); g.add(win);
    const handle = createCurvedBarHandle(0.20, 0.034, 0.009, false, M.chrome);
    handle.position.set(0.088, h * 0.5 + 0.012, d * 0.5 + 0.012); g.add(handle);

    // Right Control Panel: Digital Display + Numeric Keypad Buttons
    const panel = createRoundedBox(0.135, 0.27, 0.016, 0.010, 0.004, M.darkMetal);
    panel.position.set(0.195, h * 0.5 + 0.012, d * 0.5 + 0.005); g.add(panel);
    const disp = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.006), LS.makeEmissiveMat(0xa6f7d6, 0x5be3ad, 0.85));
    disp.position.set(0.195, h * 0.5 + 0.095, d * 0.5 + 0.014); g.add(disp);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const btn = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.006), M.chrome);
        btn.position.set(0.162 + c * 0.033, h * 0.5 + 0.035 - r * 0.030, d * 0.5 + 0.014);
        g.add(btn);
      }
    }
    const startBtn = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.022, 0.006), LS.makeToonMat(0x69c79b));
    startBtn.position.set(0.195, h * 0.5 - 0.075, d * 0.5 + 0.014); g.add(startBtn);
    return g;
  };

  // 8.8 BRUSHED STAINLESS ELECTRIC KETTLE w/ Black Base, Handle, Flip-Lid & Red Power Switch!
  F.buildElectricKettle = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.096, 0.026, 16), M.darkMetal);
    base.position.y = 0.013; g.add(base);
    const kPts = [
      new THREE.Vector2(0.0, 0.026),
      new THREE.Vector2(0.088, 0.026),
      new THREE.Vector2(0.084, 0.12),
      new THREE.Vector2(0.068, 0.225),
      new THREE.Vector2(0.062, 0.238)
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(kPts, 18), M.steel);
    body.castShadow = true; g.add(body);
    // Triangular pour spout (+X)
    const spout = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.075, 4), M.steel);
    spout.position.set(0.072, 0.205, 0);
    spout.rotation.z = -1.18; spout.rotation.y = Math.PI / 4; g.add(spout);
    // Black Hinged Lid + Release Tab
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.064, 0.022, 16), M.darkMetal);
    lid.position.y = 0.246; g.add(lid);
    // Curved Black D-Handle (-X)
    const hCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.064, 0.224, 0),
      new THREE.Vector3(-0.128, 0.205, 0),
      new THREE.Vector3(-0.132, 0.115, 0),
      new THREE.Vector3(-0.084, 0.068, 0)
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 14, 0.012, 8, false), M.darkMetal);
    g.add(handle);
    // Tiny Glowing Red Power Switch
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.016), LS.makeEmissiveMat(0xff6b6b, 0xff3b3b, 0.90));
    sw.position.set(-0.095, 0.048, 0); g.add(sw);
    return g;
  };

  // 8.9 RETRO CREAM DRIP COFFEE MAKER w/ Glass Coffee Carafe & Dark Coffee!
  F.buildCoffeeMaker = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const creamMat = LS.makeToonMat(0xf4ead6, { roughness: 0.42, metalness: 0.05 });
    const coffeeMat = LS.makeToonMat(0x3a2114, { roughness: 0.18 });

    // Rounded Cream Base + Dark Warming Plate
    const base = createRoundedBox(0.22, 0.042, 0.25, 0.032, 0.010, creamMat);
    base.position.set(0, 0.021, 0); g.add(base);
    const warmPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.010, 16), M.darkMetal);
    warmPlate.position.set(0, 0.044, 0.042); g.add(warmPlate);

    // Back Water Reservoir Tower + Overhanging Brew Head
    const tower = createRoundedBox(0.19, 0.30, 0.11, 0.035, 0.012, creamMat);
    tower.position.set(0, 0.19, -0.065); g.add(tower);
    const head = createRoundedBox(0.20, 0.085, 0.23, 0.032, 0.012, creamMat);
    head.position.set(0, 0.305, 0.005); g.add(head);
    const brewLid = createRoundedBox(0.17, 0.018, 0.19, 0.025, 0.005, M.darkMetal);
    brewLid.position.set(0, 0.354, 0.002); g.add(brewLid);
    // Side water-level sight strip & silver brew switch
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.14, 0.022), M.glassClear);
    sight.position.set(0.095, 0.18, -0.055); g.add(sight);
    const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 10), M.chrome);
    sw.rotation.x = Math.PI / 2; sw.position.set(0.072, 0.024, 0.125); g.add(sw);

    // Clear Glass Coffee Carafe Half-Filled w/ Rich Dark Coffee + Black Handle & Lid!
    const carafePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.064, 0.0),
      new THREE.Vector2(0.078, 0.048),
      new THREE.Vector2(0.072, 0.112),
      new THREE.Vector2(0.056, 0.155)
    ];
    const carafe = new THREE.Mesh(new THREE.LatheGeometry(carafePts, 16), M.glassClear);
    carafe.position.set(0, 0.050, 0.042); g.add(carafe);
    const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.078, 14), coffeeMat);
    brew.position.set(0, 0.092, 0.042); g.add(brew);
    const cLid = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.060, 0.024, 14), M.darkMetal);
    cLid.position.set(0, 0.214, 0.042); g.add(cLid);
    const cHandle = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.205, 0.098),
      new THREE.Vector3(0, 0.185, 0.142),
      new THREE.Vector3(0, 0.105, 0.142),
      new THREE.Vector3(0, 0.088, 0.108)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cHandle, 12, 0.009, 7, false), M.darkMetal));

    return g;
  };

  // 8.10 WARM COPPER 2-SLOT RETRO TOASTER w/ Chrome Trim, Toast Lever & Browning Dial!
  F.buildCopperToaster = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const copperMat = texCache.copperMat || (texCache.copperMat = LS.makeToonMat(0xcc633f, { roughness: 0.28, metalness: 0.62 }));

    // Rounded retro metallic copper body on 4 tiny dark feet
    const body = createRoundedBox(0.28, 0.18, 0.18, 0.055, 0.026, copperMat);
    body.position.set(0, 0.105, 0); g.add(body);
    [[-0.10, -0.06], [0.10, -0.06], [-0.10, 0.06], [0.10, 0.06]].forEach(fp => {
      const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.020, 8), M.darkMetal);
      ft.position.set(fp[0], 0.010, fp[1]); g.add(ft);
    });
    // Chrome top plate + 2 dark bread slots
    const topPlate = createRoundedBox(0.21, 0.014, 0.125, 0.02, 0.004, M.chrome);
    topPlate.position.set(0, 0.194, 0); g.add(topPlate);
    [-0.028, 0.028].forEach(sz => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.016, 0.026), M.darkMetal);
      slot.position.set(0, 0.198, sz); g.add(slot);
    });
    // Right-side chrome toast lever & small browning dial
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.085, 0.014), M.darkMetal);
    track.position.set(0.142, 0.125, 0); g.add(track);
    const lever = createRoundedBox(0.032, 0.016, 0.032, 0.006, 0.003, M.chrome);
    lever.position.set(0.156, 0.150, 0); g.add(lever);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.014, 10), M.chrome);
    dial.rotation.z = Math.PI / 2;
    dial.position.set(0.144, 0.055, 0.032); g.add(dial);
    return g;
  };

  // 8.11 BRUSHED SILVER COUNTERTOP BLENDER w/ Tapered Motor Base, Speed Dial, Preset Buttons, Glass Pitcher & Contact Shadow!
  F.buildBlender = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();

    // Countertop contact shadow
    g.add(makeContactShadow(0.28, 0.28, 0.002, true));

    // Dark rubber foot ring + brushed-silver tapered motor base + chrome trim ring
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.088, 0.020, 16), M.darkMetal);
    foot.position.y = 0.010; g.add(foot);
    const basePts = [
      new THREE.Vector2(0.0, 0.020),
      new THREE.Vector2(0.084, 0.020),
      new THREE.Vector2(0.076, 0.105),
      new THREE.Vector2(0.064, 0.152),
      new THREE.Vector2(0.0, 0.152)
    ];
    const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 18), M.steel);
    base.castShadow = true; g.add(base);
    const collarRim = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.004, 6, 16), M.chrome);
    collarRim.rotation.x = Math.PI / 2; collarRim.position.y = 0.151; g.add(collarRim);

    // Front rotary chrome speed dial + 3 tactile preset push buttons
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.020, 12), M.chrome);
    dial.rotation.x = Math.PI / 2; dial.position.set(0, 0.082, 0.080); g.add(dial);
    const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0035, 6, 14), M.darkMetal);
    dialRing.position.set(0, 0.082, 0.080); g.add(dialRing);
    [-0.028, 0, 0.028].forEach(bx => {
      const pBtn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.010, 0.008), M.chrome);
      pBtn.position.set(bx, 0.044, 0.082); g.add(pBtn);
    });

    // Blade collar + metallic interior cross-blades
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.024, 16), M.darkMetal);
    collar.position.y = 0.162; g.add(collar);
    [0, Math.PI / 2].forEach(ang => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.008, 0.012), M.chrome);
      blade.position.y = 0.185; blade.rotation.y = ang; g.add(blade);
    });

    // Flared Clear Glass Pitcher + Molded Side Handle + Dark Rubber Lid!
    const jarPts = [
      new THREE.Vector2(0.058, 0.172),
      new THREE.Vector2(0.064, 0.245),
      new THREE.Vector2(0.078, 0.345),
      new THREE.Vector2(0.084, 0.388)
    ];
    const jar = new THREE.Mesh(new THREE.LatheGeometry(jarPts, 18), M.glassClear);
    g.add(jar);
    // Subtle measurement tick rings on pitcher
    [0.23, 0.28, 0.33].forEach(ty => {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.003, 0.003), M.chrome);
      tick.position.set(0, ty, 0.072); g.add(tick);
    });
    const jHandle = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.080, 0.365, 0),
      new THREE.Vector3(0.128, 0.345, 0),
      new THREE.Vector3(0.122, 0.235, 0),
      new THREE.Vector3(0.066, 0.205, 0)
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(jHandle, 12, 0.009, 7, false), M.glassClear));

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.086, 0.024, 16), M.darkMetal);
    lid.position.y = 0.398; g.add(lid);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.018, 12), M.darkMetal);
    cap.position.y = 0.416; g.add(cap);

    return g;
  };

  // --------------------------------------------------------------------------
  // 9. STUDIO GHIBLI FRONT DOOR, UPRIGHT PIANO & LIVING / TV / BALCONY SET
  // --------------------------------------------------------------------------
  function getSheetMusicTex() {
    if (texCache.sheetMusic) return texCache.sheetMusic;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fbf4e2'; ctx.fillRect(0, 0, 256, 192);
    // Center book crease shadow
    const gr = ctx.createLinearGradient(118, 0, 138, 0);
    gr.addColorStop(0, 'rgba(90,64,42,0)');
    gr.addColorStop(0.5, 'rgba(90,64,42,0.28)');
    gr.addColorStop(1, 'rgba(90,64,42,0)');
    ctx.fillStyle = gr; ctx.fillRect(118, 0, 20, 192);
    // Crisp musical staves & quarter/eighth notes on both pages!
    [16, 140].forEach(px => {
      for (let st = 0; st < 4; st++) {
        const y0 = 26 + st * 38;
        ctx.strokeStyle = 'rgba(65,48,34,0.62)'; ctx.lineWidth = 1.1;
        for (let ln = 0; ln < 5; ln++) {
          ctx.beginPath(); ctx.moveTo(px, y0 + ln * 4.5); ctx.lineTo(px + 98, y0 + ln * 4.5); ctx.stroke();
        }
        ctx.fillStyle = '#2d2118';
        for (let n = 0; n < 7; n++) {
          const nx = px + 10 + n * 13;
          const ny = y0 + ((n * 3 + st * 2) % 5) * 4.2;
          ctx.beginPath(); ctx.ellipse(nx, ny, 3.2, 2.3, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.fillRect(nx + 2.4, ny - 13, 1.3, 13);
        }
      }
    });
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.sheetMusic = tex;
    return tex;
  }

  function getWallCalendarTex() {
    if (texCache.wallCalendar) return texCache.wallCalendar;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 208;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffcf5'; ctx.fillRect(0, 0, 160, 208);
    ctx.fillStyle = '#73a877'; ctx.fillRect(0, 0, 160, 52);
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath(); ctx.arc(80, 26, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d5c7b2'; ctx.lineWidth = 2;
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 7; col++) {
        ctx.strokeRect(10 + col * 20, 66 + r * 24, 18, 20);
        if ((r === 1 && col === 4) || (r === 3 && col === 2)) {
          ctx.fillStyle = '#e07a5f';
          ctx.beginPath(); ctx.arc(19 + col * 20, 76 + r * 24, 5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.wallCalendar = tex;
    return tex;
  }

  function getBohoRugTex() {
    if (texCache.bohoRug) return texCache.bohoRug;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256, cy = 256;
    // Layered warm terracotta, cream & braided jute concentric rings
    const rings = [
      [246, '#c79e78'], [234, '#f2e6d5'], [216, '#9e6b54'], [198, '#ebd9c2'],
      [172, '#8b5c48'], [148, '#f0e2ce'], [118, '#b57b5b'], [88, '#efe1cd'], [52, '#a86f54']
    ];
    rings.forEach(rg => {
      ctx.fillStyle = rg[1];
      ctx.beginPath(); ctx.arc(cx, cy, rg[0], 0, Math.PI * 2); ctx.fill();
    });
    // Hand-woven geometric diamond & chevron stitch pattern around the rings
    ctx.strokeStyle = '#f8f0e2'; ctx.lineWidth = 4;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const a2 = ((i + 0.5) / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150);
      ctx.lineTo(cx + Math.cos(a2) * 170, cy + Math.sin(a2) * 170);
      ctx.stroke();
    }
    ctx.fillStyle = '#f6ebdc';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 207, cy + Math.sin(a) * 207, 5, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.bohoRug = tex;
    return tex;
  }

  function getOpenBookSpreadTex() {
    if (texCache.openBookSpread) return texCache.openBookSpread;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 176;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fbf6ea'; ctx.fillRect(0, 0, 256, 176);
    ctx.fillStyle = 'rgba(110,88,65,0.22)'; ctx.fillRect(125, 0, 6, 176);
    ctx.fillStyle = '#6c7c8c'; ctx.fillRect(18, 20, 92, 46);
    ctx.fillStyle = '#c47b59'; ctx.fillRect(146, 86, 88, 52);
    ctx.fillStyle = 'rgba(72,60,48,0.45)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(18, 78 + i * 12, 92 - (i % 2) * 14, 4);
      ctx.fillRect(146, 22 + i * 9, 88 - (i % 3) * 12, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.openBookSpread = tex;
    return tex;
  }

  function getWarmLightSpillTex() {
    if (texCache.warmLightSpill) return texCache.warmLightSpill;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(128, 36, 12, 128, 128, 132);
    grad.addColorStop(0, 'rgba(255, 232, 168, 0.52)');
    grad.addColorStop(0.45, 'rgba(255, 214, 132, 0.24)');
    grad.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.warmLightSpill = tex;
    return tex;
  }

  // 9.1 STUDIO GHIBLI PANELED WOOD FRONT DOOR ENTRYWAY (Frame Molding, Brass Handle, Warm Light Spill — NO welcome mat!)
  F.buildGhibliFrontDoorEntry = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const doorWoodTex = getOakTex('warm');
    const woodNorm = LS.ghibli ? LS.ghibli.getMicroDetailMaps('wood', 2, 2).normalMap : null;
    const brownDoorMat = LS.makeSurfaceMat(doorWoodTex, { normalMap: woodNorm, color: 0x62391d, roughness: 0.52, metalness: 0.04 });
    const brownTrimMat = LS.makeToonMat(0x3a1e0c, { roughness: 0.48, metalness: 0.04 });
    const brownFrameMat = LS.makeSurfaceMat(doorWoodTex, { normalMap: woodNorm, color: 0x7e4c28, roughness: 0.56, metalness: 0.03 });
    const shoeBlue = LS.makeToonMat(0x6e8599);
    const shoeTan = LS.makeToonMat(0xc5936a);
    const soleWhite = LS.makeToonMat(0xf4efe6);
    const canvasCream = LS.makeToonMat(0xe8dec8, { roughness: 0.86 });
    const strapBrown = LS.makeToonMat(0x6e472d);

    const dw = 1.38, dh = 2.46;

    // 1. Subtle Floor Contact Shadows + Warm Golden Light Spill from Door Threshold
    const doorSh = makeContactShadow(1.86, 0.52, 0.004, false);
    doorSh.position.set(0, 0.004, 0.14); g.add(doorSh);
    const lightSpill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.72, 1.08),
      new THREE.MeshBasicMaterial({ map: getWarmLightSpillTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    lightSpill.rotation.x = -Math.PI / 2;
    lightSpill.position.set(0, 0.006, 0.56);
    g.add(lightSpill);
    const thresholdGlow = new THREE.Mesh(
      new THREE.BoxGeometry(dw - 0.06, 0.014, 0.022),
      LS.makeEmissiveMat(0xfff0c8, 0xffd27a, 0.72)
    );
    thresholdGlow.position.set(0, 0.012, 0.056); g.add(thresholdGlow);

    // 2. Stepped Architectural Frame Molding (Jambs, Outer Trim Casings, Stepped Lintel Crown & Brass Sill)
    [-1, 1].forEach(sx => {
      const jamb = createRoundedBox(0.13, dh + 0.08, 0.19, 0.015, 0.008, brownFrameMat);
      jamb.position.set(sx * (dw * 0.5 + 0.055), (dh + 0.08) * 0.5, 0); g.add(jamb);
      const trimStrip = createRoundedBox(0.052, dh + 0.14, 0.042, 0.008, 0.004, brownTrimMat);
      trimStrip.position.set(sx * (dw * 0.5 + 0.115), (dh + 0.14) * 0.5, 0.09); g.add(trimStrip);
    });
    const header = createRoundedBox(dw + 0.28, 0.13, 0.20, 0.015, 0.008, brownFrameMat);
    header.position.set(0, dh + 0.065, 0); g.add(header);
    const crownCap = createRoundedBox(dw + 0.40, 0.068, 0.24, 0.012, 0.006, brownTrimMat);
    crownCap.position.set(0, dh + 0.155, 0.015); g.add(crownCap);
    const sillPlate = createRoundedBox(dw + 0.06, 0.018, 0.16, 0.006, 0.003, M.brass);
    sillPlate.position.set(0, 0.009, 0.02); g.add(sillPlate);

    // 3. Rich Brown Wood Entry Door Leaf w/ 4-Panel Raised Molding (2 Upper + 2 Lower + Mid Lock Rail!)
    const leaf = createRoundedBox(dw, dh - 0.02, 0.10, 0.012, 0.006, brownDoorMat);
    leaf.position.set(0, dh * 0.5 + 0.01, 0); g.add(leaf);
    const lockRail = createRoundedBox(dw - 0.14, 0.12, 0.026, 0.008, 0.004, brownFrameMat);
    lockRail.position.set(0, 1.08, 0.044); g.add(lockRail);
    [-0.27, 0.27].forEach(px => {
      [[1.74, 0.92], [0.58, 0.72]].forEach(pn => {
        const outer = createRoundedBox(0.46, pn[1], 0.024, 0.010, 0.005, brownTrimMat);
        outer.position.set(px, pn[0], 0.048); g.add(outer);
        const inner = createRoundedBox(0.36, pn[1] - 0.10, 0.024, 0.008, 0.004, brownDoorMat);
        inner.position.set(px, pn[0], 0.056); g.add(inner);
      });
    });

    // 4. Brushed Brass/Silver Escutcheon, Curved Lever Handle, Deadbolt & Peephole!
    const esc = createRoundedBox(0.068, 0.24, 0.018, 0.012, 0.004, M.brass);
    esc.position.set(-0.54, 1.12, 0.056); g.add(esc);
    const handleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.030, 10), M.chrome);
    handleCollar.rotation.x = Math.PI / 2;
    handleCollar.position.set(-0.54, 1.10, 0.072); g.add(handleCollar);
    const lever = createRoundedBox(0.145, 0.024, 0.026, 0.008, 0.004, M.brass);
    lever.position.set(-0.48, 1.10, 0.088); g.add(lever);
    const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 0.024, 12), M.brass);
    deadbolt.rotation.x = Math.PI / 2;
    deadbolt.position.set(-0.54, 1.32, 0.060); g.add(deadbolt);
    const peephole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 10), M.brass);
    peephole.rotation.x = Math.PI / 2;
    peephole.position.set(0, 1.82, 0.056); g.add(peephole);
    // Hanging Brass Keychain & Folded Black Umbrella on inside hook
    const keyHook = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 6, 10), M.brass);
    keyHook.position.set(-0.34, 1.56, 0.068); g.add(keyHook);
    [[-0.01, -0.05, 0.12], [0.015, -0.055, -0.18]].forEach(ky => {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.058, 0.005), M.brass);
      k.position.set(-0.34 + ky[0], 1.56 + ky[1], 0.072); k.rotation.z = ky[2]; g.add(k);
    });
    const umbShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.62, 10), M.darkMetal);
    umbShaft.position.set(0.38, 1.34, 0.082); umbShaft.rotation.z = -0.05; g.add(umbShaft);
    const umbHook = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 6, 12, Math.PI), M.oakWarm);
    umbHook.position.set(0.41, 1.66, 0.082); g.add(umbHook);

    // 5. LEFT OF DOOR: 2-Tier Warm-Oak Slatted Shoe Rack + Shoes + Potted Plant + Wall Calendar!
    const rackG = new THREE.Group();
    rackG.position.set(-1.12, 0, 0.24);
    rackG.add(makeContactShadow(0.82, 0.48, 0.004, false));
    [[-0.31, -0.14], [0.31, -0.14], [-0.31, 0.14], [0.31, 0.14]].forEach(lp => {
      const post = createRoundedBox(0.032, 0.46, 0.032, 0.006, 0.003, M.oakWarm);
      post.position.set(lp[0], 0.23, lp[1]); rackG.add(post);
    });
    [0.10, 0.28, 0.45].forEach(sy => {
      const shelf = createRoundedBox(0.66, 0.026, 0.30, 0.008, 0.004, M.oakLight);
      shelf.position.set(0, sy, 0); rackG.add(shelf);
    });
    [[-0.14, 0.315, shoeBlue], [0.02, 0.315, shoeBlue], [-0.14, 0.135, shoeTan], [0.02, 0.135, shoeTan]].forEach(sh => {
      const sole = createRoundedBox(0.095, 0.022, 0.21, 0.02, 0.004, soleWhite);
      sole.position.set(sh[0], sh[1], 0.01); rackG.add(sole);
      const upper = createRoundedBox(0.086, 0.056, 0.175, 0.025, 0.008, sh[2]);
      upper.position.set(sh[0], sh[1] + 0.034, -0.005); rackG.add(upper);
    });
    const entryPlant = buildTerracottaHerbPot(1.15, 0x529950, 0);
    entryPlant.position.set(0.20, 0.462, -0.02); rackG.add(entryPlant);
    g.add(rackG);

    const cal = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.36, 0.014),
      new THREE.MeshBasicMaterial({ map: getWallCalendarTex() })
    );
    cal.position.set(-1.08, 1.56, 0.04); g.add(cal);

    // 6. RIGHT OF DOOR: Warm-Oak Wall Peg Rail + Hanging Cream Canvas Tote Bag!
    const pegRail = createRoundedBox(0.36, 0.085, 0.030, 0.010, 0.005, M.oakWarm);
    pegRail.position.set(1.06, 1.54, 0.04); g.add(pegRail);
    [-0.11, 0.0, 0.11].forEach(px => {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.062, 8), M.oakLight);
      peg.rotation.x = Math.PI / 2;
      peg.position.set(1.06 + px, 1.54, 0.072); g.add(peg);
    });
    const toteG = new THREE.Group();
    toteG.position.set(1.06, 1.18, 0.095);
    const toteBody = createRoundedBox(0.26, 0.30, 0.075, 0.03, 0.012, canvasCream);
    toteG.add(toteBody);
    const toteBadge = new THREE.Mesh(new THREE.CircleGeometry(0.052, 12), LS.makeToonMat(0xb68b67));
    toteBadge.position.set(0, 0.01, 0.040); toteG.add(toteBadge);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.010, 6, 16, Math.PI), strapBrown);
    strap.scale.set(0.75, 1.75, 1.0);
    strap.position.set(0, 0.17, -0.01); toteG.add(strap);
    g.add(toteG);

    return g;
  };

  // 9.2 STUDIO GHIBLI SCULPTED UPRIGHT WALNUT PIANO + BENCH + SHEET MUSIC + METRONOME! (Ref Photo 2)
  // --------------------------------------------------------------------------
  // SHARED LIVING ROOM & TV ROOM PROCEDURAL CANVAS TEXTURES + CONTACT SHADOWS
  // --------------------------------------------------------------------------
  function getRadialShadowTex() {
    if (texCache.radialShadow) return texCache.radialShadow;
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    g.addColorStop(0, 'rgba(14,10,8,0.62)');
    g.addColorStop(0.55, 'rgba(14,10,8,0.34)');
    g.addColorStop(1, 'rgba(14,10,8,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.radialShadow = tex;
    return tex;
  }

  function getRectShadowTex() {
    if (texCache.rectShadow) return texCache.rectShadow;
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      const pad = (1 - t) * 28 + 8;
      const a = 0.055 * (0.45 + 0.75 * t);
      ctx.fillStyle = `rgba(14,10,8,${a.toFixed(3)})`;
      const x = pad, y = pad, w = size - pad * 2, h = size - pad * 2, r = 24;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.rectShadow = tex;
    return tex;
  }

  function makeContactShadow(w, d, yPos, isRound) {
    const key = isRound ? 'radialShadowMat' : 'rectShadowMat';
    if (!texCache[key]) {
      texCache[key] = new THREE.MeshBasicMaterial({
        map: isRound ? getRadialShadowTex() : getRectShadowTex(),
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      });
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), texCache[key]);
    m.rotation.x = -Math.PI / 2;
    m.position.y = yPos !== undefined ? yPos : 0.004;
    m.userData = { isContactShadow: true };
    return m;
  }

  function tintMesh(mesh, hex) {
    if (!mesh || !mesh.geometry) return mesh;
    const pos = mesh.geometry.attributes.position;
    if (!pos) return mesh;
    const col = new THREE.Color(hex);
    const arr = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    mesh.geometry.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return mesh;
  }

  function getGlossyRosewoodTex() {
    if (texCache.glossyRosewood) return texCache.glossyRosewood;
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#331b11';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(72,38,22,0.34)' : 'rgba(22,11,7,0.36)';
      ctx.fillRect(0, i * 28, size, 16);
    }
    ctx.strokeStyle = 'rgba(18,8,5,0.45)';
    ctx.lineWidth = 2.2;
    for (let g = 0; g < 46; g++) {
      const y0 = g * 11.4;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(170, y0 + Math.sin(g * 1.1) * 7, 340, y0 - Math.cos(g * 0.8) * 6, size, y0 + Math.sin(g * 1.4) * 5);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache.glossyRosewood = tex;
    return tex;
  }

  function getPianoBenchLeatherTex() {
    if (texCache.pianoLeather) return texCache.pianoLeather;
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8b4d27';
    ctx.fillRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 130);
    grad.addColorStop(0, 'rgba(232,168,108,0.22)');
    grad.addColorStop(1, 'rgba(38,18,8,0.28)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,232,200,0.05)' : 'rgba(26,12,6,0.06)';
      ctx.fillRect((i * 73) % size, (i * 137) % size, 3, 2);
    }
    ctx.strokeStyle = 'rgba(42,20,10,0.42)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(10, 10, size - 20, size - 20);
    ctx.setLineDash([]);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.pianoLeather = tex;
    return tex;
  }

  function getBookSpineTex(hexStr) {
    const key = 'bookSpine_' + hexStr;
    if (texCache[key]) return texCache[key];
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hexStr;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,250,235,0.12)';
    ctx.fillRect(8, 0, size - 16, size);
    ctx.fillStyle = 'rgba(24,18,16,0.18)';
    ctx.fillRect(0, 0, 10, size);
    ctx.fillRect(size - 10, 0, 10, size);
    ctx.fillStyle = 'rgba(250,224,158,0.68)';
    ctx.fillRect(14, 22, size - 28, 6);
    ctx.fillRect(14, 34, size - 28, 3);
    ctx.fillRect(14, size - 26, size - 28, 5);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getSharedBookMat() {
    if (!texCache.sharedBookMat) {
      texCache.sharedBookMat = LS.makeStylizedPBRMat(0xffffff, {
        map: getBookSpineTex('#f4f1ea'),
        vertexColors: true,
        roughness: 0.66
      });
    }
    return texCache.sharedBookMat;
  }

  function getCeramicGlazeTex(baseHex, rimHex) {
    const key = 'ceramic_' + baseHex + '_' + rimHex;
    if (texCache[key]) return texCache[key];
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, rimHex);
    bg.addColorStop(0.22, baseHex);
    bg.addColorStop(1, baseHex);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,248,236,0.34)';
    ctx.fillRect(0, 34, size, 10);
    ctx.fillStyle = 'rgba(32,26,22,0.16)';
    ctx.fillRect(0, 48, size, 4);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,244,0.14)' : 'rgba(36,28,24,0.12)';
      ctx.fillRect((i * 61) % size, (i * 97) % size, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getSharedCeramicMat() {
    if (!texCache.sharedCeramicMat) {
      texCache.sharedCeramicMat = LS.makeStylizedPBRMat(0xffffff, {
        map: getCeramicGlazeTex('#ffffff', '#eeeae2'),
        vertexColors: true,
        roughness: 0.24,
        metalness: 0.04
      });
    }
    return texCache.sharedCeramicMat;
  }

  function getPottingSoilTex() {
    if (texCache.pottingSoil) return texCache.pottingSoil;
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b281c';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 900; i++) {
      const r = 1 + (i % 3);
      ctx.fillStyle = i % 7 === 0 ? 'rgba(218,205,186,0.42)' : (i % 2 === 0 ? 'rgba(88,60,40,0.45)' : 'rgba(26,16,10,0.45)');
      ctx.fillRect((i * 53) % size, (i * 89) % size, r, r);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.pottingSoil = tex;
    return tex;
  }

  function getLeafVeinTex(kind) {
    const key = 'leafVein_' + (kind || 'monstera');
    if (texCache[key]) return texCache[key];
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    if (kind === 'snake') {
      ctx.fillStyle = '#3e7f44';
      ctx.fillRect(0, 0, size, size);
      // Variegated tiger chevron bands & bright golden edge strips
      for (let y = 0; y < size; y += 22) {
        ctx.fillStyle = (y / 22) % 2 === 0 ? 'rgba(132,184,96,0.45)' : 'rgba(28,62,34,0.42)';
        ctx.beginPath();
        ctx.moveTo(0, y); ctx.lineTo(128, y + 10); ctx.lineTo(256, y);
        ctx.lineTo(256, y + 12); ctx.lineTo(128, y + 22); ctx.lineTo(0, y + 12);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#d4d862';
      ctx.fillRect(0, 0, 18, size);
      ctx.fillRect(size - 18, 0, 18, size);
    } else {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 140);
      grad.addColorStop(0, '#5aa854');
      grad.addColorStop(1, '#2f6c37');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(176,224,132,0.48)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(128, 10); ctx.lineTo(128, 246); ctx.stroke();
      ctx.lineWidth = 2.5;
      for (let i = 1; i <= 5; i++) {
        const yy = 28 + i * 36;
        ctx.beginPath(); ctx.moveTo(128, yy); ctx.quadraticCurveTo(72, yy - 12, 24, yy - 24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(128, yy); ctx.quadraticCurveTo(184, yy - 12, 232, yy - 24); ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  F.buildSculptedUprightPiano = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const roseTex = getGlossyRosewoodTex();
    const roseGloss = LS.makeStylizedPBRMat(0xffffff, {
      map: roseTex,
      normalMap: LS.ghibli ? LS.ghibli.getMicroDetailMaps('wood', 2, 2).normalMap : null,
      roughness: 0.22,
      metalness: 0.06
    });
    roseGloss.envMapIntensity = 0.85;
    const roseTrim = LS.makeStylizedPBRMat(0x28140b, {
      map: roseTex,
      roughness: 0.20,
      metalness: 0.08
    });
    roseTrim.envMapIntensity = 0.90;
    const ivoryMat = LS.makeStylizedPBRMat(0xfffaf0, { roughness: 0.18, metalness: 0.04 });
    const ebonyMat = LS.makeStylizedPBRMat(0x161414, { roughness: 0.16, metalness: 0.08 });
    const leatherMat = LS.makeStylizedPBRMat(0xffffff, {
      map: getPianoBenchLeatherTex(),
      roughness: 0.46,
      metalness: 0.03
    });

    // 1. Contact Shadows beneath Standalone Upright Piano & Matching Bench
    const pianoShadow = makeContactShadow(1.96, 1.04, 0.004, false);
    pianoShadow.position.set(0, 0.004, 0.08); g.add(pianoShadow);
    const benchShadow = makeContactShadow(1.16, 0.62, 0.004, false);
    benchShadow.position.set(0, 0.004, 0.96); g.add(benchShadow);

    const pw = 1.66, ph = 1.36, pd = 0.60;
    // Main Upright Cabinet Body + Lower Toe Plinth
    const mainBody = createRoundedBox(pw, ph, pd, 0.025, 0.012, roseGloss);
    mainBody.position.set(0, ph * 0.5 + 0.02, -0.04); g.add(mainBody);
    const topLid = createRoundedBox(pw + 0.08, 0.068, pd + 0.08, 0.020, 0.012, roseTrim);
    topLid.position.set(0, ph + 0.045, -0.02); g.add(topLid);

    // Recessed Upper & Lower Front Panels + Brass Nameplate + Vertical Pilasters
    const upperPanel = createRoundedBox(pw - 0.18, 0.36, 0.026, 0.012, 0.006, roseTrim);
    upperPanel.position.set(0, 1.14, pd * 0.5 - 0.032); g.add(upperPanel);
    const lowerPanel = createRoundedBox(pw - 0.24, 0.52, 0.024, 0.012, 0.006, roseTrim);
    lowerPanel.position.set(0, 0.44, pd * 0.5 - 0.032); g.add(lowerPanel);
    const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.012), M.brass);
    nameplate.position.set(0, 0.91, 0.27); g.add(nameplate);
    [-pw * 0.44, pw * 0.44].forEach(px => {
      const pil = createRoundedBox(0.085, ph - 0.08, 0.055, 0.014, 0.006, roseTrim);
      pil.position.set(px, ph * 0.5 + 0.02, pd * 0.5 - 0.025); g.add(pil);
    });

    // Beveled Keybed, Cheek Blocks, Tapered Truss Legs, Foot Blocks & Brass Casters
    const keybed = createRoundedBox(pw + 0.04, 0.105, 0.38, 0.022, 0.010, roseTrim);
    keybed.position.set(0, 0.76, 0.34); g.add(keybed);
    [-pw * 0.485, pw * 0.485].forEach(cx => {
      const cheek = createRoundedBox(0.072, 0.16, 0.36, 0.028, 0.010, roseTrim);
      cheek.position.set(cx, 0.85, 0.32); g.add(cheek);
      const leg = createTaperedLeg(0.66, 0.048, 0.032, roseGloss);
      leg.position.set(cx * 0.96, 0.37, 0.44); g.add(leg);
      const foot = createRoundedBox(0.095, 0.06, 0.24, 0.015, 0.006, roseTrim);
      foot.position.set(cx * 0.96, 0.035, 0.36); g.add(foot);
      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 10), M.brass);
      caster.rotation.z = Math.PI / 2;
      caster.position.set(cx * 0.96, 0.024, 0.46); g.add(caster);
    });

    // Individual Beveled Ivory White Keys (28 keys) + Grouped 2-3 Ebony Black Sharp Keys (20 keys)!
    const feltStrip = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.12, 0.014, 0.018), LS.makeToonMat(0x9b2c2c));
    feltStrip.position.set(0, 0.856, 0.258); g.add(feltStrip);
    const totalWhite = 28;
    const keySpanW = (pw - 0.16) / totalWhite;
    const keyX0 = -(pw - 0.16) * 0.5 + keySpanW * 0.5;
    for (let wi = 0; wi < totalWhite; wi++) {
      const kx = keyX0 + wi * keySpanW;
      const wk = createRoundedBox(keySpanW - 0.004, 0.040, 0.23, 0.004, 0.002, ivoryMat);
      wk.position.set(kx, 0.832, 0.37);
      g.add(wk);
    }
    const octaveOffsets = [0, 1, 3, 4, 5]; // C#, D#, F#, G#, A#
    for (let oct = 0; oct < 4; oct++) {
      octaveOffsets.forEach(step => {
        const kx = keyX0 + (oct * 7 + step + 0.52) * keySpanW;
        if (kx > -0.73 && kx < 0.73) {
          const bk = createRoundedBox(keySpanW * 0.56, 0.036, 0.14, 0.004, 0.002, ebonyMat);
          bk.position.set(kx, 0.864, 0.325); g.add(bk);
        }
      });
    }

    // Wooden Music Desk + Open Sheet Music Book
    const deskLedge = createRoundedBox(0.86, 0.026, 0.075, 0.006, 0.003, roseTrim);
    deskLedge.position.set(0, 0.975, 0.305); g.add(deskLedge);
    const sheetG = new THREE.Group();
    sheetG.position.set(0, 1.145, 0.305);
    sheetG.rotation.x = -0.18;
    const sheetCover = createRoundedBox(0.50, 0.34, 0.018, 0.008, 0.003, LS.makeToonMat(0xd9c7a8));
    sheetG.add(sheetCover);
    const sheetPages = new THREE.Mesh(
      new THREE.PlaneGeometry(0.47, 0.31),
      new THREE.MeshBasicMaterial({ map: getSheetMusicTex() })
    );
    sheetPages.position.z = 0.011; sheetG.add(sheetPages);
    g.add(sheetG);

    // 3 Brass Foot Pedals in Lower Center Recess
    const pedalPlinth = createRoundedBox(0.42, 0.11, 0.07, 0.01, 0.004, roseTrim);
    pedalPlinth.position.set(0, 0.06, 0.25); g.add(pedalPlinth);
    [-0.11, 0, 0.11].forEach(px => {
      const ped = createRoundedBox(0.036, 0.022, 0.13, 0.008, 0.004, M.brass);
      ped.position.set(px, 0.068, 0.30); ped.rotation.x = 0.12; g.add(ped);
    });

    // COZY PROPS ON TOP OF THE PIANO LID
    const lidY = ph + 0.080;
    const picFrame = createRoundedBox(0.18, 0.22, 0.022, 0.008, 0.004, M.oakLight);
    picFrame.position.set(-0.58, lidY + 0.105, -0.04); picFrame.rotation.y = 0.16; picFrame.rotation.x = -0.10; g.add(picFrame);
    const picArt = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.18), LS.makeToonMat(0xdce8cf));
    picArt.position.set(-0.578, lidY + 0.105, -0.027); picArt.rotation.y = 0.16; picArt.rotation.x = -0.10; g.add(picArt);
    const sharedBookMat = getSharedBookMat();
    const sharedCeramicMat = getSharedCeramicMat();
    [[-0.38, 0.22, '#829f78'], [-0.33, 0.20, '#c98a5b'], [-0.28, 0.23, '#6f859b']].forEach(bk => {
      const b = tintMesh(createRoundedBox(0.042, bk[1], 0.17, 0.005, 0.003, sharedBookMat), bk[2]);
      b.position.set(bk[0], lidY + bk[1] * 0.5, -0.04); g.add(b);
    });
    const flatBk = tintMesh(createRoundedBox(0.22, 0.038, 0.16, 0.006, 0.003, sharedBookMat), '#b5895e');
    flatBk.position.set(-0.08, lidY + 0.019, 0.0); flatBk.rotation.y = 0.12; g.add(flatBk);

    const vasePts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.038, 0), new THREE.Vector2(0.056, 0.055),
      new THREE.Vector2(0.042, 0.11), new THREE.Vector2(0.024, 0.155), new THREE.Vector2(0.030, 0.17)
    ];
    const vase = tintMesh(new THREE.Mesh(new THREE.LatheGeometry(vasePts, 14), sharedCeramicMat), '#e9decb');
    vase.position.set(0.26, lidY, -0.04); vase.castShadow = true; vase.receiveShadow = true; g.add(vase);
    const stemMat = texCache.stemGreenMat || (texCache.stemGreenMat = LS.makeStylizedPBRMat(0x3a703d, { roughness: 0.55 }));
    [-0.18, 0.04, 0.22].forEach(ang => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.16, 5), stemMat);
      stem.position.set(0.26 + Math.sin(ang) * 0.03, lidY + 0.20, -0.04);
      stem.rotation.z = -ang; g.add(stem);
      const bud = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), sharedCeramicMat), '#e8d5b2');
      bud.position.set(0.26 + Math.sin(ang) * 0.055, lidY + 0.27, -0.04);
      bud.castShadow = true; bud.receiveShadow = true; g.add(bud);
    });
    const met = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.068, 0.22, 4), roseTrim);
    met.rotation.y = Math.PI / 4;
    met.position.set(0.56, lidY + 0.11, -0.04); g.add(met);
    const metFace = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.15, 0.010), M.brass);
    metFace.position.set(0.56, lidY + 0.10, 0.008); metFace.rotation.x = -0.18; g.add(metFace);

    // MATCHING GLOSSY ROSEWOOD PIANO BENCH w/ Stitched Cognac-Leather Cushion
    const benchG = new THREE.Group();
    benchG.position.set(0, 0, 0.96);
    [[-0.41, -0.15], [0.41, -0.15], [-0.41, 0.15], [0.41, 0.15]].forEach(lp => {
      const leg = createTaperedLeg(0.42, 0.028, 0.019, roseTrim);
      leg.position.set(lp[0], 0.21, lp[1]); benchG.add(leg);
    });
    const apron = createRoundedBox(0.90, 0.085, 0.36, 0.014, 0.006, roseGloss);
    apron.position.y = 0.40; benchG.add(apron);
    const cushion = createSculptedPillow(0.92, 0.10, 0.39, leatherMat, 1.7);
    cushion.position.y = 0.475; benchG.add(cushion);
    g.add(benchG);

    return g;
  };

  // --------------------------------------------------------------------------
  // LIVING ROOM L-SECTIONAL PROCEDURAL TEXTURES & SCULPTED CUSHION HELPERS
  // --------------------------------------------------------------------------
  function getGreyLinenFabricTextures() {
    if (texCache.greyLinenPack) return texCache.greyLinenPack;
    const size = 512;

    // 1. Color Map: Painterly warm-grey tonal wash + woven cross-hatch linen grain
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#74716c';
    ctx.fillRect(0, 0, size, size);

    // Subtle organic watercolor tonal variation across the upholstery
    const washes = [
      [110, 120, 180, 'rgba(136,131,123,0.22)'],
      [390, 160, 200, 'rgba(96,95,94,0.20)'],
      [250, 380, 220, 'rgba(142,136,127,0.18)'],
      [80,  420, 160, 'rgba(90,92,98,0.16)'],
      [420, 410, 175, 'rgba(128,124,118,0.20)']
    ];
    washes.forEach(w => {
      const grad = ctx.createRadialGradient(w[0], w[1], 10, w[0], w[1], w[2]);
      grad.addColorStop(0, w[3]);
      grad.addColorStop(1, 'rgba(116,113,108,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    });

    // Crisp woven warp & weft cross-hatch thread grain + bump/roughness heightfield
    const bCanvas = document.createElement('canvas');
    bCanvas.width = size; bCanvas.height = size;
    const bCtx = bCanvas.getContext('2d');
    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, size, size);

    const rCanvas = document.createElement('canvas');
    rCanvas.width = size; rCanvas.height = size;
    const rCtx = rCanvas.getContext('2d');
    rCtx.fillStyle = 'rgb(228,228,228)';
    rCtx.fillRect(0, 0, size, size);

    const step = 4;
    for (let y = 0; y < size; y += step) {
      const rowJitter = Math.sin(y * 0.37) * 0.5 + Math.cos(y * 0.13) * 0.5;
      // Horizontal weft thread highlight/shadow
      ctx.fillStyle = (y / step) % 2 === 0
        ? `rgba(246, 240, 232, ${(0.08 + 0.03 * rowJitter).toFixed(3)})`
        : `rgba(42, 40, 38, ${(0.09 - 0.02 * rowJitter).toFixed(3)})`;
      ctx.fillRect(0, y, size, 2);

      bCtx.fillStyle = (y / step) % 2 === 0 ? 'rgba(218,218,218,0.45)' : 'rgba(84,84,84,0.45)';
      bCtx.fillRect(0, y, size, 2);
      rCtx.fillStyle = (y / step) % 2 === 0 ? 'rgba(208,208,208,0.55)' : 'rgba(244,244,244,0.55)';
      rCtx.fillRect(0, y, size, 2);
    }

    for (let x = 0; x < size; x += step) {
      const colJitter = Math.cos(x * 0.41) * 0.5 + Math.sin(x * 0.17) * 0.5;
      ctx.fillStyle = (x / step) % 2 === 0
        ? `rgba(250, 244, 236, ${(0.075 + 0.025 * colJitter).toFixed(3)})`
        : `rgba(38, 37, 36, ${(0.085 - 0.02 * colJitter).toFixed(3)})`;
      ctx.fillRect(x, 0, 2, size);

      bCtx.fillStyle = (x / step) % 2 === 0 ? 'rgba(226,226,226,0.42)' : 'rgba(78,78,78,0.42)';
      bCtx.fillRect(x, 0, 2, size);
    }

    // Subtle interlaced basket-weave knots for organic hand-loomed texture
    for (let y = 0; y < size; y += step * 2) {
      for (let x = 0; x < size; x += step * 2) {
        const checker = ((x + y) / (step * 2)) % 2 === 0;
        const slub = Math.sin(x * 0.19 + y * 0.23);
        ctx.fillStyle = checker
          ? `rgba(255,250,242,${(0.06 + 0.03 * slub).toFixed(3)})`
          : `rgba(48,45,42,${(0.06 - 0.02 * slub).toFixed(3)})`;
        ctx.fillRect(x, y, step, step);
        bCtx.fillStyle = checker ? 'rgba(242,242,242,0.34)' : 'rgba(74,74,74,0.34)';
        bCtx.fillRect(x, y, step, step);
      }
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.encoding = THREE.sRGBEncoding;
    map.anisotropy = LS.maxAnisotropy || 8;

    const bumpMap = new THREE.CanvasTexture(bCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.encoding = THREE.LinearEncoding;
    bumpMap.anisotropy = LS.maxAnisotropy || 4;

    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.encoding = THREE.LinearEncoding;
    roughnessMap.anisotropy = LS.maxAnisotropy || 4;

    texCache.greyLinenPack = { map, bumpMap, roughnessMap };
    return texCache.greyLinenPack;
  }

  function getAccentPillowTex(baseHex, accentHex, stripeMode) {
    const key = 'accentPil_' + baseHex + '_' + accentHex + '_' + (stripeMode ? '1' : '0');
    if (texCache[key]) return texCache[key];
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Painterly radial highlight for soft Studio Ghibli fabric bloom
    const grad = ctx.createRadialGradient(size * 0.5, size * 0.46, 12, size * 0.5, size * 0.5, size * 0.55);
    grad.addColorStop(0, 'rgba(255,250,238,0.22)');
    grad.addColorStop(1, 'rgba(34,26,22,0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine hand-woven slub cross-hatch
    for (let i = 0; i < size; i += 4) {
      ctx.fillStyle = (i / 4) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(30,24,20,0.06)';
      ctx.fillRect(0, i, size, 2);
      ctx.fillRect(i, 0, 2, size);
    }

    if (stripeMode) {
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(0, size * 0.42, size, 12);
      ctx.fillRect(0, size * 0.54, size, 8);
      ctx.globalAlpha = 1.0;
    }

    // Subtle stitched border seam
    ctx.strokeStyle = 'rgba(42,32,26,0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(10, 10, size - 20, size - 20);
    ctx.setLineDash([]);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache[key] = tex;
    return tex;
  }

  function getWaffleThrowTex() {
    if (texCache.waffleThrow) return texCache.waffleThrow;
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#efe3cf';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 12) {
      for (let x = 0; x < size; x += 12) {
        ctx.fillStyle = 'rgba(182,162,136,0.34)';
        ctx.fillRect(x + 2, y + 2, 7, 7);
        ctx.fillStyle = 'rgba(255,252,245,0.42)';
        ctx.fillRect(x, y, 2, 12);
        ctx.fillRect(x, y, 12, 2);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 4;
    texCache.waffleThrow = tex;
    return tex;
  }

  function getCouchContactShadowTex() {
    if (texCache.couchContactShadow) return texCache.couchContactShadow;
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    // Multi-pass soft rounded AO (works cleanly across Chrome, Firefox, & Safari without ctx.filter)
    function drawSoftBar(cx, cy, halfW, halfH, steps, maxAlpha) {
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const pad = (1 - t) * 26;
        const a = (maxAlpha / steps) * (0.65 + 0.7 * t);
        ctx.fillStyle = `rgba(18, 13, 10, ${a.toFixed(3)})`;
        const x = cx - halfW - pad, y = cy - halfH - pad;
        const w = (halfW + pad) * 2, h = (halfH + pad) * 2;
        const r = Math.min(28, w * 0.4, h * 0.4);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
      }
    }

    // L-footprint mapped into [0..512] -> world x: [-11.55..-5.45] (6.10m), z: [-5.95..-1.40] (4.55m)
    drawSoftBar(255, 84, 224, 52, 8, 0.56);   // North main frame AO
    drawSoftBar(68, 298, 40, 174, 8, 0.56);   // West chaise AO

    // Deeper contact pools directly around the 9 tapered wooden leg footprints
    const legUVs = [
      [0.06, 0.06], [0.35, 0.06], [0.66, 0.06], [0.94, 0.06],
      [0.94, 0.25], [0.50, 0.25],
      [0.06, 0.60], [0.06, 0.93], [0.19, 0.93]
    ];
    legUVs.forEach(lp => {
      const px = lp[0] * size, py = lp[1] * size;
      const g = ctx.createRadialGradient(px, py, 2, px, py, 28);
      g.addColorStop(0, 'rgba(10,7,5,0.68)');
      g.addColorStop(1, 'rgba(10,7,5,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, 28, 0, Math.PI * 2); ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.couchContactShadow = tex;
    return tex;
  }

  function applyBoxUVs(geo, tileMeters) {
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    if (!pos || !norm) return geo;
    const tile = tileMeters || 0.55;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const ax = Math.abs(norm.getX(i)), ay = Math.abs(norm.getY(i)), az = Math.abs(norm.getZ(i));
      let u = 0, v = 0;
      if (ay >= ax && ay >= az) {
        u = x / tile; v = z / tile;
      } else if (ax >= ay && ax >= az) {
        u = z / tile; v = y / tile;
      } else {
        u = x / tile; v = y / tile;
      }
      uvs[i * 2] = u + 0.5;
      uvs[i * 2 + 1] = v + 0.5;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geo;
  }

  function createFabricRoundedBox(w, h, d, radius, bevel, mat, tileMeters, loftTop) {
    const b = Math.min(bevel || 0.022, w * 0.2, h * 0.25, d * 0.2);
    const shape = makeRoundedShape(Math.max(0.01, w - b * 2), Math.max(0.01, h - b * 2), radius || 0.05);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.005, d - b * 2),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 4,
      curveSegments: 8
    });
    geo.center();
    if (loftTop && loftTop > 0) {
      const pos = geo.attributes.position;
      const hw = Math.max(0.01, w * 0.5), hd = Math.max(0.01, d * 0.5), hh = Math.max(0.01, h * 0.5);
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
        if (py > 0) {
          const nx = Math.min(1, Math.abs(px) / hw), nz = Math.min(1, Math.abs(pz) / hd);
          const puff = Math.cos(nx * Math.PI * 0.48) * Math.cos(nz * Math.PI * 0.48);
          const weight = Math.max(0, py / hh);
          pos.setY(i, py + Math.max(0, puff) * loftTop * weight);
        }
      }
      geo.computeVertexNormals();
    }
    applyBoxUVs(geo, tileMeters || 0.55);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function createAngledPlushBackCushion(w, h, d, mat, seed, tileMeters) {
    const geo = new THREE.BoxGeometry(w, h, d, 12, 10, 6);
    const pos = geo.attributes.position;
    const hw = w * 0.5, hh = h * 0.5;
    const s = seed || 1.0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nx = x / hw, ny = y / hh;
      const edgeSoft = Math.cos(nx * Math.PI * 0.44) * Math.cos(ny * Math.PI * 0.44);
      const lumbar = 1.0 + 0.16 * Math.max(0, -ny + 0.25);
      const tuft = Math.cos(nx * Math.PI) * 0.008;
      const organic = Math.sin(nx * 2.7 + s) * Math.cos(ny * 2.2 + s) * 0.009;
      const zOut = z * (0.42 + 0.72 * Math.max(0, edgeSoft) * lumbar) - tuft + organic;
      const cornerRound = 1.0 - 0.08 * Math.pow(Math.abs(nx * ny), 2);
      pos.setXYZ(i, x * cornerRound, y * cornerRound, zOut);
    }
    geo.computeVertexNormals();
    applyBoxUVs(geo, tileMeters || 0.55);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function createUprightThrowPillow(w, h, d, mat, seed) {
    const geo = new THREE.BoxGeometry(w, h, d, 10, 10, 6);
    const pos = geo.attributes.position;
    const hw = w * 0.5, hh = h * 0.5;
    const s = seed || 1.0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nx = x / hw, ny = y / hh;
      const puff = Math.cos(nx * Math.PI * 0.46) * Math.cos(ny * Math.PI * 0.46);
      const pinch = 0.22 + 0.88 * Math.max(0, puff);
      const crease = Math.sin(nx * 3.1 + s) * Math.cos(ny * 2.7 + s) * 0.009;
      const cornerFlare = 1.0 + 0.07 * Math.abs(nx * ny);
      pos.setXYZ(i, x * cornerFlare, y * cornerFlare, z * pinch + crease);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // 9.3 SCULPTED GREY L-SHAPED SECTIONAL SOFA w/ Woven Linen Texture, Plush Pillows,
  //     Exposed Tapered Oak Base & Contact Shadow (Studio Ghibli 3D Upgrade!)
  //     Preserves exact NW Living Room footprint & 0.49m cushion top for Mom & 3D Dad!
  F.buildSculptedGreySectional = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const fab = getGreyLinenFabricTextures();

    const greyBase = LS.makeToonMat(0xd6d3ce, {
      map: fab.map,
      bumpMap: fab.bumpMap,
      bumpScale: 0.018,
      roughnessMap: fab.roughnessMap,
      roughness: 0.92,
      metalness: 0.02,
      rimLight: true,
      rimStrength: 0.10
    });
    const greyCush = LS.makeToonMat(0xf0ede8, {
      map: fab.map,
      bumpMap: fab.bumpMap,
      bumpScale: 0.022,
      roughnessMap: fab.roughnessMap,
      roughness: 0.90,
      metalness: 0.02,
      rimLight: true,
      rimStrength: 0.14
    });

    const pilMustard = LS.makeToonMat(0xffffff, {
      map: getAccentPillowTex('#dca03c', '#f5dfa2', true),
      bumpMap: fab.bumpMap,
      bumpScale: 0.012,
      roughness: 0.88
    });
    const pilTeal = LS.makeToonMat(0xffffff, {
      map: getAccentPillowTex('#4b878c', '#98c9c8', false),
      bumpMap: fab.bumpMap,
      bumpScale: 0.012,
      roughness: 0.88
    });
    const pilOrange = LS.makeToonMat(0xffffff, {
      map: getAccentPillowTex('#d67449', '#f3b794', true),
      bumpMap: fab.bumpMap,
      bumpScale: 0.012,
      roughness: 0.88
    });
    const pilBlue = LS.makeToonMat(0xffffff, {
      map: getAccentPillowTex('#6f849c', '#cad6e2', false),
      bumpMap: fab.bumpMap,
      bumpScale: 0.012,
      roughness: 0.88
    });
    const pilCream = LS.makeToonMat(0xffffff, {
      map: getAccentPillowTex('#ebe0cd', '#bfa989', true),
      bumpMap: fab.bumpMap,
      bumpScale: 0.012,
      roughness: 0.90
    });
    const throwCream = LS.makeToonMat(0xffffff, {
      map: getWaffleThrowTex(),
      bumpMap: getWaffleThrowTex(),
      bumpScale: 0.016,
      roughness: 0.92
    });

    // 1. Grounding Dark Contact-Shadow Plane directly under the L-shaped couch footprint
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.10, 4.55),
      new THREE.MeshBasicMaterial({
        map: getCouchContactShadowTex(),
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(-8.50, 0.004, -3.675);
    g.add(shadowPlane);

    // 2. Nine Tapered Mid-Century Warm-Oak Legs (with gentle outward splay)
    [
      [-11.20, -5.68, -0.06, -0.06], [-9.40, -5.68, 0, -0.06],
      [-7.55,  -5.68, 0, -0.06],     [-5.82, -5.68, 0.06, -0.06],
      [-5.82,  -4.80, 0.06, 0.06],   [-8.50, -4.80, 0, 0.06],
      [-11.20, -3.20, -0.06, 0],     [-11.20, -1.72, -0.06, 0.06],
      [-10.36, -1.72, 0.06, 0.06]
    ].forEach(lp => {
      const leg = createTaperedLeg(0.13, 0.034, 0.020, M.oakWarm);
      leg.position.set(lp[0], 0.062, lp[1]);
      leg.rotation.z = -lp[2];
      leg.rotation.x = lp[3];
      g.add(leg);
    });

    // 3. Exposed Warm-Oak Perimeter Apron Rails (separates tapered legs from woven upholstery)
    const nApron = createFabricRoundedBox(5.66, 0.046, 1.04, 0.03, 0.010, M.oakWarm, 0.70, 0);
    nApron.position.set(-8.50, 0.144, -5.25); g.add(nApron);
    const wApron = createFabricRoundedBox(1.06, 0.044, 3.16, 0.03, 0.010, M.oakWarm, 0.70, 0);
    wApron.position.set(-10.82, 0.142, -3.14); g.add(wApron);

    // 4. North Main Base & Backrest Frame (x -11.35..-5.65, z -5.25, facing +Z)
    const nBase = createFabricRoundedBox(5.66, 0.19, 1.08, 0.055, 0.024, greyBase, 0.55, 0);
    nBase.position.set(-8.50, 0.24, -5.25); g.add(nBase);
    const nBack = createFabricRoundedBox(5.72, 0.72, 0.24, 0.065, 0.028, greyBase, 0.55, 0);
    nBack.position.set(-8.50, 0.54, -5.72); g.add(nBack);

    // 4 Plush Lofted Seat Cushions (~0.468m top) + 4 Angled Plush Back Cushions (front face ~-5.25) along North Main Section
    [-10.45, -9.15, -7.85, -6.55].forEach((cx, idx) => {
      const seat = createFabricRoundedBox(1.24, 0.155, 0.92, 0.065, 0.030, greyCush, 0.52, 0.016);
      seat.position.set(cx, 0.388, -5.18); g.add(seat);
      const bk = createAngledPlushBackCushion(1.22, 0.56, 0.33, greyCush, idx + 0.5, 0.52);
      bk.position.set(cx, 0.67, -5.42); bk.rotation.x = -0.14; g.add(bk);
    });

    // East Armrest Frame + Plush Pillow-Top Bolster Cap
    const rArm = createFabricRoundedBox(0.24, 0.45, 1.10, 0.055, 0.024, greyBase, 0.55, 0);
    rArm.position.set(-5.76, 0.37, -5.25); g.add(rArm);
    const rArmCap = createFabricRoundedBox(0.28, 0.10, 1.12, 0.045, 0.024, greyCush, 0.50, 0.014);
    rArmCap.position.set(-5.76, 0.590, -5.25); g.add(rArmCap);

    // 5. West L-Chaise Return Section (x -10.82, z -4.72..-1.56, facing +X, zero corner z-fighting)
    const wBase = createFabricRoundedBox(1.10, 0.19, 3.16, 0.055, 0.024, greyBase, 0.55, 0);
    wBase.position.set(-10.82, 0.239, -3.14); g.add(wBase);
    const wBack = createFabricRoundedBox(0.24, 0.716, 3.18, 0.065, 0.028, greyBase, 0.55, 0);
    wBack.position.set(-11.28, 0.538, -3.14); g.add(wBack);

    // 2 Plush Lofted Chaise Seat Cushions + 2 Angled Chaise Back Cushions (snug into NW corner)
    [-4.02, -2.68].forEach((cz, idx) => {
      const seat = createFabricRoundedBox(0.92, 0.155, 1.28, 0.065, 0.030, greyCush, 0.52, 0.016);
      seat.position.set(-10.74, 0.388, cz); g.add(seat);
      const bk = createAngledPlushBackCushion(1.26, 0.56, 0.28, greyCush, idx + 3.2, 0.52);
      bk.position.set(-11.00, 0.67, cz);
      bk.rotation.order = 'YXZ';
      bk.rotation.y = Math.PI / 2;
      bk.rotation.x = -0.14;
      g.add(bk);
    });

    // South Chaise Armrest Frame + Plush Pillow-Top Bolster Cap
    const fArm = createFabricRoundedBox(1.10, 0.45, 0.24, 0.055, 0.024, greyBase, 0.55, 0);
    fArm.position.set(-10.82, 0.37, -1.62); g.add(fArm);
    const fArmCap = createFabricRoundedBox(1.12, 0.10, 0.28, 0.045, 0.024, greyCush, 0.50, 0.014);
    fArmCap.position.set(-10.82, 0.590, -1.62); g.add(fArmCap);

    // 6. Five Sculpted Accent Throw Pillows nestled smoothly onto cushions & backrests
    [
      [-10.64, 0.625, -5.18, pilMustard, 0.52,  1.1, 0.40, 0.37, 0.16, -0.14],
      [-6.06,  0.625, -5.20, pilTeal,   -0.46,  2.3, 0.40, 0.37, 0.16, -0.14],
      [-6.38,  0.595, -5.26, pilCream,  -0.18,  4.1, 0.32, 0.29, 0.14, -0.16],
      [-10.70, 0.620, -1.86, pilOrange,  0.26,  3.4, 0.39, 0.36, 0.16,  0.18],
      [-10.82, 0.610, -3.76, pilBlue,    1.45,  5.2, 0.36, 0.33, 0.15, -0.14]
    ].forEach(p => {
      const pil = createUprightThrowPillow(p[6], p[7], p[8], p[3], p[5]);
      pil.position.set(p[0], p[1], p[2]);
      pil.rotation.order = 'YXZ';
      pil.rotation.y = p[4];
      pil.rotation.x = p[9];
      g.add(pil);
    });

    // 7. Draped Cream Waffle-Knit Throw Blanket flowing smoothly over the West Chaise front edge
    //    (rotation.y = PI/2 -> local Z maps to +X across the 0.92m wide cushion so footDrop drapes cleanly over x=-10.28!)
    const throwDrape = createDrapedBlanket(0.84, 0.92, 0.026, 0.03, 0.22, throwCream, { segX: 14, segZ: 16, waveAmp: 0.008, seed: 2.2 });
    throwDrape.position.set(-10.74, 0.468, -2.68);
    throwDrape.rotation.y = Math.PI / 2;
    g.add(throwDrape);

    return g;
  };

  // 9.4 MODERN ROUND WARM-OAK COFFEE TABLE w/ Beveled Bullnose Top, Lower Shelf & Contact Shadow
  F.buildRoundOakCoffeeTable = function (opts) {
    const cfg = opts || {};
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const rad = cfg.radius || 0.66;
    const h = cfg.height || 0.44;
    const shadowY = cfg.shadowY !== undefined ? cfg.shadowY : (cfg.mugs ? 0.020 : 0.004);

    // 1. Soft Radial Contact Shadow directly on rug/floor
    g.add(makeContactShadow(rad * 2.35, rad * 2.35, shadowY, true));

    // 2. Sculpted Bullnose-Beveled Round Oak Tabletop (Lathe profile for silky curved rim!)
    const topPts = [
      new THREE.Vector2(0.0, -0.026),
      new THREE.Vector2(rad * 0.94, -0.026),
      new THREE.Vector2(rad * 0.99, -0.014),
      new THREE.Vector2(rad, 0.0),
      new THREE.Vector2(rad * 0.985, 0.018),
      new THREE.Vector2(rad * 0.94, 0.026),
      new THREE.Vector2(0.0, 0.026)
    ];
    const top = new THREE.Mesh(new THREE.LatheGeometry(topPts, 32), M.oakWarm);
    top.position.y = h; top.castShadow = true; top.receiveShadow = true; g.add(top);

    // 3. Chamfered Under-Table Apron Ring + Lower Floating Magazine Shelf
    const apronRing = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.72, rad * 0.68, 0.036, 24), M.oakLight);
    apronRing.position.y = h - 0.036; apronRing.castShadow = true; g.add(apronRing);
    const lowShelf = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.56, rad * 0.54, 0.026, 24), M.oakLight);
    lowShelf.position.y = h * 0.34; lowShelf.receiveShadow = true; g.add(lowShelf);
    const lowRim = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.555, 0.012, 8, 28), M.oakWarm);
    lowRim.rotation.x = Math.PI / 2; lowRim.position.y = h * 0.34; g.add(lowRim);

    // 4. Four Splayed Tapered Oak Legs + Brushed Brass Floor Ferrules
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const pTop = new THREE.Vector3(Math.cos(a) * rad * 0.56, h - 0.03, Math.sin(a) * rad * 0.56);
      const pBot = new THREE.Vector3(Math.cos(a) * rad * 0.76, 0.012, Math.sin(a) * rad * 0.76);
      const dir = new THREE.Vector3().subVectors(pBot, pTop);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.017, dir.length(), 10), M.oakWarm);
      leg.position.copy(pTop).addScaledVector(dir, 0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      leg.castShadow = true; g.add(leg);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.032, 10), M.brass);
      ferrule.position.copy(pBot).add(new THREE.Vector3(0, 0.014, 0));
      ferrule.quaternion.copy(leg.quaternion);
      g.add(ferrule);
    }

    // 5. Potted Succulent, Ceramic Coasters & Open Illustrated Storybook on Top
    const plant = buildTerracottaHerbPot(0.95, 0x4f994d, 0);
    plant.position.set(rad * 0.28, h + 0.026, -rad * 0.24); g.add(plant);
    const bookCover = tintMesh(createRoundedBox(0.38, 0.016, 0.27, 0.008, 0.004, getSharedBookMat()), '#d6c2a2');
    bookCover.position.set(-rad * 0.22, h + 0.034, rad * 0.14); bookCover.rotation.y = 0.24; g.add(bookCover);
    const bookPages = new THREE.Mesh(
      new THREE.PlaneGeometry(0.35, 0.24),
      new THREE.MeshBasicMaterial({ map: getOpenBookSpreadTex() })
    );
    bookPages.rotation.x = -Math.PI / 2;
    bookPages.rotation.z = -0.24;
    bookPages.position.set(-rad * 0.22, h + 0.044, rad * 0.14);
    g.add(bookPages);

    if (cfg.mugs) {
      const mugMat = getSharedCeramicMat();
      const cofMat = LS.makeToonMat(0x3f2416, { roughness: 0.18 });
      [[-0.36, -0.22], [0.34, 0.18]].forEach(mp => {
        const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.008, 12), M.oakWarm);
        coaster.position.set(mp[0], h + 0.030, mp[1]); g.add(coaster);
        const mug = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.10, 12), mugMat), '#f8efe2');
        mug.position.set(mp[0], h + 0.082, mp[1]); mug.castShadow = true; mug.receiveShadow = true; g.add(mug);
        const cof = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 10), cofMat);
        cof.position.set(mp[0], h + 0.128, mp[1]); g.add(cof);
      });
    }
    return g;
  };

  // 9.5 CURVED ARCH FLOOR LAMP w/ Warm Glowing Linen Drum Shade (Sheets 3 & 5!)
  F.buildArchFloorLamp = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.042, 16), M.darkMetal);
    base.position.y = 0.021; base.castShadow = true; g.add(base);
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(0, 1.32, 0),
      new THREE.Vector3(0.14, 1.88, 0),
      new THREE.Vector3(0.46, 2.00, 0),
      new THREE.Vector3(0.62, 1.82, 0)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 22, 0.015, 8, false), M.darkMetal);
    stem.castShadow = true; g.add(stem);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.22, 0.28, 16),
      LS.makeEmissiveMat(0xf8eedb, 0xffd584, 0.72)
    );
    shade.position.set(0.62, 1.70, 0); shade.castShadow = true; g.add(shade);
    if (LS.createGlowSprite) {
      const halo = LS.createGlowSprite(0xffd68c, 1.35);
      halo.position.set(0.62, 1.66, 0); g.add(halo);
    }
    return g;
  };

  // 9.6 WOODEN VINYL TURNTABLE STAND w/ Record Player & Album Sleeves (Sheets 3, 4 & 5!)
  F.buildVinylTurntableStand = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const topY = 0.64;

    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.31, 0.036, 20), M.oakLight);
    top.position.y = topY; top.castShadow = true; g.add(top);
    const shelf = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.024, 16), M.oakWarm);
    shelf.position.y = 0.24; g.add(shelf);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.35;
      const pTop = new THREE.Vector3(Math.cos(a) * 0.18, topY - 0.01, Math.sin(a) * 0.18);
      const pBot = new THREE.Vector3(Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26);
      const dir = new THREE.Vector3().subVectors(pBot, pTop);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, dir.length(), 8), M.oakWarm);
      leg.position.copy(pTop).addScaledVector(dir, 0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      g.add(leg);
    }

    // Vintage Wooden Record Player Plinth + Spinning Black Vinyl Disc + Tonearm!
    const plinth = createRoundedBox(0.40, 0.075, 0.32, 0.015, 0.006, M.oakWarm);
    plinth.position.set(0, topY + 0.055, 0); g.add(plinth);
    const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.008, 18), M.darkMetal);
    vinyl.position.set(-0.03, topY + 0.098, 0); g.add(vinyl);
    const label = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.010, 14), LS.makeToonMat(0xe07a5f));
    label.position.set(-0.03, topY + 0.100, 0); g.add(label);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6), M.chrome);
    arm.rotation.x = Math.PI / 2; arm.rotation.z = 0.34;
    arm.position.set(0.12, topY + 0.112, 0.02); g.add(arm);

    // 2 Colorful Illustrated Vinyl Record Sleeves leaning beside the stand!
    [[-0.36, 0.10, 0xc86452, 0.22], [0.36, 0.08, 0x5c859e, -0.26]].forEach(sl => {
      const sleeve = createRoundedBox(0.28, 0.28, 0.016, 0.006, 0.003, LS.makeToonMat(sl[2]));
      sleeve.position.set(sl[0], 0.145, sl[1]);
      sleeve.rotation.y = sl[3]; sleeve.rotation.x = -0.14; g.add(sleeve);
    });
    return g;
  };

  // 9.7 ROUND BOHO RUG w/ CURLED-UP SLEEPING GINGER TABBY CAT! (Sheets 3 & 5!)
  F.buildBohoRugWithSleepingCat = function () {
    const g = new THREE.Group();
    const rugMat = new THREE.MeshStandardMaterial({
      map: getBohoRugTex(),
      roughness: 0.92,
      transparent: true,
      alphaTest: 0.15
    });
    const rug = new THREE.Mesh(new THREE.CircleGeometry(0.92, 28), rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.016;
    rug.receiveShadow = true;
    g.add(rug);

    // Curled-Up Sleeping Ginger Tabby Cat napping peacefully in the center!
    const catG = new THREE.Group();
    catG.position.set(0, 0.02, 0);
    const ginger = LS.makeToonMat(0xd98a4c, { roughness: 0.85 });
    const stripe = LS.makeToonMat(0xa85e2b, { roughness: 0.85 });
    const cream = LS.makeToonMat(0xf5e6cf, { roughness: 0.85 });
    // Cozy curled loaf body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), ginger);
    body.scale.set(1.25, 0.62, 1.02); body.position.set(-0.02, 0.11, 0); body.castShadow = true; catG.add(body);
    // Ginger tabby back stripes
    [-0.08, 0.0, 0.08].forEach(sx => {
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), stripe);
      st.scale.set(0.45, 0.72, 1.85); st.position.set(sx, 0.175, 0); catG.add(st);
    });
    // Tucked sleeping head resting on paws
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), ginger);
    head.scale.set(1.06, 0.88, 0.98); head.position.set(0.19, 0.11, 0.08); catG.add(head);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), cream);
    muzzle.position.set(0.25, 0.085, 0.12); catG.add(muzzle);
    // Cute triangular ears
    [[-0.045, 0.055], [0.055, 0.02]].forEach(ep => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.072, 4), ginger);
      ear.position.set(0.18 + ep[0], 0.21, 0.06 + ep[1]); ear.rotation.z = ep[0] * 3.0; catG.add(ear);
    });
    // Curled fluffy tail wrapping around body!
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.07, -0.02),
      new THREE.Vector3(-0.24, 0.06, 0.16),
      new THREE.Vector3(-0.05, 0.055, 0.23),
      new THREE.Vector3(0.13, 0.055, 0.20)
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.032, 7, false), stripe);
    catG.add(tail);
    g.add(catG);
    return g;
  };

  // --------------------------------------------------------------------------
  // v2: SCULPTED OAK DINING CHAIR (also used as the Bedroom 2 desk chair)
  // Same rounded-oak toon style as the study chair & kitchen island.
  // Chair front faces local +Z (sitter faces +Z); back rest at local -Z.
  // --------------------------------------------------------------------------
  F.buildDiningChair = function (cushionHex) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cushMat = LS.makeToonMat(cushionHex || 0xe9dcc6, { roughness: 0.88 });
    g.add(makeContactShadow(0.58, 0.58, 0.004, true));
    [[-0.20, -0.19], [0.20, -0.19], [-0.20, 0.19], [0.20, 0.19]].forEach(lp => {
      const leg = createTaperedLeg(0.45, 0.024, 0.017, M.oakWarm);
      leg.position.set(lp[0], 0.225, lp[1]);
      leg.rotation.z = -Math.sign(lp[0]) * 0.06;
      leg.rotation.x = Math.sign(lp[1]) * 0.05;
      g.add(leg);
    });
    const seat = createRoundedBox(0.46, 0.045, 0.44, 0.03, 0.01, M.oakWarm);
    seat.position.y = 0.45; g.add(seat);
    const cush = createSculptedPillow(0.42, 0.08, 0.40, cushMat, 2.3);
    cush.position.y = 0.50; g.add(cush);
    [-0.19, 0.19].forEach(bx => {
      const stile = createTaperedLeg(0.48, 0.021, 0.021, M.oakWarm);
      stile.position.set(bx, 0.68, -0.20); stile.rotation.x = -0.12; g.add(stile);
    });
    const backRail = createRoundedBox(0.44, 0.20, 0.036, 0.03, 0.01, M.oakLight);
    backRail.position.set(0, 0.82, -0.225); backRail.rotation.x = -0.12; g.add(backRail);
    const midRail = createRoundedBox(0.40, 0.045, 0.03, 0.012, 0.005, M.oakWarm);
    midRail.position.set(0, 0.64, -0.205); midRail.rotation.x = -0.12; g.add(midRail);
    return g;
  };

  // v2: the 6-seat dining table set was removed at the owner's request (buildDiningChair is kept: used by the Bedroom 2 desk).


  // 9.8 SCULPTED WOODEN MID-CENTURY ARMCHAIR (Sheets 3, 4 & 5 — for SW Balcony & Lounge!)
  F.buildWoodenArmchair = function (fabricHex) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const fabMat = LS.makeToonMat(fabricHex || 0xe7d8c2, { roughness: 0.88 });

    // 4 Angled Warm-Oak Legs & Sculpted Armrest Loops
    [-0.36, 0.36].forEach(sx => {
      const frontLeg = createTaperedLeg(0.56, 0.028, 0.022, M.oakWarm);
      frontLeg.position.set(sx, 0.28, 0.30); frontLeg.rotation.x = -0.06; g.add(frontLeg);
      const backLeg = createTaperedLeg(0.54, 0.028, 0.022, M.oakWarm);
      backLeg.position.set(sx, 0.27, -0.32); backLeg.rotation.x = 0.14; g.add(backLeg);
      const arm = createRoundedBox(0.068, 0.044, 0.72, 0.018, 0.008, M.oakWarm);
      arm.position.set(sx, 0.56, -0.01); g.add(arm);
      const sideRail = createRoundedBox(0.044, 0.052, 0.62, 0.010, 0.004, M.oakLight);
      sideRail.position.set(sx, 0.30, -0.01); g.add(sideRail);
    });
    // Plump Rounded Seat & Slightly Reclined Back Cushions!
    const seat = createRoundedBox(0.66, 0.15, 0.64, 0.055, 0.022, fabMat);
    seat.position.set(0, 0.40, 0.02); g.add(seat);
    const back = createSculptedPillow(0.66, 0.52, 0.19, fabMat, 4.2);
    back.position.set(0, 0.68, -0.25); back.rotation.x = -0.18; g.add(back);
    return g;
  };

  // 9.9 SCULPTED 3-SEAT COZY TV ROOM SOFA (Rich Turquoise-Teal w/ Cream Knit Throw & Gold/Coral Pillows!)
  F.buildMustardCozySofa = function (palette) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const isTeal = !palette || palette === 'teal' || palette === 'turquoise';
    const baseMat = LS.makeToonMat(isTeal ? 0x136a74 : 0xc48b2e, { roughness: 0.86 });
    const cushMat = LS.makeToonMat(isTeal ? 0x1c8b96 : 0xdca542, { roughness: 0.84 });
    const throwMat = LS.makeToonMat(isTeal ? 0xf2e6d4 : 0x528867, { roughness: 0.90 });
    const pil1Mat = LS.makeToonMat(isTeal ? 0xe4ad42 : 0xf5ead6, { roughness: 0.88 });
    const pil2Mat = LS.makeToonMat(isTeal ? 0xd96e59 : 0xd97b66, { roughness: 0.88 });

    const w = 2.86;
    [[-1.26, -0.40], [1.26, -0.40], [-1.26, 0.40], [1.26, 0.40]].forEach(lp => {
      const leg = createTaperedLeg(0.14, 0.030, 0.020, M.oakWarm);
      leg.position.set(lp[0], 0.07, lp[1]); g.add(leg);
    });
    const base = createRoundedBox(w, 0.24, 1.02, 0.055, 0.02, baseMat);
    base.position.set(0, 0.25, 0); g.add(base);
    const back = createRoundedBox(w, 0.72, 0.24, 0.06, 0.02, baseMat);
    back.position.set(0, 0.58, -0.40); g.add(back);
    [-0.86, 0, 0.86].forEach((cx, i) => {
      const seat = createRoundedBox(0.84, 0.16, 0.86, 0.055, 0.022, cushMat);
      seat.position.set(cx, 0.44, 0.05); g.add(seat);
      const bk = createSculptedPillow(0.84, 0.52, 0.25, cushMat, i + 1.4);
      bk.position.set(cx, 0.72, -0.22); bk.rotation.x = 0.10; g.add(bk);
    });
    [-1.34, 1.34].forEach(ax => {
      const arm = createRoundedBox(0.22, 0.52, 1.04, 0.06, 0.02, baseMat);
      arm.position.set(ax, 0.44, 0); g.add(arm);
    });
    // Draped Cream Knit Throw over Right Arm + Warm Mustard & Coral Accent Pillows!
    const throwM = createDrapedBlanket(0.62, 0.68, 0.028, 0.16, 0.14, throwMat, { segX: 12, segZ: 12, waveAmp: 0.015, seed: 1.5 });
    throwM.position.set(1.02, 0.52, 0.08); g.add(throwM);
    const p1 = createSculptedPillow(0.38, 0.35, 0.15, pil1Mat, 0.8);
    p1.position.set(-1.02, 0.72, -0.02); p1.rotation.y = 0.38; g.add(p1);
    const p2 = createSculptedPillow(0.36, 0.34, 0.15, pil2Mat, 2.1);
    p2.position.set(0.92, 0.72, -0.02); p2.rotation.y = -0.35; g.add(p2);

    return g;
  };

  // 9.10 MINIMALIST TV SET ON LOW WARM-WOOD MEDIA STAND (30+ sub-meshes, contact shadow, beveled wood + sleek flat-screen TV!)
  F.buildMidCenturyMediaConsole = function (opts) {
    const cfg = opts || {};
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 2.16, h = 0.50, d = 0.52;

    // 1. Floor Contact Shadow
    g.add(makeContactShadow(2.40, 0.78, 0.004, false));

    // 2. Four Tapered Warm-Oak Legs + Brass Feet + Exposed Perimeter Apron Rails
    [[-0.94, -0.18], [0.94, -0.18], [-0.94, 0.18], [0.94, 0.18]].forEach(lp => {
      const leg = createTaperedLeg(0.14, 0.025, 0.017, M.oakWarm);
      leg.position.set(lp[0], 0.072, lp[1]); g.add(leg);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.022, 8), M.brass);
      foot.position.set(lp[0], 0.011, lp[1]); g.add(foot);
    });

    // 3. Low Beveled Warm-Wood Media Console Body
    const top = createFabricRoundedBox(w, 0.040, d, 0.022, 0.009, M.oakWarm, 0.65, 0);
    top.position.y = h - 0.020; g.add(top);
    const bot = createFabricRoundedBox(w, 0.038, d, 0.022, 0.009, M.oakWarm, 0.65, 0);
    bot.position.y = 0.155; g.add(bot);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.31, 0.022), M.oakLight);
    back.position.set(0, 0.32, -d * 0.5 + 0.02); g.add(back);
    [-w * 0.48, -0.42, 0.42, w * 0.48].forEach(dx => {
      const div = createRoundedBox(0.036, 0.31, d - 0.04, 0.008, 0.004, M.oakWarm);
      div.position.set(dx, 0.32, 0); g.add(div);
    });
    // Left & Right Shaker Cabinet Doors + Brass Pulls
    [-0.73, 0.73].forEach((cx, idx) => {
      const dr = createShakerFront(0.58, 0.28, M.oakWarm, M.oakLight, M.brass, [idx === 0 ? 0.20 : -0.20, 0.02]);
      dr.position.set(cx, 0.32, d * 0.5 - 0.02); g.add(dr);
    });
    // Center Open Shelf + Retro Game Console + Glowing Cyan LED + Stacked Books
    const midSh = createRoundedBox(0.80, 0.024, d - 0.08, 0.006, 0.003, M.oakLight);
    midSh.position.set(0, 0.32, 0); g.add(midSh);
    const consoleBox = createRoundedBox(0.32, 0.056, 0.23, 0.010, 0.004, M.darkMetal);
    consoleBox.position.set(-0.14, 0.365, 0.04); g.add(consoleBox);
    const consoleLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.010, 0.008), LS.makeEmissiveMat(0x72efdd, 0x38bdf8, 0.90));
    consoleLed.position.set(-0.04, 0.365, 0.16); g.add(consoleLed);
    const tvBookMat = getSharedBookMat();
    ['#e07a5f', '#457b9d', '#e8c468'].forEach((bh, bi) => {
      const bk = tintMesh(createRoundedBox(0.24, 0.030, 0.17, 0.005, 0.002, tvBookMat), bh);
      bk.position.set(0.18, 0.190 + bi * 0.032, 0.04); g.add(bk);
    });

    // 4. Sleek Flat-Screen TV Pedestal resting on Top of the Warm-Wood Stand
    const tvChassisMat = LS.makeStylizedPBRMat(0x282d36, { roughness: 0.28, metalness: 0.45 });

    // Dual brushed charcoal TV stand feet + slim rear support necks
    [-0.48, 0.48].forEach(fx => {
      const ft = createRoundedBox(0.042, 0.018, 0.26, 0.008, 0.004, M.darkMetal);
      ft.position.set(fx, h + 0.009, -0.02); g.add(ft);
      const neck = createRoundedBox(0.034, 0.14, 0.042, 0.008, 0.004, M.darkMetal);
      neck.position.set(fx, h + 0.075, -0.07); neck.rotation.x = 0.08; g.add(neck);
    });
    // Slim Soundbar resting cleanly between the TV feet
    const soundbar = createRoundedBox(0.84, 0.056, 0.095, 0.016, 0.006, M.darkMetal);
    soundbar.position.set(0, h + 0.028, 0.13); g.add(soundbar);

    // Flat-Screen Beveled Outer Chassis + Rear Housing + Thin Bezel + Live Animated Screen
    const screenY = h + 0.68;
    const tvChassis = createRoundedBox(1.94, 1.12, 0.036, 0.022, 0.008, tvChassisMat);
    tvChassis.position.set(0, screenY, -0.08); g.add(tvChassis);
    const tvBackBox = createRoundedBox(1.32, 0.68, 0.032, 0.018, 0.006, M.darkMetal);
    tvBackBox.position.set(0, screenY - 0.06, -0.105); g.add(tvBackBox);
    const screenMat = cfg.tvScreenMat || LS.makeEmissiveMat(0x1e293b, 0x38bdf8, 0.45);
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.04), screenMat);
    tvScreen.position.set(0, screenY, -0.059);
    g.add(tvScreen);
    const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.008), LS.makeEmissiveMat(0x72efdd, 0x38bdf8, 0.90));
    statusLed.position.set(0, h + 0.128, -0.058); g.add(statusLed);

    return g;
  };

  // 9.11 MODERN ROUNDED-CORNER WOODEN COFFEE TABLE (TV Room — 18+ sub-meshes, warm oak + contact shadow!)
  F.buildGlassCoffeeTable = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 0.92, d = 1.34, h = 0.415;

    // 1. Soft Rounded-Rectangle Contact Shadow directly on TV room rug
    g.add(makeContactShadow(w + 0.34, d + 0.34, 0.020, false));

    // 2. Thick Rounded-Corner Beveled Warm-Oak Tabletop (radius 0.15m for organic soft corners!)
    const top = createFabricRoundedBox(w, 0.044, d, 0.15, 0.018, M.oakWarm, 0.58, 0);
    top.position.y = h; g.add(top);

    // 3. Recessed Beveled Under-Apron + Rounded Lower Slatted Shelf
    const apron = createFabricRoundedBox(w - 0.14, 0.034, d - 0.16, 0.11, 0.008, M.oakLight, 0.60, 0);
    apron.position.y = h - 0.034; g.add(apron);
    const lowShelf = createFabricRoundedBox(w - 0.24, 0.026, d - 0.28, 0.10, 0.008, M.oakLight, 0.60, 0);
    lowShelf.position.y = 0.155; g.add(lowShelf);

    // 4. Four Splayed Tapered Oak Legs + Brushed Brass Floor Ferrules + Cross Stretchers
    [[-0.31, -0.46, -0.06, -0.06], [0.31, -0.46, 0.06, -0.06], [-0.31, 0.46, -0.06, 0.06], [0.31, 0.46, 0.06, 0.06]].forEach(lp => {
      const leg = createTaperedLeg(h - 0.03, 0.026, 0.017, M.oakWarm);
      leg.position.set(lp[0], (h - 0.02) * 0.5, lp[1]);
      leg.rotation.z = -lp[2]; leg.rotation.x = lp[3]; g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.028, 8), M.brass);
      fer.position.set(lp[0] + lp[2] * 0.16, 0.016, lp[1] + lp[3] * 0.16);
      g.add(fer);
    });

    // 5. Tabletop Accents: Ceramic Center Tray + Coasters + Art Book (leaves room for controllers at z=±0.32!)
    const tray = tintMesh(createRoundedBox(0.32, 0.018, 0.24, 0.04, 0.006, getSharedCeramicMat()), '#eae1d1');
    tray.position.set(0, h + 0.030, 0); g.add(tray);
    const miniPot = buildTerracottaHerbPot(0.75, 0x529b50, 0);
    miniPot.position.set(0.06, h + 0.038, -0.02); g.add(miniPot);
    const artBk = tintMesh(createRoundedBox(0.24, 0.020, 0.18, 0.006, 0.003, getSharedBookMat()), '#4b878c');
    artBk.position.set(-0.22, h + 0.032, 0.02); artBk.rotation.y = 0.18; g.add(artBk);

    return g;
  };

  // 9.12 CLEAN STANDALONE WOODEN BOOKSHELF (30+ sub-meshes: solid wood panels, tapered legs, varied books, ceramic accents & contact shadow!)
  F.buildStandaloneWoodenBookshelf = function (isMagic, seed) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 1.12, h = 2.18, d = 0.42;
    const bCols = ['#c85a48', '#e59f4b', '#388e7c', '#457b9d', '#7b61a6', '#dfb34b', '#8d9b6e', '#a95c48'];
    const sd = seed || 0;

    // 1. Contact Shadow directly under freestanding wooden bookshelf
    g.add(makeContactShadow(w + 0.24, d + 0.24, 0.004, false));

    // 2. Four Tapered Warm-Oak Legs + Brass Ferrules
    [[-w * 0.44, -d * 0.40], [w * 0.44, -d * 0.40], [-w * 0.44, d * 0.40], [w * 0.44, d * 0.40]].forEach(lp => {
      const leg = createTaperedLeg(0.14, 0.026, 0.017, M.oakWarm);
      leg.position.set(lp[0], 0.072, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.022, 8), M.brass);
      fer.position.set(lp[0], 0.012, lp[1]); g.add(fer);
    });

    // 3. Clean Standalone All-Wood Cabinet Frame (left/right side cheeks, back board, crown top, bottom plinth)
    const bodyH = h - 0.14;
    [-w * 0.48, w * 0.48].forEach(sx => {
      const side = createFabricRoundedBox(0.040, bodyH, d, 0.012, 0.006, M.oakWarm, 0.65, 0);
      side.position.set(sx, 0.14 + bodyH * 0.5, 0); g.add(side);
    });
    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, bodyH - 0.04, 0.024), M.oakLight);
    backBoard.position.set(0, 0.14 + bodyH * 0.5, -d * 0.5 + 0.016); backBoard.receiveShadow = true; g.add(backBoard);
    const crownTop = createFabricRoundedBox(w + 0.04, 0.040, d + 0.03, 0.014, 0.007, M.oakWarm, 0.65, 0);
    crownTop.position.set(0, h - 0.02, 0.005); g.add(crownTop);
    const basePlinth = createFabricRoundedBox(w, 0.042, d, 0.014, 0.007, M.oakWarm, 0.65, 0);
    basePlinth.position.set(0, 0.16, 0); g.add(basePlinth);

    // 4. Three Inner Beveled Warm-Oak Shelves + Varied-Height Colorful Books + Minimal Ceramic Accents
    const shelfYs = [0.64, 1.14, 1.64];
    shelfYs.forEach(sy => {
      const sh = createFabricRoundedBox(w - 0.06, 0.034, d - 0.03, 0.008, 0.005, M.oakWarm, 0.65, 0);
      sh.position.set(0, sy, 0.005); g.add(sh);
    });

    const sharedBookMat = getSharedBookMat();
    const sharedCeramicMat = getSharedCeramicMat();
    const rattanMat = texCache.rattanBasketMat || (texCache.rattanBasketMat = LS.makeSurfaceMat(getWovenRattanTex()));
    const tierYs = [0.18, 0.655, 1.155, 1.655];
    tierYs.forEach((sy, bi) => {
      // Cluster of 4 varied-height hardcover books per shelf (plus leaning bookend accent!)
      let cursorX = -w * 0.39;
      for (let i = 0; i < 4; i++) {
        const idx = i + bi * 3 + sd;
        const glowing = isMagic && bi === 2 && (i === 1 || i === 2);
        const bw = 0.044 + (idx % 3) * 0.010;
        const bh = 0.21 + ((idx * 7) % 5) * 0.024;
        const bMat = glowing
          ? LS.makeEmissiveMat(i === 1 ? 0xffd166 : 0x7dd3fc, i === 1 ? 0xffaa00 : 0x38bdf8, 0.88)
          : sharedBookMat;
        const bk = createRoundedBox(bw, bh, 0.22, 0.006, 0.003, bMat);
        if (!glowing) tintMesh(bk, bCols[idx % bCols.length]);
        const lean = (i === 3 && bi % 2 === 1) ? -0.18 : 0;
        bk.position.set(cursorX + bw * 0.5 + (lean ? 0.02 : 0), sy + bh * 0.5, glowing ? 0.05 : 0.01);
        bk.rotation.z = lean;
        g.add(bk);
        cursorX += bw + 0.014;
      }

      // Minimal decorative ceramic vase, woven basket, or stacked books on the right side of each shelf
      if (bi === 0) {
        const basket = createRoundedBox(0.32, 0.20, 0.28, 0.024, 0.008, rattanMat);
        basket.position.set(0.28, sy + 0.10, 0.01); g.add(basket);
      } else if (bi === 1 || bi === 3) {
        const vasePts = [
          new THREE.Vector2(0, 0), new THREE.Vector2(0.045, 0), new THREE.Vector2(0.068, 0.08),
          new THREE.Vector2(0.052, 0.16), new THREE.Vector2(0.032, 0.21), new THREE.Vector2(0.038, 0.23)
        ];
        const vaseCol = bi === 1 ? '#e2d4be' : '#85a79e';
        const vase = tintMesh(new THREE.Mesh(new THREE.LatheGeometry(vasePts, 14), sharedCeramicMat), vaseCol);
        vase.position.set(0.30, sy, 0.02); vase.castShadow = true; vase.receiveShadow = true; g.add(vase);
      } else {
        // Horizontal stacked art book + small ceramic orb
        const flatB = tintMesh(createRoundedBox(0.24, 0.038, 0.18, 0.006, 0.003, sharedBookMat), '#4b878c');
        flatB.position.set(0.28, sy + 0.019, 0.02); g.add(flatB);
        const orb = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), sharedCeramicMat), '#e2a842');
        orb.position.set(0.28, sy + 0.086, 0.02); orb.castShadow = true; orb.receiveShadow = true; g.add(orb);
      }
    });

    // 5. Small Potted Trailing Accent Plant perched cleanly on Top Crown Shelf
    const topPot = buildTerracottaHerbPot(1.05, 0x48934b, 0);
    topPot.position.set(isMagic ? -0.34 : 0.34, h, 0.02); g.add(topPot);
    const vineLeafMat = texCache.leafMat_monstera || (texCache.leafMat_monstera = LS.makeStylizedPBRMat(0xffffff, { map: getLeafVeinTex('monstera'), roughness: 0.40 }));
    for (let v = 0; v < 4; v++) {
      const vl = new THREE.Mesh(new THREE.SphereGeometry(0.034, 7, 5), vineLeafMat);
      vl.scale.set(1.2, 0.55, 0.85);
      vl.position.set((isMagic ? -0.46 : 0.46) + Math.sin(v * 0.9) * 0.03, h - 0.04 - v * 0.10, 0.18);
      vl.castShadow = true; vl.receiveShadow = true;
      g.add(vl);
    }
    return g;
  };

  F.buildSculptedIndustrialBookshelf = function (isMagic) {
    return F.buildStandaloneWoodenBookshelf(isMagic, isMagic ? 0 : 2);
  };

  // 9.13 LAYERED STUDIO GHIBLI POTTED HOUSEPLANTS (Glazed Ceramic Pots + Soil + Drip Saucer + Contact Shadow!)
  F.buildSculptedHouseplant = function (kind) {
    const g = new THREE.Group();
    const soilTex = getPottingSoilTex();
    const soilMat = texCache.soilMat || (texCache.soilMat = LS.makeStylizedPBRMat(0xffffff, { map: soilTex, bumpMap: soilTex, bumpScale: 0.018, roughness: 0.94 }));
    const sharedCeramicMat = getSharedCeramicMat();

    if (kind === 'snake') {
      g.add(makeContactShadow(0.46, 0.46, 0.004, true));
      const potCol = '#d8a54e';
      const saucer = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.145, 0.028, 18), sharedCeramicMat), potCol);
      saucer.position.y = 0.014; saucer.castShadow = true; saucer.receiveShadow = true; g.add(saucer);
      const pot = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.125, 0.28, 18), sharedCeramicMat), potCol);
      pot.position.y = 0.16; pot.castShadow = true; pot.receiveShadow = true; g.add(pot);
      const rim = tintMesh(new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.016, 10, 22), sharedCeramicMat), potCol);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.295; rim.castShadow = true; rim.receiveShadow = true; g.add(rim);
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.024, 14), soilMat);
      soil.position.y = 0.285; g.add(soil);

      const leafMat = texCache.leafMat_snake || (texCache.leafMat_snake = LS.makeStylizedPBRMat(0xffffff, { map: getLeafVeinTex('snake'), roughness: 0.42, side: THREE.DoubleSide }));
      for (let i = 0; i < 12; i++) {
        const ring = i < 4 ? 0 : (i < 8 ? 1 : 2);
        const ang = (i / 4) * Math.PI * 2 + ring * 0.45;
        const r = ring === 0 ? 0.022 : (ring === 1 ? 0.056 : 0.088);
        const bh = (ring === 0 ? 0.56 : (ring === 1 ? 0.48 : 0.36)) + (i % 3) * 0.05;
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.042, bh, 5), leafMat);
        blade.scale.set(1.25, 1.0, 0.24);
        blade.position.set(Math.cos(ang) * r, 0.28 + bh * 0.44, Math.sin(ang) * r);
        blade.rotation.y = ang;
        blade.rotation.z = -Math.cos(ang) * (0.05 + ring * 0.07);
        blade.rotation.x = Math.sin(ang) * (0.05 + ring * 0.07);
        blade.castShadow = true; g.add(blade);
      }
      return g;
    }

    // Lush Layered Broad-Leaf Monstera in Glazed Sage-Celadon Ceramic Planter!
    g.add(makeContactShadow(0.58, 0.58, 0.004, true));
    const potCol = '#7ea388';
    const saucer = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.180, 0.032, 20), sharedCeramicMat), potCol);
    saucer.position.y = 0.016; saucer.castShadow = true; saucer.receiveShadow = true; g.add(saucer);
    const pot = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.152, 0.33, 20), sharedCeramicMat), potCol);
    pot.position.y = 0.19; pot.castShadow = true; pot.receiveShadow = true; g.add(pot);
    const rim = tintMesh(new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.020, 10, 24), sharedCeramicMat), potCol);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.352; rim.castShadow = true; rim.receiveShadow = true; g.add(rim);
    const soil = new THREE.Mesh(new THREE.SphereGeometry(0.178, 14, 8), soilMat);
    soil.scale.set(1.0, 0.18, 1.0); soil.position.y = 0.342; g.add(soil);

    const stemMat = texCache.stemGreenMat || (texCache.stemGreenMat = LS.makeStylizedPBRMat(0x3a703d, { roughness: 0.55 }));
    const leafMat = texCache.leafMat_monstera || (texCache.leafMat_monstera = LS.makeStylizedPBRMat(0xffffff, { map: getLeafVeinTex('monstera'), roughness: 0.40 }));
    for (let i = 0; i < 10; i++) {
      const tier = i < 4 ? 0 : (i < 8 ? 1 : 2);
      const a = (i / (tier === 2 ? 2 : 4)) * Math.PI * 2 + tier * 0.55;
      const h = tier === 0 ? 0.62 : (tier === 1 ? 0.86 : 1.04);
      const spread = tier === 0 ? 0.30 : (tier === 1 ? 0.22 : 0.11);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, h - 0.26, 6), stemMat);
      stem.position.set(Math.cos(a) * spread * 0.45, 0.33 + (h - 0.26) * 0.44, Math.sin(a) * spread * 0.45);
      stem.rotation.z = -Math.cos(a) * (0.20 + (2 - tier) * 0.12);
      stem.rotation.x = Math.sin(a) * (0.20 + (2 - tier) * 0.12);
      g.add(stem);

      const leaf = new THREE.Mesh(new THREE.SphereGeometry(tier === 2 ? 0.13 : 0.165, 10, 7), leafMat);
      leaf.scale.set(1.26, 0.15, 0.98);
      leaf.position.set(Math.cos(a) * spread, h, Math.sin(a) * spread);
      leaf.rotation.y = -a;
      leaf.rotation.z = 0.24 + (2 - tier) * 0.10;
      leaf.castShadow = true; leaf.receiveShadow = true;
      g.add(leaf);
    }
    return g;
  };

  // --------------------------------------------------------------------------
  // 10. SCULPTED MASTER BEDROOM, NIGHTSTANDS, BATHROOMS & SHAKER UPPER CABINETS
  // --------------------------------------------------------------------------
  // 10.1 Warm-Oak Shaker Upper Kitchen Wall Cabinets w/ Crown Molding & Under-Cabinet Glow
  F.buildSculptedUpperCabinets = function (w, doors) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cw = w || 3.26, ch = 0.94, cd = 0.44;
    const count = doors || 4;
    const carcass = createRoundedBox(cw, ch, cd, 0.015, 0.008, M.oakLight);
    g.add(carcass);
    const crown = createRoundedBox(cw + 0.06, 0.055, cd + 0.05, 0.012, 0.006, M.oakWarm);
    crown.position.set(0, ch * 0.5 + 0.025, 0.015); g.add(crown);
    const dw = (cw - 0.08) / count;
    for (let i = 0; i < count; i++) {
      const dx = -(cw - 0.08) * 0.5 + dw * (i + 0.5);
      const knobSide = i % 2 === 0 ? dw * 0.32 : -dw * 0.32;
      const dr = createShakerFront(dw - 0.022, ch - 0.06, M.oakWarm, M.oakLight, M.brass, [knobSide, -0.32]);
      dr.position.set(dx, 0, cd * 0.5 - 0.005); g.add(dr);
    }
    const led = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.14, 0.028, 0.05), LS.makeEmissiveMat(0xfff4d4, 0xffcc70, 0.95));
    led.position.set(0, -ch * 0.5 - 0.016, 0.06); g.add(led);
    return g;
  };

  // 10.2 Sculpted Parents' King-Sized Master Bedroom Bed (3-Panel Walnut Headboard, Layered Woven Duvet/Throw & Soft Pillows!)
  F.buildSculptedMasterBed = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const fab = getGreyLinenFabricTextures();
    const walTex = getOakTex('warm');
    const woodNorm = LS.ghibli ? LS.ghibli.getMicroDetailMaps('wood', 2, 2).normalMap : null;
    const walRich = LS.makeSurfaceMat(walTex, { normalMap: woodNorm, color: 0x7d4c2a, roughness: 0.54 });
    const walDark = LS.makeToonMat(0x523019, { roughness: 0.50 });
    const pilSharedMat = texCache.linenTintMat || (texCache.linenTintMat = LS.makeStylizedPBRMat(0xffffff, { map: fab.map, bumpMap: fab.bumpMap, bumpScale: 0.014, vertexColors: true, roughness: 0.88 }));

    // Floor contact shadow beneath King-Sized Bed
    g.add(makeContactShadow(2.68, 2.68, 0.004, false));

    // 4 Tapered Walnut Corner Legs + Brass Ferrules
    [[-1.06, -1.06], [1.06, -1.06], [-1.06, 1.06], [1.06, 1.06]].forEach(lp => {
      const leg = createTaperedLeg(0.24, 0.044, 0.030, walDark);
      leg.position.set(lp[0], 0.12, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.026, 0.024, 8), M.brass);
      fer.position.set(lp[0], 0.012, lp[1]); g.add(fer);
    });
    // Beveled Walnut Bed Base Frame + Low Footboard Trim
    const base = createRoundedBox(2.26, 0.24, 2.26, 0.030, 0.012, walRich);
    base.position.set(0, 0.28, 0); g.add(base);
    const footTrim = createRoundedBox(2.30, 0.095, 0.075, 0.016, 0.008, walDark);
    footTrim.position.set(0, 0.38, 1.11); g.add(footTrim);

    // Architectural 3-Panel Walnut Headboard (Crown Cap, Dividing Stiles & 3 Recessed Walnut Shaker Panels!)
    const headFrame = createRoundedBox(2.36, 1.34, 0.11, 0.030, 0.014, walDark);
    headFrame.position.set(0, 0.72, -1.10); g.add(headFrame);
    const headRail = createRoundedBox(2.42, 0.090, 0.14, 0.020, 0.010, walDark);
    headRail.position.set(0, 1.39, -1.10); g.add(headRail);
    [-0.36, 0.36].forEach(sx => {
      const stile = createRoundedBox(0.068, 0.96, 0.06, 0.012, 0.005, walDark);
      stile.position.set(sx, 0.80, -1.04); g.add(stile);
    });
    [-0.72, 0.0, 0.72].forEach(px => {
      const panel = createRoundedBox(0.62, 0.90, 0.052, 0.016, 0.008, walRich);
      panel.position.set(px, 0.80, -1.045); g.add(panel);
    });

    // Cream Fitted Sheet Mattress + Golden-Ochre Cuff + Olive-Sage Duvet + Fringed Knit Throw!
    const mattress = tintMesh(createRoundedBox(2.10, 0.24, 2.10, 0.055, 0.022, pilSharedMat), '#f4ead8');
    mattress.position.set(0, 0.49, -0.02); g.add(mattress);
    const cuff = tintMesh(createDrapedBlanket(2.08, 0.36, 0.638, 0.22, 0.04, pilSharedMat, { segX: 14, segZ: 6, waveAmp: 0.010, seed: 1.4 }), '#c48b45');
    cuff.position.set(0, 0, -0.34); g.add(cuff);
    const duvet = tintMesh(createDrapedBlanket(2.10, 1.48, 0.662, 0.26, 0.24, pilSharedMat, { segX: 18, segZ: 18, waveAmp: 0.016, seed: 3.1 }), '#6e7346');
    duvet.position.set(0, 0, 0.34); g.add(duvet);
    const throwBlanket = tintMesh(createDrapedBlanket(2.12, 0.56, 0.706, 0.30, 0.06, pilSharedMat, { segX: 16, segZ: 10, waveAmp: 0.012, seed: 6.2 }), '#d9c2a6');
    throwBlanket.position.set(0, 0, 0.64); g.add(throwBlanket);
    for (let t = -5; t <= 5; t++) {
      const fTas = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.085, 5), walRich);
      fTas.position.set(t * 0.18, 0.36, 1.08); fTas.rotation.x = 0.22; g.add(fTas);
    }

    // Soft Rounded Woven Pillows: 2 Olive Back + 2 Terracotta-Rust Mid + 2 Cream + 1 Boho Lumbar w/ Tassels!
    [-0.54, 0.54].forEach((px, idx) => {
      const pBack = tintMesh(createSculptedPillow(0.86, 0.34, 0.20, pilSharedMat, idx + 0.4), '#7d8052');
      pBack.position.set(px, 0.80, -0.88); pBack.rotation.x = 0.20; g.add(pBack);
      const pMid = tintMesh(createSculptedPillow(0.76, 0.30, 0.18, pilSharedMat, idx + 1.8), '#c46744');
      pMid.position.set(px * 0.92, 0.77, -0.66); pMid.rotation.x = 0.20; g.add(pMid);
      const pFront = tintMesh(createSculptedPillow(0.56, 0.24, 0.15, pilSharedMat, idx + 3.2), '#f4ead6');
      pFront.position.set(px * 0.76, 0.73, -0.46); pFront.rotation.x = 0.18; g.add(pFront);
    });
    const lumbar = tintMesh(createSculptedPillow(0.68, 0.25, 0.15, pilSharedMat, 5.1), '#b86d42');
    lumbar.position.set(0, 0.73, -0.30); lumbar.rotation.x = 0.16; g.add(lumbar);
    [[-0.35, -0.10], [0.35, -0.10], [-0.35, 0.10], [0.35, 0.10]].forEach(tp => {
      const tassel = tintMesh(new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 6), pilSharedMat), '#c48b45');
      tassel.position.set(tp[0], 0.72 + tp[1], -0.28); g.add(tassel);
    });
    return g;
  };

  // 10.3 Sculpted 2-Drawer Walnut Nightstand w/ Lathe-Turned Ceramic Lamp, Bedside Book & Contact Shadow!
  F.buildSculptedNightstandWithLamp = function (compact) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const sharedCeramicMat = getSharedCeramicMat();
    const sharedBookMat = getSharedBookMat();
    const sc = compact ? 0.88 : 1.0;
    const w = 0.60 * sc, h = 0.56 * sc, d = 0.48 * sc;

    // Floor contact shadow under Nightstand
    g.add(makeContactShadow(w + 0.22, d + 0.22, 0.004, false));

    [[-w * 0.41, -d * 0.38], [w * 0.41, -d * 0.38], [-w * 0.41, d * 0.38], [w * 0.41, d * 0.38]].forEach(lp => {
      const leg = createTaperedLeg(0.14 * sc, 0.024, 0.016, M.oakWarm);
      leg.position.set(lp[0], 0.07 * sc, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.020, 8), M.brass);
      fer.position.set(lp[0], 0.010, lp[1]); g.add(fer);
    });
    const body = createRoundedBox(w, h - 0.14 * sc, d, 0.018, 0.008, M.oakLight);
    body.position.set(0, 0.14 * sc + (h - 0.14 * sc) * 0.5, 0); g.add(body);
    const top = createRoundedBox(w + 0.04, 0.036, d + 0.04, 0.014, 0.006, M.oakWarm);
    top.position.y = h; g.add(top);
    // 2 Shaker Drawers w/ Brass Knobs
    [0.24 * sc, 0.43 * sc].forEach(dy => {
      const drw = createShakerFront(w - 0.06, 0.165 * sc, M.oakWarm, M.oakLight, M.brass, [0, 0]);
      drw.position.set(0, dy, d * 0.5 - 0.005); g.add(drw);
    });
    // Lathe-Turned Glazed Ceramic Table Lamp + Brass Neck + Glowing Linen Drum Shade!
    const lampBasePts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.065, 0), new THREE.Vector2(0.088, 0.07),
      new THREE.Vector2(0.072, 0.14), new THREE.Vector2(0.032, 0.21), new THREE.Vector2(0.022, 0.25)
    ];
    const ceramicLamp = tintMesh(new THREE.Mesh(new THREE.LatheGeometry(lampBasePts, 14), sharedCeramicMat), '#e8dfd1');
    ceramicLamp.position.set(0.05 * sc, h + 0.018, -0.02); ceramicLamp.castShadow = true; ceramicLamp.receiveShadow = true; g.add(ceramicLamp);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.06, 8), M.brass);
    neck.position.set(0.05 * sc, h + 0.26 * sc, -0.02); g.add(neck);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125 * sc, 0.175 * sc, 0.24 * sc, 16),
      LS.makeEmissiveMat(0xfff5dc, 0xffcf70, 0.85)
    );
    shade.position.set(0.05 * sc, h + 0.34 * sc, -0.02); g.add(shade);
    if (LS.createGlowSprite) {
      const halo = LS.createGlowSprite(0xffd28a, 1.15);
      halo.position.set(0.05 * sc, h + 0.32 * sc, -0.02); g.add(halo);
    }
    // Small hardcover bedtime storybook resting beside lamp!
    const bk = tintMesh(createRoundedBox(0.16, 0.028, 0.20, 0.006, 0.003, sharedBookMat), '#5b829b');
    bk.position.set(-0.16 * sc, h + 0.032, 0.08 * sc); bk.rotation.y = 0.22; g.add(bk);
    return g;
  };

  // 10.4 Sculpted Warm-Oak Bathroom Vanity w/ Marble Counter, Ceramic Basin(s), Gooseneck Faucet & Brass Mirror!
  F.buildSculptedBathroomVanity = function (w, doubleSink) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const cw = w || 1.48, cd = 0.56, h = 0.84;
    const ceramic = LS.makeToonMat(0xfdfcf9, { roughness: 0.26 });

    // 4 Short Legs + Oak Shaker Cabinet + Carrara Marble Top + Backsplash
    [[-cw * 0.44, -cd * 0.38], [cw * 0.44, -cd * 0.38], [-cw * 0.44, cd * 0.38], [cw * 0.44, cd * 0.38]].forEach(lp => {
      const leg = createTaperedLeg(0.11, 0.028, 0.020, M.oakWarm);
      leg.position.set(lp[0], 0.055, lp[1]); g.add(leg);
    });
    const body = createRoundedBox(cw - 0.02, h - 0.14, cd - 0.04, 0.015, 0.008, M.oakLight);
    body.position.set(0, 0.11 + (h - 0.14) * 0.5, 0); g.add(body);
    const top = createRoundedBox(cw + 0.04, 0.048, cd + 0.04, 0.015, 0.008, M.marble);
    top.position.set(0, h, 0.01); g.add(top);
    const splash = createRoundedBox(cw + 0.02, 0.11, 0.024, 0.006, 0.003, M.marble);
    splash.position.set(0, h + 0.072, -cd * 0.5 + 0.014); g.add(splash);

    // Shaker Cabinet Doors w/ Brass Knobs
    const dCount = doubleSink ? 4 : 3;
    const dw = (cw - 0.08) / dCount;
    for (let i = 0; i < dCount; i++) {
      const dx = -(cw - 0.08) * 0.5 + dw * (i + 0.5);
      const dr = createShakerFront(dw - 0.022, h - 0.20, M.oakWarm, M.oakLight, M.brass, [i % 2 === 0 ? dw * 0.28 : -dw * 0.28, 0.18]);
      dr.position.set(dx, 0.11 + (h - 0.14) * 0.5, cd * 0.5 - 0.015); g.add(dr);
    }

    // Recessed Ceramic Sink Basin(s) + Chrome Gooseneck Faucet(s)
    const sinkXs = doubleSink ? [-cw * 0.26, cw * 0.26] : [0];
    sinkXs.forEach(sx => {
      const basin = createRoundedBox(0.46, 0.042, 0.34, 0.11, 0.014, ceramic);
      basin.position.set(sx, h + 0.024, 0.03); g.add(basin);
      const well = createRoundedBox(0.38, 0.030, 0.26, 0.08, 0.008, LS.makeToonMat(0xdde6eb));
      well.position.set(sx, h + 0.034, 0.03); g.add(well);
      const fCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, h + 0.02, -0.17),
        new THREE.Vector3(sx, h + 0.21, -0.17),
        new THREE.Vector3(sx, h + 0.25, -0.09),
        new THREE.Vector3(sx, h + 0.19, -0.04)
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(fCurve, 12, 0.011, 7, false), M.chrome));
    });
    // Soap dispenser + rolled turquoise hand towels
    const soap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.12, 10), LS.makeToonMat(0x52a8ad));
    soap.position.set(cw * 0.42, h + 0.082, -0.08); g.add(soap);
    [0, 0.055].forEach(ty => {
      const towel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 10), LS.makeToonMat(ty === 0 ? 0xf2e8d8 : 0x62b4b8));
      towel.rotation.z = Math.PI / 2;
      towel.position.set(-cw * 0.38, h + 0.056 + ty, -0.08); g.add(towel);
    });

    // Beveled Brass-Framed Vanity Mirror mounted above Counter!
    const mirFrame = createRoundedBox(cw * 0.84, 0.92, 0.040, 0.06, 0.012, M.brass);
    mirFrame.position.set(0, h + 0.86, -cd * 0.5 + 0.015); g.add(mirFrame);
    const mirGlass = createRoundedBox(cw * 0.84 - 0.08, 0.84, 0.032, 0.045, 0.006, LS.makeToonMat(0xd6eef8, { roughness: 0.12, metalness: 0.35 }));
    mirGlass.position.set(0, h + 0.86, -cd * 0.5 + 0.026); g.add(mirGlass);
    return g;
  };

  // 10.5 Sculpted Porcelain Toilet (Lathe Bowl, Beveled Seat/Lid, Cistern Tank & Chrome Flush!)
  F.buildSculptedToilet = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const ceramic = LS.makeToonMat(0xfdfcf9, { roughness: 0.24 });
    const bowlPts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.14, 0), new THREE.Vector2(0.13, 0.14),
      new THREE.Vector2(0.20, 0.30), new THREE.Vector2(0.21, 0.41), new THREE.Vector2(0.18, 0.42)
    ];
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 16), ceramic);
    bowl.scale.set(0.92, 1.0, 1.18); bowl.position.set(0, 0, 0.08); bowl.castShadow = true; g.add(bowl);
    const lid = createRoundedBox(0.37, 0.038, 0.44, 0.16, 0.012, ceramic);
    lid.position.set(0, 0.435, 0.09); g.add(lid);
    const tank = createRoundedBox(0.42, 0.46, 0.19, 0.04, 0.015, ceramic);
    tank.position.set(0, 0.62, -0.18); g.add(tank);
    const tankLid = createRoundedBox(0.45, 0.042, 0.22, 0.035, 0.012, ceramic);
    tankLid.position.set(0, 0.86, -0.18); g.add(tankLid);
    const flush = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 10), M.chrome);
    flush.position.set(0, 0.89, -0.18); g.add(flush);
    return g;
  };

  // 10.6 Sculpted Walk-In Glass Shower Enclosure w/ Bronze Frame & Rainfall Shower Column!
  F.buildWalkInShowerUnit = function (w) {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const gw = w || 1.38;
    // Matte-bronze perimeter glass frame + clear tempered glass panel
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.045, 0.045), M.darkMetal);
    topBar.position.set(0, 2.15, 0); g.add(topBar);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.055, 0.055), M.darkMetal);
    botBar.position.set(0, 0.03, 0); g.add(botBar);
    [-gw * 0.5, gw * 0.5].forEach(sx => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.15, 0.045), M.darkMetal);
      post.position.set(sx, 1.08, 0); g.add(post);
    });
    const glass = new THREE.Mesh(new THREE.BoxGeometry(gw - 0.06, 2.08, 0.022), M.glassClear);
    glass.position.set(0, 1.08, 0); g.add(glass);
    // Chrome rainfall shower riser column + wide rainfall disc!
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.35, 8), M.chrome);
    riser.position.set(0, 1.62, -0.82); g.add(riser);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), M.chrome);
    arm.rotation.x = Math.PI / 2; arm.position.set(0, 2.28, -0.66); g.add(arm);
    const rainDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.022, 16), M.chrome);
    rainDisc.position.set(0, 2.24, -0.50); g.add(rainDisc);
    const mixer = createRoundedBox(0.18, 0.06, 0.05, 0.012, 0.005, M.chrome);
    mixer.position.set(0, 1.12, -0.80); g.add(mixer);
    return g;
  };

  // --------------------------------------------------------------------------
  // 11. PARENTS' MASTER BEDROOM REFERENCE COLLECTION (Earthy Ghibli Suite!)
  // --------------------------------------------------------------------------
  function getParentsKilimRugTex() {
    if (texCache.parentsKilim) return texCache.parentsKilim;
    const c = document.createElement('canvas');
    c.width = 768; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e5d4bc'; ctx.fillRect(0, 0, 768, 512);
    // Warm sand/taupe geometric Kilim borders
    ctx.strokeStyle = '#9e7c61'; ctx.lineWidth = 10;
    ctx.strokeRect(32, 26, 704, 460);
    ctx.strokeStyle = '#b98b68'; ctx.lineWidth = 5;
    ctx.strokeRect(52, 46, 664, 420);
    ctx.fillStyle = '#d7be9e'; ctx.fillRect(66, 60, 636, 392);
    // Repeating geometric Kilim triangles along outer border
    ctx.fillStyle = '#8b684f';
    for (let x = 72; x < 696; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x + 18, 80); ctx.lineTo(x + 36, 60); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x + 18, 432); ctx.lineTo(x + 36, 452); ctx.fill();
    }
    // Central cream & terracotta diamond medallion
    ctx.fillStyle = '#efe2ce';
    ctx.beginPath(); ctx.moveTo(384, 118); ctx.lineTo(548, 256); ctx.lineTo(384, 394); ctx.lineTo(220, 256); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9b6e52'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#c49674';
    ctx.beginPath(); ctx.moveTo(384, 178); ctx.lineTo(466, 256); ctx.lineTo(384, 334); ctx.lineTo(302, 256); ctx.closePath(); ctx.fill();
    // Woven cream fringe tassels on left & right ends
    ctx.fillStyle = '#f2e6d4';
    for (let y = 18; y < 494; y += 10) {
      ctx.fillRect(0, y, 22, 4);
      ctx.fillRect(746, y, 22, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 6;
    texCache.parentsKilim = tex;
    return tex;
  }

  // 11.1 Open-Center Oak Sliding Wardrobe w/ Hanging Clothes, Storage Boxes, Cascading Ivy & Contact Shadow!
  F.buildParentsWardrobe = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const w = 1.88, h = 2.08, d = 0.58;
    const oakBody = M.oakLight;
    const oakFrame = M.oakWarm;
    const rattanMat = texCache.rattanBasketMat || (texCache.rattanBasketMat = LS.makeSurfaceMat(getWovenRattanTex()));
    const vineLeafMat = texCache.leafMat_monstera || (texCache.leafMat_monstera = LS.makeStylizedPBRMat(0xffffff, { map: getLeafVeinTex('monstera'), roughness: 0.40 }));

    // Floor contact shadow under Wardrobe
    g.add(makeContactShadow(w + 0.24, d + 0.22, 0.004, false));

    // Back, Top, Bottom & Outer Side Panels
    const back = createRoundedBox(w - 0.04, h - 0.06, 0.032, 0.008, 0.004, oakBody);
    back.position.set(0, h * 0.5, -d * 0.5 + 0.02); g.add(back);
    [-1, 1].forEach(sx => {
      const side = createRoundedBox(0.048, h, d, 0.014, 0.006, oakFrame);
      side.position.set(sx * (w * 0.5 - 0.024), h * 0.5, 0); g.add(side);
    });
    const topP = createRoundedBox(w + 0.02, 0.052, d + 0.02, 0.014, 0.007, oakFrame);
    topP.position.set(0, h - 0.026, 0); g.add(topP);
    const botP = createRoundedBox(w, 0.055, d, 0.012, 0.006, oakFrame);
    botP.position.set(0, 0.028, 0); g.add(botP);

    // Inner Dividers framing the Open Center Closet Bay
    [-0.34, 0.34].forEach(dx => {
      const div = createRoundedBox(0.036, h - 0.08, d - 0.06, 0.008, 0.004, oakBody);
      div.position.set(dx, h * 0.5, -0.01); g.add(div);
    });
    // Left & Right Paneled Oak Sliding Doors
    [-0.62, 0.62].forEach(sx => {
      const dr = createShakerFront(0.56, h - 0.14, oakFrame, oakBody, M.oakWarm, [sx < 0 ? 0.21 : -0.21, 0]);
      dr.position.set(sx, h * 0.5, d * 0.5 - 0.024); g.add(dr);
    });

    // Open Center Bay: Upper Shelf w/ Boxes, Brass Hanging Rod w/ Colorful Shirts, Lower Boxes & Shoes!
    [0.52, 1.66].forEach(sy => {
      const sh = createRoundedBox(0.66, 0.028, d - 0.08, 0.006, 0.003, oakBody);
      sh.position.set(0, sy, -0.01); g.add(sh);
    });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.64, 8), M.brass);
    rod.rotation.z = Math.PI / 2; rod.position.set(0, 1.56, 0.02); g.add(rod);
    [[-0.22, 0xd99b43], [-0.11, 0x5c7c89], [0.0, 0xf2e6d4], [0.11, 0xc46b4b], [0.22, 0x738768]].forEach(cl => {
      const garment = createRoundedBox(0.082, 0.66, 0.34, 0.024, 0.008, LS.makeToonMat(cl[1], { roughness: 0.88 }));
      garment.position.set(cl[0], 1.18, 0.02); g.add(garment);
    });
    const topBox = createRoundedBox(0.28, 0.18, 0.32, 0.016, 0.006, LS.makeToonMat(0xe5dbc9));
    topBox.position.set(0.14, 1.77, 0.0); g.add(topBox);
    const midBox = createRoundedBox(0.32, 0.20, 0.34, 0.018, 0.006, LS.makeToonMat(0x6e6a65));
    midBox.position.set(-0.10, 0.64, 0.02); g.add(midBox);
    const botBask = createRoundedBox(0.32, 0.24, 0.34, 0.025, 0.008, rattanMat);
    botBask.position.set(-0.12, 0.19, 0.02); g.add(botBask);

    // 2 Cascading Potted Ivy Plants draped over BOTH Top Corners!
    [[-0.74, -1], [0.74, 1]].forEach(iv => {
      const pot = buildTerracottaHerbPot(1.15, 0x4c9449, 0);
      pot.position.set(iv[0], h + 0.002, 0.06); g.add(pot);
      for (let v = 0; v < 6; v++) {
        const lf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 5), vineLeafMat);
        lf.scale.set(1.2, 0.65, 0.85);
        lf.position.set(iv[0] + iv[1] * 0.14 + Math.sin(v) * 0.04, h - 0.06 - v * 0.11, 0.24);
        lf.castShadow = true; lf.receiveShadow = true;
        g.add(lf);
      }
    });
    return g;
  };

  // 11.2 Wide 6-Drawer Mid-Century Walnut Credenza Dresser w/ Books, Ceramic Vase & Contact Shadow!
  F.buildParentsCredenzaDresser = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const sharedBookMat = getSharedBookMat();
    const sharedCeramicMat = getSharedCeramicMat();
    const walRich = LS.makeSurfaceMat(getOakTex('warm'), { color: 0x7a4a28, roughness: 0.56 });
    const walDark = LS.makeToonMat(0x52301a, { roughness: 0.54 });
    const w = 1.66, h = 0.84, d = 0.50;

    // Floor contact shadow under Credenza
    g.add(makeContactShadow(w + 0.22, d + 0.22, 0.004, false));

    [[-0.74, -0.18], [0.74, -0.18], [-0.74, 0.18], [0.74, 0.18]].forEach(lp => {
      const leg = createTaperedLeg(0.16, 0.026, 0.017, walDark);
      leg.position.set(lp[0], 0.08, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.022, 8), M.brass);
      fer.position.set(lp[0], 0.011, lp[1]); g.add(fer);
    });
    const body = createRoundedBox(w, h - 0.16, d, 0.018, 0.008, walRich);
    body.position.set(0, 0.16 + (h - 0.16) * 0.5, 0); g.add(body);
    const top = createRoundedBox(w + 0.04, 0.040, d + 0.04, 0.015, 0.008, walDark);
    top.position.y = h; g.add(top);

    [-0.51, 0.0, 0.51].forEach(dx => {
      const drw = createRoundedBox(0.48, 0.15, 0.024, 0.008, 0.004, walRich);
      drw.position.set(dx, 0.72, d * 0.5 + 0.005); g.add(drw);
      const pull = createRoundedBox(0.12, 0.016, 0.022, 0.005, 0.003, M.brass);
      pull.position.set(dx, 0.72, d * 0.5 + 0.022); g.add(pull);
    });
    [-0.39, 0.39].forEach(dx => {
      [0.30, 0.51].forEach(dy => {
        const drw = createRoundedBox(0.75, 0.185, 0.024, 0.008, 0.004, walRich);
        drw.position.set(dx, dy, d * 0.5 + 0.005); g.add(drw);
        const pull = createRoundedBox(0.16, 0.016, 0.022, 0.005, 0.003, M.brass);
        pull.position.set(dx, dy, d * 0.5 + 0.022); g.add(pull);
      });
    });

    [[-0.58, 0.22, '#4f7c62'], [-0.52, 0.24, '#c86b52'], [-0.46, 0.20, '#5c7c99'], [-0.40, 0.23, '#d8a64c']].forEach(bk => {
      const b = tintMesh(createRoundedBox(0.046, bk[1], 0.18, 0.005, 0.003, sharedBookMat), bk[2]);
      b.position.set(bk[0], h + 0.02 + bk[1] * 0.5, 0.02); g.add(b);
    });
    const vasePts = [
      new THREE.Vector2(0, 0), new THREE.Vector2(0.06, 0), new THREE.Vector2(0.11, 0.10),
      new THREE.Vector2(0.095, 0.20), new THREE.Vector2(0.048, 0.27), new THREE.Vector2(0.060, 0.30)
    ];
    const vase = tintMesh(new THREE.Mesh(new THREE.LatheGeometry(vasePts, 16), sharedCeramicMat), '#eadfce');
    vase.position.set(0.46, h + 0.02, -0.02); vase.castShadow = true; vase.receiveShadow = true; g.add(vase);
    const vBand = tintMesh(new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 6, 16), sharedCeramicMat), '#9b6d52');
    vBand.rotation.x = Math.PI / 2; vBand.position.set(0.46, h + 0.16, -0.02); vBand.castShadow = true; vBand.receiveShadow = true; g.add(vBand);
    [-0.26, -0.08, 0.12, 0.28].forEach(ang => {
      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.34, 5), walDark);
      twig.position.set(0.46 + Math.sin(ang) * 0.06, h + 0.42, -0.02 + Math.cos(ang) * 0.03);
      twig.rotation.z = -ang; g.add(twig);
    });
    return g;
  };

  // 11.3 Tall 4-Drawer Walnut Vanity Chest w/ Tilt Mirror, Perfume Bottles, Jewelry & Macrame Wall Hangings!
  F.buildParentsVanityChest = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const walRich = LS.makeSurfaceMat(getOakTex('warm'), { color: 0x7a4a28, roughness: 0.56 });
    const walDark = LS.makeToonMat(0x52301a, { roughness: 0.54 });
    const w = 1.12, h = 1.06, d = 0.50;

    g.add(makeContactShadow(w + 0.22, d + 0.22, 0.004, false));

    [[-0.48, -0.18], [0.48, -0.18], [-0.48, 0.18], [0.48, 0.18]].forEach(lp => {
      const leg = createTaperedLeg(0.14, 0.026, 0.017, walDark);
      leg.position.set(lp[0], 0.07, lp[1]); g.add(leg);
      const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.020, 8), M.brass);
      fer.position.set(lp[0], 0.010, lp[1]); g.add(fer);
    });
    const body = createRoundedBox(w, h - 0.14, d, 0.018, 0.008, walRich);
    body.position.set(0, 0.14 + (h - 0.14) * 0.5, 0); g.add(body);
    const top = createRoundedBox(w + 0.04, 0.040, d + 0.04, 0.015, 0.008, walDark);
    top.position.y = h; g.add(top);

    [-0.25, 0.25].forEach(dx => {
      const drw = createRoundedBox(0.48, 0.16, 0.024, 0.008, 0.004, walRich);
      drw.position.set(dx, 0.92, d * 0.5 + 0.005); g.add(drw);
    });
    [0.27, 0.48, 0.69].forEach(dy => {
      const drw = createRoundedBox(1.00, 0.18, 0.024, 0.008, 0.004, walRich);
      drw.position.set(0, dy, d * 0.5 + 0.005); g.add(drw);
      const groove = createRoundedBox(0.24, 0.016, 0.018, 0.004, 0.002, walDark);
      groove.position.set(0, dy + 0.04, d * 0.5 + 0.018); g.add(groove);
    });

    const mirStand = createRoundedBox(0.32, 0.036, 0.14, 0.010, 0.004, walDark);
    mirStand.position.set(-0.28, h + 0.036, -0.06); g.add(mirStand);
    const mirFrame = createRoundedBox(0.30, 0.38, 0.028, 0.016, 0.006, walRich);
    mirFrame.position.set(-0.28, h + 0.24, -0.07); mirFrame.rotation.x = -0.14; g.add(mirFrame);
    const mirGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), LS.makeToonMat(0xdcf0f9, { roughness: 0.12, metalness: 0.36 }));
    mirGlass.position.set(-0.28, h + 0.24, -0.052); mirGlass.rotation.x = -0.14; g.add(mirGlass);

    const tray = createRoundedBox(0.22, 0.024, 0.16, 0.012, 0.004, M.oakLight);
    tray.position.set(0.02, h + 0.030, 0.08); g.add(tray);
    [[0.08, -0.08, 0xd8a8d8, 0.11], [0.18, -0.06, 0xf2c879, 0.085], [0.26, -0.10, 0xe89ca8, 0.095]].forEach(pf => {
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, pf[3], 10), LS.makeToonMat(pf[2], { roughness: 0.24 }));
      bot.position.set(pf[0], h + 0.02 + pf[3] * 0.5, pf[1]); g.add(bot);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.016, 7, 6), M.brass);
      cap.position.set(pf[0], h + 0.02 + pf[3] + 0.014, pf[1]); g.add(cap);
    });
    const smallPlant = buildTerracottaHerbPot(1.05, 0x4b9448, 0);
    smallPlant.position.set(0.38, h + 0.02, 0.02); g.add(smallPlant);

    [-0.18, 0.24].forEach((mx, mi) => {
      const dowel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.30, 7), M.oakWarm);
      dowel.rotation.z = Math.PI / 2;
      dowel.position.set(mx, h + 0.92, -d * 0.5 + 0.01); g.add(dowel);
      const cloth = createRoundedBox(0.24, 0.30, 0.014, 0.006, 0.003, LS.makeToonMat(mi === 0 ? 0xe5d4bc : 0xdcb488));
      cloth.position.set(mx, h + 0.76, -d * 0.5 + 0.01); g.add(cloth);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.018), LS.makeToonMat(mi === 0 ? 0xc27b5b : 0x7b967c));
      stripe.position.set(mx, h + 0.78, -d * 0.5 + 0.012); g.add(stripe);
    });
    return g;
  };

  // 11.4 Full-Length Leaning Walnut Floor Mirror + Woven Blanket Basket!
  F.buildParentsFloorMirrorAndBasket = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const walRich = LS.makeSurfaceMat(getOakTex('warm'), { color: 0x7a4a28, roughness: 0.54 });
    const frame = createRoundedBox(0.64, 1.78, 0.048, 0.020, 0.008, walRich);
    frame.position.set(0, 0.89, 0); frame.rotation.x = -0.14; g.add(frame);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.66), LS.makeToonMat(0xdcf1fa, { roughness: 0.10, metalness: 0.42 }));
    glass.position.set(0, 0.89, 0.028); glass.rotation.x = -0.14; g.add(glass);
    const easel = createRoundedBox(0.46, 1.32, 0.036, 0.010, 0.004, walRich);
    easel.position.set(0, 0.64, -0.28); easel.rotation.x = 0.24; g.add(easel);

    const rattanMat = texCache.rattanBasketMat || (texCache.rattanBasketMat = LS.makeSurfaceMat(getWovenRattanTex()));
    const bask = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.36, 16), rattanMat);
    bask.position.set(0.52, 0.18, 0.12); bask.castShadow = true; g.add(bask);
    const bl1 = createSculptedPillow(0.32, 0.16, 0.26, LS.makeToonMat(0xc8744a), 1.2);
    bl1.position.set(0.50, 0.36, 0.10); g.add(bl1);
    const bl2 = createSculptedPillow(0.28, 0.14, 0.24, LS.makeToonMat(0xf2e4cc), 2.8);
    bl2.position.set(0.56, 0.34, 0.18); bl2.rotation.z = -0.35; g.add(bl2);
    return g;
  };

  // 11.5 Cozy Parents' Reading Nook: Wooden Armchair w/ Boho Pillow + Tree-Stump Side Table w/ Book & Mug!
  F.buildParentsReadingNook = function () {
    const g = new THREE.Group();
    const M = makeKitchenOakMats();
    const sharedBookMat = getSharedBookMat();
    const sharedCeramicMat = getSharedCeramicMat();
    const chairSh = makeContactShadow(1.38, 1.05, 0.004, false);
    chairSh.position.set(0.24, 0.004, 0.04); g.add(chairSh);

    const chair = F.buildWoodenArmchair(0xebdfc8);
    g.add(chair);
    const bohoPil = createSculptedPillow(0.42, 0.30, 0.14, LS.makeToonMat(0xc46b45), 3.3);
    bohoPil.position.set(0, 0.62, -0.06); bohoPil.rotation.x = 0.12; g.add(bohoPil);

    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.50, 12), M.oakLight);
    stump.position.set(0.62, 0.25, 0.08); stump.castShadow = true; g.add(stump);
    const bk = tintMesh(createRoundedBox(0.22, 0.036, 0.16, 0.006, 0.003, sharedBookMat), '#6e8554');
    bk.position.set(0.58, 0.52, 0.12); bk.rotation.y = 0.28; g.add(bk);
    const mug = tintMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.040, 0.085, 10), sharedCeramicMat), '#f8efe2');
    mug.position.set(0.70, 0.54, -0.02); mug.castShadow = true; mug.receiveShadow = true; g.add(mug);
    return g;
  };

  // 11.6 Fringed Sand & Terracotta Kilim Rug w/ Curled-Up Sleeping Brown Tabby Cat & Contact Shadow!
  F.buildParentsKilimRugWithCat = function () {
    const g = new THREE.Group();
    const fab = getGreyLinenFabricTextures();
    g.add(makeContactShadow(3.42, 2.36, 0.004, false));
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 2.15),
      LS.makeStylizedPBRMat(0xffffff, { map: getParentsKilimRugTex(), bumpMap: fab.bumpMap, bumpScale: 0.015, roughness: 0.92 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.015;
    rug.receiveShadow = true;
    g.add(rug);

    // Curled-Up Sleeping Grey-Brown Tabby Cat peacefully napping on the Kilim Rug!
    const catG = new THREE.Group();
    catG.position.set(0.10, 0.02, 0.18);
    const fur = LS.makeToonMat(0x9a8470, { roughness: 0.85 });
    const stripe = LS.makeToonMat(0x5c4c3e, { roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), fur);
    body.scale.set(1.24, 0.60, 1.0); body.position.set(0, 0.105, 0); body.castShadow = true; catG.add(body);
    [-0.07, 0.0, 0.07].forEach(sx => {
      const st = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), stripe);
      st.scale.set(0.42, 0.72, 1.80); st.position.set(sx, 0.168, 0); catG.add(st);
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), fur);
    head.position.set(0.18, 0.105, 0.07); catG.add(head);
    [[-0.04, 0.05], [0.05, 0.02]].forEach(ep => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.068, 4), fur);
      ear.position.set(0.17 + ep[0], 0.20, 0.05 + ep[1]); catG.add(ear);
    });
    const tailC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.20, 0.07, -0.02),
      new THREE.Vector3(-0.22, 0.06, 0.15),
      new THREE.Vector3(-0.04, 0.055, 0.22),
      new THREE.Vector3(0.12, 0.055, 0.19)
    ]);
    catG.add(new THREE.Mesh(new THREE.TubeGeometry(tailC, 12, 0.030, 7, false), stripe));
    g.add(catG);
    return g;
  };

  // 11.7 Lush Glossy Potted Rubber Plant in Terracotta Planter (Bottom-Left of Parents' Sheet!)
  F.buildRubberPlant = function () {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.30, 14), LS.makeToonMat(0xc46845, { roughness: 0.82 }));
    pot.position.y = 0.15; pot.castShadow = true; g.add(pot);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.18, 0.045, 14), LS.makeToonMat(0xc46845, { roughness: 0.82 }));
    rim.position.y = 0.29; g.add(rim);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.72, 7), LS.makeToonMat(0x4b3b2a));
    stem.position.y = 0.62; g.add(stem);
    const leafMat = LS.makeToonMat(0x2d5e38, { roughness: 0.38 });
    for (let i = 0; i < 9; i++) {
      const a = i * 1.15;
      const y = 0.44 + i * 0.072;
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 9, 6), leafMat);
      lf.scale.set(1.45, 0.16, 0.82);
      lf.position.set(Math.cos(a) * 0.15, y, Math.sin(a) * 0.15);
      lf.rotation.y = -a; lf.rotation.z = 0.28;
      lf.castShadow = true; g.add(lf);
    }
    return g;
  };

  // 12. TWO FRINGED ANATOLIAN KILIM CARPETS FOR THE OUTSIDE BALCONY AREA
  //     (Terracotta/Slate-Blue/Cream & Sage-Green/Sky-Blue/Cream!)
  F.createBalconyKilimTex = function (variant) {
    const key = variant === 'sage' ? 'balconyKilimSage' : 'balconyKilimTerra';
    if (texCache[key]) return texCache[key];

    const pal = variant === 'sage'
      ? {
          outerTrim: '#6f8572',
          outerBand: '#e4ded0',
          innerBand: '#8fa990',
          creamField: '#e6dfd0',
          zigBand: '#839fb4',
          mainField: '#88a388',
          mainMotif: '#839fb4',
          accentDark: '#536858',
          accentLight: '#efe9da',
          centerCore: '#7e9b80',
          outline: '#4c5b50',
          fringe: '#ebe4d6'
        }
      : {
          outerTrim: '#8b4333',
          outerBand: '#e1ccb0',
          innerBand: '#a34d39',
          creamField: '#e3d0b5',
          zigBand: '#394f63',
          mainField: '#a24a37',
          mainMotif: '#394f63',
          accentDark: '#472a22',
          accentLight: '#efe1c9',
          centerCore: '#d2864b',
          outline: '#422821',
          fringe: '#ece0cb'
        };

    const W = 1024, H = 682;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // 1. Hand-knotted Cream Fringe Tassels along the two short ends (transparent gaps!)
    for (let y = 30; y < H - 30; y += 9) {
      const wobble = Math.sin(y * 0.27) * 5;
      const len = 26 + ((y * 13) % 7);
      ctx.strokeStyle = pal.outline;
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(32 - len, y + wobble * 0.35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - 32, y); ctx.lineTo(W - 32 + len, y - wobble * 0.35); ctx.stroke();
      ctx.strokeStyle = pal.fringe;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(32 - len + 1, y + wobble * 0.35); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - 32, y); ctx.lineTo(W - 32 + len - 1, y - wobble * 0.35); ctx.stroke();
    }

    // 2. Rug Body + Outer Selvedge & Botanical/Geometric Guard Borders
    const rx = 30, ry = 18, rw = W - 60, rh = H - 36;
    ctx.fillStyle = pal.outerTrim;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 4;
    ctx.strokeRect(rx, ry, rw, rh);

    // Outer cream geometric floral scroll border
    ctx.fillStyle = pal.outerBand;
    ctx.fillRect(rx + 18, ry + 18, rw - 36, rh - 36);
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(rx + 18, ry + 18, rw - 36, rh - 36);

    function drawRosette(cx, cy, r) {
      ctx.fillStyle = pal.mainMotif;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = pal.innerBand;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.centerCore;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    function drawLeafMotif(cx, cy, rot) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = pal.innerBand;
      ctx.beginPath();
      ctx.moveTo(-18, 0); ctx.lineTo(-4, -10); ctx.lineTo(18, -3); ctx.lineTo(6, 10);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Populate top/bottom & left/right border band with alternating rosettes & vine motifs
    for (let x = rx + 62; x <= W - rx - 62; x += 68) {
      const idx = Math.round(x / 68);
      [ry + 44, H - ry - 44].forEach(by => {
        if (idx % 2 === 0) drawRosette(x, by, 14);
        else drawLeafMotif(x, by, (idx % 4 === 1) ? 0.2 : -0.2);
      });
    }
    for (let y = ry + 100; y <= H - ry - 100; y += 68) {
      const idx = Math.round(y / 68);
      [rx + 44, W - rx - 44].forEach(bx => {
        if (idx % 2 === 0) drawRosette(bx, y, 13);
        else drawLeafMotif(bx, y, Math.PI / 2);
      });
    }

    // Inner double pin-stripe frame
    ctx.strokeStyle = pal.innerBand; ctx.lineWidth = 6;
    ctx.strokeRect(rx + 68, ry + 68, rw - 136, rh - 136);
    ctx.strokeStyle = pal.outline; ctx.lineWidth = 2;
    ctx.strokeRect(rx + 74, ry + 74, rw - 148, rh - 148);

    // 3. Warm Cream Spandrel Field
    const fx = rx + 76, fy = ry + 76, fw = rw - 152, fh = rh - 152;
    ctx.fillStyle = pal.creamField;
    ctx.fillRect(fx, fy, fw, fh);

    // Corner stepped chevron accents (matching the 4 corners of both reference rugs)
    [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]].forEach(cr => {
      const [cx, cy, sx, sy] = cr;
      ctx.fillStyle = pal.mainField;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sx * 92, cy); ctx.lineTo(cx, cy + sy * 82); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.mainMotif;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sx * 58, cy); ctx.lineTo(cx, cy + sy * 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.creamField;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sx * 28, cy); ctx.lineTo(cx, cy + sy * 24); ctx.closePath(); ctx.fill();
    });

    // 4. Stepped / Zig-Zag Anatolian Hexagonal Field
    const cx = W / 2, cy = H / 2;
    function drawZigHex(scaleX, scaleY, fillCol, strokeCol, lw) {
      ctx.beginPath();
      const steps = 18;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = (cx - 190 * scaleX) + t * (380 * scaleX);
        const zig = (i % 2 === 0 ? -9 : 9) * scaleY;
        pts.push([x, cy - 175 * scaleY + zig]);
      }
      pts.push([cx + 305 * scaleX, cy]);
      for (let i = steps; i >= 0; i--) {
        const t = i / steps;
        const x = (cx - 190 * scaleX) + t * (380 * scaleX);
        const zig = (i % 2 === 0 ? 9 : -9) * scaleY;
        pts.push([x, cy + 175 * scaleY + zig]);
      }
      pts.push([cx - 305 * scaleX, cy]);
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.closePath();
      if (fillCol) { ctx.fillStyle = fillCol; ctx.fill(); }
      if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = lw || 3; ctx.stroke(); }
    }

    if (variant === 'sage') {
      // Sage rug shows a prominent dusty-blue zig-zag frame around the sage field!
      drawZigHex(1.03, 1.03, pal.zigBand, pal.outline, 3.5);
      drawZigHex(0.84, 0.84, pal.mainField, pal.outline, 3);
    } else {
      drawZigHex(1.0, 1.0, pal.mainField, pal.outline, 4);
      drawZigHex(0.94, 0.92, null, pal.accentLight, 2);
    }

    // Soft painterly watercolor weave mottling + subtle horizontal yarn grain
    ctx.fillStyle = 'rgba(255, 250, 240, 0.09)';
    for (let y = ry + 12; y < H - ry - 12; y += 7) {
      ctx.fillRect(rx + 12, y, rw - 24, 2);
    }

    // 5. Two End Latch-Hook Diamond Finials flanking the center medallion
    [-195, 195].forEach(dx => {
      const fx0 = cx + dx;
      ctx.fillStyle = pal.mainMotif;
      ctx.beginPath();
      ctx.moveTo(fx0, cy - 38); ctx.lineTo(fx0 + 48, cy); ctx.lineTo(fx0, cy + 38); ctx.lineTo(fx0 - 48, cy);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.outline; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = pal.accentLight;
      ctx.beginPath();
      ctx.moveTo(fx0, cy - 19); ctx.lineTo(fx0 + 24, cy); ctx.lineTo(fx0, cy + 19); ctx.lineTo(fx0 - 24, cy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.centerCore;
      ctx.beginPath();
      ctx.moveTo(fx0, cy - 9); ctx.lineTo(fx0 + 12, cy); ctx.lineTo(fx0, cy + 9); ctx.lineTo(fx0 - 12, cy);
      ctx.closePath(); ctx.fill();
    });

    // 6. Central Geometric Stepped Quatrefoil / Star Medallion
    function drawSteppedCross(rxC, ryC, fillCol, strokeCol) {
      ctx.beginPath();
      const sPts = [
        [0, -1], [0.22, -0.78], [0.58, -0.78], [0.58, -0.42], [1, 0],
        [0.58, 0.42], [0.58, 0.78], [0.22, 0.78], [0, 1],
        [-0.22, 0.78], [-0.58, 0.78], [-0.58, 0.42], [-1, 0],
        [-0.58, -0.42], [-0.58, -0.78], [-0.22, -0.78]
      ];
      sPts.forEach((pt, idx) => {
        const px = cx + pt[0] * rxC, py = cy + pt[1] * ryC;
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = fillCol; ctx.fill();
      if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 3; ctx.stroke(); }
    }
    if (variant === 'sage') {
      drawSteppedCross(145, 110, pal.mainMotif, pal.outline);
      drawSteppedCross(98, 74, pal.accentLight, pal.outline);
      drawSteppedCross(56, 42, pal.centerCore, pal.outline);
    } else {
      drawSteppedCross(142, 108, pal.accentLight, pal.outline);
      drawSteppedCross(94, 72, pal.mainField, pal.outline);
      drawSteppedCross(54, 42, pal.mainMotif, pal.outline);
      drawSteppedCross(26, 20, pal.centerCore, null);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = LS.maxAnisotropy || 8;
    texCache[key] = tex;
    return tex;
  };

  F.buildBalconyKilimRug = function (variant, width, depth) {
    const g = new THREE.Group();
    const w = width || 2.35;
    const d = depth || 1.72;
    const tex = F.createBalconyKilimTex(variant);
    const fab = getGreyLinenFabricTextures();
    const isSage = variant === 'sage';

    const sharedWovenMat = texCache.sharedKilimWovenMat || (texCache.sharedKilimWovenMat = LS.makeStylizedPBRMat(0xffffff, {
      map: fab.map,
      bumpMap: fab.bumpMap,
      bumpScale: 0.014,
      roughnessMap: fab.roughnessMap,
      vertexColors: true,
      roughness: 0.93
    }));

    // 1. Soft Floor Contact Shadow anchoring the rug to the hardwood planks
    g.add(makeContactShadow(w + 0.22, d + 0.22, 0.004, false));

    // 2. Low-profile Beveled Woven Rug Backing Pad (gives physical thickness + soft rounded perimeter!)
    const pad = tintMesh(createRoundedBox(w * 0.90, 0.012, d * 0.96, 0.04, 0.005, sharedWovenMat), isSage ? '#d8dfd4' : '#dfd3c4');
    pad.position.y = 0.008; pad.castShadow = false; pad.receiveShadow = true;
    g.add(pad);

    // 3. Textured Hand-Painted Kilim Surface (map + woven bump/roughness relief!)
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      LS.makeStylizedPBRMat(0xffffff, {
        map: tex,
        bumpMap: fab.bumpMap,
        bumpScale: 0.016,
        roughness: 0.92,
        transparent: true,
        alphaTest: 0.25
      })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.0155;
    rug.receiveShadow = true;
    g.add(rug);

    // 4. Four Soft Sewn Woven Fabric Edge Trim Borders
    const trimCol = isSage ? '#627c7a' : '#b3523d';
    const innerW = w * 0.89, innerD = d * 0.96;
    [-innerD * 0.5, innerD * 0.5].forEach(ez => {
      const tb = tintMesh(createRoundedBox(innerW, 0.011, 0.032, 0.010, 0.004, sharedWovenMat), trimCol);
      tb.position.set(0, 0.010, ez); tb.castShadow = false; tb.receiveShadow = true; g.add(tb);
    });
    [-innerW * 0.5, innerW * 0.5].forEach(ex => {
      const lr = tintMesh(createRoundedBox(0.032, 0.011, innerD, 0.010, 0.004, sharedWovenMat), trimCol);
      lr.position.set(ex, 0.010, 0); lr.castShadow = false; lr.receiveShadow = true; g.add(lr);
    });

    // 5. Twelve Braided Cream Cotton Fringe Tassel Clusters along Both Ends
    const fringeSpan = innerD * 0.86;
    for (let side = -1; side <= 1; side += 2) {
      for (let ti = 0; ti < 6; ti++) {
        const tz = -fringeSpan * 0.5 + (ti / 5) * fringeSpan;
        const tassel = tintMesh(createRoundedBox(0.095, 0.007, 0.052, 0.008, 0.002, sharedWovenMat), '#efe5d2');
        tassel.position.set(side * (innerW * 0.5 + 0.045), 0.007, tz);
        tassel.rotation.y = ((ti % 3) - 1) * 0.04;
        tassel.castShadow = false; tassel.receiveShadow = true;
        g.add(tassel);
      }
    }
    return g;
  };
})(window.LailaSalma);
