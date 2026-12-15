window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  function safeRun(name, fn) {
    try { fn(); } catch (e) { console.error('[Home:' + name + ']', e); }
  }

  // Helper: Detailed Ghibli Wooden Park Bench (wood-grain slats, backrest, cast-iron armrests & ink outlines!)
  function createParkBench(woodHex, ironHex) {
    const g = new THREE.Group();
    const woodTex = (LS.ghibli && LS.ghibli.getPaintedTex) ? LS.ghibli.getPaintedTex('woodFloor', 1.4, 0.5) : null;
    const wood = LS.makeStylizedPBRMat(woodHex || 0xb67b4d, woodTex ? { map: woodTex, microKind: 'wood', roughness: 0.54 } : { microKind: 'wood', roughness: 0.54 });
    const iron = LS.makeStylizedPBRMat(ironHex || 0x2c363f, { roughness: 0.42, metalness: 0.45 });
    const addOut = (LS.ghibli && LS.ghibli.addInkOutline) ? LS.ghibli.addInkOutline : function () {};
    // Seat slats
    [-0.14, 0.04, 0.22].forEach(z => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.065, 0.14), wood);
      slat.position.set(0, 0.48, z);
      slat.castShadow = true; slat.receiveShadow = true;
      addOut(slat, 0.015);
      g.add(slat);
    });
    // Backrest slats (at local -Z so sitting front faces +Z!)
    [0.68, 0.86].forEach(y => {
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.135, 0.06), wood);
      back.position.set(0, y, -0.26);
      back.rotation.x = -0.16;
      back.castShadow = true;
      addOut(back, 0.015);
      g.add(back);
    });
    // Cast-iron side legs & armrests
    [-0.92, 0.92].forEach(x => {
      const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), iron);
      legF.position.set(x, 0.24, 0.22); legF.castShadow = true; g.add(legF);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.94, 0.08), iron);
      legB.position.set(x, 0.47, -0.24); legB.castShadow = true; g.add(legB);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.56), iron);
      arm.position.set(x, 0.67, 0.0); arm.castShadow = true; g.add(arm);
    });
    return g;
  }

  // Helper: Vintage Ghibli Cast-Iron Street Lamp (0 extra WebGL lights — emissive globe + halo)
  function createStreetLamp() {
    const g = new THREE.Group();
    const iron = LS.makeToonMat(0x28363d);
    const gold = LS.makeToonMat(0xd4a359);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.65, 8), iron);
    base.position.y = 0.32; base.castShadow = true; g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 3.2, 8), iron);
    pole.position.y = 2.2; pole.castShadow = true; g.add(pole);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.14, 8), gold);
    collar.position.y = 3.72; g.add(collar);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), LS.makeEmissiveMat(0xfff4cf, 0xffd57a, 0.9));
    globe.position.y = 4.0; g.add(globe);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 8), iron);
    cap.position.y = 4.30; g.add(cap);
    if (LS.createGlowSprite) {
      const halo = LS.createGlowSprite(0xffe094, 1.55);
      halo.position.y = 4.0;
      g.add(halo);
    }
    return g;
  }

  // Helper: Hand-Painted Studio Ghibli Stone & Terracotta Flower Planter (zero sphere blobs!)
  function createFlowerPlanter(w, d, flowerColors) {
    const g = new THREE.Group();
    const plasterTex = (LS.ghibli && LS.ghibli.getPaintedTex) ? LS.ghibli.getPaintedTex('plaster', 1.4, 0.6) : null;
    const stone = LS.makeToonMat(0xe5dac8, plasterTex ? { map: plasterTex } : {});
    const rimMat = LS.makeToonMat(0xd4c3ab);
    const soil = LS.makeToonMat(0x4b3322);
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, d), stone);
    box.position.y = 0.18; box.castShadow = true; box.receiveShadow = true; g.add(box);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.10, 0.07, d + 0.10), rimMat);
    rim.position.y = 0.37; g.add(rim);
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.06, d - 0.16), soil);
    dirt.position.y = 0.375; g.add(dirt);
    if (LS.ghibli && LS.ghibli.populateFlowerbox) {
      LS.ghibli.populateFlowerbox(g, w, 0.39, 0, Math.max(3, Math.round(w * 2.1)));
    }
    return g;
  }

  // Helper: Hand-Painted Studio Ghibli Potted Lemon / Flowering Tree for Entrances & Patios
  function createPottedTree(potHex, leafHex, fruitHex) {
    if (LS.ghibli && LS.ghibli.buildPaintedPottedPlant) {
      return LS.ghibli.buildPaintedPottedPlant(fruitHex ? 'lemon' : 'flowers', 1.08, {
        potHex: potHex || 0xc9623f,
        bandHex: 0xe39c72
      });
    }
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.46, 10), LS.makeToonMat(potHex || 0xc66b47));
    pot.position.y = 0.23; pot.castShadow = true; g.add(pot);
    return g;
  }

  // Helper: Detailed Ghibli Window with Molded Lintel, Sill Corbels & Louvered Shutters
  function createDetailedWindow(w, h, winMat, frameMat, shutterHex) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, h + 0.28, 0.17), frameMat);
    frame.position.z = -0.07; // v2: set back behind the pane so the glass never z-fights with the frame slab (was horizontal banding)
    g.add(frame);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.13, 0.26), frameMat);
    lintel.position.set(0, h * 0.5 + 0.16, 0.05);
    g.add(lintel);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.19), winMat);
    glass.castShadow = false; glass.receiveShadow = false; // v2: no shadow-map banding across the pane
    g.add(glass);
    // Cross mullions
    const mV = new THREE.Mesh(new THREE.BoxGeometry(0.07, h + 0.04, 0.22), frameMat);
    g.add(mV);
    const mH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, 0.22), frameMat);
    mH.position.y = 0.08; g.add(mH);
    // v2: slim inner sash border so the glass reads as framed panes
    [[0, h * 0.5 - 0.025, w + 0.04, 0.07], [0, -h * 0.5 + 0.025, w + 0.04, 0.07]].forEach(b => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(b[2], b[3], 0.23), frameMat);
      bar.position.set(b[0], b[1], 0.01); g.add(bar);
    });
    [-1, 1].forEach(sx => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.23), frameMat);
      bar.position.set(sx * (w * 0.5 - 0.02), 0, 0.01); g.add(bar);
    });
    // Sill ledge & sculpted support corbels
    const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.44, 0.12, 0.36), frameMat);
    sill.position.set(0, -h * 0.5 - 0.12, 0.09); g.add(sill);
    [-w * 0.34, w * 0.34].forEach(cx => {
      const corb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.22), frameMat);
      corb.position.set(cx, -h * 0.5 - 0.23, 0.06);
      g.add(corb);
    });
    // Louvered wooden shutters on both sides
    if (shutterHex) {
      const shMat = LS.makeToonMat(shutterHex);
      const sw = Math.min(0.55, w * 0.34);
      [-1, 1].forEach(side => {
        const sx = side * (w * 0.5 + sw * 0.5 + 0.16);
        const sh = new THREE.Mesh(new THREE.BoxGeometry(sw, h + 0.12, 0.08), shMat);
        sh.position.set(sx, 0, 0.06);
        g.add(sh);
        [-h * 0.26, 0, h * 0.26].forEach(ly => {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.78, 0.055, 0.105), shMat);
          slat.position.set(sx, ly, 0.065);
          g.add(slat);
        });
      });
    }
    return g;
  }

  // Helper: Terracotta or Painted Window Flower Box with Foliage & Blooms
  function createWindowFlowerBox(w, bloomColors) {
    const g = new THREE.Group();
    const boxMat = LS.makeStylizedPBRMat(0xc46b47, { microKind: 'stucco', roughness: 0.78 });
    const trimMat = LS.makeToonMat(0xd67c56);
    const soilMat = LS.makeToonMat(0x523724);
    const leafMat = LS.makeToonMat(0x4b944e);
    const planter = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.34), boxMat);
    planter.position.y = 0.12; planter.castShadow = true; g.add(planter);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.06, 0.38), trimMat);
    rim.position.y = 0.25; g.add(rim);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.05, 0.26), soilMat);
    soil.position.y = 0.24; g.add(soil);
    const cols = bloomColors || [0xff7aa2, 0xffd166, 0xffffff];
    const cnt = Math.max(3, Math.round(w / 0.36));
    for (let i = 0; i < cnt; i++) {
      const fx = -w * 0.38 + (i / Math.max(1, cnt - 1)) * (w * 0.76);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), leafMat);
      bush.position.set(fx, 0.32, 0.02); g.add(bush);
      const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), LS.makeToonMat(cols[i % cols.length]));
      fl.position.set(fx + (i % 2 === 0 ? 0.04 : -0.04), 0.42, 0.06); g.add(fl);
    }
    return g;
  }

  // Helper: Cute Ghibli Pastel Neighborhood Car (parked cleanly along curbs)
  function createGhibliCar(bodyHex, roofHex) {
    const g = new THREE.Group();
    const bodyMat = LS.makeToonMat(bodyHex || 0x72b6c8);
    const roofMat = LS.makeToonMat(roofHex || 0xfff8eb);
    const glassMat = LS.makeToonMat(0xb8e6ff);
    const tireMat = LS.makeToonMat(0x282c34);
    const chromeMat = LS.makeToonMat(0xe8e4dc);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 3.65), bodyMat);
    chassis.position.y = 0.56; chassis.castShadow = true; g.add(chassis);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 1.95), roofMat);
    cabin.position.set(0, 1.10, -0.15); cabin.castShadow = true; g.add(cabin);
    const winF = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.40, 2.0), glassMat);
    winF.position.set(0, 1.08, -0.15); g.add(winF);
    const winS = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.38, 1.65), glassMat);
    winS.position.set(0, 1.08, -0.15); g.add(winS);
    // Cute round headlights & bumpers
    [-0.58, 0.58].forEach(hx => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), LS.makeEmissiveMat(0xfff7cc, 0xffe484, 0.6));
      hl.position.set(hx, 0.62, 1.82); g.add(hl);
      const tl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), LS.makeToonMat(0xe63946));
      tl.position.set(hx, 0.62, -1.82); g.add(tl);
    });
    const bumpF = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.18), chromeMat);
    bumpF.position.set(0, 0.34, 1.84); g.add(bumpF);
    const bumpB = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.18), chromeMat);
    bumpB.position.set(0, 0.34, -1.84); g.add(bumpB);
    // 4 wheels
    [[-0.86, 1.12], [0.86, 1.12], [-0.86, -1.12], [0.86, -1.12]].forEach(wp => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wp[0], 0.32, wp[1]); g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 8), chromeMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wp[0], 0.32, wp[1]); g.add(hub);
    });
    return g;
  }

  // Helper: Procedural Spoked Wheel Texture + Ghibli Home Bicycle Builder (used by Laila & Salma in Home Town)
  let _wheelSpokeTex = null;
  function getWheelSpokeTex() {
    if (_wheelSpokeTex) return _wheelSpokeTex;
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.lineTo(64 + Math.cos(a) * 55, 64 + Math.sin(a) * 55);
      ctx.stroke();
    }
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(64, 64, 8, 0, Math.PI * 2); ctx.fill();
    _wheelSpokeTex = new THREE.CanvasTexture(c);
    _wheelSpokeTex.encoding = THREE.sRGBEncoding;
    return _wheelSpokeTex;
  }

  function mergePartsSimple(parts) {
    const nonIdx = parts.map(p => {
      const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx || 0, p.ry || 0, p.rz || 0));
      m.compose(new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0), q, new THREE.Vector3(p.sx || 1, p.sy || 1, p.sz || 1));
      g.applyMatrix4(m);
      return g;
    });
    let totalVerts = 0;
    nonIdx.forEach(g => { totalVerts += g.attributes.position.count; });
    const pos = new Float32Array(totalVerts * 3);
    const norm = new Float32Array(totalVerts * 3);
    const uv = new Float32Array(totalVerts * 2);
    let vOff = 0;
    nonIdx.forEach(g => {
      const pAttr = g.attributes.position;
      const nAttr = g.attributes.normal;
      const uAttr = g.attributes.uv;
      pos.set(pAttr.array, vOff * 3);
      if (nAttr) norm.set(nAttr.array, vOff * 3);
      if (uAttr) uv.set(uAttr.array, vOff * 2);
      vOff += pAttr.count;
      g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return out;
  }

  LS.createHomeBike = function (frameHex, bikeScale) {
    const s = bikeScale || 0.96;
    const g = new THREE.Group();
    const inner = new THREE.Group();
    inner.scale.setScalar(s);
    g.add(inner);

    const tireMat = LS.makeStylizedPBRMat(0x25282e, { roughness: 0.78 });
    const frameMat = LS.makeStylizedPBRMat(frameHex || 0xf59e0b, { roughness: 0.42, metalness: 0.25 });
    const chromeMat = LS.makeStylizedPBRMat(0xdce2ea, { roughness: 0.25, metalness: 0.72 });
    const warmMat = LS.makeStylizedPBRMat(0x7c4a26, { roughness: 0.65 });
    const spokeMat = new THREE.MeshBasicMaterial({ map: getWheelSpokeTex(), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide });

    function makeWheel(wz) {
      const wg = new THREE.Group();
      wg.position.set(0, 0.34, wz);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.036, 8, 18), tireMat);
      tire.rotation.y = Math.PI / 2;
      tire.castShadow = true;
      wg.add(tire);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.285, 16), spokeMat);
      disc.rotation.y = Math.PI / 2;
      wg.add(disc);
      inner.add(wg);
      return wg;
    }

    const frontWheel = makeWheel(0.52);
    const rearWheel = makeWheel(-0.52);

    const frameGeo = mergePartsSimple([
      { geo: new THREE.CylinderGeometry(0.022, 0.022, 0.62, 6), x: 0, y: 0.49, z: 0.14, rx: 1.15 },
      { geo: new THREE.CylinderGeometry(0.022, 0.022, 0.54, 6), x: 0, y: 0.60, z: -0.15, rx: -0.25 },
      { geo: new THREE.CylinderGeometry(0.020, 0.020, 0.48, 6), x: 0, y: 0.71, z: 0.08, rx: 1.48 },
      { geo: new THREE.CylinderGeometry(0.018, 0.018, 0.44, 6), x: 0, y: 0.44, z: -0.35, rx: 1.25 },
      { geo: new THREE.CylinderGeometry(0.022, 0.022, 0.58, 6), x: 0, y: 0.60, z: 0.46, rx: -0.26 }
    ]);
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.castShadow = true;
    inner.add(frameMesh);

    const chromeGeo = mergePartsSimple([
      { geo: new THREE.CylinderGeometry(0.016, 0.016, 0.48, 6), x: 0, y: 0.96, z: 0.34, rz: Math.PI / 2 },
      { geo: new THREE.CylinderGeometry(0.016, 0.016, 0.20, 6), x: 0, y: 0.88, z: 0.38, rx: -0.24 },
      { geo: new THREE.CylinderGeometry(0.016, 0.016, 0.16, 6), x: 0, y: 0.85, z: -0.20, rx: -0.22 },
      { geo: new THREE.BoxGeometry(0.18, 0.025, 0.36), x: 0, y: 0.68, z: -0.50 }
    ]);
    inner.add(new THREE.Mesh(chromeGeo, chromeMat));

    const warmGeo = mergePartsSimple([
      { geo: new THREE.SphereGeometry(0.11, 10, 8), x: 0, y: 0.92, z: -0.22, sx: 0.85, sy: 0.38, sz: 1.3 },
      { geo: new THREE.BoxGeometry(0.30, 0.20, 0.22), x: 0, y: 0.80, z: 0.52 },
      { geo: new THREE.CylinderGeometry(0.022, 0.022, 0.11, 6), x: -0.21, y: 0.96, z: 0.34, rz: Math.PI / 2 },
      { geo: new THREE.CylinderGeometry(0.022, 0.022, 0.11, 6), x: 0.21, y: 0.96, z: 0.34, rz: Math.PI / 2 }
    ]);
    inner.add(new THREE.Mesh(warmGeo, warmMat));

    g.traverse(o => {
      o.userData.dynamic = true;
      o.userData.noBatch = true;
    });
    g.userData = { frontWheel, rearWheel, scale: s, wheelRadius: 0.34 * s, dynamic: true, noBatch: true };
    return g;
  };

  // Helper: Friendly Yellow Neighborhood School Mini-Bus!
  function createSchoolMiniBus() {
    const g = new THREE.Group();
    const yel = LS.makeToonMat(0xf4b942);
    const stripe = LS.makeToonMat(0x233142);
    const glass = LS.makeToonMat(0xa8e0ff);
    const tire = LS.makeToonMat(0x22262e);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.75, 5.2), yel);
    body.position.set(0, 1.25, 0); body.castShadow = true; g.add(body);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 1.25), yel);
    hood.position.set(0, 0.86, 3.05); hood.castShadow = true; g.add(hood);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.16, 5.24), stripe);
    band.position.set(0, 1.05, 0); g.add(band);
    const winSide = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.62, 4.4), glass);
    winSide.position.set(0, 1.62, -0.15); g.add(winSide);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 0.14), glass);
    windshield.position.set(0, 1.62, 2.58); g.add(windshield);
    const stopSign = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 8), LS.makeToonMat(0xd62828));
    stopSign.rotation.x = Math.PI / 2; stopSign.position.set(-1.32, 1.25, 2.15); g.add(stopSign);
    [-0.75, 0.75].forEach(hx => {
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), LS.makeEmissiveMat(0xfff7d6, 0xffe484, 0.7));
      hl.position.set(hx, 0.78, 3.68); g.add(hl);
    });
    [[-1.08, 2.15], [1.08, 2.15], [-1.08, -1.65], [1.08, -1.65]].forEach(wp => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12), tire);
      w.rotation.z = Math.PI / 2; w.position.set(wp[0], 0.42, wp[1]); g.add(w);
    });
    return g;
  }

  // Helper: Cute Swimming Neighborhood Pond Duck
  function createPondDuck(isDuckling) {
    const g = new THREE.Group();
    const s = isDuckling ? 0.56 : 1.0;
    const bodyMat = LS.makeToonMat(isDuckling ? 0xffe066 : 0xfff8eb);
    const headMat = LS.makeToonMat(isDuckling ? 0xffd43b : 0x2a9d8f);
    const beakMat = LS.makeToonMat(0xf48c06);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 10, 8), bodyMat);
    body.scale.set(0.9, 0.75, 1.35); body.position.y = 0.12 * s; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 9, 8), headMat);
    head.position.set(0, 0.30 * s, 0.20 * s); g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055 * s, 0.14 * s, 6), beakMat);
    beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.28 * s, 0.35 * s); g.add(beak);
    return g;
  }

  // Cute Ghibli-style neighborhood puppy builder for Hide-and-Seek
  function createHiddenPuppy(furHex, earHex, collarHex) {
    const g = new THREE.Group();
    const furMat = LS.makeToonMat(furHex || 0xd99b52);
    const earMat = LS.makeToonMat(earHex || 0x8f562b);
    const snoutMat = LS.makeToonMat(0xf7e7ce);
    const noseMat = LS.makeToonMat(0x2b1d17);
    const collarMat = LS.makeToonMat(collarHex || 0xe63946);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), furMat);
    body.scale.set(0.95, 0.85, 1.32);
    body.position.set(0, 0.28, 0);
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), furMat);
    head.position.set(0, 0.50, 0.24);
    head.castShadow = true;
    g.add(head);

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), snoutMat);
    snout.scale.set(1.0, 0.78, 1.1);
    snout.position.set(0, 0.46, 0.39);
    g.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), noseMat);
    nose.position.set(0, 0.49, 0.47);
    g.add(nose);

    [-1, 1].forEach(side => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), noseMat);
      eye.position.set(side * 0.08, 0.54, 0.39);
      g.add(eye);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), earMat);
      ear.scale.set(0.55, 1.35, 0.8);
      ear.position.set(side * 0.19, 0.48, 0.20);
      ear.rotation.z = side * 0.28;
      g.add(ear);
    });

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.39, 0.17);
    g.add(collar);

    [[-0.12, 0.12, 0.16], [0.12, 0.12, 0.16], [-0.12, 0.12, -0.16], [0.12, 0.12, -0.16]].forEach(p => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 8), furMat);
      leg.position.set(p[0], p[1], p[2]);
      leg.castShadow = true;
      g.add(leg);
    });

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.24, 7), earMat);
    tail.position.set(0, 0.38, -0.32);
    tail.rotation.x = -0.65;
    g.add(tail);

    return { root: g, tail: tail };
  }

  // =========================================================================
  // 1. HOME GATED COMMUNITY (home_neighborhood) — HIGH-DETAIL GHIBLI EDITION
  // =========================================================================
  function buildHomeNeighborhood(worldGroup) {
    const HUB = LS.OPEN_HUB_CONFIG || null;
    const D = HUB ? HUB.districts : null;
    const skyRad = (HUB && HUB.fog && HUB.fog.skyDomeRadius) ? HUB.fog.skyDomeRadius : 270;
    const W = {
      id: 'home_neighborhood',
      colliders: [],
      zones: [],
      hiddenAnimals: [],
      skyMesh: null,
      mochiBall: null,
      mochiStartPos: new THREE.Vector3(-4.5, 0, 4.2),
      slideStartPos: new THREE.Vector3(73.5, 1.65, 11.4),
      slideEndPos: new THREE.Vector3(73.5, 0.12, 14.3),
      swingSeatPos: new THREE.Vector3(78.5, 0.55, 12.5),
      hopscotchPos: new THREE.Vector3(69.5, 0.065, 14.2),
      swingPivot: null,
      carouselGroup: null,
      gateArmPivot: null,
      schoolFlag: null,
      fountainDrops: [],
      ovenSmokes: [],
      butterflies: [],
      pondDucks: [],
      skyBirds: [],
      warmWindowMats: [],
      diningConfigs: {
        home_restaurant: {
          lailaSeat: new THREE.Vector3(23.5, 0.18, -8.2),
          salmaSeat: new THREE.Vector3(23.5, 0.18, -9.4),
          lailaDishPos: new THREE.Vector3(24.6, 0.78, -8.2),
          salmaDishPos: new THREE.Vector3(24.6, 0.78, -9.4),
          oishiiPos: new THREE.Vector3(24.6, 1.75, -8.8),
          seatYaw: Math.PI / 2,
          camPos: new THREE.Vector3(20.4, 2.35, -8.8),
          camLook: new THREE.Vector3(24.5, 1.05, -8.8),
          caption: 'Family Dinner! 🍽️💛',
          exitPos: new THREE.Vector3(21.5, 0, -8.8)
        }
      }
    };

    function makeWarmWindowMat(baseHex, mult) {
      const gWin = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.lighting && LS.GRAPHICS_CONFIG.lighting.warmWindowGlow) || {};
      const m = LS.makeStylizedPBRMat(baseHex || 0x9bd3f2, {
        emissive: gWin.dayColor || 0xffe29c,
        emissiveIntensity: (gWin.dayIntensity !== undefined ? gWin.dayIntensity : 0.34) * (mult || 1.0),
        roughness: 0.14,
        metalness: 0.12
      });
      W.warmWindowMats.push({ mat: m, mult: mult || 1.0 });
      return m;
    }

    // v2: Real-looking window glass: sky-tinted reflective pane (no warm emissive wash-out by day),
    // warm lit-interior glow only at sunset / night (dayMult 0), with a soft emissive map capped below bloom threshold.
    let _glassTex = null, _glowTex = null;
    const _glassCache = {};
    function getGlassTextures() {
      if (_glassTex) return;
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const x = c.getContext('2d');
      const gr = x.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, '#2f6aa6'); gr.addColorStop(0.55, '#5f9fd0'); gr.addColorStop(1, '#a4cfe9');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      // soft diagonal sky reflection streaks + a hint of cloud
      x.fillStyle = 'rgba(255,255,255,0.20)';
      x.beginPath(); x.moveTo(8, 128); x.lineTo(44, 128); x.lineTo(104, 0); x.lineTo(68, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.11)';
      x.beginPath(); x.moveTo(54, 128); x.lineTo(70, 128); x.lineTo(124, 0); x.lineTo(108, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.18)';
      x.beginPath(); x.ellipse(36, 30, 24, 8, 0, 0, Math.PI * 2); x.fill();
      _glassTex = new THREE.CanvasTexture(c);
      const c2 = document.createElement('canvas'); c2.width = 64; c2.height = 64;
      const y = c2.getContext('2d');
      const g2 = y.createRadialGradient(32, 40, 4, 32, 36, 44);
      g2.addColorStop(0, 'rgb(190,190,190)'); g2.addColorStop(1, 'rgb(105,105,105)');
      y.fillStyle = g2; y.fillRect(0, 0, 64, 64);
      // curtain edges + sill shadow so lit windows read as lived-in, never a flat glowing slab
      y.fillStyle = 'rgba(70,40,20,0.5)'; y.fillRect(0, 0, 9, 64); y.fillRect(55, 0, 9, 64);
      y.fillStyle = 'rgba(40,24,12,0.45)'; y.fillRect(0, 0, 64, 7);
      _glowTex = new THREE.CanvasTexture(c2);
    }
    function makeGlassWindowMat(tintHex, mult) {
      const key = (tintHex || 0) + '_' + (mult || 1);
      if (_glassCache[key]) return _glassCache[key];
      getGlassTextures();
      const gWin = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.lighting && LS.GRAPHICS_CONFIG.lighting.warmWindowGlow) || {};
      const m = new THREE.MeshStandardMaterial({
        color: 0xcfe3f5, map: _glassTex,
        emissive: new THREE.Color(gWin.nightColor || 0xffc454), emissiveMap: _glowTex, emissiveIntensity: 0,
        roughness: 0.22, metalness: 0.0, envMapIntensity: 0.18
      });
      m.color.multiply(new THREE.Color(0xffffff).lerp(new THREE.Color(tintHex || 0xffffff), 0.12));
      W.warmWindowMats.push({ mat: m, mult: Math.min(0.9, 0.8 * (mult || 1.0)), dayMult: 0 });
      _glassCache[key] = m;
      return m;
    }

    function addCollider(x, z, hw, hd) {
      W.colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }
    function addCircleCol(x, z, r) {
      W.colliders.push({ type: 'circle', x: x, z: z, r: r });
    }
    function addObbCol(x, z, rotY, hx, hz) {
      W.colliders.push({ type: 'obb', x: x, z: z, rotY: rotY, hx: hx, hz: hz });
    }

    W.getGroundHeight = function (x, z) {
      return Math.max(
        W.pierHeightAt ? W.pierHeightAt(x, z) : 0,
        W.marinaHeightAt ? W.marinaHeightAt(x, z) : 0
      );
    };

    // Sky Dome + Horizon Hills
    safeRun('sky', () => {
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(skyRad, 28, 18),
        new THREE.MeshBasicMaterial({ map: LS.createSkyTexture(LS.state.timeMode, 'tokyo'), side: THREE.BackSide, fog: false })
      );
      worldGroup.add(sky);
      W.skyMesh = sky;
      if (LS.hdAssets && LS.hdAssets.addMountainRange) {
        LS.hdAssets.addMountainRange(worldGroup, 'tokyo');
      }
    });

    // Unified Sunlit Hand-Painted Ghibli Meadow + Open-Hub Districts!
    safeRun('ground', () => {
      const meadowTex = (LS.ghibli && LS.ghibli.getPaintedTex)
        ? LS.ghibli.getPaintedTex('meadow', 20, 20)
        : LS.createGrassTexture('tokyo');
      const rivCfg = LS.OPEN_HUB_CONFIG && LS.OPEN_HUB_CONFIG.river;
      let groundGeo;
      if (rivCfg && rivCfg.shoreZAt) {
        // Build meadow north of the Corniche seawall so the southern River renders cleanly below y=0
        const gShape = new THREE.Shape();
        // Shape XY maps via rotateX(-PI/2) -> world X = x, world Z = -y
        gShape.moveTo(-132.5, 132.5);
        gShape.lineTo(132.5, 132.5);
        for (let sx = 132.5; sx >= -132.5; sx -= 16.5625) {
          gShape.lineTo(sx, -(rivCfg.shoreZAt(sx) + 0.5));
        }
        gShape.closePath();
        groundGeo = new THREE.ShapeGeometry(gShape);
        if (groundGeo.attributes.uv && groundGeo.attributes.position) {
          const uv = groundGeo.attributes.uv;
          const pos = groundGeo.attributes.position;
          for (let i = 0; i < uv.count; i++) {
            uv.setXY(i, (pos.getX(i) + 132.5) / 265, (pos.getY(i) + 132.5) / 265);
          }
          uv.needsUpdate = true;
        }
      } else {
        groundGeo = new THREE.PlaneGeometry(265, 265);
      }
      const grass = new THREE.Mesh(
        groundGeo,
        LS.makeSurfaceMat(meadowTex)
      );
      grass.rotation.x = -Math.PI / 2;
      grass.receiveShadow = true;
      worldGroup.add(grass);

      const cobbleTex = (LS.ghibli && LS.ghibli.getPaintedTex)
        ? LS.ghibli.getPaintedTex('cobble', 4, 4)
        : LS.createStonePathTexture();
      const curbMat = LS.makeStylizedPBRMat(0xcbbda4, { microKind: 'stone', microRepX: 4, microRepY: 1, roughness: 0.80 });
      const hc = D ? D.homeCourtyard : { x: 0.0, z: 0.0, radius: 13.4 };
      const hcR = hc.radius || 13.4;

      // Home Community Circular Roundabout Paved Garden Courtyard & Center Medallion
      const yardPad = new THREE.Mesh(
        new THREE.CylinderGeometry(hcR, hcR + 0.25, 0.05, 48),
        LS.makeStylizedPBRMat(0xebe2cf, { microKind: 'stone', microRepX: 4, microRepY: 4, roughness: 0.84 })
      );
      yardPad.position.set(hc.x, 0.025, hc.z); yardPad.receiveShadow = true; worldGroup.add(yardPad);

      const plazaBorder = new THREE.Mesh(new THREE.CircleGeometry(6.2, 32), curbMat);
      plazaBorder.rotation.x = -Math.PI / 2; plazaBorder.position.set(hc.x, 0.055, hc.z + 3.0); plazaBorder.receiveShadow = true; worldGroup.add(plazaBorder);
      const plaza = new THREE.Mesh(new THREE.CircleGeometry(5.7, 32), LS.makeSurfaceMat(cobbleTex));
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(hc.x, 0.062, hc.z + 3.0); plaza.receiveShadow = true; worldGroup.add(plaza);

      // Build All Open-Hub Metropolitan, Airport, Town Square, Riverfront & Park Districts!
      if (LS.buildOpenHubDistricts) {
        LS.buildOpenHubDistricts(worldGroup, W, {
          addCollider, addCircleCol, addObbCol, makeWarmWindowMat, makeGlassWindowMat,
          createParkBench, createStreetLamp, createFlowerPlanter, createDetailedWindow, createPottedTree,
          createSchoolMiniBus
        });
      }

      // Instanced wind-swept Ghibli grass across lawns (avoiding ring road, curved splines, buildings & river)!
      if (LS.hdAssets && LS.hdAssets.addInstancedGrass) {
        const riv = HUB ? HUB.river : null;
        const rg = (HUB && HUB.roads && HUB.roads.ring) ? HUB.roads.ring : { x: 0, z: 0, outerRadius: 22.5 };
        const ts = (HUB && HUB.roads && HUB.roads.townSquareCenter) ? HUB.roads.townSquareCenter : { x: -1, z: -41.5, radius: 13.5 };
        const grassRoadSamples = [];
        (W.roadCurves || []).forEach(rc => {
          const cnt = Math.max(14, Math.round(rc.curve.getLength() / 2.6));
          for (let i = 0; i <= cnt; i++) {
            const p = rc.curve.getPointAt(i / cnt);
            grassRoadSamples.push({ x: p.x, z: p.z, r: rc.width * 0.5 + 2.5 });
          }
        });
        LS.hdAssets.addInstancedGrass(worldGroup, { minX: -92, maxX: 92, minZ: -86, maxZ: 54 }, (x, z) => {
          if (riv && z > riv.shoreZAt(x) - 8.5) return false;
          if (Math.hypot(x - rg.x, z - rg.z) < rg.outerRadius + 2.2) return false; // courtyard + ring road + sidewalk
          if (Math.hypot(x - ts.x, z - ts.z) < ts.radius + 2.0) return false; // Town Square
          if (Math.hypot(x - 6.2, z + 52.0) < 8.8) return false; // Monorail Station Plaza
          if (Math.hypot(x - 42.5, z - 17.5) < 11.8) return false; // East Lagoon water basin
          if (D && D.lagoonPier && Math.hypot(x - D.lagoonPier.x, z - D.lagoonPier.z) < 4.4) return false; // Pier entrance apron
          if (x < -28 && x > -72 && z < -18 && z > -46) return false; // NGSC court deck
          if (D && D.sunnyOaksSchool && Math.hypot(x - D.sunnyOaksSchool.x, z - D.sunnyOaksSchool.z) < 13.5) return false; // Schoolyard
          if (D && D.gedoMahmoudHouse && Math.hypot(x - D.gedoMahmoudHouse.x, z - D.gedoMahmoudHouse.z) < 11.0) return false; // Gedo Mahmoud's patio
          if (D && D.bakeryNorth && Math.hypot(x - D.bakeryNorth.x, z - D.bakeryNorth.z) < 4.5) return false;
          if (D && D.bakerySouth && Math.hypot(x - D.bakerySouth.x, z - D.bakerySouth.z) < 4.5) return false;
          if (x > 38 && x < 84 && z < -20 && z > -50) return false; // Cosmo Piazza
          if (x < -28 && z > -2 && z < 28) return false; // Dining Promenade terraces
          if (Math.abs(x - 2) < 19 && z > 21 && z < 51) return false; // Galleria + Telescope Belvedere
          if (x > -77 && x < -35 && z > 35) return false; // Waterfront Marina Boardwalk
          if (x > 46 && z > 30) return false; // Mai & Mostafa
          if (D && D.communityPark && Math.hypot(x - (D.communityPark.x + 5.0), z - (D.communityPark.z - 6.0)) < 4.4) return false; // Gazebo floor
          if (D && D.communityPark && Math.hypot(x - (D.communityPark.x - 2.0), z - (D.communityPark.z - 1.5)) < 5.5) return false; // Slide & swing
          if (z < -60 && x < -25) return false; // Airport apron
          for (let i = 0; i < grassRoadSamples.length; i++) {
            const rs = grassRoadSamples[i];
            if (Math.hypot(x - rs.x, z - rs.z) < rs.r) return false;
          }
          return true;
        }, 'home');
      }
    });

    // Cozy Garden Courtyard Centerpiece Fountain inside Home Community Roundabout (X=0, Z=3.0)
    safeRun('fountain', () => {
      const fg = new THREE.Group();
      fg.position.set(0.0, 0.05, 3.0);
      fg.scale.set(0.68, 0.72, 0.68);
      const stoneMat = LS.makeStylizedPBRMat(0xebe3d5, { microKind: 'stone', microRepX: 2, microRepY: 2, roughness: 0.78 });
      const brassMat = LS.makeStylizedPBRMat(0xd4a359, { roughness: 0.28, metalness: 0.72 });

      const basinWall = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 0.42, 24), stoneMat);
      basinWall.position.y = 0.21; basinWall.castShadow = true; fg.add(basinWall);
      const water = new THREE.Mesh(new THREE.CircleGeometry(2.35, 24), LS.makeWaterMat(0.92));
      water.rotation.x = -Math.PI / 2; water.position.y = 0.44; fg.add(water);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 1.35, 12), stoneMat);
      pillar.position.y = 0.85; fg.add(pillar);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.42, 0.30, 16), stoneMat);
      bowl.position.y = 1.50; fg.add(bowl);
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 10), brassMat);
      finial.position.y = 1.88; fg.add(finial);

      W.fountainRipples = [];
      W.fountainPetals = [];
      const dropMat = LS.makeEmissiveMat(0xe8fbff, 0x90e0ef, 0.6);
      // Single InstancedMesh for all fountain droplets (1 draw call instead of 8)
      const dropIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 7, 5), dropMat, 8);
      dropIM.frustumCulled = false;
      dropIM.userData.noBatch = true;
      dropIM.userData.dynamic = true;
      fg.add(dropIM);
      W.fountainDropIM = dropIM;
      for (let i = 0; i < 8; i++) {
        W.fountainDrops.push({ userData: { angle: (i / 8) * Math.PI * 2, phase: i * 0.29, high: true }, position: new THREE.Vector3(), visible: true, idx: i });
      }

      worldGroup.add(fg);
      addCircleCol(0.0, 3.0, 2.05);
    });

    // -----------------------------------------------------------------------
    // Laila & Salma's Sunlit 3-Story Apartment Building (Home Community Center)
    // Interior remains strictly unloaded unless entered through the lobby door!
    // -----------------------------------------------------------------------
    safeRun('apartment_building', () => {
      const ha = D ? D.homeApartment : { x: -1.0, z: -8.6 };
      const g = new THREE.Group();
      g.position.set(ha.x, 0, ha.z);
      g.scale.set(0.76, 0.78, 0.72);

      const creamMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#fbf1df'), microKind: 'stucco', microRepX: 4, microRepY: 3, roughness: 0.88 });
      const stoneBaseMat = LS.makeStylizedPBRMat(0xd9ccb8, { microKind: 'stone', microRepX: 6, microRepY: 1, roughness: 0.82 });
      const peachTrim = LS.makeStylizedPBRMat(0xe8a87c, { microKind: 'stucco', microRepX: 3, microRepY: 1, roughness: 0.80 });
      const terraRoof = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#c25a3c'), microKind: 'roof', microRepX: 5, microRepY: 4, roughness: 0.72 });
      const woodMat = LS.makeStylizedPBRMat(0x6e472b, { microKind: 'wood', microRepX: 2, microRepY: 2, roughness: 0.56 });
      const railMat = LS.makeStylizedPBRMat(0x32404d, { roughness: 0.34, metalness: 0.45 });
      const winMat = makeGlassWindowMat(0xffffff, 1.0);
      const ivyMat = LS.makeToonMat(0x3f8f47);

      const mainBody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 11.4, 11.6), creamMat);
      mainBody.position.y = 5.7; mainBody.castShadow = true; mainBody.receiveShadow = true; g.add(mainBody);
      const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(19.9, 1.35, 11.9), stoneBaseMat);
      stoneBase.position.y = 0.68; stoneBase.receiveShadow = true; g.add(stoneBase);

      [-9.75, 9.75].forEach(px => {
        [-5.75, 5.75].forEach(pz => {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.55, 11.5, 0.55), peachTrim);
          pil.position.set(px, 5.75, pz); g.add(pil);
        });
      });

      [3.8, 7.6, 11.4].forEach(y => {
        const band = new THREE.Mesh(new THREE.BoxGeometry(20.3, 0.36, 12.2), peachTrim);
        band.position.y = y; g.add(band);
      });
      const roofEave = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.24, 13.4), woodMat);
      roofEave.position.y = 11.62; roofEave.castShadow = true; g.add(roofEave);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(15.0, 3.4, 4), terraRoof);
      roof.position.y = 13.1; roof.rotation.y = Math.PI / 4; roof.scale.set(1.06, 1.0, 0.72);
      roof.castShadow = true; g.add(roof);
      const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.55, 8), LS.makeStylizedPBRMat(0xaa4b32, { microKind: 'roof', roughness: 0.68 }));
      ridgeCap.position.y = 14.88; g.add(ridgeCap);

      const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.4, 1.15), LS.makeStylizedPBRMat(0xb85842, { microKind: 'stone', roughness: 0.84 }));
      chimney.position.set(-5.8, 13.5, -1.6); chimney.castShadow = true; g.add(chimney);

      const stepLow = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 2.05), stoneBaseMat);
      stepLow.position.set(0, 0.07, 6.55); stepLow.receiveShadow = true; g.add(stepLow);
      const steps = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.26, 1.45), stoneBaseMat);
      steps.position.set(0, 0.13, 6.28); steps.receiveShadow = true; g.add(steps);
      const lobbyFrame = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.6, 0.85), peachTrim);
      lobbyFrame.position.set(0, 1.8, 5.95); g.add(lobbyFrame);

      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.85, 0.25), winMat);
      doorGlass.position.set(0, 1.52, 6.32); // v2: pushed out of the lobby frame slab (no z-fight banding) g.add(doorGlass);
      const doorMull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.30), woodMat);
      doorMull.position.set(0, 1.52, 6.36); g.add(doorMull);

      for (let i = -3; i <= 3; i++) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.16, 2.15),
          LS.makeToonMat(Math.abs(i) % 2 === 0 ? 0x2a9d8f : 0xfff6e5)
        );
        strip.position.set(i * 0.72, 3.62, 6.88);
        strip.rotation.x = 0.22; strip.castShadow = true; g.add(strip);
      }

      [-3.15, 3.15].forEach(px => {
        const pt = createPottedTree(0xc66b47, 0x4b9450, 0xffc83d);
        pt.position.set(px, 0, 6.75); g.add(pt);
      });

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 1.05, 0.20),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture("🏡 HOME COMMUNITY — LAILA & SALMA'S APARTMENT", {
            bg: '#fff8ec', border: '#2a9d8f', color: '#2b3a34', font: 'bold 19px sans-serif', width: 640, height: 110
          })
        })
      );
      sign.position.set(0, 4.62, 6.02); g.add(sign);

      [-6.2, 0, 6.2].forEach((bx, bi) => {
        [5.6, 9.4].forEach((by, fi) => {
          const dw = createDetailedWindow(2.5, 1.78, winMat, woodMat, bi === 1 ? 0x2a9d8f : 0x5c8d76);
          dw.position.set(bx, by, 5.84); g.add(dw);
          if (!(bx === 0 && by < 7)) {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.45), peachTrim);
            slab.position.set(bx, by - 1.12, 6.42); slab.castShadow = true; g.add(slab);
            const fbox = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.32, 0.34), LS.makeToonMat(0xb86643));
            fbox.position.set(bx, by - 0.36, 7.16); g.add(fbox);
            const ivy = new THREE.Mesh(new THREE.SphereGeometry(0.20, 7, 6), ivyMat);
            ivy.scale.set(0.8, 1.8, 0.6); ivy.position.set(bx, by - 0.68, 7.18); g.add(ivy);
          }
        });
      });

      [-6.2, 6.2].forEach(bx => {
        const dw = createDetailedWindow(2.5, 1.7, winMat, woodMat, 0x5c8d76);
        dw.position.set(bx, 2.2, 5.84); g.add(dw);
        const fp = createFlowerPlanter(3.2, 0.95, [0xff7aa2, 0xffd166, 0x72efdd]);
        fp.position.set(bx, 0, 6.45); g.add(fp);
      });

      const mat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.05, 1.5), LS.makeToonMat(0xe07a5f));
      mat.position.set(0, 0.03, 7.45); g.add(mat);

      worldGroup.add(g);
      addCollider(ha.x, ha.z, 7.8, 4.5);

      W.zones.push({
        id: 'enter_home_apartment',
        label: "Step Inside Laila & Salma's Apartment 🏡🎹",
        pos: new THREE.Vector3(ha.x, 0, ha.z + 6.8),
        radius: 3.4
      });
    });

    // -----------------------------------------------------------------------
    // Circular Home Community Gated Courtyard Wall, South Gate & Family Qashqai
    // -----------------------------------------------------------------------
    safeRun('gated_wall', () => {
      const hc = D ? D.homeCourtyard : { x: 0.0, z: 0.0, radius: 13.4 };
      const wallR = (hc.radius || 13.4) - 0.25;

      const wallMat = LS.makeStylizedPBRMat(0xebe2d3, { microKind: 'stucco', microRepX: 3, microRepY: 1, roughness: 0.86 });
      const capMat = LS.makeStylizedPBRMat(0xc46b4b, { microKind: 'roof', microRepX: 3, microRepY: 1, roughness: 0.72 });
      const ironMat = LS.makeStylizedPBRMat(0x2d3748, { roughness: 0.38, metalness: 0.45 });

      // v2: the circular perimeter wall around the apartment building was removed (visuals + colliders).
      // The community sign-gate (pillars, sign arch, boom arm) is kept as a free-standing entrance landmark.

      // Twin South Gate Pillars flanking South Entrance
      const gateZ = hc.z + Math.sin(Math.PI * 0.5 - 0.31) * wallR;
      const gateHalfW = Math.cos(Math.PI * 0.5 - 0.31) * wallR;
      [-gateHalfW, gateHalfW].forEach(px => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 1.1), wallMat);
        pil.position.set(hc.x + px, 1.8, gateZ); pil.castShadow = true; worldGroup.add(pil);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.3), capMat);
        cap.position.set(hc.x + px, 3.7, gateZ); worldGroup.add(cap);
        addCollider(hc.x + px, gateZ, 0.65, 0.65);
      });

      const gateArch = new THREE.Mesh(
        new THREE.BoxGeometry(gateHalfW * 2 + 1.4, 0.92, 0.36),
        new THREE.MeshBasicMaterial({
          map: LS.createSignTexture('🌿 HOME COMMUNITY 🏡', {
            bg: '#234e44', border: '#e9c46a', color: '#fff8e7', font: 'bold 30px sans-serif', width: 512, height: 96
          })
        })
      );
      gateArch.position.set(hc.x, 3.75, gateZ); worldGroup.add(gateArch);

      const armPivot = new THREE.Group();
      armPivot.position.set(hc.x + gateHalfW - 0.6, 1.05, gateZ - 0.7);
      for (let i = 0; i < 5; i++) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.11, 0.09), LS.makeToonMat(i % 2 === 0 ? 0xe63946 : 0xfffdf8));
        seg.position.x = -0.45 - i * 0.75; armPivot.add(seg);
      }
      worldGroup.add(armPivot);
      W.gateArmPivot = armPivot;

      // Courtyard benches facing the garden fountain + Bougainvillea garden beds & Roundabout Crosswalks (Area 6!)
      [[-4.8, 3.0, Math.PI / 2], [4.8, 3.0, -Math.PI / 2]].forEach(b => {
        const bn = createParkBench();
        bn.position.set(b[0], 0, b[1]); bn.rotation.y = b[2];
        worldGroup.add(bn);
        addObbCol(b[0], b[1], b[2], 1.12, 0.36);
      });
      [[-5.2, 10.6, 0], [5.2, 10.6, 0], [-7.4, -1.2, 0.45]].forEach(fp => {
        const bed = createFlowerPlanter(2.4, 0.78, [0xd946ef, 0xf43f5e, 0xfbbf24]);
        bed.position.set(fp[0], 0.05, fp[1]);
        bed.rotation.y = fp[2];
        worldGroup.add(bed);
      });
      // Crisp white pedestrian zebra crosswalks at South & North roundabout crossings
      const cwMat = LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stone', roughness: 0.85 });
      [19.0, -19.0].forEach(cz => {
        for (let ci = -3; ci <= 3; ci++) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.014, 2.8), cwMat);
          bar.position.set(ci * 0.95, 0.036, cz);
          bar.receiveShadow = true;
          worldGroup.add(bar);
        }
      });

      // Toggleable Home Town Bicycles for Laila & Salma (activated via BIKE HUD button inside home_neighborhood)
      if (LS.createHomeBike) {
        const bikeL = LS.createHomeBike(0xf59e0b, 0.96);
        const bikeS = LS.createHomeBike(0x14b8a6, 0.78);
        bikeL.visible = false;
        bikeS.visible = false;
        worldGroup.add(bikeL);
        worldGroup.add(bikeS);
        W.homeBikes = { laila: bikeL, salma: bikeS };
        W.homeBikeList = [bikeL, bikeS];
      }
    });

    // -----------------------------------------------------------------------
    // East Community Park Playground Rides (Rotated organically with Community Park!)
    // -----------------------------------------------------------------------
    safeRun('east_park_playground', () => {
      const cp = D ? D.communityPark : { x: 75.0, z: 16.0, rotY: -0.22 };
      const parkPlayG = new THREE.Group();
      parkPlayG.position.set(cp.x, 0, cp.z);
      parkPlayG.rotation.y = cp.rotY || 0;
      const toParkW = (lx, lz) => {
        const c = Math.cos(cp.rotY || 0), s = Math.sin(cp.rotY || 0);
        return new THREE.Vector3(cp.x + lx * c + lz * s, 0, cp.z - lx * s + lz * c);
      };

      const slideMat = LS.makeToonMat(0xf4a261);
      const slidePost = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.75, 1.5), LS.makeToonMat(0x2a9d8f));
      slidePost.position.set(-2.5, 0.88, -3.0); slidePost.castShadow = true; parkPlayG.add(slidePost);
      const slideRoof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.95, 4), LS.makeToonMat(0xe76f51));
      slideRoof.position.set(-2.5, 2.5, -3.0); slideRoof.rotation.y = Math.PI / 4; parkPlayG.add(slideRoof);
      const chute = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 3.25), slideMat);
      chute.position.set(-2.5, 0.92, -1.25); chute.rotation.x = 0.52; chute.castShadow = true; parkPlayG.add(chute);
      W.zones.push({ id: 'park_slide', label: 'Slide Together at Community Park 🛝', pos: toParkW(-2.5, 0.3), radius: 2.6 });

      const swBlue = LS.makeToonMat(0x457b9d);
      const swFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 8), swBlue);
      swFrame.rotation.z = Math.PI / 2; swFrame.position.set(2.5, 2.52, -1.5); parkPlayG.add(swFrame);
      [-1.25, 1.25].forEach(sx => {
        [-0.35, 0.35].forEach(sz => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.7, 7), swBlue);
          leg.position.set(2.5 + sx, 1.28, -1.5 + sz);
          leg.rotation.x = sz > 0 ? -0.25 : 0.25; parkPlayG.add(leg);
        });
      });
      const pivot = new THREE.Group();
      pivot.position.set(2.5, 2.48, -1.5);
      const swSeat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.09, 0.38), LS.makeToonMat(0xe76f51));
      swSeat.position.y = -1.88; pivot.add(swSeat);
      parkPlayG.add(pivot);
      W.swingPivot = pivot;
      W.zones.push({ id: 'park_swing', label: 'Swing High Together 🎠', pos: toParkW(2.5, 0), radius: 2.5 });

      for (let i = 0; i < 6; i++) {
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.62), LS.makeToonMat(i % 2 === 0 ? 0xffb3c6 : 0x90e0ef));
        sq.position.set(-6.5, 0.09, -1.0 + i * 0.66); parkPlayG.add(sq);
      }
      worldGroup.add(parkPlayG);
      W.zones.push({ id: 'park_hopscotch', label: 'Play Community Hopscotch 🎯', pos: toParkW(-6.5, 0.2), radius: 2.4 });
    });

    // Ambient Butterflies & Songbirds across Home Courtyard, Lagoon & Town Square
    safeRun('trees_and_wildlife', () => {
      const bfColors = [0xffd166, 0xff8fab, 0x90e0ef, 0xfff3b0];
      [[-8, 4], [6, 4], [40, 14], [74, 10], [-2, -32], [-46, 15]].forEach((bp, i) => {
        const bG = new THREE.Group();
        const wMat = LS.makeToonMat(bfColors[i % bfColors.length]);
        const wL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.11), wMat);
        wL.position.x = -0.07; bG.add(wL);
        const wR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.11), wMat);
        wR.position.x = 0.07; bG.add(wR);
        bG.userData = { cx: bp[0], cz: bp[1], phase: i * 1.3, wL: wL, wR: wR };
        worldGroup.add(bG);
        W.butterflies.push(bG);
      });

      const birdMat = LS.makeToonMat(0xfffdf8);
      for (let i = 0; i < 4; i++) {
        const bg = new THREE.Group();
        const bW1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.16), birdMat);
        bW1.position.x = -0.2; bg.add(bW1);
        const bW2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.16), birdMat);
        bW2.position.x = 0.2; bg.add(bW2);
        bg.userData = { radius: 28 + i * 9, height: 18 + i * 2.5, speed: 0.22 + i * 0.04, phase: i * 1.6, w1: bW1, w2: bW2 };
        worldGroup.add(bg);
        W.skyBirds.push(bg);
      }
    });

    // Friendly Community NPCs across Open-Hub Districts!
    safeRun('npcs', () => {
      LS.spawnWorldNPCs(worldGroup, [
        {
          name: 'Ms. Nadia (Teacher)',
          line: 'Good morning {leader}! Ready for a fun quiz at the Town Square Kiosk? ❓🏫',
          lines: [
            'Good morning {leader}! Ready for a fun quiz at the Town Square Kiosk? ❓🏫',
            'You are such a bright star, {leader}! Come try today\'s trivia challenge! ⭐📚',
            'Bring {companion} along too, {leader} — learning is even more fun together! 💛'
          ],
          pos: new THREE.Vector3(-7.2, 0, -36.8),
          baseRot: Math.PI * 0.25,
          waveOnNear: true,
          char: { scale: 0.94, skinColor: 0xe6b595, hairColor: 0x2c1d16, topColor: 0x2a9d8f, bottomColor: 0x264653, longHair: true }
        },
        {
          name: 'Nana Omaima (Garden)',
          line: 'Ahlan ya {leader}! Step inside — Gedo Mahmoud and I made your favorite treats! 🏡💛',
          lines: [
            'Ahlan ya {leader}! Step inside — Gedo Mahmoud and I made your favorite treats! 🏡💛',
            'Habibati {leader}! Did you smell the warm sweet basbousa baking inside? 🍯✨',
            'Gedo Mahmoud saved his very best adventure stories just for you, {leader}! ☕💛'
          ],
          pos: new THREE.Vector3(72.2, 0, 0.6),
          baseRot: -Math.PI * 0.05,
          waveOnNear: true,
          char: { scale: 0.92, portraitStyle: 'nana_omaima' }
        },
        {
          name: 'Uncle Tariq (Gate)',
          line: 'Welcome home to Home Community, {leader}! The circular boulevard is open! 🛡️☀️',
          lines: [
            'Welcome home to Home Community, {leader}! The circular boulevard is open! 🛡️☀️',
            'Off for a bike ride around the roundabout or a stroll to the Corniche, {leader}? 🚲✨',
            'Everything is sunny and peaceful across town today, {leader}! 🌳💛'
          ],
          pos: new THREE.Vector3(4.8, 0, 13.8),
          baseRot: -Math.PI * 0.65,
          waveOnNear: true,
          char: { scale: 0.98, skinColor: 0xcf9b78, hairColor: 0x1f1b1a, topColor: 0x3b5998, bottomColor: 0x1e293b, pants: true, hatType: 'cap', hatColor: 0x1e3a8a }
        },
        {
          name: 'Ms. Nadia (Sunny Oaks School)',
          line: 'Good morning, {leader}! Ready for a fun quiz at Sunny Oaks School? 🏫✨',
          lines: [
            'Good morning, {leader}! Ready for a fun quiz at Sunny Oaks School? 🏫✨',
            'You and {companion} can ride your bikes right up our leafy school lane, {leader}! 🚲📚',
            'Step up to the front doors whenever you want to earn stars on the Honor Roll! ⭐'
          ],
          pos: new THREE.Vector3(-67.2, 0, -4.4),
          baseRot: 1.45,
          waveOnNear: true,
          char: { scale: 0.92, skinColor: 0xe6b595, hairColor: 0x2c1d16, topColor: 0x2563eb, bottomColor: 0x1e293b, longHair: true }
        },
        {
          name: 'Auntie Farah',
          line: 'I heard you playing piano from the courtyard, {leader} — it sounded magical! 🎹🌸',
          lines: [
            'I heard you playing piano from the courtyard, {leader} — it sounded magical! 🎹🌸',
            'Have you walked down the Pedestrian Galleria to see the Riverfront Marina, {leader}? ⛵',
            'Take a break by the courtyard fountain whenever you like, {leader}! ⛲✨'
          ],
          pos: new THREE.Vector3(-7.5, 0, 17.5),
          baseRot: Math.PI * 0.35,
          patrol: { axis: 'x', center: -7.5, range: 3.8, speed: 1.05 },
          char: { scale: 0.92, skinColor: 0xe2b090, hairColor: 0x2c1e1a, topColor: 0xe07a5f, bottomColor: 0x4a5568, hairBun: true }
        },
        {
          name: 'Grandpa Sami (Pier) 🎣',
          line: 'Welcome to my fishing pier, {leader}! Walk to the end and cast a line! 🎣☀️',
          lines: [
            'Welcome to my fishing pier, {leader}! Walk to the end and cast a line! 🎣☀️',
            'When the bobber dips, tap REEL fast — then keep the marker inside the green zone! 🐟',
            'Golden Carp are shy but worth 30 coins, {leader}! And please set the baby turtles free 🐢💛',
            'Have you spotted any playful puppies hiding around town, {leader}? 🐶'
          ],
          pos: new THREE.Vector3(45.4, 0, 6.6),
          baseRot: Math.PI * 0.5,
          waveOnNear: true,
          char: { scale: 0.95, skinColor: 0xdca783, hairColor: 0xd9d9d9, topColor: 0x6b8f71, bottomColor: 0x4a3f35, pants: true, faceOpts: { glasses: true, mustache: true } }
        },
        {
          name: 'Maya (Park)',
          line: 'Yay, {leader}! Come try the slide, swings, and hopscotch in Community Park! 🎠🛝',
          lines: [
            'Yay, {leader}! Come try the slide, swings, and hopscotch in Community Park! 🎠🛝',
            'Let\'s play tag around the green gazebo, {leader}! 🏃‍♀️✨',
            'I love playing in Community Park with you and {companion}, {leader}! 🌈'
          ],
          pos: new THREE.Vector3(70.0, 0, 18.0),
          baseRot: -Math.PI * 0.4,
          waveOnNear: true,
          char: { scale: 0.74, skinColor: 0xeab99a, hairColor: 0x3a2418, topColor: 0xff8fab, bottomColor: 0x457b9d, twinTails: true }
        },
        {
          name: 'Hoda (Bakery & Gelato)',
          line: 'Fresh warm croissants & sweet gelato on the promenade, {leader}! 🥐🍨',
          lines: [
            'Fresh warm croissants & sweet gelato on the promenade, {leader}! 🥐🍨',
            'Try Eatery or Yiwan just down the West Dining Promenade, {leader}! 🍲🥟',
            'Stop by the Neighborhood Bakery anytime for a sunny treat, {leader}! ☕'
          ],
          pos: new THREE.Vector3(-43.5, 0, 16.5),
          baseRot: 0.35,
          waveOnNear: true,
          char: { scale: 0.90, skinColor: 0xe2ae8b, hairColor: 0x2a1c14, topColor: 0xf4be44, bottomColor: 0x3d5a80, longHair: true }
        },
        {
          name: 'Karim (Corniche Jogger) 🏃',
          line: 'Great morning for a jog along the Riverfront Corniche, {leader}! 🏃‍♂️🌴',
          lines: [
            'Great morning for a jog along the Riverfront Corniche, {leader}! 🏃‍♂️🌴',
            'Hold Shift or tap RUN to sprint as fast as the wind, {leader}! 💨',
            'Look at those white-sailed Felucca boats gliding on the river, {leader}! ⛵'
          ],
          pos: new THREE.Vector3(-18.0, 0, 44.5),
          baseRot: Math.PI * 0.5,
          patrol: { axis: 'x', center: -18.0, range: 11.0, speed: 1.55 },
          char: { scale: 0.97, skinColor: 0xd49c79, hairColor: 0x1c1614, topColor: 0x0ea5e9, bottomColor: 0x1e293b, pants: true }
        },
        {
          name: 'Auntie Salwa (Gardener) 🌷',
          line: 'Hi {leader}! Our Town Square & Home Courtyard blossoms are blooming! 🌷💧',
          lines: [
            'Hi {leader}! Our Town Square & Home Courtyard blossoms are blooming! 🌷💧',
            'Did you see the golden butterflies dancing over the flowers, {leader}? 🦋✨',
            'The palm trees along the Riverfront Corniche look lovely today, {leader}! 🌴'
          ],
          pos: new THREE.Vector3(-8.5, 0, 2.8),
          baseRot: Math.PI * 0.3,
          waveOnNear: true,
          char: { scale: 0.91, skinColor: 0xdfb08e, hairColor: 0x3b2820, topColor: 0x4ca64a, bottomColor: 0x6d4c41, hatType: 'sunhat', hatColor: 0xf4d35e }
        },
        {
          name: 'Yassin (Galleria) ⚽',
          line: 'Hey {leader}! Step out to the Brass Telescope Belvedere just south of our Galleria Fountain! 🔭🛍️',
          lines: [
            'Hey {leader}! Step out to the Brass Telescope Belvedere just south of our Galleria Fountain! 🔭🛍️',
            'Through the Brass Telescope you can spot Emerald Islet Lighthouse, Feluccas & the Swan Boats, {leader}! 🏮🦢',
            'Let\'s play hide-and-seek and find all 5 neighborhood puppies too, {leader}! 🐶'
          ],
          pos: new THREE.Vector3(2.0, 0, 42.6),
          baseRot: Math.PI,
          patrol: { axis: 'x', center: 2.0, range: 5.8, speed: 1.2 },
          char: { scale: 0.72, skinColor: 0xd8a382, hairColor: 0x1e1612, topColor: 0x22c55e, bottomColor: 0x1e3a5f, pants: true }
        },
        {
          name: 'Auntie Mona (Fountain) ⛲',
          line: 'Toss a lucky wish coin into our sparkling Town Square Fountain, {leader}! ⛲🪙✨',
          lines: [
            'Toss a lucky wish coin into our sparkling Town Square Fountain, {leader}! ⛲🪙✨',
            'Watch the Sky-Line Monorail glide into the station right above the piazza, {leader}! 🚝✨',
            'You and {companion} always brighten up Town Square, {leader}! 🌸'
          ],
          pos: new THREE.Vector3(5.6, 0, -37.2),
          baseRot: -Math.PI * 0.65,
          waveOnNear: true,
          char: { scale: 0.92, skinColor: 0xe6b898, hairColor: 0x2a1d17, topColor: 0xa855f7, bottomColor: 0x334155, longHair: true }
        },
        {
          name: 'Conductor Karim (Monorail) 🚝',
          line: 'All aboard the Sky-Line Monorail, {leader}! Step up to the Glass Lift for a panoramic city tour! 🚝✨',
          lines: [
            'All aboard the Sky-Line Monorail, {leader}! Step up to the Glass Lift for a panoramic city tour! 🚝✨',
            'From the upper track you can see Town Square Fountain, NGSC Pool, Sunny Oaks School & Cosmo City! 🏙️☀️',
            'Our pastel Sky-Line train stops right at Town Square Station every few moments, {leader}! 🔔🚝'
          ],
          pos: new THREE.Vector3(0.4, 0, -49.2),
          baseRot: 0.15,
          waveOnNear: true,
          char: { scale: 0.95, skinColor: 0xd9a482, hairColor: 0x1e293b, topColor: 0x1d3557, bottomColor: 0x0f172a, pants: true, hatType: 'cap', hatColor: 0x2a9d8f }
        },
        {
          name: 'Uncle Adel (Marina) ⛵',
          line: 'Ahlan {leader}! Walk out onto Marina Dock #2 to hop into our Pearl-White Swan Pedal Boat for a river cruise! 🦢🌊',
          lines: [
            'Ahlan {leader}! Walk out onto Marina Dock #2 to hop into our Pearl-White Swan Pedal Boat for a river cruise! 🦢🌊',
            'Watch the white-sailed Feluccas gliding past Emerald Islet Lighthouse out on the bay, {leader}! ⛵🏮',
            'Walk east along the Corniche to look through the Brass Telescope or visit Mai & Mostafa\'s Tower! 🔭🏙️'
          ],
          pos: new THREE.Vector3(-42.0, 0, 39.2),
          baseRot: Math.PI * 0.2,
          patrol: { axis: 'x', center: -42.0, range: 5.5, speed: 0.95 },
          char: { scale: 0.96, skinColor: 0xcf9b78, hairColor: 0x71717a, topColor: 0xd97706, bottomColor: 0x3f3f46, pants: true, faceOpts: { glasses: true } }
        },
        {
          name: 'Jana (Cosmo Plaza) 🎒',
          line: 'Hi {leader}! Check out the spinning planet atop Cosmo City & the new Boutique promenade right next door! 🕹️🎀',
          lines: [
            'Hi {leader}! Check out the spinning planet atop Cosmo City & the new Boutique promenade right next door! 🕹️🎀',
            'I just spun the Cosmo Star Capsule Machine and won a Mini Sky-Line Monorail, {leader}! 🎁🚝',
            'Let\'s go play NGSC Squash & Swimming on the West side too, {leader}! 🎾🏊‍♀️'
          ],
          pos: new THREE.Vector3(48.5, 0, -25.2),
          baseRot: -Math.PI * 0.35,
          patrol: { axis: 'x', center: 48.5, range: 4.2, speed: 1.15 },
          char: { scale: 0.80, skinColor: 0xebba9b, hairColor: 0x2e1f18, topColor: 0xec4899, bottomColor: 0x1e3a5f, pigtails: true }
        },
        {
          name: 'Stylist Nadia (Boutique) 🎀',
          line: 'Ahlan {leader}! Welcome to Cosmo Prize & Outfit Boutique — try our Ghibli satin bows, neon visors & starlight tiaras! 🎀✨',
          lines: [
            'Ahlan {leader}! Welcome to Cosmo Prize & Outfit Boutique — try our Ghibli satin bows, neon visors & starlight tiaras! 🎀✨',
            'Every bow, tiara & visor you try on appears right on your 3D character across every world, {leader}! 👗🌟',
            'Don\'t forget to spin our 3D Cosmo Star Capsule Machine on the porch for Home Town keepsakes, {leader}! 🎁🚀'
          ],
          pos: new THREE.Vector3(67.6, 0, -26.8),
          baseRot: -0.45,
          waveOnNear: true,
          char: { scale: 0.94, skinColor: 0xebbc9c, hairColor: 0x2a1b15, topColor: 0xf472b6, bottomColor: 0xfbf3e6, hatType: 'beret', hatColor: 0xec4899 }
        }
      ]);
    });

    // 5 Playful Hiding Neighborhood Puppies across the Open Hub!
    safeRun('puppies', () => {
      const spotPool = [
        { pos: [-8.0, 0, 6.2], hint: 'sniffing flowers inside Home Community Courtyard' },
        { pos: [8.5, 0, -34.0], hint: 'watching the fountain near Town Square Monorail Station' },
        { pos: [-49.0, 0, 17.5], hint: 'begging for treats beside the Gelato Cart on Dining Promenade' },
        { pos: [40.0, 0, 3.5], hint: "wagging its tail outside Nana & Gedo's Cottage garden" },
        { pos: [66.0, 0, 24.0], hint: 'chasing butterflies in East Community Park' },
        { pos: [-56.0, 0, 39.5], hint: 'watching the Swan Boats at Waterfront Marina' },
        { pos: [14.0, 0, 35.0], hint: 'peeking around Pedestrian Plaza & Galleria' }
      ];
      const names = ['Biscuit', 'Coco', 'Sunny', 'Waffles', 'Peanut'];
      const furs = [0xd99b52, 0x8c5630, 0xf2d08a, 0xc97b42, 0xbfa58a];
      const ears = [0x8f562b, 0x4f2e18, 0xc79948, 0x7d4520, 0x6b5642];
      const collars = [0xe63946, 0x2a9d8f, 0x3a86ff, 0xff006e, 0xf59e0b];
      const chosen = LS.pickRoundSpots(spotPool, LS.state.homePetsRound || 0, 5);
      const foundList = LS.state.foundHomePets || [];

      chosen.forEach((spot, idx) => {
        const id = 'home_pup_' + idx;
        const pup = createHiddenPuppy(furs[idx], ears[idx], collars[idx]);
        pup.root.position.set(spot.pos[0], 0, spot.pos[2]);
        pup.root.rotation.y = idx * 1.1;
        const already = foundList.includes(id);
        pup.root.visible = !already;
        worldGroup.add(pup.root);

        W.hiddenAnimals.push({
          id: id,
          name: names[idx] + ' the Puppy',
          hint: spot.hint,
          mesh: pup.root,
          tail: pup.tail,
          found: already
        });
        if (!already) {
          W.zones.push({
            id: 'animal:' + id,
            label: 'Pet ' + names[idx] + ' the Puppy 🐶',
            pos: new THREE.Vector3(spot.pos[0], 0, spot.pos[2]),
            radius: 2.6
          });
        }
      });
    });

    // -----------------------------------------------------------------------
    // MOCHI'S COZY COURTYARD DOGHOUSE & INSTANCED SHRUBS / GRASS TUFTS
    // -----------------------------------------------------------------------
    safeRun('mochi_doghouse_and_micro_props', () => {
      const dm = D ? D.mochiDoghouse : { x: -10.5, z: -4.8, rotY: 1.15 };
      const dh = new THREE.Group();
      dh.position.set(dm.x, 0, dm.z);
      dh.rotation.y = dm.rotY;
      const dhWood = LS.makeStylizedPBRMat(0xa86f3e, { microKind: 'wood', roughness: 0.64 });
      const dhTrim = LS.makeStylizedPBRMat(0xeadac2, { microKind: 'wood', roughness: 0.72 });
      const dhRoofMat = LS.makeStylizedPBRMat(0xa43f2b, { microKind: 'roof', microRepX: 2, microRepY: 2, roughness: 0.72 });
      const dhBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 1.54), dhTrim);
      dhBase.position.y = 0.06; dhBase.receiveShadow = true; dh.add(dhBase);
      const dhBody = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.86, 1.36), dhWood);
      dhBody.position.y = 0.55; dhBody.castShadow = true; dhBody.receiveShadow = true; dh.add(dhBody);
      [-1, 1].forEach(side => {
        const slope = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 1.66), dhRoofMat);
        slope.position.set(side * 0.38, 1.18, 0);
        slope.rotation.z = -side * 0.58; slope.castShadow = true; dh.add(slope);
      });
      const dhRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.70, 8), dhTrim);
      dhRidge.rotation.x = Math.PI / 2; dhRidge.position.y = 1.44; dh.add(dhRidge);
      const archBg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.06), LS.makeToonMat(0x2d1c14));
      archBg.position.set(0, 0.43, 0.67); dh.add(archBg);
      const plaqueTex = LS.createSignTexture('🐾 MOCHI', {
        bg: '#fff7e8', border: '#8c5530', color: '#4a2c18', font: 'bold 28px sans-serif', width: 256, height: 96
      });
      if (plaqueTex) plaqueTex.encoding = THREE.sRGBEncoding;
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.05), new THREE.MeshBasicMaterial({ map: plaqueTex }));
      plaque.position.set(0, 1.06, 0.70); dh.add(plaque);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.11, 12), LS.makeStylizedPBRMat(0x238a7d, { roughness: 0.24 }));
      bowl.position.set(0.54, 0.055, 0.92); bowl.castShadow = true; dh.add(bowl);
      worldGroup.add(dh);
      addCircleCol(dm.x, dm.z, 0.92);

      // Instanced Garden Shrubs across Courtyards & Promenades
      const dummy = new THREE.Object3D();
      const shrubSpots = [
        [-12.0, -7.2], [10.0, -7.2], [-12.0, 8.2], [10.0, 8.2],
        [-12.0, -32.0], [16.0, -32.0], [32.0, 12.0], [56.8, 22.0],
        [-30.0, 10.0], [-65.0, 16.0], [66.0, 4.0], [84.0, 14.0]
      ];
      const bushAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.bushAmp) || 0.075;
      const shrubGeo = new THREE.DodecahedronGeometry(0.62, 1);
      shrubGeo.translate(0, 0.4, 0);
      const shrubMat = LS.makeStylizedPBRMat(0x3f8442, { microKind: 'grass', roughness: 0.80, windSway: bushAmp, rimLight: true, rimStrength: 0.16 });
      const shrubIM = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubSpots.length);
      shrubSpots.forEach((sp, idx) => {
        const sc = 0.85 + (idx % 3) * 0.16;
        dummy.position.set(sp[0], 0, sp[1]);
        dummy.rotation.set(0, idx * 1.1, 0);
        dummy.scale.set(sc * 1.15, sc * 0.86, sc);
        dummy.updateMatrix();
        shrubIM.setMatrixAt(idx, dummy.matrix);
      });
      shrubIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(shrubIM);
    });

    // Mochi Fetch Ball
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), LS.makeToonMat(0xfacc15));
    ball.position.set(-4.5, 0.16, 5.2);
    ball.visible = false;
    worldGroup.add(ball);
    W.mochiBall = ball;

    W.getMochiIdleAnchor = function () {
      return { pos: new THREE.Vector3(-4.5, 0, 4.2), rotY: 0.4 };
    };

    W.getZoneLabel = function (x, z) {
      if (z < -58) return 'International Airport & Northern Overpass ✈️🛣️';
      if (x < -28 && z < -16) return 'NGSC Sports Club 🎾🏊‍♀️';
      if (D && D.sunnyOaksSchool && Math.hypot(x - D.sunnyOaksSchool.x, z - D.sunnyOaksSchool.z) < 15.5) return 'Sunny Oaks School 🏫📚';
      if (x > 34 && z < -18) return 'Cosmo City Arcade & Prize Shop 🕹️🎀';
      if (Math.hypot(x + 1.0, z + 41.5) < 19.5 || (Math.abs(x - 6.2) < 9.5 && z > -58 && z < -46)) return 'Town Square Fountain & Monorail Station ⛲🚝';
      if (x < -28 && z >= -16 && z < 30) return 'West Dining Promenade & Library 🍲🥟🍨';
      if (D && D.gedoMahmoudHouse && Math.hypot(x - D.gedoMahmoudHouse.x, z - D.gedoMahmoudHouse.z) < 14.0) return "Gedo Mahmoud & Nana Omaima's House 🏡🌿";
      if (Math.hypot(x - 42.5, z - 17.5) < 15.0 || (x > 40 && x < 56 && z > 5 && z < 12)) return 'Landscaped Lagoon & Fishing Pier 🎣🌊';
      if (x > 32 && z >= -18 && z < 8) return "Nano & Gedo's Cottage 🫖💛";
      if (x >= 56 && z >= 0 && z < 32) return 'Community Park & Pet Corner 🐾🌳';
      if (x < -28 && z >= 30) return 'Waterfront Marina & Boats 🦢⛵';
      if (x > 40 && z >= 30) return "Mai & Mostafa's Apartments Tower 🏙️";
      if (Math.abs(x - 2) < 18 && z >= 22 && z < 46) return 'Pedestrian Plaza & Galleria 🛍️';
      const riv = HUB && HUB.river;
      if (riv && z >= riv.shoreZAt(x) - 8.5) return 'Riverfront Corniche Promenade 🌴🌊';
      return 'Home Community Roundabout & Boulevard 🏡';
    };

    W.update = function (dt, elapsed) {
      const cam = LS.getCamera ? LS.getCamera() : null;
      const cx = cam ? cam.position.x : 0;
      const cz = cam ? cam.position.z : 0;
      if (!W._smallUnbatched) {
        W._smallUnbatched = [];
        const npcRoots = new Set(((LS.chars && LS.chars.npcs) || []).map(n => n && n.model && n.model.root).filter(Boolean));
        const wp = new THREE.Vector3();
        worldGroup.traverse(o => {
          if (!o.isMesh || o.isInstancedMesh || (o.userData && o.userData.isStaticBatch) || o === W.skyMesh) return;
          let cur = o, skip = false;
          while (cur && cur !== worldGroup) {
            if (npcRoots.has(cur) || (cur.userData && (cur.userData.dynamic || cur.userData.noBatch))) { skip = true; break; }
            cur = cur.parent;
          }
          if (skip || !o.geometry) return;
          if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
          const ws = new THREE.Vector3();
          o.getWorldScale(ws);
          const rad = (o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 99) * Math.max(ws.x, ws.y, ws.z);
          if (rad > 0 && rad < 3.4) {
            o.getWorldPosition(wp);
            W._smallUnbatched.push({ mesh: o, x: wp.x, z: wp.z });
          }
        });
      }
      for (let i = 0; i < W._smallUnbatched.length; i++) {
        const s = W._smallUnbatched[i];
        const dx = s.x - cx, dz = s.z - cz;
        s.mesh.visible = (dx * dx + dz * dz) < 2025;
      }
      const nearCourtyard = Math.hypot(cx, cz - 3.0) < 36;
      W.fountainDrops.forEach(d => {
        d.visible = nearCourtyard;
        if (!nearCourtyard) return;
        const t = ((elapsed * 1.48 + d.userData.phase) % 1.0);
        const u = 1 - t;
        const r = u * u * 0.14 + 2 * u * t * 0.64 + t * t * 0.88;
        const y = u * u * 1.85 + 2 * u * t * 2.15 + t * t * 1.25;
        d.position.set(Math.cos(d.userData.angle) * r, y, Math.sin(d.userData.angle) * r);
        W._dropM = W._dropM || new THREE.Matrix4();
        W._dropM.makeTranslation(d.position.x, d.position.y, d.position.z);
        W.fountainDropIM.setMatrixAt(d.idx, W._dropM);
      });
      if (W.fountainDropIM) { W.fountainDropIM.visible = nearCourtyard; W.fountainDropIM.instanceMatrix.needsUpdate = true; }
      if (W.cosmoDynGroup) W.cosmoDynGroup.visible = Math.hypot(56 - cx, -36 - cz) < 58;
      if (W.lagoonDynGroup) W.lagoonDynGroup.visible = Math.hypot(42.5 - cx, 17.5 - cz) < 58;
      if (W.swingPivot) W.swingPivot.rotation.x = Math.sin(elapsed * 2.1) * 0.24;
      if (W.schoolFlag) W.schoolFlag.rotation.y = Math.sin(elapsed * 3.8) * 0.18;
      if (W.lagoonAnimate && (!W.lagoonDynGroup || W.lagoonDynGroup.visible)) W.lagoonAnimate(dt, elapsed);
      if (W.townSquareAnimate) W.townSquareAnimate(dt, elapsed);
      if (W.cosmoAnimate && (!W.cosmoDynGroup || W.cosmoDynGroup.visible)) W.cosmoAnimate(dt, elapsed);
      if (W.marinaAnimate) W.marinaAnimate(dt, elapsed);

      // Gently lift Home Community Security Gate Arm when approaching South Gate!
      if (W.gateArmPivot && LS.chars && LS.chars.laila) {
        const lp = LS.chars.laila.root.position;
        const nearGate = Math.hypot(lp.x, lp.z - 12.6) < 7.5;
        const targetZ = nearGate ? -1.15 : 0.0;
        W.gateArmPivot.rotation.z += (targetZ - W.gateArmPivot.rotation.z) * Math.min(1, dt * 4.0);
      }

      // Animate Instanced Background Traffic on Far North Highway Overpass!
      if (W.overpassTraffic && W.overpassTraffic.curve) {
        const ot = W.overpassTraffic;
        const dm = new THREE.Object3D();
        const up = new THREE.Vector3(0, 1, 0);
        ot.meta.forEach((m, i) => {
          const u = ((m.u0 + (m.lane > 0 ? 1 : -1) * elapsed * m.speed) % 1 + 1) % 1;
          const pos = ot.curve.getPointAt(u);
          const tan = ot.curve.getTangentAt(u);
          const side = new THREE.Vector3().crossVectors(tan, up).normalize();
          const laneOff = m.lane * 2.05;
          dm.position.set(pos.x + side.x * laneOff, pos.y + 0.68, pos.z + side.z * laneOff);
          dm.rotation.set(0, Math.atan2(tan.x * m.lane, tan.z * m.lane), 0);
          dm.scale.set(1, 1, 1);
          dm.updateMatrix();
          ot.bodyIM.setMatrixAt(i, dm.matrix);
          ot.cabinIM.setMatrixAt(i, dm.matrix);
        });
        ot.bodyIM.instanceMatrix.needsUpdate = true;
        ot.cabinIM.instanceMatrix.needsUpdate = true;
      }

      W.butterflies.forEach(b => {
        const u = b.userData;
        const vis = Math.hypot(u.cx - cx, u.cz - cz) < 32;
        b.visible = vis;
        if (!vis) return;
        const t = elapsed * 1.4 + u.phase;
        b.position.set(u.cx + Math.sin(t) * 1.35, 1.05 + Math.sin(t * 2.3) * 0.32, u.cz + Math.cos(t * 0.85) * 1.25);
        b.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t * 0.85));
        const flap = Math.sin(elapsed * 18 + u.phase) * 0.65;
        u.wL.rotation.z = flap; u.wR.rotation.z = -flap;
      });

      W.skyBirds.forEach(bg => {
        const u = bg.userData;
        const a = elapsed * u.speed + u.phase;
        bg.position.set(Math.cos(a) * u.radius, u.height + Math.sin(a * 2) * 0.8, Math.sin(a) * u.radius);
        bg.rotation.y = -a;
        const f = Math.sin(elapsed * 8 + u.phase) * 0.35;
        u.w1.rotation.z = f; u.w2.rotation.z = -f;
      });

      W.hiddenAnimals.forEach((a, i) => {
        if (!a.found && a.tail) a.tail.rotation.z = Math.sin(elapsed * 9 + i) * 0.45;
      });
    };

    // Area 6 Upgraded Live Mini-Map Radar: Crisp Road/Water Contrast, Live Monorail Car & All District Activity Pins!
    W.drawMiniMap = function (ctx, Wpx, Hpx, toX, toY) {
      // Lush sunlit Ghibli meadow background
      ctx.fillStyle = '#7ec464';
      ctx.fillRect(0, 0, Wpx, Hpx);

      // Curved Southern River with bright shallow aqua shoreline band + deep turquoise bay
      const riv = HUB && HUB.river;
      ctx.fillStyle = '#1fa4b8';
      ctx.beginPath();
      ctx.moveTo(0, toY(riv ? riv.shoreZAt(-102) : 44));
      for (let rx = -96; rx <= 104; rx += 10) {
        ctx.lineTo(toX(rx), toY(riv ? riv.shoreZAt(rx) : 48));
      }
      ctx.lineTo(Wpx, Hpx);
      ctx.lineTo(0, Hpx);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9ef7ee';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let rx = -100; rx <= 102; rx += 10) {
        const sx = toX(rx), sy = toY(riv ? riv.shoreZAt(rx) : 48);
        if (rx === -100) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Emerald Islet Harbor Lighthouse on Southern River
      ctx.fillStyle = '#4c9e47';
      ctx.beginPath(); ctx.arc(toX(4.0), toY(84.0), 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(toX(4.0), toY(84.0), 1.7, 0, Math.PI * 2); ctx.fill();

      // Curved Radiating Spline Roads (crisp dark curb casing + warm sunlit gravel fill!)
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const rg = (HUB && HUB.roads && HUB.roads.ring) ? HUB.roads.ring : { x: 0, z: 0, innerRadius: 15.5, outerRadius: 22.5 };
      const rMid = (rg.innerRadius + rg.outerRadius) * 0.5;
      const rPx = Math.abs(toX(rMid) - toX(0));
      const ringW = Math.max(4.5, Math.abs(toX(rg.outerRadius - rg.innerRadius) - toX(0)));

      ['#8a7e68', '#efe4cc'].forEach((strokeHex, pass) => {
        ctx.strokeStyle = strokeHex;
        const pad = pass === 0 ? 1.6 : 0;
        (W.roadCurves || []).forEach(rc => {
          ctx.lineWidth = Math.max(3.4, Math.abs(toX(rc.width) - toX(0))) + pad;
          ctx.beginPath();
          for (let i = 0; i <= 14; i++) {
            const p = rc.curve.getPointAt(i / 14);
            if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
            else ctx.lineTo(toX(p.x), toY(p.z));
          }
          ctx.stroke();
        });
        ctx.lineWidth = ringW + pad;
        ctx.beginPath();
        ctx.arc(toX(rg.x), toY(rg.z), rPx, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Town Square Piazza + Cosmo Piazza + Community Park Lawn
      const ts = (HUB && HUB.roads && HUB.roads.townSquareCenter) ? HUB.roads.townSquareCenter : { x: -1, z: -41.5, radius: 13.5 };
      ctx.fillStyle = '#eadcc3';
      ctx.beginPath(); ctx.arc(toX(ts.x), toY(ts.z), Math.abs(toX(ts.radius) - toX(0)), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5dce8';
      ctx.beginPath(); ctx.arc(toX(54.5), toY(-33.5), Math.abs(toX(11.5) - toX(0)), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(toX(72.5), toY(-28.0), Math.abs(toX(6.5) - toX(0)), 0, Math.PI * 2); ctx.fill();

      // Fountain & Landscaped Lagoon (shallow aqua rim + deep turquoise center + wooden Fishing Pier strip!)
      ctx.fillStyle = '#62ebe0';
      ctx.beginPath(); ctx.arc(toX(42.5), toY(17.5), Math.abs(toX(10.6) - toX(0)), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.arc(toX(ts.x), toY(ts.z), Math.max(2.6, Math.abs(toX(4.0) - toX(0))), 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(toX(42.5), toY(17.5), Math.abs(toX(8.2) - toX(0)), 0, Math.PI * 2); ctx.fill();

      // District anchors
      const dd = HUB ? HUB.districts : {};
      ctx.fillStyle = '#e07a5f';
      ctx.beginPath(); ctx.arc(toX(0), toY(0), Math.abs(toX(11.2) - toX(0)), 0, Math.PI * 2); ctx.fill();

      function drawRotBox(cx, cz, rotY, hw, hd, fill) {
        ctx.save();
        ctx.translate(toX(cx), toY(cz));
        ctx.rotate(-(rotY || 0));
        ctx.fillStyle = fill;
        const wPx = Math.abs(toX(hw) - toX(0)) * 2;
        const hPx = Math.abs(toY(hd) - toY(0)) * 2;
        ctx.fillRect(-wPx * 0.5, -hPx * 0.5, wPx, hPx);
        ctx.restore();
      }
      if (dd.ngsc) drawRotBox(dd.ngsc.x, dd.ngsc.z, dd.ngsc.rotY, 16, 9, '#0284c7');
      if (dd.sunnyOaksSchool) drawRotBox(dd.sunnyOaksSchool.x, dd.sunnyOaksSchool.z, dd.sunnyOaksSchool.rotY, 8.5, 7.5, '#d97706');
      if (dd.cosmoCity) drawRotBox(dd.cosmoCity.x, dd.cosmoCity.z, dd.cosmoCity.rotY, 9, 6, '#a855f7');
      if (dd.prizeOutfitShop) drawRotBox(dd.prizeOutfitShop.x, dd.prizeOutfitShop.z, dd.prizeOutfitShop.rotY, 4.4, 3.2, '#ec4899');
      if (dd.eatery) drawRotBox(dd.eatery.x, dd.eatery.z, dd.eatery.rotY, 6.2, 4.2, '#c97b36');
      if (dd.yiwan) drawRotBox(dd.yiwan.x, dd.yiwan.z, dd.yiwan.rotY, 6.4, 4.2, '#2a9d8f');
      if (dd.libraryMuseum) drawRotBox(dd.libraryMuseum.x, dd.libraryMuseum.z, dd.libraryMuseum.rotY, 5.8, 4.0, '#3b82f6');
      if (dd.nanaGedoHouse) drawRotBox(dd.nanaGedoHouse.x, dd.nanaGedoHouse.z, dd.nanaGedoHouse.rotY, 7, 5, '#c66b47');
      if (dd.gedoMahmoudHouse) drawRotBox(dd.gedoMahmoudHouse.x, dd.gedoMahmoudHouse.z, dd.gedoMahmoudHouse.rotY, 7, 5, '#d4a24c');
      if (dd.communityPark) drawRotBox(dd.communityPark.x, dd.communityPark.z, dd.communityPark.rotY, 9.5, 9.5, '#5bb350');
      if (dd.lagoonPier) drawRotBox(dd.lagoonPier.x - 0.6, dd.lagoonPier.z + 3.2, dd.lagoonPier.rotY, 1.9, 4.8, '#9a6b43');
      if (dd.airport) drawRotBox(dd.airport.x, dd.airport.z, dd.airport.rotY, 16, 9, '#64748b');
      if (dd.galleria) drawRotBox(dd.galleria.x, dd.galleria.z, dd.galleria.rotY, 12, 7.5, '#0f766e');
      if (dd.marina) drawRotBox(dd.marina.x, dd.marina.z + 3.0, dd.marina.rotY, 17, 4.5, '#9a6b43');
      if (dd.maiMostafaTower) drawRotBox(dd.maiMostafaTower.x, dd.maiMostafaTower.z, dd.maiMostafaTower.rotY, 7.2, 5.6, '#be593a');

      // Activity Highlight Pins: Gelato Cart (pink), North & South Bakeries (amber), Brass Telescope (gold), Fishing Pier (white/aqua)
      function drawPin(wx, wz, fillHex, strokeHex, rad) {
        ctx.fillStyle = fillHex;
        ctx.strokeStyle = strokeHex || '#ffffff';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(toX(wx), toY(wz), rad || 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (dd.gelatoCart) drawPin(dd.gelatoCart.x, dd.gelatoCart.z, '#f472b6', '#fff', 2.4);
      if (dd.bakeryNorth) drawPin(dd.bakeryNorth.x, dd.bakeryNorth.z, '#f59e0b', '#78350f', 2.4);
      if (dd.bakerySouth) drawPin(dd.bakerySouth.x, dd.bakerySouth.z, '#f59e0b', '#78350f', 2.4);
      drawPin(2.5, 50.2, '#fbbf24', '#78350f', 2.3); // Brass Telescope Belvedere
      if (dd.lagoonPier) drawPin(dd.lagoonPier.x - 0.9, dd.lagoonPier.z + 5.8, '#fef08a', '#0f766e', 2.1); // Fishing spot

      // Elevated Monorail Track Line + Station Pill + Live Animated Monorail Train Capsule
      if (W.monorailCurve) {
        ctx.save();
        ctx.strokeStyle = '#0d9488';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (let mi = 0; mi <= 24; mi++) {
          const mp = W.monorailCurve.getPointAt(mi / 24);
          if (mi === 0) ctx.moveTo(toX(mp.x), toY(mp.z));
          else ctx.lineTo(toX(mp.x), toY(mp.z));
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (W.monorailStationWorld) {
          ctx.fillStyle = '#1d3557';
          ctx.fillRect(toX(W.monorailStationWorld.x) - 5, toY(W.monorailStationWorld.z) - 2.5, 10, 5);
        }
        ctx.restore();
      }

      // Crisp Micro-Labels with Dark Halo for Readability
      ctx.font = 'bold 6.5px sans-serif';
      ctx.textAlign = 'center';
      function lbl(txt, wx, wz) {
        const px = toX(wx), py = toY(wz);
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.72)';
        ctx.lineWidth = 2.0;
        ctx.strokeText(txt, px, py);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(txt, px, py);
      }
      lbl('HOME', 0, 1);
      lbl('SQUARE', ts.x, ts.z - 5.5);
      lbl('AIRPORT', -60, -72);
      lbl('NGSC', -50, -31);
      lbl('SCHOOL', -73, -5);
      lbl('DINING', -56, 17);
      lbl('LIBRARY', -37, 2);
      lbl('COSMO', 54, -36);
      lbl('SHOP', 73.5, -29);
      lbl('LAGOON', 42.5, 19);
      lbl('PARK', 76, 17);
      lbl('GALLERIA', 2, 34);
      lbl('MARINA', -56, 45);
    };

    W.drawMiniMapDynamic = function (ctx, w, h, toX, toY) {
      if (!W.monorailTrainState) return;
      ctx.save();
      const mx = toX(W.monorailTrainState.x), my = toY(W.monorailTrainState.z);
      ctx.fillStyle = 'rgba(20, 184, 166, 0.34)';
      ctx.beginPath(); ctx.arc(mx, my, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.rect(mx - 3.6, my - 2.0, 7.2, 4.0); ctx.fill(); ctx.stroke();
      ctx.restore();
    };

    return W;
  }

  // Procedural Painterly Woven Rug Texture (shared across Home Apartment & Destinations!)
  LS.createWovenRugTexture = function (baseHex, borderHex, accentHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex || '#f3dfc1'; ctx.fillRect(0, 0, 256, 192);
    // Subtle woven textile grain
    ctx.fillStyle = 'rgba(120, 85, 50, 0.06)';
    for (let y = 0; y < 192; y += 4) ctx.fillRect(0, y, 256, 2);
    // Double ornate border
    ctx.strokeStyle = borderHex || '#c96f4d'; ctx.lineWidth = 14;
    ctx.strokeRect(13, 13, 230, 166);
    ctx.strokeStyle = accentHex || '#e9c46a'; ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, 204, 140);
    // Center floral diamond medallion
    ctx.fillStyle = borderHex || '#c96f4d';
    ctx.beginPath(); ctx.moveTo(128, 48); ctx.lineTo(176, 96); ctx.lineTo(128, 144); ctx.lineTo(80, 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = accentHex || '#e9c46a';
    ctx.beginPath(); ctx.arc(128, 96, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = baseHex || '#f3dfc1';
    ctx.beginPath(); ctx.arc(128, 96, 9, 0, Math.PI * 2); ctx.fill();
    // Corner rosettes
    [[44, 44], [212, 44], [44, 148], [212, 148]].forEach(p => {
      ctx.fillStyle = accentHex || '#e9c46a';
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.fill();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = LS.maxAnisotropy || 4;
    return tex;
  };

  function createSubwayTileTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dce6df'; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#f6faf7';
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 16;
      for (let col = -1; col < 9; col++) {
        ctx.fillRect(col * 32 + off + 2, r * 16 + 2, 28, 12);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    return tex;
  }

  function createWindowVistaTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, '#6ec6f5'); g.addColorStop(0.65, '#d9f2ff'); g.addColorStop(1, '#fff3cf');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 160);
    // Fluffy Ghibli clouds
    ctx.fillStyle = 'rgba(255,253,245,0.92)';
    [[55, 44, 24], [78, 38, 28], [102, 46, 22], [186, 56, 20], [208, 52, 24]].forEach(cl => {
      ctx.beginPath(); ctx.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2); ctx.fill();
    });
    // Distant emerald hills & cherry treetops
    ctx.fillStyle = '#6db36b';
    ctx.beginPath(); ctx.ellipse(72, 162, 115, 48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#539957';
    ctx.beginPath(); ctx.ellipse(196, 164, 105, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f9b7ca';
    [[48, 126, 22], [204, 128, 24]].forEach(bl => {
      ctx.beginPath(); ctx.arc(bl[0], bl[1], bl[2], 0, Math.PI * 2); ctx.fill();
    });
    return new THREE.CanvasTexture(c);
  }

  // =========================================================================
  // 2. LAILA & SALMA'S OFFICIAL BLUEPRINT 3D APARTMENT (home_apartment)
  //    1-to-1 Architectural Reconstruction from Blueprint & 3D Render!
  //    - North-Center: ENTRY (Front Door -> Open Plan)
  //    - West Wing: LIVING ROOM (Taupe L-Sectional w/ Mom & Dad, Coffee Table,
  //      Family Gallery & Sconces, Upright Piano) + SW Open-Sky BALCONY
  //    - South-Center-West: TV ROOM Alcove (TV + Dual Flanking Enchanted Bookshelves,
  //      3-Seat Sofa, Coffee Table, Sunny Picture Window)
  //    - Center: Open-Plan 6-Seat DINING + North-East CHEF KITCHEN (Espresso Cabinets,
  //      White-Veined Marble Counters & Waterfall Island w/ 3 Bar Stools)
  //    - North-East: MASTER BEDROOM + Private ENSUITE Bathroom
  //    - East-Center: Family BATHROOM
  //    - South-East: BEDROOM 2 (Laila & Salma's Twin Beds + Nightstand Lamp,
  //      Open Double Wardrobe, Study Desk & Chair, Toy Shelf, Magic World Globe!)
  // =========================================================================
  function buildHomeApartment(worldGroup) {
    const W = {
      id: 'home_apartment',
      isInterior: true,
      colliders: [],
      camWallBoxes: [],
      zones: [],
      hiddenAnimals: [],
      magicGlobe: null,
      globeRing: null,
      globeStars: [],
      bookshelfStars: [],
      tvScreenMat: null,
      tvCanvas: null,
      tvCtx: null,
      coffeeSteams: []
    };

    function addCol(x, z, hw, hd) {
      W.colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }

    W.getGroundHeight = function () { return 0; };

    // Luxury Rich Warm Walnut Hardwood Plank Floor Texture (1024x1024 + Bump Map!)
    function createWalnutPlankPack() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 1024;
      const ctx = c.getContext('2d');
      const bc = document.createElement('canvas');
      bc.width = 1024; bc.height = 1024;
      const bctx = bc.getContext('2d');

      ctx.fillStyle = '#3a1f10'; ctx.fillRect(0, 0, 1024, 1024);
      bctx.fillStyle = '#202020'; bctx.fillRect(0, 0, 1024, 1024);

      const tones = [
        ['#6c3d20', '#7e4a28', '#562f17'],
        ['#7a4626', '#8d5531', '#62361b'],
        ['#5d331a', '#704023', '#492612'],
        ['#854f2c', '#985e38', '#6b3d20'],
        ['#66391e', '#784525', '#512b15']
      ];
      const rows = 12, rh = 1024 / rows;
      let seed = 4219;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        const offset = Math.floor(((r * 317) % 512));
        const plankW = 512;
        for (let col = -1; col < 3; col++) {
          const x = col * plankW + offset;
          const pal = tones[(r * 3 + col + 8) % tones.length];
          // Rich multi-stop linear wood sheen across each board
          const g = ctx.createLinearGradient(x, y, x + plankW, y + rh);
          g.addColorStop(0, pal[0]); g.addColorStop(0.45, pal[1]); g.addColorStop(1, pal[2]);
          ctx.fillStyle = g;
          ctx.fillRect(x + 2, y + 2, plankW - 4, rh - 4);

          // Bump map board elevation
          bctx.fillStyle = '#c8c8c8';
          bctx.fillRect(x + 3, y + 3, plankW - 6, rh - 6);

          // Flowing sinusoidal cathedral wood grain fibers!
          ctx.save();
          ctx.beginPath(); ctx.rect(x + 2, y + 2, plankW - 4, rh - 4); ctx.clip();
          const knotX = x + 90 + rnd() * (plankW - 180);
          const knotY = y + 18 + rnd() * (rh - 36);
          for (let f = 0; f < 16; f++) {
            const fy = y + 4 + (f / 16) * (rh - 8);
            ctx.strokeStyle = f % 3 === 0 ? 'rgba(34, 16, 6, 0.28)' : 'rgba(255, 214, 166, 0.10)';
            ctx.lineWidth = f % 4 === 0 ? 2.2 : 1.2;
            ctx.beginPath();
            ctx.moveTo(x, fy);
            const bend = (fy - knotY) * 0.22;
            ctx.bezierCurveTo(
              x + plankW * 0.33, fy + Math.sin(f + r) * 5 + bend * 0.25,
              x + plankW * 0.66, fy - Math.cos(f * 0.8 + col) * 5 - bend * 0.2,
              x + plankW, fy + Math.sin(f * 0.5) * 3
            );
            ctx.stroke();

            bctx.strokeStyle = f % 2 === 0 ? 'rgba(90,90,90,0.35)' : 'rgba(240,240,240,0.25)';
            bctx.lineWidth = 1.4;
            bctx.beginPath();
            bctx.moveTo(x, fy);
            bctx.lineTo(x + plankW, fy + Math.sin(f) * 3);
            bctx.stroke();
          }
          // Subtle realistic dark walnut knot swirl on ~55% of boards
          if (rnd() > 0.45) {
            ctx.fillStyle = 'rgba(38, 18, 8, 0.38)';
            ctx.beginPath(); ctx.ellipse(knotX, knotY, 16, 6, 0.08, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(44, 22, 10, 0.32)'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(knotX, knotY, 28, 10, 0.05, 0, Math.PI * 2); ctx.stroke();
          }
          // Subtle beveled top sunlit edge highlight + bottom micro-shadow
          ctx.fillStyle = 'rgba(255, 224, 182, 0.14)';
          ctx.fillRect(x + 2, y + 2, plankW - 4, 4);
          ctx.fillStyle = 'rgba(24, 10, 4, 0.32)';
          ctx.fillRect(x + 2, y + rh - 5, plankW - 4, 3);
          ctx.restore();

          // End-joint seam
          ctx.fillStyle = 'rgba(28, 13, 5, 0.62)';
          ctx.fillRect(x, y, 3, rh);
          bctx.fillStyle = '#303030';
          bctx.fillRect(x, y, 3, rh);
        }
        // Horizontal tongue-and-groove plank bevel line
        ctx.fillStyle = 'rgba(26, 12, 5, 0.65)';
        ctx.fillRect(0, y, 1024, 3);
        bctx.fillStyle = '#282828';
        bctx.fillRect(0, y, 1024, 3);
      }

      const map = new THREE.CanvasTexture(c);
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.anisotropy = LS.maxAnisotropy || 8;
      map.encoding = THREE.sRGBEncoding;
      const bumpMap = new THREE.CanvasTexture(bc);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.anisotropy = LS.maxAnisotropy || 8;
      bumpMap.encoding = THREE.LinearEncoding;
      return { map, bumpMap };
    }

    // Crisp Synchronous Warm Off-White / Soft Beige Plaster Wall Texture (guaranteed NEVER black!)
    function createBeigeWallTex(baseHex, strokeHex) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = baseHex || '#f5efe3';
      ctx.fillRect(0, 0, 512, 512);
      // Soft architectural warm plaster/linen texture
      for (let i = 0; i < 42; i++) {
        const x = (i * 97) % 512;
        const y = (i * 151) % 512;
        const r = 48 + (i % 5) * 24;
        const g = ctx.createRadialGradient(x, y, 4, x, y, r);
        g.addColorStop(0, i % 2 === 0 ? (strokeHex || 'rgba(232, 221, 202, 0.34)') : 'rgba(255, 252, 245, 0.30)');
        g.addColorStop(1, 'rgba(245, 239, 227, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2.0, 1.2);
      tex.anisotropy = LS.maxAnisotropy || 4;
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // Crisp White-Veined Carrara Marble Texture (Kitchen Island & Counters!)
    function createMarbleTex(repX, repY) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f6f3ee'; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(135, 130, 126, 0.24)';
      ctx.lineWidth = 2.5;
      [[0, 42, 95, 92, 188, 54, 256, 118],
       [0, 165, 82, 140, 162, 210, 256, 178],
       [24, 0, 110, 88, 148, 170, 220, 256]].forEach(v => {
        ctx.beginPath();
        ctx.moveTo(v[0], v[1]);
        ctx.bezierCurveTo(v[2], v[3], v[4], v[5], v[6], v[7]);
        ctx.stroke();
      });
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX || 1, repY || 1);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    // Warm Stone / Ceramic Tile Texture (Bathrooms & Balcony!)
    function createStoneTileTex(c1, c2, grout, repX, repY) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = grout; ctx.fillRect(0, 0, 256, 256);
      const sz = 64;
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? c1 : c2;
          ctx.fillRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repX, repY);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    function createSkyBackdropTex() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, '#4ca8e8');
      g.addColorStop(0.48, '#a0dcf8');
      g.addColorStop(0.74, '#fff1cc');
      g.addColorStop(1, '#6ea65e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
      ctx.fillStyle = 'rgba(255,253,246,0.92)';
      [[150, 130, 58], [214, 110, 76], [282, 132, 54],
       [520, 116, 62], [590, 96, 84], [664, 120, 58],
       [840, 146, 52], [900, 130, 68], [958, 148, 48]].forEach(cl => {
        ctx.beginPath(); ctx.arc(cl[0], cl[1], cl[2], 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#6da65f';
      ctx.beginPath(); ctx.ellipse(260, 468, 360, 92, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a9452';
      ctx.beginPath(); ctx.ellipse(780, 474, 380, 96, 0, 0, Math.PI * 2); ctx.fill();
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = LS.maxAnisotropy || 4;
      return tex;
    }

    // Unified Studio Ghibli × Modern Warm Walnut & Warm Off-White/Beige Palette!
    const wallTex = createBeigeWallTex('#f6f0e4', 'rgba(232, 220, 200, 0.32)');
    const extWallTex = createBeigeWallTex('#ebe0cf', 'rgba(214, 198, 174, 0.34)');
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: wallTex,
      roughness: 0.90,
      metalness: 0.0
    });
    const extWallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: extWallTex,
      roughness: 0.92,
      metalness: 0.0
    });
    const espressoMat = LS.makeToonMat(0x3a2417);
    const walnutMat = LS.makeToonMat(0x5c3721);
    const warmWoodMat = LS.makeToonMat(0x7c4d2e);
    const creamTrimMat = LS.makeToonMat(0xfdf7ee);
    const marbleMat = LS.makeSurfaceMat(createMarbleTex(1.5, 1.0));
    const sofaTaupeMat = LS.makeToonMat(0x9a8c80);
    const sofaDarkMat = LS.makeToonMat(0x7b6e63);
    const pillowNavyMat = LS.makeToonMat(0x283447);
    const pillowCreamMat = LS.makeToonMat(0xf3ebe0);
    const pillowTaupeMat = LS.makeToonMat(0x54453a);
    const ironMat = LS.makeToonMat(0x272a2f);
    const brassMat = LS.makeToonMat(0xe5bd5b);
    const steelMat = LS.makeToonMat(0xbcc6d0);
    const glassMat = LS.makeToonMat(0xc8eeff, { transparent: true, opacity: 0.28 });
    const ceilMat = LS.makeToonMat(0xfcf6ec);

    const walnutPack = createWalnutPlankPack();
    const walnutFloorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: walnutPack.map,
      bumpMap: walnutPack.bumpMap,
      bumpScale: 0.016,
      roughness: 0.44,
      metalness: 0.04
    });
    const bathStoneMat = LS.makeSurfaceMat(createStoneTileTex('#ebe6dd', '#dfd8cc', '#bfb7a8', 3.5, 3.0));
    const balconyFloorMat = LS.makeSurfaceMat(createStoneTileTex('#8c7a6b', '#7f6e60', '#5e5045', 3.5, 2.2));

    function addFloorSlab(x1, z1, x2, z2, mat, y, worldUvScale) {
      const geo = new THREE.PlaneGeometry(x2 - x1, z2 - z1);
      if (worldUvScale) {
        const uv = geo.attributes.uv;
        const pos = geo.attributes.position;
        const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
        for (let i = 0; i < uv.count; i++) {
          const wx = cx + pos.getX(i);
          const wz = cz - pos.getY(i);
          uv.setXY(i, wx / worldUvScale, wz / worldUvScale);
        }
        uv.needsUpdate = true;
      }
      const m = new THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set((x1 + x2) * 0.5, y || 0, (z1 + z2) * 0.5);
      m.receiveShadow = true;
      worldGroup.add(m);
      return m;
    }

    // Continuous Rich Warm Walnut Hardwood Floors with seamless world-space plank UVs!
    addFloorSlab(-3.7, -8.65, -0.5, -4.75, walnutFloorMat, 0, 2.8);     // Entry
    addFloorSlab(-12.05, -6.25, -3.55, 3.25, walnutFloorMat, 0, 2.8);   // Living Room
    addFloorSlab(-3.65, -7.65, 5.05, 3.25, walnutFloorMat, 0, 2.8);     // Open Dining + Chef Kitchen + Hall
    addFloorSlab(-5.85, 1.75, 0.65, 8.45, walnutFloorMat, 0, 2.8);      // TV Room Alcove
    addFloorSlab(4.95, -8.45, 10.85, -1.55, walnutFloorMat, 0, 2.8);    // Master Bedroom
    addFloorSlab(4.95, -1.65, 7.85, 1.25, walnutFloorMat, 0, 2.8);      // East Hallway
    addFloorSlab(3.35, 1.15, 12.45, 8.65, walnutFloorMat, 0, 2.8);      // Bedroom 2 (Laila & Salma!)
    // Warm Stone-Tiled Bathrooms & South-West Open-Sky Balcony
    addFloorSlab(10.75, -8.45, 13.05, -1.55, bathStoneMat, 0.004); // Master Ensuite
    addFloorSlab(7.75, -1.65, 12.45, 1.25, bathStoneMat, 0.004);   // Family Bathroom
    addFloorSlab(-12.05, 3.15, -6.15, 6.85, balconyFloorMat, 0);   // Open-Sky SW Balcony!

    // Sunlit Exterior Studio Ghibli Sky Panorama & Distant Garden Meadow outside the Balcony & Windows
    const skyCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(42, 42, 32, 32, 1, true),
      new THREE.MeshBasicMaterial({ map: createSkyBackdropTex(), side: THREE.DoubleSide })
    );
    skyCyl.position.set(0, 6.2, 0);
    worldGroup.add(skyCyl);
    const skyCap = new THREE.Mesh(
      new THREE.CircleGeometry(42.5, 28),
      new THREE.MeshBasicMaterial({ color: 0x4ca8e8, side: THREE.DoubleSide })
    );
    skyCap.rotation.x = Math.PI / 2; skyCap.position.set(0, 22.0, 0);
    worldGroup.add(skyCap);
    const extMeadow = new THREE.Mesh(
      new THREE.CircleGeometry(44, 32),
      new THREE.MeshBasicMaterial({ color: 0x6ea85e })
    );
    extMeadow.rotation.x = -Math.PI / 2; extMeadow.position.set(0, -1.8, 0);
    worldGroup.add(extMeadow);

    // -----------------------------------------------------------------------
    // ARCHITECTURAL WALL, DOORWAY, SCONCE & RAILING HELPERS
    // -----------------------------------------------------------------------
    const WALL_H = 4.45;
    const WALL_T = 0.24;

    function addWall(x1, z1, x2, z2, opts) {
      const cfg = opts || {};
      const h = cfg.height || WALL_H;
      const t = cfg.thickness || WALL_T;
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const w = horiz ? len : t;
      const d = horiz ? t : len;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cfg.mat || wallMat);
      mesh.position.set(cx, h * 0.5, cz);
      mesh.receiveShadow = true;
      worldGroup.add(mesh);

      if (!cfg.noTrim) {
        const bb = new THREE.Mesh(
          new THREE.BoxGeometry(horiz ? len : t + 0.04, 0.14, horiz ? t + 0.04 : len),
          espressoMat
        );
        bb.position.set(cx, 0.07, cz); worldGroup.add(bb);
      }
      if (!cfg.noCollider) {
        // Exact flush doorway ends (zero length bloat!) for silky-smooth sliding
        addCol(cx, cz, horiz ? w * 0.5 : (t * 0.5 + 0.04), horiz ? (t * 0.5 + 0.04) : d * 0.5);
      }
      if (!cfg.noCamBlock && h >= 2.2 && len >= 1.5) {
        W.camWallBoxes.push(new THREE.Box3(
          new THREE.Vector3(cx - w * 0.5 - 0.04, 0, cz - d * 0.5 - 0.04),
          new THREE.Vector3(cx + w * 0.5 + 0.04, h, cz + d * 0.5 + 0.04)
        ));
      }
      return mesh;
    }

    function addDoorwayFrame(x1, z1, x2, z2, openH) {
      const dh = openH || 2.80;
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const headerH = WALL_H - dh;
      const hdr = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len : WALL_T, headerH, horiz ? WALL_T : len),
        wallMat
      );
      hdr.position.set(cx, dh + headerH * 0.5, cz); worldGroup.add(hdr);
      const trimT = WALL_T + 0.06;
      const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(horiz ? len + 0.14 : trimT, 0.11, horiz ? trimT : len + 0.14),
        walnutMat
      );
      lintel.position.set(cx, dh + 0.04, cz); worldGroup.add(lintel);
      [0, 1].forEach(side => {
        const jamb = new THREE.Mesh(
          new THREE.BoxGeometry(horiz ? 0.09 : trimT, dh, horiz ? trimT : 0.09),
          walnutMat
        );
        jamb.position.set(side === 0 ? x1 : x2, dh * 0.5, side === 0 ? z1 : z2);
        worldGroup.add(jamb);
      });
    }

    function addWallSconce(x, y, z) {
      const fix = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.10), ironMat);
      fix.position.set(x, y, z); worldGroup.add(fix);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 6), LS.makeEmissiveMat(0xfff4d4, 0xffcc70, 0.95));
      glow.position.set(x, y, z); worldGroup.add(glow);
      if (LS.createGlowSprite) {
        const halo = LS.createGlowSprite(0xffd28a, 1.35);
        halo.position.set(x, y, z); worldGroup.add(halo);
      }
    }

    function addBalconyRailing(x1, z1, x2, z2) {
      const dx = x2 - x1, dz = z2 - z1;
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const len = horiz ? Math.abs(dx) : Math.abs(dz);
      const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
      const railH = 1.05;
      const curb = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.16, 0.14, horiz ? 0.16 : len), extWallMat);
      curb.position.set(cx, 0.07, cz); worldGroup.add(curb);
      [0.20, railH].forEach(ry => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len : 0.05, 0.05, horiz ? 0.05 : len), ironMat);
        bar.position.set(cx, ry, cz); worldGroup.add(bar);
      });
      // Sleek modern glass + dark bronze balcony balustrade
      const gPanel = new THREE.Mesh(new THREE.BoxGeometry(horiz ? len - 0.08 : 0.02, railH - 0.24, horiz ? 0.02 : len - 0.08), glassMat);
      gPanel.position.set(cx, 0.62, cz); worldGroup.add(gPanel);
      const posts = Math.max(3, Math.round(len / 1.1));
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.045, railH - 0.12, 0.045), ironMat);
        p.position.set(x1 + dx * t, 0.12 + (railH - 0.12) * 0.5, z1 + dz * t);
        worldGroup.add(p);
      }
      addCol(cx, cz, horiz ? len * 0.5 : 0.12, horiz ? 0.12 : len * 0.5);
    }

    const portraitLoader = new THREE.TextureLoader();
    function addPortraitFrame(x, y, z, rotY, w, h, imgPath, fallbackTitle, fallbackBg) {
      const fg = new THREE.Group();
      fg.position.set(x, y, z); fg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.06), espressoMat);
      fg.add(frame);
      const matB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.07), creamTrimMat);
      fg.add(matB);
      let artMat;
      if (imgPath) {
        // Warm cream matte until image completes; NPOT-safe LinearFilter prevents black frames on mobile WebGL!
        artMat = new THREE.MeshBasicMaterial({ color: 0xf7efe2 });
        const url = imgPath + (imgPath.indexOf('?') === -1 ? '?v=202604o' : '');
        portraitLoader.load(url, function (tex) {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.encoding = THREE.sRGBEncoding;
          tex.needsUpdate = true;
          artMat.color.setHex(0xffffff);
          artMat.map = tex;
          artMat.needsUpdate = true;
        });
      } else {
        artMat = new THREE.MeshBasicMaterial({
          map: LS.createSignTexture(fallbackTitle || '✨ Home', {
            bg: fallbackBg || '#f8efe2', border: '#7c4d2e', color: '#3b281c',
            font: 'bold 26px sans-serif', width: 320, height: 220
          })
        });
      }
      const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
      art.userData.noBatch = true;
      art.position.z = 0.042; fg.add(art);
      worldGroup.add(fg);
    }

    function addPlant(x, z, kind, scale) {
      if (LS.ghibli && LS.ghibli.buildPaintedPottedPlant) {
        const pt = LS.ghibli.buildPaintedPottedPlant(kind || 'lemon', scale || 0.92);
        pt.position.set(x, 0, z); worldGroup.add(pt);
      } else {
        const pt = createPottedTree(0x5c3721, 0x3b7d48, null);
        pt.position.set(x, 0, z); pt.scale.setScalar(scale || 0.92); worldGroup.add(pt);
      }
    }

    // -----------------------------------------------------------------------
    // OUTER & PARTITION WALLS (EXACT BLUEPRINT SILHOUETTE!)
    // -----------------------------------------------------------------------
    // 1. ENTRY Alcove (North-Center: x -3.6..-0.6, z -8.6..-4.8)
    addWall(-3.6, -8.6, -0.6, -8.6);   // North Entry Door wall
    addWall(-3.6, -8.6, -3.6, -6.2);   // West Entry wall stepping into Living Room
    addWall(-0.6, -8.6, -0.6, -4.8);   // East Entry wall dividing Entry & Kitchen

    // 2. LIVING ROOM Outer Walls (West Wing: x -12.0..-3.6, z -6.2..+3.2)
    addWall(-12.0, -6.2, -3.6, -6.2);  // Living North wall (L-sectional back)
    addWall(-12.0, -6.2, -12.0, 3.2);  // Living West outer wall (L-sectional + Piano!)
    // Living South Balcony Wall (z = +3.2) with WIDE 3.2m OPEN SLIDING GLASS BALCONY DOORS!
    addWall(-12.0, 3.2, -10.8, 3.2);
    addDoorwayFrame(-10.8, 3.2, -7.6, 3.2, 2.95);
    addWall(-7.6, 3.2, -5.8, 3.2);

    // 3. SW OPEN-SKY BALCONY Railings (x -12.0..-6.2, z +3.2..+6.8)
    addBalconyRailing(-12.0, 3.2, -12.0, 6.8);
    addBalconyRailing(-12.0, 6.8, -6.2, 6.8);
    addBalconyRailing(-6.2, 3.2, -6.2, 6.8);

    // 4. TV ROOM Alcove Walls (South-Center-West: x -5.8..+0.6, z +1.8..+8.4)
    addWall(-5.8, 1.8, -5.8, 8.4);     // West TV & Dual Bookshelves wall!
    addWall(-5.8, 8.4, 0.6, 8.4);      // South TV Room window wall
    addWall(0.6, 3.2, 0.6, 8.4);       // East TV Room sofa-back wall!
    // Solid South Dining Wall sealing the gap between TV Room (x=0.6) & Bedroom 2 (x=3.4)!
    addWall(0.6, 3.2, 3.4, 3.2);
    addWallSconce(2.0, 2.35, 3.04);
    // v2: Partial wall between Living Room & TV Room (approved floor plan), leaving
    // a wide 3.8m opening (x -3.2..+0.6) from the open-plan Dining into the TV Room.
    addWall(-5.8, 1.8, -3.2, 1.8);
    addWallSconce(-4.5, 2.25, 1.64);

    // 5. CHEF KITCHEN North Outer Wall (x -0.6..+5.0, z = -7.6)
    addWall(-0.6, -7.6, 5.0, -7.6);
    // Partition wall separating Chef Kitchen & Master Bedroom (x = +5.0, z -8.4..-1.6, sealed flush!)
    addWall(5.0, -8.4, 5.0, -1.6);

    // 6. MASTER BEDROOM + PRIVATE ENSUITE Walls (NE: x +5.0..+13.0, z -8.4..-1.6)
    addWall(5.0, -8.4, 13.0, -8.4);    // Master + Ensuite North outer wall
    addWall(13.0, -8.4, 13.0, -1.6);   // Ensuite East outer wall
    // Master South partition wall (z = -1.6) with wide 2.0m hallway doorway (x +5.2..+7.2)!
    addDoorwayFrame(5.2, -1.6, 7.2, -1.6, 2.75);
    addWall(7.2, -1.6, 13.0, -1.6);
    // Master <-> Ensuite divider (x = +10.8) with open 1.9m doorway (z -3.8..-1.9)!
    addWall(10.8, -8.4, 10.8, -3.8);
    addDoorwayFrame(10.8, -3.8, 10.8, -1.9, 2.70);

    // 7. HALLWAY FAMILY BATHROOM Walls (East-Center: x +7.8..+12.4, z -1.6..+1.2)
    addWall(12.4, -1.6, 12.4, 1.2);    // Bath East outer wall
    addWall(7.8, 1.2, 12.4, 1.2);      // Bath South wall (backs Bedroom 2!)
    // Bath West wall (x = +7.8) with open 1.8m doorway from East Hallway (z -1.0..+0.8)!
    addWall(7.8, -1.6, 7.8, -1.0);
    addDoorwayFrame(7.8, -1.0, 7.8, 0.8, 2.65);

    // 8. BEDROOM 2 — LAILA & SALMA'S TWIN BEDROOM (SE: x +3.4..+12.4, z +1.2..+8.6)
    // v2: Bedroom 2 door now opens off the East Hallway (approved plan: door left of the closet)
    addWall(3.4, 1.2, 5.2, 1.2);       // North wall (Dining side)
    addDoorwayFrame(5.2, 1.2, 6.8, 1.2, 2.80);
    addWall(6.8, 1.2, 7.8, 1.2);       // North wall (Hall side, closet wall continues behind Bath)
    addWall(12.4, 1.2, 12.4, 8.6);     // East outer wall
    addWall(3.4, 8.6, 12.4, 8.6);      // South outer wall (sunny bedroom window!)
    // West Bedroom 2 wall (x = +3.4) — v2: closed (door moved to the hallway wall)
    addWall(3.4, 1.2, 3.4, 8.6);

    // -----------------------------------------------------------------------
    // CEILINGS (ONLY OVER INTERIOR ROOMS — SW BALCONY IS OPEN TO SUNLIT SKY!)
    // + Warm Recessed Glowing Ceiling Pendants!
    // -----------------------------------------------------------------------
    function addCeiling(x1, z1, x2, z2) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), ceilMat);
      m.rotation.x = Math.PI / 2;
      m.position.set((x1 + x2) * 0.5, WALL_H - 0.02, (z1 + z2) * 0.5);
      worldGroup.add(m);
    }
    addCeiling(-3.6, -8.6, -0.6, -4.8);
    addCeiling(-12.0, -6.2, -3.6, 3.2);
    addCeiling(-3.6, -7.6, 5.0, 3.2);
    addCeiling(-5.8, 1.8, 0.6, 8.4);
    addCeiling(5.0, -8.4, 13.0, -1.6);
    addCeiling(5.0, -1.6, 12.4, 1.2);
    addCeiling(3.4, 1.2, 12.4, 8.6);

    [
      [-7.6, -1.5, 0xffe4b0],  // Living Room
      [-0.1, 0.5, 0xffe2a8],   // Central Dining
      [2.2, -4.5, 0xfff0cc],   // Chef Kitchen Island
      [-2.8, 5.2, 0xffe0a8],   // TV Room
      [8.2, -4.8, 0xffdfb0],   // Master Bedroom
      [8.2, 4.8, 0xffe0cc],    // Bedroom 2 (Laila & Salma)
      [10.2, -0.2, 0xf2fbff]   // Family Bathroom
    ].forEach(lp => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.65, 5), ironMat);
      cord.position.set(lp[0], WALL_H - 0.34, lp[1]); worldGroup.add(cord);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 12), espressoMat);
      shade.position.set(lp[0], WALL_H - 0.68, lp[1]); worldGroup.add(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.10, 8, 6), LS.makeEmissiveMat(0xfff7dc, lp[2], 0.94));
      bulb.position.set(lp[0], WALL_H - 0.80, lp[1]); worldGroup.add(bulb);
      if (LS.createGlowSprite) {
        const halo = LS.createGlowSprite(lp[2], 1.5);
        halo.position.set(lp[0], WALL_H - 0.80, lp[1]); worldGroup.add(halo);
      }
    });

    // -----------------------------------------------------------------------
    // 1. ENTRY (North-Center: x -3.6..-0.6, z -8.6..-4.8)
    // Studio Ghibli Charcoal Front Door w/ Warm-Oak Frame, Lever/Deadbolt,
    // Keys & Umbrella, 2-Tier Shoe Rack, Wall Calendar, Peg Rail & Canvas Tote!
    // -----------------------------------------------------------------------
    const AF = LS.aptFurniture;
    if (AF && AF.buildGhibliFrontDoorEntry) {
      const frontEntry = AF.buildGhibliFrontDoorEntry();
      frontEntry.position.set(-2.1, 0, -8.46);
      frontEntry.scale.set(0.94, 1.0, 1.0);
      worldGroup.add(frontEntry);
    }
    addWallSconce(-3.44, 2.05, -7.15);
    W.zones.push({
      id: 'exit_interior',
      label: 'Step Outside to Gated Community 🚪🏡',
      pos: new THREE.Vector3(-2.1, 0, -7.65),
      radius: 1.75
    });

    // -----------------------------------------------------------------------
    // 2. LIVING ROOM (West Wing: x -12.0..-3.6, z -6.2..+3.2)
    // Sculpted Grey L-Sectional Sofa w/ Mom & 3D Dad, Round Oak Coffee Table,
    // Arch Floor Lamp, Vinyl Turntable Stand, Boho Rug w/ Sleeping Ginger Cat,
    // Potted Monstera, Family Portrait Gallery, & Sculpted Upright Walnut Piano!
    // -----------------------------------------------------------------------
    if (AF && AF.buildBalconyKilimRug) {
      const livingRug = AF.buildBalconyKilimRug('terracotta', 4.8, 3.4);
      livingRug.position.set(-7.80, 0, -2.55);
      worldGroup.add(livingRug);
    } else {
      const livingRug = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 4.2),
        LS.makeSurfaceMat(LS.createWovenRugTexture('#6e6259', '#4d433c', '#a89684'))
      );
      livingRug.rotation.x = -Math.PI / 2;
      livingRug.position.set(-7.80, 0.014, -2.55);
      livingRug.receiveShadow = true;
      worldGroup.add(livingRug);
    }

    if (AF && AF.buildSculptedGreySectional) {
      worldGroup.add(AF.buildSculptedGreySectional());
    }
    addCol(-8.45, -5.32, 2.75, 0.56);
    addCol(-10.85, -3.20, 0.56, 1.65);

    // Sculpted Round Warm-Oak Coffee Table (Centered on Rug w/ Steaming Coffee Mugs & Open Book!)
    if (AF && AF.buildRoundOakCoffeeTable) {
      const ctG = AF.buildRoundOakCoffeeTable({ radius: 0.68, height: 0.44, mugs: true });
      ctG.position.set(-7.80, 0, -2.55);
      worldGroup.add(ctG);
    }
    [[-0.36, -0.22], [0.34, 0.18]].forEach((m, idx) => {
      const steam = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), LS.makeToonMat(0xffffff, { transparent: true, opacity: 0.44 }));
      steam.position.set(-7.80 + m[0], 0.66, -2.55 + m[1]);
      steam.userData = { baseY: 0.66, phase: idx * 2.1 };
      worldGroup.add(steam); W.coffeeSteams.push(steam);
    });
    W.colliders.push({ type: 'circle', x: -7.80, z: -2.55, r: 0.72 });

    // Curved Arch Floor Lamp beside NE corner of the Living Room Sectional!
    if (AF && AF.buildArchFloorLamp) {
      const lamp = AF.buildArchFloorLamp();
      lamp.position.set(-5.15, 0, -5.45);
      lamp.rotation.y = Math.PI * 0.85;
      worldGroup.add(lamp);
      W.colliders.push({ type: 'circle', x: -5.15, z: -5.45, r: 0.24 });
    }

    // Vintage Wooden Vinyl Turntable Stand + Record Sleeves along the East Living Wall!
    if (AF && AF.buildVinylTurntableStand) {
      const vinylStand = AF.buildVinylTurntableStand();
      vinylStand.position.set(-4.30, 0, -4.45);
      vinylStand.rotation.y = -0.65;
      worldGroup.add(vinylStand);
      W.colliders.push({ type: 'circle', x: -4.30, z: -4.45, r: 0.36 });
    }

    // Round boho rug and sleeping cat removed from Living Room per user request

    // Warm Wall Sconces above Living Room L-Sectional (empty portrait frames removed!)
    addWallSconce(-9.4, 2.25, -6.04);
    addWallSconce(-5.4, 2.25, -6.04);
    // v2: Family picture gallery between the sconces (real family portrait art, not empty frames)
    [['mom', -8.70], ['laila', -7.92], ['salma', -7.14], ['dad', -6.36]].forEach(pf => {
      addPortraitFrame(pf[1], 1.86, -6.03, 0, 0.52, 0.62,
        'assets/ghibli_showcase/portraits/' + pf[0] + '_card.jpg', pf[0], '#f8efe2');
    });

    // Lush Potted Monstera Plant between L-Sectional & Piano!
    if (AF && AF.buildSculptedHouseplant) {
      const monstera = AF.buildSculptedHouseplant('monstera');
      monstera.position.set(-11.25, 0, -0.35);
      monstera.scale.setScalar(1.15);
      worldGroup.add(monstera);
    }
    W.colliders.push({ type: 'circle', x: -11.25, z: -0.35, r: 0.38 });

    // LAILA'S SCULPTED UPRIGHT WALNUT PIANO + BENCH + SHEET MUSIC + METRONOME!
    if (AF && AF.buildSculptedUprightPiano) {
      const pianoG = AF.buildSculptedUprightPiano();
      pianoG.position.set(-11.30, 0, 1.35);
      pianoG.rotation.y = Math.PI / 2; // Faces East into Living Room!
      worldGroup.add(pianoG);
    }
    addCol(-11.05, 1.35, 0.66, 0.96);
    W.zones.push({
      id: 'home_piano',
      label: "Play Laila's Piano for Mom & Dad 🎹✨",
      pos: new THREE.Vector3(-9.75, 0, 1.35),
      radius: 2.2
    });

    // MOM & 3D DAD SEATED TOGETHER ON THE LIVING ROOM L-SECTIONAL SOFA!
    LS.spawnWorldNPCs(worldGroup, [
      {
        name: 'Mom ☕',
        line: 'Good morning {leader}! Play us a song on the piano, or relax on our sunny balcony! 💛🎹🌿',
        lines: [
          'Good morning {leader}! Play us a song on the piano, or relax on our sunny balcony! 💛🎹🌿',
          'Our new apartment looks so warm and cozy, {leader}! ☀️☕',
          'Grab a healthy snack at the marble kitchen island whenever you want! 🍎💛'
        ],
        pos: new THREE.Vector3(-6.82, 0.0, -5.04),
        baseRot: -0.10,
        seated: true,
        seatedMode: 'sofa_sit',
        char: {
          scale: 1.00,
          portraitStyle: 'mom',
          topColor: 0xeba0ab,
          bottomColor: 0x3d5a80,
          shoeColor: 0x8b4c56,
          longHair: true
        }
      },
      {
        name: 'Dad ☕',
        line: 'Good morning {leader}! Open our Enchanted Bookshelves in the TV Room, or spin the Magic Globe in your bedroom! 🌍📚',
        lines: [
          'Good morning {leader}! Open our Enchanted Bookshelves in the TV Room, or spin the Magic Globe in your bedroom! 🌍📚',
          'Best coffee spot in the house right here on the sectional with Mom, {leader}! ☕☀️',
          'I can\'t wait to hear your next piano recital, {leader}! 🎹💛'
        ],
        pos: new THREE.Vector3(-8.62, 0.0, -5.06),
        baseRot: 0.12,
        seated: true,
        seatedMode: 'sofa_sit',
        char: {
          scale: 1.00,
          portraitStyle: 'dad',
          topColor: 0xf8f6f2,
          bottomColor: 0x2b3a4a,
          shoeColor: 0x4b3426,
          pants: true
        }
      }
    ]);

    // -----------------------------------------------------------------------
    // 3. OPEN-SKY SOUTH-WEST BALCONY (x -12.0..-6.2, z +3.2..+6.8)
    // Open sliding glass doors, 2 Sculpted Wooden Mid-Century Armchairs,
    // Round Oak Bistro Table, Potted Monstera & Variegated Snake Plant!
    // -----------------------------------------------------------------------
    [-10.45, -7.95].forEach(gx => {
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.06), ironMat);
      fTop.position.set(gx, 2.86, 3.24); worldGroup.add(fTop);
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.06), ironMat);
      fBot.position.set(gx, 0.06, 3.24); worldGroup.add(fBot);
      const gPane = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.72, 0.025), glassMat);
      gPane.position.set(gx, 1.46, 3.24); worldGroup.add(gPane);
    });

    if (AF && AF.buildWoodenArmchair) {
      [[-10.15, 5.15, 0.62, 0xe7d8c2], [-8.05, 5.15, -0.62, 0xd8c3a5]].forEach(ch => {
        const arm = AF.buildWoodenArmchair(ch[3]);
        arm.position.set(ch[0], 0, ch[1]);
        arm.rotation.y = ch[2];
        worldGroup.add(arm);
        W.colliders.push({ type: 'circle', x: ch[0], z: ch[1], r: 0.44 });
      });
    }
    if (AF && AF.buildRoundOakCoffeeTable) {
      const balTbl = AF.buildRoundOakCoffeeTable({ radius: 0.42, height: 0.48 });
      balTbl.position.set(-9.10, 0, 5.25);
      worldGroup.add(balTbl);
    }
    W.colliders.push({ type: 'circle', x: -9.10, z: 5.25, r: 0.40 });
    if (AF && AF.buildSculptedHouseplant) {
      const bMon = AF.buildSculptedHouseplant('monstera');
      bMon.position.set(-11.35, 0, 5.75); worldGroup.add(bMon);
      const bSnk = AF.buildSculptedHouseplant('snake');
      bSnk.position.set(-6.85, 0, 5.75); worldGroup.add(bSnk);
    }

    // -----------------------------------------------------------------------
    // 4. TV ROOM ALCOVE (South-Center-West: x -5.8..+0.6, z +1.8..+8.4)
    // Wall-mounted Animated TV + Mid-Century Oak Media Console centered directly
    // opposite the Turquoise-Teal 3-Seat Sofa (z = 5.35), ONE Enchanted Bookshelf
    // w/ Pothos, Glass Coffee Table, Snake Plant & Sunny Window!
    // -----------------------------------------------------------------------
    if (AF && AF.buildBalconyKilimRug) {
      const tvRug = AF.buildBalconyKilimRug('sage', 4.0, 3.8);
      tvRug.position.set(-2.75, 0, 5.35);
      tvRug.rotation.y = Math.PI / 2;
      worldGroup.add(tvRug);
    } else {
      const tvRug = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 3.8),
        LS.makeSurfaceMat(LS.createWovenRugTexture('#8c7f73', '#665b52', '#baa998'))
      );
      tvRug.rotation.x = -Math.PI / 2; tvRug.position.set(-2.75, 0.014, 5.35); worldGroup.add(tvRug);
    }

    const tvC = document.createElement('canvas');
    tvC.width = 256; tvC.height = 160;
    W.tvCanvas = tvC; W.tvCtx = tvC.getContext('2d');
    W.tvScreenMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tvC) });
    if (AF && AF.buildMidCenturyMediaConsole) {
      const tvStand = AF.buildMidCenturyMediaConsole({ tvScreenMat: W.tvScreenMat });
      tvStand.position.set(-5.36, 0, 5.35);
      tvStand.rotation.y = Math.PI / 2;
      worldGroup.add(tvStand);
    }
    addCol(-5.36, 5.35, 0.36, 1.12);
    W.zones.push({
      id: 'home_tv_room',
      label: 'Watch Cozy TV or Play Video Games 📺🎮',
      pos: new THREE.Vector3(-3.8, 0, 5.35),
      radius: 2.2
    });

    // SYMMETRICAL FLANKED STANDALONE WOODEN BOOKSHELVES (North Enchanted + South Clean Standalone!)
    if (AF && AF.buildStandaloneWoodenBookshelf) {
      const bsNorth = AF.buildStandaloneWoodenBookshelf(true, 0);
      bsNorth.position.set(-5.36, 0, 3.45);
      bsNorth.rotation.y = Math.PI / 2;
      worldGroup.add(bsNorth);
      addCol(-5.36, 3.45, 0.28, 0.58);

      const bsSouth = AF.buildStandaloneWoodenBookshelf(false, 3);
      bsSouth.position.set(-5.36, 0, 7.25);
      bsSouth.rotation.y = Math.PI / 2;
      worldGroup.add(bsSouth);
      addCol(-5.36, 7.25, 0.28, 0.58);
    } else if (AF && AF.buildSculptedIndustrialBookshelf) {
      const bsG = AF.buildSculptedIndustrialBookshelf(true);
      bsG.position.set(-5.36, 0, 3.45);
      bsG.rotation.y = Math.PI / 2;
      worldGroup.add(bsG);
      addCol(-5.36, 3.45, 0.28, 0.58);
    }
    if (LS.createGlowSprite) {
      const bHalo = LS.createGlowSprite(0xffd166, 2.0);
      bHalo.position.set(-4.95, 1.38, 3.45); worldGroup.add(bHalo);
    }
    for (let s = 0; s < 5; s++) {
      const st = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.06, 0),
        LS.makeEmissiveMat(s % 2 === 0 ? 0xfff3b0 : 0x93c5fd, s % 2 === 0 ? 0xffd166 : 0x38bdf8, 0.92)
      );
      st.userData = { phase: s * 1.25, bx: -4.92 + (s % 2) * 0.12, bz: 2.95 + s * 0.24 };
      worldGroup.add(st); W.bookshelfStars.push(st);
    }
    W.zones.push({
      id: 'magic_bookshelf',
      label: 'Open Enchanted Storybook Bookshelf (Ancient Egypt & Beyond) 📚✨',
      pos: new THREE.Vector3(-4.15, 0, 3.45),
      radius: 2.2
    });

    // Modern Rounded-Corner Wooden Coffee Table + Colorful Game Controllers centered with TV & Couch!
    if (AF && AF.buildGlassCoffeeTable) {
      const tvCt = AF.buildGlassCoffeeTable();
      tvCt.position.set(-2.75, 0, 5.35);
      worldGroup.add(tvCt);
    }
    [[-2.75, 4.92, 0xff5d8f], [-2.75, 5.78, 0x38bdf8]].forEach(gp => {
      const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.042, 0.24), LS.makeToonMat(gp[2]));
      ctrl.position.set(gp[0], 0.452, gp[1]); worldGroup.add(ctrl);
    });
    addCol(-2.75, 5.35, 0.46, 0.68);

    // Lush Turquoise-Teal 3-Seat Cozy Sofa w/ Cream Knit Throw facing the Centered TV!
    if (AF && AF.buildMustardCozySofa) {
      const tvSofaG = AF.buildMustardCozySofa('teal');
      tvSofaG.position.set(-0.35, 0, 5.35);
      tvSofaG.rotation.y = -Math.PI / 2;
      worldGroup.add(tvSofaG);
    }
    addCol(-0.35, 5.35, 0.54, 1.48);

    if (AF && AF.buildSculptedHouseplant) {
      const tvSnake = AF.buildSculptedHouseplant('snake');
      tvSnake.position.set(-0.42, 0, 7.65); worldGroup.add(tvSnake);
    }

    // Wide Sunny South Picture Window in TV Room!
    const vistaTex = (LS.aptFurniture && LS.aptFurniture.createGhibliWindowVistaTex)
      ? LS.aptFurniture.createGhibliWindowVistaTex()
      : createWindowVistaTexture();
    if (vistaTex) vistaTex.encoding = THREE.sRGBEncoding;
    const vistaMat = new THREE.MeshBasicMaterial({ map: vistaTex });
    const tvWin = createDetailedWindow(3.3, 1.85, vistaMat, espressoMat, null);
    tvWin.position.set(-2.65, 2.25, 8.24); tvWin.rotation.y = Math.PI; worldGroup.add(tvWin);

    // -----------------------------------------------------------------------
    // 5. OPEN CENTRAL HALLWAY (x -3.6..+3.4, z -1.8..+3.0)
    // Open, uncluttered central floor connecting Entry, Living Room, TV Room,
    // Chef Kitchen, and Laila & Salma's Bedroom.
    // v2: dining table removed - the open center is kept clear.
    // -----------------------------------------------------------------------

    // -----------------------------------------------------------------------
    // 6. STUDIO GHIBLI CHEF KITCHEN (North-Center-East: x -0.6..+4.9, z -7.6..-1.6)
    // All 11 bespoke sculpted kitchen pieces: Rounded Stainless Fridge w/ Magnets,
    // 4-Burner Stove/Oven w/ Copper Saucepan & Range Hood, Warm-Oak Sink Cabinet
    // w/ Gooseneck Faucet & 3 Potted Herbs, Microwave, Electric Kettle, Retro Cream
    // Coffee Maker, Copper 2-Slot Toaster, Glass Blender, Glass-Front Pantry Hutch,
    // & Warm-Oak Marble Kitchen Island w/ Fruit Bowl & 3 Industrial Bar Stools!
    // -----------------------------------------------------------------------
    const KF = LS.aptFurniture;
    if (KF && KF.buildKitchenFridge) {
      // 1) NW Corner: Rounded Stainless Fridge / Freezer w/ 3 Pastel Sticky-Notes & Magnets
      const fridge = KF.buildKitchenFridge();
      fridge.position.set(0.06, 0, -6.98);
      worldGroup.add(fridge);

      // 2) North Wall Left: Stainless 4-Burner Stove / Oven w/ Simmering Red-Copper Saucepan + Range Hood!
      const stove = KF.buildKitchenStoveOven();
      stove.position.set(1.06, 0, -7.02);
      worldGroup.add(stove);
      const hood = KF.buildRangeHood();
      hood.position.set(1.06, 2.02, -7.12);
      worldGroup.add(hood);

      // 3) North Wall Center: Warm-Oak Paneled Sink Base Cabinet w/ Marble Top, Faucet & 3 Potted Herbs!
      const sinkCab = KF.buildKitchenSinkCabinet();
      sinkCab.position.set(2.48, 0, -7.02);
      worldGroup.add(sinkCab);

      // 4) North-East Counter + Stainless Microwave & Brushed Stainless Electric Kettle!
      const neCounter = KF.buildKitchenCounterUnit(1.38, 0.78);
      neCounter.position.set(4.14, 0, -7.02);
      worldGroup.add(neCounter);

      const microwave = KF.buildMicrowave();
      microwave.position.set(3.84, 0.90, -7.06);
      worldGroup.add(microwave);

      const kettle = KF.buildElectricKettle();
      kettle.position.set(4.48, 0.90, -7.00);
      kettle.rotation.y = -0.38;
      worldGroup.add(kettle);

      // Sculpted Warm-Oak Shaker Upper Wall Cabinets + Warm Golden Under-Cabinet LED Glow!
      if (KF.buildSculptedUpperCabinets) {
        const upCab = KF.buildSculptedUpperCabinets(3.26, 4);
        upCab.position.set(3.20, 2.46, -7.24);
        worldGroup.add(upCab);
      }

      // 5) West Return Warm-Oak Counter (facing East!) w/ Retro Coffee Maker, Copper Toaster & Glass Blender!
      const westCounter = KF.buildKitchenCounterUnit(1.52, 0.72);
      westCounter.position.set(-0.06, 0, -5.66);
      westCounter.rotation.y = Math.PI / 2;
      worldGroup.add(westCounter);

      const coffeeMaker = KF.buildCoffeeMaker();
      coffeeMaker.position.set(-0.08, 0.90, -6.14);
      coffeeMaker.rotation.y = Math.PI / 2;
      worldGroup.add(coffeeMaker);

      const toaster = KF.buildCopperToaster();
      toaster.position.set(-0.04, 0.90, -5.62);
      toaster.rotation.y = Math.PI / 2;
      worldGroup.add(toaster);

      const blender = KF.buildBlender();
      blender.position.set(-0.06, 0.90, -5.14);
      blender.rotation.y = Math.PI / 2;
      worldGroup.add(blender);

      // 6) East Pantry Wall: Warm-Oak Glass-Front Pantry Hutch stocked w/ Jars, Canisters & Woven Baskets!
      const pantryHutch = KF.buildGlassPantryHutch();
      pantryHutch.position.set(4.56, 0, -5.30);
      pantryHutch.rotation.y = -Math.PI / 2;
      worldGroup.add(pantryHutch);

      // 7) Center Kitchen: Warm-Oak Paneled Marble Kitchen Island w/ Ceramic Fruit Bowl & Single Counter Stool!
      const island = KF.buildKitchenIsland();
      island.position.set(2.22, 0, -3.82);
      worldGroup.add(island);

      // v2: 3 bar stools along the island's dining side (approved plan)
      [1.52, 2.22, 2.92].forEach(sx => {
        const stool = KF.buildIndustrialBarStool();
        stool.position.set(sx, 0, -3.14);
        worldGroup.add(stool);
      });
    }

    // Kitchen colliders (wide, smooth wrap-around walkways around all 4 sides of the Island!)
    addCol(2.22, -7.02, 2.66, 0.44);   // North Kitchen Wall (Fridge + Stove + Sink + NE Counter)
    addCol(-0.06, -5.66, 0.40, 0.78);  // West Return Appliance Counter
    addCol(4.56, -5.30, 0.30, 0.64);   // East Glass-Front Pantry Hutch
    addCol(2.22, -3.82, 1.13, 0.56);   // Kitchen Island (clean unobstructed 4-sided walkways)
    addCol(2.22, -3.14, 0.94, 0.24);   // v2: 3 Counter Stools in front of Island
    W.zones.push({
      id: 'home_kitchen_snack',
      label: 'Grab a Healthy Snack at the Kitchen Island 🍎🫐',
      pos: new THREE.Vector3(2.22, 0, -2.35),
      radius: 2.40
    });

    // -----------------------------------------------------------------------
    // 7. PARENTS' MASTER BEDROOM + PRIVATE ENSUITE (NE: x +5.0..+13.0, z -8.4..-1.6)
    // Earthy Ghibli Parents' Suite: Walnut & Olive-Sage Master Bed, 2 Nightstands
    // w/ Lamps, Open-Center Oak Wardrobe w/ Hanging Clothes & Ivy, 6-Drawer Credenza
    // Dresser, Tall Vanity Chest w/ Tilt Mirror & Macrame, Leaning Floor Mirror &
    // Blanket Basket, Reading Armchair + Stump Side Table, Kilim Rug w/ Sleeping Cat,
    // Potted Rubber Plant, & Private Sculpted Ensuite Bathroom!
    // -----------------------------------------------------------------------
    if (AF && AF.buildParentsKilimRugWithCat) {
      const kilimCat = AF.buildParentsKilimRugWithCat();
      kilimCat.position.set(7.95, 0, -4.35);
      worldGroup.add(kilimCat);
    }

    if (AF && AF.buildSculptedMasterBed) {
      const mbG = AF.buildSculptedMasterBed();
      mbG.position.set(7.95, 0, -6.92);
      worldGroup.add(mbG);
    }
    addCol(7.95, -6.92, 1.15, 1.15);

    // Two Sculpted Walnut Nightstands w/ Lathe-Turned Ceramic Lamps flanking Master Bed!
    [6.30, 9.60].forEach(nx => {
      if (AF && AF.buildSculptedNightstandWithLamp) {
        const ns = AF.buildSculptedNightstandWithLamp(false);
        ns.position.set(nx, 0, -7.86);
        worldGroup.add(ns);
      }
      addCol(nx, -7.86, 0.34, 0.30);
    });

    // NW Corner Lush Potted Rubber Plant!
    if (AF && AF.buildRubberPlant) {
      const rub = AF.buildRubberPlant();
      rub.position.set(5.48, 0, -7.84);
      worldGroup.add(rub);
    }

    // West Wall: Open-Center Oak Sliding Wardrobe w/ Hanging Clothes & Cascading Ivy!
    if (AF && AF.buildParentsWardrobe) {
      const pWard = AF.buildParentsWardrobe();
      pWard.position.set(5.46, 0, -5.65);
      pWard.rotation.y = Math.PI / 2;
      worldGroup.add(pWard);
      addCol(5.46, -5.65, 0.34, 0.96);
    }

    // West Reading Corner (clear of South hallway doorway!): Wooden Armchair + Tree-Stump Side Table!
    if (AF && AF.buildParentsReadingNook) {
      const nook = AF.buildParentsReadingNook();
      nook.position.set(5.68, 0, -3.55);
      nook.rotation.y = Math.PI * 0.42;
      worldGroup.add(nook);
      W.colliders.push({ type: 'circle', x: 5.75, z: -3.55, r: 0.52 });
    }

    // East Wall (North of Ensuite Doorway): Tall 4-Drawer Vanity Chest w/ Tilt Mirror, Perfumes & Macrame!
    if (AF && AF.buildParentsVanityChest) {
      const vChest = AF.buildParentsVanityChest();
      vChest.position.set(10.36, 0, -5.55);
      vChest.rotation.y = -Math.PI / 2;
      worldGroup.add(vChest);
      addCol(10.36, -5.55, 0.30, 0.58);
    }

    // South Wall: Wide 6-Drawer Mid-Century Walnut Credenza Dresser w/ Books & Dried-Branch Vase!
    if (AF && AF.buildParentsCredenzaDresser) {
      const cred = AF.buildParentsCredenzaDresser();
      cred.position.set(8.35, 0, -2.06);
      cred.rotation.y = Math.PI;
      worldGroup.add(cred);
      addCol(8.35, -2.06, 0.86, 0.30);
    }

    // Leaning floor mirror and woven basket removed per user request

    // Private ENSUITE Bathroom (x +10.8..+13.0, z -8.4..-1.6) — All Sculpted!
    if (AF && AF.buildSculptedBathroomVanity) {
      const enVan = AF.buildSculptedBathroomVanity(1.48, false);
      enVan.position.set(12.56, 0, -4.45);
      enVan.rotation.y = -Math.PI / 2;
      worldGroup.add(enVan);
    }
    if (AF && AF.buildSculptedToilet) {
      const enToilet = AF.buildSculptedToilet();
      enToilet.position.set(12.52, 0, -2.55);
      enToilet.rotation.y = -Math.PI / 2;
      worldGroup.add(enToilet);
    }
    if (AF && AF.buildWalkInShowerUnit) {
      const enShower = AF.buildWalkInShowerUnit(1.38);
      enShower.position.set(12.05, 0, -6.15);
      worldGroup.add(enShower);
    }
    addCol(12.52, -4.45, 0.36, 0.78);

    // -----------------------------------------------------------------------
    // 8. HALLWAY FAMILY BATHROOM (East-Center: x +7.8..+12.4, z -1.6..+1.2)
    // Sculpted Double-Sink Marble Vanity, Brass Mirror, Toilet & Walk-In Shower!
    // -----------------------------------------------------------------------
    if (AF && AF.buildSculptedBathroomVanity) {
      const fbVan = AF.buildSculptedBathroomVanity(1.68, true);
      fbVan.position.set(9.45, 0, -1.16);
      worldGroup.add(fbVan);
    }
    if (AF && AF.buildSculptedToilet) {
      const fbToilet = AF.buildSculptedToilet();
      fbToilet.position.set(11.82, 0, 0.45);
      fbToilet.rotation.y = -Math.PI / 2;
      worldGroup.add(fbToilet);
    }
    if (AF && AF.buildWalkInShowerUnit) {
      const fbShower = AF.buildWalkInShowerUnit(1.42);
      fbShower.position.set(10.85, 0, -0.75);
      fbShower.rotation.y = Math.PI / 2;
      worldGroup.add(fbShower);
    }
    addCol(9.45, -1.16, 0.84, 0.34);

    // -----------------------------------------------------------------------
    // 9. BEDROOM 2 — LAILA & SALMA'S TWIN BEDROOM (SE: x +3.4..+12.4, z +1.2..+8.6)
    //  - One Two-Tone Natural Oak & Taupe-Grey Wardrobe (North Wall, away from door)
    //  - Salma's Slatted-Headboard Oak Twin Bed w/ Patchwork Quilt & Plush Bunny!
    //  - Laila's Colorful Floral Oak Platform Bed (closest to East wall!)
    //  - Sculpted Nightstand w/ Ceramic Lamp between Twin Beds
    //  - One Hairpin-Leg Laptop Study Desk & Tufted Cushioned Oak Chair (West Wall)
    //  - Colorful Botanical Medallion Carpet (no rainbow!), Toy Cubby & Magic Globe!
    // -----------------------------------------------------------------------
    const F = LS.aptFurniture;

    // Colorful Hand-Woven Botanical Medallion Bedroom Carpet (no rainbow!)
    const b2Rug = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 3.4),
      LS.makeSurfaceMat(
        (F && F.createColorfulSistersCarpetTex)
          ? F.createColorfulSistersCarpetTex()
          : LS.createWovenRugTexture('#3c989e', '#d86d80', '#e8ba58')
      )
    );
    b2Rug.rotation.x = -Math.PI / 2;
    b2Rug.position.set(7.55, 0.015, 4.95);
    b2Rug.receiveShadow = true;
    worldGroup.add(b2Rug);

    // v2 BEDROOM 2 LAYOUT (approved plan): full-width closet along the back (north)
    // wall right of the hallway door, twin beds side by side with headboards on the
    // East wall, a clear ~1.4m aisle between the closet and the beds, a desktop desk
    // + chair in the South-West corner and a small loveseat under the window.
    if (F && F.buildTwoToneWardrobe) {
      [7.86, 9.00, 10.14, 11.28].forEach((wx, i) => {
        const ward = F.buildTwoToneWardrobe(i % 2 === 0);
        ward.position.set(wx, 0, 1.66);
        worldGroup.add(ward);
      });
    }
    addCol(9.57, 1.66, 2.30, 0.36);

    // SALMA'S SLATTED OAK TWIN BED (headboard on East wall)
    if (F && F.buildSalmaSlattedBed) {
      const salmaBed = F.buildSalmaSlattedBed();
      salmaBed.position.set(11.20, 0, 4.10);
      salmaBed.rotation.y = -Math.PI / 2;
      worldGroup.add(salmaBed);
    }
    addCol(11.20, 4.10, 1.10, 0.72);

    // LAILA'S COLORFUL FLORAL OAK TWIN BED (side by side with Salma's)
    if (F && F.buildLailaPlatformBed) {
      const lailaBed = F.buildLailaPlatformBed();
      lailaBed.position.set(11.20, 0, 6.40);
      lailaBed.rotation.y = -Math.PI / 2;
      worldGroup.add(lailaBed);
    }
    addCol(11.20, 6.40, 1.10, 0.72);

    // Sculpted Warm Oak Nightstand + Lamp between the twin beds (against East wall)
    if (F && F.buildSculptedNightstandWithLamp) {
      const bNs = F.buildSculptedNightstandWithLamp(true);
      bNs.position.set(12.02, 0, 5.25);
      bNs.rotation.y = -Math.PI / 2;
      worldGroup.add(bNs);
    }
    addCol(12.02, 5.25, 0.28, 0.30);

    // Bookshelf stays on the West wall
    if (F && F.buildStandaloneWoodenBookshelf) {
      const b2Shelf = F.buildStandaloneWoodenBookshelf(false, 4);
      b2Shelf.position.set(3.72, 0, 4.18);
      b2Shelf.rotation.y = Math.PI / 2;
      worldGroup.add(b2Shelf);
      addCol(3.72, 4.18, 0.24, 0.58);
    }
    // Desktop desk with monitor in the South-West corner + oak chair facing it
    if (F && F.buildCreativeDesktopDesk) {
      const pcDesk = F.buildCreativeDesktopDesk();
      pcDesk.position.set(4.55, 0, 8.10);
      pcDesk.rotation.y = Math.PI;
      worldGroup.add(pcDesk);
    }
    addCol(4.55, 8.10, 0.78, 0.42);
    if (F && F.buildDiningChair) {
      const deskChair = F.buildDiningChair(0xf3d6dc);
      deskChair.position.set(4.62, 0, 7.30);
      deskChair.rotation.y = 0.12;
      worldGroup.add(deskChair);
    }
    W.colliders.push({ type: 'circle', x: 4.62, z: 7.30, r: 0.26 });

    // Small mustard loveseat under the South window, facing into the room
    if (F && F.buildMustardCozySofa) {
      const loveseat = F.buildMustardCozySofa('mustard');
      loveseat.scale.set(0.70, 0.92, 0.88);
      loveseat.position.set(6.75, 0, 7.92);
      loveseat.rotation.y = Math.PI;
      worldGroup.add(loveseat);
    }
    addCol(6.75, 7.92, 1.02, 0.46);

    // Sunny South Bedroom 2 Picture Window + Soft Pleated Linen Curtains! (empty portrait frames removed!)
    const b2Win = createDetailedWindow(2.65, 1.75, vistaMat, espressoMat, null);
    b2Win.position.set(6.65, 2.25, 8.44); b2Win.rotation.y = Math.PI; worldGroup.add(b2Win);
    if (F && F.buildPleatedCurtains) {
      const curtains = F.buildPleatedCurtains(2.65, 3.05, 0xd8c3a8);
      curtains.position.set(6.65, 1.65, 8.26);
      worldGroup.add(curtains);
    }

    // SCULPTED OAK TOY CUBBY SHELF & STICKER ALBUM (South-East Bedroom 2 Wall!)
    if (F && F.buildSculptedToyCubby) {
      const toyCubby = F.buildSculptedToyCubby();
      toyCubby.position.set(9.45, 0, 8.12);
      toyCubby.rotation.y = Math.PI;
      worldGroup.add(toyCubby);
    }
    addCol(9.45, 8.12, 1.08, 0.30);
    W.zones.push({
      id: 'toy_shelf_view',
      label: 'View Toy Shelf & Sticker Album 🎁',
      pos: new THREE.Vector3(9.10, 0, 7.05),
      radius: 2.0
    });

    // GLOWING SPINNING 3D MAGIC WORLD GLOBE (v2: moved to the West wall, beside the bookshelf)
    const globeStandG = new THREE.Group();
    globeStandG.position.set(4.10, 0, 5.95);
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.46, 0.12, 18), espressoMat);
    pedBase.position.y = 0.06; globeStandG.add(pedBase);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.78, 16), walnutMat);
    pedestal.position.y = 0.47; pedestal.castShadow = true; globeStandG.add(pedestal);
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.036, 8, 28), LS.makeEmissiveMat(0xf5c542, 0xffd166, 0.62));
    brassRing.position.y = 1.40; brassRing.rotation.z = 0.35; globeStandG.add(brassRing);
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.02, 6, 28), LS.makeEmissiveMat(0x72efdd, 0x72efdd, 0.68));
    eqRing.position.y = 1.40; eqRing.rotation.x = Math.PI / 2 - 0.25; globeStandG.add(eqRing);
    for (let i = 0; i < 4; i++) {
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), LS.makeEmissiveMat(0xfff3b0, 0xffd166, 0.9));
      st.userData = { angle: (i / 4) * Math.PI * 2 };
      globeStandG.add(st); W.globeStars.push(st);
    }
    const gc = document.createElement('canvas');
    gc.width = 256; gc.height = 128;
    const gctx = gc.getContext('2d');
    gctx.fillStyle = '#2d9cdb'; gctx.fillRect(0, 0, 256, 128);
    gctx.fillStyle = '#6fcf97';
    [[52, 46, 26, 18], [68, 84, 16, 22], [134, 42, 24, 18], [142, 78, 18, 22], [198, 48, 28, 22], [208, 92, 16, 12]].forEach(b => {
      gctx.beginPath(); gctx.ellipse(b[0], b[1], b[2], b[3], 0.2, 0, Math.PI * 2); gctx.fill();
    });
    gctx.fillStyle = 'rgba(255,255,255,0.65)';
    gctx.fillRect(0, 0, 256, 10); gctx.fillRect(0, 118, 256, 10);
    const globeTex = new THREE.CanvasTexture(gc);
    globeTex.encoding = THREE.sRGBEncoding;
    const globeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 20, 14),
      LS.makeEmissiveMat(0xffffff, 0x56cfe1, 0.34)
    );
    globeMesh.material.map = globeTex;
    globeMesh.position.y = 1.40;
    globeStandG.add(globeMesh);
    if (LS.createGlowSprite) {
      const gHalo = LS.createGlowSprite(0x72efdd, 1.95);
      gHalo.position.y = 1.40; globeStandG.add(gHalo);
    }
    worldGroup.add(globeStandG);
    W.magicGlobe = globeMesh;
    W.globeRing = brassRing;
    W.colliders.push({ type: 'circle', x: 4.10, z: 5.95, r: 0.44 });
    W.zones.push({
      id: 'magic_globe',
      label: 'Spin the Magic World Globe 🌍✨',
      pos: new THREE.Vector3(5.20, 0, 5.95),
      radius: 2.1
    });

    // -----------------------------------------------------------------------
    // ZONE LABELS, ANIMATION LOOP & OFFICIAL BLUEPRINT MINIMAP
    // -----------------------------------------------------------------------
    W.getZoneLabel = function (x, z) {
      if (x < -6.1 && z > 3.2) return 'Sunlit Balcony 🌿☀️';
      if (x >= -3.6 && x <= -0.6 && z < -4.8) return 'Apartment Entry 🚪';
      if (x >= -5.8 && x <= 0.6 && z >= 1.9) return 'TV Room & Enchanted Bookshelves 📺📚';
      if (x < -3.6 && z <= 3.2) return 'Living Room & Piano 🎹☕';
      if (x >= -0.6 && x <= 5.0 && z < -1.6) return 'Chef Kitchen & Marble Island 🍎🫐';
      if (x >= 10.8 && z < -1.6) return 'Master Ensuite 🛁';
      if (x >= 5.0 && z < -1.6) return "Mom & Dad's Master Bedroom 🛏️";
      if (x >= 7.8 && z >= -1.6 && z <= 1.2) return 'Family Bathroom 🛁';
      if (x >= 3.4 && z >= 1.2) return "Laila & Salma's Bedroom 🌍";
      return 'Open-Plan Dining Room 🍽️';
    };

    W.update = function (dt, elapsed) {
      if (W.magicGlobe) {
        W.magicGlobe.rotation.y = elapsed * 0.65;
        W.magicGlobe.position.y = 1.46 + Math.sin(elapsed * 2.2) * 0.05;
      }
      if (W.globeRing) W.globeRing.rotation.y = -elapsed * 0.45;
      W.globeStars.forEach((st, i) => {
        const a = elapsed * 1.15 + st.userData.angle;
        st.position.set(Math.cos(a) * 0.80, 1.46 + Math.sin(a * 2 + i) * 0.20, Math.sin(a) * 0.80);
        st.rotation.y = elapsed * 2.2;
      });
      if (W.bookshelfStars) {
        W.bookshelfStars.forEach((st, i) => {
          const u = st.userData;
          const cyc = (elapsed * 0.45 + u.phase) % 1.0;
          st.position.set(u.bx, 0.72 + cyc * 1.65, u.bz + Math.sin(elapsed * 1.8 + i) * 0.12);
          st.rotation.y = elapsed * 2.5 + i;
          st.scale.setScalar(0.55 + Math.sin(cyc * Math.PI) * 0.65);
        });
      }
      W.coffeeSteams.forEach(st => {
        const t = (elapsed * 0.55 + st.userData.phase) % 1.0;
        st.position.y = st.userData.baseY + t * 0.48;
        st.scale.setScalar(0.7 + t * 0.85);
        st.material.opacity = (1 - t) * 0.42;
      });
      if (W.tvCtx && W.tvScreenMat && Math.floor(elapsed * 12) !== W._lastTvFrame) {
        W._lastTvFrame = Math.floor(elapsed * 12);
        const ctx = W.tvCtx;
        const grad = ctx.createLinearGradient(0, 0, 0, 160);
        grad.addColorStop(0, '#38a3e8'); grad.addColorStop(0.68, '#a8e4ff'); grad.addColorStop(1, '#6ec46b');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 160);
        ctx.fillStyle = '#53a653';
        ctx.beginPath(); ctx.ellipse(75, 162, 110, 44, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(205, 166, 95, 38, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffdf5';
        const cx = ((elapsed * 24) % 310) - 30;
        ctx.beginPath(); ctx.arc(cx, 50, 22, 0, Math.PI * 2); ctx.arc(cx + 22, 44, 26, 0, Math.PI * 2); ctx.arc(cx + 44, 52, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px sans-serif';
        ctx.fillText('⭐', 114, 110 + Math.sin(elapsed * 5) * 14);
        W.tvScreenMat.map.needsUpdate = true;
      }
    };

    W.drawMiniMap = function (ctx, Wpx, Hpx, toX, toY) {
      ctx.fillStyle = '#1f2d3d'; ctx.fillRect(0, 0, Wpx, Hpx);
      // Blueprint rooms
      const rooms = [
        [-3.6, -8.6, -0.6, -4.8, '#e8d7c0'],  // Entry
        [-12.0, -6.2, -3.6, 3.2, '#f5e4cd'],  // Living Room
        [-12.0, 3.2, -6.2, 6.8, '#cfe8c7'],   // SW Balcony
        [-5.8, 1.8, 0.6, 8.4, '#e9decb'],     // TV Room
        [-3.6, -7.6, 5.0, 3.2, '#f2e0c4'],    // Kitchen + Dining
        [5.0, -8.4, 10.8, -1.6, '#f3d8be'],   // Master Bedroom
        [10.8, -8.4, 13.0, -1.6, '#d9ebf5'],  // Ensuite
        [5.0, -1.6, 7.8, 1.2, '#eedbc0'],     // East Hall
        [7.8, -1.6, 12.4, 1.2, '#d9ebf5'],    // Family Bath
        [3.4, 1.2, 12.4, 8.6, '#fde2eb']      // Bedroom 2 (Sisters!)
      ];
      rooms.forEach(r => {
        ctx.fillStyle = r[4];
        ctx.fillRect(toX(r[0]), toY(r[1]), toX(r[2]) - toX(r[0]), toY(r[3]) - toY(r[1]));
        ctx.strokeStyle = '#5c3721'; ctx.lineWidth = 1.1;
        ctx.strokeRect(toX(r[0]), toY(r[1]), toX(r[2]) - toX(r[0]), toY(r[3]) - toY(r[1]));
      });
      // v2: partial TV wall, door gaps & bed markers
      ctx.strokeStyle = '#5c3721'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(toX(-5.8), toY(1.8)); ctx.lineTo(toX(-3.2), toY(1.8)); ctx.stroke();
      ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 2.0;
      [[5.2, 1.2, 6.8, 1.2], [-10.8, 3.2, -7.6, 3.2], [5.2, -1.6, 7.2, -1.6], [7.8, -1.0, 7.8, 0.8], [10.8, -3.8, 10.8, -1.9]].forEach(dg => {
        ctx.beginPath(); ctx.moveTo(toX(dg[0]), toY(dg[1])); ctx.lineTo(toX(dg[2]), toY(dg[3])); ctx.stroke();
      });
      ctx.fillStyle = '#c9a3b4';
      [4.10, 6.40].forEach(bz => ctx.fillRect(toX(10.1), toY(bz - 0.6), toX(12.3) - toX(10.1), toY(bz + 0.6) - toY(bz - 0.6)));
      ctx.fillStyle = '#8a6a50';
      ctx.fillRect(toX(7.3), toY(1.3), toX(11.85) - toX(7.3), toY(2.0) - toY(1.3));
      ctx.fillStyle = '#2d1e14'; ctx.font = 'bold 6.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('ENTRY', toX(-2.1), toY(-6.6));
      ctx.fillText('LIVING 🎹', toX(-7.8), toY(-1.5));
      ctx.fillText('BALCONY', toX(-9.1), toY(5.2));
      ctx.fillText('TV 📚', toX(-2.6), toY(5.4));
      ctx.fillText('KITCHEN', toX(2.2), toY(-4.6));
      ctx.fillText('DINING', toX(1.0), toY(-0.6));
      ctx.fillText('MASTER', toX(7.9), toY(-5.0));
      ctx.fillText('BATH', toX(10.1), toY(0.1));
      ctx.fillText('BED 2 🌍', toX(7.4), toY(5.2));
    };

    return W;
  }

  LS.registerWorld('home_neighborhood', { build: buildHomeNeighborhood });
  LS.registerWorld('home_apartment', { build: buildHomeApartment });
})(window.LailaSalma);

