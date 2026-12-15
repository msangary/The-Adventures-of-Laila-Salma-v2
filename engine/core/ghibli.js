window.LailaSalma = window.LailaSalma || {};

(function (LS) {
  let ghibliRampTex = null;

  function isTouchOrPhone() {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const narrow = window.innerWidth <= 920;
    const ua = (navigator && navigator.userAgent) ? navigator.userAgent : '';
    return coarse || narrow || /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  }

  const QUALITY_PRESETS = {
    high: {
      id: 'high',
      label: '✨ High',
      maxDpr: 2.0,
      shadowSize: 2048,
      grassScale: 1.0,
      usePost: true,
      useBloom: true
    },
    balanced: {
      id: 'balanced',
      label: '⚖️ Balanced',
      maxDpr: 1.5,
      shadowSize: 1024,
      grassScale: 0.45,
      usePost: true,
      useBloom: false
    },
    lite: {
      id: 'lite',
      label: '⚡ Lite',
      maxDpr: 1.15,
      shadowSize: 512,
      grassScale: 0.0,
      usePost: false,
      useBloom: false
    }
  };

  function getToonRamp() {
    if (ghibliRampTex) return ghibliRampTex;
    // Pure Studio Ghibli 3-Band Painterly Watercolor Cel Ramp (calibrated for sunIntensity ~2.2 + ACESFilmic):
    // Band 1: Cool teal-slate shadow | Band 2: Vibrant daylight midtone | Band 3: Warm cream sunlit highlight
    const data = new Uint8Array([
      56,  72, 104, 255,
      56,  72, 104, 255,
      116, 126, 136, 255,
      116, 126, 136, 255,
      166, 163, 154, 255,
      166, 163, 154, 255
    ]);
    const tex = new THREE.DataTexture(data, 6, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    ghibliRampTex = tex;
    return tex;
  }

  // --------------------------------------------------------------------------
  // PROCEDURAL MICRO-DETAIL NORMAL & ROUGHNESS MAPS (Stone, Wood, Roof, Grass, Stucco)
  // Generates true tangent-space normal maps via Sobel heightfield gradients +
  // matching roughness maps so surfaces catch directional sunlight organically!
  // --------------------------------------------------------------------------
  const microDetailCache = {};

  function getMicroDetailMaps(kind, repX, repY) {
    const k = kind || 'stucco';
    const cacheKey = k + '_' + (repX || 1) + '_' + (repY || 1);
    if (microDetailCache[cacheKey]) return microDetailCache[cacheKey];

    const size = 256;
    const hBuf = new Float32Array(size * size);
    const rCanvas = document.createElement('canvas');
    rCanvas.width = size; rCanvas.height = size;
    const rCtx = rCanvas.getContext('2d');
    const rImg = rCtx.createImageData(size, size);

    const nCanvas = document.createElement('canvas');
    nCanvas.width = size; nCanvas.height = size;
    const nCtx = nCanvas.getContext('2d');
    const nImg = nCtx.createImageData(size, size);

    function hash2(x, y) {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    }

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = x / size, v = y / size;
        let h = 0.5;
        let rough = 0.82;
        if (k === 'stone') {
          const gx = (x % 64) / 64, gy = (y % 48) / 48;
          const mortar = (gx < 0.07 || gy < 0.09) ? -0.35 : 0.0;
          const grain = (hash2(x >> 1, y >> 1) - 0.5) * 0.24 + Math.sin(u * 25.13) * Math.cos(v * 25.13) * 0.10;
          h = 0.55 + mortar + grain;
          rough = mortar < 0 ? 0.94 : (0.72 + (hash2(x >> 2, y >> 2) - 0.5) * 0.16);
        } else if (k === 'wood') {
          const plank = (y % 42) < 2 ? -0.38 : 0.0;
          const fiber = Math.sin(v * 110.0 + Math.sin(u * 18.8) * 2.2) * 0.14 + (hash2(x >> 2, y) - 0.5) * 0.10;
          h = 0.52 + plank + fiber;
          rough = plank < 0 ? 0.92 : (0.54 + Math.sin(v * 50.0) * 0.10);
        } else if (k === 'roof') {
          const row = Math.floor(y / 32);
          const ox = ((x + (row % 2) * 24) % 48) / 48;
          const oy = (y % 32) / 32;
          const arch = Math.sin(ox * Math.PI) * 0.34;
          const lip = oy > 0.86 ? -0.32 : (oy * 0.22);
          h = 0.42 + arch + lip + (hash2(x >> 2, y >> 2) - 0.5) * 0.08;
          rough = 0.68 + (1.0 - arch) * 0.16;
        } else if (k === 'grass') {
          const blade = Math.sin(u * 188.0 + Math.sin(v * 32.0) * 1.4) * 0.22 + (hash2(x >> 1, y >> 2) - 0.5) * 0.24;
          h = 0.5 + blade;
          rough = 0.78 + (hash2(x >> 2, y >> 2) - 0.5) * 0.14;
        } else {
          // Warm matte plaster / stucco trowel relief
          const trowel = Math.sin(u * 31.4 + v * 18.8) * 0.11 + Math.cos(u * 18.8 - v * 25.1) * 0.09;
          h = 0.5 + trowel + (hash2(x >> 1, y >> 1) - 0.5) * 0.12;
          rough = 0.86 + (hash2(x >> 2, y >> 2) - 0.5) * 0.08;
        }
        hBuf[y * size + x] = h;
        const rv = Math.max(0, Math.min(255, Math.round(rough * 255)));
        const idx = (y * size + x) * 4;
        rImg.data[idx] = rv; rImg.data[idx + 1] = rv; rImg.data[idx + 2] = rv; rImg.data[idx + 3] = 255;
      }
    }

    // Sobel tangent-space normal conversion
    const strength = k === 'stucco' ? 1.8 : (k === 'roof' ? 3.2 : 2.6);
    for (let y = 0; y < size; y++) {
      const ym = (y - 1 + size) % size, yp = (y + 1) % size;
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size, xp = (x + 1) % size;
        const dx = (hBuf[y * size + xp] - hBuf[y * size + xm]) * strength;
        const dy = (hBuf[yp * size + x] - hBuf[ym * size + x]) * strength;
        let nx = -dx, ny = -dy, nz = 1.0;
        const inv = 1.0 / Math.hypot(nx, ny, nz);
        nx *= inv; ny *= inv; nz *= inv;
        const idx = (y * size + x) * 4;
        nImg.data[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
        nImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        nImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        nImg.data[idx + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    const normalMap = new THREE.CanvasTexture(nCanvas);
    normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
    normalMap.repeat.set(repX || 1, repY || 1);
    normalMap.encoding = THREE.LinearEncoding;

    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(repX || 1, repY || 1);
    roughnessMap.encoding = THREE.LinearEncoding;

    const pack = { normalMap, roughnessMap };
    microDetailCache[cacheKey] = pack;
    return pack;
  }

  // Patch any MeshStandardMaterial / MeshToonMaterial with BOTW Rim Light and/or shared uTime Wind Sway!
  function applyStylizedShader(mat, opts) {
    const cfg = opts || {};
    const useRim = !!cfg.rimLight;
    const windAmp = Number(cfg.windSway) || 0;
    if (!useRim && windAmp <= 0) return mat;

    const gCfg = LS.GRAPHICS_CONFIG || {};
    const rimPower = (gCfg.shader && gCfg.shader.rimPower) || 2.75;
    const rimScale = cfg.rimStrength !== undefined ? cfg.rimStrength : ((gCfg.shader && gCfg.shader.rimStrength) || 0.32);
    const windSpeed = (gCfg.wind && gCfg.wind.speed) || 1.45;
    const keyTag = 'ls_stylized_' + (useRim ? 'r1_' : 'r0_') + windAmp.toFixed(3);

    mat.userData = mat.userData || {};
    mat.userData.hasCustomShader = true;
    mat.customProgramCacheKey = function () { return keyTag; };
    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uGhibliTime = GLOBAL.uTime;
      shader.uniforms.uGhibliRimCol = GLOBAL.uRimCol;
      shader.uniforms.uGhibliRimStr = { value: rimScale };
      shader.uniforms.uGhibliWindSpeed = { value: windSpeed };
      shader.uniforms.uGhibliWindAmp = { value: windAmp };

      if (windAmp > 0) {
        shader.vertexShader = 'uniform float uGhibliTime;\nuniform float uGhibliWindSpeed;\nuniform float uGhibliWindAmp;\n' + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
          '#include <begin_vertex>',
          [
            '#include <begin_vertex>',
            'float lsH = max(0.0, position.y);',
            'vec3 lsWPos = (modelMatrix * vec4(position, 1.0)).xyz;',
            '#ifdef USE_INSTANCING',
            '  lsWPos = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;',
            '#endif',
            'float lsPhase = uGhibliTime * uGhibliWindSpeed + lsWPos.x * 0.42 + lsWPos.z * 0.36;',
            'float lsBend = min(1.8, lsH * 0.45) * uGhibliWindAmp;',
            'transformed.x += (sin(lsPhase) + 0.35 * sin(lsPhase * 2.1)) * lsBend;',
            'transformed.z += cos(lsPhase * 0.85) * lsBend * 0.55;'
          ].join('\n')
        );
      }

      if (useRim) {
        shader.fragmentShader = 'uniform vec3 uGhibliRimCol;\nuniform float uGhibliRimStr;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          [
            'vec3 lsViewDir = normalize(vViewPosition);',
            'float lsRim = pow(1.0 - clamp(abs(dot(normalize(normal), lsViewDir)), 0.0, 1.0), ' + rimPower.toFixed(2) + ');',
            'gl_FragColor.rgb += uGhibliRimCol * lsRim * uGhibliRimStr;',
            '#include <dithering_fragment>'
          ].join('\n')
        );
      }
    };
    mat.needsUpdate = true;
    return mat;
  }

  function createGhibliMat(color, opts) {
    const raw = Object.assign({ color: color !== undefined ? color : 0xffffff }, opts || {});
    const gCfg = LS.GRAPHICS_CONFIG || {};
    const shCfg = gCfg.shader || {};
    const useSRGB = !gCfg.renderer || gCfg.renderer.outputSRGB !== false;

    if (raw.map && useSRGB && raw.map.encoding !== THREE.sRGBEncoding) {
      raw.map.encoding = THREE.sRGBEncoding;
    }

    const inferredMicro = raw.microKind || (raw.map && raw.map.userData && raw.map.userData.microKind) || null;
    let micro = null;
    if (inferredMicro && !raw.alphaTest) {
      const mRepX = raw.microRepX || (raw.map && raw.map.repeat ? Math.max(1, raw.map.repeat.x) : 2);
      const mRepY = raw.microRepY || (raw.map && raw.map.repeat ? Math.max(1, raw.map.repeat.y) : 2);
      micro = getMicroDetailMaps(inferredMicro, mRepX, mRepY);
    }

    const wantStandard = Boolean(raw.standard || raw.roughness !== undefined || raw.metalness !== undefined || micro);
    if (wantStandard) {
      let defRough = shCfg.matteRoughness || 0.84;
      if (inferredMicro === 'wood') defRough = shCfg.woodRoughness || 0.54;
      else if (inferredMicro === 'roof') defRough = 0.68;
      else if (inferredMicro === 'stone') defRough = 0.80;
      else if (inferredMicro === 'grass') defRough = 0.82;

      const stdCfg = {
        color: raw.color,
        roughness: raw.roughness !== undefined ? raw.roughness : defRough,
        metalness: raw.metalness !== undefined ? raw.metalness : 0.03
      };
      if (raw.map) stdCfg.map = raw.map;
      if (raw.normalMap || (micro && micro.normalMap)) {
        stdCfg.normalMap = raw.normalMap || micro.normalMap;
        const ns = shCfg.microNormalScale !== undefined ? shCfg.microNormalScale : 0.42;
        stdCfg.normalScale = raw.normalScale || new THREE.Vector2(ns, ns);
      } else if (raw.bumpMap) {
        stdCfg.bumpMap = raw.bumpMap;
        stdCfg.bumpScale = raw.bumpScale !== undefined ? raw.bumpScale : 0.028;
      }
      if (raw.roughnessMap || (micro && micro.roughnessMap)) {
        stdCfg.roughnessMap = raw.roughnessMap || micro.roughnessMap;
      }
      if (raw.emissive !== undefined) stdCfg.emissive = raw.emissive;
      if (raw.emissiveIntensity !== undefined) stdCfg.emissiveIntensity = raw.emissiveIntensity;
      if (raw.transparent !== undefined) stdCfg.transparent = raw.transparent;
      if (raw.opacity !== undefined) stdCfg.opacity = raw.opacity;
      if (raw.side !== undefined) stdCfg.side = raw.side;
      if (raw.alphaTest !== undefined) stdCfg.alphaTest = raw.alphaTest;
      if (raw.vertexColors !== undefined) stdCfg.vertexColors = raw.vertexColors;
      if (raw.depthWrite !== undefined) stdCfg.depthWrite = raw.depthWrite;
      const mat = new THREE.MeshStandardMaterial(stdCfg);
      return applyStylizedShader(mat, { rimLight: raw.rimLight, rimStrength: raw.rimStrength, windSway: raw.windSway });
    }

    const cfg = {
      color: raw.color,
      gradientMap: getToonRamp()
    };
    if (raw.map) cfg.map = raw.map;
    if (raw.bumpMap) {
      cfg.bumpMap = raw.bumpMap;
      cfg.bumpScale = raw.bumpScale !== undefined ? raw.bumpScale : 0.035;
    }
    if (raw.normalMap) {
      cfg.normalMap = raw.normalMap;
      cfg.normalScale = raw.normalScale || new THREE.Vector2(0.55, 0.55);
    }
    if (raw.emissive !== undefined) cfg.emissive = raw.emissive;
    if (raw.emissiveIntensity !== undefined) cfg.emissiveIntensity = raw.emissiveIntensity;
    if (raw.transparent !== undefined) cfg.transparent = raw.transparent;
    if (raw.opacity !== undefined) cfg.opacity = raw.opacity;
    if (raw.side !== undefined) cfg.side = raw.side;
    if (raw.alphaTest !== undefined) cfg.alphaTest = raw.alphaTest;
    if (raw.vertexColors !== undefined) cfg.vertexColors = raw.vertexColors;
    if (raw.depthWrite !== undefined) cfg.depthWrite = raw.depthWrite;
    const mat = new THREE.MeshToonMaterial(cfg);
    return applyStylizedShader(mat, { rimLight: raw.rimLight, rimStrength: raw.rimStrength, windSway: raw.windSway });
  }

  let cachedLeafTex = null;
  function getLeafBrushTexture() {
    if (cachedLeafTex) return cachedLeafTex;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dcdcdc';
    ctx.fillRect(0, 0, 256, 256);
    // Soft hand-painted Ghibli leaf brushstroke dapples
    let seed = 4219;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (let i = 0; i < 240; i++) {
      const x = rnd() * 256;
      const y = rnd() * 256;
      const rx = 8 + rnd() * 14;
      const ry = 4 + rnd() * 7;
      const ang = rnd() * Math.PI;
      const tone = rnd();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = tone > 0.62 ? 'rgba(255,255,255,0.42)'
        : (tone < 0.34 ? 'rgba(135,148,132,0.34)' : 'rgba(218,228,214,0.36)');
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    cachedLeafTex = tex;
    return tex;
  }

  let cachedBarkTex = null;
  function getBarkTexture() {
    if (cachedBarkTex) return cachedBarkTex;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d4c3b0';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 10) {
      ctx.strokeStyle = x % 20 === 0 ? 'rgba(84,56,36,0.36)' : 'rgba(255,244,226,0.24)';
      ctx.lineWidth = 3 + (x % 3);
      ctx.beginPath();
      for (let y = 0; y <= 256; y += 16) {
        const xx = x + Math.sin(y * 0.05 + x * 0.2) * 3.5;
        if (y === 0) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
      }
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    cachedBarkTex = tex;
    return tex;
  }

  let cachedPuffGeo = null;
  function getOrganicFoliageGeo() {
    if (cachedPuffGeo) return cachedPuffGeo;
    const geo = new THREE.SphereGeometry(1.0, 14, 11);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const lump = 1.0 + 0.11 * Math.sin(x * 3.8 + y * 2.7) * Math.cos(z * 3.4 - y * 2.2)
                       + 0.06 * Math.cos(x * 6.2 - z * 5.1);
      pos.setXYZ(i, x * lump, y * lump, z * lump);
    }
    geo.computeVertexNormals();
    cachedPuffGeo = geo;
    return geo;
  }

  // Organic Studio Ghibli multi-tone dappled leaf/blossom cluster canopy
  function addLeafClusters(group, centers, opts) {
    const cfg = Object.assign({
      sunHex: 0x8ad662,
      midHex: 0x54a84c,
      shadeHex: 0x35753d,
      castShadow: true,
      receiveShadow: true
    }, opts || {});

    const leafTex = getLeafBrushTexture();
    const sunMat = createGhibliMat(cfg.sunHex, { map: leafTex });
    const midMat = createGhibliMat(cfg.midHex, { map: leafTex });
    const shadeMat = createGhibliMat(cfg.shadeHex, { map: leafTex });
    const puffGeo = getOrganicFoliageGeo();

    (centers || []).forEach((c, idx) => {
      const r = c[3] || 1.0;
      const sx = (c[4] || 1.12) * r;
      const sy = (c[5] || 0.86) * r;
      const sz = (c[6] || 1.08) * r;
      const mat = (c[7] === 'sun' || idx % 3 === 0) ? sunMat
        : ((c[7] === 'shade' || idx % 3 === 2) ? shadeMat : midMat);
      const puff = new THREE.Mesh(puffGeo, mat);
      puff.position.set(c[0], c[1], c[2]);
      puff.scale.set(sx, sy, sz);
      puff.rotation.set(idx * 0.45, idx * 0.85, idx * 0.25);
      puff.castShadow = cfg.castShadow;
      puff.receiveShadow = cfg.receiveShadow;
      group.add(puff);
    });
  }

  const leafCutoutCache = {};
  function getLeafCutoutTexture(style) {
    const key = style || 'leaf';
    if (leafCutoutCache[key]) return leafCutoutCache[key];
    const S = 512;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, S, S);

    const isSakura = key === 'sakura';
    let seed = isSakura ? 9137 : 6311;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    function drawPaintedLeaf(cx, cy, len, wid, ang, fillCol, veinCol) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.55);
      ctx.bezierCurveTo(wid, -len * 0.25, wid * 0.95, len * 0.30, 0, len * 0.55);
      ctx.bezierCurveTo(-wid * 0.95, len * 0.30, -wid, -len * 0.25, 0, -len * 0.55);
      ctx.closePath();
      ctx.fill();
      if (veinCol) {
        ctx.strokeStyle = veinCol;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, -len * 0.42);
        ctx.lineTo(0, len * 0.42);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawSakuraCluster(cx, cy, r, ang, fillCol) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = fillCol;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.52, r * 0.36, r * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(255, 240, 178, 0.85)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3 concentric Miyazaki leaf layers: deep interior -> lush mid -> crisp sunlit rim leaves!
    const total = isSakura ? 34 : 38;
    for (let i = 0; i < total; i++) {
      const layer = i < 12 ? 0 : (i < 26 ? 1 : 2);
      const a = (i / total) * Math.PI * 2 + rnd() * 0.55;
      const rad = (layer === 0 ? (15 + rnd() * 75) : (layer === 1 ? (68 + rnd() * 98) : (120 + rnd() * 78)));
      const lx = S * 0.5 + Math.cos(a) * rad;
      const ly = S * 0.5 + Math.sin(a) * rad;
      if (isSakura) {
        const col = layer === 0 ? '#d8d0d4' : (layer === 1 ? '#f0eaec' : '#ffffff');
        drawSakuraCluster(lx, ly, 36 + rnd() * 24, a + rnd(), col);
      } else {
        const col = layer === 0 ? '#b2b8b0' : (layer === 1 ? '#dcded8' : '#ffffff');
        const vein = layer === 2 ? 'rgba(255,255,255,0.55)' : 'rgba(130,145,128,0.35)';
        const len = 72 + rnd() * 44;
        const wid = 26 + rnd() * 18;
        drawPaintedLeaf(lx, ly, len, wid, a + Math.PI * 0.5 + (rnd() - 0.5) * 0.65, col, vein);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    leafCutoutCache[key] = tex;
    return tex;
  }

  let cachedCrossCardGeo = null;
  function getCrossLeafCardGeo() {
    if (cachedCrossCardGeo) return cachedCrossCardGeo;
    // Two softly intersecting angled leaf-sprig planes so foliage looks rich from EVERY camera angle!
    const p1 = new THREE.PlaneGeometry(1.0, 1.0);
    const p2 = new THREE.PlaneGeometry(1.0, 1.0);
    p2.rotateY(Math.PI * 0.5);
    p2.rotateZ(0.18);
    const pos1 = p1.attributes.position.array;
    const pos2 = p2.attributes.position.array;
    const uv1 = p1.attributes.uv.array;
    const uv2 = p2.attributes.uv.array;
    const norm1 = p1.attributes.normal.array;
    const norm2 = p2.attributes.normal.array;
    const idx1 = p1.index.array;
    const idx2 = p2.index.array;
    const mergedPos = new Float32Array(pos1.length + pos2.length);
    mergedPos.set(pos1, 0); mergedPos.set(pos2, pos1.length);
    const mergedUv = new Float32Array(uv1.length + uv2.length);
    mergedUv.set(uv1, 0); mergedUv.set(uv2, uv1.length);
    const mergedNorm = new Float32Array(norm1.length + norm2.length);
    mergedNorm.set(norm1, 0); mergedNorm.set(norm2, norm1.length);
    const vOff = pos1.length / 3;
    const mergedIdx = new Uint16Array(idx1.length + idx2.length);
    mergedIdx.set(idx1, 0);
    for (let i = 0; i < idx2.length; i++) mergedIdx[idx1.length + i] = idx2[i] + vOff;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(mergedUv, 2));
    geo.setIndex(new THREE.BufferAttribute(mergedIdx, 1));
    cachedCrossCardGeo = geo;
    return geo;
  }

  const leafCardMatCache = {};
  const leafCardGeoCache = {};
  function getLeafCardMat(style, hex) {
    const k = (style || 'leaf') + '_' + hex;
    if (!leafCardMatCache[k]) {
      // Gentle warm sunlit translucency so alpha-cutout Miyazaki leaf silhouettes glow instead of turning gray in shadow!
      leafCardMatCache[k] = createGhibliMat(hex, {
        map: getLeafCutoutTexture(style),
        alphaTest: 0.38,
        side: THREE.DoubleSide,
        emissive: hex,
        emissiveIntensity: 0.14
      });
    }
    return leafCardMatCache[k];
  }

  function addLeafCardShell(group, centers, opts) {
    const cfg = Object.assign({
      sunHex: 0x98e26e,
      midHex: 0x52a84a,
      shadeHex: 0x2d6e36,
      style: 'leaf',
      cardsPerCluster: 4,
      cardScale: 1.38,
      cacheKey: null
    }, opts || {});

    const mats = {
      sun: getLeafCardMat(cfg.style, cfg.sunHex),
      mid: getLeafCardMat(cfg.style, cfg.midHex),
      shade: getLeafCardMat(cfg.style, cfg.shadeHex)
    };

    let builtGeos = cfg.cacheKey ? leafCardGeoCache[cfg.cacheKey] : null;
    if (!builtGeos) {
      const baseGeo = getCrossLeafCardGeo();
      const bPos = baseGeo.attributes.position.array;
      const bNorm = baseGeo.attributes.normal.array;
      const bUv = baseGeo.attributes.uv.array;
      const bIdx = baseGeo.index.array;
      const vCount = bPos.length / 3;

      const buckets = {
        sun: { pos: [], norm: [], uv: [], idx: [], vOff: 0 },
        mid: { pos: [], norm: [], uv: [], idx: [], vOff: 0 },
        shade: { pos: [], norm: [], uv: [], idx: [], vOff: 0 }
      };
      const m4 = new THREE.Matrix4();
      const nMat = new THREE.Matrix3();
      const dummyPos = new THREE.Vector3();
      const dummyScale = new THREE.Vector3();
      const dummyEuler = new THREE.Euler();
      const dummyQuat = new THREE.Quaternion();
      const tv = new THREE.Vector3();

      (centers || []).forEach((c, idx) => {
        const r = c[3] || 1.0;
        const baseTone = (c[7] === 'sun') ? 'sun' : ((c[7] === 'shade') ? 'shade' : 'mid');
        for (let k = 0; k < cfg.cardsPerCluster; k++) {
          const ang = (k / cfg.cardsPerCluster) * Math.PI * 2 + idx * 1.13;
          const lift = (k === 0 ? 0.42 : (k === 1 ? 0.14 : -0.18)) * r;
          const rad = (k === 0 ? 0.18 : 0.64) * r;
          const tone = (k === 0 && baseTone !== 'shade') ? 'sun' : baseTone;
          const bk = buckets[tone];

          dummyPos.set(c[0] + Math.cos(ang) * rad, c[1] + lift, c[2] + Math.sin(ang) * rad);
          const sc = r * cfg.cardScale * (k === 0 ? 1.08 : (k === 1 ? 0.96 : 0.90));
          dummyScale.set(sc, sc * 0.92, sc);
          dummyEuler.set(((idx + k) % 3 - 1) * 0.30, ang + idx * 0.72, (((idx * 3 + k) % 3) - 1) * 0.24);
          dummyQuat.setFromEuler(dummyEuler);
          m4.compose(dummyPos, dummyQuat, dummyScale);
          nMat.getNormalMatrix(m4);

          for (let v = 0; v < vCount; v++) {
            tv.set(bPos[v * 3], bPos[v * 3 + 1], bPos[v * 3 + 2]).applyMatrix4(m4);
            bk.pos.push(tv.x, tv.y, tv.z);
            tv.set(bNorm[v * 3], bNorm[v * 3 + 1], bNorm[v * 3 + 2]).applyMatrix3(nMat).normalize();
            bk.norm.push(tv.x, tv.y, tv.z);
            bk.uv.push(bUv[v * 2], bUv[v * 2 + 1]);
          }
          for (let i = 0; i < bIdx.length; i++) bk.idx.push(bIdx[i] + bk.vOff);
          bk.vOff += vCount;
        }
      });

      builtGeos = {};
      ['shade', 'mid', 'sun'].forEach(tone => {
        const bk = buckets[tone];
        if (bk.pos.length === 0) return;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(bk.pos, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(bk.norm, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(bk.uv, 2));
        geo.setIndex(bk.idx);
        builtGeos[tone] = geo;
      });
      if (cfg.cacheKey) leafCardGeoCache[cfg.cacheKey] = builtGeos;
    }

    ['shade', 'mid', 'sun'].forEach(tone => {
      if (!builtGeos[tone]) return;
      const mesh = new THREE.Mesh(builtGeos[tone], mats[tone]);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      group.add(mesh);
    });
  }

  // =========================================================================
  // NEXT-GEN STUDIO GHIBLI SHARED ASSET LOADER, UNIFORMS, SKIN SHADER & OUTLINES
  // =========================================================================
  const PAINTED_PATHS = {
    sky: 'assets/ghibli_showcase/sky_panorama.jpg',
    cobble: 'assets/ghibli_showcase/stone_cobble.jpg',
    plaster: 'assets/ghibli_showcase/plaster_wall.jpg',
    roof: 'assets/ghibli_showcase/terracotta_roof.jpg',
    meadow: 'assets/ghibli_showcase/meadow_ground.jpg',
    bark: 'assets/ghibli_showcase/bark_ghibli.jpg',
    sakuraBough: 'assets/ghibli_showcase/sakura_bough.png',
    leafBough: 'assets/ghibli_showcase/leaf_bough.png',
    woodFloor: 'assets/ghibli_showcase/wood_floor_ghibli.jpg',
    wovenRug: 'assets/ghibli_showcase/woven_rug_ghibli.jpg',
    pottedLemon: 'assets/ghibli_showcase/potted_lemon.png',
    pottedFlowers: 'assets/ghibli_showcase/potted_flowers.png',
    lailaFace: 'assets/ghibli_showcase/portraits/laila_face.jpg',
    lailaFaceBlink: 'assets/ghibli_showcase/portraits/laila_face_blink.jpg',
    salmaFace: 'assets/ghibli_showcase/portraits/salma_face.jpg',
    salmaFaceBlink: 'assets/ghibli_showcase/portraits/salma_face_blink.jpg',
    momFace: 'assets/ghibli_showcase/portraits/mom_face.jpg',
    momFaceBlink: 'assets/ghibli_showcase/portraits/mom_face_blink.jpg',
    dadFace: 'assets/ghibli_showcase/portraits/dad_face.jpg',
    dadFaceBlink: 'assets/ghibli_showcase/portraits/dad_face_blink.jpg',
    gedoMahmoudFace: 'assets/ghibli_showcase/portraits/gedo_mahmoud_face.jpg',
    gedoMahmoudFaceBlink: 'assets/ghibli_showcase/portraits/gedo_mahmoud_face_blink.jpg',
    nanaOmaimaFace: 'assets/ghibli_showcase/portraits/nana_omaima_face.jpg',
    nanaOmaimaFaceBlink: 'assets/ghibli_showcase/portraits/nana_omaima_face_blink.jpg',
    biboFace: 'assets/ghibli_showcase/portraits/bibo_face.jpg',
    biboFaceBlink: 'assets/ghibli_showcase/portraits/bibo_face_blink.jpg',
    nouziFace: 'assets/ghibli_showcase/portraits/nouzi_face.jpg',
    nouziFaceBlink: 'assets/ghibli_showcase/portraits/nouzi_face_blink.jpg',
    maiFace: 'assets/ghibli_showcase/portraits/mai_face.jpg',
    maiFaceBlink: 'assets/ghibli_showcase/portraits/mai_face_blink.jpg'
  };
  const CLAMP_KEYS = {
    sakuraBough: true, leafBough: true, wovenRug: true,
    pottedLemon: true, pottedFlowers: true,
    lailaFace: true, lailaFaceBlink: true, salmaFace: true, salmaFaceBlink: true,
    momFace: true, momFaceBlink: true, dadFace: true, dadFaceBlink: true,
    gedoMahmoudFace: true, gedoMahmoudFaceBlink: true,
    nanaOmaimaFace: true, nanaOmaimaFaceBlink: true,
    biboFace: true, biboFaceBlink: true,
    nouziFace: true, nouziFaceBlink: true,
    maiFace: true, maiFaceBlink: true
  };
  const paintedTexCache = {};
  let sharedTexLoader = null;

  function getPaintedTex(key, rx, ry) {
    const path = PAINTED_PATHS[key];
    if (!path) return null;
    const ck = key + '_' + (rx || 1) + '_' + (ry || 1);
    if (paintedTexCache[ck]) return paintedTexCache[ck];
    if (!sharedTexLoader) sharedTexLoader = new THREE.TextureLoader();
    const baseKey = key + '_1_1';
    let t;
    if ((rx && rx !== 1 || ry && ry !== 1) && paintedTexCache[baseKey] && paintedTexCache[baseKey].image && paintedTexCache[baseKey].image.width > 0) {
      t = paintedTexCache[baseKey].clone();
      t.needsUpdate = true;
    } else {
      t = sharedTexLoader.load(path);
    }
    if (CLAMP_KEYS[key]) {
      t.wrapS = THREE.ClampToEdgeWrapping;
      t.wrapT = THREE.ClampToEdgeWrapping;
    } else {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = (key === 'sky') ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    }
    if (rx || ry) t.repeat.set(rx || 1, ry || 1);
    t.anisotropy = LS.maxAnisotropy || 8;
    t.encoding = THREE.sRGBEncoding;
    const PAINTED_MICRO = { cobble: 'stone', plaster: 'stucco', roof: 'roof', meadow: 'grass', woodFloor: 'wood', bark: 'wood' };
    if (PAINTED_MICRO[key]) {
      t.userData = Object.assign({}, t.userData, { microKind: PAINTED_MICRO[key] });
    }
    paintedTexCache[ck] = t;
    return t;
  }

  const GLOBAL = {
    uTime: { value: 0.0 },
    uSunDir: { value: new THREE.Vector3(22, 38, 18).normalize() },
    uSunCol: { value: new THREE.Color(0xfff5dc) },
    uShadowTint: { value: new THREE.Color(0x6e84c2) },
    uRimCol: { value: new THREE.Color(0xffe7a8) },
    uRimStrength: { value: 0.42 },
    uFogCol: { value: new THREE.Color(0xc8ecfb) },
    uFogDensity: { value: 0.0045 },
    uTimeMode: { value: 0.0 }
  };

  const outlineMatCache = {};
  function addInkOutline(mesh, scaleBoost, hex) {
    if (!mesh || !mesh.geometry) return null;
    const k = hex || 0x3b241c;
    if (!outlineMatCache[k]) {
      outlineMatCache[k] = new THREE.MeshBasicMaterial({ color: k, side: THREE.BackSide });
    }
    const om = new THREE.Mesh(mesh.geometry, outlineMatCache[k]);
    const s = 1 + (scaleBoost || 0.024);
    om.scale.set(s, s, s);
    om.castShadow = false;
    om.receiveShadow = false;
    om.userData.isOutline = true;
    om.userData.noCamClip = true;
    mesh.add(om);
    return om;
  }

  // Luminous Miyazaki Cel-Anime Skin Shader (warm cel-fill eliminates dark chin shadows & matches photo faces seamlessly!)
  function createGhibliSkinMat(colorHex, mapTex) {
    const col = new THREE.Color(colorHex !== undefined ? colorHex : 0xffffff);
    const mat = new THREE.MeshStandardMaterial({
      color: col.clone().multiplyScalar(0.86),
      map: mapTex || null,
      emissive: mapTex ? new THREE.Color(0xffffff) : col.clone(),
      emissiveMap: mapTex || null,
      emissiveIntensity: 0.25,
      roughness: 0.86,
      metalness: 0.0
    });
    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uSunDir = GLOBAL.uSunDir;
      shader.uniforms.uRimCol = GLOBAL.uRimCol;
      shader.uniforms.uRimStr = GLOBAL.uRimStrength;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSkinWPos;\nvarying vec3 vSkinWNorm;')
        .replace('#include <worldpos_vertex>', [
          '#include <worldpos_vertex>',
          'vSkinWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
          'vSkinWNorm = normalize(mat3(modelMatrix) * objectNormal);'
        ].join('\n'));
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'uniform vec3 uSunDir; uniform vec3 uRimCol; uniform float uRimStr;',
          'varying vec3 vSkinWPos; varying vec3 vSkinWNorm;'
        ].join('\n'))
        .replace('#include <dithering_fragment>', [
          'vec3 nW = normalize(vSkinWNorm);',
          'vec3 vDir = normalize(cameraPosition - vSkinWPos);',
          'float ndl = dot(nW, normalize(uSunDir));',
          'float cel = smoothstep(-0.55, 0.15, ndl);',
          'gl_FragColor.rgb = mix(gl_FragColor.rgb * vec3(0.98, 0.92, 0.89), gl_FragColor.rgb * vec3(1.00, 0.99, 0.97), cel);',
          'float fres = pow(1.0 - max(0.0, dot(nW, vDir)), 3.6);',
          'gl_FragColor.rgb += uRimCol * fres * smoothstep(-0.2, 0.6, ndl) * uRimStr * 0.16;',
          '#include <dithering_fragment>'
        ].join('\n'));
    };
    return mat;
  }

  // Hand-Painted Botanical Bough Wind Shader (Miyazaki sakura & leafy boughs with cavity AO!)
  const boughMatCache = {};
  function getPaintedBoughMat(kind) {
    const k = kind || 'green';
    if (boughMatCache[k]) return boughMatCache[k];
    const specs = {
      sakura:  { tex: 'sakuraBough', sun: 0xfff0f5, shade: 0x8d638e, warm: 0xffd5e4 },
      camphor: { tex: 'leafBough',   sun: 0xd8f594, shade: 0x3b6e68, warm: 0xa8d87a },
      green:   { tex: 'leafBough',   sun: 0xd8f594, shade: 0x3b6e68, warm: 0xa8d87a },
      olive:   { tex: 'leafBough',   sun: 0xdbe6b8, shade: 0x5c746e, warm: 0xaab890 },
      cypress: { tex: 'leafBough',   sun: 0x79b87a, shade: 0x26484e, warm: 0x4b8760 },
      gold:    { tex: 'leafBough',   sun: 0xfff099, shade: 0x9c6230, warm: 0xf4c452 },
      maple:   { tex: 'leafBough',   sun: 0xffb870, shade: 0x7d2926, warm: 0xe66242 }
    };
    const sp = specs[k] || specs.green;
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: getPaintedTex(sp.tex, 1, 1) },
        uSunTint: { value: new THREE.Color(sp.sun) },
        uShadeTint: { value: new THREE.Color(sp.shade) },
        uWarmTint: { value: new THREE.Color(sp.warm) },
        uSunDir: GLOBAL.uSunDir,
        uTime: GLOBAL.uTime,
        uTimeMode: GLOBAL.uTimeMode,
        uRimCol: GLOBAL.uRimCol,
        uRimStr: GLOBAL.uRimStrength,
        uFogCol: GLOBAL.uFogCol,
        uFogDensity: GLOBAL.uFogDensity
      },
      vertexShader: [
        'attribute float aAO;',
        'uniform float uTime;',
        'varying vec2 vUv;',
        'varying vec3 vSmoothNorm;',
        'varying vec3 vWPos;',
        'varying float vAO;',
        'void main() {',
        '  vUv = uv;',
        '  vAO = aAO;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  float flex = clamp(vAO, 0.25, 1.0);',
        '  float gust = sin(uTime * 1.65 + wp.x * 0.45 + wp.z * 0.40) * 0.075 * flex;',
        '  float flut = sin(uTime * 3.6 + wp.y * 2.0 + wp.x * 1.4) * 0.022 * flex;',
        '  wp.x += gust + flut;',
        '  wp.y += cos(uTime * 1.35 + wp.z * 0.8) * 0.026 * flex;',
        '  vWPos = wp.xyz;',
        '  vSmoothNorm = normalize(mat3(modelMatrix) * normal);',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform vec3 uSunTint;',
        'uniform vec3 uShadeTint;',
        'uniform vec3 uWarmTint;',
        'uniform vec3 uSunDir;',
        'uniform float uTimeMode;',
        'uniform vec3 uRimCol;',
        'uniform float uRimStr;',
        'uniform vec3 uFogCol;',
        'uniform float uFogDensity;',
        'varying vec2 vUv;',
        'varying vec3 vSmoothNorm;',
        'varying vec3 vWPos;',
        'varying float vAO;',
        'void main() {',
        '  vec4 tex = texture2D(uMap, vUv);',
        '  if (tex.a < 0.45) discard;',
        '  vec3 nW = normalize(vSmoothNorm);',
        '  float ndl = dot(nW, normalize(uSunDir));',
        '  float sunBand = smoothstep(-0.32, 0.42, ndl);',
        '  float topSun = smoothstep(0.28, 0.78, ndl);',
        '  vec3 lightCol = mix(uShadeTint, uWarmTint, sunBand);',
        '  lightCol = mix(lightCol, uSunTint, topSun * 0.65);',
        '  float ao = mix(0.56, 1.08, clamp(vAO, 0.0, 1.0));',
        '  vec3 col = tex.rgb * lightCol * ao;',
        '  vec3 vDir = normalize(cameraPosition - vWPos);',
        '  float rim = pow(1.0 - max(0.0, dot(nW, vDir)), 3.2) * smoothstep(-0.15, 0.65, ndl) * clamp(vAO, 0.0, 1.0);',
        '  col += uRimCol * rim * uRimStr * 0.28;',
        '  if (uTimeMode > 1.5) col *= vec3(0.42, 0.54, 0.84);',
        '  else if (uTimeMode > 0.5) col *= vec3(1.16, 0.84, 0.66);',
        '  col = col / (1.0 + col * 0.14);',
        '  float dist = length(cameraPosition - vWPos);',
        '  float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));',
        '  col = mix(col, uFogCol, clamp(fogF, 0.0, 0.72));',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    mat.userData = { ghibliLeafSpecies: k };
    boughMatCache[k] = mat;
    return mat;
  }

  function makeTaperedBranch(curve, segs, rBase, rTip, radialSegs) {
    const rS = radialSegs || 7;
    const geo = new THREE.TubeGeometry(curve, segs, 1.0, rS, false);
    const pos = geo.attributes.position;
    const ringSize = rS + 1;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const center = curve.getPointAt(t);
      const rad = rBase + (rTip - rBase) * Math.pow(t, 0.85);
      for (let j = 0; j < ringSize; j++) {
        const idx = i * ringSize + j;
        pos.setXYZ(
          idx,
          center.x + (pos.getX(idx) - center.x) * rad,
          center.y + (pos.getY(idx) - center.y) * rad,
          center.z + (pos.getZ(idx) - center.z) * rad
        );
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  let sharedBarkMat = null;
  let treeSeedCounter = 1;
  // Next-Gen Studio Ghibli Multi-Species Botanical Tree (curving mossy bark + forked limbs + painted bough cards!)
  function buildGhibliTree(kind, scale) {
    const s = scale || 1.0;
    const g = new THREE.Group();
    if (!sharedBarkMat) {
      sharedBarkMat = createGhibliMat(0xd4b69e, { map: getPaintedTex('bark', 1.5, 2.6) });
    }
    const barkMat = sharedBarkMat;
    let seed = (treeSeedCounter++ * 7919 + (kind ? kind.charCodeAt(0) * 31 : 17)) % 99991 + 17;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    const posArr = [], normArr = [], uvArr = [], aoArr = [], idxArr = [];
    let vOff = 0;
    const basePlane = new THREE.PlaneGeometry(1.0, 1.0);
    const bp = basePlane.attributes.position.array;
    const bu = basePlane.attributes.uv.array;
    const bi = basePlane.index.array;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler();
    const vTmp = new THREE.Vector3(), nLoc = new THREE.Vector3(), nCrown = new THREE.Vector3();

    const qCfg = LS.ghibli ? LS.ghibli.getQualityConfig() : QUALITY_PRESETS.high;
    const densityScale = qCfg.id === 'lite' ? 0.55 : (qCfg.id === 'balanced' ? 0.78 : 1.0);

    function addBoughPad(cx, cy, cz, rx, ry, rz, cardCount, cardScale, crownRef, droop) {
      const cnt = Math.max(5, Math.round(cardCount * densityScale));
      const padCenter = new THREE.Vector3(cx, cy, cz);
      for (let k = 0; k < cnt; k++) {
        const u = (k + 0.5) / cnt;
        const phi = Math.acos(1 - 2 * u);
        const theta = Math.PI * (1 + Math.sqrt(5)) * (k + cx * 3.1 + cz * 2.7);
        const shellR = 0.34 + 0.66 * Math.pow(rnd(), 0.55);
        const px = cx + Math.sin(phi) * Math.cos(theta) * rx * shellR;
        const py = cy + Math.cos(phi) * ry * shellR - (droop ? Math.sin(phi) * droop * shellR : 0);
        const pz = cz + Math.sin(phi) * Math.sin(theta) * rz * shellR;
        const sz = cardScale * (0.78 + rnd() * 0.42);
        const outDir = new THREE.Vector3(px - cx, (py - cy) * 1.1 + 0.2, pz - cz).normalize();
        const yaw = Math.atan2(outDir.x, outDir.z) + (rnd() - 0.5) * 1.1;
        const pitch = -0.35 + (rnd() - 0.5) * 0.72;
        const roll = (rnd() - 0.5) * Math.PI * 1.2;
        eu.set(pitch, yaw, roll);
        q.setFromEuler(eu);
        m4.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(sz, sz, sz));

        nCrown.set(px - crownRef.x, (py - crownRef.y) * 1.35 + 0.32, pz - crownRef.z).normalize();
        nLoc.set(px - padCenter.x, (py - padCenter.y) * 1.2 + 0.15, pz - padCenter.z).normalize();
        nCrown.lerp(nLoc, 0.35).normalize();
        const ao = Math.min(1.0, Math.max(0.18, 0.24 + shellR * 0.58 + Math.max(0, nCrown.y) * 0.28));

        for (let v = 0; v < 4; v++) {
          vTmp.set(bp[v * 3], bp[v * 3 + 1], bp[v * 3 + 2]).applyMatrix4(m4);
          posArr.push(vTmp.x, vTmp.y, vTmp.z);
          normArr.push(nCrown.x, nCrown.y, nCrown.z);
          uvArr.push(bu[v * 2], bu[v * 2 + 1]);
          aoArr.push(ao);
        }
        for (let t = 0; t < bi.length; t++) idxArr.push(vOff + bi[t]);
        vOff += 4;
      }
    }

    if (kind === 'cypress') {
      const tCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.06, 2.2, -0.05),
        new THREE.Vector3(-0.04, 4.8, 0.04),
        new THREE.Vector3(0.02, 6.8, 0)
      ]);
      const trMesh = new THREE.Mesh(makeTaperedBranch(tCurve, 10, 0.30, 0.06, 7), barkMat);
      trMesh.castShadow = true; trMesh.receiveShadow = true; g.add(trMesh);
      const crownRef = new THREE.Vector3(0, 4.2, 0);
      for (let l = 0; l < 6; l++) {
        const y = 1.65 + l * 0.96;
        const rad = Math.sin(((l + 0.65) / 6.8) * Math.PI) * 0.95 + 0.22;
        addBoughPad((rnd() - 0.5) * 0.12, y, (rnd() - 0.5) * 0.12, rad, 0.72, rad, 11, 1.28 - l * 0.07, crownRef, 0.06);
      }
    } else {
      const isSak = (kind === 'sakura');
      const leanX = (rnd() - 0.5) * 0.52;
      const leanZ = (rnd() - 0.5) * 0.48;
      const trunkH = isSak ? 2.55 : 2.95;
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(leanX * 0.35, trunkH * 0.38, leanZ * 0.35),
        new THREE.Vector3(leanX * 0.85, trunkH * 0.74, leanZ * 0.85),
        new THREE.Vector3(leanX, trunkH, leanZ)
      ]);
      const trMesh = new THREE.Mesh(makeTaperedBranch(trunkCurve, 10, 0.44, 0.22, 8), barkMat);
      trMesh.castShadow = true; trMesh.receiveShadow = true; g.add(trMesh);

      // Flared organic surface roots gripping the soil!
      for (let r = 0; r < 5; r++) {
        const ra = (r / 5) * Math.PI * 2 + rnd() * 0.4;
        const rCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ra) * 0.16, 0.72, Math.sin(ra) * 0.16),
          new THREE.Vector3(Math.cos(ra) * 0.48, 0.24, Math.sin(ra) * 0.48),
          new THREE.Vector3(Math.cos(ra) * 0.82, -0.04, Math.sin(ra) * 0.82)
        ]);
        const rm = new THREE.Mesh(makeTaperedBranch(rCurve, 6, 0.18, 0.06, 6), barkMat);
        rm.castShadow = true; g.add(rm);
      }

      const crownRef = new THREE.Vector3(leanX * 0.7, trunkH + 1.4, leanZ * 0.7);
      const limbCount = 5;
      for (let b = 0; b < limbCount; b++) {
        const ba = (b / limbCount) * Math.PI * 2 + rnd() * 0.45;
        const reach = (isSak ? 2.55 : 2.25) + rnd() * 0.65;
        const lift = (isSak ? 1.48 : 1.85) + rnd() * 0.62;
        const startPt = trunkCurve.getPointAt(0.72 + (b % 3) * 0.12);
        const midPt = new THREE.Vector3(
          startPt.x + Math.cos(ba) * reach * 0.56,
          startPt.y + lift * 0.64,
          startPt.z + Math.sin(ba) * reach * 0.56
        );
        const endPt = new THREE.Vector3(
          startPt.x + Math.cos(ba) * reach,
          startPt.y + lift,
          startPt.z + Math.sin(ba) * reach
        );
        const limbCurve = new THREE.CatmullRomCurve3([startPt, midPt, endPt]);
        const lm = new THREE.Mesh(makeTaperedBranch(limbCurve, 7, 0.16, 0.055, 6), barkMat);
        lm.castShadow = true; g.add(lm);

        addBoughPad(
          endPt.x, endPt.y + (isSak ? 0.12 : 0.25), endPt.z,
          isSak ? 1.55 : 1.38, isSak ? 0.85 : 0.96, isSak ? 1.50 : 1.34,
          15, isSak ? 1.82 : 1.72, crownRef, isSak ? 0.22 : 0.06
        );
      }

      // Upper sunlit crown cap
      const topPt = trunkCurve.getPointAt(1.0);
      addBoughPad(
        topPt.x + (rnd() - 0.5) * 0.4, topPt.y + (isSak ? 1.65 : 1.85), topPt.z + (rnd() - 0.5) * 0.4,
        isSak ? 1.72 : 1.60, isSak ? 0.82 : 1.0, isSak ? 1.68 : 1.55,
        15, isSak ? 1.85 : 1.75, crownRef, isSak ? 0.14 : 0.05
      );
    }

    const canopyGeo = new THREE.BufferGeometry();
    canopyGeo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
    canopyGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normArr, 3));
    canopyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvArr, 2));
    canopyGeo.setAttribute('aAO', new THREE.Float32BufferAttribute(aoArr, 1));
    canopyGeo.setIndex(idxArr);
    const canopyMesh = new THREE.Mesh(canopyGeo, getPaintedBoughMat(kind));
    canopyMesh.userData.noCamClip = true;
    g.add(canopyMesh);

    g.scale.setScalar(s);
    return g;
  }

  // Hand-Painted 3D Studio Ghibli Potted Plants (Sculpted Terracotta Pot + Botanical Sprite Cards!)
  const pottedPlantSway = [];
  let sharedPotGeo = null;
  let sharedSoilMat = null;
  let sharedPotLemonMat = null;
  let sharedPotFlowerMat = null;
  let sharedPotTimberMat = null;

  function ensurePotAssets() {
    if (!sharedPotGeo) {
      const potPts = [
        new THREE.Vector2(0.001, 0.0),
        new THREE.Vector2(0.24, 0.0),
        new THREE.Vector2(0.27, 0.14),
        new THREE.Vector2(0.34, 0.38),
        new THREE.Vector2(0.36, 0.48),
        new THREE.Vector2(0.41, 0.51),
        new THREE.Vector2(0.41, 0.58),
        new THREE.Vector2(0.35, 0.59),
        new THREE.Vector2(0.32, 0.52)
      ];
      sharedPotGeo = new THREE.LatheGeometry(potPts, 20);
      sharedSoilMat = createGhibliMat(0x4b3322);
      sharedPotTimberMat = createGhibliMat(0x6e472d, { map: getPaintedTex('bark', 1, 1.5) });
      sharedPotLemonMat = new THREE.MeshStandardMaterial({
        map: getPaintedTex('pottedLemon', 1, 1),
        alphaTest: 0.44, side: THREE.DoubleSide, roughness: 0.74, metalness: 0.0
      });
      sharedPotFlowerMat = new THREE.MeshStandardMaterial({
        map: getPaintedTex('pottedFlowers', 1, 1),
        alphaTest: 0.44, side: THREE.DoubleSide, roughness: 0.76, metalness: 0.0
      });
    }
  }

  function buildPaintedPottedPlant(kind, scale, opts) {
    ensurePotAssets();
    const s = scale || 1.0;
    const cfg = opts || {};
    const pg = new THREE.Group();
    const potMat = createGhibliMat(cfg.potHex !== undefined ? cfg.potHex : 0xc9623f, { map: getPaintedTex('plaster', 1, 1) });
    const pot = new THREE.Mesh(sharedPotGeo, potMat);
    pot.castShadow = true; pot.receiveShadow = true;
    pg.add(pot);

    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.345, 0.018, 8, 20),
      createGhibliMat(cfg.bandHex !== undefined ? cfg.bandHex : 0xd97d56)
    );
    band.rotation.x = Math.PI / 2; band.position.y = 0.42; pg.add(band);

    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.33, 16), sharedSoilMat);
    soil.rotation.x = -Math.PI / 2; soil.position.y = 0.525; pg.add(soil);

    const foliageG = new THREE.Group();
    foliageG.position.y = 0.52;
    if (kind === 'lemon' || kind === 'citrus') {
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.03, 0.34, 0.02),
        new THREE.Vector3(-0.02, 0.68, -0.01)
      ]);
      const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 8, 0.048, 7, false), sharedPotTimberMat);
      trunk.castShadow = true; foliageG.add(trunk);
      const cards = [
        { x: 0.0, y: 0.92, z: 0.0, ry: 0.0, rx: 0.05, sz: 1.24 },
        { x: 0.0, y: 0.94, z: 0.0, ry: Math.PI / 3, rx: -0.06, sz: 1.22 },
        { x: 0.0, y: 0.90, z: 0.0, ry: (2 * Math.PI) / 3, rx: 0.06, sz: 1.18 },
        { x: 0.14, y: 1.08, z: 0.08, ry: 0.55, rx: -0.18, sz: 0.88 },
        { x: -0.14, y: 1.05, z: -0.08, ry: -0.68, rx: 0.16, sz: 0.86 }
      ];
      cards.forEach(c => {
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(c.sz, c.sz), sharedPotLemonMat);
        pl.position.set(c.x, c.y, c.z);
        pl.rotation.set(c.rx, c.ry, 0);
        pl.userData.noCamClip = true;
        foliageG.add(pl);
      });
    } else {
      const cards = [
        { x: 0.0, y: 0.44, z: 0.0, ry: 0.0, rx: 0.08, sz: 1.08 },
        { x: 0.0, y: 0.46, z: 0.0, ry: Math.PI / 3, rx: -0.08, sz: 1.05 },
        { x: 0.0, y: 0.43, z: 0.0, ry: (2 * Math.PI) / 3, rx: 0.06, sz: 1.02 },
        { x: 0.0, y: 0.56, z: 0.04, ry: Math.PI / 6, rx: -0.22, sz: 0.78 }
      ];
      cards.forEach(c => {
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(c.sz, c.sz), sharedPotFlowerMat);
        pl.position.set(c.x, c.y, c.z);
        pl.rotation.set(c.rx, c.ry, 0);
        pl.userData.noCamClip = true;
        foliageG.add(pl);
      });
    }
    pg.add(foliageG);
    if (cfg.sway) pottedPlantSway.push({ g: foliageG, phase: Math.random() * Math.PI * 2 });
    pg.scale.setScalar(s);
    return pg;
  }

  // Fill a rectangular terracotta flowerbox or stone planter with overlapping hand-painted flower/fern cards!
  function populateFlowerbox(parent, width, yBase, zOff, count) {
    ensurePotAssets();
    const n = count || Math.max(3, Math.round(width * 2.8));
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? (i / (n - 1) - 0.5) : 0;
      const fx = t * (width * 0.80);
      const sz = Math.min(0.88, Math.max(0.52, (width / n) * 1.65));
      const card = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), sharedPotFlowerMat);
      card.position.set(fx, yBase + sz * 0.34 + (i % 2) * 0.04, (zOff || 0) + (i % 2 === 0 ? 0.05 : -0.05));
      card.rotation.set(-0.12, t * 0.55 + (i % 2 === 0 ? 0.22 : -0.22), (i % 2 === 0 ? 0.06 : -0.06));
      card.userData.noCamClip = true;
      parent.add(card);
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(sz * 0.92, sz * 0.92), sharedPotFlowerMat);
      cross.position.set(fx, yBase + sz * 0.32, zOff || 0);
      cross.rotation.set(0.08, Math.PI * 0.5 + (i % 2 === 0 ? 0.18 : -0.18), 0);
      cross.userData.noCamClip = true;
      parent.add(cross);
    }
  }

  // Backward-compatible buildOrangeTree upgraded to hand-painted botanical citrus pot!
  function buildOrangeTree(scale, opts) {
    const cfg = opts || {};
    const s = (scale || 1.0) * 1.82;
    return buildPaintedPottedPlant(cfg.fruitHex === null ? 'flowers' : 'lemon', s, {
      potHex: cfg.potHex !== undefined ? cfg.potHex : 0xc9623f,
      bandHex: cfg.bandHex !== undefined ? cfg.bandHex : (cfg.rimHex !== undefined ? cfg.rimHex : 0xd97d56)
    });
  }

  // Luminous Studio Ghibli continuous curving parabolic fountain water jet (TubeGeometry!)
  function createWaterJetArc(p0, ctrl, p1, radius) {
    const curve = new THREE.QuadraticBezierCurve3(p0, ctrl, p1);
    const geo = new THREE.TubeGeometry(curve, 16, radius || 0.032, 7, false);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xdffbff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 3;
    return mesh;
  }

  // Next-Gen Studio Ghibli Reflective Voronoi Caustic Water Shader with Shallow Aqua Gradient & Shoreline Foam!
  function createGhibliWaterMat(opacity, side) {
    const op = opacity !== undefined ? opacity : 0.92;
    const wCfg = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.water) || {};
    const uniforms = {
      uTime: GLOBAL.uTime,
      uTimeMode: GLOBAL.uTimeMode,
      uSunDir: GLOBAL.uSunDir,
      uOpacity: { value: op },
      uDeepCol: { value: new THREE.Color(wCfg.deepTurquoise || 0x0f6a88) },
      uMidCol: { value: new THREE.Color(wCfg.midTurquoise || 0x1fa4b8) },
      uShallowCol: { value: new THREE.Color(wCfg.shallowAqua || 0x62ebe0) },
      uShimmerCol: { value: new THREE.Color(wCfg.sunShimmer || 0xc8fcff) },
      uFoamCol: { value: new THREE.Color(wCfg.foamWhite || 0xf7feff) }
    };
    return new THREE.ShaderMaterial({
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      side: side || THREE.DoubleSide,
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uTimeMode;',
        'uniform vec3 uSunDir;',
        'uniform float uOpacity;',
        'uniform vec3 uDeepCol;',
        'uniform vec3 uMidCol;',
        'uniform vec3 uShallowCol;',
        'uniform vec3 uShimmerCol;',
        'uniform vec3 uFoamCol;',
        'varying vec2 vUv;',
        'varying vec3 vWorldPos;',
        'vec2 hash22(vec2 p) {',
        '  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));',
        '  return fract(sin(p) * 43758.5453);',
        '}',
        'float voronoiCaustic(vec2 x, float t) {',
        '  vec2 n = floor(x); vec2 f = fract(x);',
        '  float md = 8.0;',
        '  for (int j = -1; j <= 1; j++) {',
        '    for (int i = -1; i <= 1; i++) {',
        '      vec2 g = vec2(float(i), float(j));',
        '      vec2 o = hash22(n + g);',
        '      o = 0.5 + 0.42 * sin(t * 1.45 + 6.2831 * o);',
        '      vec2 r = g + o - f;',
        '      md = min(md, dot(r, r));',
        '    }',
        '  }',
        '  return sqrt(md);',
        '}',
        'void main() {',
        '  vec2 p = vWorldPos.xz * 0.72;',
        '  float c1 = voronoiCaustic(p + vec2(uTime * 0.14, -uTime * 0.10), uTime);',
        '  float c2 = voronoiCaustic(p * 1.45 - vec2(uTime * 0.18, uTime * 0.12), uTime * 1.15);',
        '  float caustic = smoothstep(0.40, 0.82, c1 * 0.56 + c2 * 0.56);',
        '  float shoreDist = clamp(min(vUv.x, 1.0 - vUv.x) * 2.0, 0.0, 1.0);',
        '  float shallowMask = 1.0 - smoothstep(0.0, 0.46, shoreDist);',
        '  vec3 deepDay = mix(uDeepCol, uMidCol, clamp(0.35 + c1 * 0.45, 0.0, 1.0));',
        '  deepDay = mix(deepDay, uShallowCol, shallowMask * 0.88);',
        '  vec3 deepCol = uTimeMode > 1.5 ? deepDay * vec3(0.42, 0.55, 0.78) : (uTimeMode > 0.5 ? deepDay * vec3(1.05, 0.86, 0.76) : deepDay);',
        '  vec3 litCol  = uTimeMode > 1.5 ? vec3(0.45, 0.68, 0.92) : (uTimeMode > 0.5 ? vec3(1.0, 0.82, 0.58) : uShimmerCol);',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '  vec3 N = normalize(vec3((c1 - c2) * 0.18, 1.0, (c2 - 0.5) * 0.16));',
        '  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);',
        '  vec3 col = mix(deepCol, litCol, caustic * (uTimeMode > 1.5 ? 0.28 : 0.48));',
        '  col = mix(col, litCol, fres * 0.30);',
        '  // Animated double-band Ghibli white shoreline foam ripples hugging rocky edges',
        '  float rippleWave = sin(shoreDist * 44.0 - uTime * 2.4 + (vWorldPos.x + vWorldPos.z) * 1.15 + c1 * 2.2);',
        '  float innerFoam = smoothstep(0.11, 0.012, shoreDist) * (0.64 + 0.36 * rippleWave);',
        '  float secondBand = smoothstep(0.24, 0.11, shoreDist) * smoothstep(0.04, 0.11, shoreDist) * smoothstep(0.15, 0.75, rippleWave) * 0.52;',
        '  float foam = clamp(innerFoam + secondBand, 0.0, 0.95);',
        '  col = mix(col, uFoamCol, foam);',
        '  float alpha = clamp(mix(0.68, uOpacity, smoothstep(0.0, 0.34, shoreDist)) + foam * 0.24, 0.62, 0.97);',
        '  gl_FragColor = vec4(clamp(col, 0.0, 0.98), alpha);',
        '}'
      ].join('\n')
    });
  }

  // Animated Ghibli Water Foam Meniscus Ring Shader (for rocks, pier posts, lily pads & rowboat — 1 InstancedMesh call!)
  let cachedFoamRingMat = null;
  function createFoamRingMaterial() {
    if (cachedFoamRingMat) return cachedFoamRingMat;
    const wCfg = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.water) || {};
    cachedFoamRingMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: GLOBAL.uTime,
        uTimeMode: GLOBAL.uTimeMode,
        uFoamCol: { value: new THREE.Color(wCfg.foamWhite || 0xf7feff) }
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vWPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = vec4(position, 1.0);',
        '  #ifdef USE_INSTANCING',
        '    wp = instanceMatrix * wp;',
        '  #endif',
        '  wp = modelMatrix * wp;',
        '  vWPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uTimeMode;',
        'uniform vec3 uFoamCol;',
        'varying vec2 vUv;',
        'varying vec3 vWPos;',
        'void main() {',
        '  vec2 c = (vUv - 0.5) * 2.0;',
        '  float r = length(c);',
        '  float ang = atan(c.y, c.x);',
        '  float ph = vWPos.x * 1.7 + vWPos.z * 2.1;',
        '  float wob = 0.035 * sin(ang * 5.0 + uTime * 2.1 + ph) + 0.02 * cos(ang * 3.0 - uTime * 1.6);',
        '  float pulse = 0.035 * sin(uTime * 2.0 + ph);',
        '  float rr = r + wob;',
        '  float band1 = smoothstep(0.56 + pulse, 0.72 + pulse, rr) * (1.0 - smoothstep(0.76 + pulse, 0.88 + pulse, rr));',
        '  float band2 = smoothstep(0.84 + pulse, 0.91 + pulse, rr) * (1.0 - smoothstep(0.93 + pulse, 1.0, rr)) * 0.55;',
        '  float a = clamp((band1 * 0.78 + band2) * (uTimeMode > 1.5 ? 0.45 : 0.86), 0.0, 0.90);',
        '  if (a < 0.03) discard;',
        '  gl_FragColor = vec4(uFoamCol, a);',
        '}'
      ].join('\n')
    });
    return cachedFoamRingMat;
  }

  // ==========================================================================
  // NATURAL TREE KIT (v2): smooth, hand-painted Ghibli foliage - NO flat facets, NO perfect cones.
  //  - Canopies are many overlapping noise-displaced leaf clumps (indexed icospheres, analytic smooth
  //    normals blended with a crown-radial direction, painted 3-tone vertex colours) plus alpha-cutout
  //    leaf-cluster cards drawn procedurally on a canvas to break up the silhouette.
  //  - Pines are drooping layers of needle-frond cards around soft dark boughs (not cones).
  //  - Trunks are curved tapered tubes with root flare and limbs.
  // Everything is a shared geometry/material so it can be instanced (6-7 draw calls for ALL trees).
  // ==========================================================================
  function ntRng(seed) {
    let s = Math.floor(seed) % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  const ntIcoCache = {};
  function ntIcosphere(detail) {
    if (ntIcoCache[detail]) return ntIcoCache[detail];
    const raw = new THREE.IcosahedronGeometry(1, detail);
    const p = raw.attributes.position;
    const map = {}; const verts = []; const idx = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const key = Math.round(x * 4000) + '_' + Math.round(y * 4000) + '_' + Math.round(z * 4000);
      let id = map[key];
      if (id === undefined) { id = verts.length / 3; map[key] = id; verts.push(x, y, z); }
      idx.push(id);
    }
    raw.dispose();
    ntIcoCache[detail] = { verts: new Float32Array(verts), idx: idx };
    return ntIcoCache[detail];
  }
  function ntSmooth(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function ntPalette(kind) {
    const fCfg = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.foliage) || {};
    if (kind === 'pine') {
      return { sun: new THREE.Color(0x7fb77a), mid: new THREE.Color(0x3f8a58), shade: new THREE.Color(0x1f5448) };
    }
    return {
      sun: new THREE.Color(0xa9d95c),
      mid: new THREE.Color(0x4f9f48),
      shade: new THREE.Color(0x2a6a50)
    };
  }
  function ntToneColor(out, pal, tone, noise) {
    // tone in 0..1 (0 shade, .5 mid, 1 sun); noise nudges hue toward warm yellow-green for a painted look
    if (tone < 0.5) out.copy(pal.shade).lerp(pal.mid, tone * 2);
    else out.copy(pal.mid).lerp(pal.sun, (tone - 0.5) * 2);
    if (noise) { out.r += noise * 0.05; out.g += noise * 0.03; out.b -= noise * 0.02; }
    return out;
  }
  // specs: [cx, cy, cz, radius, sx, sy, sz, seed, toneBias]
  function ntBuildClumps(specs, crownRef, pal, detail, ampl) {
    const ico = ntIcosphere(detail || 2);
    const nv = ico.verts.length / 3;
    const P = [], N = [], C = [], I = [];
    const col = new THREE.Color();
    const amp = ampl === undefined ? 1 : ampl;
    specs.forEach((S, si) => {
      const rnd = ntRng(S[7] * 977 + 13 + si);
      const ph0 = rnd() * 6.28, ph1 = rnd() * 6.28, ph2 = rnd() * 6.28;
      const base = P.length / 3;
      for (let v = 0; v < nv; v++) {
        const dx = ico.verts[v * 3], dy = ico.verts[v * 3 + 1], dz = ico.verts[v * 3 + 2];
        const n1 = Math.sin(dx * 2.6 + ph0) * Math.cos(dz * 2.9 + ph1 + dy * 1.7);
        const n2 = Math.sin(dx * 5.9 + dy * 4.7 + ph2) * Math.cos(dz * 5.4 - dy * 3.6 + ph0);
        const n3 = Math.sin(dx * 11.3 + dz * 9.1 + ph1) * Math.cos(dy * 10.2 + ph2);
        const k = 1 + amp * (0.15 * n1 + 0.09 * n2 + 0.04 * n3);
        const squash = dy < 0 ? 0.80 : 1.0;
        const px = S[0] + dx * S[3] * S[4] * k;
        const py = S[1] + dy * S[3] * S[5] * k * squash;
        const pz = S[2] + dz * S[3] * S[6] * k;
        P.push(px, py, pz);
        let lx = dx / S[4], ly = dy / S[5], lz = dz / S[6];
        let ll = Math.hypot(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
        let cx = px - crownRef[0], cy = (py - crownRef[1]) * 1.25 + 0.25, cz = pz - crownRef[2];
        let cl = Math.hypot(cx, cy, cz) || 1; cx /= cl; cy /= cl; cz /= cl;
        let nx = lx * 0.55 + cx * 0.45, ny = ly * 0.55 + cy * 0.45, nz = lz * 0.55 + cz * 0.45;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        N.push(nx, ny, nz);
        const sunScore = ny * 0.62 + (py - crownRef[1]) * 0.13 + S[8] + 0.10 * n2;
        ntToneColor(col, pal, ntSmooth(-0.55, 0.75, sunScore), n1);
        C.push(col.r, col.g, col.b);
      }
      for (let i = 0; i < ico.idx.length; i++) I.push(base + ico.idx[i]);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    return g;
  }
  // Alpha-cutout leaf-cluster card: soft-edged almond leaves sprayed from the bottom centre (hand painted look)
  let ntLeafCardTex = null;
  function ntGetLeafCardTex() {
    if (ntLeafCardTex) return ntLeafCardTex;
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const x = c.getContext('2d');
    const rnd = ntRng(7771);
    function leaf(cx, cy, ang, len, wid, light) {
      x.save(); x.translate(cx, cy); x.rotate(ang);
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(wid, -len * 0.25, wid * 0.9, -len * 0.75, 0, -len);
      x.bezierCurveTo(-wid * 0.9, -len * 0.75, -wid, -len * 0.25, 0, 0);
      x.closePath();
      const gr = x.createLinearGradient(0, 0, 0, -len);
      gr.addColorStop(0, 'hsl(95,22%,' + (light - 14) + '%)');
      gr.addColorStop(1, 'hsl(88,30%,' + light + '%)');
      x.fillStyle = gr; x.fill();
      x.strokeStyle = 'hsla(110,25%,' + (light - 26) + '%,0.65)'; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(0, -2); x.lineTo(0, -len * 0.86); x.stroke();
      x.restore();
    }
    for (let i = 0; i < 46; i++) {
      const ring = rnd();
      const ang = (rnd() - 0.5) * 2.6 + (rnd() < 0.5 ? 0 : 0);
      const cx = 64 + (rnd() - 0.5) * 70 * ring;
      const cy = 118 - rnd() * 44;
      leaf(cx, cy, ang, 30 + rnd() * 26, 7 + rnd() * 6, 66 + rnd() * 30);
    }
    ntLeafCardTex = new THREE.CanvasTexture(c);
    ntLeafCardTex.encoding = THREE.sRGBEncoding;
    if (THREE.LinearMipmapLinearFilter) ntLeafCardTex.minFilter = THREE.LinearMipmapLinearFilter;
    return ntLeafCardTex;
  }
  // Needle frond card for drooping pine boughs
  let ntFrondTex = null;
  function ntGetFrondTex() {
    if (ntFrondTex) return ntFrondTex;
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const x = c.getContext('2d');
    const rnd = ntRng(9137);
    x.lineCap = 'round';
    // central twig (v runs bottom->top in canvas; uv.v=0 at base => canvas bottom)
    x.strokeStyle = 'hsl(30,25%,48%)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(64, 256); x.lineTo(64, 14); x.stroke();
    for (let y = 252; y > 8; y -= 4.2) {
      const t = 1 - y / 256;                       // 0 base .. 1 tip
      const reach = (10 + 48 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06))) * (0.8 + rnd() * 0.35);
      [-1, 1].forEach(sd => {
        const ang = 0.55 + rnd() * 0.35;           // sweep toward the tip
        const ex = 64 + sd * Math.cos(ang) * reach;
        const ey = y - Math.sin(ang) * reach * 0.55 + reach * 0.15;
        const light = 62 + rnd() * 30;
        x.strokeStyle = 'hsl(' + (112 + rnd() * 18) + ',' + (22 + rnd() * 14) + '%,' + light + '%)';
        x.lineWidth = 2.4 + rnd() * 1.3;
        x.beginPath(); x.moveTo(64, y); x.quadraticCurveTo(64 + sd * reach * 0.5, y - 3, ex, ey); x.stroke();
      });
    }
    ntFrondTex = new THREE.CanvasTexture(c);
    ntFrondTex.encoding = THREE.sRGBEncoding;
    return ntFrondTex;
  }
  function ntMerge(list, withUv) {
    const P = [], N = [], C = [], U = [], I = [];
    list.forEach(g => {
      const base = P.length / 3;
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i));
        N.push(n.getX(i), n.getY(i), n.getZ(i));
        if (c) C.push(c.getX(i), c.getY(i), c.getZ(i));
        if (withUv && u) U.push(u.getX(i), u.getY(i));
      }
      const ix = g.index;
      for (let i = 0; i < ix.count; i++) I.push(base + ix.getX(i));
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    if (C.length) out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    if (withUv && U.length) out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    out.setIndex(I);
    return out;
  }
  // Crown specs shared by the broadleaf kit and the (smooth) multi-lobe canopy geometry
  function ntBroadSpecs(seed) {
    const rnd = ntRng(seed || 101);
    const specs = [[0, 4.3, 0, 1.25, 1.0, 0.86, 1.0, 1, 0.12]];
    // inner ring of leaf masses
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rnd() * 0.5;
      const rr = 1.25 + rnd() * 0.35;
      specs.push([Math.cos(a) * rr, 3.75 + rnd() * 0.8, Math.sin(a) * rr, 0.95 + rnd() * 0.2, 1.1, 0.84, 1.1, 2 + i, 0.02 + (rnd() - 0.5) * 0.12]);
    }
    // outer skirt: lower, wider lumps that give the crown its irregular rounded outline
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4 + rnd() * 0.6;
      const rr = 1.85 + rnd() * 0.35;
      specs.push([Math.cos(a) * rr, 3.2 + rnd() * 0.6, Math.sin(a) * rr, 0.72 + rnd() * 0.16, 1.15, 0.78, 1.15, 20 + i, -0.12 + (rnd() - 0.5) * 0.1]);
    }
    specs.push([0.35, 5.15, -0.2, 0.85, 1.05, 0.82, 1.05, 11, 0.22]);
    specs.push([-0.5, 4.95, 0.45, 0.8, 1.05, 0.8, 1.05, 12, 0.18]);
    specs.push([0.1, 3.0, 0.1, 0.9, 1.2, 0.6, 1.2, 13, -0.22]);
    return specs;
  }
  function createMultiLobeCanopyGeo() {
    // Smooth, noise-displaced overlapping leaf clumps (replaces the old faceted icosahedron lobes)
    return ntBuildClumps(ntBroadSpecs(101), [0, 4.0, 0], ntPalette('broad'), 2, 1);
  }
  function ntBuildCards(specs, crownRef, pal, seed, perUnit, sizeMul, cardNormalMix) {
    const rnd = ntRng(seed);
    const P = [], N = [], C = [], U = [], I = [];
    const col = new THREE.Color();
    specs.forEach((S, si) => {
      const cnt = Math.max(3, Math.round(S[3] * perUnit));
      for (let j = 0; j < cnt; j++) {
        let dx, dy, dz, l;
        do { dx = rnd() * 2 - 1; dy = rnd() * 2 - 1 + 0.25; dz = rnd() * 2 - 1; l = Math.hypot(dx, dy, dz); } while (l > 1 || l < 0.2);
        dx /= l; dy /= l; dz /= l;
        const sc = 1.0 + rnd() * 0.2;
        const px = S[0] + dx * S[3] * S[4] * sc, py = S[1] + dy * S[3] * S[5] * sc, pz = S[2] + dz * S[3] * S[6] * sc;
        // basis facing outward
        let ux = -dz, uy = 0, uz = dx; let ul = Math.hypot(ux, uz);
        if (ul < 0.05) { ux = 1; uz = 0; ul = 1; }
        ux /= ul; uz /= ul;
        const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux;
        const roll = rnd() * 6.283, cr = Math.cos(roll), sr = Math.sin(roll);
        const a1x = ux * cr + vx * sr, a1y = uy * cr + vy * sr, a1z = uz * cr + vz * sr;
        const a2x = -ux * sr + vx * cr, a2y = -uy * sr + vy * cr, a2z = -uz * sr + vz * cr;
        const sz = (0.85 + rnd() * 0.55) * (0.72 + S[3] * 0.34) * (sizeMul || 1) * 0.5;
        let cx = px - crownRef[0], cy = (py - crownRef[1]) * 1.2 + 0.25, cz = pz - crownRef[2];
        let cl = Math.hypot(cx, cy, cz) || 1; cx /= cl; cy /= cl; cz /= cl;
        const m = cardNormalMix === undefined ? 0.5 : cardNormalMix;
        let nx = dx * (1 - m) + cx * m, ny = dy * (1 - m) + cy * m, nz = dz * (1 - m) + cz * m;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const sunScore = ny * 0.62 + (py - crownRef[1]) * 0.13 + S[8] + 0.02;
        ntToneColor(col, pal, ntSmooth(-0.5, 0.7, sunScore), (rnd() - 0.5) * 1.2);
        const base = P.length / 3;
        [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].forEach(q => {
          P.push(px + (a1x * q[0] + a2x * q[1]) * sz, py + (a1y * q[0] + a2y * q[1]) * sz, pz + (a1z * q[0] + a2z * q[1]) * sz);
          N.push(nx, ny, nz); C.push(col.r, col.g, col.b); U.push(q[2], q[3]);
        });
        I.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    return g;
  }
  function ntBuildFronds(tiers, pal, seed) {
    const rnd = ntRng(seed);
    const P = [], N = [], C = [], U = [], I = [];
    const col = new THREE.Color();
    const SEG = 5;
    tiers.forEach((T, ti) => {
      // T: [y0, reach, count, width, droop]
      const cnt = T[2];
      for (let k = 0; k < cnt; k++) {
        const a = (k / cnt) * Math.PI * 2 + (ti % 2) * 0.35 + (rnd() - 0.5) * 0.45;
        const reach = T[1] * (0.84 + rnd() * 0.3);
        const wid = T[3] * (0.85 + rnd() * 0.3);
        const droop = T[4] * (0.8 + rnd() * 0.5);
        const y0 = T[0] + (rnd() - 0.5) * 0.18;
        const base = P.length / 3;
        const ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i <= SEG; i++) {
          const t = i / SEG;
          const along = reach * t;
          const hy = 0.22 * Math.sin(Math.PI * Math.min(1, t * 0.8)) - droop * t * t;
          const w = wid * (0.30 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.88 + 0.08))) * 0.5;
          const cx = ca * along, cz = sa * along, cy = y0 + hy;
          const sx = -sa * w, sz = ca * w;
          // gentle trough so the frond reads as a leafy bough, not a flat ribbon
          const lift = w * 0.22;
          [[-1, 0], [1, 1]].forEach(s => {
            P.push(cx + sx * s[0], cy + lift, cz + sz * s[0]);
            const up = 0.55, out = 0.45;
            let nx = ca * out, ny = up, nz = sa * out; const nl = Math.hypot(nx, ny, nz); N.push(nx / nl, ny / nl, nz / nl);
            const tone = ntSmooth(0, 1, 0.25 + t * 0.55 + ti * 0.05 + (rnd() - 0.5) * 0.12);
            ntToneColor(col, pal, tone * 0.85, (rnd() - 0.5));
            C.push(col.r, col.g, col.b); U.push(s[1], t);
          });
        }
        for (let i = 0; i < SEG; i++) {
          const a0 = base + i * 2;
          I.push(a0, a0 + 1, a0 + 3, a0, a0 + 3, a0 + 2);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    return g;
  }
  function ntTubeGeo(pts, rBase, rTip, segs, radial, uvScale) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const g = makeTaperedBranch(curve, segs, rBase, rTip, radial);
    return g;
  }
  let ntKit = null;
  function getNaturalTreeKit() {
    if (ntKit) return ntKit;
    const wAmp = (LS.GRAPHICS_CONFIG && LS.GRAPHICS_CONFIG.wind && LS.GRAPHICS_CONFIG.wind.foliageAmp) || 0.10;
    const palB = ntPalette('broad'), palP = ntPalette('pine');
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    // ---- broadleaf ----
    const specs = ntBroadSpecs(101);
    const trunkParts = [];
    trunkParts.push(ntTubeGeo([V(0, 0, 0), V(0.05, 1.0, 0.03), V(-0.06, 2.0, -0.03), V(0.0, 3.1, 0.02), V(0.05, 3.7, 0)], 0.36, 0.14, 12, 9));
    for (let r = 0; r < 5; r++) {
      const ra = r / 5 * Math.PI * 2 + 0.3;
      trunkParts.push(ntTubeGeo([V(Math.cos(ra) * 0.12, 0.65, Math.sin(ra) * 0.12), V(Math.cos(ra) * 0.40, 0.22, Math.sin(ra) * 0.40), V(Math.cos(ra) * 0.78, -0.03, Math.sin(ra) * 0.78)], 0.17, 0.05, 5, 6));
    }
    for (let b = 0; b < 4; b++) {
      const ba = b / 4 * Math.PI * 2 + 0.6;
      trunkParts.push(ntTubeGeo([V(0.0, 2.5 + b * 0.18, 0.0), V(Math.cos(ba) * 0.5, 3.2 + b * 0.12, Math.sin(ba) * 0.5), V(Math.cos(ba) * 1.15, 3.95 + b * 0.1, Math.sin(ba) * 1.15)], 0.12, 0.04, 6, 6));
    }
    const broad = {
      trunk: ntMerge(trunkParts, true),
      clumps: ntBuildClumps(specs, [0, 4.0, 0], palB, 2, 1),
      cards: ntBuildCards(specs, [0, 4.0, 0], palB, 5309, 15, 1.45, 0.5)
    };

    // ---- pine / conifer ----
    const pTrunkParts = [ntTubeGeo([V(0, 0, 0), V(0.05, 1.8, 0.03), V(-0.04, 3.6, -0.02), V(0.02, 5.5, 0)], 0.30, 0.05, 12, 8)];
    for (let r = 0; r < 4; r++) {
      const ra = r / 4 * Math.PI * 2 + 0.5;
      pTrunkParts.push(ntTubeGeo([V(Math.cos(ra) * 0.1, 0.5, Math.sin(ra) * 0.1), V(Math.cos(ra) * 0.34, 0.15, Math.sin(ra) * 0.34), V(Math.cos(ra) * 0.62, -0.02, Math.sin(ra) * 0.62)], 0.14, 0.04, 4, 6));
    }
    const coreSpecs = [
      [0, 2.2, 0, 1.05, 1.0, 0.78, 1.0, 31, -0.05], [0.05, 3.1, 0, 0.88, 1.0, 0.78, 1.0, 32, 0.0],
      [-0.04, 3.95, 0.03, 0.70, 1.0, 0.8, 1.0, 33, 0.04], [0, 4.7, 0, 0.50, 1.0, 0.85, 1.0, 34, 0.08], [0, 5.35, 0, 0.30, 1.0, 0.9, 1.0, 35, 0.12]
    ];
    const tiers = [];
    const nT = 7;
    for (let t = 0; t < nT; t++) {
      const f = t / (nT - 1);
      tiers.push([1.35 + t * 0.62, 2.35 - f * 1.55, Math.round(11 - f * 5), 1.55 - f * 0.55, 0.95 - f * 0.4]);
    }
    const pine = {
      trunk: ntMerge(pTrunkParts, true),
      core: ntBuildClumps(coreSpecs, [0, 3.6, 0], palP, 2, 0.8),
      fronds: ntBuildFronds(tiers, palP, 4421)
    };

    // ---- materials ----
    const barkTex = getPaintedTex('bark', 1, 2);
    const mats = {
      bark: createGhibliMat(0x7d5f48, {}),
      clump: createGhibliMat(0xffffff, { vertexColors: true, windSway: wAmp }),
      card: createGhibliMat(0xffffff, { vertexColors: true, map: ntGetLeafCardTex(), alphaTest: 0.5, side: THREE.DoubleSide, windSway: wAmp }),
      frond: createGhibliMat(0xffffff, { vertexColors: true, map: ntGetFrondTex(), alphaTest: 0.45, side: THREE.DoubleSide, windSway: wAmp * 0.8 })
    };
    ntKit = { broad: broad, pine: pine, mats: mats };
    return ntKit;
  }

  function updateGhibliFrame(dt, elapsed) {
    GLOBAL.uTime.value = elapsed;
    for (let i = 0; i < pottedPlantSway.length; i++) {
      const pp = pottedPlantSway[i];
      if (!pp || !pp.g) continue;
      pp.g.rotation.z = Math.sin(elapsed * 1.85 + pp.phase) * 0.032;
      pp.g.rotation.x = Math.cos(elapsed * 1.45 + pp.phase) * 0.022;
    }
  }

  function clearWorldSway() {
    pottedPlantSway.length = 0;
  }

  function setTimeLighting(mode, sunPos, fogColor) {
    const gCfg = LS.GRAPHICS_CONFIG || {};
    const sh = gCfg.shader || {};
    GLOBAL.uTimeMode.value = mode || 0.0;
    if (sunPos) GLOBAL.uSunDir.value.copy(sunPos).normalize();
    if (fogColor) GLOBAL.uFogCol.value.copy(fogColor);
    if (sh.rimStrength !== undefined) GLOBAL.uRimStrength.value = sh.rimStrength;
    if (mode === 1) {
      GLOBAL.uShadowTint.value.setHex(0x7c5899);
      GLOBAL.uRimCol.value.setHex(sh.rimColorSunset || 0xffbc84);
    } else if (mode === 2) {
      GLOBAL.uShadowTint.value.setHex(0x32467c);
      GLOBAL.uRimCol.value.setHex(sh.rimColorNight || 0x86b4ff);
    } else {
      GLOBAL.uShadowTint.value.setHex(0x6e84c2);
      GLOBAL.uRimCol.value.setHex(sh.rimColorDay || 0xfff3d0);
    }
  }

  // --------------------------------------------------------------------------
  // AUTOMATIC STATIC GEOMETRY BATCHER (Merges static opaque world meshes by
  // material signature to keep WebGL draw calls < 150 for locked 60 FPS!)
  // --------------------------------------------------------------------------
  function batchStaticWorldMeshes(worldGroup, worldState) {
    if (!worldGroup) return { mergedMeshes: 0, batches: 0 };
    worldGroup.updateMatrixWorld(true);

    // 1. Protect every dynamic / animated / NPC / interactive object automatically!
    const skip = new Set();
    function markTree(obj) {
      if (!obj || skip.has(obj)) return;
      skip.add(obj);
      if (obj.children && obj.children.length) {
        for (let i = 0; i < obj.children.length; i++) markTree(obj.children[i]);
      }
    }
    function walkDynamicRefs(val, depth) {
      if (!val || depth > 3) return;
      if (val.isObject3D) { markTree(val); return; }
      if (Array.isArray(val)) {
        for (let i = 0; i < val.length; i++) walkDynamicRefs(val[i], depth + 1);
      } else if (typeof val === 'object') {
        const keys = Object.keys(val);
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          if (k === 'colliders' || k === 'camWallBoxes' || k === 'zones' || k === 'obbColliders') continue;
          const v = val[k];
          if (v && (v.isObject3D || Array.isArray(v) || (typeof v === 'object' && (v.mesh || v.root || v.group || v.g)))) {
            walkDynamicRefs(v, depth + 1);
          }
        }
      }
    }
    if (worldState) walkDynamicRefs(worldState, 0);
    if (LS.chars && LS.chars.npcs) {
      LS.chars.npcs.forEach(n => { if (n && n.model && n.model.root) markTree(n.model.root); });
    }
    for (let i = 0; i < pottedPlantSway.length; i++) {
      if (pottedPlantSway[i] && pottedPlantSway[i].g) markTree(pottedPlantSway[i].g);
    }

    // 2. Bucket static opaque meshes by canonical material signature
    const buckets = new Map();
    const candidates = [];
    worldGroup.traverse(obj => {
      if (!obj.isMesh || obj.isInstancedMesh || obj.isSkinnedMesh) return;
      if (skip.has(obj) || !obj.visible) return;
      if (obj.userData && (obj.userData.dynamic || obj.userData.noBatch)) return;
      const mat = obj.material;
      if (!mat || Array.isArray(mat)) return;
      const leafSpecies = (mat.userData && mat.userData.ghibliLeafSpecies) || null;
      const isShadow = !!(obj.userData && obj.userData.isContactShadow);
      const isStaticGlass = !leafSpecies && !isShadow && mat.transparent && !mat.map && !mat.alphaTest &&
        typeof mat.opacity === 'number' && mat.opacity >= 0.25 && mat.opacity <= 0.75;
      if ((mat.transparent && !isShadow && !isStaticGlass) || (mat.userData && mat.userData.hasCustomShader)) return;
      if (mat.isShaderMaterial && !leafSpecies) return;
      // Preserve ceiling planes & negative-scale mirrored meshes cleanly
      const geo = obj.geometry;
      if (!geo || !geo.attributes || !geo.attributes.position) return;
      if (obj.matrixWorld.determinant() < 0) return;
      if (geo.type === 'PlaneGeometry' && obj.position.y > 4.2 && obj.position.y < 5.0) return;

      const isSolidUntextured = !leafSpecies && !isShadow && !mat.transparent && !mat.map && !mat.alphaTest;
      const emisHex = (mat.emissive && mat.emissive.getHex() !== 0) ? mat.emissive.getHexString() : '0';
      const emisInt = (emisHex !== '0' && mat.emissiveIntensity !== undefined) ? mat.emissiveIntensity.toFixed(1) : '0';

      const sig = leafSpecies
        ? ('LEAFSP|' + leafSpecies + '|' + (obj.castShadow ? 'cs1' : 'cs0'))
        : (isSolidUntextured
        ? [
            'SOLIDVC',
            mat.type,
            emisHex,
            emisInt,
            mat.roughness !== undefined ? (Math.round(mat.roughness * 2) / 2).toFixed(1) : '-',
            mat.metalness !== undefined ? (Math.round(mat.metalness * 2) / 2).toFixed(1) : '-',
            mat.side,
            mat.normalMap ? mat.normalMap.uuid : 'n0',
            mat.bumpMap ? mat.bumpMap.uuid : 'b0',
            mat.roughnessMap ? mat.roughnessMap.uuid : 'r0',
            mat.gradientMap ? mat.gradientMap.uuid : 'g0',
            obj.castShadow ? 'cs1' : 'cs0',
            'rsx'
          ].join('|')
        : [
            mat.type,
            mat.transparent ? ('tr1:' + (mat.opacity !== undefined ? mat.opacity.toFixed(2) : '1')) : 'tr0',
            mat.color ? mat.color.getHexString() : 'none',
            mat.emissive ? mat.emissive.getHexString() : 'none',
            mat.emissiveIntensity !== undefined ? mat.emissiveIntensity.toFixed(2) : '0',
            mat.roughness !== undefined ? (Math.round(mat.roughness * 2) / 2).toFixed(1) : '-',
            mat.metalness !== undefined ? (Math.round(mat.metalness * 2) / 2).toFixed(1) : '-',
            mat.side,
            mat.alphaTest ? mat.alphaTest.toFixed(2) : '0',
            mat.vertexColors ? 'vc1' : 'vc0',
            mat.map ? mat.map.uuid : 'm0',
            mat.normalMap ? mat.normalMap.uuid : 'n0',
            mat.bumpMap ? mat.bumpMap.uuid : 'b0',
            mat.roughnessMap ? mat.roughnessMap.uuid : 'r0',
            mat.gradientMap ? mat.gradientMap.uuid : 'g0',
            obj.castShadow ? 'cs1' : 'cs0',
            'rsx'
          ].join('|'));

      let b = buckets.get(sig);
      if (!b) {
        b = { mat, leafSpecies, isSolidUntextured, hasEmissive: emisHex !== '0', castShadow: obj.castShadow, receiveShadow: true, meshes: [] };
        buckets.set(sig, b);
      }
      b.meshes.push(obj);
      candidates.push(obj);
    });

    // 3. Merge each bucket with >= 2 meshes into a single BufferGeometry
    let mergedMeshes = 0;
    let batches = 0;
    const normalMat = new THREE.Matrix3();
    const vPos = new THREE.Vector3();
    const vNorm = new THREE.Vector3();

    buckets.forEach(bucket => {
      const list = bucket.meshes;
      if (list.length < 2) return;

      const isLeaf = !!bucket.leafSpecies;
      const bakeSolidVC = !!bucket.isSolidUntextured;
      const needUV = isLeaf || !!(bucket.mat.map || bucket.mat.normalMap || bucket.mat.bumpMap || bucket.mat.roughnessMap);
      const allHaveColor = list.every(m => !!(m.geometry.attributes && m.geometry.attributes.color));
      const useColor = bakeSolidVC || !!(bucket.mat.vertexColors && allHaveColor);

      const geos = [];
      let totalVerts = 0;
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        if (!g.attributes.normal) g.computeVertexNormals();
        totalVerts += g.attributes.position.count;
        const mc = (m.material && m.material.color) ? m.material.color : null;
        geos.push({ geo: g, matWorld: m.matrixWorld, col: mc });
      }
      if (totalVerts === 0) return;

      const posArr = new Float32Array(totalVerts * 3);
      const normArr = new Float32Array(totalVerts * 3);
      const uvArr = needUV ? new Float32Array(totalVerts * 2) : null;
      const colArr = useColor ? new Float32Array(totalVerts * 3) : null;
      const aoArr = isLeaf ? new Float32Array(totalVerts) : null;

      let vOffset = 0;
      for (let i = 0; i < geos.length; i++) {
        const { geo, matWorld, col } = geos[i];
        const pa = geo.attributes.position;
        const na = geo.attributes.normal;
        const ua = geo.attributes.uv;
        const ca = geo.attributes.color;
        const aoa = geo.attributes.aAO;
        const cr = col ? col.r : 1, cg = col ? col.g : 1, cb = col ? col.b : 1;
        normalMat.getNormalMatrix(matWorld);

        for (let v = 0; v < pa.count; v++) {
          vPos.fromBufferAttribute(pa, v).applyMatrix4(matWorld);
          const o3 = (vOffset + v) * 3;
          posArr[o3] = vPos.x; posArr[o3 + 1] = vPos.y; posArr[o3 + 2] = vPos.z;

          vNorm.fromBufferAttribute(na, v).applyMatrix3(normalMat).normalize();
          normArr[o3] = vNorm.x; normArr[o3 + 1] = vNorm.y; normArr[o3 + 2] = vNorm.z;

          if (uvArr) {
            const o2 = (vOffset + v) * 2;
            if (ua) { uvArr[o2] = ua.getX(v); uvArr[o2 + 1] = ua.getY(v); }
            else { uvArr[o2] = 0; uvArr[o2 + 1] = 0; }
          }
          if (colArr) {
            if (bakeSolidVC) {
              const vr = ca ? ca.getX(v) : 1, vg = ca ? ca.getY(v) : 1, vb = ca ? ca.getZ(v) : 1;
              colArr[o3] = cr * vr; colArr[o3 + 1] = cg * vg; colArr[o3 + 2] = cb * vb;
            } else if (ca) {
              colArr[o3] = ca.getX(v); colArr[o3 + 1] = ca.getY(v); colArr[o3 + 2] = ca.getZ(v);
            }
          }
          if (aoArr) {
            aoArr[vOffset + v] = aoa ? aoa.getX(v) : 0.8;
          }
        }
        vOffset += pa.count;
        geo.dispose();
      }

      const merged = new THREE.BufferGeometry();
      merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
      if (uvArr) merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
      if (colArr) merged.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
      if (aoArr) merged.setAttribute('aAO', new THREE.BufferAttribute(aoArr, 1));
      merged.computeBoundingSphere();

      let batchMat = bucket.mat;
      if (bakeSolidVC) {
        batchMat = bucket.mat.clone();
        batchMat.color.setHex(0xffffff);
        batchMat.vertexColors = true;
        batchMat.needsUpdate = true;
        if (bucket.hasEmissive && worldState && Array.isArray(worldState.warmWindowMats)) {
          worldState.warmWindowMats.push({ mat: batchMat, mult: 1.0 });
        }
      }

      const batchMesh = new THREE.Mesh(merged, batchMat);
      batchMesh.castShadow = bucket.castShadow;
      batchMesh.receiveShadow = bucket.receiveShadow;
      batchMesh.userData.isStaticBatch = true;
      worldGroup.add(batchMesh);

      for (let i = 0; i < list.length; i++) {
        const old = list[i];
        if (old.parent) old.parent.remove(old);
      }
      mergedMeshes += list.length;
      batches++;
    });

    return { mergedMeshes, batches };
  }

  LS.ghibli = {
    QUALITY_PRESETS: QUALITY_PRESETS,
    GLOBAL: GLOBAL,
    isTouchOrPhone: isTouchOrPhone,
    detectDefaultQuality: function () {
      return isTouchOrPhone() ? 'balanced' : 'high';
    },
    getQualityConfig: function (q) {
      const key = q || (LS.state && LS.state.quality) || 'balanced';
      return QUALITY_PRESETS[key] || QUALITY_PRESETS.balanced;
    },
    getToonRamp: getToonRamp,
    getPaintedTex: getPaintedTex,
    getMicroDetailMaps: getMicroDetailMaps,
    applyStylizedShader: applyStylizedShader,
    batchStaticWorldMeshes: batchStaticWorldMeshes,
    getLeafBrushTexture: getLeafBrushTexture,
    getLeafCutoutTexture: getLeafCutoutTexture,
    getBarkTexture: getBarkTexture,
    createGhibliMat: createGhibliMat,
    createGhibliSkinMat: createGhibliSkinMat,
    addInkOutline: addInkOutline,
    addLeafClusters: addLeafClusters,
    addLeafCardShell: addLeafCardShell,
    buildGhibliTree: buildGhibliTree,
    buildPaintedPottedPlant: buildPaintedPottedPlant,
    populateFlowerbox: populateFlowerbox,
    buildOrangeTree: buildOrangeTree,
    createWaterJetArc: createWaterJetArc,
    createGhibliWaterMat: createGhibliWaterMat,
    createFoamRingMaterial: createFoamRingMaterial,
    createMultiLobeCanopyGeo: createMultiLobeCanopyGeo,
    getNaturalTreeKit: getNaturalTreeKit,
    update: updateGhibliFrame,
    clearWorldSway: clearWorldSway,
    setTimeLighting: setTimeLighting
  };
})(window.LailaSalma);
