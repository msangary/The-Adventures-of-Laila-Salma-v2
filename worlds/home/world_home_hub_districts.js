// ============================================================================
// OPEN-HUB EXTERIOR DISTRICTS BUILDER (Phase 1 — Layout & Architecture)
// Builds Grand Central Boulevard infrastructure, Riverfront Corniche & Marina,
// Airport + Overpass Highway, Town Square + Monorail Station/Track, NGSC,
// Cosmo City + Outfit Stall, Dining Promenade, Nana & Gedo's Cottage,
// Landscaped Lagoon + Pier, Community Park, Galleria, and Mai & Mostafa Tower.
// Uses THREE.InstancedMesh + shared materials for < 150 draw calls / 60 FPS!
// ============================================================================
window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  'use strict';

  LS.buildOpenHubDistricts = function (worldGroup, W, helpers) {
    const CFG = LS.OPEN_HUB_CONFIG;
    if (!CFG) return;
    const D = CFG.districts;
    const R = CFG.roads;
    const EL = CFG.elevated;
    const RIV = CFG.river;
    const addCol = helpers.addCollider;
    const addCircleCol = helpers.addCircleCol;
    const addObbCol = helpers.addObbCol;
    const makeWarmWin = helpers.makeWarmWindowMat;
    const makeGlassWin = helpers.makeGlassWindowMat || helpers.makeWarmWindowMat;
    const createBench = helpers.createParkBench;
    const createLamp = helpers.createStreetLamp;
    const createPlanter = helpers.createFlowerPlanter;
    const createDetailedWin = helpers.createDetailedWindow;
    const createPotted = helpers.createPottedTree;
    const createSchoolMiniBus = helpers.createSchoolMiniBus;

    function toWorld(bx, bz, rotY, lx, lz) {
      const c = Math.cos(rotY || 0), s = Math.sin(rotY || 0);
      return { x: bx + lx * c + lz * s, z: bz - lx * s + lz * c };
    }

    // Shared PBR / Toon Materials (allows batchStaticWorldMeshes to collapse static parts!)
    const roadMat = LS.makeSurfaceMat(LS.createGravelPathTexture(), { color: 0xddd0b8 });
    const asphaltMat = LS.makeStylizedPBRMat(0x525b68, { microKind: 'stone', microRepX: 6, microRepY: 6, roughness: 0.86 });
    const sidewalkMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#dfd1b8'), microKind: 'stone', microRepX: 10, microRepY: 10, roughness: 0.84 });
    const curbMat = LS.makeStylizedPBRMat(0xc4b498, { microKind: 'stone', microRepX: 6, microRepY: 1, roughness: 0.80 });
    const stripeMat = LS.makeStylizedPBRMat(0xfffaf0, { microKind: 'stone', roughness: 0.86 });
    const woodDeckMat = LS.makeStylizedPBRMat(0x9a6b43, { microKind: 'wood', microRepX: 4, microRepY: 4, roughness: 0.62 });
    const darkWoodMat = LS.makeStylizedPBRMat(0x694227, { microKind: 'wood', microRepX: 2, microRepY: 2, roughness: 0.56 });
    const creamStucco = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#fbf1df'), microKind: 'stucco', microRepX: 3, microRepY: 2, roughness: 0.86 });
    const warmTrim = LS.makeStylizedPBRMat(0xf4ead8, { microKind: 'stucco', roughness: 0.82 });
    const sandstoneMat = LS.makeStylizedPBRMat(0xead6b8, { microKind: 'stone', microRepX: 3, microRepY: 2, roughness: 0.84 });
    const glassMat = LS.makeStylizedPBRMat(0x99d9f5, { roughness: 0.14, metalness: 0.18, transparent: true, opacity: 0.48 });
    const solidGlassMat = makeWarmWin(0x9bd3f2, 1.0);
    const steelMat = LS.makeStylizedPBRMat(0x3a4756, { roughness: 0.36, metalness: 0.52 });
    const silverMat = LS.makeStylizedPBRMat(0xdce2ea, { roughness: 0.28, metalness: 0.65 });
    const roofTerraMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#be593a'), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 });
    const roofSlateMat = LS.makeStylizedPBRMat(0xffffff, { map: LS.createRoofTileTexture('#44647e'), microKind: 'roof', microRepX: 4, microRepY: 3, roughness: 0.68 });
    const concreteMat = LS.makeStylizedPBRMat(0xd9d4ca, { microKind: 'stone', microRepX: 4, microRepY: 2, roughness: 0.84 });
    const pierPlankMat = LS.createWeatheredPierWoodTexture
      ? LS.makeSurfaceMat(LS.createWeatheredPierWoodTexture('deck', 2, 5), { roughness: 0.58 })
      : woodDeckMat;
    const pierRailMat = LS.createWeatheredPierWoodTexture
      ? LS.makeSurfaceMat(LS.createWeatheredPierWoodTexture('rail', 1, 4), { roughness: 0.56 })
      : darkWoodMat;
    const boatPlankMat = LS.createWeatheredPierWoodTexture
      ? LS.makeSurfaceMat(LS.createWeatheredPierWoodTexture('boat', 2, 2), { roughness: 0.54 })
      : woodDeckMat;
    const baseGrassTex = (LS.ghibli && LS.ghibli.getPaintedTex)
      ? LS.ghibli.getPaintedTex('meadow', 3.5, 3.5)
      : (LS.createGrassTexture ? LS.createGrassTexture('home') : null);
    const cloverLawnMat = baseGrassTex ? LS.makeSurfaceMat(baseGrassTex) : LS.makeStylizedPBRMat(0x6da856, { microKind: 'grass', roughness: 0.84 });
    // Centralized grounded contact-shadow collector [x, y, z, rx, rz, rotY] -> rendered in 1 InstancedMesh draw call!
    const propContactShadows = [];
    function addPropShadow(x, y, z, rx, rz, rotY) {
      propContactShadows.push([x, y, z, rx || 1.2, rz || rx || 1.2, rotY || 0]);
    }

    function makeSign(text, bg, border, col, w, h, font) {
      const tex = LS.createSignTexture(text, {
        bg: bg || '#fff9ef',
        border: border || '#2a9d8f',
        color: col || '#1f2937',
        font: font || 'bold 26px sans-serif',
        width: w || 512,
        height: h || 96
      });
      if (tex) tex.encoding = THREE.sRGBEncoding;
      return new THREE.MeshBasicMaterial({ map: tex });
    }

    // -----------------------------------------------------------------------
    // 1. ORGANIC CIRCULAR RING ROAD, CURVED SPLINE PATHWAYS & CURVED CORNICHE
    // -----------------------------------------------------------------------
    const builtRoadCurves = [];
    (function buildRoadNetworkAndRiver() {
      function buildSplineRibbonGeo(curve, width, segs, yPos, uvLenScale) {
        const hw = width * 0.5;
        const pts = curve.getSpacedPoints(segs);
        const vertCount = (segs + 1) * 2;
        const pos = new Float32Array(vertCount * 3);
        const norm = new Float32Array(vertCount * 3);
        const uv = new Float32Array(vertCount * 2);
        const idx = [];
        let accLen = 0;
        for (let i = 0; i <= segs; i++) {
          const p = pts[i];
          if (i > 0) accLen += p.distanceTo(pts[i - 1]);
          const pPrev = pts[Math.max(0, i - 1)];
          const pNext = pts[Math.min(segs, i + 1)];
          let tx = pNext.x - pPrev.x;
          let tz = pNext.z - pPrev.z;
          const tLen = Math.hypot(tx, tz) || 1;
          tx /= tLen; tz /= tLen;
          // Perpendicular in XZ plane
          const nx = -tz, nz = tx;
          const v0 = i * 2;
          pos[v0 * 3] = p.x - nx * hw; pos[v0 * 3 + 1] = yPos; pos[v0 * 3 + 2] = p.z - nz * hw;
          pos[(v0 + 1) * 3] = p.x + nx * hw; pos[(v0 + 1) * 3 + 1] = yPos; pos[(v0 + 1) * 3 + 2] = p.z + nz * hw;
          norm[v0 * 3 + 1] = 1; norm[(v0 + 1) * 3 + 1] = 1;
          const uCoord = accLen / (uvLenScale || 6.0);
          uv[v0 * 2] = 0; uv[v0 * 2 + 1] = uCoord;
          uv[(v0 + 1) * 2] = 1; uv[(v0 + 1) * 2 + 1] = uCoord;
          if (i < segs) {
            const a = v0, b = v0 + 1, c = v0 + 2, d = v0 + 3;
            idx.push(a, b, c, b, d, c);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        geo.setIndex(idx);
        return geo;
      }

      // A. Central Circular Ring Road surrounding Home Community Roundabout
      const rg = R.ring || { x: 0, z: 0, innerRadius: 15.5, outerRadius: 22.5, width: 7.0 };
      const swRingGeo = new THREE.RingGeometry(rg.innerRadius - R.sidewalkMargin, rg.outerRadius + R.sidewalkMargin, 72, 1);
      swRingGeo.rotateX(-Math.PI / 2);
      const swRing = new THREE.Mesh(swRingGeo, sidewalkMat);
      swRing.position.set(rg.x, 0.014, rg.z);
      swRing.receiveShadow = true;
      worldGroup.add(swRing);

      const rdRingGeo = new THREE.RingGeometry(rg.innerRadius, rg.outerRadius, 72, 1);
      rdRingGeo.rotateX(-Math.PI / 2);
      if (rdRingGeo.attributes.uv && rdRingGeo.attributes.position) {
        const uv = rdRingGeo.attributes.uv;
        const p = rdRingGeo.attributes.position;
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, p.getX(i) * 0.14, p.getZ(i) * 0.14);
        }
        uv.needsUpdate = true;
      }
      const rdRing = new THREE.Mesh(rdRingGeo, roadMat);
      rdRing.position.set(rg.x, 0.032, rg.z);
      rdRing.receiveShadow = true;
      worldGroup.add(rdRing);

      // B. Organic Radiating Curved Spline Roads & Sidewalks
      (R.splines || []).forEach(sp => {
        const curve = new THREE.CatmullRomCurve3(sp.pts.map(pt => new THREE.Vector3(pt[0], 0, pt[1])));
        builtRoadCurves.push({ id: sp.id, curve, width: sp.width });
        const segs = Math.max(18, Math.round(curve.getLength() / 2.2));
        const swGeo = buildSplineRibbonGeo(curve, sp.width + R.sidewalkMargin * 2, segs, 0.015, 6.0);
        const swMesh = new THREE.Mesh(swGeo, sidewalkMat);
        swMesh.receiveShadow = true;
        worldGroup.add(swMesh);

        const rdGeo = buildSplineRibbonGeo(curve, sp.width, segs, 0.033, 6.0);
        const rdMesh = new THREE.Mesh(rdGeo, roadMat);
        rdMesh.receiveShadow = true;
        worldGroup.add(rdMesh);
      });
      W.roadCurves = builtRoadCurves;

      // C. Curved Riverfront Corniche Promenade, Stone Seawall & Railings following shoreZAt(x)
      const cornichePts = [];
      const seawallPts = [];
      for (let x = -94; x <= 94; x += 8) {
        cornichePts.push(new THREE.Vector3(x, 0, RIV.shoreZAt(x) - 3.8));
        seawallPts.push(new THREE.Vector3(x, 0, RIV.shoreZAt(x) - 0.45));
      }
      const cornicheCurve = new THREE.CatmullRomCurve3(cornichePts);
      const seawallCurve = new THREE.CatmullRomCurve3(seawallPts);
      W.cornicheCurve = cornicheCurve;

      const cWalkGeo = buildSplineRibbonGeo(cornicheCurve, R.cornicheWidth + 2.6, 56, 0.06, 6.0);
      const cWalk = new THREE.Mesh(cWalkGeo, sidewalkMat);
      cWalk.receiveShadow = true;
      worldGroup.add(cWalk);

      const cRoadGeo = buildSplineRibbonGeo(cornicheCurve, R.cornicheWidth * 0.65, 56, 0.082, 6.0);
      const cRoad = new THREE.Mesh(cRoadGeo, roadMat);
      cRoad.receiveShadow = true;
      worldGroup.add(cRoad);

      // Curved Stone Seawall Top & Vertical Face along Corniche Edge
      const wallTopGeo = buildSplineRibbonGeo(seawallCurve, 1.05, 56, 0.31, 4.0);
      const wallTop = new THREE.Mesh(wallTopGeo, curbMat);
      wallTop.receiveShadow = true;
      worldGroup.add(wallTop);

      // Segmented Wooden Seawall Top Rail (opens cleanly across Marina Finger Docks & Brass Telescope Belvedere!)
      [[-94, -75.2], [-37.0, -0.9], [5.9, 94]].forEach(seg => {
        const segPts = [];
        const steps = Math.max(6, Math.round((seg[1] - seg[0]) / 4));
        for (let si = 0; si <= steps; si++) {
          const sx = seg[0] + ((seg[1] - seg[0]) * si) / steps;
          segPts.push(new THREE.Vector3(sx, 0, RIV.shoreZAt(sx) - 0.45));
        }
        const segCurve = new THREE.CatmullRomCurve3(segPts);
        const railGeo = buildSplineRibbonGeo(segCurve, 0.12, steps * 2, 0.88, 4.0);
        const railMesh = new THREE.Mesh(railGeo, woodDeckMat);
        railMesh.castShadow = true;
        worldGroup.add(railMesh);
      });

      // Low Stone Seawall Skirt dropping down into river (-0.35..0.31) + Instanced Fence Posts along curve
      const swSegs = 48;
      const swSkirtPts = seawallCurve.getSpacedPoints(swSegs);
      for (let i = 0; i < swSegs; i++) {
        const p0 = swSkirtPts[i], p1 = swSkirtPts[i + 1];
        const mid = p0.clone().add(p1).multiplyScalar(0.5);
        const len = p0.distanceTo(p1) + 0.08;
        const ang = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, len), curbMat);
        block.position.set(mid.x, -0.04, mid.z);
        block.rotation.y = ang;
        block.receiveShadow = true;
        worldGroup.add(block);
      }

      const postPts = [];
      for (let rx = -88; rx <= 88; rx += 4.2) {
        if (rx >= -75.4 && rx <= -36.8) continue; // open for Marina Boardwalk & Finger Docks
        if (rx >= -1.0 && rx <= 6.0) continue;   // open for Brass Telescope Belvedere
        postPts.push([rx, RIV.shoreZAt(rx) - 0.45, -Math.atan(RIV.shoreSlopeAt ? RIV.shoreSlopeAt(rx) : 0.04)]);
      }
      const pGeo = new THREE.BoxGeometry(0.14, 0.92, 0.14);
      const pIM = new THREE.InstancedMesh(pGeo, darkWoodMat, postPts.length);
      const dm = new THREE.Object3D();
      postPts.forEach((pt, idx) => {
        dm.position.set(pt[0], 0.46, pt[1]);
        dm.rotation.set(0, pt[2], 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        pIM.setMatrixAt(idx, dm.matrix);
      });
      pIM.instanceMatrix.needsUpdate = true;
      pIM.castShadow = true;
      worldGroup.add(pIM);

      // Instanced Nautical Cast-Iron Mooring Bollards + Shaded Corniche Waterfront Benches
      const bolPts = [];
      for (let bx = -84; bx <= 84; bx += 12) {
        if (bx >= -1.5 && bx <= 6.5) continue;
        bolPts.push([bx, RIV.shoreZAt(bx) - 0.65]);
      }
      const bolGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.42, 8);
      bolGeo.translate(0, 0.50, 0);
      const bolIM = new THREE.InstancedMesh(bolGeo, steelMat, bolPts.length);
      bolPts.forEach((bp, bi) => {
        dm.position.set(bp[0], 0, bp[1]);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        bolIM.setMatrixAt(bi, dm.matrix);
      });
      bolIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(bolIM);

      const cornicheBenchesG = new THREE.Group();
      [-30.0, -16.0, 17.5, 31.5, 45.5].forEach(bx => {
        const bz = RIV.shoreZAt(bx) - 6.15;
        const bYaw = -Math.atan(RIV.shoreSlopeAt ? RIV.shoreSlopeAt(bx) : 0.04);
        const bn = createBench();
        bn.position.set(bx, 0.06, bz);
        bn.rotation.y = bYaw;
        cornicheBenchesG.add(bn);
        addObbCol(bx, bz, bYaw, 1.12, 0.38);
      });
      worldGroup.add(cornicheBenchesG);

      // Curved Riverfront Boundary Colliders aligned to shore tangent (leaving Marina Docks & Belvedere walkable!)
      for (let rx = -92; rx <= 92; rx += 6) {
        if (rx >= -74.5 && rx <= -37.5) continue; // Marina docks & water gaps handled in buildWaterfrontMarina
        const ang = -Math.atan(RIV.shoreSlopeAt ? RIV.shoreSlopeAt(rx) : 0.04);
        const belvShift = (rx >= -2.5 && rx <= 7.5) ? 3.55 : 0.0;
        addObbCol(rx, RIV.shoreZAt(rx) + 2.0 + belvShift, ang, 3.4, 2.0);
      }

      // D. Shimmering Southern / Southeastern Curved River Surface
      const riverShape = new THREE.Shape();
      riverShape.moveTo(-135, -RIV.shoreZAt(-135));
      for (let rx = -128; rx <= 135; rx += 8) {
        riverShape.lineTo(rx, -RIV.shoreZAt(rx));
      }
      riverShape.lineTo(135, -RIV.southExtendZ);
      riverShape.lineTo(-135, -RIV.southExtendZ);
      riverShape.closePath();
      const riverGeo = new THREE.ShapeGeometry(riverShape);
      riverGeo.rotateX(-Math.PI / 2);
      if (riverGeo.attributes.uv) {
        const uv = riverGeo.attributes.uv;
        const posAttr = riverGeo.attributes.position;
        for (let i = 0; i < uv.count; i++) {
          const px = posAttr.getX(i), pz = posAttr.getZ(i);
          const sz = RIV.shoreZAt(px);
          const t = Math.max(0, Math.min(1, (pz - sz) / Math.max(1, RIV.southExtendZ - sz)));
          uv.setXY(i, 0.02 + t * 0.48, (px + 135) / 270);
        }
        uv.needsUpdate = true;
      }
      const riverMesh = new THREE.Mesh(riverGeo, LS.makeWaterMat(0.94));
      riverMesh.position.y = Math.max(RIV.waterLevelY, -0.18);
      riverMesh.receiveShadow = true;
      worldGroup.add(riverMesh);

      // E. North-Center Town Square Radial Cobblestone Piazza
      const ts = R.townSquareCenter;
      const tsRim = new THREE.Mesh(new THREE.CylinderGeometry(ts.radius + 0.7, ts.radius + 0.9, 0.08, 44), curbMat);
      tsRim.position.set(ts.x, 0.04, ts.z); tsRim.receiveShadow = true; worldGroup.add(tsRim);
      const cobbleTex = (LS.ghibli && LS.ghibli.getPaintedTex)
        ? LS.ghibli.getPaintedTex('cobble', 7, 7)
        : LS.createStonePathTexture();
      const tsFloor = new THREE.Mesh(new THREE.CylinderGeometry(ts.radius, ts.radius, 0.09, 44), LS.makeSurfaceMat(cobbleTex));
      tsFloor.position.set(ts.x, 0.055, ts.z); tsFloor.receiveShadow = true; worldGroup.add(tsFloor);

      // F. Angled Zebra Crosswalks where Curved Spokes meet the Ring Road
      function addCrosswalk(x, z, rotY, width) {
        const cw = new THREE.Group();
        cw.position.set(x, 0.046, z);
        cw.rotation.y = rotY;
        const n = Math.floor(width / 1.15);
        for (let i = 0; i < n; i++) {
          const sx = -((n - 1) * 0.5) * 1.1 + i * 1.1;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 1.9), stripeMat);
          bar.position.x = sx;
          cw.add(bar);
        }
        worldGroup.add(cw);
      }
      builtRoadCurves.forEach(rc => {
        if (rc.id === 'south_gate_plaza' || rc.id === 'east_lagoon_loop') return;
        const u = rc.id === 'north_town_square' ? 0.25 : 0.16;
        const p = rc.curve.getPointAt(u);
        const t = rc.curve.getTangentAt(u);
        const ang = Math.atan2(t.x, t.z);
        addCrosswalk(p.x, p.z, ang, rc.width * 0.88);
      });
    })();

    // -----------------------------------------------------------------------
    // 2. FAR NORTH: ELEVATED HIGHWAY OVERPASS + ANIMATED BACKGROUND TRAFFIC
    // -----------------------------------------------------------------------
    (function buildOverpassHighway() {
      const ovCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-115, EL.overpassHeightY, -36),
        new THREE.Vector3(-72,  EL.overpassHeightY + 0.3, -55),
        new THREE.Vector3(-22,  EL.overpassHeightY + 0.4, -68),
        new THREE.Vector3(34,   EL.overpassHeightY + 0.2, -77),
        new THREE.Vector3(115,  EL.overpassHeightY, -84)
      ]);
      W.overpassCurve = ovCurve;

      const segs = 38;
      const hwW = EL.overpassWidth;
      const pts = ovCurve.getSpacedPoints(segs);
      for (let i = 0; i < segs; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const mid = p0.clone().add(p1).multiplyScalar(0.5);
        const len = p0.distanceTo(p1) + 0.12;
        const ang = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        const seg = new THREE.Mesh(new THREE.BoxGeometry(hwW, 0.55, len), concreteMat);
        seg.position.copy(mid);
        seg.rotation.y = ang;
        seg.castShadow = true;
        seg.receiveShadow = true;
        worldGroup.add(seg);

        const deck = new THREE.Mesh(new THREE.BoxGeometry(hwW - 0.8, 0.08, len), asphaltMat);
        deck.position.set(mid.x, mid.y + 0.29, mid.z);
        deck.rotation.y = ang;
        worldGroup.add(deck);

        // Guardrails
        [-hwW * 0.47, hwW * 0.47].forEach(rx => {
          const gr = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, len), concreteMat);
          gr.position.set(mid.x + Math.cos(ang) * rx, mid.y + 0.56, mid.z - Math.sin(ang) * rx);
          gr.rotation.y = ang;
          worldGroup.add(gr);
        });
      }

      // Concrete T-Piers supporting the Overpass
      [0.12, 0.28, 0.44, 0.60, 0.76, 0.90].forEach(u => {
        const p = ovCurve.getPointAt(u);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, p.y - 0.2, 10), concreteMat);
        col.position.set(p.x, (p.y - 0.2) * 0.5, p.z);
        col.castShadow = true;
        worldGroup.add(col);
        addCircleCol(p.x, p.z, 1.05);
      });

      // Instanced Animated Background Vehicles gliding on the Overpass!
      const tc = (CFG.instancing && CFG.instancing.overpassTrafficCount) || 10;
      const carBodyGeo = new THREE.BoxGeometry(1.75, 0.72, 3.6);
      const carCabinGeo = new THREE.BoxGeometry(1.45, 0.54, 1.9);
      carCabinGeo.translate(0, 0.58, -0.1);
      const carBodyIM = new THREE.InstancedMesh(carBodyGeo, LS.makeStylizedPBRMat(0xffffff, { roughness: 0.35 }), tc);
      const carCabinIM = new THREE.InstancedMesh(carCabinGeo, solidGlassMat, tc);
      const palette = [0xe76f51, 0x2a9d8f, 0xf4a261, 0x457b9d, 0xf6bd60, 0x72efdd];
      const colObj = new THREE.Color();
      const trafficMeta = [];
      for (let i = 0; i < tc; i++) {
        colObj.setHex(palette[i % palette.length]);
        carBodyIM.setColorAt(i, colObj);
        trafficMeta.push({
          lane: i % 2 === 0 ? 1 : -1,
          u0: (i / tc),
          speed: 0.028 + (i % 3) * 0.008
        });
      }
      if (carBodyIM.instanceColor) carBodyIM.instanceColor.needsUpdate = true;
      worldGroup.add(carBodyIM);
      worldGroup.add(carCabinIM);
      W.overpassTraffic = { curve: ovCurve, bodyIM: carBodyIM, cabinIM: carCabinIM, meta: trafficMeta };
    })();

    // -----------------------------------------------------------------------
    // 3. NORTH-CENTER: TOWN SQUARE FOUNTAIN, QUIZ KIOSK & ELEVATED MONORAIL (Phase 2 · Area 2)
    // -----------------------------------------------------------------------
    (function buildTownSquareAndMonorail() {
      const ts = R.townSquareCenter;
      const dummy = new THREE.Object3D();

      // A. Piazza Sunburst / Compass Stone Inlays + Perimeter Flower Planters & Vintage Lamps
      const inlayMat = LS.makeToonMat(0xd99b66);
      const innerRing = new THREE.Mesh(new THREE.RingGeometry(4.85, 5.42, 36), inlayMat);
      innerRing.rotation.x = -Math.PI / 2; innerRing.position.set(ts.x, 0.104, ts.z); worldGroup.add(innerRing);
      const outerRing = new THREE.Mesh(new THREE.RingGeometry(12.45, 13.05, 44), inlayMat);
      outerRing.rotation.x = -Math.PI / 2; outerRing.position.set(ts.x, 0.104, ts.z); worldGroup.add(outerRing);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const spk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.014, 6.95), inlayMat);
        spk.position.set(ts.x + Math.sin(a) * 8.92, 0.103, ts.z + Math.cos(a) * 8.92);
        spk.rotation.y = a;
        worldGroup.add(spk);
      }

      // 4 Raised Sandstone Perimeter Flower Planters on open piazza arcs (clear of roads, kiosk & station)
      const planterAngles = [-0.16, 0.36, 2.18, -1.78];
      const soilMat = LS.makeToonMat(0x6b4423);
      const bushLeafMat = LS.makeToonMat(0x4b9b4f);
      const bloomSpots = [];
      planterAngles.forEach((ang, idx) => {
        const px = ts.x + Math.cos(ang) * 12.05;
        const pz = ts.z + Math.sin(ang) * 12.05;
        const rot = -ang + Math.PI / 2;
        const pg = new THREE.Group();
        pg.position.set(px, 0.08, pz);
        pg.rotation.y = rot;
        const box = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.56, 1.15), sandstoneMat);
        box.position.y = 0.28; box.castShadow = true; box.receiveShadow = true; pg.add(box);
        const lip = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.10, 1.34), creamStucco);
        lip.position.y = 0.58; pg.add(lip);
        const soil = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 0.92), soilMat);
        soil.position.y = 0.56; pg.add(soil);
        [-1.0, -0.32, 0.35, 1.02].forEach((bx, bi) => {
          const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 6), bushLeafMat);
          tuft.position.set(bx, 0.72, (bi % 2 === 0 ? -0.1 : 0.1));
          tuft.scale.set(1.15, 0.75, 0.95);
          pg.add(tuft);
        });
        worldGroup.add(pg);
        addObbCol(px, pz, rot, 1.72, 0.68);
        for (let k = 0; k < 9; k++) {
          const lx = -1.25 + (k / 8) * 2.5 + ((idx + k) % 2) * 0.08;
          const lz = ((k * 3 + idx) % 3 - 1) * 0.24;
          const c = Math.cos(rot), s = Math.sin(rot);
          bloomSpots.push({
            x: px + lx * c + lz * s,
            y: 0.96 + (k % 3) * 0.05,
            z: pz - lx * s + lz * c,
            col: [0xff8fab, 0xffd166, 0xc77dff, 0xffb703][(idx + k) % 4]
          });
        }
      });
      const bloomIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 7, 5), LS.makeToonMat(0xffffff), bloomSpots.length);
      bloomSpots.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(1.1, 0.85, 1.1);
        dummy.updateMatrix();
        bloomIM.setMatrixAt(i, dummy.matrix);
        bloomIM.setColorAt(i, new THREE.Color(b.col));
      });
      bloomIM.instanceMatrix.needsUpdate = true;
      if (bloomIM.instanceColor) bloomIM.instanceColor.needsUpdate = true;
      worldGroup.add(bloomIM);

      // 4 Ornamental Twin-Globe Town Square Lantern Posts + Piazza Wayfinding Signpost
      const ironMat = LS.makeStylizedPBRMat(0x2b3a42, { roughness: 0.46, metalness: 0.55 });
      const lanternGlow = LS.makeEmissiveMat(0xfff5d6, 0xffd166, 0.92);
      [1.12, 1.98, -0.44, -2.02].forEach(ang => {
        const lx = ts.x + Math.cos(ang) * 12.85;
        const lz = ts.z + Math.sin(ang) * 12.85;
        const lgp = new THREE.Group();
        lgp.position.set(lx, 0.08, lz);
        lgp.rotation.y = -ang;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.45, 8), ironMat);
        base.position.y = 0.22; lgp.add(base);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 3.5, 8), ironMat);
        pole.position.y = 1.95; pole.castShadow = true; lgp.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.07, 0.07), ironMat);
        arm.position.y = 3.55; lgp.add(arm);
        [-0.48, 0.48].forEach(gx => {
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.1, 8), ironMat);
          cup.position.set(gx, 3.62, 0); lgp.add(cup);
          const glb = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 6), lanternGlow);
          glb.position.set(gx, 3.80, 0); lgp.add(glb);
        });
        worldGroup.add(lgp);
        addCircleCol(lx, lz, 0.34);
      });

      const dirPost = new THREE.Group();
      dirPost.position.set(ts.x + 4.4, 0.08, ts.z + 9.4);
      dirPost.rotation.y = -0.24;
      const dpPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.55, 8), ironMat);
      dpPole.position.y = 1.28; dpPole.castShadow = true; dirPost.add(dpPole);
      const dpSign1 = new THREE.Mesh(
        new THREE.BoxGeometry(2.75, 0.46, 0.10),
        makeSign('🚝 MONORAIL & FOUNTAIN ⛲', '#1d3557', '#72efdd', '#ffffff', 420, 76, 'bold 22px sans-serif')
      );
      dpSign1.position.set(0, 2.34, 0); dirPost.add(dpSign1);
      const dpSign2 = new THREE.Mesh(
        new THREE.BoxGeometry(2.55, 0.42, 0.10),
        makeSign('⬅️ QUIZ & NGSC • COSMO ➡️', '#fff9ec', '#d97706', '#4a2b14', 420, 72, 'bold 20px sans-serif')
      );
      dpSign2.position.set(0, 1.84, 0); dirPost.add(dpSign2);
      worldGroup.add(dirPost);
      addCircleCol(ts.x + 4.4, ts.z + 9.4, 0.32);

      // B. Sculpted Multi-Tier Centerpiece 3D Fountain (Fixed visible lower sapphire water basin!)
      const fg = new THREE.Group();
      fg.position.set(ts.x, 0.08, ts.z);
      const stone = creamStucco;
      const bronzeMat = LS.makeStylizedPBRMat(0xc9963b, { roughness: 0.30, metalness: 0.68 });
      const waterMat = LS.makeWaterMat(0.95);
      const deepBasinMat = LS.makeToonMat(0x0e6ba8);

      const step1 = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.92, 0.18, 32), sandstoneMat);
      step1.position.y = 0.09; step1.receiveShadow = true; fg.add(step1);
      const step2 = new THREE.Mesh(new THREE.CylinderGeometry(4.18, 4.38, 0.18, 32), sandstoneMat);
      step2.position.y = 0.24; step2.receiveShadow = true; fg.add(step2);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(3.84, 3.98, 0.52, 32), stone);
      wall.position.y = 0.54; wall.castShadow = true; wall.receiveShadow = true; fg.add(wall);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(3.84, 0.22, 10, 32), sandstoneMat);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.81; fg.add(rim);
      // Deep turquoise basin bed + clearly elevated shimmering water surface (above wall cap y=0.80!)
      const poolBed = new THREE.Mesh(new THREE.CircleGeometry(3.66, 30), deepBasinMat);
      poolBed.rotation.x = -Math.PI / 2; poolBed.position.y = 0.806; fg.add(poolBed);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(3.70, 32), waterMat);
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.835; pool.receiveShadow = true; fg.add(pool);

      // 8 Carved Rim Pilasters & Bronze Water Spout Nozzles + Floating Water Lilies
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.42), sandstoneMat);
        pil.position.set(Math.cos(a) * 3.88, 0.58, Math.sin(a) * 3.88);
        pil.rotation.y = -a;
        fg.add(pil);
        const spout = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), bronzeMat);
        spout.position.set(Math.cos(a) * 3.64, 0.96, Math.sin(a) * 3.64);
        fg.add(spout);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.35;
        const r = 2.45 + (i % 2) * 0.45;
        const pad = new THREE.Mesh(new THREE.CircleGeometry(0.36, 10, 0.3, Math.PI * 2 - 0.6), bushLeafMat);
        pad.rotation.x = -Math.PI / 2; pad.rotation.z = a;
        pad.position.set(Math.cos(a) * r, 0.852, Math.sin(a) * r);
        fg.add(pad);
        if (i % 2 === 0) {
          const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.22, 6), LS.makeToonMat(0xffafcc));
          lotus.position.set(Math.cos(a) * r, 0.95, Math.sin(a) * r);
          fg.add(lotus);
        }
      }

      // Fluted Center Pedestal + Scalloped Middle Bowl + Upper Crown Bowl + Golden Sunburst Finial
      const stemBase = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 1.02, 0.55, 16), sandstoneMat);
      stemBase.position.y = 1.05; fg.add(stemBase);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.66, 1.55, 16), stone);
      stem.position.y = 1.75; stem.castShadow = true; fg.add(stem);
      const midBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 0.72, 0.42, 24), stone);
      midBowl.position.y = 2.02; midBowl.castShadow = true; fg.add(midBowl);
      const midRim = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.11, 8, 24), sandstoneMat);
      midRim.rotation.x = Math.PI / 2; midRim.position.y = 2.23; fg.add(midRim);
      const midWater = new THREE.Mesh(new THREE.CircleGeometry(1.92, 22), waterMat);
      midWater.rotation.x = -Math.PI / 2; midWater.position.y = 2.245; fg.add(midWater);

      const upperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.40, 0.92, 14), stone);
      upperStem.position.y = 2.68; upperStem.castShadow = true; fg.add(upperStem);
      const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.38, 0.32, 18), stone);
      topBowl.position.y = 3.12; topBowl.castShadow = true; fg.add(topBowl);
      const topWater = new THREE.Mesh(new THREE.CircleGeometry(1.02, 18), waterMat);
      topWater.rotation.x = -Math.PI / 2; topWater.position.y = 3.29; fg.add(topWater);
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.56, 12), sandstoneMat);
      spire.position.y = 3.52; fg.add(spire);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), bronzeMat);
      finial.position.y = 3.88; fg.add(finial);
      const finialRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 18), bronzeMat);
      finialRing.position.y = 3.88; fg.add(finialRing);

      worldGroup.add(fg);
      addCircleCol(ts.x, ts.z, 4.45);

      W.fountainWishSpot = { x: ts.x, z: ts.z + 5.25 };
      W.zones.push({
        id: 'town_square_fountain',
        label: 'Make a Lucky Coin Wish in Town Square Fountain ⛲🪙✨',
        pos: new THREE.Vector3(ts.x, 0, ts.z + 5.25),
        radius: 3.1
      });

      // C. Upgraded Quiz Kiosk Booth on West edge of Town Square (Sign mounted cleanly below eaves!)
      const qk = D.quizKiosk;
      const kg = new THREE.Group();
      kg.position.set(qk.x, 0.08, qk.z);
      kg.rotation.y = qk.rotY;
      const kPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.16, 2.5), concreteMat);
      kPlinth.position.y = 0.08; kg.add(kPlinth);
      const kBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.45, 2.05), creamStucco);
      kBody.position.y = 1.35; kBody.castShadow = true; kg.add(kBody);
      const kTrim = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.55, 2.15), sandstoneMat);
      kTrim.position.y = 0.42; kg.add(kTrim);
      const kWin = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.02, 2.10), makeWarmWin(0xfff1bf, 1.25));
      kWin.position.y = 1.52; kg.add(kWin);
      // Service counter with stacked colorful trivia books & brass quiz bell
      const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 0.52), woodDeckMat);
      kCounter.position.set(0, 1.02, 1.16); kCounter.castShadow = true; kg.add(kCounter);
      [0x2a9d8f, 0xe76f51, 0xf4a261].forEach((bh, bi) => {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.26), LS.makeToonMat(bh));
        bk.position.set(-0.62, 1.11 + bi * 0.072, 1.15);
        bk.rotation.y = (bi - 1) * 0.12;
        kg.add(bk);
      });
      const kBell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), bronzeMat);
      kBell.position.set(0.65, 1.10, 1.16); kg.add(kBell);
      // Striped coral & cream awning + pyramid roof raised cleanly above sign fascia
      const kAwning = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.14, 1.05), LS.makeToonMat(0xe07a5f));
      kAwning.position.set(0, 2.12, 1.32); kAwning.rotation.x = 0.24; kAwning.castShadow = true; kg.add(kAwning);
      [-0.95, 0, 0.95].forEach(sx => {
        const stp = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 1.07), creamStucco);
        stp.position.set(sx, 2.12, 1.32); stp.rotation.x = 0.24; kg.add(stp);
      });
      const kRoof = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.18, 4), roofTerraMat);
      kRoof.position.y = 3.22; kRoof.rotation.y = Math.PI / 4; kRoof.castShadow = true; kg.add(kRoof);
      const kSign = new THREE.Mesh(
        new THREE.BoxGeometry(2.48, 0.54, 0.14),
        makeSign('❓ QUIZ KIOSK', '#264653', '#ffd166', '#fffdf7', 340, 88, 'bold 28px sans-serif')
      );
      kSign.position.set(0, 2.46, 1.36); kg.add(kSign);
      // Side Chalkboard Easel
      const easel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.96, 0.10), makeSign('⭐ TRIVIA!', '#1f4e3d', '#d4a359', '#fffbeb', 200, 240, 'bold 30px sans-serif'));
      easel.position.set(1.68, 0.56, 0.85); easel.rotation.y = -0.35; easel.rotation.x = -0.12; kg.add(easel);

      worldGroup.add(kg);
      addCircleCol(qk.x, qk.z, 1.65);

      W.zones.push({
        id: 'home_school',
        label: 'Take Town Square Quiz at Kiosk (Ms. Nadia) ❓🏫',
        pos: new THREE.Vector3(qk.x + Math.sin(qk.rotY) * 2.35, 0, qk.z + Math.cos(qk.rotY) * 2.35),
        radius: 3.4
      });

      // Town Square Seating Benches facing the Fountain
      [[ts.x - 8.2, ts.z + 5.2, 0.72], [ts.x + 7.4, ts.z + 6.2, -0.58], [ts.x - 5.4, ts.z - 8.2, 2.62]].forEach(b => {
        const bn = createBench();
        bn.position.set(b[0], 0.08, b[1]);
        bn.rotation.y = b[2];
        worldGroup.add(bn);
        addObbCol(b[0], b[1], b[2], 1.12, 0.36);
      });

      // D. Continuous Curved Elevated Monorail Guideway + Aligned Town Square Station & Glass Lift Pavilion
      const monoY = EL.monorailHeightY;
      const monoCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-124, monoY, -45.0),
        new THREE.Vector3(-68,  monoY, -54.0),
        new THREE.Vector3(-22,  monoY, -56.5),
        new THREE.Vector3(6.2,  monoY, -55.3),
        new THREE.Vector3(36,   monoY, -56.5),
        new THREE.Vector3(76,   monoY, -66.5),
        new THREE.Vector3(124,  monoY, -75.5)
      ]);
      W.monorailCurve = monoCurve;

      // Find exact curve parameter uStation closest to Town Square north-east crest (6.2, -55.3)
      let uStation = 0.50, bestDist = 1e9;
      for (let i = 0; i <= 200; i++) {
        const u = i / 200;
        const p = monoCurve.getPointAt(u);
        const d = Math.hypot(p.x - 6.2, p.z + 55.3);
        if (d < bestDist) { bestDist = d; uStation = u; }
      }
      W.monorailStationU = uStation;

      // Build 1 single smooth extruded 3D Box-Beam BufferGeometry along monoCurve (zero jagged joints, 1 draw call!)
      (function buildSmoothGuidewayBeam() {
        const segs = 84;
        const hw = 0.58, hh = 0.44;
        // Cross-section perimeter (top-left -> top-right -> bottom-right -> bottom-left -> top-left)
        const prof = [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]];
        const norms = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // face normals (up, out-right, down, out-left)
        const pos = [];
        const nrm = [];
        const idx = [];
        const frames = [];
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const p = monoCurve.getPointAt(u);
          const t = monoCurve.getTangentAt(u);
          const len = Math.hypot(t.x, t.z) || 1;
          // Perpendicular horizontal right vector
          frames.push({ p, nx: -t.z / len, nz: t.x / len });
        }
        for (let f = 0; f < 4; f++) {
          const a0 = prof[f], a1 = prof[(f + 1) % 4];
          const fn = norms[f];
          const baseV = pos.length / 3;
          for (let i = 0; i <= segs; i++) {
            const fr = frames[i];
            pos.push(fr.p.x + fr.nx * a0[0], fr.p.y + a0[1], fr.p.z + fr.nz * a0[0]);
            pos.push(fr.p.x + fr.nx * a1[0], fr.p.y + a1[1], fr.p.z + fr.nz * a1[0]);
            nrm.push(fr.nx * fn[0], fn[1], fr.nz * fn[0]);
            nrm.push(fr.nx * fn[0], fn[1], fr.nz * fn[0]);
            if (i < segs) {
              const v0 = baseV + i * 2;
              idx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2);
            }
          }
        }
        const bGeo = new THREE.BufferGeometry();
        bGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        bGeo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
        bGeo.setIndex(idx);
        const beamMesh = new THREE.Mesh(bGeo, concreteMat);
        beamMesh.castShadow = true; beamMesh.receiveShadow = true;
        worldGroup.add(beamMesh);

        // Sleek Mint-Teal Power Rail Ribbon along south side of guideway
        const rPos = [], rNrm = [], rIdx = [];
        for (let i = 0; i <= segs; i++) {
          const fr = frames[i];
          rPos.push(fr.p.x + fr.nx * (hw + 0.03), fr.p.y + 0.14, fr.p.z + fr.nz * (hw + 0.03));
          rPos.push(fr.p.x + fr.nx * (hw + 0.03), fr.p.y - 0.08, fr.p.z + fr.nz * (hw + 0.03));
          rNrm.push(fr.nx, 0, fr.nz, fr.nx, 0, fr.nz);
          if (i < segs) {
            const v0 = i * 2;
            rIdx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2);
          }
        }
        const rGeo = new THREE.BufferGeometry();
        rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
        rGeo.setAttribute('normal', new THREE.Float32BufferAttribute(rNrm, 3));
        rGeo.setIndex(rIdx);
        worldGroup.add(new THREE.Mesh(rGeo, LS.makeToonMat(0x2a9d8f)));
      })();

      // Viaduct T-Pillars (skipping Town Square Station span & avoiding Airport Parkway asphalt!)
      [0.08, 0.19, 0.30, 0.42, 0.59, 0.71, 0.83, 0.93].forEach(u => {
        const p = monoCurve.getPointAt(u);
        const t = monoCurve.getTangentAt(u);
        // Nudge away if near nw_airport_parkway
        const onRoad = builtRoadCurves.some(rc => {
          for (let k = 0; k <= 12; k++) {
            const rp = rc.curve.getPointAt(k / 12);
            if (Math.hypot(p.x - rp.x, p.z - rp.z) < rc.width * 0.5 + 1.6) return true;
          }
          return false;
        });
        if (onRoad) return;
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, p.y - 0.35, 10), concreteMat);
        pil.position.set(p.x, (p.y - 0.35) * 0.5, p.z); pil.castShadow = true; worldGroup.add(pil);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.38, 1.1), concreteMat);
        cap.position.set(p.x, p.y - 0.52, p.z);
        cap.rotation.y = Math.atan2(t.x, t.z);
        worldGroup.add(cap);
        addCircleCol(p.x, p.z, 0.72);
      });

      // Town Square Monorail Station — 100% tangent-aligned to monoCurve at uStation!
      // Local +X = East along track, Local +Z = South toward Town Square Piazza!
      const pSt = monoCurve.getPointAt(uStation);
      const tanSt = monoCurve.getTangentAt(uStation);
      const stRotY = Math.atan2(-tanSt.z, tanSt.x);
      const stG = new THREE.Group();
      stG.position.set(pSt.x, 0, pSt.z);
      stG.rotation.y = stRotY;
      const stToWorld = (lx, lz) => {
        const c = Math.cos(stRotY), s = Math.sin(stRotY);
        return { x: pSt.x + lx * c + lz * s, z: pSt.z - lx * s + lz * c };
      };
      W.monorailStationWorld = { x: pSt.x, z: pSt.z, rotY: stRotY };

      const tealMetal = LS.makeStylizedPBRMat(0x2a9d8f, { roughness: 0.42, metalness: 0.25 });
      const navyMetal = LS.makeStylizedPBRMat(0x1d3557, { roughness: 0.48, metalness: 0.3 });
      const safetyYellow = LS.makeToonMat(0xfacc15);

      // Ground-level Cobble & Sandstone Station Entrance Plaza connecting directly to Town Square rim
      const stPlaza = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.10, 4.6), sandstoneMat);
      stPlaza.position.set(0, 0.05, 3.85); stPlaza.receiveShadow = true; stG.add(stPlaza);

      // Elevated Concourse Platform (flush with monorail car doors at zLocal = +1.12, y = monoY + 0.45)
      const platY = monoY + 0.42;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.36, 3.05), concreteMat);
      plat.position.set(0, platY - 0.18, 2.72); plat.castShadow = true; plat.receiveShadow = true; stG.add(plat);
      const platTile = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.05, 2.85), creamStucco);
      platTile.position.set(0, platY + 0.02, 2.72); stG.add(platTile);
      const tacStrip = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.06, 0.22), safetyYellow);
      tacStrip.position.set(0, platY + 0.03, 1.38); stG.add(tacStrip);

      // Platform Tempered-Glass Screen Doors (with 2 open boarding gateways at x = -3.55 and x = +3.55!)
      [[-5.85, 2.3], [0, 4.3], [5.85, 2.3]].forEach(seg => {
        const gls = new THREE.Mesh(new THREE.BoxGeometry(seg[1], 1.25, 0.10), glassMat);
        gls.position.set(seg[0], platY + 0.65, 1.26); stG.add(gls);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(seg[1] + 0.08, 0.10, 0.14), tealMetal);
        topBar.position.set(seg[0], platY + 1.30, 1.26); stG.add(topBar);
      });
      // Back & End Platform Safety Railings
      const backRail = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.05, 0.10), glassMat);
      backRail.position.set(-2.2, platY + 0.55, 4.20); backRail.scale.x = 0.68; stG.add(backRail);
      [-7.22, 7.22].forEach(ex => {
        const endR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 3.0), glassMat);
        endR.position.set(ex, platY + 0.55, 2.72); stG.add(endR);
      });

      // Vaulted Teal & Cream Station Canopy Roof + Support Arches + Warm Ceiling Light Strips
      const canopyY = platY + 3.05;
      const stCanopy = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.26, 5.6), tealMetal);
      stCanopy.position.set(0, canopyY, 1.65); stCanopy.castShadow = true; stG.add(stCanopy);
      const stCrown = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 14.8, 12), creamStucco);
      stCrown.rotation.z = Math.PI / 2; stCrown.scale.set(0.36, 1, 1.4);
      stCrown.position.set(0, canopyY + 0.12, 1.65); stG.add(stCrown);
      [-5.6, 0, 5.6].forEach(cx => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, canopyY, 10), concreteMat);
        col.position.set(cx, canopyY * 0.5, 4.05); col.castShadow = true; stG.add(col);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 5.4), navyMetal);
        rib.position.set(cx, canopyY - 0.18, 1.65); stG.add(rib);
      });
      [-3.2, 3.2].forEach(lx => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.28), lanternGlow);
        strip.position.set(lx, canopyY - 0.16, 2.35); stG.add(strip);
      });
      // Platform waiting bench
      const pBench = createBench();
      pBench.scale.set(0.85, 0.85, 0.85);
      pBench.position.set(0, platY + 0.04, 3.35);
      pBench.rotation.y = Math.PI;
      stG.add(pBench);

      // South-Facing Station Marquee & Live Digital Sky-Line Arrival Ticker
      const stSign = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.92, 0.16),
        makeSign('🚝 TOWN SQUARE MONORAIL', '#1d3557', '#72efdd', '#ffffff', 540, 92, 'bold 28px sans-serif')
      );
      stSign.position.set(0, canopyY + 0.10, 4.54); stG.add(stSign);
      const ticker = new THREE.Mesh(
        new THREE.BoxGeometry(5.1, 0.48, 0.14),
        makeSign('✨ SKY-LINE TOUR • BOARD AT LIFT BELOW', '#0f172a', '#facc15', '#fde68a', 480, 64, 'bold 19px monospace')
      );
      ticker.position.set(0, canopyY - 0.56, 4.50); stG.add(ticker);

      // Panoramic Glass Elevator Tower (West side of station plaza, xLocal = -3.35, zLocal = +3.55)
      const liftH = platY + 1.48;
      const liftShaft = new THREE.Mesh(new THREE.BoxGeometry(2.15, liftH, 1.95), glassMat);
      liftShaft.position.set(-3.35, liftH * 0.5, 3.65); stG.add(liftShaft);
      [[-4.38, 2.72], [-2.32, 2.72], [-4.38, 4.58], [-2.32, 4.58]].forEach(fp => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, liftH + 0.1, 0.16), tealMetal);
        post.position.set(fp[0], liftH * 0.5, fp[1]); stG.add(post);
      });
      const liftCap = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 2.25), navyMetal);
      liftCap.position.set(-3.35, liftH + 0.1, 3.65); stG.add(liftCap);
      const liftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.15, 0.12), makeWarmWin(0xffe8a3, 1.35));
      liftDoor.position.set(-3.35, 1.15, 4.62); stG.add(liftDoor);
      const liftSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.42, 0.10),
        makeSign('🛗 SKY-LIFT • BOARD', '#1d3557', '#72efdd', '#ffffff', 300, 68, 'bold 21px sans-serif')
      );
      liftSign.position.set(-3.35, 2.48, 4.66); stG.add(liftSign);

      // Pastel Ticket Kiosk Machine beside Glass Lift
      const tMach = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.45, 0.52), tealMetal);
      tMach.position.set(-1.65, 0.78, 4.35); tMach.castShadow = true; stG.add(tMach);
      const tScr = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.06), makeWarmWin(0x90e0ef, 1.3));
      tScr.position.set(-1.65, 1.12, 4.62); stG.add(tScr);

      // Covered Stepped Sandstone Staircase (East side of station plaza, ascending from ground to platform!)
      const numSteps = 10;
      for (let s = 0; s < numSteps; s++) {
        const u = s / (numSteps - 1);
        const sx = 4.65 - u * 3.65;
        const sy = 0.32 + u * (platY - 0.45);
        const stepM = new THREE.Mesh(new THREE.BoxGeometry(0.55, sy, 1.45), s % 2 === 0 ? sandstoneMat : creamStucco);
        stepM.position.set(sx, sy * 0.5, 4.25);
        stepM.castShadow = true; stepM.receiveShadow = true;
        stG.add(stepM);
      }
      const stairRail = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.10, 0.08), tealMetal);
      stairRail.position.set(2.82, platY * 0.56 + 0.85, 4.96);
      stairRail.rotation.z = Math.atan2(platY - 0.5, 3.85);
      stG.add(stairRail);

      worldGroup.add(stG);
      const stColW = stToWorld(-0.2, 3.85);
      addObbCol(stColW.x, stColW.z, stRotY, 5.2, 1.35);

      const boardW = stToWorld(-2.4, 5.55);
      const exitW = stToWorld(-2.4, 6.05);
      W.monorailExitPos = { x: exitW.x, z: exitW.z, rotY: stRotY };
      W.zones.push({
        id: 'monorail_station',
        label: 'Board Town Square Monorail Sky-Ride 🚝✨',
        pos: new THREE.Vector3(boardW.x, 0, boardW.z),
        radius: 3.4
      });

      // E. Dynamic Town Square Group: 36 Instanced Fountain Water Jets, 3D Wish Coin & Ripples, and 2-Car Monorail Train!
      const tsDyn = new THREE.Group();
      tsDyn.userData.dynamic = true; tsDyn.userData.noBatch = true;
      worldGroup.add(tsDyn);

      // 1. 36 Arcing Fountain Droplets in 1 single InstancedMesh (18 crown jets + 18 outer rim spout jets)
      const jetCount = 36;
      const jetGeo = new THREE.SphereGeometry(0.085, 7, 5);
      const jetMat = LS.makeEmissiveMat(0xe6fcff, 0x72efdd, 0.72);
      const jetIM = new THREE.InstancedMesh(jetGeo, jetMat, jetCount);
      jetIM.frustumCulled = false;
      tsDyn.add(jetIM);

      // 2. 3D Lucky Wish Coin & Expanding Splash Ripples in Lower Fountain Basin
      const wishCoin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.035, 12),
        LS.makeEmissiveMat(0xffe066, 0xf59e0b, 0.85)
      );
      wishCoin.visible = false;
      tsDyn.add(wishCoin);

      const fRingGeo = new THREE.RingGeometry(0.18, 0.26, 28);
      fRingGeo.rotateX(-Math.PI / 2);
      const fRipples = [];
      for (let i = 0; i < 4; i++) {
        const rm = new THREE.Mesh(fRingGeo, new THREE.MeshBasicMaterial({
          color: 0xfff3b0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide
        }));
        rm.visible = false; rm.userData.age = 9; rm.userData.life = 1.6;
        tsDyn.add(rm); fRipples.push(rm);
      }
      let fRipIdx = 0;
      const spawnFountainRipple = (x, z, colHex, life) => {
        const rm = fRipples[fRipIdx++ % fRipples.length];
        rm.position.set(x, 0.94, z);
        rm.material.color.setHex(colHex || 0xe0fbfc);
        rm.userData.age = 0; rm.userData.life = life || 1.6;
        rm.visible = true;
      };

      const wishFX = { active: false, t: 0, dur: 0.92, from: new THREE.Vector3(), to: new THREE.Vector3(), boostT: 0 };
      W.triggerFountainCoinToss = function (fromPos) {
        const ang = (Math.random() - 0.5) * 0.9 + Math.PI * 0.5;
        wishFX.from.set(
          fromPos ? fromPos.x : ts.x,
          (fromPos ? fromPos.y : 0) + 1.18,
          fromPos ? fromPos.z : (ts.z + 5.1)
        );
        wishFX.to.set(ts.x + Math.cos(ang) * 2.15, 0.92, ts.z + Math.sin(ang) * 2.15);
        wishFX.t = 0;
        wishFX.active = true;
        wishFX.boostT = 4.6;
        wishCoin.visible = true;
      };

      // 3. Sleek 2-Car Articulated Pastel-Teal & Cream Sky-Line Monorail Train
      const carCream = LS.makeStylizedPBRMat(0xfffaf0, { roughness: 0.36 });
      const carTeal = LS.makeStylizedPBRMat(0x2a9d8f, { roughness: 0.38, metalness: 0.18 });
      const carMint = LS.makeToonMat(0x72efdd);
      const carSlate = LS.makeStylizedPBRMat(0x334155, { roughness: 0.62 });
      const carWinGlow = makeWarmWin(0xfff1c1, 1.18);
      const headGlow = LS.makeEmissiveMat(0xffffff, 0xfff3b0, 1.0);

      function buildMonorailCar(isFrontCar) {
        const cg = new THREE.Group();
        // Straddle lower bogie skirts hugging the concrete guideway beam (y = -0.35 .. +0.42 relative to beam center)
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.78, 6.05), carTeal);
        skirt.position.y = 0.04; skirt.castShadow = true; cg.add(skirt);
        // Main streamlined ivory passenger cabin (floor at +0.44, roof at +2.24)
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.76, 6.15), carCream);
        body.position.y = 1.32; body.castShadow = true; cg.add(body);
        // Mint & Teal Livery Ribbon Band
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.24, 6.18), carTeal);
        stripe.position.y = 0.88; cg.add(stripe);
        const accent = new THREE.Mesh(new THREE.BoxGeometry(2.19, 0.09, 6.18), carMint);
        accent.position.y = 1.03; cg.add(accent);
        // Panoramic side windows + double sliding door frames
        const winBand = new THREE.Mesh(new THREE.BoxGeometry(2.17, 0.76, 5.15), carWinGlow);
        winBand.position.y = 1.52; cg.add(winBand);
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.19, 1.42, 1.24), carTeal);
        doorFrame.position.y = 1.24; cg.add(doorFrame);
        const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.21, 0.82, 0.96), carWinGlow);
        doorGlass.position.y = 1.48; cg.add(doorGlass);
        // Rounded roof fairing & AC pod
        const roof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 5.75), carTeal);
        roof.position.y = 2.28; cg.add(roof);
        const acPod = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.65), carCream);
        acPod.position.set(0, 2.42, 0); cg.add(acPod);

        // Aerodynamic outer nose cone (front car has nose at +Z, rear car has nose at -Z)
        const nzDir = isFrontCar ? 1 : -1;
        const nose = new THREE.Mesh(new THREE.SphereGeometry(1.06, 14, 10), carCream);
        nose.scale.set(0.98, 0.82, 1.18);
        nose.position.set(0, 1.28, nzDir * 3.02);
        nose.castShadow = true;
        cg.add(nose);
        const windshield = new THREE.Mesh(new THREE.SphereGeometry(0.98, 12, 8), carWinGlow);
        windshield.scale.set(0.92, 0.48, 0.82);
        windshield.position.set(0, 1.54, nzDir * 3.35);
        cg.add(windshield);
        const noseSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 0.95), carTeal);
        noseSkirt.position.set(0, 0.08, nzDir * 3.22);
        cg.add(noseSkirt);
        [-0.58, 0.58].forEach(hx => {
          const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), headGlow);
          hl.position.set(hx, 0.96, nzDir * 4.08);
          cg.add(hl);
        });
        return cg;
      }

      const monoCar1 = buildMonorailCar(true);
      const monoCar2 = buildMonorailCar(false);
      if (LS.bakeStaticGroupByMaterial) {
        LS.bakeStaticGroupByMaterial(monoCar1);
        LS.bakeStaticGroupByMaterial(monoCar2);
      }
      const monoBellows = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.56, 1.15), carSlate);
      tsDyn.add(monoCar1);
      tsDyn.add(monoCar2);
      tsDyn.add(monoBellows);

      tsDyn.traverse(o => { o.userData.dynamic = true; o.userData.noBatch = true; });
      W.townSquareDynGroup = tsDyn;

      const curveLen = monoCurve.getLength() || 248;
      const carHalfOffsetU = 3.62 / curveLen;
      W.monorailTrainState = {
        x: pSt.x, y: monoY, z: pSt.z, yaw: 0, u: uStation, dir: 1,
        car1Pos: new THREE.Vector3(pSt.x, monoY, pSt.z), car1Yaw: 0, atStation: true
      };

      function positionMonorailAtU(uCenter, moveDir) {
        const uC = Math.max(0.035, Math.min(0.965, uCenter));
        const u1 = Math.max(0.01, Math.min(0.99, uC + carHalfOffsetU));
        const u2 = Math.max(0.01, Math.min(0.99, uC - carHalfOffsetU));
        const pC = monoCurve.getPointAt(uC), tC = monoCurve.getTangentAt(uC);
        const p1 = monoCurve.getPointAt(u1), t1 = monoCurve.getTangentAt(u1);
        const p2 = monoCurve.getPointAt(u2), t2 = monoCurve.getTangentAt(u2);

        const yawC = Math.atan2(tC.x, tC.z);
        const yaw1 = Math.atan2(t1.x, t1.z);
        const yaw2 = Math.atan2(t2.x, t2.z);

        monoCar1.position.copy(p1); monoCar1.rotation.y = yaw1;
        monoCar2.position.copy(p2); monoCar2.rotation.y = yaw2;
        monoBellows.position.set(pC.x, pC.y + 1.28, pC.z); monoBellows.rotation.y = yawC;

        const leadP = moveDir >= 0 ? p1 : p2;
        const leadYaw = moveDir >= 0 ? yaw1 : (yaw2 + Math.PI);
        const st = W.monorailTrainState;
        st.x = pC.x; st.y = pC.y; st.z = pC.z; st.yaw = yawC; st.u = uC; st.dir = moveDir;
        st.car1Pos.copy(leadP); st.car1Yaw = leadYaw;
        st.atStation = Math.abs(uC - uStation) < 0.012;
      }

      // Smooth ambient shuttle schedule: West Overlook (0.08) <-> Town Square Station (3.6s stop!) <-> East Overlook (0.92)
      function computeAmbientMonorail(elapsed) {
        const cycle = 36.0;
        const ph = ((elapsed % cycle) + cycle) % cycle;
        const s = uStation;
        const ease = k => 0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, k)) * Math.PI);
        if (ph < 3.6) return { u: s, dir: 1 }; // Paused at Town Square Station (Eastbound)
        if (ph < 11.2) return { u: s + (0.91 - s) * ease((ph - 3.6) / 7.6), dir: 1 };
        if (ph < 18.0) return { u: 0.91 - (0.91 - s) * ease((ph - 11.2) / 6.8), dir: -1 };
        if (ph < 21.6) return { u: s, dir: -1 }; // Paused at Town Square Station (Westbound)
        if (ph < 29.2) return { u: s - (s - 0.09) * ease((ph - 21.6) / 7.6), dir: -1 };
        return { u: 0.09 + (s - 0.09) * ease((ph - 29.2) / 6.8), dir: 1 };
      }

      W.setMonorailRideProgress = function (rideT) {
        // Seamless panoramic loop starting & ending right at Town Square Station:
        // 0.00..0.32: Station -> Cosmo City & East Gardens Overlook (u = 0.78)
        // 0.32..0.74: East Overlook -> Town Square Fountain -> NGSC & Airport Overlook (u = 0.22)
        // 0.74..1.00: West Overlook -> glide smoothly back into Town Square Station (u = uStation)
        const s = uStation;
        const ease = k => 0.5 - 0.5 * Math.cos(Math.max(0, Math.min(1, k)) * Math.PI);
        let u = s, dir = 1;
        if (rideT < 0.32) {
          u = s + (0.78 - s) * ease(rideT / 0.32);
          dir = 1;
        } else if (rideT < 0.74) {
          u = 0.78 - (0.78 - 0.22) * ease((rideT - 0.32) / 0.42);
          dir = -1;
        } else {
          u = 0.22 + (s - 0.22) * ease((rideT - 0.74) / 0.26);
          dir = 1;
        }
        positionMonorailAtU(u, dir);
        return W.monorailTrainState;
      };

      positionMonorailAtU(uStation, 1);

      W.townSquareAnimate = function (dt, elapsed) {
        if (wishFX.boostT > 0) wishFX.boostT = Math.max(0, wishFX.boostT - dt);
        const boost = wishFX.boostT > 0 ? (1.0 + 0.42 * Math.min(1, wishFX.boostT * 1.2)) : 1.0;

        // 1. Update 36 Instanced Fountain Water Droplets
        for (let i = 0; i < jetCount; i++) {
          if (i < 18) {
            // Upper crown jets arcing outward from top spire into middle & lower bowls
            const a = (i / 18) * Math.PI * 2 + elapsed * 0.22;
            const t = ((elapsed * 1.35 + (i / 18) * 1.7) % 1.0);
            const r = 0.14 + t * 1.75 * (i % 2 === 0 ? 1.0 : 1.65);
            const peak = (0.78 + (i % 3) * 0.14) * boost;
            const y = 0.08 + (1 - t) * 3.35 + t * (i % 2 === 0 ? 2.25 : 0.92) + Math.sin(t * Math.PI) * peak;
            const sc = (0.75 + Math.sin(t * Math.PI) * 0.55) * (boost > 1 ? 1.18 : 1.0);
            dummy.position.set(ts.x + Math.cos(a) * r, y, ts.z + Math.sin(a) * r);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(sc, sc * 1.25, sc);
            dummy.updateMatrix();
            jetIM.setMatrixAt(i, dummy.matrix);
          } else {
            // Outer rim bronze spout jets arcing inward into the lower/middle pool
            const k = i - 18;
            const spoutIdx = k % 8;
            const a = (spoutIdx / 8) * Math.PI * 2;
            const t = ((elapsed * 1.55 + Math.floor(k / 8) * 0.48 + spoutIdx * 0.13) % 1.0);
            const r = 3.62 - t * 1.65;
            const y = 0.08 + 0.96 + Math.sin(t * Math.PI) * (1.05 * boost) - t * 0.12;
            const sc = 0.72 + Math.sin(t * Math.PI) * 0.45;
            dummy.position.set(ts.x + Math.cos(a) * r, y, ts.z + Math.sin(a) * r);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            jetIM.setMatrixAt(i, dummy.matrix);
          }
        }
        jetIM.instanceMatrix.needsUpdate = true;

        // 2. Coin-wish parabolic toss & fountain water ripples
        if (wishFX.active) {
          wishFX.t += dt;
          const e = Math.min(1, wishFX.t / wishFX.dur);
          wishCoin.position.set(
            wishFX.from.x + (wishFX.to.x - wishFX.from.x) * e,
            wishFX.from.y + (wishFX.to.y - wishFX.from.y) * e + Math.sin(e * Math.PI) * 1.85,
            wishFX.from.z + (wishFX.to.z - wishFX.from.z) * e
          );
          wishCoin.rotation.x = wishFX.t * 14.0;
          wishCoin.rotation.z = wishFX.t * 7.5;
          if (e >= 1) {
            wishFX.active = false;
            wishCoin.visible = false;
            spawnFountainRipple(wishFX.to.x, wishFX.to.z, 0xffe066, 1.5);
            spawnFountainRipple(ts.x, ts.z, 0x90e0ef, 1.9);
          }
        }
        W._tsRippleT = (W._tsRippleT || 0) - dt;
        if (W._tsRippleT <= 0) {
          W._tsRippleT = wishFX.boostT > 0 ? 0.35 : 1.15;
          const ra = Math.random() * Math.PI * 2, rr = 1.4 + Math.random() * 1.9;
          spawnFountainRipple(ts.x + Math.cos(ra) * rr, ts.z + Math.sin(ra) * rr, wishFX.boostT > 0 ? 0xffe066 : 0xcaf0f8, 1.6);
        }
        fRipples.forEach(rm => {
          if (!rm.visible) return;
          rm.userData.age += dt;
          const k = rm.userData.age / rm.userData.life;
          if (k >= 1) { rm.visible = false; return; }
          const s = 0.45 + k * 2.4;
          rm.scale.set(s, 1, s);
          rm.material.opacity = 0.58 * (1 - k) * (1 - k);
        });

        // 3. Ambient Monorail Shuttle (when player isn't actively driving a Sky-Ride)
        if (!LS.runtime || !LS.runtime.monorailRide) {
          const amb = computeAmbientMonorail(elapsed);
          positionMonorailAtU(amb.u, amb.dir);
        }
      };
    })();

    // -----------------------------------------------------------------------
    // 4. FAR NORTHWEST: INTERNATIONAL AIRPORT (Terminal, Runway & Parked Jets)
    // -----------------------------------------------------------------------
    (function buildAirportExterior() {
      const ap = D.airport;
      const g = new THREE.Group();
      g.position.set(ap.x, 0, ap.z);
      g.rotation.y = ap.rotY;

      // Asphalt Apron & Painted Striped Runway!
      const apron = new THREE.Mesh(new THREE.BoxGeometry(44, 0.08, 22), asphaltMat);
      apron.position.set(0, 0.04, -3); apron.receiveShadow = true; g.add(apron);
      const runway = new THREE.Mesh(new THREE.BoxGeometry(66, 0.09, 10.5), asphaltMat);
      runway.position.set(-6, 0.045, -14.5); runway.receiveShadow = true; g.add(runway);
      for (let rx = -34; rx <= 22; rx += 5.5) {
        const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.45), stripeMat);
        dash.position.set(rx, 0.10, -14.5); g.add(dash);
      }

      // Curved Modern Airport Terminal Hall
      const term = new THREE.Mesh(new THREE.BoxGeometry(24, 6.2, 10.5), creamStucco);
      term.position.set(0, 3.1, 4.5); term.castShadow = true; term.receiveShadow = true; g.add(term);
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(22.2, 4.4, 10.75), solidGlassMat);
      glassWall.position.set(0, 2.8, 4.5); g.add(glassWall);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.42, 12.6), silverMat);
      roof.position.set(0, 6.35, 4.3); roof.castShadow = true; g.add(roof);

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(11.0, 1.25, 0.22),
        makeSign('✈️ INTERNATIONAL AIRPORT', '#0369a1', '#ffd166', '#ffffff', 580, 110, 'bold 30px sans-serif')
      );
      sign.position.set(0, 5.2, 9.95); g.add(sign);

      // Control Tower with Radar Dish
      const atc = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 12.5, 12), concreteMat);
      atc.position.set(-14.5, 6.25, 3.5); atc.castShadow = true; g.add(atc);
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.0, 2.2, 12), solidGlassMat);
      cab.position.set(-14.5, 13.0, 3.5); g.add(cab);
      const cabCap = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.0, 12), roofSlateMat);
      cabCap.position.set(-14.5, 14.5, 3.5); g.add(cabCap);

      // 4 Parked Blue-and-White Ghibli Airliners
      const whiteJet = LS.makeToonMat(0xfdfaf3);
      const blueJet = LS.makeToonMat(0x2892d7);
      [-16, -5, 6, 17].forEach((px, idx) => {
        const jg = new THREE.Group();
        jg.position.set(px, 0.85, idx % 2 === 0 ? -4.5 : -11.5);
        jg.rotation.y = -0.35;
        const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 6.4, 12), whiteJet);
        fuse.rotation.z = Math.PI / 2; fuse.castShadow = true; jg.add(fuse);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 6.8), silverMat);
        wing.position.set(0.3, -0.1, 0); wing.castShadow = true; jg.add(wing);
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.75, 0.16), blueJet);
        fin.position.set(-2.6, 1.0, 0); jg.add(fin);
        g.add(jg);
      });

      worldGroup.add(g);
      addObbCol(ap.x, ap.z + 3.8, ap.rotY, 13.0, 6.2);

      // Airport Terminal Departures Entrance Trigger!
      const doorX = ap.x + Math.sin(ap.rotY) * 11.4;
      const doorZ = ap.z + Math.cos(ap.rotY) * 11.4;
      W.zones.push({
        id: 'airport_departures',
        label: 'Fly Worldwide at International Airport ✈️🌍',
        pos: new THREE.Vector3(doorX, 0, doorZ),
        radius: 4.4
      });
    })();

    // -----------------------------------------------------------------------
    // 5. NORTHWEST: NGSC SPORTS CLUB (Glass Squash Courts, Pool & Field)
    // -----------------------------------------------------------------------
    (function buildNGSCDistrict() {
      const ng = D.ngsc;
      const g = new THREE.Group();
      g.position.set(ng.x, 0, ng.z);
      g.rotation.y = ng.rotY;

      // Campus Base Deck & Perimeter Stone Wall (textured painterly clover grass — zero flat green blocks!)
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(36, 0.10, 20), cloverLawnMat);
      lawn.position.y = 0.05; lawn.receiveShadow = true; g.add(lawn);

      const wallN = new THREE.Mesh(new THREE.BoxGeometry(36.2, 1.35, 0.45), creamStucco);
      wallN.position.set(0, 0.68, -10.0); wallN.castShadow = true; g.add(wallN);
      const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 20.0), creamStucco);
      wallW.position.set(-18.0, 0.68, 0); g.add(wallW);
      const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 20.0), creamStucco);
      wallE.position.set(18.0, 0.68, 0); g.add(wallE);

      // A. Glass-Walled Squash Courts (West side of NGSC campus)
      const sqDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 11.5), woodDeckMat);
      sqDeck.position.set(-11.2, 0.12, -1.5); sqDeck.receiveShadow = true; g.add(sqDeck);
      const sqFrame = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.2, 11.6), glassMat);
      sqFrame.position.set(-11.2, 2.7, -1.5); g.add(sqFrame);
      const sqRoof = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.24, 12.0), LS.makeStylizedPBRMat(0x2a9d8f, { roughness: 0.5 }));
      sqRoof.position.set(-11.2, 5.35, -1.5); sqRoof.castShadow = true; g.add(sqRoof);
      // Steel vertical mullions around squash pavilion
      [-16.4, -13.0, -9.4, -6.0].forEach(mx => {
        [-7.2, 4.2].forEach(mz => {
          const mul = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.2, 0.16), steelMat);
          mul.position.set(mx, 2.7, mz); g.add(mul);
        });
      });

      // B. Olympic Swimming Pool (Center of NGSC campus)
      const pDeck = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.14, 14.5), sandstoneMat);
      pDeck.position.set(-0.2, 0.11, -1.2); pDeck.receiveShadow = true; g.add(pDeck);
      const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 11.6), LS.makeWaterMat(0.95));
      poolWater.rotation.x = -Math.PI / 2; poolWater.position.set(-0.2, 0.20, -1.2); g.add(poolWater);
      const laneRope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 11.4, 8), LS.makeToonMat(0xf4a261));
      laneRope.rotation.x = Math.PI / 2; laneRope.position.set(-0.2, 0.22, -1.2); g.add(laneRope);

      // C. Striped Green Sports Field + Goalposts (East side of NGSC campus)
      const pitch = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.12, 15.0), LS.makeToonMat(0x52a648));
      pitch.position.set(11.2, 0.10, -1.0); pitch.receiveShadow = true; g.add(pitch);
      const pitchRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.78, 24), stripeMat);
      pitchRing.rotation.x = -Math.PI / 2; pitchRing.position.set(11.2, 0.17, -1.0); g.add(pitchRing);
      [-7.8, 5.8].forEach(gz => {
        const barTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.10, 0.10), stripeMat);
        barTop.position.set(11.2, 1.5, gz); g.add(barTop);
        [-1.65, 1.65].forEach(gx => {
          const gp = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.5, 0.10), stripeMat);
          gp.position.set(11.2 + gx, 0.75, gz); g.add(gp);
        });
      });

      const ngSign = new THREE.Mesh(
        new THREE.BoxGeometry(8.2, 1.05, 0.2),
        makeSign('🎾 NGSC SPORTS CLUB 🏊‍♀️', '#0284c7', '#fde047', '#ffffff', 520, 96, 'bold 28px sans-serif')
      );
      ngSign.position.set(0, 2.2, 9.2); g.add(ngSign);

      worldGroup.add(g);
      const sqColW = toWorld(ng.x, ng.z, ng.rotY, -11.2, -2.5);
      const plColW = toWorld(ng.x, ng.z, ng.rotY, -0.2, -1.2);
      addObbCol(sqColW.x, sqColW.z, ng.rotY, 5.5, 5.5);
      addObbCol(plColW.x, plColW.z, ng.rotY, 4.2, 6.2);

      // Preserve live Squash & Swim interaction triggers rotated cleanly along NGSC front!
      W.ngscSquashCenter = toWorld(ng.x, ng.z, ng.rotY, -11.2, -1.5);
      W.ngscPoolCenter   = toWorld(ng.x, ng.z, ng.rotY, -0.2, -1.2);
      const sqDoorW = toWorld(ng.x, ng.z, ng.rotY, -11.2, 6.8);
      const plDoorW = toWorld(ng.x, ng.z, ng.rotY, -0.2, 7.2);
      W.zones.push(
        { id: 'ngsc_squash', label: 'Play Squash at NGSC Courts 🎾', pos: new THREE.Vector3(sqDoorW.x, 0, sqDoorW.z), radius: 3.6 },
        { id: 'ngsc_swim',   label: 'Swim Together in NGSC Pool 🏊‍♀️', pos: new THREE.Vector3(plDoorW.x, 0, plDoorW.z), radius: 3.6 }
      );
    })();

    // -----------------------------------------------------------------------
    // 6. NORTHEAST: COSMO CITY ARCADE + PROMENADE + PRIZE & OUTFIT BOUTIQUE
    // -----------------------------------------------------------------------
    (function buildCosmoAndBoutique() {
      const cc = D.cosmoCity;
      const po = D.prizeOutfitShop;

      // Helper: Extruded 5-Point Star Geometry for Marquees, Signs & Toppers
      function makeStarGeo(outerR, innerR, depth) {
        const sh = new THREE.Shape();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const sx = Math.cos(a) * r;
          const sy = -Math.sin(a) * r;
          if (i === 0) sh.moveTo(sx, sy);
          else sh.lineTo(sx, sy);
        }
        sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: depth, bevelEnabled: false });
        geo.translate(0, 0, -depth * 0.5);
        return geo;
      }

      // Shared District Palette Materials (enables clean material baking!)
      const piazzaRoseMat = LS.makeStylizedPBRMat(0xf3dde8, { microKind: 'stone', microRepX: 5, microRepY: 5, roughness: 0.80 });
      const piazzaCreamMat = LS.makeStylizedPBRMat(0xfbf3e6, { microKind: 'stone', microRepX: 4, microRepY: 4, roughness: 0.78 });
      const lilacStucco = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#d8bef0'), microKind: 'stucco', roughness: 0.78 });
      const deepIndigoMat = LS.makeStylizedPBRMat(0x2b1d52, { roughness: 0.55 });
      const mintAccentMat = LS.makeStylizedPBRMat(0x56cfe1, { roughness: 0.38 });
      const goldTrimMat = LS.makeStylizedPBRMat(0xf4c44e, { roughness: 0.28, metalness: 0.58 });
      const pinkNeonMat = LS.makeEmissiveMat(0xff8fab, 0xf472b6, 0.68);
      const cyanNeonMat = LS.makeEmissiveMat(0x72efdd, 0x38bdf8, 0.72);
      const starGoldGlow = LS.makeEmissiveMat(0xfef08a, 0xfacc15, 0.78);
      const blushStucco = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#ffe5ec'), microKind: 'stucco', roughness: 0.80 });
      const berrySatinMat = LS.makeStylizedPBRMat(0xec4899, { roughness: 0.36 });
      const coralPinkMat = LS.makeToonMat(0xff758f);

      // ---------------------------------------------------------------------
      // A. COSMO CITY ARCADE PAVILION & STARLIGHT PIAZZA
      // ---------------------------------------------------------------------
      const g = new THREE.Group();
      g.position.set(cc.x, 0, cc.z);
      g.rotation.y = cc.rotY;

      // Layered Circular Piazza + Inlaid 8-Point Pastel Compass-Star Medallion
      const outerPad = new THREE.Mesh(new THREE.CylinderGeometry(14.4, 14.7, 0.08, 32), piazzaRoseMat);
      outerPad.position.set(1.6, 0.04, 2.8); outerPad.receiveShadow = true; g.add(outerPad);
      const innerPad = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.5, 0.092, 32), piazzaCreamMat);
      innerPad.position.set(1.6, 0.048, 2.8); innerPad.receiveShadow = true; g.add(innerPad);

      const starMedallionRing = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.05, 28), mintAccentMat);
      starMedallionRing.rotation.x = -Math.PI / 2;
      starMedallionRing.position.set(0, 0.098, 8.2);
      g.add(starMedallionRing);
      for (let ri = 0; ri < 4; ri++) {
        const ray = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.015, 5.2), ri % 2 === 0 ? goldTrimMat : coralPinkMat);
        ray.position.set(0, 0.099, 8.2);
        ray.rotation.y = (ri * Math.PI) / 4;
        g.add(ray);
      }
      const welcomeCarpet = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 2.4), berrySatinMat);
      welcomeCarpet.position.set(0, 0.098, 6.1); g.add(welcomeCarpet);

      // Sculpted Art-Deco Lilac Arcade Hall + Corner Mint Pilaster Towers
      const hall = new THREE.Mesh(new THREE.BoxGeometry(16.2, 6.4, 10.4), lilacStucco);
      hall.position.y = 3.2; hall.castShadow = true; hall.receiveShadow = true; g.add(hall);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(16.7, 0.55, 10.9), deepIndigoMat);
      plinth.position.y = 0.28; g.add(plinth);

      [[-7.85, 5.05], [7.85, 5.05], [-7.85, -5.05], [7.85, -5.05]].forEach(cp => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.15, 6.9, 1.15), mintAccentMat);
        pil.position.set(cp[0], 3.45, cp[1]); pil.castShadow = true; g.add(pil);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), starGoldGlow);
        cap.position.set(cp[0], 7.12, cp[1]); g.add(cap);
      });

      // Double Neon Roof Cornice + Stepped Art-Deco Center Parapet Arch
      const bandPink = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.34, 10.9), pinkNeonMat);
      bandPink.position.y = 6.42; g.add(bandPink);
      const bandCyan = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.22, 10.65), cyanNeonMat);
      bandCyan.position.y = 6.76; g.add(bandCyan);

      const parapet = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.55, 1.6), deepIndigoMat);
      parapet.position.set(0, 7.15, 4.35); parapet.castShadow = true; g.add(parapet);
      const parapetTrim = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.22, 1.8), goldTrimMat);
      parapetTrim.position.set(0, 7.98, 4.35); g.add(parapetTrim);
      const roofPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 0.65, 12), goldTrimMat);
      roofPedestal.position.set(0, 8.32, 4.35); g.add(roofPedestal);

      // Cantilevered Sky-Teal Marquee Canopy + Brass Support Rods + Warm Arcade Doors
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.34, 3.2), mintAccentMat);
      canopy.position.set(0, 3.62, 6.55); canopy.castShadow = true; g.add(canopy);
      const canopyGlow = new THREE.Mesh(new THREE.BoxGeometry(10.25, 0.14, 3.32), starGoldGlow);
      canopyGlow.position.set(0, 3.44, 6.55); g.add(canopyGlow);
      [-4.86, 4.86].forEach(rx => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.5, 6), goldTrimMat);
        rod.position.set(rx, 4.55, 6.35);
        rod.rotation.x = 0.68;
        g.add(rod);
      });

      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.15, 0.34), deepIndigoMat);
      doorFrame.position.set(0, 1.58, 5.18); g.add(doorFrame);
      const cDoor = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.85, 0.22), makeWarmWin(0xffe066, 1.35));
      cDoor.position.set(0, 1.48, 5.28); g.add(cDoor);
      const doorMullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.85, 0.28), goldTrimMat);
      doorMullion.position.set(0, 1.48, 5.30); g.add(doorMullion);

      // Twin Illuminated Arcade Display Windows (Mini Claw Machine & Retro Cabinet inside!)
      [-5.15, 5.15].forEach((wx, wi) => {
        const alcove = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.45, 0.55), deepIndigoMat);
        alcove.position.set(wx, 1.85, 5.05); g.add(alcove);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.20, 0.64), goldTrimMat);
        frame.position.set(wx, 0.62, 5.08); g.add(frame);
        if (wi === 0) {
          // Left Window: Mini Pink Claw Machine + Golden Bear Plushies
          const miniClaw = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.36), coralPinkMat);
          miniClaw.position.set(wx - 0.55, 1.55, 5.18); g.add(miniClaw);
          const plushA = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 7), starGoldGlow);
          plushA.position.set(wx + 0.65, 1.05, 5.20); g.add(plushA);
          const plushB = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 7), cyanNeonMat);
          plushB.position.set(wx + 1.05, 1.00, 5.20); g.add(plushB);
        } else {
          // Right Window: Twin Glowing Pixel Arcade Cabinets
          const cabA = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 0.36), mintAccentMat);
          cabA.position.set(wx - 0.58, 1.55, 5.18); g.add(cabA);
          const cabB = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 0.36), pinkNeonMat);
          cabB.position.set(wx + 0.58, 1.55, 5.18); g.add(cabB);
        }
        const winGlass = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.22, 0.10), glassMat);
        winGlass.position.set(wx, 1.85, 5.34); g.add(winGlass);
      });

      // Crisp Unclipped Upper Fascia Sign on Art-Deco Parapet
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(9.4, 1.48, 0.24),
        makeSign('🕹️ COSMO CITY ARCADE 🚀', '#231542', '#72efdd', '#fde047', 600, 120, 'bold 34px sans-serif')
      );
      sign.position.set(0, 5.32, 5.30); g.add(sign);

      // Outdoor Pastel Bistro Parasol Tables + Chairs + Topiary Entrance Planters
      [-2.8, 2.8].forEach(px => {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 0.52, 10), warmTrim);
        pot.position.set(px, 0.28, 5.85); g.add(pot);
        const bush = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), LS.makeToonMat(0x52b788));
        bush.position.set(px, 0.80, 5.85); g.add(bush);
      });

      [[-5.8, 9.2, 0xff8fab], [5.8, 9.2, 0x72efdd]].forEach(pt => {
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.08, 12), warmTrim);
        tbl.position.set(pt[0], 0.78, pt[1]); g.add(tbl);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.55, 7), silverMat);
        pole.position.set(pt[0], 1.28, pt[1]); g.add(pole);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.62, 0.58, 8), LS.makeToonMat(pt[2]));
        umb.position.set(pt[0], 2.60, pt[1]); umb.castShadow = true; g.add(umb);
        [-1.18, 1.18].forEach(cx => {
          const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.07, 10), warmTrim);
          seat.position.set(pt[0] + cx, 0.46, pt[1]); g.add(seat);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.44, 6), silverMat);
          leg.position.set(pt[0] + cx, 0.22, pt[1]); g.add(leg);
        });
      });

      worldGroup.add(g);
      addObbCol(cc.x, cc.z, cc.rotY, 8.35, 5.35);

      const cosmoDoorW = toWorld(cc.x, cc.z, cc.rotY, 0, 6.8);
      W.zones.push({
        id: 'enter_cosmo_city',
        label: 'Step Inside Cosmo City Arcade 🕹️🚀',
        pos: new THREE.Vector3(cosmoDoorW.x, 0, cosmoDoorW.z),
        radius: 3.8
      });

      // ---------------------------------------------------------------------
      // B. CONNECTING PASTEL STAR PROMENADE & BOUTIQUE COURTYARD TERRACE
      // ---------------------------------------------------------------------
      const promGroup = new THREE.Group();
      const pStart = toWorld(cc.x, cc.z, cc.rotY, 8.2, 3.8);
      const pEnd = toWorld(po.x, po.z, po.rotY, 0.0, 2.2);
      const pdx = pEnd.x - pStart.x;
      const pdz = pEnd.z - pStart.z;
      const pLen = Math.hypot(pdx, pdz);
      const pYaw = Math.atan2(-pdz, pdx);

      const promSlab = new THREE.Mesh(new THREE.BoxGeometry(pLen + 3.2, 0.085, 4.6), piazzaCreamMat);
      promSlab.position.set((pStart.x + pEnd.x) * 0.5, 0.043, (pStart.z + pEnd.z) * 0.5);
      promSlab.rotation.y = pYaw;
      promSlab.receiveShadow = true;
      promGroup.add(promSlab);

      const promBorder = new THREE.Mesh(new THREE.BoxGeometry(pLen + 3.4, 0.072, 5.25), piazzaRoseMat);
      promBorder.position.set((pStart.x + pEnd.x) * 0.5, 0.036, (pStart.z + pEnd.z) * 0.5);
      promBorder.rotation.y = pYaw;
      promBorder.receiveShadow = true;
      promGroup.add(promBorder);

      // Circular Boutique Terrace Pad under Prize & Outfit Shop
      const shopTerraceOuter = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.85, 0.08, 28), piazzaRoseMat);
      shopTerraceOuter.position.set(pEnd.x, 0.04, pEnd.z - 0.4);
      shopTerraceOuter.receiveShadow = true;
      promGroup.add(shopTerraceOuter);
      const shopTerraceInner = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.35, 0.092, 28), piazzaCreamMat);
      shopTerraceInner.position.set(pEnd.x, 0.048, pEnd.z - 0.4);
      shopTerraceInner.receiveShadow = true;
      promGroup.add(shopTerraceInner);

      // 4 Pastel Star-Topped Promenade Posts supporting the Overhead Pennant Bunting
      const buntingPosts = [
        toWorld(cc.x, cc.z, cc.rotY, 10.2, 1.4),
        toWorld(cc.x, cc.z, cc.rotY, 10.2, 6.2),
        toWorld(po.x, po.z, po.rotY, -4.6, 0.8),
        toWorld(po.x, po.z, po.rotY, -4.4, 5.2)
      ];
      buntingPosts.forEach(bp => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 3.85, 8), goldTrimMat);
        post.position.set(bp.x, 1.92, bp.z);
        promGroup.add(post);
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), starGoldGlow);
        globe.position.set(bp.x, 3.95, bp.z);
        promGroup.add(globe);
      });
      worldGroup.add(promGroup);

      // Instanced Overhead Festive Pennant Bunting Flags (1 draw call for 22 flags!)
      const flagSpans = [
        [buntingPosts[0], buntingPosts[2]],
        [buntingPosts[1], buntingPosts[3]]
      ];
      const flagGeo = new THREE.ConeGeometry(0.20, 0.42, 3);
      flagGeo.rotateX(Math.PI);
      const flagsPerSpan = 11;
      const buntingIM = new THREE.InstancedMesh(flagGeo, LS.makeToonMat(0xffffff), flagSpans.length * flagsPerSpan);
      const flagPalette = [0xff8fab, 0x72efdd, 0xfde047, 0xc084fc, 0x60a5fa];
      const _dm = new THREE.Object3D();
      const _col = new THREE.Color();
      let fi = 0;
      flagSpans.forEach(sp => {
        const a = sp[0], b = sp[1];
        const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
        for (let k = 1; k <= flagsPerSpan; k++) {
          const u = k / (flagsPerSpan + 1);
          const sag = Math.sin(u * Math.PI) * 0.48;
          _dm.position.set(a.x + (b.x - a.x) * u, 3.78 - sag, a.z + (b.z - a.z) * u);
          _dm.rotation.set(0, yaw, 0);
          _dm.scale.set(0.35, 1.0, 1.0);
          _dm.updateMatrix();
          buntingIM.setMatrixAt(fi, _dm.matrix);
          _col.setHex(flagPalette[fi % flagPalette.length]);
          buntingIM.setColorAt(fi, _col);
          fi++;
        }
      });
      buntingIM.instanceMatrix.needsUpdate = true;
      if (buntingIM.instanceColor) buntingIM.instanceColor.needsUpdate = true;
      worldGroup.add(buntingIM);

      // ---------------------------------------------------------------------
      // C. COSMO PRIZE & OUTFIT BOUTIQUE + 3D GACHAPON CAPSULE MACHINE
      // ---------------------------------------------------------------------
      const sg = new THREE.Group();
      sg.position.set(po.x, 0, po.z);
      sg.rotation.y = po.rotY;

      // 2-Tier Parisian-Pastel Blush Stucco Boutique + Corner Quoins + Roof Parapet
      const sBase = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.36, 5.8), warmTrim);
      sBase.position.y = 0.18; sg.add(sBase);
      const sBox = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.4, 5.4), blushStucco);
      sBox.position.y = 2.35; sBox.castShadow = true; sBox.receiveShadow = true; sg.add(sBox);

      [[-3.72, 2.62], [3.72, 2.62], [-3.72, -2.62], [3.72, -2.62]].forEach(qp => {
        const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.5, 0.42), warmTrim);
        quoin.position.set(qp[0], 2.38, qp[1]); sg.add(quoin);
      });

      const sCornice = new THREE.Mesh(new THREE.BoxGeometry(8.15, 0.34, 5.95), berrySatinMat);
      sCornice.position.y = 4.62; sCornice.castShadow = true; sg.add(sCornice);
      const sParapet = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.18, 0.9), warmTrim);
      sParapet.position.set(0, 5.22, 2.25); sg.add(sParapet);

      // Sculpted 3D Giant Pink Satin Ribbon Bow crowning the Boutique Rooftop!
      const roofBowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), berrySatinMat);
      roofBowKnot.position.set(0, 6.08, 2.45); sg.add(roofBowKnot);
      [-1, 1].forEach(side => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.05, 10), coralPinkMat);
        wing.scale.set(1.0, 1.0, 0.45);
        wing.rotation.z = side * (Math.PI / 2 - 0.22);
        wing.position.set(side * 0.62, 6.16, 2.45);
        sg.add(wing);
        const ribbonTail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.12), berrySatinMat);
        ribbonTail.position.set(side * 0.36, 5.66, 2.52);
        ribbonTail.rotation.z = -side * 0.32;
        sg.add(ribbonTail);
      });

      // Crisp Unclipped Boutique Signboard on Parapet
      const sSign = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.94, 0.18),
        makeSign('🎀 PRIZE & OUTFIT BOUTIQUE', '#fff5f8', '#ec4899', '#831843', 540, 96, 'bold 26px sans-serif')
      );
      sSign.position.set(0, 5.18, 2.74); sg.add(sSign);

      // Scalloped Striped Pink-and-Cream Boutique Awning
      for (let st = -3; st <= 3; st++) {
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.98, 0.18, 1.85),
          st % 2 === 0 ? coralPinkMat : warmTrim
        );
        stripe.position.set(st * 1.0, 3.22, 3.42);
        stripe.rotation.x = 0.26;
        stripe.castShadow = true;
        sg.add(stripe);
      }

      // Central Boutique Glass Door + Checkered Welcome Mat
      const bDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.58, 0.26), berrySatinMat);
      bDoorFrame.position.set(0, 1.32, 2.72); sg.add(bDoorFrame);
      const bDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.38, 0.16), makeWarmWin(0xffe9b5, 1.25));
      bDoorGlass.position.set(0, 1.28, 2.78); sg.add(bDoorGlass);
      const bWelcomeMat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.03, 1.25), coralPinkMat);
      bWelcomeMat.position.set(0, 0.098, 3.48); sg.add(bWelcomeMat);

      // Twin Illuminated Display Windows with 3D Outfit Mannequins inside!
      [-2.35, 2.35].forEach((wx, wi) => {
        const boxBg = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.15, 0.48), warmTrim);
        boxBg.position.set(wx, 1.55, 2.58); sg.add(boxBg);
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.72, 8), goldTrimMat);
        stand.position.set(wx, 0.88, 2.68); sg.add(stand);
        const dressMat = wi === 0 ? berrySatinMat : mintAccentMat;
        const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 10), dressMat);
        skirt.position.set(wx, 1.34, 2.68); sg.add(skirt);
        const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.42, 10), dressMat);
        bodice.position.set(wx, 1.82, 2.68); sg.add(bodice);
        const topper = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 7), wi === 0 ? starGoldGlow : coralPinkMat);
        topper.position.set(wx, 2.18, 2.68); sg.add(topper);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.96, 0.08), glassMat);
        pane.position.set(wx, 1.55, 2.83); sg.add(pane);
      });

      // Outdoor Pastel Dress & Ribbon Rack (Left side of Boutique Porch)
      const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.07), goldTrimMat);
      rackBar.position.set(-2.55, 1.48, 3.65); sg.add(rackBar);
      [-3.18, -1.92].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.48, 6), goldTrimMat);
        leg.position.set(lx, 0.74, 3.65); sg.add(leg);
      });
      [-2.85, -2.55, -2.25].forEach((hx, hi) => {
        const hang = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.68, 8),
          hi === 0 ? coralPinkMat : (hi === 1 ? mintAccentMat : starGoldGlow)
        );
        hang.position.set(hx, 1.05, 3.65); sg.add(hang);
      });

      // Interactive 3D Cosmo Star Gachapon Capsule Machine (Right side of Boutique Porch!)
      const gachaX = 3.15, gachaZ = 3.55;
      const gBase = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.92), coralPinkMat);
      gBase.position.set(gachaX, 0.60, gachaZ); gBase.castShadow = true; sg.add(gBase);
      const gChute = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.14), deepIndigoMat);
      gChute.position.set(gachaX, 0.36, gachaZ + 0.44); sg.add(gChute);
      const gWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), goldTrimMat);
      gWheel.rotation.x = Math.PI / 2;
      gWheel.position.set(gachaX, 0.78, gachaZ + 0.46); sg.add(gWheel);
      const gGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 12), glassMat);
      gGlobe.position.set(gachaX, 1.52, gachaZ); sg.add(gGlobe);
      const gCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 0.24, 12), mintAccentMat);
      gCap.position.set(gachaX, 2.02, gachaZ); sg.add(gCap);
      // Colorful miniature prize capsules piled inside the glass globe
      [[-0.18, 1.32, 0.14, coralPinkMat], [0.18, 1.34, 0.12, mintAccentMat], [0.0, 1.46, 0.20, starGoldGlow], [-0.14, 1.54, -0.10, pinkNeonMat], [0.15, 1.52, -0.12, cyanNeonMat]].forEach(cp => {
        const capBall = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 7), cp[3]);
        capBall.position.set(gachaX + cp[0], cp[1], gachaZ + cp[2]);
        sg.add(capBall);
      });

      worldGroup.add(sg);
      addObbCol(po.x, po.z, po.rotY, 3.95, 2.85);
      const gachaWorld = toWorld(po.x, po.z, po.rotY, gachaX, gachaZ);
      addCircleCol(gachaWorld.x, gachaWorld.z, 0.62);

      // Distinct Boutique Door & Cosmo Star Capsule Machine Interaction Zones!
      const shopDoorZoneW = toWorld(po.x, po.z, po.rotY, -0.35, 4.35);
      const gachaZoneW = toWorld(po.x, po.z, po.rotY, 3.35, 4.55);
      W.zones.push(
        {
          id: 'home_outfit_shop',
          label: 'Shop Outfits, Bows & Tiaras at Cosmo Boutique 🎀👗',
          pos: new THREE.Vector3(shopDoorZoneW.x, 0, shopDoorZoneW.z),
          radius: 2.7
        },
        {
          id: 'home_gachapon',
          label: 'Spin Cosmo Star Capsule Machine (15c) 🎁✨',
          pos: new THREE.Vector3(gachaZoneW.x, 0, gachaZoneW.z),
          radius: 2.4
        }
      );

      // ---------------------------------------------------------------------
      // D. INSTANCED FLOATING PARTY BALLOON CLUSTERS (2 draw calls total!)
      // ---------------------------------------------------------------------
      const balloonClusters = [
        toWorld(cc.x, cc.z, cc.rotY, -4.5, 6.2),
        toWorld(cc.x, cc.z, cc.rotY, 4.5, 6.2),
        toWorld(po.x, po.z, po.rotY, 4.05, 3.25)
      ];
      const balloonOffsets = [
        [-0.22, 2.25, 0.0, 0xff8fab],
        [0.22, 2.42, 0.12, 0x72efdd],
        [0.0, 2.66, -0.10, 0xfde047],
        [-0.16, 2.52, -0.20, 0xc084fc],
        [0.18, 2.18, -0.14, 0x60a5fa],
        [0.02, 2.84, 0.06, 0xfb7185]
      ];
      const totalBalloons = balloonClusters.length * balloonOffsets.length;
      const balGeo = new THREE.SphereGeometry(0.24, 10, 8);
      balGeo.scale(0.92, 1.14, 0.92);
      const balStrGeo = new THREE.CylinderGeometry(0.012, 0.012, 1.85, 5);
      const balloonIM = new THREE.InstancedMesh(balGeo, LS.makeStylizedPBRMat(0xffffff, { roughness: 0.24, metalness: 0.08 }), totalBalloons);
      const balloonStrIM = new THREE.InstancedMesh(balStrGeo, silverMat, totalBalloons);
      let bi = 0;
      balloonClusters.forEach(cl => {
        balloonOffsets.forEach(bo => {
          _dm.position.set(cl.x + bo[0], bo[1], cl.z + bo[2]);
          _dm.rotation.set(0, 0, 0);
          _dm.scale.set(1, 1, 1);
          _dm.updateMatrix();
          balloonIM.setMatrixAt(bi, _dm.matrix);
          _col.setHex(bo[3]);
          balloonIM.setColorAt(bi, _col);

          _dm.position.set(cl.x + bo[0] * 0.5, bo[1] * 0.5, cl.z + bo[2] * 0.5);
          _dm.rotation.set(bo[2] * 0.35, 0, -bo[0] * 0.35);
          _dm.scale.set(1, bo[1] / 1.85, 1);
          _dm.updateMatrix();
          balloonStrIM.setMatrixAt(bi, _dm.matrix);
          bi++;
        });
      });
      balloonIM.instanceMatrix.needsUpdate = true;
      if (balloonIM.instanceColor) balloonIM.instanceColor.needsUpdate = true;
      balloonStrIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(balloonIM);
      worldGroup.add(balloonStrIM);

      // ---------------------------------------------------------------------
      // E. ANIMATED 3D ROOFTOP SATURN PLANET MARQUEE & CAPSULE STAR TOPPER
      // ---------------------------------------------------------------------
      const cosmoDynGroup = new THREE.Group();
      const marqueeW = toWorld(cc.x, cc.z, cc.rotY, 0, 4.35);
      const planetPivot = new THREE.Group();
      planetPivot.position.set(marqueeW.x, 9.75, marqueeW.z);
      planetPivot.rotation.y = cc.rotY;

      const planetOrb = new THREE.Mesh(
        new THREE.SphereGeometry(1.08, 16, 12),
        LS.makeEmissiveMat(0xc084fc, 0x9333ea, 0.45)
      );
      planetPivot.add(planetOrb);

      const planetRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.13, 8, 28),
        cyanNeonMat
      );
      planetRing.rotation.set(Math.PI / 2 - 0.38, 0.18, 0);
      planetPivot.add(planetRing);

      const starOrbitPivot = new THREE.Group();
      const starGeoLg = makeStarGeo(0.42, 0.19, 0.14);
      const orbitStarA = new THREE.Mesh(starGeoLg, starGoldGlow);
      orbitStarA.position.set(2.45, 0.35, 0);
      const orbitStarB = new THREE.Mesh(starGeoLg, pinkNeonMat);
      orbitStarB.position.set(-2.45, -0.25, 0);
      starOrbitPivot.add(orbitStarA, orbitStarB);
      planetPivot.add(starOrbitPivot);
      cosmoDynGroup.add(planetPivot);

      const gachaTopStar = new THREE.Mesh(makeStarGeo(0.30, 0.14, 0.10), starGoldGlow);
      gachaTopStar.position.set(gachaWorld.x, 2.42, gachaWorld.z);
      cosmoDynGroup.add(gachaTopStar);

      cosmoDynGroup.traverse(o => {
        o.userData.dynamic = true;
        o.userData.noBatch = true;
      });
      worldGroup.add(cosmoDynGroup);
      W.cosmoDynGroup = cosmoDynGroup;

      W.cosmoAnimate = function (dt, elapsed) {
        planetPivot.position.y = 9.75 + Math.sin(elapsed * 1.6) * 0.16;
        planetRing.rotation.z = elapsed * 0.65;
        starOrbitPivot.rotation.y = elapsed * 1.15;
        starOrbitPivot.rotation.z = Math.sin(elapsed * 0.9) * 0.18;
        orbitStarA.rotation.y = -elapsed * 1.8;
        orbitStarB.rotation.y = -elapsed * 1.8;
        gachaTopStar.rotation.y = elapsed * 1.9;
        gachaTopStar.position.y = 2.42 + Math.sin(elapsed * 2.6) * 0.08;
      };
    })();

    // -----------------------------------------------------------------------
    // 7. WEST: DINING PROMENADE (Eatery, Yiwan, Kids' Library & Museum, Gelato)
    // -----------------------------------------------------------------------
    (function buildDiningPromenade() {
      const creamFabricMat = LS.makeToonMat(0xfff9ec);
      const porcelainMat = LS.makeToonMat(0xffffff);
      const warmBulbMat = LS.makeEmissiveMat(0xfff4cf, 0xffd275, 0.95);

      function addBistroTableSet(parent, lx, lz, accentMat) {
        const tg = new THREE.Group();
        tg.position.set(lx, 0, lz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.74, 7), steelMat);
        leg.position.y = 0.37; tg.add(leg);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.05, 8), steelMat);
        base.position.y = 0.03; tg.add(base);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.07, 12), warmTrim);
        top.position.y = 0.75; top.castShadow = true; top.receiveShadow = true; tg.add(top);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.75, 6), darkWoodMat);
        pole.position.y = 1.62; tg.add(pole);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.38, 0.48, 8), accentMat);
        umb.position.y = 2.48; umb.castShadow = true; tg.add(umb);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), creamFabricMat);
        cap.position.y = 2.75; tg.add(cap);
        // Porcelain plates & little teacups on the bistro table
        [-0.28, 0.28].forEach((px, pi) => {
          const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.025, 10), porcelainMat);
          plate.position.set(px, 0.80, pi === 0 ? 0.10 : -0.10); tg.add(plate);
          const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 8), accentMat);
          cup.position.set(px * 0.55, 0.83, pi === 0 ? -0.22 : 0.22); tg.add(cup);
        });
        // Two cozy café bistro chairs facing each other
        [-0.95, 0.95].forEach(cx => {
          const cg = new THREE.Group();
          cg.position.set(cx, 0, 0);
          cg.rotation.y = cx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 8), darkWoodMat);
          seat.position.y = 0.45; seat.castShadow = true; cg.add(seat);
          const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.44, 6), steelMat);
          cLeg.position.y = 0.22; cg.add(cLeg);
          const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.05), accentMat);
          back.position.set(0, 0.68, -0.20); back.rotation.x = -0.12; back.castShadow = true; cg.add(back);
          tg.add(cg);
        });
        parent.add(tg);
      }

      function addStorefront(pos, rotY, w, h, d, bodyHex, trimHex, signTxt, signBg, signBorder, doorZoneId, doorLabel, opts) {
        const extra = opts || {};
        const g = new THREE.Group();
        g.position.set(pos.x, 0, pos.z);
        g.rotation.y = rotY;
        const trimMat = LS.makeToonMat(trimHex);
        // Stone promenade terrace apron in front of storefront
        const patio = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.07, 4.4), sidewalkMat);
        patio.position.set(0, 0.035, d * 0.5 + 2.0); patio.receiveShadow = true; g.add(patio);

        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture(bodyHex), microKind: 'stucco', roughness: 0.84 }));
        body.position.y = h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.72, d + 0.24), sandstoneMat);
        plinth.position.y = 0.36; g.add(plinth);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.36, d + 0.8), trimMat);
        roof.position.y = h + 0.18; roof.castShadow = true; g.add(roof);

        // Striped Studio Ghibli Bistro Awning (alternating warm cream & restaurant accent panels!)
        const stripeCnt = 7;
        const awnW = w * 0.88;
        const segW = awnW / stripeCnt;
        for (let si = 0; si < stripeCnt; si++) {
          const sx = -awnW * 0.5 + segW * (si + 0.5);
          const sMat = (si % 2 === 0) ? trimMat : creamFabricMat;
          const strip = new THREE.Mesh(new THREE.BoxGeometry(segW + 0.02, 0.16, 1.85), sMat);
          strip.position.set(sx, 2.98, d * 0.5 + 0.82);
          strip.rotation.x = 0.26;
          strip.castShadow = true;
          g.add(strip);
          const valance = new THREE.Mesh(new THREE.BoxGeometry(segW * 0.94, 0.20, 0.08), sMat);
          valance.position.set(sx, 2.66, d * 0.5 + 1.68);
          g.add(valance);
        }

        // Framed storefront windows + flower boxes + warm timber entrance door
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.65, 2.45, 0.22), darkWoodMat);
        door.position.set(0, 1.25, d * 0.5 + 0.06); g.add(door);
        [-w * 0.27, w * 0.27].forEach(wx => {
          const dw = createDetailedWin(2.3, 1.55, makeGlassWin(0xffebb5, 1.15), darkWoodMat, trimHex);
          dw.position.set(wx, 1.72, d * 0.5 + 0.05); g.add(dw);
          const pl = createPlanter(2.1, 0.58, [0xff7aa2, 0xffd166, 0x72efdd]);
          pl.position.set(wx, 0.07, d * 0.5 + 0.52); g.add(pl);
        });

        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.76, 0.96, 0.18),
          makeSign(signTxt, signBg, signBorder, '#1f2937', 540, 96, 'bold 25px sans-serif')
        );
        sign.position.set(0, h - 0.62, d * 0.5 + 0.16); g.add(sign);

        if (extra.isLibrary) {
          // Kids' Library & Discovery Museum: Stained-Glass Rose Window, Planetarium Dome Cupola & Storybook Plaque!
          const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.9, 12), sandstoneMat);
          domeBase.position.set(0, h + 0.72, -0.3); domeBase.castShadow = true; g.add(domeBase);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(1.68, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), LS.makeToonMat(0x3b8c88));
          dome.position.set(0, h + 1.12, -0.3); dome.castShadow = true; g.add(dome);
          const finial = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 6), LS.makeToonMat(0xf4c542));
          finial.position.set(0, h + 2.92, -0.3); g.add(finial);
          // Luminous stained-glass rose window above awning
          const roseRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 6, 16), darkWoodMat);
          roseRim.position.set(0, 3.85, d * 0.5 + 0.12); g.add(roseRim);
          const roseColors = [0x60a5fa, 0xfbbf24, 0xf472b6, 0x34d399, 0xa78bfa, 0xfb7185];
          for (let ri = 0; ri < 6; ri++) {
            const ra = (ri / 6) * Math.PI * 2;
            const petal = new THREE.Mesh(new THREE.CircleGeometry(0.24, 8), LS.makeEmissiveMat(roseColors[ri], roseColors[ri], 0.55));
            petal.position.set(Math.cos(ra) * 0.34, 3.85 + Math.sin(ra) * 0.34, d * 0.5 + 0.14);
            g.add(petal);
          }
          // Storybook & Dinosaur Discovery Mural Board + Sky-Blue Book Return Box
          const mural = new THREE.Mesh(
            new THREE.BoxGeometry(2.3, 0.78, 0.10),
            makeSign('🦕 DINO FOSSILS · 🌌 STARS · 📖 STORIES', '#fef9c3', '#3b82f6', '#1e3a8a', 460, 110, 'bold 20px sans-serif')
          );
          mural.position.set(-w * 0.26, 0.92, d * 0.5 + 1.15); g.add(mural);
          const dropBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.56), LS.makeToonMat(0x3b82f6));
          dropBox.position.set(1.45, 0.60, d * 0.5 + 0.55); dropBox.castShadow = true; g.add(dropBox);
          const rdBench = createBench();
          rdBench.position.set(w * 0.28, 0.07, d * 0.5 + 2.35); g.add(rdBench);
        } else {
          // Two sunny outdoor bistro tables with chairs & tableware outside Eatery and Yiwan!
          addBistroTableSet(g, -w * 0.26, d * 0.5 + 2.45, trimMat);
          addBistroTableSet(g,  w * 0.26, d * 0.5 + 2.45, trimMat);
        }

        worldGroup.add(g);
        addObbCol(pos.x, pos.z, rotY, w * 0.52, d * 0.54);

        if (doorZoneId) {
          const dx = pos.x + Math.sin(rotY) * (d * 0.5 + 2.8);
          const dz = pos.z + Math.cos(rotY) * (d * 0.5 + 2.8);
          W.zones.push({ id: doorZoneId, label: doorLabel, pos: new THREE.Vector3(dx, 0, dz), radius: 3.5 });
        }
      }

      addStorefront(
        D.eatery, D.eatery.rotY, 12.2, 5.2, 8.2, '#f9e3c6', 0xc97b36,
        '🍲 EATERY RESTAURANT', '#fff7eb', '#c97b36',
        'enter_eatery', 'Dine Inside Eatery Restaurant 🍲'
      );
      addStorefront(
        D.yiwan, D.yiwan.rotY, 12.6, 5.4, 8.2, '#f3ebd3', 0x3b8c66,
        '🥟 YIWAN RESTAURANT', '#f2fbf5', '#2a9d8f',
        'enter_yiwan', 'Dine Inside Yiwan Restaurant 🥟'
      );
      addStorefront(
        D.libraryMuseum, D.libraryMuseum.rotY, 11.4, 5.6, 7.8, '#f6eedc', 0x4f759b,
        "📚 KIDS' LIBRARY & MUSEUM", '#f0f7ff', '#3b82f6',
        'home_library_museum', "Explore Kids' Library & Discovery Museum 🦕🌌📚",
        { isLibrary: true }
      );

      // Warm Overhead Promenade Festival String Lights connecting Library -> Gelato Cart -> Yiwan -> Eatery!
      const festAnchors = [
        [-33.5, 8.6], [-41.5, 12.2], [-49.5, 16.0], [-58.5, 20.5], [-66.5, 24.5]
      ];
      festAnchors.forEach(fp => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 4.3, 7), steelMat);
        post.position.set(fp[0], 2.15, fp[1]); post.castShadow = true; worldGroup.add(post);
        addPropShadow(fp[0], 0.04, fp[1], 0.65, 0.65, 0);
      });
      const bulbPositions = [];
      for (let i = 0; i < festAnchors.length - 1; i++) {
        const a = festAnchors[i], b = festAnchors[i + 1];
        const midX = (a[0] + b[0]) * 0.5, midZ = (a[1] + b[1]) * 0.5;
        const cCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(a[0], 4.15, a[1]),
          new THREE.Vector3(midX, 3.62, midZ),
          new THREE.Vector3(b[0], 4.15, b[1])
        );
        const wire = new THREE.Mesh(new THREE.TubeGeometry(cCurve, 10, 0.018, 5, false), steelMat);
        worldGroup.add(wire);
        for (let k = 1; k <= 5; k++) {
          const bp = cCurve.getPointAt(k / 6);
          bulbPositions.push([bp.x, bp.y - 0.09, bp.z]);
        }
      }
      if (bulbPositions.length) {
        const bulbIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 7, 5), warmBulbMat, bulbPositions.length);
        const bDm = new THREE.Object3D();
        bulbPositions.forEach((bp, bi) => {
          bDm.position.set(bp[0], bp[1], bp[2]);
          bDm.scale.set(1, 1.2, 1);
          bDm.updateMatrix();
          bulbIM.setMatrixAt(bi, bDm.matrix);
        });
        bulbIM.instanceMatrix.needsUpdate = true;
        worldGroup.add(bulbIM);
      }

      // Interactive Pastel Ghibli Gelato Pushcart (`home_gelato_cart`) outside Yiwan & Library!
      const gc = D.gelatoCart;
      const gcg = new THREE.Group();
      gcg.position.set(gc.x, 0, gc.z);
      gcg.rotation.y = gc.rotY;
      const pinkCartMat = LS.makeToonMat(0xffafcc);
      const mintTrimMat = LS.makeToonMat(0x80ed99);
      const brassTrimMat = LS.makeToonMat(0xf4c542);
      const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.96, 1.32), pinkCartMat);
      cartBody.position.y = 0.78; cartBody.castShadow = true; cartBody.receiveShadow = true; gcg.add(cartBody);
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.10, 1.44), creamFabricMat);
      counterTop.position.y = 1.29; counterTop.castShadow = true; gcg.add(counterTop);
      const trimStripe = new THREE.Mesh(new THREE.BoxGeometry(2.29, 0.16, 1.35), mintTrimMat);
      trimStripe.position.y = 0.46; gcg.add(trimStripe);
      // Spoked wooden cart wheels + brass hubs + push handle
      [-0.74, 0.74].forEach(wz => {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 7, 16), darkWoodMat);
        wheel.position.set(-0.52, 0.38, wz); gcg.add(wheel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 8), brassTrimMat);
        hub.rotation.x = Math.PI / 2; hub.position.set(-0.52, 0.38, wz); gcg.add(hub);
      });
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 6), brassTrimMat);
      handle.rotation.x = Math.PI / 2; handle.position.set(1.28, 1.15, 0); gcg.add(handle);
      // Clear glass gelato display case + 3 colorful scooped gelato tubs (Mango, Strawberry, Pistachio!)
      const displayGlass = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 0.88), glassMat);
      displayGlass.position.set(-0.15, 1.54, 0); gcg.add(displayGlass);
      [[-0.62, 0xffb703], [-0.15, 0xff7aa2], [0.32, 0x80ed99]].forEach(tb => {
        const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), LS.makeToonMat(tb[1]));
        scoop.scale.set(1.1, 0.72, 1.0);
        scoop.position.set(tb[0], 1.42, 0); gcg.add(scoop);
      });
      // Stacked waffle cones & front menu plaque
      const waffleCone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 8), LS.makeToonMat(0xd99b52));
      waffleCone.rotation.x = Math.PI; waffleCone.position.set(0.86, 1.52, 0.25); gcg.add(waffleCone);
      const topScoop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), LS.makeToonMat(0xff7aa2));
      topScoop.position.set(0.86, 1.74, 0.25); gcg.add(topScoop);
      const gcSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.46, 0.08),
        makeSign('🍨 GELATO · Mango · Berry · Pistachio', '#fff9f2', '#ec4899', '#831843', 440, 96, 'bold 21px sans-serif')
      );
      gcSign.position.set(0, 0.86, 0.69); gcg.add(gcSign);
      // Striped pink-and-cream scalloped umbrella
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.65, 7), darkWoodMat);
      pole.position.set(0, 2.05, 0); gcg.add(pole);
      for (let ui = 0; ui < 8; ui++) {
        const ua = (ui / 8) * Math.PI * 2;
        const segGeo = new THREE.ConeGeometry(1.56, 0.56, 3, 1, false, ua, Math.PI / 4);
        const seg = new THREE.Mesh(segGeo, ui % 2 === 0 ? pinkCartMat : creamFabricMat);
        seg.position.y = 2.74; seg.castShadow = true; gcg.add(seg);
      }
      worldGroup.add(gcg);
      addPropShadow(gc.x, 0.04, gc.z, 1.65, 1.25, gc.rotY);
      addCircleCol(gc.x, gc.z, 1.32);

      const gcZonePos = toWorld(gc.x, gc.z, gc.rotY, 0, 1.65);
      W.zones.push({
        id: 'home_gelato_cart',
        label: 'Order Fresh Gelato Cones (Mango, Berry & Pistachio) 🍨✨',
        pos: new THREE.Vector3(gcZonePos.x, 0, gcZonePos.z),
        radius: 3.1
      });
    })();

    // -----------------------------------------------------------------------
    // 7B. WEST: SUNNY OAKS SCHOOL CAMPUS, CLOCK TOWER & SCHOOL MINI-BUS
    // -----------------------------------------------------------------------
    (function buildSunnyOaksSchool() {
      const sc = D.sunnyOaksSchool;
      if (!sc) return;
      const g = new THREE.Group();
      g.position.set(sc.x, 0, sc.z);
      g.rotation.y = sc.rotY || 0;

      // Paved sandstone schoolyard apron & front courtyard pad
      const yard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.08, 15.0), sidewalkMat);
      yard.position.set(0, 0.04, 0.4); yard.receiveShadow = true; g.add(yard);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(17.9, 0.05, 15.4), curbMat);
      trim.position.set(0, 0.025, 0.4); trim.receiveShadow = true; g.add(trim);

      // Two-story warm cream stucco & sandstone school building
      const body = new THREE.Mesh(new THREE.BoxGeometry(13.2, 5.4, 6.8), creamStucco);
      body.position.set(0, 2.7, -2.4); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const baseBand = new THREE.Mesh(new THREE.BoxGeometry(13.45, 0.95, 7.05), sandstoneMat);
      baseBand.position.set(0, 0.48, -2.4); g.add(baseBand);
      const roofEave = new THREE.Mesh(new THREE.BoxGeometry(13.9, 0.24, 7.5), warmTrim);
      roofEave.position.set(0, 5.45, -2.4); g.add(roofEave);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.2, 4), roofTerraMat);
      roof.scale.set(1.22, 1.0, 0.72);
      roof.position.set(0, 6.6, -2.4); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);

      // Central Clock & Bell Cupola Tower with Golden Clock Hands & Weathervane Finial
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 2.6), sandstoneMat);
      tower.position.set(0, 7.6, -2.4); tower.castShadow = true; g.add(tower);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.65, 4), roofSlateMat);
      spire.position.set(0, 9.35, -2.4); spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      const spireBall = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), LS.makeToonMat(0xd4a359));
      spireBall.position.set(0, 10.28, -2.4); g.add(spireBall);
      const clockFace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, 0.14, 16),
        LS.makeToonMat(0xfffdf5)
      );
      clockFace.rotation.x = Math.PI / 2;
      clockFace.position.set(0, 7.75, -1.06);
      g.add(clockFace);
      const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.07, 6, 16), LS.makeToonMat(0xd4a359));
      clockRim.position.set(0, 7.75, -1.0); g.add(clockRim);
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.04), steelMat);
      hourHand.position.set(-0.10, 7.84, -0.96); hourHand.rotation.z = 0.65; g.add(hourHand);
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.48, 0.04), steelMat);
      minHand.position.set(0.14, 7.88, -0.95); minHand.rotation.z = -0.62; g.add(minHand);

      // Front Portico Porch, Columns, Double Wood Doors & School Banner Sign
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 2.2), roofTerraMat);
      porchRoof.position.set(0, 3.25, 1.85); porchRoof.castShadow = true; g.add(porchRoof);
      [-1.75, 1.75].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.15, 8), warmTrim);
        col.position.set(px, 1.6, 2.65); col.castShadow = true; g.add(col);
      });
      const step = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 2.1), curbMat);
      step.position.set(0, 0.11, 1.9); g.add(step);
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.45, 0.16), darkWoodMat);
      door.position.set(0, 1.32, 1.04); g.add(door);

      const schoolSign = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 1.05, 0.18),
        makeSign('🏫 SUNNY OAKS SCHOOL', '#fff9eb', '#d97706', '#78350f', 520, 96, 'bold 30px sans-serif')
      );
      schoolSign.position.set(0, 4.35, 1.12); g.add(schoolSign);

      // Two floors of crisp framed classroom windows + flower planters
      [-4.6, -2.8, 2.8, 4.6].forEach(wx => {
        const w1 = createDetailedWin(1.25, 1.35, makeGlassWin(0xffffff, 1.0), darkWoodMat, 0x3b82f6);
        w1.position.set(wx, 1.75, 1.04); g.add(w1);
        const w2 = createDetailedWin(1.25, 1.25, makeGlassWin(0xffffff, 1.0), darkWoodMat, 0x3b82f6);
        w2.position.set(wx, 3.95, 1.04); g.add(w2);
      });
      [-3.4, 3.4].forEach(fx => {
        const pl = createPlanter(1.75, 0.72, [0xff7aa2, 0xfbbf24, 0x34d399]);
        pl.position.set(fx, 0.08, 1.85); g.add(pl);
      });

      // Colorful Schoolyard Hopscotch Squares + Pastel Play Slide!
      const playPad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.03, 3.8), LS.makeToonMat(0xfef3c7));
      playPad.position.set(5.0, 0.095, 4.6); g.add(playPad);
      const hopCols = [0xfb7185, 0x60a5fa, 0x34d399, 0xfbbf24, 0xa78bfa, 0xf472b6];
      for (let hi = 0; hi < 6; hi++) {
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.56), LS.makeToonMat(hopCols[hi]));
        const hx = 3.55 + (hi % 2 === 1 ? (hi === 3 ? -0.30 : 0.30) : 0);
        sq.position.set(hx, 0.115, 3.25 + hi * 0.54);
        g.add(sq);
      }
      // Mini colorful schoolyard slide on the play court
      const slideTower = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.95), LS.makeToonMat(0x38bdf8));
      slideTower.position.set(6.2, 0.76, 5.2); slideTower.castShadow = true; g.add(slideTower);
      const slideChute = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 2.05), LS.makeToonMat(0xf97316));
      slideChute.position.set(6.2, 0.74, 3.9); slideChute.rotation.x = 0.58; slideChute.castShadow = true; g.add(slideChute);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5.2, 8), silverMat);
      pole.position.set(7.4, 2.6, 2.6); g.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 0.05), LS.makeToonMat(0x2563eb));
      flag.position.set(8.05, 4.75, 2.6); g.add(flag);
      W.schoolFlag = flag;

      [[-4.2, 4.6, 0.3], [1.6, 6.0, -0.4]].forEach(b => {
        const bn = createBench();
        bn.position.set(b[0], 0.08, b[1]); bn.rotation.y = b[2]; g.add(bn);
        const bw = toWorld(sc.x, sc.z, sc.rotY, b[0], b[1]);
        addObbCol(bw.x, bw.z, (sc.rotY || 0) + b[2], 1.12, 0.36);
      });

      // Yellow School Mini-Bus parked neatly at the school curb
      if (createSchoolMiniBus) {
        const bus = createSchoolMiniBus();
        bus.position.set(-5.8, 0.08, 5.8);
        bus.rotation.y = Math.PI * 0.5;
        g.add(bus);
        const busW = toWorld(sc.x, sc.z, sc.rotY, -5.8, 5.8);
        addObbCol(busW.x, busW.z, (sc.rotY || 0) + Math.PI * 0.5, 1.35, 3.2);
      }

      worldGroup.add(g);

      const bCenter = toWorld(sc.x, sc.z, sc.rotY, 0, -2.4);
      addObbCol(bCenter.x, bCenter.z, sc.rotY || 0, 6.7, 3.6);
      const slideW = toWorld(sc.x, sc.z, sc.rotY, 6.2, 4.6);
      addCircleCol(slideW.x, slideW.z, 1.25);
      const poleW = toWorld(sc.x, sc.z, sc.rotY, 7.4, 2.6);
      addCircleCol(poleW.x, poleW.z, 0.45);

      const doorW = toWorld(sc.x, sc.z, sc.rotY, 0, 3.8);
      W.zones.push({
        id: 'home_school',
        label: "Visit Sunny Oaks School — Ms. Nadia's Quiz 🏫✨",
        pos: new THREE.Vector3(doorW.x, 0, doorW.z),
        radius: 3.8
      });
    })();

    // -----------------------------------------------------------------------
    // 8. AREA 6: INTERACTIVE NEIGHBORHOOD BAKERY & CAFE KIOSKS (Flanking Ring Road)
    // -----------------------------------------------------------------------
    (function buildBakeryKiosks() {
      const coralAwnMat = LS.makeToonMat(0xe76f51);
      const creamAwnMat = LS.makeToonMat(0xfff8ec);
      const pastryGoldMat = LS.makeToonMat(0xe59f3c);
      const honeyLoafMat = LS.makeToonMat(0xc87d32);
      const bakeryWinMat = makeWarmWin(0xffe7ab, 1.25);

      [D.bakeryNorth, D.bakerySouth].forEach((bk, idx) => {
        const bg = new THREE.Group();
        bg.position.set(bk.x, 0, bk.z);
        bg.rotation.y = bk.rotY;

        // Cobblestone café patio pad
        const pad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.07, 5.6), sidewalkMat);
        pad.position.set(0, 0.035, 0.8); pad.receiveShadow = true; bg.add(pad);

        const box = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.15, 3.2), creamStucco);
        box.position.y = 1.58; box.castShadow = true; box.receiveShadow = true; bg.add(box);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.58, 3.4), sandstoneMat);
        plinth.position.y = 0.29; bg.add(plinth);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.35, 4), roofTerraMat);
        roof.position.y = 3.82; roof.rotation.y = Math.PI / 4; roof.castShadow = true; bg.add(roof);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.85, 0.46), sandstoneMat);
        chimney.position.set(1.25, 4.15, -0.5); bg.add(chimney);

        // Striped Ghibli Patisserie Awning
        for (let s = 0; s < 5; s++) {
          const sx = -1.76 + s * 0.88;
          const sm = (s % 2 === 0) ? coralAwnMat : creamAwnMat;
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.14, 1.35), sm);
          strip.position.set(sx, 2.58, 1.98); strip.rotation.x = 0.26; strip.castShadow = true; bg.add(strip);
        }

        // Warm illuminated Pastry Display Window + Golden Croissants & Honey Brioche Loaves!
        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.25, 0.18), darkWoodMat);
        winFrame.position.set(-0.72, 1.48, 1.62); bg.add(winFrame);
        const winGlow = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.04, 0.20), bakeryWinMat);
        winGlow.position.set(-0.72, 1.48, 1.63); bg.add(winGlow);
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.10, 0.42), woodDeckMat);
        shelf.position.set(-0.72, 0.94, 1.76); bg.add(shelf);
        [-1.35, -0.72, -0.10].forEach((px, pi) => {
          const crois = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 6, 10, Math.PI * 1.25), pi === 1 ? honeyLoafMat : pastryGoldMat);
          crois.rotation.x = Math.PI * 0.42;
          crois.position.set(px, 1.04, 1.82); bg.add(crois);
        });
        const bkDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.15, 0.18), darkWoodMat);
        bkDoor.position.set(1.28, 1.12, 1.62); bg.add(bkDoor);

        // Golden 3D Croissant Crest + Bakery Signboard + Flower Box
        const sg = new THREE.Mesh(
          new THREE.BoxGeometry(4.0, 0.68, 0.12),
          makeSign(idx === 0 ? '🥐 SUNRISE BAKERY & CAFE' : '🥐 CORNICHE BAKERY & JUICE', '#fff7eb', '#d97706', '#78350f', 460, 84, 'bold 22px sans-serif')
        );
        sg.position.set(0, 3.12, 1.64); bg.add(sg);
        const crest = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 7, 12, Math.PI * 1.3), pastryGoldMat);
        crest.position.set(0, 3.62, 1.72); crest.rotation.z = -0.32; bg.add(crest);
        const fBox = createPlanter(1.8, 0.48, [0xff7aa2, 0xfbbf24, 0xffffff]);
        fBox.position.set(-0.72, 0.07, 2.02); bg.add(fBox);

        // Cozy Sidewalk Bistro Table & Chairs beside the Bakery
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.06, 10), warmTrim);
        tbl.position.set(2.45, 0.74, 2.15); tbl.castShadow = true; bg.add(tbl);
        const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.72, 7), steelMat);
        tLeg.position.set(2.45, 0.36, 2.15); bg.add(tLeg);

        worldGroup.add(bg);
        addPropShadow(bk.x, 0.04, bk.z, 2.8, 2.2, bk.rotY);
        addObbCol(bk.x, bk.z, bk.rotY, 2.35, 1.75);

        const bkFront = toWorld(bk.x, bk.z, bk.rotY, 0.2, 2.85);
        W.zones.push({
          id: 'home_bakery',
          label: idx === 0
            ? 'Order Warm Croissants & Juice at Sunrise Bakery 🥐🍊'
            : 'Order Honey Pastries & Juice at Corniche Bakery 🥐🍯',
          pos: new THREE.Vector3(bkFront.x, 0, bkFront.z),
          radius: 3.3
        });
      });
    })();

    // -----------------------------------------------------------------------
    // 9. EAST: NANA & GEDO'S COTTAGE, LANDSCAPED LAGOON + PIER, PARK & GAZEBO
    // -----------------------------------------------------------------------
    (function buildEastDistrict() {
      // A. Nana & Gedo's Cottage (`nanaGedoHouse`)
      const ng = D.nanaGedoHouse;
      const g = new THREE.Group();
      g.position.set(ng.x, 0, ng.z);
      g.rotation.y = ng.rotY;

      const cottage = new THREE.Mesh(new THREE.BoxGeometry(12.2, 5.2, 8.6), creamStucco);
      cottage.position.y = 2.6; cottage.castShadow = true; cottage.receiveShadow = true; g.add(cottage);
      const cBase = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.1, 9.0), sandstoneMat);
      cBase.position.y = 0.55; g.add(cBase);
      const cRoof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 3.0, 4), roofTerraMat);
      cRoof.position.y = 6.6; cRoof.rotation.y = Math.PI / 4; cRoof.scale.set(1.06, 1.0, 0.78);
      cRoof.castShadow = true; g.add(cRoof);
      const veranda = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.24, 3.2), woodDeckMat);
      veranda.position.set(0, 0.14, 5.7); veranda.receiveShadow = true; g.add(veranda);
      const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.20, 3.4), darkWoodMat);
      porchRoof.position.set(0, 3.2, 5.7); porchRoof.rotation.x = 0.14; porchRoof.castShadow = true; g.add(porchRoof);

      [-3.8, 3.8].forEach(wx => {
        const dw = createDetailedWin(2.2, 1.65, makeGlassWin(0xffe7b2, 1.15), darkWoodMat, 0x2a9d8f);
        dw.position.set(wx, 2.0, 4.35); g.add(dw);
      });
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.55, 0.22), darkWoodMat);
      door.position.set(0, 1.35, 4.36); g.add(door);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.96, 0.18),
        makeSign("🫖 NANO & GEDO'S COTTAGE 💛", '#fff9ef', '#c66b47', '#4a2b14', 560, 96, 'bold 25px sans-serif')
      );
      sign.position.set(0, 4.4, 4.46); g.add(sign);

      worldGroup.add(g);
      addObbCol(ng.x, ng.z, ng.rotY, 6.4, 4.8);

      const dX = ng.x + Math.sin(ng.rotY) * 6.8;
      const dZ = ng.z + Math.cos(ng.rotY) * 6.8;
      W.zones.push({
        id: 'enter_grandparents',
        label: "Step Inside Nano & Gedo's Cottage 🫖💛",
        pos: new THREE.Vector3(dX, 0, dZ),
        radius: 3.4
      });
      // A2. Gedo Mahmoud & Nana Omaima's own house (`gedoMahmoudHouse`) — a separate
      //     ochre-and-sage Mediterranean villa on the east meadow, linked by `east_mahmoud_lane`.
      const gm = D.gedoMahmoudHouse;
      if (gm) {
        const ochreStucco = LS.makeStylizedPBRMat(0xffffff, { map: LS.createPlasterTexture('#efc88a'), microKind: 'stucco', microRepX: 3, microRepY: 2, roughness: 0.86 });
        const sageMat = LS.makeToonMat(0x5f9c8c);
        const tealDoor = LS.makeToonMat(0x2f7f7a);
        const planterMat = LS.makeToonMat(0xb85c38);
        const leafMat2 = LS.makeToonMat(0x4b9450);
        const gg = new THREE.Group();
        gg.position.set(gm.x, 0, gm.z);
        gg.rotation.y = gm.rotY;
        const add = (geo, mat, x, y, z, rx, ry) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          if (rx) m.rotation.x = rx;
          if (ry) m.rotation.y = ry;
          m.castShadow = true; m.receiveShadow = true;
          gg.add(m);
          return m;
        };
        // Main two-storey body + sandstone plinth + cornice band
        add(new THREE.BoxGeometry(11.0, 7.0, 7.6), ochreStucco, 0, 3.5, 0);
        add(new THREE.BoxGeometry(11.4, 0.9, 8.0), sandstoneMat, 0, 0.45, 0);
        add(new THREE.BoxGeometry(11.5, 0.34, 7.9), sandstoneMat, 0, 3.75, 0);
        // Terracotta hipped roof + chimney
        const roof = add(new THREE.ConeGeometry(8.6, 2.8, 4), roofTerraMat, 0, 8.4, 0, 0, Math.PI / 4);
        roof.scale.set(1.0, 1.0, 0.74);
        add(new THREE.BoxGeometry(0.9, 2.0, 0.9), sandstoneMat, -2.8, 8.6, -0.6);
        // Front arched portico: patio slab, two columns, beam, arch crowns
        add(new THREE.BoxGeometry(9.0, 0.18, 3.4), sandstoneMat, 0, 0.09, 5.5);
        [-3.6, 3.6].forEach(cx => {
          add(new THREE.CylinderGeometry(0.28, 0.32, 3.4, 10), creamStucco, cx, 1.8, 6.9);
          add(new THREE.BoxGeometry(0.8, 0.22, 0.8), sandstoneMat, cx, 3.55, 6.9);
        });
        add(new THREE.BoxGeometry(8.6, 0.34, 0.6), sandstoneMat, 0, 3.7, 6.9);
        add(new THREE.BoxGeometry(8.6, 0.16, 3.2), sandstoneMat, 0, 3.55, 5.3);
        [-1.8, 1.8].forEach(ax => {
          const arch = add(new THREE.TorusGeometry(1.55, 0.14, 6, 14, Math.PI), sandstoneMat, ax, 2.15, 6.92);
          arch.scale.set(1, 0.9, 1);
        });
        // Upper balcony with planter boxes
        add(new THREE.BoxGeometry(8.2, 0.18, 1.5), sandstoneMat, 0, 3.95, 4.55);
        add(new THREE.BoxGeometry(8.2, 0.12, 0.1), sageMat, 0, 4.7, 5.3);
        [-3.8, -1.3, 1.3, 3.8].forEach(px => add(new THREE.BoxGeometry(0.1, 0.8, 0.1), sageMat, px, 4.35, 5.3));
        [-2.6, 0, 2.6].forEach(px => {
          add(new THREE.BoxGeometry(1.3, 0.38, 0.4), planterMat, px, 4.2, 5.15);
          add(new THREE.SphereGeometry(0.46, 8, 6), leafMat2, px, 4.65, 5.15);
        });
        // Windows (downstairs + upstairs) and teal front door
        [-3.6, 3.6].forEach(wx => {
          const dw = createDetailedWin(1.9, 1.6, makeGlassWin(0xffe2a8, 1.2), darkWoodMat, 0x3b8e86);
          dw.position.set(wx, 1.9, 3.82); gg.add(dw);
        });
        [-3.4, 0, 3.4].forEach(wx => {
          const dw = createDetailedWin(1.7, 1.7, makeGlassWin(0xffe2a8, 1.2), darkWoodMat, 0x3b8e86);
          dw.position.set(wx, 5.4, 3.82); gg.add(dw);
        });
        add(new THREE.BoxGeometry(1.8, 2.7, 0.22), tealDoor, 0, 1.55, 3.84);
        add(new THREE.SphereGeometry(0.1, 6, 5), LS.makeToonMat(0xf4c542), 0.55, 1.5, 3.98);
        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(6.6, 0.9, 0.16),
          makeSign("🏡 GEDO MAHMOUD & NANA OMAIMA 🌿", '#fff6e0', '#b7791f', '#4a2b14', 600, 96, 'bold 21px sans-serif')
        );
        sign.position.set(0, 4.0, 7.12); gg.add(sign);
        // Front garden: potted lemon trees, olive pots and a bench on the cobble patio
        [-5.6, 5.6].forEach(px => {
          const pt = createPotted(0xb85c38, 0x6b8f3a, 0xffd23d);
          pt.position.set(px, 0, 6.6); gg.add(pt);
        });
        const bn = createBench();
        bn.position.set(-2.4, 0.1, 5.6); bn.rotation.y = 0; gg.add(bn);
        [-6.4, 6.4].forEach((px, i) => {
          const hedge = add(new THREE.SphereGeometry(1.0, 8, 6), leafMat2, px, 0.7, 2.2 + i * 1.4);
          hedge.scale.set(1.0, 0.75, 1.4);
        });
        worldGroup.add(gg);
        addObbCol(gm.x, gm.z, gm.rotY, 5.6, 3.9);

        const mdX = gm.x + Math.sin(gm.rotY) * 8.3;
        const mdZ = gm.z + Math.cos(gm.rotY) * 8.3;
        W.zones.push({
          id: 'enter_gedo_mahmoud',
          label: "Step Inside Gedo Mahmoud & Nana Omaima's House 🏡💛",
          pos: new THREE.Vector3(mdX, 0, mdZ),
          radius: 3.4
        });
      }

      // B. Landscaped Lagoon, Fishing Pier & Shoreline (Phase 2 · Area 1: fishing + polish)
      const lg = D.lagoonPond;
      const pr = D.lagoonPier;
      const lagShape = new THREE.Shape();
      lagShape.moveTo(-11.5, 0);
      lagShape.bezierCurveTo(-12.5, 7.8, -3.5, 10.2, 2.2, 9.6);
      lagShape.bezierCurveTo(10.8, 8.8, 12.6, 2.8, 11.0, -3.5);
      lagShape.bezierCurveTo(9.2, -9.2, -0.5, -10.0, -6.2, -7.8);
      lagShape.bezierCurveTo(-10.5, -6.0, -10.8, -3.0, -11.5, 0);
      // World-space outline of the water (shape +Y maps to world -Z after rotateX(-PI/2))
      const lagPts = lagShape.getPoints(48).map(p => ({ x: lg.x + p.x, z: lg.z - p.y }));
      const inLagoon = (x, z) => {
        let inside = false;
        for (let i = 0, j = lagPts.length - 1; i < lagPts.length; j = i++) {
          const a = lagPts[i], b = lagPts[j];
          if (((a.z > z) !== (b.z > z)) && (x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x)) inside = !inside;
        }
        return inside;
      };
      const pierLocal = (x, z) => {
        const c = Math.cos(pr.rotY), s = Math.sin(pr.rotY);
        const dx = x - pr.x, dz = z - pr.z;
        return { lx: dx * c - dz * s, lz: dx * s + dz * c };
      };
      const pierW = (lx, lz) => toWorld(pr.x, pr.z, pr.rotY, lx, lz);
      const nearPier = (x, z, padX, loZ, hiZ) => {
        const q = pierLocal(x, z);
        return Math.abs(q.lx) < padX && q.lz > loZ && q.lz < hiZ;
      };
      let lagSeed = 11;
      const lrnd = () => { lagSeed = (lagSeed * 16807) % 2147483647; return (lagSeed - 1) / 2147483646; };

      // Moored rowboat position (west of the pier) — keep plants & ducks away from it
      const boatW = pierW(-3.7, 2.6);
      const foamRingSpots = []; // [x, z, rx, rz, rotY] -> 1 InstancedMesh draw call!

      // Build concentric 5-ring Lagoon mesh so vUv.x interpolates smoothly from 0.0 at rocky shore -> 0.50 in deep center!
      const contourPts = lagShape.getPoints(56);
      if (contourPts.length > 2 && contourPts[0].distanceTo(contourPts[contourPts.length - 1]) < 0.01) {
        contourPts.pop();
      }
      const cLen = contourPts.length;
      const ringRadii = [0.0, 0.28, 0.56, 0.82, 1.0];
      const ringShoreU = [0.50, 0.46, 0.34, 0.13, 0.0];
      const lPos = [], lNorm = [], lUv = [], lIdx = [];
      for (let ri = 0; ri < ringRadii.length; ri++) {
        const rr = ringRadii[ri];
        const uVal = ringShoreU[ri];
        for (let ci = 0; ci < cLen; ci++) {
          const cp = contourPts[ci];
          // Shape +Y maps to world -Z (matches rotateX(-PI/2))
          const wx = cp.x * rr;
          const wz = -cp.y * rr;
          lPos.push(wx, 0, wz);
          lNorm.push(0, 1, 0);
          lUv.push(uVal, ci / cLen);
        }
      }
      for (let ri = 0; ri < ringRadii.length - 1; ri++) {
        const r0 = ri * cLen;
        const r1 = (ri + 1) * cLen;
        for (let ci = 0; ci < cLen; ci++) {
          const cn = (ci + 1) % cLen;
          const a = r0 + ci, b = r0 + cn, c = r1 + ci, d = r1 + cn;
          lIdx.push(a, c, b, b, c, d);
        }
      }
      const lagGeo = new THREE.BufferGeometry();
      lagGeo.setAttribute('position', new THREE.Float32BufferAttribute(lPos, 3));
      lagGeo.setAttribute('normal', new THREE.Float32BufferAttribute(lNorm, 3));
      lagGeo.setAttribute('uv', new THREE.Float32BufferAttribute(lUv, 2));
      lagGeo.setIndex(lIdx);

      // Shallow aqua-sand outer basin + deep turquoise inner basin beneath translucent Ghibli water
      const wTheme = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.water) || {};
      const shallowBasin = new THREE.Mesh(lagGeo, LS.makeToonMat(wTheme.sandyBasin || 0x8ecfc8));
      shallowBasin.position.set(lg.x, 0.044, lg.z);
      worldGroup.add(shallowBasin);
      const depthGeo = lagGeo.clone();
      depthGeo.scale(0.74, 1, 0.74);
      const lagDepth = new THREE.Mesh(depthGeo, LS.makeToonMat(wTheme.deepTurquoise || 0x0f6a88));
      lagDepth.position.set(lg.x, 0.050, lg.z);
      worldGroup.add(lagDepth);
      const lagWater = new THREE.Mesh(lagGeo, LS.makeWaterMat(0.93));
      lagWater.position.set(lg.x, 0.062, lg.z);
      lagWater.receiveShadow = true;
      worldGroup.add(lagWater);

      // Shoreline outward normals (for rocks + reeds)
      const shore = lagPts.map((p, i) => {
        const a = lagPts[(i + lagPts.length - 1) % lagPts.length], b = lagPts[(i + 1) % lagPts.length];
        let nx = b.z - a.z, nz = -(b.x - a.x);
        const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
        if (nx * (p.x - lg.x) + nz * (p.z - lg.z) < 0) { nx = -nx; nz = -nz; }
        return { x: p.x, z: p.z, nx, nz };
      });

      const dummy = new THREE.Object3D();
      // Stone rim of rounded boulders (1 InstancedMesh + grounded contact shadows + water-edge foam rings!)
      (function buildRockRim() {
        const spots = shore.filter((s, i) => i % 3 === 0 && !nearPier(s.x, s.z, 2.6, -3.5, 9.5));
        const rim = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.42, 0), LS.makeToonMat(0xffffff), spots.length);
        const tint = [0x6b7772, 0x827b6f, 0x596661, 0x766e61];
        spots.forEach((s, i) => {
          const off = 0.08 + lrnd() * 0.48;
          const rx = s.x + s.nx * off;
          const rz = s.z + s.nz * off;
          const sx = 0.75 + lrnd() * 0.95;
          const sz = 0.75 + lrnd() * 0.95;
          dummy.position.set(rx, 0.11 + lrnd() * 0.06, rz);
          dummy.rotation.set(lrnd() * 3, lrnd() * 6, lrnd() * 3);
          dummy.scale.set(sx, 0.52 + lrnd() * 0.44, sz);
          dummy.updateMatrix();
          rim.setMatrixAt(i, dummy.matrix);
          rim.setColorAt(i, new THREE.Color(tint[i % tint.length]));
          addPropShadow(rx + s.nx * 0.14, 0.036, rz + s.nz * 0.14, sx * 1.15, sz * 1.15, 0);
          if (i % 2 === 0) {
            foamRingSpots.push([s.x - s.nx * 0.22, s.z - s.nz * 0.22, sx * 1.35, sz * 1.35, lrnd() * 3.14]);
          }
        });
        rim.instanceMatrix.needsUpdate = true;
        if (rim.instanceColor) rim.instanceColor.needsUpdate = true;
        rim.castShadow = true; rim.receiveShadow = true;
        worldGroup.add(rim);
      })();

      // Cattail reeds in soft clumps (stems + brown heads: 2 InstancedMeshes)
      (function buildReeds() {
        const stems = [], heads = [];
        shore.forEach((s, i) => {
          if (i % 7 !== 2) return;
          if (nearPier(s.x, s.z, 3.4, -3.5, 9.5)) return;
          const n = 4 + Math.floor(lrnd() * 3);
          for (let k = 0; k < n; k++) {
            const off = 0.35 + lrnd() * 0.8;
            const sc = 0.75 + lrnd() * 0.65;
            stems.push({ x: s.x + s.nx * off + (lrnd() - 0.5) * 0.7, z: s.z + s.nz * off + (lrnd() - 0.5) * 0.7, sc, tx: (lrnd() - 0.5) * 0.28, tz: (lrnd() - 0.5) * 0.28, head: lrnd() < 0.55 });
          }
        });
        const sGeo = new THREE.CylinderGeometry(0.016, 0.03, 1.5, 5); sGeo.translate(0, 0.75, 0);
        const hGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 6); hGeo.translate(0, 0.14, 0);
        const sIM = new THREE.InstancedMesh(sGeo, LS.makeToonMat(0xffffff), stems.length);
        const headList = stems.filter(s => s.head);
        const hIM = new THREE.InstancedMesh(hGeo, LS.makeToonMat(0x7a4a2b), headList.length);
        stems.forEach((s, i) => {
          dummy.position.set(s.x, 0.05, s.z); dummy.rotation.set(s.tx, 0, s.tz); dummy.scale.set(1, s.sc, 1);
          dummy.updateMatrix(); sIM.setMatrixAt(i, dummy.matrix);
          sIM.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0x6fa24a : (i % 3 === 1 ? 0x5b9440 : 0x80b055)));
        });
        headList.forEach((s, i) => {
          dummy.position.set(s.x + s.tz * -1.45 * s.sc, 0.05 + 1.46 * s.sc, s.z + s.tx * 1.45 * s.sc);
          dummy.rotation.set(s.tx, 0, s.tz); dummy.scale.set(1, 1, 1);
          dummy.updateMatrix(); hIM.setMatrixAt(i, dummy.matrix);
        });
        sIM.instanceMatrix.needsUpdate = true; hIM.instanceMatrix.needsUpdate = true;
        if (sIM.instanceColor) sIM.instanceColor.needsUpdate = true;
        worldGroup.add(sIM); worldGroup.add(hIM);
      })();

      // Lily pads + pink lotus blossoms + soft meniscus water foam rings (2 InstancedMeshes + shared foamRingSpots)
      (function buildLilyPads() {
        const padGeo = new THREE.CircleGeometry(0.6, 12, 0.35, Math.PI * 2 - 0.7);
        padGeo.rotateX(-Math.PI / 2);
        const spots = [];
        let guard = 0;
        while (spots.length < 20 && guard++ < 400) {
          const x = lg.x + (lrnd() - 0.5) * 20, z = lg.z + (lrnd() - 0.5) * 18;
          if (!inLagoon(x, z)) continue;
          if (Math.hypot(x - lg.x, z - lg.z) > 8.6) continue;
          if (nearPier(x, z, 2.7, -3.0, 10.5)) continue;
          if (Math.hypot(x - boatW.x, z - boatW.z) < 2.6) continue;
          if (spots.some(p => Math.hypot(p.x - x, p.z - z) < 1.5)) continue;
          spots.push({ x, z, s: 0.65 + lrnd() * 0.7, r: lrnd() * 6.28, flower: spots.length % 3 === 0 });
        }
        const pads = new THREE.InstancedMesh(padGeo, LS.makeToonMat(0xffffff), spots.length);
        const flowers = spots.filter(p => p.flower);
        const fl = new THREE.InstancedMesh(new THREE.ConeGeometry(0.17, 0.3, 7), LS.makeToonMat(0xffffff), flowers.length);
        const greens = [0x3f8f47, 0x4da356, 0x35803f];
        const pinks = [0xff9ec4, 0xffc4dd, 0xfff1f6];
        spots.forEach((p, i) => {
          dummy.position.set(p.x, 0.082, p.z); dummy.rotation.set(0, p.r, 0); dummy.scale.set(p.s, 1, p.s);
          dummy.updateMatrix(); pads.setMatrixAt(i, dummy.matrix);
          pads.setColorAt(i, new THREE.Color(greens[i % 3]));
          foamRingSpots.push([p.x, p.z, p.s * 1.48, p.s * 1.48, p.r]);
        });
        flowers.forEach((p, i) => {
          dummy.position.set(p.x, 0.22, p.z); dummy.rotation.set(0, p.r, 0); dummy.scale.set(1, 1, 1);
          dummy.updateMatrix(); fl.setMatrixAt(i, dummy.matrix);
          fl.setColorAt(i, new THREE.Color(pinks[i % 3]));
        });
        pads.instanceMatrix.needsUpdate = true; fl.instanceMatrix.needsUpdate = true;
        if (pads.instanceColor) pads.instanceColor.needsUpdate = true;
        if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
        worldGroup.add(pads); worldGroup.add(fl);
      })();

      // Weeping willow on the south-east bank — multi-lobe 3-tone faceted Ghibli canopy + swaying vine curtains
      (function buildWillow() {
        let wx = lg.x + 9.6, wz = lg.z + 7.6;
        for (let k = 0; k < 6 && inLagoon(wx, wz); k++) { wx += 0.8; wz += 0.6; }
        const wg = new THREE.Group();
        wg.position.set(wx, 0, wz);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 3.2, 8), pierRailMat);
        trunk.position.y = 1.6; trunk.rotation.z = 0.08; trunk.castShadow = true; wg.add(trunk);
        const wAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.foliageAmp) || 0.10;
        if (LS.ghibli && LS.ghibli.createMultiLobeCanopyGeo) {
          const wCanopy = new THREE.Mesh(
            LS.ghibli.createMultiLobeCanopyGeo(),
            LS.ghibli.createGhibliMat(0xf4ffe8, { vertexColors: true, windSway: wAmp })
          );
          wCanopy.scale.set(1.12, 0.95, 1.12);
          wCanopy.castShadow = true; wCanopy.receiveShadow = true;
          wg.add(wCanopy);
        }
        // Slender weeping willow vine curtains swaying gently in the breeze
        const drapeGeo = new THREE.CylinderGeometry(0.055, 0.015, 2.35, 5);
        drapeGeo.translate(0, -1.18, 0);
        const drapes = new THREE.InstancedMesh(drapeGeo, LS.makeToonMat(0xffffff, { windSway: wAmp * 1.1 }), 54);
        for (let i = 0; i < 54; i++) {
          const a = (i / 54) * Math.PI * 2 + (lrnd() - 0.5) * 0.2;
          const r = 1.05 + lrnd() * 1.15;
          dummy.position.set(Math.cos(a) * r, 3.65 - lrnd() * 0.25, Math.sin(a) * r);
          dummy.rotation.set((lrnd() - 0.5) * 0.14, lrnd() * 3.1, (lrnd() - 0.5) * 0.14);
          dummy.scale.set(0.8 + lrnd() * 0.5, 0.65 + lrnd() * 0.45, 0.8 + lrnd() * 0.5);
          dummy.updateMatrix(); drapes.setMatrixAt(i, dummy.matrix);
          drapes.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0x9ad46e : (i % 3 === 1 ? 0x5aa854 : 0xb8e67a)));
        }
        drapes.instanceMatrix.needsUpdate = true;
        if (drapes.instanceColor) drapes.instanceColor.needsUpdate = true;
        wg.add(drapes);
        worldGroup.add(wg);
        addPropShadow(wx, 0.036, wz, 2.6, 2.6, 0);
        addCircleCol(wx, wz, 0.58);
      })();

      // Lagoon water collision: a grid of small discs filling the basin, with a clear corridor for the pier
      (function buildWaterColliders() {
        const step = 1.8, rad = 1.2;
        for (let x = lg.x - 12.6; x <= lg.x + 13.2; x += step) {
          for (let z = lg.z - 10.4; z <= lg.z + 10.6; z += step) {
            if (!inLagoon(x, z)) continue;
            if (nearPier(x, z, 2.9, -4.5, 8.7)) continue;
            addCircleCol(x, z, rad);
          }
        }
      })();

      // Weathered Timber Fishing Pier — rich plank-grain deck, dark timber beams/rails & grounded shadows!
      const PIER_HALF_W = 1.75, PIER_Z0 = -2.2, PIER_Z1 = 7.4, PIER_TOP = 0.18;
      W.pierHeightAt = function (x, z) {
        const q = pierLocal(x, z);
        if (Math.abs(q.lx) < PIER_HALF_W + 0.15 && q.lz >= PIER_Z0 - 0.4 && q.lz <= PIER_Z0) {
          const t = (q.lz - (PIER_Z0 - 0.4)) / 0.4;
          return Math.max(0, Math.min(PIER_TOP, t * PIER_TOP));
        }
        return (Math.abs(q.lx) < PIER_HALF_W && q.lz > PIER_Z0 && q.lz < PIER_Z1) ? PIER_TOP : 0;
      };
      const pierG = new THREE.Group();
      pierG.position.set(pr.x, 0, pr.z);
      pierG.rotation.y = pr.rotY;
      // Stone threshold pad connecting east_garden_road sidewalk smoothly to the weathered wood planks
      const apron = new THREE.Mesh(new THREE.BoxGeometry(2 * PIER_HALF_W + 0.8, 0.09, 2.2), sandstoneMat);
      apron.position.set(0, 0.045, PIER_Z0 - 0.35); apron.receiveShadow = true; pierG.add(apron);
      const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(2 * PIER_HALF_W, 0.16, PIER_Z1 - PIER_Z0), pierPlankMat);
      pierDeck.position.set(0, 0.10, (PIER_Z0 + PIER_Z1) / 2); pierDeck.castShadow = true; pierDeck.receiveShadow = true; pierG.add(pierDeck);
      [-1, 1].forEach(sd => {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, PIER_Z1 - PIER_Z0 + 0.1), pierRailMat);
        beam.position.set(sd * PIER_HALF_W, 0.1, (PIER_Z0 + PIER_Z1) / 2); beam.castShadow = true; pierG.add(beam);
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.095, PIER_Z1 - 0.1), pierRailMat);
        topRail.position.set(sd * (PIER_HALF_W - 0.02), 1.04, (0.1 + PIER_Z1) / 2); topRail.castShadow = true; pierG.add(topRail);
        const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, PIER_Z1 - 0.1), pierRailMat);
        midRail.position.set(sd * (PIER_HALF_W - 0.02), 0.62, (0.1 + PIER_Z1) / 2); midRail.castShadow = true; pierG.add(midRail);
      });
      const endBeam = new THREE.Mesh(new THREE.BoxGeometry(2 * PIER_HALF_W + 0.1, 0.17, 0.17), pierRailMat);
      endBeam.position.set(0, 0.22, PIER_Z1 - 0.08); pierG.add(endBeam);
      worldGroup.add(pierG);

      // Pilings + railing posts + lantern globes + water foam rings hugging every submerged pier post!
      (function buildPierPosts() {
        const pil = [], post = [], lant = [];
        [-1, 1].forEach(sd => {
          [-1.5, 1.5, 4.5, 7.1].forEach(lz => pil.push([sd * 1.54, lz]));
          [-0.1, 1.85, 3.8, 5.7, 7.2].forEach((lz, i) => {
            post.push([sd * (PIER_HALF_W - 0.02), lz]);
            if (i === 1 || i === 3) lant.push([sd * (PIER_HALF_W - 0.02), lz]);
          });
        });
        const pilIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.17, 1.35, 8), pierRailMat, pil.length);
        pil.forEach((p, i) => {
          const w = pierW(p[0], p[1]);
          dummy.position.set(w.x, -0.15, w.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          pilIM.setMatrixAt(i, dummy.matrix);
          if (inLagoon(w.x, w.z)) foamRingSpots.push([w.x, w.z, 0.78, 0.78, i * 0.7]);
        });
        const postIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.08, 1.1, 6), pierRailMat, post.length);
        post.forEach((p, i) => { const w = pierW(p[0], p[1]); dummy.position.set(w.x, 0.62, w.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); postIM.setMatrixAt(i, dummy.matrix); });
        postIM.castShadow = true;
        const glowIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), LS.makeEmissiveMat(0xfff3cf, 0xffd27a, 0.75), lant.length);
        lant.forEach((p, i) => { const w = pierW(p[0], p[1]); dummy.position.set(w.x, 1.26, w.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1.15, 1); dummy.updateMatrix(); glowIM.setMatrixAt(i, dummy.matrix); });
        [pilIM, postIM, glowIM].forEach(m => { m.instanceMatrix.needsUpdate = true; worldGroup.add(m); });
      })();

      // Render all Lagoon animated meniscus foam rings (rocks + pier pilings + lily pads) in 1 single InstancedMesh draw call!
      if (foamRingSpots.length && LS.ghibli && LS.ghibli.createFoamRingMaterial) {
        const fPlane = new THREE.PlaneGeometry(1, 1);
        fPlane.rotateX(-Math.PI / 2);
        const foamIM = new THREE.InstancedMesh(fPlane, LS.ghibli.createFoamRingMaterial(), foamRingSpots.length);
        foamIM.renderOrder = 2;
        foamRingSpots.forEach((fs, idx) => {
          dummy.position.set(fs[0], 0.072, fs[1]);
          dummy.rotation.set(0, fs[4] || 0, 0);
          dummy.scale.set(fs[2], 1, fs[3]);
          dummy.updateMatrix();
          foamIM.setMatrixAt(idx, dummy.matrix);
        });
        foamIM.instanceMatrix.needsUpdate = true;
        worldGroup.add(foamIM);
      }

      // Pier props: bench (+ grounded contact shadow!), bait bucket, rod rack, rope + compact carved welcome signpost beside pier entrance
      const pierProps = new THREE.Group();
      pierProps.position.set(pr.x, 0, pr.z);
      pierProps.rotation.y = pr.rotY;
      const pierBench = createBench();
      pierBench.scale.set(0.76, 0.76, 0.76);
      pierBench.position.set(-1.12, PIER_TOP, 2.7);
      pierBench.rotation.y = Math.PI / 2;
      pierProps.add(pierBench);
      const bw = pierW(-1.12, 2.7);
      addPropShadow(bw.x, PIER_TOP + 0.008, bw.z, 0.95, 1.95, pr.rotY);

      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.34, 10), LS.makeToonMat(0xe76f51));
      bucket.position.set(1.2, PIER_TOP + 0.17, 1.1); bucket.castShadow = true; pierProps.add(bucket);
      const bucketRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 5, 12), LS.makeToonMat(0xf2cc8f));
      bucketRim.rotation.x = Math.PI / 2; bucketRim.position.set(1.2, PIER_TOP + 0.34, 1.1); pierProps.add(bucketRim);
      const bucketW = pierW(1.2, 1.1);
      addPropShadow(bucketW.x, PIER_TOP + 0.008, bucketW.z, 0.62, 0.62, 0);

      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 6, 14), LS.makeToonMat(0xd9b878));
      rope.rotation.x = Math.PI / 2; rope.position.set(1.05, PIER_TOP + 0.055, 6.45); pierProps.add(rope);
      [0.92, 1.44].forEach((rx, i) => {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.028, 1.85, 5), pierRailMat);
        rod.position.set(rx, PIER_TOP + 0.92, 4.7 - i * 0.25); rod.rotation.set(0, 0, i ? -0.18 : 0.12); pierProps.add(rod);
      });

      // Natural Ghibli Twin-Post Timber Signpost tucked neatly beside the stone pier entrance (never clips behind bottom-right HUD!)
      const welcome = new THREE.Group();
      welcome.position.set(-1.72, 0, -1.15);
      welcome.rotation.y = Math.PI * 0.96;
      welcome.scale.set(0.88, 0.88, 0.88);
      [-0.68, 0.68].forEach(px => {
        const wPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, 1.32, 6), pierRailMat);
        wPole.position.set(px, 0.66, 0); wPole.castShadow = true; welcome.add(wPole);
      });
      const signCap = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 0.22), pierRailMat);
      signCap.position.set(0, 1.38, 0); signCap.castShadow = true; welcome.add(signCap);
      const wBoard = new THREE.Mesh(
        new THREE.BoxGeometry(1.62, 0.44, 0.09),
        makeSign('🎣 Lagoon & Pier', '#fff9ed', '#2a9d8f', '#1b4332', 384, 104, 'bold 28px sans-serif')
      );
      wBoard.position.set(0, 1.12, 0); wBoard.castShadow = true; welcome.add(wBoard);
      pierProps.add(welcome);
      const signW = pierW(-1.72, -1.15);
      addPropShadow(signW.x, 0.072, signW.z, 1.25, 0.60, pr.rotY);

      worldGroup.add(pierProps);
      addObbCol(bw.x, bw.z, pr.rotY + Math.PI / 2, 0.30, 0.85);
      const tipW = pierW(0, PIER_Z1 + 0.3);
      addObbCol(tipW.x, tipW.z, pr.rotY, PIER_HALF_W, 0.3);

      // Fishing spot near the end of the pier (facing straight out into open water)
      const fishSpot = pierW(0.2, 6.1);
      W.fishingSpot = { x: fishSpot.x, z: fishSpot.z, y: PIER_TOP, facing: pr.rotY, prX: pr.x, prZ: pr.z };
      W.zones.push({
        id: 'lagoon_fishing',
        label: 'Cast a Line from the Pier 🎣✨',
        pos: new THREE.Vector3(fishSpot.x, 0, fishSpot.z),
        radius: 3.0
      });

      // ---- Living lagoon: weathered wooden rowboat (+ water shadow & foam ring!), ducks, ripples, leaping fish + fishing rig ----
      const lagoonDyn = new THREE.Group();
      lagoonDyn.userData.dynamic = true; lagoonDyn.userData.noBatch = true;
      worldGroup.add(lagoonDyn);

      const boat = new THREE.Group();
      boat.position.set(boatW.x, 0.02, boatW.z);
      boat.rotation.y = pr.rotY + 0.12;
      (function buildBoat() {
        const outline = new THREE.Shape();
        outline.moveTo(0, 1.7);
        outline.bezierCurveTo(0.72, 0.9, 0.64, -0.9, 0.4, -1.5);
        outline.lineTo(-0.4, -1.5);
        outline.bezierCurveTo(-0.64, -0.9, -0.72, 0.9, 0, 1.7);
        const hullGeo = new THREE.ExtrudeGeometry(outline, { depth: 0.38, bevelEnabled: false, curveSegments: 12 });
        hullGeo.rotateX(-Math.PI / 2);
        const hull = new THREE.Mesh(hullGeo, boatPlankMat);
        hull.castShadow = true; hull.receiveShadow = true; boat.add(hull);
        const inner = new THREE.Mesh(new THREE.ShapeGeometry(outline, 12), pierPlankMat);
        inner.geometry.rotateX(-Math.PI / 2);
        inner.scale.set(0.80, 1, 0.86); inner.position.y = 0.39; boat.add(inner);
        [-0.36, 0.32].forEach(sz => {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.065, 0.24), pierPlankMat);
          seat.position.set(0, 0.43, sz); seat.castShadow = true; boat.add(seat);
        });
        const oar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.15, 6), pierRailMat);
        oar.rotation.z = Math.PI / 2; oar.rotation.y = 0.25; oar.position.set(0, 0.50, -0.55); boat.add(oar);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.03, 5, 18, Math.PI), LS.makeToonMat(0xfff4dc));
        band.rotation.x = -Math.PI / 2; band.rotation.z = Math.PI; band.scale.set(1, 1.25, 1); band.position.set(0, 0.36, 0.2); boat.add(band);
        // Grounded water contact shadow + animated white foam meniscus hugging the rowboat hull!
        if (LS.createContactShadowTexture) {
          const bShad = new THREE.Mesh(
            new THREE.PlaneGeometry(1.75, 3.65),
            new THREE.MeshBasicMaterial({ map: LS.createContactShadowTexture(), transparent: true, opacity: 0.65, depthWrite: false })
          );
          bShad.rotation.x = -Math.PI / 2;
          bShad.position.y = 0.038;
          boat.add(bShad);
        }
        if (LS.ghibli && LS.ghibli.createFoamRingMaterial) {
          const bFoam = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 3.85), LS.ghibli.createFoamRingMaterial());
          bFoam.rotation.x = -Math.PI / 2;
          bFoam.position.y = 0.052;
          bFoam.renderOrder = 2;
          boat.add(bFoam);
        }
      })();
      lagoonDyn.add(boat);

      const mkDuck = (hex) => {
        const d = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), LS.makeToonMat(hex));
        body.scale.set(1.0, 0.72, 1.45); body.position.y = 0.16; d.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 7), LS.makeToonMat(0x2f7d4f));
        head.position.set(0, 0.42, 0.3); d.add(head);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 6), LS.makeToonMat(0xf4a300));
        beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.4, 0.46); d.add(beak);
        d.userData.head = head;
        return d;
      };
      const ducks = [
        { g: mkDuck(0xfdf7e8), r: 5.6, a0: 2.4, amp: 0.8, sp: 0.21, ph: 0.0 },
        { g: mkDuck(0xe8d9bd), r: 7.1, a0: 2.1, amp: 0.7, sp: 0.17, ph: 2.2 }
      ];
      ducks.forEach(d => lagoonDyn.add(d.g));

      const ringGeo = new THREE.RingGeometry(0.18, 0.25, 28); ringGeo.rotateX(-Math.PI / 2);
      const ripples = [];
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        m.position.y = 0.09; m.visible = false; m.userData.age = 9; m.userData.life = 2.2;
        lagoonDyn.add(m); ripples.push(m);
      }
      let rippleIdx = 0;
      const spawnRipple = (x, z, life) => {
        const m = ripples[rippleIdx++ % ripples.length];
        m.position.set(x, 0.09, z); m.userData.age = 0; m.userData.life = life || 2.2; m.visible = true;
      };
      const randWaterPoint = (maxR) => {
        for (let k = 0; k < 20; k++) {
          const x = lg.x + (lrnd() - 0.5) * 2 * maxR, z = lg.z + (lrnd() - 0.5) * 2 * maxR;
          if (inLagoon(x, z) && !nearPier(x, z, 2.8, -3, 9.5) && Math.hypot(x - boatW.x, z - boatW.z) > 2.4) return { x, z };
        }
        return { x: lg.x - 3, z: lg.z + 3 };
      };

      const mkFish = (hex) => {
        const f = new THREE.Group();
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), LS.makeToonMat(hex));
        body.scale.set(0.7, 0.8, 2.1); f.add(body);
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), LS.makeToonMat(hex));
        tail.rotation.x = -Math.PI / 2; tail.position.z = -0.3; tail.scale.set(0.45, 1, 1.4); f.add(tail);
        f.visible = false; f.userData.body = body; f.userData.tail = tail;
        return f;
      };
      const jumpers = [
        { f: mkFish(0xff8c42), t: 1.5, next: 4.0, dur: 0.85, a: null, b: null },
        { f: mkFish(0xcdd7dc), t: 7.0, next: 9.5, dur: 0.75, a: null, b: null }
      ];
      jumpers.forEach(j => lagoonDyn.add(j.f));

      // Hand-held 3D fishing rig (rod + line + crisp cork bobber + caught fish)
      const rig = new THREE.Group();
      rig.visible = false;
      const rodGeo = new THREE.CylinderGeometry(0.013, 0.028, 2.0, 6); rodGeo.translate(0, 1.0, 0);
      const rodMesh = new THREE.Mesh(rodGeo, LS.makeToonMat(0x6b4a2b));
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.34, 7), LS.makeToonMat(0xc49563));
      grip.position.y = 0.06; rodMesh.add(grip);
      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 8), LS.makeToonMat(0xd9d9d9));
      reel.rotation.z = Math.PI / 2; reel.position.set(0, 0.28, 0.05); rodMesh.add(reel);
      const lineGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 1, 4); lineGeo.translate(0, 0.5, 0);
      const lineMesh = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: 0xf4fbff }));
      const bobber = new THREE.Group();
      const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), LS.makeToonMat(0xef4444));
      bobber.add(bTop);
      const bBot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52), LS.makeToonMat(0xffffff));
      bobber.add(bBot);
      const bPin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 5), LS.makeToonMat(0xffd166));
      bPin.position.y = 0.065; bobber.add(bPin);
      const catchFish = mkFish(0xff8c42);
      rig.add(rodMesh); rig.add(lineMesh); rig.add(bobber); rig.add(catchFish);
      lagoonDyn.add(rig);
      lagoonDyn.traverse(o => { o.userData.dynamic = true; o.userData.noBatch = true; });
      W.lagoonDynGroup = lagoonDyn;

      const UP = new THREE.Vector3(0, 1, 0);
      const _handPos = new THREE.Vector3(), _rodDir = new THREE.Vector3();
      const FX = {
        mode: 'off', startedAt: 0, base: new THREE.Vector3(), tip: new THREE.Vector3(), target: new THREE.Vector3(),
        head: new THREE.Vector3(), bob: new THREE.Vector3(), leaderObj: null, ringT: 0, catchHex: 0xff8c42, catchScale: 1
      };
      const placeBetween = (mesh, a, b) => {
        _rodDir.subVectors(b, a);
        const len = _rodDir.length() || 0.001;
        mesh.position.copy(a);
        mesh.quaternion.setFromUnitVectors(UP, _rodDir.multiplyScalar(1 / len));
        mesh.scale.set(1, len, 1);
      };
      const updateRodGrip = (elapsed) => {
        const s = W.fishingSpot;
        const f = { x: Math.sin(s.facing), z: Math.cos(s.facing) };
        const rgt = { x: -f.z, z: f.x };
        if (FX.leaderObj && FX.leaderObj.glbRig && FX.leaderObj.glbRig.bones && FX.leaderObj.glbRig.bones.rHand) {
          FX.leaderObj.root.updateMatrixWorld(true);
          FX.leaderObj.glbRig.bones.rHand.getWorldPosition(_handPos);
          FX.base.set(_handPos.x + f.x * 0.04, _handPos.y - 0.03, _handPos.z + f.z * 0.04);
        } else {
          FX.base.set(s.x + f.x * 0.34 + rgt.x * 0.18, s.y + 0.94, s.z + f.z * 0.34 + rgt.z * 0.18);
        }
        const wt = (performance.now() - FX.startedAt) * 0.001;
        let fReach = 1.55, upReach = 1.18, swayX = 0;
        if (FX.mode === 'cast') {
          const swing = Math.sin(Math.min(1, wt / 0.45) * Math.PI);
          fReach = 1.35 + swing * 0.55; upReach = 1.5 - swing * 0.45;
        } else if (FX.mode === 'bite') {
          upReach = 1.04 - Math.abs(Math.sin(elapsed * 18)) * 0.14;
          swayX = Math.sin(elapsed * 22) * 0.05;
        } else if (FX.mode === 'fight') {
          upReach = 0.85 + Math.sin(elapsed * 8) * 0.14;
          fReach = 1.65;
          swayX = Math.cos(elapsed * 3.1) * 0.25;
        } else {
          upReach = 1.18 + Math.sin(elapsed * 2.0) * 0.03;
        }
        FX.tip.set(FX.base.x + f.x * fReach + rgt.x * swayX, FX.base.y + upReach, FX.base.z + f.z * fReach + rgt.z * swayX);
        _rodDir.subVectors(FX.tip, FX.base);
        const rLen = _rodDir.length() || 2.0;
        rodMesh.position.copy(FX.base);
        rodMesh.quaternion.setFromUnitVectors(UP, _rodDir.multiplyScalar(1 / rLen));
        rodMesh.scale.set(1, rLen / 2.0, 1);
      };

      W.fishingStart = function (leaderObj) {
        const s = W.fishingSpot;
        const f = { x: Math.sin(s.facing), z: Math.cos(s.facing) };
        const rgt = { x: -f.z, z: f.x };
        FX.leaderObj = leaderObj || null;
        if (leaderObj && leaderObj.root) {
          leaderObj.root.position.set(s.x, s.y, s.z);
          leaderObj.root.rotation.y = s.facing;
        }
        FX.target.set(s.x + f.x * 5.2 + rgt.x * 0.35, 0.08, s.z + f.z * 5.2 + rgt.z * 0.35);
        FX.head.set(s.x + f.x * 0.3, s.y + 1.55, s.z + f.z * 0.3);
        FX.mode = 'idle'; FX.startedAt = performance.now();
        updateRodGrip(0);
        bobber.visible = false; lineMesh.visible = false; catchFish.visible = false;
        rig.visible = true;
      };
      W.fishingMode = function (mode, opts) {
        FX.mode = mode; FX.startedAt = performance.now();
        if (opts && opts.hex != null) { FX.catchHex = opts.hex; FX.catchScale = opts.scale || 1; }
        if (mode === 'cast') { bobber.visible = true; lineMesh.visible = true; }
        if (mode === 'wait') { bobber.visible = true; lineMesh.visible = true; FX.bob.copy(FX.target); spawnRipple(FX.target.x, FX.target.z, 2.2); }
        if (mode === 'catch') {
          catchFish.userData.body.material.color.setHex(FX.catchHex);
          catchFish.userData.tail.material.color.setHex(FX.catchHex);
          catchFish.scale.setScalar(FX.catchScale); catchFish.visible = true;
          bobber.visible = false; lineMesh.visible = false;
          FX.from = FX.bob.clone();
        }
        if (mode === 'lose') FX.from = FX.bob.clone();
      };
      W.fishingStop = function () { FX.mode = 'off'; rig.visible = false; };

      W.lagoonAnimate = function (dt, elapsed) {
        // Rowboat gently rocking on the water
        boat.position.y = 0.026 + Math.sin(elapsed * 1.3) * 0.022;
        boat.rotation.z = Math.sin(elapsed * 0.9) * 0.032;
        boat.rotation.x = Math.sin(elapsed * 1.1 + 1.0) * 0.022;
        // Ducks paddle slowly through the south-west arc
        ducks.forEach(d => {
          const a = d.a0 + Math.sin(elapsed * d.sp + d.ph) * d.amp;
          const da = Math.cos(elapsed * d.sp + d.ph) * d.amp * d.sp;
          const x = lg.x + Math.cos(a) * d.r, z = lg.z + Math.sin(a) * d.r;
          d.g.position.set(x, 0.05 + Math.sin(elapsed * 2.2 + d.ph) * 0.012, z);
          d.g.rotation.y = Math.atan2(-Math.sin(a) * da, Math.cos(a) * da);
          d.g.userData.head.rotation.x = Math.sin(elapsed * 3.1 + d.ph) * 0.12;
        });
        // Ripples
        ripples.forEach(m => {
          if (!m.visible) return;
          m.userData.age += dt;
          const k = m.userData.age / m.userData.life;
          if (k >= 1) { m.visible = false; return; }
          const s = 0.4 + k * 3.4;
          m.scale.set(s, 1, s);
          m.material.opacity = 0.55 * (1 - k) * (1 - k);
        });
        // Ambient: random soft ripples + leaping fish
        W._lagoonRippleT = (W._lagoonRippleT || 0) - dt;
        if (W._lagoonRippleT <= 0) { W._lagoonRippleT = 1.4 + lrnd() * 2.0; const p = randWaterPoint(8); spawnRipple(p.x, p.z, 2.6); }
        jumpers.forEach(j => {
          j.t += dt;
          if (!j.f.visible) {
            if (j.t >= j.next) {
              j.a = randWaterPoint(7); const ang = lrnd() * 6.28, dist = 1.6 + lrnd() * 1.2;
              j.b = { x: j.a.x + Math.cos(ang) * dist, z: j.a.z + Math.sin(ang) * dist };
              if (!inLagoon(j.b.x, j.b.z) || nearPier(j.b.x, j.b.z, 2.6, -3, 9.5)) j.b = { x: j.a.x, z: j.a.z + 0.5 };
              j.t = 0; j.f.visible = true; spawnRipple(j.a.x, j.a.z, 1.6);
            }
            return;
          }
          const k = Math.min(1, j.t / j.dur);
          const x = j.a.x + (j.b.x - j.a.x) * k, z = j.a.z + (j.b.z - j.a.z) * k;
          const y = 0.08 + Math.sin(k * Math.PI) * 0.95;
          const vy = Math.cos(k * Math.PI) * 0.95 * Math.PI / j.dur;
          j.f.position.set(x, y, z);
          j.f.rotation.set(-Math.atan2(vy, 2.2), Math.atan2(j.b.x - j.a.x, j.b.z - j.a.z), 0, 'YXZ');
          if (k >= 1) { j.f.visible = false; j.t = 0; j.next = 6 + lrnd() * 9; spawnRipple(j.b.x, j.b.z, 2.0); }
        });
        // Fishing rig state machine — driven by wall clock so cast & catch sync cleanly with the UI timer
        if (FX.mode === 'off' || !rig.visible) return;
        updateRodGrip(elapsed);
        const wt = (performance.now() - FX.startedAt) * 0.001;
        const T = FX.tip, G = FX.target;
        if (FX.mode === 'cast') {
          const e = Math.min(1, wt / 0.48);
          FX.bob.set(T.x + (G.x - T.x) * e, T.y + (G.y - T.y) * e + Math.sin(e * Math.PI) * 1.4, T.z + (G.z - T.z) * e);
          if (e >= 1) { FX.mode = 'wait'; FX.startedAt = performance.now(); spawnRipple(G.x, G.z, 2.4); }
        } else if (FX.mode === 'wait') {
          FX.bob.set(G.x, G.y + Math.sin(wt * 2.2) * 0.012, G.z);
        } else if (FX.mode === 'bite') {
          FX.bob.set(G.x + Math.sin(wt * 31) * 0.03, G.y - 0.055 * (0.5 + 0.5 * Math.sin(wt * 20)) - 0.015, G.z + Math.cos(wt * 27) * 0.03);
          FX.ringT -= dt; if (FX.ringT <= 0) { FX.ringT = 0.28; spawnRipple(G.x, G.z, 1.3); }
        } else if (FX.mode === 'fight') {
          FX.bob.set(G.x + Math.cos(wt * 3.1) * 0.9, G.y - 0.025, G.z + Math.sin(wt * 2.4) * 0.7);
          FX.ringT -= dt; if (FX.ringT <= 0) { FX.ringT = 0.22; spawnRipple(FX.bob.x, FX.bob.z, 1.2); }
        } else if (FX.mode === 'lose') {
          const e = Math.min(1, wt / 0.4);
          FX.bob.set(FX.from.x + (T.x - FX.from.x) * e, FX.from.y + (T.y - FX.from.y) * e + Math.sin(e * Math.PI) * 0.4, FX.from.z + (T.z - FX.from.z) * e);
          if (e >= 1) { FX.mode = 'idle'; bobber.visible = false; lineMesh.visible = false; }
        } else if (FX.mode === 'catch') {
          const e = Math.min(1, wt / 0.85);
          const H = FX.head, F = FX.from;
          catchFish.position.set(F.x + (H.x - F.x) * e, F.y + (H.y - F.y) * e + Math.sin(e * Math.PI) * 1.15, F.z + (H.z - F.z) * e);
          catchFish.rotation.set(Math.sin(e * 14) * 0.5, Math.atan2(H.x - F.x, H.z - F.z), Math.sin(e * 9) * 0.6, 'YXZ');
          if (e >= 1) { FX.mode = 'catchHold'; FX.startedAt = performance.now(); }
          if (wt < 0.06) spawnRipple(F.x, F.z, 1.6);
        } else if (FX.mode === 'catchHold') {
          if (wt > 1.0) { catchFish.visible = false; FX.mode = 'idle'; }
        }
        if (bobber.visible) {
          bobber.position.copy(FX.bob);
          placeBetween(lineMesh, T, FX.bob);
        }
      };

      // C. Community Park & Pet Corner (Textured Painterly Clover Lawn + Gazebo — zero flat solid-color patches!)
      const cp = D.communityPark;
      const parkG = new THREE.Group();
      parkG.position.set(cp.x, 0, cp.z);
      parkG.rotation.y = cp.rotY || 0;
      const parkBorder = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.05, 22.5), curbMat);
      parkBorder.position.set(0, 0.025, 0); parkBorder.receiveShadow = true; parkG.add(parkBorder);
      const parkPad = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.08, 22.0), cloverLawnMat);
      parkPad.position.set(0, 0.04, 0); parkPad.receiveShadow = true; parkG.add(parkPad);

      // Corner Octagonal Gazebo in Community Park
      const gaz = new THREE.Group();
      gaz.position.set(6.5, 0.06, -6.5);
      const gFloor = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.24, 8), sandstoneMat);
      gFloor.position.y = 0.12; gaz.add(gFloor);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.9, 8), darkWoodMat);
        post.position.set(Math.cos(a) * 2.55, 1.55, Math.sin(a) * 2.55); gaz.add(post);
      }
      const gRoof = new THREE.Mesh(new THREE.ConeGeometry(3.55, 1.65, 6), LS.makeToonMat(0x3f6e5c));
      gRoof.position.y = 3.75; gRoof.castShadow = true; gaz.add(gRoof);
      parkG.add(gaz);
      const gazW = toWorld(cp.x, cp.z, cp.rotY, 6.5, -6.5);
      addCircleCol(gazW.x, gazW.z, 2.75);

      const pSign = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.88, 0.16),
        makeSign('🐾 COMMUNITY PARK & PET CORNER', '#eef7ed', '#2a9d8f', '#1b4332', 460, 88, 'bold 22px sans-serif')
      );
      pSign.position.set(-2.0, 2.2, -10.6); parkG.add(pSign);

      // Park benches
      [[-6.2, 1.0, Math.PI / 2], [2.0, 6.8, Math.PI]].forEach(b => {
        const bn = createBench();
        bn.position.set(b[0], 0.06, b[1]); bn.rotation.y = b[2]; parkG.add(bn);
        const bw = toWorld(cp.x, cp.z, cp.rotY, b[0], b[1]);
        addObbCol(bw.x, bw.z, (cp.rotY || 0) + b[2], 1.12, 0.36);
      });
      worldGroup.add(parkG);
    })();

    // Shared Dynamic Group for Area 4 (Brass Telescope Barrel, Wave-Bobbing Swan Boats & Sailing Feluccas!)
    const marinaDynGroup = new THREE.Group();
    const belvX = 2.5;
    const belvZ = RIV.shoreZAt(belvX) + 0.55;

    // -----------------------------------------------------------------------
    // 10. SOUTH-CENTER: PEDESTRIAN PLAZA & GALLERIA + TELESCOPE BELVEDERE
    // -----------------------------------------------------------------------
    (function buildGalleriaComplex() {
      const gl = D.galleria;
      const g = new THREE.Group();
      g.position.set(gl.x, 0, gl.z);
      g.rotation.y = gl.rotY || 0;

      const terraTileMat = LS.makeStylizedPBRMat(0xdf9a78, { microKind: 'stone', roughness: 0.80 });
      const tealTileMat = LS.makeStylizedPBRMat(0x2a9d8f, { roughness: 0.42 });
      const brassMat = LS.makeStylizedPBRMat(0xd9a846, { roughness: 0.24, metalness: 0.68 });
      const greenPergolaMat = LS.makeToonMat(0x4c9e47);
      const coralAwnMat = LS.makeToonMat(0xe76f51);

      // Extended Open-Air Stone Plaza Court seamlessly joining Corniche Sidewalk!
      const court = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.10, 22.0), sidewalkMat);
      court.position.set(0, 0.05, 1.8); court.receiveShadow = true; g.add(court);

      // Warm Terracotta Geometric Promenade Carpet Inlay leading South toward the River
      const carpetInlay = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.018, 18.8), terraTileMat);
      carpetInlay.position.set(0, 0.104, 2.0); carpetInlay.receiveShadow = true; g.add(carpetInlay);
      const carpetInner = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.020, 17.2), sandstoneMat);
      carpetInner.position.set(0, 0.108, 2.0); carpetInner.receiveShadow = true; g.add(carpetInner);

      // West & East Two-Story Mediterranean Galleria Wings with Rooftop Timber Pergolas
      [-9.6, 9.6].forEach((wx, idx) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 6.2, 15.0), creamStucco);
        wing.position.set(wx, 3.1, 0); wing.castShadow = true; wing.receiveShadow = true; g.add(wing);
        const roofGrass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 13.8), greenPergolaMat);
        roofGrass.position.set(wx, 6.26, 0); g.add(roofGrass);
        const parapet = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.58, 15.2), glassMat);
        parapet.position.set(wx, 6.52, 0); g.add(parapet);

        // Rooftop Timber Pergola Posts, Crossbeams & Trailing Greenery
        [[-2.8, -5.2], [2.8, -5.2], [-2.8, 5.2], [2.8, 5.2]].forEach(pp => {
          const pPost = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.15, 0.22), darkWoodMat);
          pPost.position.set(wx + pp[0], 7.35, pp[1]); g.add(pPost);
        });
        [-4.5, -1.5, 1.5, 4.5].forEach(bz => {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 0.22), woodDeckMat);
          beam.position.set(wx, 8.42, bz); beam.castShadow = true; g.add(beam);
        });
        const vineCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, 10.2), greenPergolaMat);
        vineCanopy.position.set(wx, 8.56, 0); g.add(vineCanopy);

        // Illuminated Colonnade Boutique Display Windows & Striped Canvas Awnings
        const wingGlassMat = makeWarmWin(0xffe7b2, 1.18);
        const shops = new THREE.Mesh(new THREE.BoxGeometry(8.38, 2.35, 11.8), wingGlassMat);
        shops.position.set(wx, 1.45, 0); g.add(shops);
        const awn = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.20, 12.8), idx === 0 ? coralAwnMat : tealTileMat);
        awn.position.set(wx > 0 ? wx - 4.75 : wx + 4.75, 2.82, 0);
        awn.rotation.z = wx > 0 ? 0.18 : -0.18;
        awn.castShadow = true;
        g.add(awn);

        // South Corniche-Facing Storefront Window, Awning & Upper-Story Windows
        const southShopWin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.25, 0.16), wingGlassMat);
        southShopWin.position.set(wx, 1.45, 7.52); g.add(southShopWin);
        const southAwn = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.18, 1.35), idx === 0 ? coralAwnMat : tealTileMat);
        southAwn.position.set(wx, 2.82, 8.05); southAwn.rotation.x = 0.20; southAwn.castShadow = true; g.add(southAwn);
        [-1.95, 1.95].forEach(uwx => {
          const uw = createDetailedWin(1.45, 1.35, makeGlassWin(0xffffff, 1.0), darkWoodMat, idx === 0 ? 0xe76f51 : 0x2a9d8f);
          uw.position.set(wx + uwx, 4.48, 7.52); g.add(uw);
        });

        // Outdoor Bistro Parasol Table outside South end of each Galleria Wing
        const tx = wx > 0 ? wx - 4.4 : wx + 4.4;
        const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.08, 10), warmTrim);
        tbl.position.set(tx, 0.78, 8.5); g.add(tbl);
        const tPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.35, 7), silverMat);
        tPole.position.set(tx, 1.25, 8.5); g.add(tPole);
        const umb = new THREE.Mesh(new THREE.ConeGeometry(1.42, 0.52, 8), idx === 0 ? coralAwnMat : tealTileMat);
        umb.position.set(tx, 2.45, 8.5); umb.castShadow = true; g.add(umb);

        const wPos = toWorld(gl.x, gl.z, gl.rotY, wx, 0);
        addObbCol(wPos.x, wPos.z, gl.rotY || 0, 4.25, 7.6);
      });

      // Connecting North Skybridge & Upper Promenade + Golden Compass Emblem
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.45, 5.2), creamStucco);
      bridge.position.set(0, 5.4, -4.6); bridge.castShadow = true; g.add(bridge);
      const bridgeParapet = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.62, 5.4), glassMat);
      bridgeParapet.position.set(0, 6.42, -4.6); g.add(bridgeParapet);

      // Twin Diagonal Outdoor Escalators ascending from Plaza Center to Upper Wings!
      [-3.2, 3.2].forEach(ex => {
        const esc = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.45, 9.2), silverMat);
        esc.position.set(ex, 2.95, -0.4);
        esc.rotation.x = 0.58;
        esc.castShadow = true;
        g.add(esc);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.85, 9.2), glassMat);
        rail.position.set(ex, 3.45, -0.4);
        rail.rotation.x = 0.58;
        g.add(rail);
      });

      // Galleria Central Octagonal Turquoise Mosaic Courtyard Fountain!
      const fBase = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.22, 0.48, 8), sandstoneMat);
      fBase.position.set(0, 0.28, 4.4); fBase.castShadow = true; g.add(fBase);
      const fRim = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.88, 0.52, 8), tealTileMat);
      fRim.position.set(0, 0.29, 4.4); g.add(fRim);
      const fWater = new THREE.Mesh(new THREE.CircleGeometry(1.75, 16), LS.makeWaterMat(0.94));
      fWater.rotation.x = -Math.PI / 2; fWater.position.set(0, 0.56, 4.4); g.add(fWater);
      const fStem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.05, 8), sandstoneMat);
      fStem.position.set(0, 0.92, 4.4); g.add(fStem);
      const fBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.32, 0.26, 10), tealTileMat);
      fBowl.position.set(0, 1.46, 4.4); g.add(fBowl);
      const fSpout = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), brassMat);
      fSpout.position.set(0, 1.72, 4.4); g.add(fSpout);
      const fWorld = toWorld(gl.x, gl.z, gl.rotY, 0, 4.4);
      addCircleCol(fWorld.x, fWorld.z, 2.15);

      const galSign = new THREE.Mesh(
        new THREE.BoxGeometry(9.2, 1.08, 0.22),
        makeSign('🛍️ PEDESTRIAN PLAZA & GALLERIA', '#fffaf0', '#2a9d8f', '#1e293b', 580, 96, 'bold 26px sans-serif')
      );
      galSign.position.set(0, 6.85, -1.9); g.add(galSign);
      worldGroup.add(g);

      // ---------------------------------------------------------------------
      // B. PROJECTING SANDSTONE RIVERFRONT BRASS TELESCOPE BELVEDERE
      //    + DISTANT EMERALD RIVER ISLET & RED-WHITE HARBOR LIGHTHOUSE!
      // ---------------------------------------------------------------------
      const belvG = new THREE.Group();
      const belvBase = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.65, 0.78, 24), sandstoneMat);
      belvBase.position.set(belvX, -0.08, belvZ);
      belvBase.castShadow = true; belvBase.receiveShadow = true;
      belvG.add(belvBase);

      const belvStep = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 1.25), curbMat);
      belvStep.position.set(belvX, 0.16, belvZ - 3.15);
      belvStep.receiveShadow = true;
      belvG.add(belvStep);

      const belvCompass = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.78, 24), tealTileMat);
      belvCompass.rotation.x = -Math.PI / 2;
      belvCompass.position.set(belvX, 0.318, belvZ + 0.15);
      belvG.add(belvCompass);

      // Curved Southern Waterfront Balustrade Posts & Brass Top Rail around Belvedere
      for (let bi = -4; bi <= 4; bi++) {
        const ang = (bi / 4) * (Math.PI * 0.44); // spans -80deg..+80deg around +Z South water edge
        const px = belvX + Math.sin(ang) * 3.05;
        const pz = belvZ + Math.cos(ang) * 3.05;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.78, 8), sandstoneMat);
        post.position.set(px, 0.70, pz);
        belvG.add(post);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), brassMat);
        cap.position.set(px, 1.12, pz);
        belvG.add(cap);
      }
      const belvRail = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.055, 8, 22, Math.PI * 0.88), brassMat);
      belvRail.rotation.set(Math.PI / 2, 0, Math.PI * 0.06);
      belvRail.position.set(belvX, 1.04, belvZ);
      belvG.add(belvRail);

      // Mounted 3D Brass Harbor Telescope Pedestal & Tripod (Static Base)
      const teleZ = belvZ + 1.45;
      const telePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 12), steelMat);
      telePlinth.position.set(belvX, 0.39, teleZ); belvG.add(telePlinth);
      const teleColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.82, 10), brassMat);
      teleColumn.position.set(belvX, 0.86, teleZ); belvG.add(teleColumn);
      const teleYoke = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), brassMat);
      teleYoke.position.set(belvX, 1.28, teleZ); belvG.add(teleYoke);

      // Articulated 3D Brass Spyglass Barrel (Rotates live inside marinaDynGroup!)
      const telePivot = new THREE.Group();
      telePivot.position.set(belvX, 1.32, teleZ);
      const barrelMain = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.062, 0.96, 12), brassMat);
      barrelMain.rotation.x = Math.PI / 2;
      barrelMain.position.z = 0.12;
      telePivot.add(barrelMain);
      const barrelBell = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.095, 0.24, 12), brassMat);
      barrelBell.rotation.x = Math.PI / 2;
      barrelBell.position.z = 0.68;
      telePivot.add(barrelBell);
      const lensGlow = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), LS.makeEmissiveMat(0xe0f2fe, 0x38bdf8, 0.65));
      lensGlow.position.z = 0.805;
      telePivot.add(lensGlow);
      const eyePiece = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.20, 10), steelMat);
      eyePiece.rotation.x = Math.PI / 2;
      eyePiece.position.z = -0.44;
      telePivot.add(eyePiece);
      marinaDynGroup.add(telePivot);
      W.cornicheTelescopeBarrel = telePivot;
      W.telescopeStandPos = { x: belvX, y: 0.31, z: belvZ + 0.55 };
      W.telescopeEyePos = new THREE.Vector3(belvX, 1.62, teleZ + 0.82);

      // Scenic Emerald River Islet & Red-and-White Ghibli Harbor Lighthouse at (4.0, 88.0)!
      const lhX = 4.0, lhZ = 88.0;
      const isletRock = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 8.4, 1.15, 16), curbMat);
      isletRock.position.set(lhX, 0.15, lhZ); belvG.add(isletRock);
      const isletLawn = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 6.1, 0.45, 16), greenPergolaMat);
      isletLawn.position.set(lhX, 0.82, lhZ); belvG.add(isletLawn);
      const whiteLhMat = LS.makeToonMat(0xfffcf5);
      const redLhMat = LS.makeToonMat(0xd62828);
      [
        [1.15, 1.38, 1.6, 1.80, whiteLhMat],
        [0.98, 1.15, 1.5, 3.35, redLhMat],
        [0.82, 0.98, 1.5, 4.85, whiteLhMat],
        [0.70, 0.82, 1.3, 6.25, redLhMat]
      ].forEach(tier => {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(tier[0], tier[1], tier[2], 14), tier[4]);
        seg.position.set(lhX, tier[3], lhZ); seg.castShadow = true; belvG.add(seg);
      });
      const lhDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.95, 0.24, 14), steelMat);
      lhDeck.position.set(lhX, 7.0, lhZ); belvG.add(lhDeck);
      const lhBeacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.92, 12),
        LS.makeEmissiveMat(0xfff3b0, 0xfacc15, 0.95)
      );
      lhBeacon.position.set(lhX, 7.55, lhZ); belvG.add(lhBeacon);
      const lhDome = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.75, 12), redLhMat);
      lhDome.position.set(lhX, 8.38, lhZ); belvG.add(lhDome);
      [[-3.2, -1.2, 1.1], [3.1, 1.4, 0.9]].forEach(cy => {
        const cTree = new THREE.Mesh(new THREE.ConeGeometry(0.85 * cy[2], 3.2 * cy[2], 8), LS.makeToonMat(0x2d6a4f));
        cTree.position.set(lhX + cy[0], 2.3 * cy[2], lhZ + cy[1]); belvG.add(cTree);
      });

      worldGroup.add(belvG);
      addCircleCol(belvX, teleZ, 0.46);

      W.telescopeLandmarks = [
        {
          id: 'marina',
          title: 'Waterfront Marina & Swan Boats 🦢',
          lookAt: { x: -53.5, y: 1.4, z: 51.5 },
          salmaLine: 'Look Laila!! The cute Pearl & Pink Swan Pedal Boats are bobbing right by the Marina docks!! 🦢🌊'
        },
        {
          id: 'feluccas',
          title: 'Sailing White-Winged Feluccas ⛵',
          lookAt: { x: -20.0, y: 2.3, z: 69.5 },
          salmaLine: 'Whoa!! Look at the white-sailed Felucca boats gliding across the sparkling blue waves!! ⛵✨'
        },
        {
          id: 'lighthouse',
          title: 'Emerald Islet Harbor Lighthouse 🏮',
          lookAt: { x: lhX, y: 5.2, z: lhZ },
          salmaLine: 'I see the red-and-white Harbor Lighthouse shining out on Emerald Islet!! 🏮🏝️'
        },
        {
          id: 'tower',
          title: "Mai & Mostafa's Riverfront Tower 🏙️",
          lookAt: { x: 60.0, y: 9.2, z: 43.0 },
          salmaLine: 'Hey!! There is Mai, Mostafa, Nouzi & Bibo\'s tall riverfront apartment tower!! Wave hi!! 🏙️💛'
        }
      ];

      W.zones.push({
        id: 'corniche_telescope',
        label: 'Look Through Brass Riverfront Telescope 🔭🌊',
        pos: new THREE.Vector3(belvX, 0, belvZ + 0.25),
        radius: 2.85
      });
    })();

    // -----------------------------------------------------------------------
    // 11. SOUTHWEST: WATERFRONT MARINA (Walkable Docks, Swan Cruise & Feluccas)
    // -----------------------------------------------------------------------
    (function buildWaterfrontMarina() {
      const mr = D.marina;
      const cosM = Math.cos(mr.rotY || 0);
      const sinM = Math.sin(mr.rotY || 0);
      const pierXs = [-14, -5, 4, 13];

      function toMarinaLocal(wx, wz) {
        const dx = wx - mr.x, dz = wz - mr.z;
        return {
          x: dx * cosM - dz * sinM,
          z: dx * sinM + dz * cosM
        };
      }

      // Walkable Ground Elevation for Marina Boardwalk, All 4 Wooden Finger Docks & Telescope Belvedere!
      W.marinaHeightAt = function (wx, wz) {
        const bd = Math.hypot(wx - belvX, wz - belvZ);
        if (bd <= 3.75) {
          if (bd <= 3.05) return 0.31;
          return 0.08 + ((3.75 - bd) / 0.70) * 0.23;
        }
        const loc = toMarinaLocal(wx, wz);
        if (Math.abs(loc.x) <= 19.2 && loc.z >= -3.8 && loc.z <= 3.15) {
          if (loc.z < -2.9) {
            return 0.08 + ((loc.z + 3.8) / 0.9) * 0.18;
          }
          return 0.26;
        }
        if (loc.z > 3.15 && loc.z <= 14.2) {
          for (let i = 0; i < pierXs.length; i++) {
            if (Math.abs(loc.x - pierXs[i]) <= 1.48) {
              return loc.z < 3.65 ? (0.26 - ((loc.z - 3.15) / 0.50) * 0.04) : 0.22;
            }
          }
        }
        return 0;
      };

      // Crisp Water-Gap & Outer-Harbor OBB Colliders so all 4 Finger Docks are 100% walkable & water-safe!
      function addMarinaObb(lx, lz, hx, hz) {
        const wp = toWorld(mr.x, mr.z, mr.rotY, lx, lz);
        addObbCol(wp.x, wp.z, mr.rotY, hx, hz);
      }
      addMarinaObb(-19.8, 8.6, 0.7, 6.2);
      addMarinaObb(19.8, 8.6, 0.7, 6.2);
      addMarinaObb(-17.35, 8.8, 1.80, 5.65); // West of Dock #1
      addMarinaObb(-9.50, 8.8, 3.00, 5.65);  // Water gap between Dock #1 (-14) & Dock #2 (-5)
      addMarinaObb(-0.50, 8.8, 3.00, 5.65);  // Water gap between Dock #2 (-5) & Dock #3 (+4)
      addMarinaObb(8.50, 8.8, 3.00, 5.65);   // Water gap between Dock #3 (+4) & Dock #4 (+13)
      addMarinaObb(16.85, 8.8, 2.30, 5.65);  // East of Dock #4
      addMarinaObb(0.0, 15.85, 20.4, 1.65);  // South water boundary past finger dock tips

      const g = new THREE.Group();
      g.position.set(mr.x, 0, mr.z);
      g.rotation.y = mr.rotY;

      const brassMat = LS.makeStylizedPBRMat(0xd9a846, { roughness: 0.26, metalness: 0.65 });
      const skyBlueMat = LS.makeToonMat(0x38bdf8);
      const redBuoyMat = LS.makeToonMat(0xe63946);
      const whiteMat = LS.makeToonMat(0xfffdf8);
      const pinkMat = LS.makeToonMat(0xff99c8);

      // Timber Boardwalk Deck overlooking SW River + Access Ramp Trim
      const bw = new THREE.Mesh(new THREE.BoxGeometry(38.4, 0.24, 6.3), woodDeckMat);
      bw.position.set(0, 0.14, 0); bw.receiveShadow = true; g.add(bw);
      const bwRamp = new THREE.Mesh(new THREE.BoxGeometry(38.4, 0.14, 0.9), woodDeckMat);
      bwRamp.position.set(0, 0.12, -3.45); bwRamp.rotation.x = -0.18; bwRamp.receiveShadow = true; g.add(bwRamp);

      // 4 Projecting Walkable Wooden Finger Docks extending South into River!
      pierXs.forEach(px => {
        const dk = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.22, 11.4), woodDeckMat);
        dk.position.set(px, 0.11, 8.55); dk.receiveShadow = true; g.add(dk);
        const endBumper = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.26, 0.22), darkWoodMat);
        endBumper.position.set(px, 0.14, 14.22); g.add(endBumper);
      });

      // Nautical Boardwalk Guardrails along the 5 Non-Dock Water Gaps + Lifebuoy Rings!
      [[-17.35, 3.1], [-9.5, 5.4], [-0.5, 5.4], [8.5, 5.4], [16.85, 4.1]].forEach((seg, si) => {
        const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, seg[1], 7), warmTrim);
        railBar.rotation.z = Math.PI / 2;
        railBar.position.set(seg[0], 0.88, 2.98);
        g.add(railBar);
        [-seg[1] * 0.46, seg[1] * 0.46].forEach(ox => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.78, 7), darkWoodMat);
          p.position.set(seg[0] + ox, 0.62, 2.98);
          g.add(p);
        });
        if (si === 1 || si === 2 || si === 3) {
          const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 8, 16), si % 2 === 1 ? redBuoyMat : whiteMat);
          buoy.position.set(seg[0], 0.78, 3.08);
          g.add(buoy);
        }
      });

      // Sturdy Timber Marina Welcome Archway supporting WATERFRONT MARINA Signboard!
      [-3.75, 3.75].forEach(ax => {
        const archPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 3.55, 8), darkWoodMat);
        archPost.position.set(-0.5 + ax, 1.85, -2.75); archPost.castShadow = true; g.add(archPost);
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 7), LS.makeEmissiveMat(0xfff3b0, 0xf59e0b, 0.85));
        lantern.position.set(-0.5 + ax, 2.85, -2.42); g.add(lantern);
      });
      const archBeam = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.24, 0.34), darkWoodMat);
      archBeam.position.set(-0.5, 3.65, -2.75); archBeam.castShadow = true; g.add(archBeam);
      const mSign = new THREE.Mesh(
        new THREE.BoxGeometry(7.3, 0.96, 0.18),
        makeSign('⛵ WATERFRONT MARINA & CRUISES 🦢', '#e0f2fe', '#0284c7', '#0c4a6e', 560, 92, 'bold 25px sans-serif')
      );
      mSign.position.set(-0.5, 3.12, -2.62); g.add(mSign);

      // Cozy Blue-and-Cream Striped Boat Rental & Harbor Ticket Kiosk (on Boardwalk beside Dock #2)
      const kX = -9.2, kZ = -0.65;
      const kBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.35, 2.4), creamStucco);
      kBody.position.set(kX, 1.42, kZ); kBody.castShadow = true; g.add(kBody);
      const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.55), woodDeckMat);
      kCounter.position.set(kX, 1.18, kZ + 1.32); g.add(kCounter);
      const kWin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 0.12), makeWarmWin(0xffe9b5, 1.2));
      kWin.position.set(kX, 1.68, kZ + 1.22); g.add(kWin);
      const kRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 0.95, 4), skyBlueMat);
      kRoof.position.set(kX, 3.08, kZ); kRoof.rotation.y = Math.PI / 4; kRoof.castShadow = true; g.add(kRoof);
      const kSign = new THREE.Mesh(
        new THREE.BoxGeometry(2.85, 0.48, 0.12),
        makeSign('🦢 SWAN BOAT RENTALS', '#fffbeb', '#0284c7', '#0c4a6e', 380, 72, 'bold 24px sans-serif')
      );
      kSign.position.set(kX, 2.46, kZ + 1.26); g.add(kSign);
      addMarinaObb(kX, kZ, 1.75, 1.35);

      // Instanced Dock Pilings + Brass-Capped Dock Mooring Cleats
      const pileGeo = new THREE.CylinderGeometry(0.15, 0.17, 1.65, 8);
      const pileIM = new THREE.InstancedMesh(pileGeo, darkWoodMat, pierXs.length * 6);
      const dm = new THREE.Object3D();
      let pi = 0;
      pierXs.forEach(px => {
        [4.5, 9.2, 13.8].forEach(pz => {
          [-1.48, 1.48].forEach(ox => {
            dm.position.set(px + ox, 0.34, pz);
            dm.rotation.set(0, 0, 0);
            dm.scale.set(1, 1, 1);
            dm.updateMatrix();
            pileIM.setMatrixAt(pi++, dm.matrix);
          });
        });
      });
      pileIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(g);
      // Add pileIM directly in Marina world coordinates via a static wrapper or inside g
      g.add(pileIM);

      // ---------------------------------------------------------------------
      // SCULPTED GHIBLI SWAN PEDAL BOAT & BILLOWED NILE FELUCCA BUILDERS
      // ---------------------------------------------------------------------
      const beakMat = LS.makeToonMat(0xf97316);
      const eyeDarkMat = LS.makeToonMat(0x1e293b);
      const wakeMat = new THREE.MeshBasicMaterial({ color: 0xe0f8ff, transparent: true, opacity: 0.62, side: THREE.DoubleSide });

      function buildGhibliSwanBoat(featherMat, trimMat) {
        const root = new THREE.Group();
        const hullStatic = new THREE.Group();

        // Rounded Double-Ender Boat Hull + Cockpit Deck + Twin Pedal Benches
        const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.78, 0.62, 16), featherMat);
        hull.scale.set(1.0, 1.0, 1.78);
        hull.position.set(0, 0.30, 0);
        hull.castShadow = true;
        hullStatic.add(hull);

        const gunwale = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.94, 0.12, 16), trimMat);
        gunwale.scale.set(1.0, 1.0, 1.80);
        gunwale.position.set(0, 0.58, 0);
        hullStatic.add(gunwale);

        const floorWell = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 1.65), woodDeckMat);
        floorWell.position.set(0, 0.42, -0.08);
        hullStatic.add(floorWell);

        const seatBench = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.22, 0.46), trimMat);
        seatBench.position.set(0, 0.56, -0.35);
        hullStatic.add(seatBench);
        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.12), trimMat);
        seatBack.position.set(0, 0.78, -0.56);
        hullStatic.add(seatBack);

        // Layered Feathered Side Swan Wings
        [-1, 1].forEach(side => {
          const wingLower = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), featherMat);
          wingLower.scale.set(0.32, 0.72, 2.35);
          wingLower.position.set(side * 0.88, 0.68, -0.15);
          wingLower.rotation.x = 0.14;
          hullStatic.add(wingLower);

          const wingTip = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.95, 8), featherMat);
          wingTip.scale.set(0.45, 1.0, 0.85);
          wingTip.position.set(side * 0.84, 0.86, -1.12);
          wingTip.rotation.x = -1.12;
          hullStatic.add(wingTip);
        });

        // Uplifted Swan Tail Plume
        const tailPlume = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.82, 8), featherMat);
        tailPlume.position.set(0, 0.86, -1.48);
        tailPlume.rotation.x = -0.78;
        hullStatic.add(tailPlume);

        // Graceful 3-Segment S-Curved Swan Neck + Sculpted Head + Orange Beak + Eyes!
        const neckLow = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.72, 10), featherMat);
        neckLow.position.set(0, 0.82, 1.28);
        neckLow.rotation.x = 0.38;
        hullStatic.add(neckLow);

        const neckMid = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.76, 10), featherMat);
        neckMid.position.set(0, 1.42, 1.44);
        neckMid.rotation.x = -0.14;
        hullStatic.add(neckMid);

        const swanHead = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), featherMat);
        swanHead.scale.set(0.92, 0.96, 1.18);
        swanHead.position.set(0, 1.84, 1.42);
        hullStatic.add(swanHead);

        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 8), beakMat);
        beak.rotation.x = Math.PI / 2 + 0.16;
        beak.position.set(0, 1.80, 1.74);
        hullStatic.add(beak);

        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), eyeDarkMat);
        knob.position.set(0, 1.89, 1.60);
        hullStatic.add(knob);

        [-0.15, 0.15].forEach(ex => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), eyeDarkMat);
          eye.position.set(ex, 1.88, 1.54);
          hullStatic.add(eye);
        });

        // High Bimini Pastel Sun Canopy on 4 Thin Brass Struts (leaves seated riders 100% visible!)
        [[-0.68, -0.72], [0.68, -0.72], [-0.68, 0.48], [0.68, 0.48]].forEach(sp => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.42, 6), brassMat);
          strut.position.set(sp[0], 1.30, sp[1]);
          hullStatic.add(strut);
        });
        const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.42), trimMat);
        canopyTop.position.set(0, 2.02, -0.12);
        hullStatic.add(canopyTop);

        if (LS.bakeStaticGroupByMaterial) {
          LS.bakeStaticGroupByMaterial(hullStatic);
        }
        root.add(hullStatic);

        // Spinning Rear Paddle Wheel + Shimmering Water Ripple Ring
        const paddleWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 8), beakMat);
        paddleWheel.rotation.z = Math.PI / 2;
        paddleWheel.position.set(0, 0.22, -1.62);
        root.add(paddleWheel);

        const rippleRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.38, 22), wakeMat);
        rippleRing.rotation.x = -Math.PI / 2;
        rippleRing.position.set(0, 0.03, 0);
        root.add(rippleRing);

        return { root, paddleWheel, rippleRing };
      }

      function buildGhibliFelucca(trimMat, pennantMat) {
        const root = new THREE.Group();
        const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.72, 0.66, 14), darkWoodMat);
        hull.scale.set(0.95, 1.0, 2.55);
        hull.position.set(0, 0.28, 0);
        hull.castShadow = true;
        root.add(hull);

        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.02, 0.13, 14), trimMat);
        stripe.scale.set(0.96, 1.0, 2.56);
        stripe.position.set(0, 0.56, 0);
        root.add(stripe);

        const deck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 3.6), woodDeckMat);
        deck.position.set(0, 0.48, 0);
        root.add(deck);

        [-1.0, 0.2, 1.2].forEach(bz => {
          const bench = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.08, 0.32), warmTrim);
          bench.position.set(0, 0.58, bz);
          root.add(bench);
        });

        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 5.1, 8), darkWoodMat);
        mast.position.set(0, 2.75, 0.35);
        mast.rotation.x = 0.06;
        root.add(mast);

        // Diagonal Lateen Yardarm Spar + Curved Billowing Cream Canvas Sail
        const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 5.8, 7), woodDeckMat);
        spar.position.set(0, 3.15, 0.15);
        spar.rotation.x = 0.62;
        root.add(spar);

        const sail = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 2.35, 4.75, 12, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
          LS.makeStylizedPBRMat(0xfffaf0, { roughness: 0.78, side: THREE.DoubleSide })
        );
        sail.position.set(0.12, 2.95, -0.05);
        sail.rotation.set(0.14, Math.PI * 0.42, -0.08);
        sail.castShadow = true;
        root.add(sail);

        const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 5), pennantMat);
        pennant.rotation.z = Math.PI / 2;
        pennant.position.set(0.32, 5.25, 0.50);
        root.add(pennant);

        if (LS.bakeStaticGroupByMaterial) {
          LS.bakeStaticGroupByMaterial(root);
        }
        return root;
      }

      // 1. Rideable Pearl-White Swan Pedal Boat moored beside Finger Dock #2 (-5.0)
      const rideSwan = buildGhibliSwanBoat(whiteMat, skyBlueMat);
      const swanMoorW = toWorld(mr.x, mr.z, mr.rotY, -2.15, 9.2);
      const swanBaseYaw = (mr.rotY || 0) + 0.06;
      rideSwan.root.position.set(swanMoorW.x, -0.14, swanMoorW.z);
      rideSwan.root.rotation.y = swanBaseYaw;
      marinaDynGroup.add(rideSwan.root);
      W.rideSwanBoat = rideSwan;

      // 2. Decorative Rosy-Pink Swan Pedal Boat moored beside Finger Dock #1 (-14.0)
      const pinkSwan = buildGhibliSwanBoat(pinkMat, whiteMat);
      const pinkMoorW = toWorld(mr.x, mr.z, mr.rotY, -11.15, 9.0);
      pinkSwan.root.position.set(pinkMoorW.x, -0.14, pinkMoorW.z);
      pinkSwan.root.rotation.y = (mr.rotY || 0) - 0.12;
      marinaDynGroup.add(pinkSwan.root);

      // 3. Two Moored Nile Feluccas beside East Finger Docks #3 (+4.0) & #4 (+13.0)
      const mooredFeluccas = [];
      [[6.35, 10.4, -0.22, skyBlueMat, redBuoyMat], [15.35, 11.0, -0.34, LS.makeToonMat(0x2a9d8f), LS.makeToonMat(0xf59e0b)]].forEach(fc => {
        const fl = buildGhibliFelucca(fc[3], fc[4]);
        const fw = toWorld(mr.x, mr.z, mr.rotY, fc[0], fc[1]);
        fl.position.set(fw.x, -0.14, fw.z);
        fl.rotation.y = (mr.rotY || 0) + fc[2];
        marinaDynGroup.add(fl);
        mooredFeluccas.push({ mesh: fl, baseX: fw.x, baseZ: fw.z, baseYaw: (mr.rotY || 0) + fc[2] });
      });

      // 4. Two Live Sailing River Feluccas Gliding Across the Shimmering Open Bay!
      const sailingFeluccas = [
        { mesh: buildGhibliFelucca(skyBlueMat, redBuoyMat), cx: -18.0, cz: 70.0, rx: 19.0, rz: 3.2, speed: 0.085, phase: 0.2 },
        { mesh: buildGhibliFelucca(LS.makeToonMat(0xf59e0b), skyBlueMat), cx: 34.0, cz: 72.5, rx: 16.0, rz: 2.8, speed: 0.072, phase: 2.4 }
      ];
      sailingFeluccas.forEach(sf => {
        sf.mesh.position.set(sf.cx, -0.14, sf.cz);
        marinaDynGroup.add(sf.mesh);
      });

      // Closed Scenic Riverfront Loop for the Interactive Swan Pedal Boat Cruise!
      const swanExitChannelW = toWorld(mr.x, mr.z, mr.rotY, -1.1, 17.6);
      const swanReturnChannelW = toWorld(mr.x, mr.z, mr.rotY, -0.8, 17.2);
      const swanCruiseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(swanMoorW.x, -0.14, swanMoorW.z),
        new THREE.Vector3(swanExitChannelW.x, -0.14, swanExitChannelW.z),
        new THREE.Vector3(-42.0, -0.14, 64.2),
        new THREE.Vector3(-16.5, -0.14, 63.2),
        new THREE.Vector3(-31.0, -0.14, 56.8),
        new THREE.Vector3(swanReturnChannelW.x, -0.14, swanReturnChannelW.z)
      ], true);
      W.swanCruiseCurve = swanCruiseCurve;

      const swanEmbarkW = toWorld(mr.x, mr.z, mr.rotY, -4.65, 8.8);
      W.swanBoatExitPos = {
        x: swanEmbarkW.x,
        y: 0.22,
        z: swanEmbarkW.z,
        rotY: (mr.rotY || 0) + Math.PI * 0.5
      };
      W.swanBoatState = { x: swanMoorW.x, y: -0.14, z: swanMoorW.z, yaw: swanBaseYaw };

      // 3 Expanding Trailing Water Wake Rings during Swan Boat Cruise
      const cruiseWakes = [];
      for (let wi = 0; wi < 3; wi++) {
        const wk = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.92, 18), wakeMat.clone());
        wk.rotation.x = -Math.PI / 2;
        wk.visible = false;
        marinaDynGroup.add(wk);
        cruiseWakes.push({ mesh: wk, age: wi * 0.33, x: swanMoorW.x, z: swanMoorW.z });
      }

      W.setSwanBoatRideProgress = function (u) {
        const clamped = ((u % 1) + 1) % 1;
        const p = swanCruiseCurve.getPointAt(clamped);
        const t = swanCruiseCurve.getTangentAt(clamped);
        const yaw = Math.atan2(t.x, t.z);
        rideSwan.root.position.set(p.x, -0.13 + Math.sin(clamped * Math.PI * 16) * 0.025, p.z);
        rideSwan.root.rotation.set(Math.sin(clamped * Math.PI * 14) * 0.022, yaw, Math.cos(clamped * Math.PI * 12) * 0.025);
        W.swanBoatState.x = p.x;
        W.swanBoatState.y = rideSwan.root.position.y;
        W.swanBoatState.z = p.z;
        W.swanBoatState.yaw = yaw;
        return { pos: rideSwan.root.position, yaw };
      };

      W.resetSwanBoatMooring = function () {
        rideSwan.root.position.set(swanMoorW.x, -0.14, swanMoorW.z);
        rideSwan.root.rotation.set(0, swanBaseYaw, 0);
        W.swanBoatState.x = swanMoorW.x;
        W.swanBoatState.y = -0.14;
        W.swanBoatState.z = swanMoorW.z;
        W.swanBoatState.yaw = swanBaseYaw;
        cruiseWakes.forEach(cw => { cw.mesh.visible = false; });
      };

      W.zones.push({
        id: 'marina_swan_boat',
        label: 'Cruise the River in a Swan Pedal Boat 🦢🌊',
        pos: new THREE.Vector3(swanEmbarkW.x, 0.22, swanEmbarkW.z),
        radius: 3.1
      });

      marinaDynGroup.traverse(o => {
        o.userData.dynamic = true;
        o.userData.noBatch = true;
      });
      worldGroup.add(marinaDynGroup);
      W.marinaDynGroup = marinaDynGroup;

      W.marinaAnimate = function (dt, elapsed) {
        const isCruising = Boolean(LS.runtime && LS.runtime.swanBoatRide);
        if (!isCruising) {
          rideSwan.root.position.y = -0.14 + Math.sin(elapsed * 1.9) * 0.032;
          rideSwan.root.rotation.z = Math.sin(elapsed * 1.5) * 0.026;
          rideSwan.root.rotation.x = Math.cos(elapsed * 1.7) * 0.020;
          rideSwan.paddleWheel.rotation.x = elapsed * 0.6;
        } else {
          rideSwan.paddleWheel.rotation.x -= (dt || 0.016) * 7.5;
          cruiseWakes.forEach(cw => {
            cw.age += (dt || 0.016) * 0.85;
            if (cw.age >= 1.0) {
              cw.age %= 1.0;
              cw.x = rideSwan.root.position.x - Math.sin(W.swanBoatState.yaw) * 1.45;
              cw.z = rideSwan.root.position.z - Math.cos(W.swanBoatState.yaw) * 1.45;
            }
            cw.mesh.visible = true;
            cw.mesh.position.set(cw.x, -0.11, cw.z);
            const sc = 0.75 + cw.age * 1.65;
            cw.mesh.scale.set(sc, sc, 1);
            cw.mesh.material.opacity = (1.0 - cw.age) * 0.55;
          });
        }
        const rPulse = 0.92 + Math.sin(elapsed * 2.2) * 0.10;
        rideSwan.rippleRing.scale.set(rPulse, rPulse, 1);

        pinkSwan.root.position.y = -0.14 + Math.sin(elapsed * 1.8 + 1.3) * 0.032;
        pinkSwan.root.rotation.z = Math.sin(elapsed * 1.4 + 0.8) * 0.028;
        pinkSwan.paddleWheel.rotation.x = elapsed * 0.45;
        const pPulse = 0.92 + Math.sin(elapsed * 2.1 + 1.1) * 0.10;
        pinkSwan.rippleRing.scale.set(pPulse, pPulse, 1);

        mooredFeluccas.forEach((mf, idx) => {
          mf.mesh.position.y = -0.14 + Math.sin(elapsed * 1.6 + idx * 1.7) * 0.036;
          mf.mesh.rotation.z = Math.sin(elapsed * 1.3 + idx * 1.2) * 0.032;
          mf.mesh.rotation.x = Math.cos(elapsed * 1.5 + idx) * 0.018;
        });

        sailingFeluccas.forEach(sf => {
          const ang = elapsed * sf.speed + sf.phase;
          const nx = sf.cx + Math.sin(ang) * sf.rx;
          const nz = sf.cz + Math.cos(ang) * sf.rz;
          const vx = Math.cos(ang) * sf.rx * sf.speed;
          const vz = -Math.sin(ang) * sf.rz * sf.speed;
          sf.mesh.position.set(nx, -0.14 + Math.sin(elapsed * 1.9 + sf.phase) * 0.035, nz);
          sf.mesh.rotation.y = Math.atan2(vx, vz);
          sf.mesh.rotation.z = Math.sin(elapsed * 1.4 + sf.phase) * 0.035;
        });

        if (W.cornicheTelescopeBarrel) {
          if (LS.runtime && LS.runtime.telescopeView) {
            W.cornicheTelescopeBarrel.rotation.y = LS.runtime.telescopeView.yaw || 0;
            W.cornicheTelescopeBarrel.rotation.x = -(LS.runtime.telescopeView.pitch || -0.05);
          } else {
            W.cornicheTelescopeBarrel.rotation.y = Math.sin(elapsed * 0.35) * 0.28;
            W.cornicheTelescopeBarrel.rotation.x = 0.04;
          }
        }
      };
    })();

    // -----------------------------------------------------------------------
    // 12. SOUTHEAST: MAI & MOSTAFA'S APARTMENTS TOWER
    // -----------------------------------------------------------------------
    (function buildMaiMostafaTower() {
      const mm = D.maiMostafaTower;
      const g = new THREE.Group();
      g.position.set(mm.x, 0, mm.z);
      g.rotation.y = mm.rotY;

      // 5-Story Modern Riverfront Apartment Tower
      const tower = new THREE.Mesh(new THREE.BoxGeometry(14.5, 16.5, 11.2), creamStucco);
      tower.position.y = 8.25; tower.castShadow = true; tower.receiveShadow = true; g.add(tower);
      const base = new THREE.Mesh(new THREE.BoxGeometry(14.9, 3.0, 11.6), sandstoneMat);
      base.position.y = 1.5; g.add(base);

      // Floor-to-ceiling windows & planted balconies across floors 2-5
      [4.2, 7.6, 11.0, 14.4].forEach(by => {
        const winRow = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.1, 11.35), solidGlassMat);
        winRow.position.y = by + 0.3; g.add(winRow);
        const bal = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.24, 12.4), woodDeckMat);
        bal.position.y = by - 0.85; bal.castShadow = true; g.add(bal);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(15.7, 0.68, 12.5), glassMat);
        rail.position.y = by - 0.42; g.add(rail);
      });

      // Green Rooftop Garden Crown
      const roof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.42, 11.6), LS.makeToonMat(0x52a648));
      roof.position.y = 16.7; g.add(roof);

      const mmAwning = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 2.6), LS.makeToonMat(0xe07a5f));
      mmAwning.position.set(0, 3.2, 6.7); g.add(mmAwning);
      const mmSign = new THREE.Mesh(
        new THREE.BoxGeometry(7.8, 1.02, 0.18),
        makeSign("🏙️ MAI & MOSTAFA'S APARTMENTS", '#fff7ed', '#e07a5f', '#7c2d12', 580, 96, 'bold 24px sans-serif')
      );
      mmSign.position.set(0, 4.1, 5.9); g.add(mmSign);

      worldGroup.add(g);
      addObbCol(mm.x, mm.z, mm.rotY, 7.6, 6.0);

      const lobbyW = toWorld(mm.x, mm.z, mm.rotY, 0, -8.2);
      W.zones.push({
        id: 'enter_mai_mostafa',
        label: "Take Elevator to Mai & Mostafa's Home 🏙️🎲",
        pos: new THREE.Vector3(lobbyW.x, 0, lobbyW.z),
        radius: 3.8
      });
    })();

    // -----------------------------------------------------------------------
    // 13. INSTANCED RING & CURVED BOULEVARD TREES, PALMS & LAMPS (<10 calls!)
    // -----------------------------------------------------------------------
    (function buildInstancedFoliageAndLamps() {
      const dm = new THREE.Object3D();
      const rg = R.ring || { x: 0, z: 0, innerRadius: 15.5, outerRadius: 22.5 };
      const ts = R.townSquareCenter;
      const lg = D.lagoonPond;

      // Sample curve points once for fast distance check against all curved roads
      const roadSamples = [];
      builtRoadCurves.forEach(rc => {
        const cnt = Math.max(14, Math.round(rc.curve.getLength() / 2.8));
        for (let i = 0; i <= cnt; i++) {
          const p = rc.curve.getPointAt(i / cnt);
          roadSamples.push({ x: p.x, z: p.z, r: rc.width * 0.5 + 2.6 });
        }
      });

      function isClearSpot(x, z, extraClear) {
        const ex = extraClear || 0;
        const rr = Math.hypot(x - rg.x, z - rg.z);
        if (rr < rg.outerRadius + 2.0 + ex) return false;
        if (Math.hypot(x - ts.x, z - ts.z) < ts.radius + 1.8 + ex) return false;
        if (W.monorailStationWorld && Math.hypot(x - W.monorailStationWorld.x, z - (W.monorailStationWorld.z + 3.2)) < 8.5 + ex) return false;
        if (Math.hypot(x - lg.x, z - lg.z) < 13.8 + ex) return false;
        if (z > RIV.shoreZAt(x) - 6.6) return false;
        if (z < -62 && x < -25) return false; // keep airport apron/runway clear
        if (Math.abs(x - D.galleria.x) < 16.5 && Math.abs(z - D.galleria.z) < 11.5) return false;
        if (Math.abs(x - D.ngsc.x) < 20.0 && Math.abs(z - D.ngsc.z) < 12.0) return false;
        if (D.sunnyOaksSchool && Math.hypot(x - D.sunnyOaksSchool.x, z - D.sunnyOaksSchool.z) < 13.5) return false;
        // Keep entire Cosmo City Piazza, Connecting Promenade, Boutique Terrace & South camera sightline 100% clear!
        if (x > 39.5 && x < 81.5 && z > -46.5 && z < -18.5) return false;
        if (Math.abs(x - D.nanaGedoHouse.x) < 9.5 && Math.abs(z - D.nanaGedoHouse.z) < 8.5) return false;
        if (D.gedoMahmoudHouse && Math.hypot(x - D.gedoMahmoudHouse.x, z - D.gedoMahmoudHouse.z) < 11.5) return false;
        if (D.lagoonPier && Math.hypot(x - D.lagoonPier.x, z - D.lagoonPier.z) < 6.5) return false;
        if (Math.hypot(x - (lg.x + 9.6), z - (lg.z + 7.6)) < 5.0) return false;
        if (Math.abs(x - D.bakeryNorth.x) < 4.5 && Math.abs(z - D.bakeryNorth.z) < 4.5) return false;
        if (Math.abs(x - D.bakerySouth.x) < 4.5 && Math.abs(z - D.bakerySouth.z) < 4.5) return false;
        if (Math.abs(x - D.eatery.x) < 9.0 && Math.abs(z - D.eatery.z) < 6.5) return false;
        if (Math.abs(x - D.yiwan.x) < 9.0 && Math.abs(z - D.yiwan.z) < 6.5) return false;
        if (Math.abs(x - D.libraryMuseum.x) < 8.5 && Math.abs(z - D.libraryMuseum.z) < 6.5) return false;
        for (let i = 0; i < roadSamples.length; i++) {
          const rs = roadSamples[i];
          if (Math.hypot(x - rs.x, z - rs.z) < rs.r + ex) return false;
        }
        return true;
      }

      const treeCoords = [];
      // Ring perimeter accent trees
      for (let a = 0.25; a < Math.PI * 2; a += Math.PI / 6) {
        const tx = Math.cos(a) * (rg.outerRadius + 4.2);
        const tz = Math.sin(a) * (rg.outerRadius + 4.2);
        if (isClearSpot(tx, tz, 0.8)) treeCoords.push([tx, tz]);
      }
      // Flanking trees along radiating curved spline roads
      builtRoadCurves.forEach(rc => {
        if (rc.id === 'south_gate_plaza') return;
        const n = Math.max(3, Math.floor(rc.curve.getLength() / 11.5));
        for (let k = 1; k < n; k++) {
          const u = k / n;
          const p = rc.curve.getPointAt(u);
          const t = rc.curve.getTangentAt(u);
          const nx = -t.z, nz = t.x;
          const off = rc.width * 0.5 + 3.8;
          [-off, off].forEach(side => {
            const tx = p.x + nx * side;
            const tz = p.z + nz * side;
            if (isClearSpot(tx, tz, 0.4)) treeCoords.push([tx, tz]);
          });
        }
      });
      // Framing trees around Town Square, behind Cosmo/Boutique & East Community Park
      [[14, -52], [-15, -50], [16, -28], [-15, -28], [41, -48], [66, -47], [83, -34], [62, 3], [88, 8], [86, 26], [64, 30]].forEach(p => {
        if (isClearSpot(p[0], p[1], 0.2)) treeCoords.push(p);
      });

      function mergeGeos(geos) {
        const nonIdx = geos.map(g => (g.index ? g.toNonIndexed() : g));
        let totalVerts = 0;
        nonIdx.forEach(g => { totalVerts += g.attributes.position.count; });
        const pos = new Float32Array(totalVerts * 3);
        const norm = new Float32Array(totalVerts * 3);
        let off = 0;
        nonIdx.forEach(g => {
          pos.set(g.attributes.position.array, off);
          if (g.attributes.normal) norm.set(g.attributes.normal.array, off);
          off += g.attributes.position.array.length;
        });
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
        return merged;
      }

      // v2 TREE UPGRADE: fuller, more natural hometown trees (instanced, shared geometry & materials).
      //  - Broadleaf: root-flared trunk + 3 forked limbs, 3 stacked canopy clusters (main + crown + side clump)
      //    with per-layer colour variation, random yaw / lean / size, and wind sway from the shared canopy material.
      //  - Conifer: ~1 in 4 trees is a layered 4-tier evergreen for silhouette variety.
      const rndT = (function () { let s = 20261215; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
      const trunkParts = [];
      const tBase = new THREE.CylinderGeometry(0.17, 0.36, 3.0, 8); tBase.translate(0, 1.5, 0); trunkParts.push(tBase);
      for (let k = 0; k < 4; k++) {
        const root = new THREE.CylinderGeometry(0.07, 0.20, 0.8, 6);
        root.translate(0, 0.4, 0); root.rotateZ(-1.15); root.translate(0.10, 0.10, 0); root.rotateY(k * Math.PI / 2 + 0.45);
        trunkParts.push(root);
      }
      for (let k = 0; k < 3; k++) {
        const limb = new THREE.CylinderGeometry(0.06, 0.15, 1.5, 6);
        limb.translate(0, 0.75, 0); limb.rotateZ(-0.62 - k * 0.07); limb.translate(0.04, 2.4 + k * 0.12, 0); limb.rotateY(k * 2.1 + 0.3);
        trunkParts.push(limb);
      }
      const trunkGeo = mergeGeos(trunkParts);
      // Evergreens get a plain short trunk (no forked limbs poking through the cones)
      const coniTrunkGeo = (function () { const g = new THREE.CylinderGeometry(0.16, 0.30, 2.0, 7); g.translate(0, 1.0, 0); return mergeGeos([g]); })();

      const fCfgT = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.foliage) || {};
      const cSunT = new THREE.Color(fCfgT.sunTop || 0xc9eb63);
      const cMidT = new THREE.Color(fCfgT.midEmerald || 0x4aa84b);
      const cShdT = new THREE.Color(fCfgT.shadeTeal || 0x276a5c);
      // Small faceted leaf cluster (3-4 lobes) with baked 3-tone cel vertex colours, used for crown & side clumps
      function makeClusterGeo(lobes) {
        const parts = [];
        const tc = new THREE.Color();
        lobes.forEach((L, li) => {
          const raw = new THREE.IcosahedronGeometry(L[3], 1);
          const g = raw.index ? raw.toNonIndexed() : raw;
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const tuft = 1.0 + 0.10 * Math.sin(p.getX(i) * 3.7 + li * 2.3) * Math.cos(p.getZ(i) * 3.5 - p.getY(i) * 2.4);
            let vy = p.getY(i) * 0.82 * tuft; if (vy < 0) vy *= 0.8;
            p.setXYZ(i, p.getX(i) * 1.15 * tuft, vy, p.getZ(i) * 1.12 * tuft);
          }
          g.translate(L[0], L[1], L[2]);
          g.computeVertexNormals();
          const n = g.attributes.normal, pp = g.attributes.position;
          const cols = new Float32Array(pp.count * 3);
          for (let i = 0; i < pp.count; i++) {
            const score = n.getY(i) * 0.6 + (pp.getY(i) - 2.4) * 0.22 + L[4];
            if (score > 0.22) tc.copy(cMidT).lerp(cSunT, Math.min(1, 0.4 + (score - 0.22) * 1.3));
            else if (score < -0.10) tc.copy(cMidT).lerp(cShdT, Math.min(1, 0.4 + (-0.10 - score) * 1.3));
            else tc.copy(cMidT);
            cols[i * 3] = tc.r; cols[i * 3 + 1] = tc.g; cols[i * 3 + 2] = tc.b;
          }
          g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
          parts.push(g);
        });
        let tv = 0; parts.forEach(g => { tv += g.attributes.position.count; });
        const P = new Float32Array(tv * 3), N = new Float32Array(tv * 3), C = new Float32Array(tv * 3);
        let off = 0;
        parts.forEach(g => { P.set(g.attributes.position.array, off); N.set(g.attributes.normal.array, off); C.set(g.attributes.color.array, off); off += g.attributes.position.array.length; g.dispose(); });
        const m = new THREE.BufferGeometry();
        m.setAttribute('position', new THREE.BufferAttribute(P, 3));
        m.setAttribute('normal', new THREE.BufferAttribute(N, 3));
        m.setAttribute('color', new THREE.BufferAttribute(C, 3));
        return m;
      }
      // [x, y, z, radius, tone-bias]
      const crownGeo = makeClusterGeo([[0, 3.9, 0, 1.15, 0.2], [-0.7, 3.3, 0.5, 0.9, 0.05], [0.65, 3.4, -0.45, 0.95, 0.1]]);
      const clumpGeo = makeClusterGeo([[0, 3.0, 0, 1.0, 0.0], [0.8, 2.7, 0.3, 0.8, -0.1], [-0.6, 3.3, -0.4, 0.85, 0.12]]);

      // Layered evergreen: 4 stacked faceted cones with light-to-dark cel colouring
      const coniGeo = (function () {
        const tiers = [[1.75, 1.6, 1.7], [1.5, 1.5, 2.45], [1.25, 1.45, 3.2], [0.95, 1.4, 3.95], [0.6, 1.35, 4.7]];
        const parts = [];
        const tc = new THREE.Color();
        const dark = new THREE.Color(0x1c4f38), mid = new THREE.Color(0x2c7a45), lite = new THREE.Color(0x6aa94c);
        tiers.forEach((T, ti) => {
          const raw = new THREE.ConeGeometry(T[0], T[1], 10, 1, false);
          const g = raw.toNonIndexed();
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const jx = 1 + 0.08 * Math.sin(p.getX(i) * 5.1 + ti * 1.7 + p.getZ(i) * 3.3);
            p.setXYZ(i, p.getX(i) * jx, p.getY(i), p.getZ(i) * jx);
          }
          g.translate(0, T[2], 0);
          g.computeVertexNormals();
          const pp = g.attributes.position, n = g.attributes.normal;
          const cols = new Float32Array(pp.count * 3);
          for (let i = 0; i < pp.count; i++) {
            const hh = (pp.getY(i) - (T[2] - T[1] * 0.5)) / T[1];
            tc.copy(dark).lerp(mid, Math.min(1, hh * 0.8 + 0.2 * ti / 4)).lerp(lite, Math.max(0, n.getY(i)) * 0.18 + ti * 0.04);
            cols[i * 3] = tc.r; cols[i * 3 + 1] = tc.g; cols[i * 3 + 2] = tc.b;
          }
          g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
          parts.push(g);
        });
        let tv = 0; parts.forEach(g => { tv += g.attributes.position.count; });
        const P = new Float32Array(tv * 3), N = new Float32Array(tv * 3), C = new Float32Array(tv * 3);
        let off = 0;
        parts.forEach(g => { P.set(g.attributes.position.array, off); N.set(g.attributes.normal.array, off); C.set(g.attributes.color.array, off); off += g.attributes.position.array.length; g.dispose(); });
        const m = new THREE.BufferGeometry();
        m.setAttribute('position', new THREE.BufferAttribute(P, 3));
        m.setAttribute('normal', new THREE.BufferAttribute(N, 3));
        m.setAttribute('color', new THREE.BufferAttribute(C, 3));
        return m;
      })();

      const wAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.foliageAmp) || 0.10;
      const canopyGeo = (LS.ghibli && LS.ghibli.createMultiLobeCanopyGeo)
        ? LS.ghibli.createMultiLobeCanopyGeo()
        : new THREE.IcosahedronGeometry(1.8, 1);
      const canopyMat = (LS.ghibli && LS.ghibli.createGhibliMat)
        ? LS.ghibli.createGhibliMat(0xffffff, { vertexColors: true, windSway: wAmp })
        : LS.makeToonMat(0xffffff, { vertexColors: true });
      const qIdT = (LS.ghibli && LS.ghibli.getQualityConfig && LS.ghibli.getQualityConfig().id) || 'high';
      const useClump = qIdT !== 'lite';

      // Decide species + per-tree transforms once (deterministic)
      const treeInfo = treeCoords.map((pt, i) => {
        const conifer = rndT() < 0.24;
        const s = 0.82 + rndT() * 0.52;
        return { pt: pt, conifer: conifer, s: s, sy: 0.9 + rndT() * 0.26, yaw: rndT() * Math.PI * 2,
          tx: (rndT() - 0.5) * 0.09, tz: (rndT() - 0.5) * 0.09, side: rndT() < 0.5 ? -1 : 1, r1: rndT(), r2: rndT(), r3: rndT() };
      });
      const nBroad = treeInfo.filter(t => !t.conifer).length;
      const nConi = treeInfo.length - nBroad;

      const trunkIM = new THREE.InstancedMesh(trunkGeo, pierRailMat, Math.max(1, nBroad));
      const coniTrunkIM = new THREE.InstancedMesh(coniTrunkGeo, pierRailMat, Math.max(1, nConi));
      const canopyIM = new THREE.InstancedMesh(canopyGeo, canopyMat, Math.max(1, nBroad));
      const crownIM = new THREE.InstancedMesh(crownGeo, canopyMat, Math.max(1, nBroad));
      const clumpIM = new THREE.InstancedMesh(clumpGeo, canopyMat, Math.max(1, useClump ? nBroad : 1));
      const coniIM = new THREE.InstancedMesh(coniGeo, canopyMat, Math.max(1, nConi));
      trunkIM.castShadow = true; trunkIM.receiveShadow = true;
      coniTrunkIM.castShadow = true; coniTrunkIM.receiveShadow = true;
      canopyIM.castShadow = true; canopyIM.receiveShadow = true;
      crownIM.castShadow = false; crownIM.receiveShadow = true;
      clumpIM.castShadow = false; clumpIM.receiveShadow = true;
      coniIM.castShadow = true; coniIM.receiveShadow = true;
      const col = new THREE.Color();
      const mBase = new THREE.Matrix4(), mSub = new THREE.Matrix4(), mOut = new THREE.Matrix4();
      const qT = new THREE.Quaternion(), eT = new THREE.Euler(), vP = new THREE.Vector3(), vS = new THREE.Vector3(), vO = new THREE.Vector3();
      // Colour variety per layer (multiplies the baked lime / emerald / teal vertex colours)
      const mainTints = [0xffffff, 0xf4ffe6, 0xe8fad8, 0xf7ffd0, 0xdff5e4, 0xfffbe0];
      const crownTints = [0xfffbd0, 0xf2ffc0, 0xffffff, 0xf7ffd8];
      const clumpTints = [0xcfe8c8, 0xc4ddc0, 0xd9efc9, 0xe2f2c4];
      const coniTints = [0xffffff, 0xeaf6e8, 0xf6ffe6];
      const trunkTints = [0xffffff, 0xe9dccb, 0xd8c6b0, 0xf3e8d8];
      let ib = 0, ic = 0;
      treeInfo.forEach((T, i) => {
        const pt = T.pt, s = T.s;
        eT.set(T.tx, T.yaw, T.tz);
        qT.setFromEuler(eT);
        vP.set(pt[0], 0, pt[1]);
        vS.set(s, s * T.sy, s);
        mBase.compose(vP, qT, vS);
        if (T.conifer) {
          coniTrunkIM.setMatrixAt(ic, mBase);
          col.setHex(trunkTints[i % trunkTints.length]);
          coniTrunkIM.setColorAt(ic, col);
          coniIM.setMatrixAt(ic, mBase);
          col.setHex(coniTints[i % coniTints.length]);
          coniIM.setColorAt(ic, col);
          ic++;
        } else {
          trunkIM.setMatrixAt(ib, mBase);
          col.setHex(trunkTints[i % trunkTints.length]);
          trunkIM.setColorAt(ib, col);
          canopyIM.setMatrixAt(ib, mBase);
          col.setHex(mainTints[(i * 5 + 1) % mainTints.length]);
          canopyIM.setColorAt(ib, col);
          // crown cluster: slightly off-centre, rotated, smaller & sunnier
          const ks = 0.92 + T.r1 * 0.3;
          mSub.compose(vO.set(0.35 * T.side, 0.15 + T.r2 * 0.3, -0.25), qT.setFromEuler(eT.set(0, 1.3 + T.r1 * 2, 0)), vS.set(ks, ks, ks));
          mOut.multiplyMatrices(mBase, mSub);
          crownIM.setMatrixAt(ib, mOut);
          col.setHex(crownTints[(i * 3) % crownTints.length]);
          crownIM.setColorAt(ib, col);
          if (useClump) {
            const cs = 0.9 + T.r3 * 0.35;
            mSub.compose(vO.set(-1.55 * T.side, -0.25 + T.r2 * 0.3, 0.85 - T.r1 * 1.4), qT.setFromEuler(eT.set(0, 3.1 + T.r3 * 2, 0)), vS.set(cs, cs, cs));
            mOut.multiplyMatrices(mBase, mSub);
            clumpIM.setMatrixAt(ib, mOut);
            col.setHex(clumpTints[(i * 7) % clumpTints.length]);
            clumpIM.setColorAt(ib, col);
          }
          ib++;
        }
        addPropShadow(pt[0], 0.036, pt[1], 2.75 * s, 2.75 * s, 0);
        addCircleCol(pt[0], pt[1], 0.55 * s);
      });
      [trunkIM, coniTrunkIM, canopyIM, crownIM, clumpIM, coniIM].forEach(im => {
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      });
      trunkIM.count = nBroad; coniTrunkIM.count = nConi; canopyIM.count = nBroad; crownIM.count = nBroad; clumpIM.count = useClump ? nBroad : 0; coniIM.count = nConi;
      worldGroup.add(trunkIM);
      worldGroup.add(coniTrunkIM);
      worldGroup.add(canopyIM);
      worldGroup.add(crownIM);
      if (useClump) worldGroup.add(clumpIM);
      worldGroup.add(coniIM);

      // Curved Riverfront Corniche Palm Trees (arched two-segment fronds + wind sway + trunk contact shadows!)
      const palmXs = [];
      for (let px = -84; px <= 84; px += 9.5) {
        if (px > -12 && px < 16) continue; // keep Galleria South facade open
        palmXs.push(px);
      }
      const pTrunkGeo = new THREE.CylinderGeometry(0.15, 0.30, 4.9, 7);
      pTrunkGeo.translate(0, 2.45, 0);
      const frondParts = [];
      for (let f = 0; f < 8; f++) {
        const a = (f / 8) * Math.PI * 2;
        const fr1 = new THREE.BoxGeometry(0.46, 0.06, 1.35);
        fr1.translate(0, 0, 0.65);
        fr1.rotateX(0.18);
        fr1.rotateY(a);
        fr1.translate(0, 4.95, 0);
        const fr2 = new THREE.BoxGeometry(0.32, 0.05, 1.20);
        fr2.translate(0, 0, 0.58);
        fr2.rotateX(0.56);
        fr2.translate(0, -0.22, 1.24);
        fr2.rotateY(a);
        fr2.translate(0, 4.95, 0);
        frondParts.push(fr1, fr2);
      }
      const pCrownGeo = mergeGeos(frondParts);
      const palmTrunkIM = new THREE.InstancedMesh(pTrunkGeo, pierPlankMat, palmXs.length);
      const palmCrownIM = new THREE.InstancedMesh(pCrownGeo, LS.makeToonMat(0x52ad4c, { windSway: wAmp * 0.9 }), palmXs.length);
      palmTrunkIM.castShadow = true; palmCrownIM.castShadow = true;
      palmXs.forEach((px, i) => {
        const pz = RIV.shoreZAt(px) - 7.0;
        dm.position.set(px, 0, pz);
        dm.rotation.set(0, i * 1.1, 0);
        dm.scale.set(1, 0.92 + (i % 3) * 0.1, 1);
        dm.updateMatrix();
        palmTrunkIM.setMatrixAt(i, dm.matrix);
        palmCrownIM.setMatrixAt(i, dm.matrix);
        addPropShadow(px, 0.036, pz, 2.0, 2.0, 0);
        addCircleCol(px, pz, 0.42);
      });
      palmTrunkIM.instanceMatrix.needsUpdate = true;
      palmCrownIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(palmTrunkIM);
      worldGroup.add(palmCrownIM);

      // Instanced Street Lamps lining Circular Ring, Curved Spokes & Curved Corniche
      const lampPts = [];
      for (let lx = -78; lx <= 78; lx += 16) lampPts.push([lx, RIV.shoreZAt(lx) - 1.5]);
      for (let a = 0.4; a < Math.PI * 2; a += Math.PI / 4) {
        const lx = Math.cos(a) * (rg.outerRadius + 1.4);
        const lz = Math.sin(a) * (rg.outerRadius + 1.4);
        lampPts.push([lx, lz]);
      }
      builtRoadCurves.forEach(rc => {
        if (rc.id === 'south_gate_plaza' || rc.id === 'east_lagoon_loop') return;
        const p = rc.curve.getPointAt(0.55);
        const t = rc.curve.getTangentAt(0.55);
        const off = rc.width * 0.5 + 1.3;
        const lx = p.x - t.z * off, lz = p.z + t.x * off;
        if (D.lagoonPier && Math.hypot(lx - D.lagoonPier.x, lz - D.lagoonPier.z) < 7.0) return;
        if (D.lagoonPond && Math.hypot(lx - D.lagoonPond.x, lz - D.lagoonPond.z) < 13.5) return;
        lampPts.push([lx, lz]);
      });

      const lpPoleGeo = new THREE.CylinderGeometry(0.06, 0.11, 3.6, 7);
      lpPoleGeo.translate(0, 1.8, 0);
      const lpGlobeGeo = new THREE.SphereGeometry(0.24, 8, 6);
      lpGlobeGeo.translate(0, 3.8, 0);
      const lpPoleIM = new THREE.InstancedMesh(lpPoleGeo, steelMat, lampPts.length);
      const lpGlobeIM = new THREE.InstancedMesh(lpGlobeGeo, LS.makeEmissiveMat(0xfff4cf, 0xffd57a, 0.85), lampPts.length);
      lampPts.forEach((pt, i) => {
        dm.position.set(pt[0], 0, pt[1]);
        dm.rotation.set(0, 0, 0);
        dm.scale.set(1, 1, 1);
        dm.updateMatrix();
        lpPoleIM.setMatrixAt(i, dm.matrix);
        lpGlobeIM.setMatrixAt(i, dm.matrix);
        addPropShadow(pt[0], 0.036, pt[1], 0.85, 0.85, 0);
      });
      lpPoleIM.instanceMatrix.needsUpdate = true;
      lpGlobeIM.instanceMatrix.needsUpdate = true;
      worldGroup.add(lpPoleIM);
      worldGroup.add(lpGlobeIM);

      // 1-Draw-Call Instanced Wildflower & Clover Blossoms across Lawns, Lagoon Banks & Community Park!
      const flowerSpots = [];
      let fSeed = 733;
      const frnd = () => { fSeed = (fSeed * 16807) % 2147483647; return (fSeed - 1) / 2147483646; };
      for (let fi = 0; fi < 460; fi++) {
        // Concentrate wildflowers across East Lagoon meadow, Community Park lawn, and neighborhood verges!
        const zonePick = fi % 3;
        let fx, fz;
        if (zonePick === 0) {
          fx = 24 + frnd() * 64;
          fz = -4 + frnd() * 36;
        } else {
          fx = -88 + frnd() * 176;
          fz = -78 + frnd() * 124;
        }
        if (Math.hypot(fx - lg.x, fz - lg.z) < 12.6) continue;
        if (D.lagoonPier && Math.hypot(fx - D.lagoonPier.x, fz - D.lagoonPier.z) < 5.5) continue;
        if (!isClearSpot(fx, fz, -0.6)) continue;
        const inPark = D.communityPark && Math.hypot(fx - D.communityPark.x, fz - D.communityPark.z) < 10.5;
        flowerSpots.push([fx, inPark ? 0.085 : 0.02, fz, 0.75 + frnd() * 0.65, frnd() * 6.28]);
      }
      if (flowerSpots.length) {
        const flGeo = new THREE.ConeGeometry(0.11, 0.14, 5);
        flGeo.rotateX(Math.PI);
        flGeo.translate(0, 0.14, 0);
        const flIM = new THREE.InstancedMesh(flGeo, LS.makeToonMat(0xffffff, { windSway: wAmp * 0.7 }), flowerSpots.length);
        const flPalette = [0xfffbeb, 0xfde047, 0xff9ec4, 0xffffff, 0x93c5fd];
        flowerSpots.forEach((fp, idx) => {
          dm.position.set(fp[0], fp[1], fp[2]);
          dm.rotation.set(0, fp[4], 0);
          dm.scale.set(fp[3], fp[3], fp[3]);
          dm.updateMatrix();
          flIM.setMatrixAt(idx, dm.matrix);
          col.setHex(flPalette[idx % flPalette.length]);
          flIM.setColorAt(idx, col);
        });
        flIM.instanceMatrix.needsUpdate = true;
        if (flIM.instanceColor) flIM.instanceColor.needsUpdate = true;
        worldGroup.add(flIM);
      }

      // 1-Draw-Call Instanced Grounded Contact Shadow Decals under Trees, Palms, Pier Bench, Rocks, Carts & Lamps!
      if (propContactShadows.length && LS.createContactShadowTexture) {
        const shGeo = new THREE.PlaneGeometry(1, 1);
        shGeo.rotateX(-Math.PI / 2);
        const csCfg = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.contactShadow) || {};
        const shMat = new THREE.MeshBasicMaterial({
          map: LS.createContactShadowTexture(),
          transparent: true,
          opacity: csCfg.propOpacity !== undefined ? csCfg.propOpacity : 0.44,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3
        });
        const shIM = new THREE.InstancedMesh(shGeo, shMat, propContactShadows.length);
        shIM.renderOrder = 1;
        propContactShadows.forEach((ps, idx) => {
          const sy = ps[1] < 0.09 ? Math.max(ps[1], 0.072) : ps[1];
          dm.position.set(ps[0], sy, ps[2]);
          dm.rotation.set(0, ps[5] || 0, 0);
          dm.scale.set(ps[3], 1, ps[4]);
          dm.updateMatrix();
          shIM.setMatrixAt(idx, dm.matrix);
        });
        shIM.instanceMatrix.needsUpdate = true;
        worldGroup.add(shIM);
      }
    })();
  };
})(window.LailaSalma);
