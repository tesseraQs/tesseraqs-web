/* ==========================================================================
   tesseraQs Sovereign Visual Effects & Observatory Canvas Engine (v5.0)
   100% vanilla ES2022, zero external CDNs, zero auto-loopback fetches.
   Auto-activates only canvases present on the current page:
     - #sovereign-bg-canvas      (WebGL2/WebGL1 GLSL Aurora + Geodesic Lattice
                                  with seamless Canvas2D fallback)
     - #mesh-topology-canvas     (Curved Bezier conduits + click-to-card highlight)
     - #plasma-wave-canvas       (Dual mirrored palindromic oscilloscope)
     - #wafq-viz-canvas          (Spectral ImageData heatmap up to 369x369 + RDWT ring)
     - #cmid-radar-canvas        (Tri-Axis PSY/NESTED/ASYM radar + Shannon entropy wave)
     - #bft-ring-canvas          (8-Node Hamalatul 'Arsh BFT constellation & >=6/8 gauge)
     - #hypercomplex-viz-canvas  (4D/8D Cayley-Dickson orbital projection + norm sphere)
     - #portal-arch-canvas       (Monorepo service-mesh & port telemetry constellation)
     - #docs-metrics-canvas      (Interactive orbital API ring: 95 paths / 7 services)
     - #research-math-canvas     (Interactive DFRYY / Wafq Lattice / 8D Fano Plane)
     - #security-shield-canvas   (Concentric Zero-Trust Shield radar)
     - #rift-404-canvas          (Deconstructed 4D Tesseract dimensional rift vortex)
   Exposes: window.TesseraFX = { refreshTheme, resizeAll }
   ========================================================================== */
(function (global) {
  'use strict';

  const THEMES = {
    aether: {
      bg: '#02040a',
      elevated: '#060b16',
      c1: '#00f0ff',
      c2: '#a855f7',
      c3: '#f5b942',
      ok: '#10b981',
      warn: '#f59e0b',
      danger: '#fb7185',
      ink: '#e2e8f0',
      muted: '#94a3b8',
    },
    gold: {
      bg: '#060509',
      elevated: '#0e0b12',
      c1: '#fbbf24',
      c2: '#10b981',
      c3: '#f8fafc',
      ok: '#10b981',
      warn: '#f59e0b',
      danger: '#fb7185',
      ink: '#f8fafc',
      muted: '#cbbba0',
    },
    omega: {
      bg: '#070308',
      elevated: '#120813',
      c1: '#fb7185',
      c2: '#f59e0b',
      c3: '#38bdf8',
      ok: '#10b981',
      warn: '#f59e0b',
      danger: '#fb7185',
      ink: '#fce7f3',
      muted: '#b896a9',
    },
  };

  function hexToRgb(hex) {
    const clean = String(hex || '#00f0ff').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgba(hexOrRgb, alpha) {
    const rgb = Array.isArray(hexOrRgb) ? hexOrRgb : hexToRgb(hexOrRgb);
    return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${alpha})`;
  }

  function mixRgb(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ];
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  const reducedMotionQuery =
    window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function getThemeKey() {
    const t = document.documentElement.getAttribute('data-theme');
    return THEMES[t] ? t : 'aether';
  }

  function getFxMode() {
    return document.documentElement.getAttribute('data-fx') === 'lite' ? 'lite' : 'max';
  }

  function isMotionActive() {
    if (document.hidden) return false;
    if (reducedMotionQuery && reducedMotionQuery.matches) return false;
    if (getFxMode() === 'lite') return false;
    return true;
  }

  function buildPaletteState(key) {
    const p = THEMES[key] || THEMES.aether;
    return {
      key,
      raw: p,
      bg: hexToRgb(p.bg),
      c1: hexToRgb(p.c1),
      c2: hexToRgb(p.c2),
      c3: hexToRgb(p.c3),
      ok: hexToRgb(p.ok),
      warn: hexToRgb(p.warn),
      danger: hexToRgb(p.danger),
      ink: hexToRgb(p.ink),
      muted: hexToRgb(p.muted),
    };
  }

  let targetPalette = buildPaletteState(getThemeKey());
  let currentPalette = buildPaletteState(getThemeKey());

  function stepPalette(dt) {
    const alpha = isMotionActive() ? clamp(dt * 4.5, 0.04, 1) : 1;
    const keys = ['bg', 'c1', 'c2', 'c3', 'ok', 'warn', 'danger', 'ink', 'muted'];
    keys.forEach((k) => {
      currentPalette[k] = mixRgb(currentPalette[k], targetPalette[k], alpha);
    });
    currentPalette.key = targetPalette.key;
    currentPalette.raw = targetPalette.raw;
  }

  // Global pointer tracking for subtle cross-canvas reactivity
  const pointer = {
    x: 0.5,
    y: 0.35,
    tx: 0.5,
    ty: 0.35,
    vx: 0,
    vy: 0,
    scroll: 0,
  };

  window.addEventListener(
    'pointermove',
    (ev) => {
      if (ev.pointerType === 'touch') return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = clamp(ev.clientX / w, 0, 1);
      const ny = clamp(ev.clientY / h, 0, 1);
      pointer.vx = clamp(pointer.vx + (nx - pointer.tx) * 2.2, -1.5, 1.5);
      pointer.vy = clamp(pointer.vy + (ny - pointer.ty) * 2.2, -1.5, 1.5);
      pointer.tx = nx;
      pointer.ty = ny;
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      pointer.scroll = clamp(window.scrollY / maxS, 0, 1);
    },
    { passive: true }
  );

  // Canvas registry managed by one master rAF loop + ResizeObserver + IntersectionObserver
  const controllers = [];
  let masterRaf = 0;
  let lastTs = 0;
  let simTime = 0;
  let resizeObserver = null;
  let visObserver = null;

  function sizeCanvas2D(ctrl, maxDpr) {
    const canvas = ctrl.canvas;
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || (canvas.parentElement ? canvas.parentElement.clientWidth : 0) || ctrl.minW || 300;
    const cssH = rect.height || ctrl.minH || 220;
    if (cssW < 2 || cssH < 2) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 2);
    const pw = Math.max(2, Math.round(cssW * dpr));
    const ph = Math.max(2, Math.round(cssH * dpr));
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctrl.w = cssW;
    ctrl.h = cssH;
    ctrl.dpr = dpr;
    return true;
  }

  function registerController(ctrl) {
    ctrl.visible = true;
    ctrl.dirty = true;
    controllers.push(ctrl);

    if (resizeObserver && ctrl.canvas.parentElement) {
      resizeObserver.observe(ctrl.canvas);
    }
    if (visObserver && !ctrl.alwaysVisible) {
      visObserver.observe(ctrl.canvas);
    }
    ctrl.resize();
    ctrl.render(simTime, 0.016, currentPalette);
  }

  function ensureLoop() {
    if (masterRaf || !isMotionActive()) return;
    lastTs = performance.now();
    masterRaf = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (masterRaf) {
      window.cancelAnimationFrame(masterRaf);
      masterRaf = 0;
    }
  }

  function drawAllStatic() {
    targetPalette = buildPaletteState(getThemeKey());
    stepPalette(1);
    controllers.forEach((c) => {
      c.resize();
      if (c.visible || c.alwaysVisible || c.dirty) {
        c.render(simTime, 0.016, currentPalette);
        c.dirty = false;
      }
    });
  }

  function tick(ts) {
    masterRaf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    // Smooth pointer state
    pointer.x += (pointer.tx - pointer.x) * clamp(dt * 6, 0.05, 1);
    pointer.y += (pointer.ty - pointer.y) * clamp(dt * 6, 0.05, 1);
    pointer.vx *= Math.pow(0.08, dt);
    pointer.vy *= Math.pow(0.08, dt);

    stepPalette(dt);

    if (!isMotionActive()) {
      drawAllStatic();
      return;
    }

    simTime += dt;
    for (let i = 0; i < controllers.length; i += 1) {
      const c = controllers[i];
      if (c.alwaysVisible || c.visible || c.dirty) {
        c.render(simTime, dt, currentPalette);
        c.dirty = false;
      }
    }

    masterRaf = window.requestAnimationFrame(tick);
  }

  function markDirty(idOrCtrl) {
    const ctrl = typeof idOrCtrl === 'string' ? controllers.find((c) => c.id === idOrCtrl) : idOrCtrl;
    if (!ctrl) return;
    ctrl.dirty = true;
    if (!isMotionActive()) {
      ctrl.resize();
      ctrl.render(simTime, 0.016, currentPalette);
      ctrl.dirty = false;
    } else {
      ensureLoop();
    }
  }

  /* ========================================================================
     1. GLOBAL BACKGROUND: #sovereign-bg-canvas
        WebGL2/WebGL1 GLSL Volumetric Aurora + Geodesic Lattice Shader
        + Seamless High-DPI Canvas2D Geodesic Star-Lattice Fallback
     ======================================================================== */
  function createSovereignBackground(canvas) {
    let gl = null;
    let glProgram = null;
    let glUniforms = null;
    let glFailed = false;
    let ctx2d = null;

    // Deterministic seeded stars for Canvas2D fallback
    const stars = [];
    let seed = 369114;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 92; i += 1) {
      stars.push({
        x: rand(),
        y: rand(),
        vx: (rand() - 0.5) * 0.012,
        vy: (rand() - 0.5) * 0.009,
        r: 0.7 + rand() * 1.9,
        tw: rand() * Math.PI * 2,
        c: i % 3,
      });
    }

    const VERT_SRC = [
      'attribute vec2 aPos;',
      'void main() {',
      '  gl_Position = vec4(aPos, 0.0, 1.0);',
      '}',
    ].join('\n');

    const FRAG_SRC = [
      'precision mediump float;',
      'uniform vec2 uRes;',
      'uniform float uTime;',
      'uniform vec2 uPointer;',
      'uniform vec2 uVel;',
      'uniform float uScroll;',
      'uniform vec3 uBg;',
      'uniform vec3 uC1;',
      'uniform vec3 uC2;',
      'uniform vec3 uC3;',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(234.34, 435.345));',
      '  p += dot(p, p + 34.23);',
      '  return fract(p.x * p.y);',
      '}',
      'float noise(vec2 p) {',
      '  vec2 i = floor(p);',
      '  vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  float a = hash21(i);',
      '  float b = hash21(i + vec2(1.0, 0.0));',
      '  float c = hash21(i + vec2(0.0, 1.0));',
      '  float d = hash21(i + vec2(1.0, 1.0));',
      '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
      '}',
      'float fbm(vec2 p) {',
      '  float v = 0.0;',
      '  float a = 0.5;',
      '  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);',
      '  for (int i = 0; i < 4; i++) {',
      '    v += a * noise(p);',
      '    p = rot * p * 2.02 + vec2(1.7, 9.2);',
      '    a *= 0.5;',
      '  }',
      '  return v;',
      '}',
      'float hexLine(vec2 p) {',
      '  vec2 q = vec2(p.x * 1.1547, p.y + p.x * 0.57735);',
      '  vec2 pi = floor(q);',
      '  vec2 pf = fract(q);',
      '  float v = mod(pi.x + pi.y, 3.0);',
      '  float ca = step(1.0, v);',
      '  float cb = step(2.0, v);',
      '  vec2 ma = step(pf.xy, pf.yx);',
      '  float e = dot(ma, 1.0 - pf.yx + ca * (pf.x + pf.y - 1.0) + cb * (pf.yx - 2.0 * pf.xy));',
      '  return smoothstep(0.032, 0.0, abs(e - 0.0));',
      '}',
      'void main() {',
      '  vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));',
      '  float aspect = uRes.x / max(uRes.y, 1.0);',
      '  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);',
      '  vec2 ptr = (vec2(uPointer.x, 1.0 - uPointer.y) - 0.5) * vec2(aspect, 1.0);',
      '  float speed = length(uVel);',
      '  float t = uTime * 0.14;',
      '  vec2 drift = vec2(uScroll * 0.28, -uScroll * 0.52) + uVel * 0.04;',
      '  vec2 ap = p * 1.7 + drift;',
      '  float n1 = fbm(ap + vec2(t, -t * 0.6));',
      '  float n2 = fbm(ap * 1.35 + vec2(-t * 0.8 + n1 * 0.9, t * 0.5));',
      '  float ribbon1 = exp(-abs(p.y + 0.18 * sin(p.x * 2.2 + t * 2.0) - (n1 - 0.45) * 0.65) * 3.8);',
      '  float ribbon2 = exp(-abs(p.y - 0.14 * cos(p.x * 1.8 - t * 1.6) + (n2 - 0.5) * 0.55) * 4.5);',
      '  float glowPtr = exp(-length(p - ptr) * 2.4) * (0.28 + 0.22 * clamp(speed, 0.0, 1.0));',
      '  vec3 col = uBg;',
      '  col += uC1 * (ribbon1 * 0.14 + n2 * 0.03 + glowPtr * 0.17);',
      '  col += uC2 * (ribbon2 * 0.15 + n1 * 0.035);',
      '  col += uC3 * (pow(max(ribbon1 * ribbon2, 0.0001), 0.7) * 0.22);',
      '  // Geodesic hexagonal lattice reacting softly to scroll & pointer',
      '  vec2 gp = p * (4.6 + sin(uScroll * 3.14159) * 0.6) + vec2(0.0, uScroll * 1.8) + ptr * -0.18;',
      '  float grid = hexLine(gp);',
      '  float mask = smoothstep(1.35, 0.18, length(p - ptr * 0.35));',
      '  float wave = 0.5 + 0.5 * sin(length(p - ptr) * 8.0 - uTime * 1.4);',
      '  col += mix(uC1, uC2, clamp(p.x * 0.5 + 0.5, 0.0, 1.0)) * grid * (0.045 + 0.05 * wave * mask + 0.04 * glowPtr);',
      '  // Subtle starfield micro-specks',
      '  vec2 sg = floor((p + vec2(0.0, uScroll * 0.18)) * 42.0);',
      '  float sr = hash21(sg);',
      '  if (sr > 0.992) {',
      '    vec2 sf = fract((p + vec2(0.0, uScroll * 0.18)) * 42.0) - 0.5;',
      '    float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + sr * 4.0) + sr * 62.0);',
      '    float star = smoothstep(0.16, 0.01, length(sf)) * twinkle;',
      '    col += mix(uC1, uC3, fract(sr * 17.0)) * star * 0.55;',
      '  }',
      '  // Soft vignette',
      '  float vig = 1.0 - smoothstep(0.45, 1.35, length(p * vec2(0.82, 1.0)));',
      '  col = mix(uBg * 0.85, col, mix(0.62, 1.0, vig));',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n');

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function initWebGL() {
      if (glFailed) return false;
      try {
        const opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
        gl =
          canvas.getContext('webgl2', opts) ||
          canvas.getContext('webgl', opts) ||
          canvas.getContext('experimental-webgl', opts);
      } catch (_err) {
        gl = null;
      }
      if (!gl) {
        glFailed = true;
        return false;
      }
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        gl = null;
        glFailed = true;
        return false;
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        gl = null;
        glFailed = true;
        return false;
      }
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      glProgram = prog;
      glUniforms = {
        uRes: gl.getUniformLocation(prog, 'uRes'),
        uTime: gl.getUniformLocation(prog, 'uTime'),
        uPointer: gl.getUniformLocation(prog, 'uPointer'),
        uVel: gl.getUniformLocation(prog, 'uVel'),
        uScroll: gl.getUniformLocation(prog, 'uScroll'),
        uBg: gl.getUniformLocation(prog, 'uBg'),
        uC1: gl.getUniformLocation(prog, 'uC1'),
        uC2: gl.getUniformLocation(prog, 'uC2'),
        uC3: gl.getUniformLocation(prog, 'uC3'),
      };

      canvas.addEventListener(
        'webglcontextlost',
        (ev) => {
          ev.preventDefault();
          gl = null;
          glProgram = null;
          glFailed = true;
          ctx2d = canvas.getContext('2d');
        },
        false
      );
      return true;
    }

    const useGL = initWebGL();
    if (!useGL) {
      ctx2d = canvas.getContext('2d');
    }

    function renderFallback2D(t, pal, w, h) {
      if (!ctx2d) return;
      ctx2d.save();
      ctx2d.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);

      // Base background
      ctx2d.fillStyle = rgba(pal.bg, 1);
      ctx2d.fillRect(0, 0, w, h);

      // Layered aurora radials
      const g1 = ctx2d.createRadialGradient(
        w * (0.18 + Math.sin(t * 0.16) * 0.06 + (pointer.x - 0.5) * 0.1),
        h * (0.22 + Math.cos(t * 0.13) * 0.05),
        10,
        w * 0.25,
        h * 0.25,
        Math.max(w, h) * 0.58
      );
      g1.addColorStop(0, rgba(pal.c1, 0.16));
      g1.addColorStop(0.55, rgba(pal.c1, 0.04));
      g1.addColorStop(1, rgba(pal.bg, 0));
      ctx2d.fillStyle = g1;
      ctx2d.fillRect(0, 0, w, h);

      const g2 = ctx2d.createRadialGradient(
        w * (0.82 - Math.cos(t * 0.14) * 0.05),
        h * (0.18 + pointer.scroll * 0.35),
        10,
        w * 0.8,
        h * 0.2,
        Math.max(w, h) * 0.55
      );
      g2.addColorStop(0, rgba(pal.c2, 0.18));
      g2.addColorStop(0.5, rgba(pal.c3, 0.05));
      g2.addColorStop(1, rgba(pal.bg, 0));
      ctx2d.fillStyle = g2;
      ctx2d.fillRect(0, 0, w, h);

      // Geodesic star-lattice grid
      const step = Math.max(64, Math.min(98, Math.round(w / 14)));
      const yOff = (pointer.scroll * 80) % step;
      ctx2d.strokeStyle = rgba(pal.c1, 0.055);
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      for (let x = -step; x <= w + step; x += step) {
        ctx2d.moveTo(x, 0);
        ctx2d.lineTo(x + h * 0.12, h);
        ctx2d.moveTo(x, 0);
        ctx2d.lineTo(x - h * 0.12, h);
      }
      for (let y = -yOff; y <= h + step; y += step * 0.866) {
        ctx2d.moveTo(0, y);
        ctx2d.lineTo(w, y);
      }
      ctx2d.stroke();

      // Sacred concentric rings around right observatory focus
      const cx = w * 0.72 + (pointer.x - 0.5) * 28;
      const cy = h * 0.42 + (pointer.y - 0.5) * 22;
      const baseR = Math.min(w, h) * 0.28;
      ctx2d.strokeStyle = rgba(pal.c2, 0.08);
      for (let k = 1; k <= 3; k += 1) {
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, baseR * k * 0.65, t * 0.04 * k, t * 0.04 * k + Math.PI * 1.65);
        ctx2d.stroke();
      }

      // Constellation nodes + connecting filaments
      const maxDist = Math.min(w, h) * 0.21;
      const pts = stars.map((s) => {
        const sx = ((s.x + t * s.vx + 10) % 1) * w;
        const sy = ((s.y + t * s.vy - pointer.scroll * 0.08 + 10) % 1) * h;
        return { x: sx, y: sy, s };
      });
      ctx2d.lineWidth = 0.8;
      for (let i = 0; i < pts.length; i += 1) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j += 1) {
          const b = pts[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            ctx2d.strokeStyle = rgba(a.s.c === 1 ? pal.c2 : pal.c1, (1 - d / maxDist) * 0.14);
            ctx2d.beginPath();
            ctx2d.moveTo(a.x, a.y);
            ctx2d.lineTo(b.x, b.y);
            ctx2d.stroke();
          }
        }
      }
      pts.forEach(({ x, y, s }) => {
        const tw = 0.45 + 0.55 * Math.sin(t * 1.6 + s.tw);
        const col = s.c === 0 ? pal.c1 : s.c === 1 ? pal.c2 : pal.c3;
        ctx2d.fillStyle = rgba(col, 0.35 + tw * 0.45);
        ctx2d.beginPath();
        ctx2d.arc(x, y, s.r, 0, Math.PI * 2);
        ctx2d.fill();
      });

      ctx2d.restore();
    }

    const ctrl = {
      id: 'sovereign-bg-canvas',
      canvas,
      alwaysVisible: true,
      w: window.innerWidth,
      h: window.innerHeight,
      dpr: 1,
      resize() {
        const cssW = Math.max(1, window.innerWidth);
        const cssH = Math.max(1, window.innerHeight);
        // Cap WebGL pixel ratio at 1.25 for silky 60fps volumetric aurora across 4K displays
        const dpr = gl ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 1.75);
        const pw = Math.round(cssW * dpr);
        const ph = Math.round(cssH * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
        ctrl.w = cssW;
        ctrl.h = cssH;
        ctrl.dpr = dpr;
        if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
      },
      render(t, _dt, pal) {
        if (gl && glProgram) {
          gl.useProgram(glProgram);
          gl.uniform2f(glUniforms.uRes, canvas.width, canvas.height);
          gl.uniform1f(glUniforms.uTime, t);
          gl.uniform2f(glUniforms.uPointer, pointer.x, pointer.y);
          gl.uniform2f(glUniforms.uVel, pointer.vx, pointer.vy);
          gl.uniform1f(glUniforms.uScroll, pointer.scroll);
          gl.uniform3f(glUniforms.uBg, pal.bg[0] / 255, pal.bg[1] / 255, pal.bg[2] / 255);
          gl.uniform3f(glUniforms.uC1, pal.c1[0] / 255, pal.c1[1] / 255, pal.c1[2] / 255);
          gl.uniform3f(glUniforms.uC2, pal.c2[0] / 255, pal.c2[1] / 255, pal.c2[2] / 255);
          gl.uniform3f(glUniforms.uC3, pal.c3[0] / 255, pal.c3[1] / 255, pal.c3[2] / 255);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        } else {
          if (!ctx2d) ctx2d = canvas.getContext('2d');
          renderFallback2D(t, pal, ctrl.w, ctrl.h);
        }
      },
    };
    return ctrl;
  }

  /* ========================================================================
     2. #mesh-topology-canvas — Live Curved Bezier Node Topology
     ======================================================================== */
  function createMeshTopology(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const NODE_DEFS = [
      { id: 'core', label: 'ASGI Core', port: ':8000', match: ':8000', ang: -Math.PI * 0.78, dist: 0.37 },
      { id: 'bridge', label: 'Antigravity', port: ':8010', match: ':8010', ang: -Math.PI * 0.22, dist: 0.37 },
      { id: 'scribe', label: 'Scribe Go', port: ':8080', match: ':8080', ang: 0.08, dist: 0.4 },
      { id: 'c2', label: 'OMEGA C2', port: ':5000', match: ':5000', ang: Math.PI * 0.88, dist: 0.4 },
      { id: 'ui', label: 'Command GUI', port: ':3000', match: ':3000', ang: Math.PI * 0.62, dist: 0.36 },
      { id: 'android', label: 'Android IDE', port: 'v2.0 SSE', match: 'Android', parent: 'bridge', ang: Math.PI * 0.32, dist: 0.38 },
    ];

    let statuses = { enclave: 'online', core: 'standby', bridge: 'standby', scribe: 'standby', c2: 'standby', ui: 'standby', android: 'standby' };
    let latencies = {};
    let hoverIdx = -1;
    let nodePositions = [];

    function syncFromConnectivity(detail) {
      const st = detail || (global.TesseraConnectivity && global.TesseraConnectivity.getState && global.TesseraConnectivity.getState());
      if (!st || !st.nodes) return;
      ['enclave', 'core', 'bridge', 'scribe', 'c2', 'ui'].forEach((k) => {
        if (st.nodes[k]) {
          statuses[k] = st.nodes[k].status || 'standby';
          latencies[k] = st.nodes[k].latencyMs;
        }
      });
      statuses.android = statuses.bridge === 'online' ? 'online' : 'standby';
      markDirty(ctrl);
    }

    document.addEventListener('tessera:connectivity-updated', (ev) => syncFromConnectivity(ev.detail));

    function bezierPt(p0, cp, p1, u) {
      const inv = 1 - u;
      return {
        x: inv * inv * p0.x + 2 * inv * u * cp.x + u * u * p1.x,
        y: inv * inv * p0.y + 2 * inv * u * cp.y + u * u * p1.y,
      };
    }

    canvas.addEventListener('pointermove', (ev) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      let hit = -1;
      nodePositions.forEach((np, i) => {
        if (Math.hypot(mx - np.x, my - np.y) < np.hitR) hit = i;
      });
      if (hit !== hoverIdx) {
        hoverIdx = hit;
        canvas.style.cursor = hit >= 0 ? 'pointer' : 'default';
        markDirty(ctrl);
      }
    });

    canvas.addEventListener('click', (ev) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      const hitNode = nodePositions.find((np) => Math.hypot(mx - np.x, my - np.y) < np.hitR);
      if (!hitNode) return;
      const grid = document.getElementById('mesh-node-grid');
      if (!grid) return;
      const cards = Array.from(grid.querySelectorAll('.node-card'));
      const targetCard =
        hitNode.id === 'enclave'
          ? cards[0]
          : cards.find((c) => c.textContent && c.textContent.includes(hitNode.match)) ||
            cards.find((c) => c.textContent && c.textContent.includes(':8010'));
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const prevShadow = targetCard.style.boxShadow;
        const prevBorder = targetCard.style.borderColor;
        targetCard.style.borderColor = currentPalette.raw.c1;
        targetCard.style.boxShadow = `0 0 0 2px ${rgba(currentPalette.c1, 0.55)}, 0 0 28px ${rgba(currentPalette.c1, 0.35)}`;
        window.setTimeout(() => {
          targetCard.style.boxShadow = prevShadow;
          targetCard.style.borderColor = prevBorder;
        }, 1600);
      }
    });

    const ctrl = {
      id: 'mesh-topology-canvas',
      canvas,
      minW: 320,
      minH: 250,
      w: 600,
      h: 280,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Background telemetry rings
        const cx = w * 0.5;
        const cy = h * 0.5;
        const rx = w * 0.37;
        const ry = h * 0.36;

        ctx.strokeStyle = rgba(pal.c1, 0.11);
        ctx.lineWidth = 1;
        [0.48, 0.82, 1.08].forEach((m) => {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx * m, ry * m, 0, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Subtle sweeping arc
        const swAng = t * 0.55;
        ctx.strokeStyle = rgba(pal.c1, 0.25);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.82, ry * 0.82, 0, swAng, swAng + 0.65);
        ctx.stroke();

        // Build node coords
        const hub = { id: 'enclave', label: 'Sovereign Enclave', port: 'HTTPS :443', match: 'Enclave', x: cx, y: cy, hitR: 34 };
        nodePositions = [hub];
        const byId = { enclave: hub };

        NODE_DEFS.forEach((def, idx) => {
          const padX = Math.min(54, w * 0.14);
          const rawX = cx + Math.cos(def.ang) * (w * def.dist);
          const rawY = cy + Math.sin(def.ang) * (h * 0.35);
          const x = clamp(rawX, padX, w - padX);
          const y = clamp(rawY, 26, h - 46);
          const np = { ...def, x, y, idx, hitR: 28 };
          nodePositions.push(np);
          byId[def.id] = np;
        });

        // Draw curved Bezier conduits + glowing packet pulses
        NODE_DEFS.forEach((def, idx) => {
          const src = byId[def.parent || 'enclave'];
          const dst = byId[def.id];
          const st = statuses[def.id] || 'standby';
          const isOnline = st === 'online';
          const isOff = st === 'offline';
          const col = isOnline ? pal.ok : isOff ? pal.warn : pal.c1;

          const mx = (src.x + dst.x) * 0.5;
          const my = (src.y + dst.y) * 0.5;
          const dx = dst.x - src.x;
          const dy = dst.y - src.y;
          const bend = idx % 2 === 0 ? 0.19 : -0.19;
          const cp = { x: mx - dy * bend, y: my + dx * bend };

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(src.x, src.y);
          ctx.quadraticCurveTo(cp.x, cp.y, dst.x, dst.y);
          ctx.strokeStyle = rgba(col, isOnline ? 0.72 : isOff ? 0.4 : 0.28);
          ctx.lineWidth = isOnline ? 2.2 : 1.4;
          if (!isOnline) ctx.setLineDash([5, 5]);
          ctx.stroke();
          ctx.restore();

          // Traveling packets
          const count = isOnline ? 2 : 1;
          const speed = isOnline ? 0.48 : 0.18;
          for (let k = 0; k < count; k += 1) {
            const u = (t * speed + idx * 0.21 + k * 0.5) % 1;
            const pt = bezierPt(src, cp, dst, u);
            ctx.fillStyle = rgba(col, isOnline ? 0.95 : 0.55);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, isOnline ? 3.8 : 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = rgba(col, 0.22);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, isOnline ? 9 : 6, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Draw satellite nodes
        NODE_DEFS.forEach((def, idx) => {
          const np = byId[def.id];
          const st = statuses[def.id] || 'standby';
          const isOnline = st === 'online';
          const isOff = st === 'offline';
          const col = isOnline ? pal.ok : isOff ? pal.warn : pal.c1;
          const hovered = hoverIdx === idx + 1;
          const r = hovered ? 16 : 13;

          ctx.fillStyle = rgba(col, isOnline ? 0.22 : 0.1);
          ctx.beginPath();
          ctx.arc(np.x, np.y, r + 9 + Math.sin(t * 2.5 + idx) * 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = rgba(pal.bg, 0.94);
          ctx.strokeStyle = rgba(col, hovered ? 1 : 0.82);
          ctx.lineWidth = hovered ? 2.6 : 1.8;
          ctx.beginPath();
          ctx.arc(np.x, np.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = rgba(col, 1);
          ctx.beginPath();
          ctx.arc(np.x, np.y, 4.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.textAlign = 'center';
          ctx.font = '600 11px system-ui, -apple-system, sans-serif';
          ctx.fillStyle = rgba(pal.ink, 0.96);
          ctx.fillText(def.label, np.x, np.y + r + 15);
          ctx.font = '500 10px ui-monospace, Consolas, monospace';
          const lat = latencies[def.id] != null ? ` • ${latencies[def.id]}ms` : '';
          ctx.fillStyle = rgba(col, 0.92);
          ctx.fillText(`${def.port}${lat}`, np.x, np.y + r + 28);
        });

        // Draw center Sovereign Enclave hub
        const hubHover = hoverIdx === 0;
        const hr = hubHover ? 27 : 23;
        const pulse = 1 + Math.sin(t * 2.2) * 0.08;
        ctx.fillStyle = rgba(pal.c1, 0.16);
        ctx.beginPath();
        ctx.arc(cx, cy, hr * 1.65 * pulse, 0, Math.PI * 2);
        ctx.fill();

        const hGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, hr);
        hGrad.addColorStop(0, rgba(pal.c1, 0.55));
        hGrad.addColorStop(1, rgba(pal.c2, 0.35));
        ctx.fillStyle = hGrad;
        ctx.strokeStyle = rgba(pal.c1, 0.95);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, hr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner diamond glyph
        ctx.strokeStyle = rgba(pal.ink, 0.95);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 9);
        ctx.lineTo(cx + 9, cy);
        ctx.lineTo(cx, cy + 9);
        ctx.lineTo(cx - 9, cy);
        ctx.closePath();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '700 11px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = rgba(pal.ink, 0.98);
        ctx.fillText('SOVEREIGN ENCLAVE', cx, cy + hr + 16);
        ctx.font = '500 9.5px ui-monospace, Consolas, monospace';
        ctx.fillStyle = rgba(pal.ok, 0.95);
        ctx.fillText('CLICK NODE -> CARD', cx, cy + hr + 29);

        ctx.restore();
      },
    };

    syncFromConnectivity();
    return ctrl;
  }

  /* ========================================================================
     3. #plasma-wave-canvas — Dual Mirrored Palindromic Harmonic Oscilloscope
     ======================================================================== */
  function createPlasmaWave(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let stageIdx = 0;
    let stageName = 'Zabaniyah & TesseraQs';
    let palIdx = 0;
    let palLabel = 'A';
    let pulseBoost = 0;

    document.addEventListener('tessera:pipeline-change', (ev) => {
      if (!ev.detail) return;
      stageIdx = clamp(Number(ev.detail.index) || 0, 0, 5);
      stageName = ev.detail.stage ? String(ev.detail.stage) : stageName;
      pulseBoost = 1;
      markDirty(ctrl);
    });

    document.addEventListener('tessera:palindrome-change', (ev) => {
      if (!ev.detail) return;
      palIdx = clamp(Number(ev.detail.index) || 0, 0, 12);
      palLabel = ev.detail.label ? String(ev.detail.label) : palLabel;
      pulseBoost = 1;
      markDirty(ctrl);
    });

    const ctrl = {
      id: 'plasma-wave-canvas',
      canvas,
      minW: 320,
      minH: 200,
      w: 640,
      h: 220,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, dt, pal) {
        pulseBoost = Math.max(0, pulseBoost - dt * 1.6);
        const w = ctrl.w;
        const h = ctrl.h;
        const midY = h * 0.52;
        const amp = h * (0.28 + pulseBoost * 0.05);

        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Baseline grid
        const padX = 28;
        const span = Math.max(60, w - padX * 2);
        ctx.strokeStyle = rgba(pal.muted, 0.14);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, midY);
        ctx.lineTo(w - padX, midY);
        ctx.stroke();

        // Center reflection axis (G singularity)
        const gx = w * 0.5;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = rgba(pal.c3, 0.45);
        ctx.beginPath();
        ctx.moveTo(gx, 18);
        ctx.lineTo(gx, h - 18);
        ctx.stroke();
        ctx.restore();

        // Compute mirrored palindromic harmonic waves
        const samples = Math.min(180, Math.max(80, Math.round(span / 4)));
        const freq = 2.4 + stageIdx * 0.35;

        function waveVal(u) {
          const symDist = Math.abs(u - 0.5) * 2; // 0 at G, 1 at A/A'
          const env = Math.sin(u * Math.PI);
          const carrier =
            Math.sin((1 - symDist) * Math.PI * freq - t * 2.2) * 0.62 +
            Math.sin((1 - symDist) * Math.PI * (freq * 2.0) + t * 1.4) * 0.25 +
            Math.cos(symDist * Math.PI * 5.0 - t * 0.9) * 0.13;
          return carrier * (0.35 + env * 0.65);
        }

        // Forward A -> G wave (top positive envelope)
        ctx.beginPath();
        for (let i = 0; i <= samples; i += 1) {
          const u = i / samples;
          const x = padX + u * span;
          const y = midY - Math.abs(waveVal(u)) * amp - waveVal(u) * amp * 0.18;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(pal.c1, 0.92);
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Reverse G -> A' mirrored audit wave (bottom reflection)
        ctx.beginPath();
        for (let i = 0; i <= samples; i += 1) {
          const u = i / samples;
          const x = padX + u * span;
          const y = midY + Math.abs(waveVal(u)) * amp + waveVal(u) * amp * 0.18;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(pal.c2, 0.88);
        ctx.lineWidth = 2.0;
        ctx.stroke();

        // Secondary interference ribbon
        ctx.beginPath();
        for (let i = 0; i <= samples; i += 1) {
          const u = i / samples;
          const x = padX + u * span;
          const y = midY + Math.sin(u * Math.PI * 8 + t * 3) * (6 + pulseBoost * 10) * Math.sin(u * Math.PI);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(pal.c3, 0.48);
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Pipeline 6-stage markers + animated packet pulse
        for (let s = 0; s < 6; s += 1) {
          const sx = padX + (s / 5) * span;
          const active = s === stageIdx;
          ctx.fillStyle = active ? rgba(pal.c3, 1) : rgba(pal.c1, 0.5);
          ctx.beginPath();
          ctx.arc(sx, midY, active ? 6.5 : 3.5, 0, Math.PI * 2);
          ctx.fill();
          if (active) {
            ctx.strokeStyle = rgba(pal.c3, 0.55);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(sx, midY, 12 + Math.sin(t * 5) * 2.5, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.font = '600 9.5px ui-monospace, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = rgba(active ? pal.ink : pal.muted, active ? 1 : 0.72);
          ctx.fillText(`0${s + 1}`, sx, h - 10);
        }

        // Traveling pipeline packet across all 6 stages
        const pu = (t * 0.24) % 1;
        const px = padX + pu * span;
        ctx.fillStyle = rgba(pal.c3, 0.95);
        ctx.beginPath();
        ctx.arc(px, midY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(pal.c3, 0.24);
        ctx.beginPath();
        ctx.arc(px, midY, 12, 0, Math.PI * 2);
        ctx.fill();

        // Palindrome mirror highlight pins (idx & 12 - idx)
        const mirrorIdx = 12 - palIdx;
        [palIdx, mirrorIdx].forEach((pi, k) => {
          const mx = padX + (pi / 12) * span;
          ctx.strokeStyle = rgba(k === 0 ? pal.c1 : pal.c2, 0.5);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(mx, 28);
          ctx.lineTo(mx, h - 26);
          ctx.stroke();
        });

        // Header telemetry text
        ctx.font = '600 10px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = rgba(pal.c1, 0.92);
        if (w < 460) {
          ctx.fillText(`STAGE 0${stageIdx + 1} • A→G / G→A'`, padX, 18);
          ctx.textAlign = 'right';
          ctx.fillStyle = rgba(pal.c2, 0.92);
          ctx.fillText(`${palLabel} • Δ=0`, w - padX, 18);
        } else {
          ctx.fillText(`A→G FORWARD  |  STAGE 0${stageIdx + 1}: ${stageName.slice(0, 26)}`, padX, 18);
          ctx.textAlign = 'right';
          ctx.fillStyle = rgba(pal.c2, 0.92);
          ctx.fillText(`PALINDROME: ${palLabel} ↔ MIRROR  |  Δ_simetri = 0`, w - padX, 18);
        }

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     4. #wafq-viz-canvas — Spectral Heatmap (up to 369x369 ImageData) + RDWT Ring
     ======================================================================== */
  function createWafqViz(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    function buildOddDemo(n) {
      const mat = Array.from({ length: n }, () => new Array(n).fill(0));
      let i = 0;
      let j = Math.floor(n / 2);
      for (let num = 1; num <= n * n; num += 1) {
        mat[i][j] = num;
        const ni = (i - 1 + n) % n;
        const nj = (j + 1) % n;
        if (mat[ni][nj] !== 0) i = (i + 1) % n;
        else {
          i = ni;
          j = nj;
        }
      }
      return mat;
    }

    let state = {
      order: 9,
      magicConstant: 369,
      matrix: buildOddDemo(9),
      energy: 14250,
      vector: [0.85, -0.42, 0.65],
      lastTheme: '',
    };

    const offscreen = document.createElement('canvas');
    const offCtx = offscreen.getContext('2d');
    let heatmapDirty = true;

    document.addEventListener('tessera:wafq-computed', (ev) => {
      const d = ev.detail;
      if (!d) return;
      const ord = clamp(Math.floor(Number(d.order) || 9), 3, 369);
      state.order = ord;
      state.magicConstant = Number(d.magicConstant) || Math.floor((ord * (ord * ord + 1)) / 2);
      if (Array.isArray(d.matrix) && d.matrix.length > 0) {
        state.matrix = d.matrix;
      } else {
        state.matrix = ord % 2 === 1 ? buildOddDemo(Math.min(ord, 369)) : buildOddDemo(9);
      }
      state.energy = Number(d.energy) || 0;
      state.vector = Array.isArray(d.vector) && d.vector.length ? d.vector : [0.85, -0.42, 0.65];
      heatmapDirty = true;
      markDirty(ctrl);
    });

    function rebuildHeatmap(pal) {
      if (!offCtx) return;
      const mat = state.matrix;
      const n = mat.length;
      if (n < 1) return;
      // Direct ImageData buffer capped at 185x185 for instantaneous 369x369 rendering
      const res = n > 185 ? 185 : n;
      offscreen.width = res;
      offscreen.height = res;
      const img = offCtx.createImageData(res, res);
      const data = img.data;
      const maxVal = Math.max(1, n * n);

      for (let y = 0; y < res; y += 1) {
        const sy = Math.min(n - 1, Math.floor((y * n) / res));
        const row = mat[sy];
        for (let x = 0; x < res; x += 1) {
          const sx = Math.min(n - 1, Math.floor((x * n) / res));
          const norm = clamp(((row && row[sx]) || 0) / maxVal, 0, 1);
          const col = norm < 0.5 ? mixRgb(pal.c2, pal.c1, norm * 2) : mixRgb(pal.c1, pal.c3, (norm - 0.5) * 2);
          const diagBoost = sx === sy || sx + sy === n - 1 ? 1.18 : 1;
          const idx = (y * res + x) * 4;
          data[idx] = clamp(Math.round(col[0] * diagBoost), 0, 255);
          data[idx + 1] = clamp(Math.round(col[1] * diagBoost), 0, 255);
          data[idx + 2] = clamp(Math.round(col[2] * diagBoost), 0, 255);
          data[idx + 3] = 240;
        }
      }
      offCtx.putImageData(img, 0, 0);
      heatmapDirty = false;
      state.lastTheme = pal.key;
    }

    const ctrl = {
      id: 'wafq-viz-canvas',
      canvas,
      minW: 280,
      minH: 220,
      w: 520,
      h: 240,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        if (heatmapDirty || state.lastTheme !== pal.key) {
          rebuildHeatmap(pal);
        }
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const compact = w < 390;
        const boxSize = Math.min(h - 36, compact ? w * 0.58 : w * 0.44);
        const cx = compact ? w * 0.5 : w * 0.34;
        const cy = h * 0.5;

        // Outer RDWT Energy Ring
        const ringR = boxSize * 0.62;
        ctx.strokeStyle = rgba(pal.c1, 0.22);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();

        const arcCount = 6;
        for (let a = 0; a < arcCount; a += 1) {
          const baseA = (a / arcCount) * Math.PI * 2 + t * 0.35 * (a % 2 === 0 ? 1 : -1);
          const col = a % 3 === 0 ? pal.c1 : a % 3 === 1 ? pal.c2 : pal.c3;
          ctx.strokeStyle = rgba(col, 0.65);
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR + 5 + (a % 2) * 5, baseA, baseA + 0.58);
          ctx.stroke();
        }

        // Draw crisp spectral Wafq heatmap inside frame
        const x0 = cx - boxSize * 0.5;
        const y0 = cy - boxSize * 0.5;
        ctx.save();
        ctx.imageSmoothingEnabled = state.order > 45;
        ctx.drawImage(offscreen, x0, y0, boxSize, boxSize);
        ctx.restore();

        ctx.strokeStyle = rgba(pal.c1, 0.85);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x0, y0, boxSize, boxSize);

        // Right-side RDWT & DFRYY telemetry readout (when room permits)
        if (!compact) {
          const tx = w * 0.62;
          let ty = h * 0.26;
          ctx.textAlign = 'left';
          ctx.font = '700 12px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.c1, 0.96);
          ctx.fillText(`WAFQ ${state.order}×${state.order}`, tx, ty);

          ty += 22;
          ctx.font = '600 11px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.ink, 0.92);
          ctx.fillText(`M = ${state.magicConstant.toLocaleString()}`, tx, ty);

          ty += 20;
          ctx.fillStyle = rgba(pal.c3, 0.92);
          ctx.fillText(`E_RDWT = ${Math.round(state.energy).toLocaleString()}`, tx, ty);

          // Vector DFRYY Yang/Yin sparkbars
          ty += 28;
          ctx.font = '600 9.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.muted, 0.88);
          ctx.fillText('DFRYY VECTOR (YANG / YIN)', tx, ty);
          ty += 12;
          const vec = state.vector.slice(0, 8);
          const barW = Math.min(24, (w * 0.32) / Math.max(1, vec.length) - 4);
          const baseLine = ty + 28;
          ctx.strokeStyle = rgba(pal.muted, 0.35);
          ctx.beginPath();
          ctx.moveTo(tx, baseLine);
          ctx.lineTo(tx + vec.length * (barW + 4), baseLine);
          ctx.stroke();
          vec.forEach((v, idx) => {
            const norm = clamp(v, -1, 1);
            const bh = norm * 24;
            ctx.fillStyle = norm >= 0 ? rgba(pal.c1, 0.85) : rgba(pal.c2, 0.85);
            ctx.fillRect(tx + idx * (barW + 4), norm >= 0 ? baseLine - bh : baseLine, barW, Math.max(2, Math.abs(bh)));
          });

          ctx.font = '500 9.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.ok, 0.9);
          ctx.fillText('ISOTROPIC • Δ_DEV = 0', tx, h - 18);
        } else {
          ctx.textAlign = 'center';
          ctx.font = '600 10px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.ink, 0.92);
          ctx.fillText(`WAFQ ${state.order}×${state.order} • M=${state.magicConstant.toLocaleString()}`, w * 0.5, h - 7);
        }

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     5. #cmid-radar-canvas — Tri-Axis Threat Radar + Shannon Entropy Oscilloscope
     ======================================================================== */
  function createCmidRadar(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let state = {
      psy: 0.05,
      nested: 0.05,
      asym: 0.05,
      totalThreat: 0.05,
      verdict: 'CLEAR',
      entropy: 0.02,
    };

    document.addEventListener('tessera:cmid-evaluated', (ev) => {
      const d = ev.detail;
      if (!d) return;
      state.psy = clamp(Number(d.psy) || 0, 0, 1);
      state.nested = clamp(Number(d.nested) || 0, 0, 1);
      state.asym = clamp(Number(d.asym) || 0, 0, 1);
      state.totalThreat = clamp(Number(d.totalThreat) || 0, 0, 1);
      state.verdict = d.verdict ? String(d.verdict) : 'CLEAR';
      if (d.entropy != null && Number.isFinite(Number(d.entropy))) {
        state.entropy = clamp(Number(d.entropy), 0, 2);
      }
      markDirty(ctrl);
    });

    const ctrl = {
      id: 'cmid-radar-canvas',
      canvas,
      minW: 280,
      minH: 220,
      w: 520,
      h: 240,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const isThreat = state.verdict !== 'CLEAR';
        const threatCol = state.totalThreat >= 0.7 ? pal.danger : state.totalThreat >= 0.4 ? pal.warn : pal.ok;
        const stacked = w < 420;

        // Radar coordinates
        const rcx = stacked ? w * 0.5 : w * 0.3;
        const rcy = stacked ? h * 0.4 : h * 0.52;
        const rad = stacked ? Math.min(w * 0.28, h * 0.29) : Math.min(w * 0.22, h * 0.37);

        // Concentric rings
        [0.33, 0.66, 1].forEach((m) => {
          ctx.strokeStyle = rgba(pal.c1, m === 1 ? 0.38 : 0.16);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(rcx, rcy, rad * m, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Rotating sweep wedge
        const sweep = t * 1.45;
        ctx.fillStyle = rgba(threatCol, 0.13);
        ctx.beginPath();
        ctx.moveTo(rcx, rcy);
        ctx.arc(rcx, rcy, rad, sweep - 0.55, sweep);
        ctx.closePath();
        ctx.fill();

        // 3 axes: PSY (-90°), NESTED (30°), ASYM (150°)
        const axes = [
          { key: 'PSY', ang: -Math.PI / 2, val: state.psy },
          { key: 'NESTED', ang: Math.PI / 6, val: state.nested },
          { key: 'ASYM', ang: (Math.PI * 5) / 6, val: state.asym },
        ];

        const polyPts = [];
        axes.forEach((ax) => {
          const ex = rcx + Math.cos(ax.ang) * rad;
          const ey = rcy + Math.sin(ax.ang) * rad;
          ctx.strokeStyle = rgba(pal.muted, 0.28);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(rcx, rcy);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          const vx = rcx + Math.cos(ax.ang) * rad * Math.max(0.12, ax.val);
          const vy = rcy + Math.sin(ax.ang) * rad * Math.max(0.12, ax.val);
          polyPts.push({ x: vx, y: vy });

          ctx.font = '700 9.5px ui-monospace, Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = rgba(pal.ink, 0.9);
          const lx = rcx + Math.cos(ax.ang) * (rad + 14);
          const ly = rcy + Math.sin(ax.ang) * (rad + 14) + 3;
          ctx.fillText(ax.key, lx, ly);
        });

        // Threat polygon
        ctx.beginPath();
        polyPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.closePath();
        ctx.fillStyle = rgba(threatCol, isThreat ? 0.34 : 0.2);
        ctx.strokeStyle = rgba(threatCol, 0.95);
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        polyPts.forEach((pt) => {
          ctx.fillStyle = rgba(threatCol, 1);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Shannon Entropy Oscilloscope panel
        const ox = stacked ? 24 : w * 0.56;
        const ow = stacked ? w - 48 : w * 0.4;
        const oy = stacked ? h * 0.72 : h * 0.3;
        const oh = stacked ? h * 0.22 : h * 0.48;

        ctx.fillStyle = rgba(pal.bg, 0.55);
        ctx.strokeStyle = rgba(pal.c1, 0.22);
        ctx.lineWidth = 1;
        ctx.fillRect(ox, oy, ow, oh);
        ctx.strokeRect(ox, oy, ow, oh);

        // Threshold line epsilon = 0.05
        const entRatio = clamp(state.entropy / 1.6, 0, 1);
        const thrY = oy + oh - Math.max(0.1, 0.05 / 1.6) * oh;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = rgba(pal.c3, 0.65);
        ctx.beginPath();
        ctx.moveTo(ox, thrY);
        ctx.lineTo(ox + ow, thrY);
        ctx.stroke();
        ctx.restore();

        // Oscilloscope curve
        const entCol = state.entropy <= 0.05 ? pal.ok : pal.warn;
        ctx.beginPath();
        const segs = 60;
        for (let i = 0; i <= segs; i += 1) {
          const u = i / segs;
          const x = ox + u * ow;
          const amp = (0.08 + entRatio * 0.72) * (oh * 0.44);
          const wave =
            Math.sin(u * Math.PI * (4 + entRatio * 10) - t * 3.4) * 0.65 +
            Math.cos(u * Math.PI * 13 + t * 2.1) * 0.35;
          const y = oy + oh * 0.5 + wave * amp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(entCol, 0.95);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Labels
        ctx.textAlign = 'left';
        ctx.font = '700 10px ui-monospace, Consolas, monospace';
        ctx.fillStyle = rgba(threatCol, 0.96);
        ctx.fillText(`CMID: ${state.verdict} (${state.totalThreat.toFixed(2)})`, ox, oy - 10);
        ctx.fillStyle = rgba(entCol, 0.92);
        ctx.fillText(`H=${state.entropy.toFixed(3)} bit  |  ε=0.05`, ox, oy + oh + 14);

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     6. #bft-ring-canvas — 8-Node Hamalatul 'Arsh BFT Constellation Ring
     ======================================================================== */
  function createBftRing(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let state = {
      votes: [true, true, true, true, true, true, false, true],
      yesCount: 7,
      allowed: true,
    };

    document.addEventListener('tessera:bft-updated', (ev) => {
      const d = ev.detail;
      if (!d) return;
      if (Array.isArray(d.votes) && d.votes.length === 8) {
        state.votes = d.votes.map(Boolean);
      }
      state.yesCount =
        d.yesCount != null ? Number(d.yesCount) : state.votes.filter(Boolean).length;
      state.allowed = Boolean(d.allowed);
      markDirty(ctrl);
    });

    const ctrl = {
      id: 'bft-ring-canvas',
      canvas,
      minW: 260,
      minH: 220,
      w: 440,
      h: 240,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = Math.min(w, h) * 0.36;
        const quorumMet = state.yesCount >= 6;
        const ringCol = quorumMet ? pal.ok : pal.danger;

        const pts = state.votes.map((vote, i) => {
          const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
          return { x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R, vote, i };
        });

        // Consensus chord arcs between consenting nodes
        for (let i = 0; i < 8; i += 1) {
          for (let j = i + 1; j < 8; j += 1) {
            const a = pts[i];
            const b = pts[j];
            if (a.vote && b.vote) {
              ctx.strokeStyle = rgba(ringCol, 0.16 + 0.08 * Math.sin(t * 2 + i + j));
              ctx.lineWidth = 1.1;
            } else {
              ctx.strokeStyle = rgba(pal.danger, 0.09);
              ctx.lineWidth = 0.7;
            }
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Center quorum threshold radial gauge (>=6/8)
        const gr = R * 0.48;
        ctx.strokeStyle = rgba(pal.muted, 0.25);
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, gr, 0, Math.PI * 2);
        ctx.stroke();

        const frac = clamp(state.yesCount / 8, 0, 1);
        ctx.strokeStyle = rgba(ringCol, 0.95);
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, gr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();

        // 6/8 threshold tick mark
        const tAng = -Math.PI / 2 + Math.PI * 2 * (6 / 8);
        ctx.strokeStyle = rgba(pal.c3, 0.95);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(tAng) * (gr - 6), cy + Math.sin(tAng) * (gr - 6));
        ctx.lineTo(cx + Math.cos(tAng) * (gr + 6), cy + Math.sin(tAng) * (gr + 6));
        ctx.stroke();

        // Nodes N1..N8
        pts.forEach((p) => {
          const nc = p.vote ? pal.ok : pal.danger;
          ctx.fillStyle = rgba(nc, 0.18);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 17 + (p.vote ? Math.sin(t * 3 + p.i) * 2 : 0), 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = rgba(pal.bg, 0.95);
          ctx.strokeStyle = rgba(nc, 0.95);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 12.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '700 9.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(nc, 1);
          ctx.fillText(`N${p.i + 1}`, p.x, p.y + 0.5);
        });

        // Center readout
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '800 18px ui-monospace, Consolas, monospace';
        ctx.fillStyle = rgba(pal.ink, 0.98);
        ctx.fillText(`${state.yesCount}/8`, cx, cy - 6);
        ctx.font = '600 9px ui-monospace, Consolas, monospace';
        ctx.fillStyle = rgba(state.allowed ? pal.ok : pal.warn, 0.96);
        ctx.fillText(state.allowed ? 'AUTHORIZED' : quorumMet ? 'DUAL-CTRL REQ' : 'BELOW 6/8', cx, cy + 12);

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     7. #hypercomplex-viz-canvas — 4D/8D Cayley-Dickson Phase-Space Sphere
     ======================================================================== */
  function createHypercomplexViz(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let state = {
      algebra: 'quaternion',
      op: 'multiply',
      dimension: 4,
      normA: 1.369,
      normB: 1.06,
      normResult: 1.452,
      result: [0.45, 0.62, -0.33, 0.54, 0.25, -0.18, 0.31, 0.2],
    };

    document.addEventListener('tessera:hypercomplex-computed', (ev) => {
      const d = ev.detail;
      if (!d) return;
      state.algebra = d.algebra || 'quaternion';
      state.op = d.op || 'multiply';
      state.dimension = Number(d.dimension) === 8 || state.algebra === 'octonion' ? 8 : 4;
      state.normA = Number(d.normA) || 1;
      state.normB = d.normB != null ? Number(d.normB) : null;
      state.normResult = Number(d.normResult) || 1;
      if (Array.isArray(d.result) && d.result.length) state.result = d.result;
      markDirty(ctrl);
    });

    const ctrl = {
      id: 'hypercomplex-viz-canvas',
      canvas,
      minW: 260,
      minH: 220,
      w: 500,
      h: 240,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const compact = w < 380;
        const cx = compact ? w * 0.5 : w * 0.36;
        const cy = h * 0.5;
        const R = Math.min(h * 0.38, compact ? w * 0.36 : w * 0.24);

        // Norm-preservation sphere wireframe
        const sphereGrad = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.25, 4, cx, cy, R);
        sphereGrad.addColorStop(0, rgba(pal.c1, 0.14));
        sphereGrad.addColorStop(0.7, rgba(pal.c2, 0.08));
        sphereGrad.addColorStop(1, rgba(pal.bg, 0));
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = rgba(pal.c1, 0.28);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.stroke();

        // Longitude / latitude rings
        for (let r = 0; r < 3; r += 1) {
          const rot = t * 0.22 + (r * Math.PI) / 3;
          ctx.strokeStyle = rgba(r === 0 ? pal.c1 : pal.c2, 0.2);
          ctx.beginPath();
          ctx.ellipse(cx, cy, R, Math.max(8, R * Math.abs(Math.cos(rot))), rot * 0.4, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Dimension orbital projections (4D or 8D)
        const dim = state.dimension;
        const vals = state.result;
        const maxComp = Math.max(0.2, ...vals.map((v) => Math.abs(Number(v) || 0)));

        for (let d = 0; d < dim; d += 1) {
          const comp = (Number(vals[d]) || 0) / maxComp;
          const tilt = (d / dim) * Math.PI;
          const speed = 0.55 + (d % 4) * 0.18;
          const ph = t * speed + d * 1.1;
          const rx = R * (0.62 + 0.36 * Math.abs(comp));
          const ry = R * 0.28;
          const col = d % 3 === 0 ? pal.c1 : d % 3 === 1 ? pal.c2 : pal.c3;

          ctx.strokeStyle = rgba(col, 0.36);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, tilt + t * 0.08, 0, Math.PI * 2);
          ctx.stroke();

          // Phase vector bead
          const bxLocal = Math.cos(ph) * rx;
          const byLocal = Math.sin(ph) * ry;
          const cosT = Math.cos(tilt + t * 0.08);
          const sinT = Math.sin(tilt + t * 0.08);
          const px = cx + bxLocal * cosT - byLocal * sinT;
          const py = cy + bxLocal * sinT + byLocal * cosT;

          ctx.strokeStyle = rgba(col, 0.5);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.fillStyle = rgba(col, 0.96);
          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Right-side phase telemetry
        if (!compact) {
          const tx = w * 0.65;
          let ty = h * 0.24;
          ctx.textAlign = 'left';
          ctx.font = '700 12px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.c1, 0.96);
          ctx.fillText(`${dim}D ${state.algebra.toUpperCase()}`, tx, ty);
          ty += 18;
          ctx.font = '500 10px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.muted, 0.9);
          ctx.fillText(`OP: ${state.op.toUpperCase()}`, tx, ty);

          ty += 22;
          ctx.fillStyle = rgba(pal.ink, 0.92);
          ctx.fillText(`||A|| = ${state.normA.toFixed(3)}`, tx, ty);
          if (state.normB != null) {
            ty += 16;
            ctx.fillText(`||B|| = ${state.normB.toFixed(3)}`, tx, ty);
          }
          ty += 16;
          ctx.fillStyle = rgba(pal.ok, 0.95);
          ctx.fillText(`||RES|| = ${state.normResult.toFixed(3)}`, tx, ty);

          // Basis component micro-bars
          ty += 20;
          const labels = dim === 8 ? ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'] : ['w', 'i', 'j', 'k'];
          const bw = Math.min(18, (w * 0.28) / dim - 3);
          const bl = ty + 20;
          ctx.strokeStyle = rgba(pal.muted, 0.3);
          ctx.beginPath();
          ctx.moveTo(tx, bl);
          ctx.lineTo(tx + dim * (bw + 3), bl);
          ctx.stroke();
          labels.forEach((lbl, idx) => {
            const norm = clamp((Number(vals[idx]) || 0) / maxComp, -1, 1);
            const col = norm >= 0 ? pal.c1 : pal.c2;
            ctx.fillStyle = rgba(col, 0.85);
            ctx.fillRect(tx + idx * (bw + 3), norm >= 0 ? bl - norm * 16 : bl, bw, Math.max(2, Math.abs(norm * 16)));
            ctx.font = '500 8px ui-monospace, Consolas, monospace';
            ctx.fillStyle = rgba(pal.muted, 0.85);
            ctx.fillText(lbl, tx + idx * (bw + 3), bl + 24);
          });
        }

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     8. #portal-arch-canvas — Monorepo Service-Mesh Constellation (portal.html)
     ======================================================================== */
  function createPortalArch(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const SERVICES = [
      { label: 'CLI / PS1', port: 'Orchestrator', x: 0.14, y: 0.5, tier: 0 },
      { label: 'ASGI Core', port: ':8000', x: 0.42, y: 0.24, tier: 1 },
      { label: 'Bridge SSE', port: ':8010', x: 0.42, y: 0.5, tier: 1 },
      { label: 'Scribe-Go', port: ':8080', x: 0.42, y: 0.76, tier: 1 },
      { label: 'OMEGA C2', port: ':5000', x: 0.72, y: 0.28, tier: 2 },
      { label: 'React GUI', port: ':3000', x: 0.72, y: 0.54, tier: 2 },
      { label: 'Android IDE', port: 'v2.0', x: 0.87, y: 0.74, tier: 2 },
    ];
    const EDGES = [
      [0, 1], [0, 2], [0, 3],
      [1, 4], [1, 5], [2, 5], [2, 6], [3, 2], [3, 1],
    ];

    const ctrl = {
      id: 'portal-arch-canvas',
      canvas,
      minW: 280,
      minH: 220,
      w: 480,
      h: 260,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const compact = w < 380;
        const mapX = (u) => {
          const pad = compact ? 34 : 42;
          return pad + u * Math.max(80, w - pad * 2);
        };
        // Subtle tier vertical lanes
        [0.14, 0.42, 0.72].forEach((lx) => {
          ctx.strokeStyle = rgba(pal.c1, 0.08);
          ctx.beginPath();
          ctx.moveTo(mapX(lx), 16);
          ctx.lineTo(mapX(lx), h - 16);
          ctx.stroke();
        });

        // Draw animated links
        EDGES.forEach(([ai, bi], idx) => {
          const a = SERVICES[ai];
          const b = SERVICES[bi];
          const ax = mapX(a.x);
          const ay = a.y * h;
          const bx = mapX(b.x);
          const by = b.y * h;
          const cpx = (ax + bx) * 0.5;
          const cpy = (ay + by) * 0.5 + (idx % 2 === 0 ? -18 : 18);

          ctx.strokeStyle = rgba(idx % 2 === 0 ? pal.c1 : pal.c2, 0.35);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.quadraticCurveTo(cpx, cpy, bx, by);
          ctx.stroke();

          const u = (t * 0.34 + idx * 0.17) % 1;
          const inv = 1 - u;
          const px = inv * inv * ax + 2 * inv * u * cpx + u * u * bx;
          const py = inv * inv * ay + 2 * inv * u * cpy + u * u * by;
          ctx.fillStyle = rgba(idx % 3 === 0 ? pal.c3 : pal.c1, 0.95);
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        });

        // Draw nodes
        SERVICES.forEach((s, idx) => {
          const sx = mapX(s.x);
          const sy = s.y * h;
          const col = s.tier === 0 ? pal.c3 : s.tier === 1 ? pal.c1 : pal.c2;
          ctx.fillStyle = rgba(col, 0.16);
          ctx.beginPath();
          ctx.arc(sx, sy, 17 + Math.sin(t * 2 + idx) * 1.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = rgba(pal.bg, 0.94);
          ctx.strokeStyle = rgba(col, 0.92);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = rgba(col, 1);
          ctx.beginPath();
          ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.textAlign = 'center';
          ctx.font = '700 10px system-ui, -apple-system, sans-serif';
          ctx.fillStyle = rgba(pal.ink, 0.95);
          ctx.fillText(s.label, sx, sy + 24);
          ctx.font = '500 9px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(col, 0.92);
          ctx.fillText(s.port, sx, sy + 36);
        });

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     9. #docs-metrics-canvas — Orbital API Ring (95 OpenAPI Endpoints / 7 Services)
     ======================================================================== */
  function createDocsMetrics(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Exact sum = 95 paths across 7 service domains
    const SEGMENTS = [
      { label: 'ALIF v4.0 (/api/v1/*)', port: ':8000', count: 30, tone: 'c1' },
      { label: 'PLASMA ASGI (/api/*)', port: ':8000', count: 24, tone: 'c2' },
      { label: 'Governance & Legal', port: ':8000', count: 12, tone: 'c3' },
      { label: 'Agents & QuantumAI Go', port: ':8090', count: 12, tone: 'ok' },
      { label: 'Scribe-Go & Knowledge', port: ':8080', count: 7, tone: 'c1' },
      { label: 'Attestation & Public', port: ':443', count: 6, tone: 'c2' },
      { label: 'OMEGA C2 Edge', port: ':5000', count: 4, tone: 'warn' },
    ];
    const TOTAL = 95;
    let hoverSeg = -1;

    canvas.addEventListener('pointermove', (ev) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ev.clientX - rect.left;
      const my = ev.clientY - rect.top;
      const cx = ctrl.w * 0.5;
      const cy = ctrl.h * 0.5;
      const dx = mx - cx;
      const dy = my - cy;
      const dist = Math.hypot(dx, dy);
      const R = Math.min(ctrl.w, ctrl.h) * 0.36;
      if (dist < R * 0.58 || dist > R * 1.25) {
        if (hoverSeg !== -1) {
          hoverSeg = -1;
          canvas.style.cursor = 'default';
          markDirty(ctrl);
        }
        return;
      }
      let ang = Math.atan2(dy, dx) + Math.PI / 2;
      if (ang < 0) ang += Math.PI * 2;
      let acc = 0;
      let found = -1;
      for (let i = 0; i < SEGMENTS.length; i += 1) {
        const span = (SEGMENTS[i].count / TOTAL) * Math.PI * 2;
        if (ang >= acc && ang < acc + span) {
          found = i;
          break;
        }
        acc += span;
      }
      if (found !== hoverSeg) {
        hoverSeg = found;
        canvas.style.cursor = found >= 0 ? 'pointer' : 'default';
        markDirty(ctrl);
      }
    });

    canvas.addEventListener('pointerleave', () => {
      if (hoverSeg !== -1) {
        hoverSeg = -1;
        markDirty(ctrl);
      }
    });

    const ctrl = {
      id: 'docs-metrics-canvas',
      canvas,
      minW: 260,
      minH: 220,
      w: 440,
      h: 260,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = Math.min(w, h) * 0.35;

        // Orbiting outer telemetry ticks
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.08);
        for (let i = 0; i < 48; i += 1) {
          const a = (i / 48) * Math.PI * 2;
          const len = i % 6 === 0 ? 7 : 3;
          ctx.strokeStyle = rgba(pal.c1, i % 6 === 0 ? 0.5 : 0.2);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (R + 14), Math.sin(a) * (R + 14));
          ctx.lineTo(Math.cos(a) * (R + 14 + len), Math.sin(a) * (R + 14 + len));
          ctx.stroke();
        }
        ctx.restore();

        let startA = -Math.PI / 2;
        SEGMENTS.forEach((seg, idx) => {
          const span = (seg.count / TOTAL) * Math.PI * 2;
          const gap = 0.032;
          const active = idx === hoverSeg;
          const col = pal[seg.tone] || pal.c1;
          ctx.strokeStyle = rgba(col, hoverSeg === -1 || active ? 0.92 : 0.34);
          ctx.lineWidth = active ? 20 : 14;
          ctx.lineCap = 'butt';
          ctx.beginPath();
          ctx.arc(cx, cy, active ? R + 4 : R, startA + gap * 0.5, startA + Math.max(0.05, span - gap * 0.5));
          ctx.stroke();

          // Orbiting beacon dot on hovered or rotating segment
          const pulseIdx = Math.floor(t * 0.7) % SEGMENTS.length;
          if (active || (hoverSeg === -1 && idx === pulseIdx)) {
            const midA = startA + span * 0.5;
            const bx = cx + Math.cos(midA) * (R + 24);
            const by = cy + Math.sin(midA) * (R + 24);
            ctx.fillStyle = rgba(col, 0.95);
            ctx.beginPath();
            ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          startA += span;
        });

        // Center readout
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (hoverSeg >= 0) {
          const s = SEGMENTS[hoverSeg];
          const col = pal[s.tone] || pal.c1;
          ctx.font = '800 22px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(col, 1);
          ctx.fillText(`${s.count}`, cx, cy - 12);
          ctx.font = '700 10px system-ui, -apple-system, sans-serif';
          ctx.fillStyle = rgba(pal.ink, 0.95);
          ctx.fillText(s.label, cx, cy + 8);
          ctx.font = '500 9.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.muted, 0.92);
          ctx.fillText(`${s.port} • ${((s.count / TOTAL) * 100).toFixed(1)}%`, cx, cy + 23);
        } else {
          ctx.font = '800 24px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.ink, 0.98);
          ctx.fillText('95', cx, cy - 10);
          ctx.font = '600 9.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.c1, 0.95);
          ctx.fillText('OPENAPI PATHS', cx, cy + 10);
          ctx.fillStyle = rgba(pal.muted, 0.88);
          ctx.fillText('7 SERVICES • HOVER RING', cx, cy + 24);
        }

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     10. #research-math-canvas — DFRYY Yin-Yang / Wafq Lattice / 8D Fano Plane
     ======================================================================== */
  function createResearchMath(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let mode = 'dfryy';
    const modeBtns = Array.from(document.querySelectorAll('[data-math-mode]'));
    if (modeBtns.length) {
      const initActive = modeBtns.find((b) => b.classList.contains('active'));
      if (initActive) mode = initActive.getAttribute('data-math-mode') || 'dfryy';
      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.getAttribute('data-math-mode') || 'dfryy';
          modeBtns.forEach((b) => {
            const on = b === btn;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          markDirty(ctrl);
        });
      });
    }

    function drawDFRYY(t, pal, w, h) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.35;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.25);

      // Yin-Yang fractal nested spirals
      for (let i = 0; i < 4; i += 1) {
        const sr = R * (0.4 + i * 0.22);
        ctx.strokeStyle = rgba(i % 2 === 0 ? pal.c1 : pal.c2, 0.28 + i * 0.1);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Yang & Yin harmonic duality lobes
      const segs = 120;
      ctx.beginPath();
      for (let i = 0; i <= segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        const r = R * (0.72 + 0.22 * Math.sin(a * 3 + t * 1.1) + 0.08 * Math.cos(a * 7 - t * 1.8));
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(pal.c1, 0.9);
      ctx.lineWidth = 2;
      ctx.fillStyle = rgba(pal.c1, 0.1);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        const r = R * (0.72 - 0.22 * Math.sin(a * 3 + t * 1.1) - 0.08 * Math.cos(a * 7 - t * 1.8));
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(pal.c2, 0.9);
      ctx.lineWidth = 2;
      ctx.fillStyle = rgba(pal.c2, 0.1);
      ctx.fill();
      ctx.stroke();

      // Core polar nuclei
      ctx.fillStyle = rgba(pal.c1, 0.95);
      ctx.beginPath();
      ctx.arc(0, -R * 0.34, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(pal.c2, 0.95);
      ctx.beginPath();
      ctx.arc(0, R * 0.34, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.textAlign = 'center';
      ctx.font = '600 10px ui-monospace, Consolas, monospace';
      ctx.fillStyle = rgba(pal.ink, 0.9);
      ctx.fillText('DFRYY — YIN-YANG FRACTAL TENSOR', cx, h - 14);
    }

    function drawWafqLattice(t, pal, w, h) {
      const n = 9;
      const size = Math.min(w - 60, h - 48);
      const cell = size / n;
      const x0 = (w - size) * 0.5;
      const y0 = (h - size) * 0.5 - 6;

      // Grid lines
      ctx.strokeStyle = rgba(pal.c1, 0.22);
      ctx.lineWidth = 1;
      for (let i = 0; i <= n; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x0 + i * cell, y0);
        ctx.lineTo(x0 + i * cell, y0 + size);
        ctx.moveTo(x0, y0 + i * cell);
        ctx.lineTo(x0 + size, y0 + i * cell);
        ctx.stroke();
      }

      // Compute exact Siamese path order
      const pathPts = [];
      const seen = Array.from({ length: n }, () => new Array(n).fill(false));
      let r = 0;
      let c = 4;
      for (let k = 0; k < n * n; k += 1) {
        seen[r][c] = true;
        pathPts.push({ x: x0 + (c + 0.5) * cell, y: y0 + (r + 0.5) * cell, k, r, c });
        const nr = (r - 1 + n) % n;
        const nc = (c + 1) % n;
        if (seen[nr][nc]) r = (r + 1) % n;
        else {
          r = nr;
          c = nc;
        }
      }

      const activeStep = (t * 8) % (n * n);
      ctx.lineWidth = 1.4;
      for (let i = 0; i < pathPts.length - 1; i += 1) {
        const a = pathPts[i];
        const b = pathPts[i + 1];
        const dist = Math.abs(i - activeStep);
        const lit = dist < 10 || dist > n * n - 10;
        ctx.strokeStyle = lit ? rgba(pal.c3, 0.9) : rgba(pal.c1, 0.16);
        if (Math.hypot(b.x - a.x, b.y - a.y) < size * 0.65) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      pathPts.forEach((p, idx) => {
        const onDiag = p.r === p.c || p.r + p.c === n - 1;
        ctx.fillStyle = idx === Math.floor(activeStep) ? rgba(pal.c3, 1) : onDiag ? rgba(pal.c2, 0.85) : rgba(pal.c1, 0.65);
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx === Math.floor(activeStep) ? 4.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.textAlign = 'center';
      ctx.font = '600 10px ui-monospace, Consolas, monospace';
      ctx.fillStyle = rgba(pal.ink, 0.9);
      ctx.fillText('WAFQ 9×9 SYMMETRY LATTICE  •  M = 369', w * 0.5, h - 14);
    }

    function drawFanoPlane(t, pal, w, h) {
      const cx = w * 0.5;
      const cy = h * 0.54;
      const R = Math.min(w, h) * 0.36;

      // 3 outer vertices (e1, e2, e3)
      const v0 = { x: cx, y: cy - R, lbl: 'e₁' };
      const v1 = { x: cx + R * 0.866, y: cy + R * 0.5, lbl: 'e₂' };
      const v2 = { x: cx - R * 0.866, y: cy + R * 0.5, lbl: 'e₃' };
      // 3 edge midpoints (e4, e5, e6)
      const m01 = { x: (v0.x + v1.x) * 0.5, y: (v0.y + v1.y) * 0.5, lbl: 'e₄' };
      const m12 = { x: (v1.x + v2.x) * 0.5, y: (v1.y + v2.y) * 0.5, lbl: 'e₅' };
      const m20 = { x: (v2.x + v0.x) * 0.5, y: (v2.y + v0.y) * 0.5, lbl: 'e₆' };
      // Center (e7)
      const ctr = { x: cx, y: cy, lbl: 'e₇' };

      const nodes = [v0, v1, v2, m01, m12, m20, ctr];
      const lines = [
        [v0, v1], [v1, v2], [v2, v0],
        [v0, m12], [v1, m20], [v2, m01],
      ];

      // Inscribed circle (7th projective line)
      ctx.strokeStyle = rgba(pal.c2, 0.72);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // 6 straight lines
      const activeLine = Math.floor(t * 0.9) % 6;
      lines.forEach(([a, b], idx) => {
        ctx.strokeStyle = idx === activeLine ? rgba(pal.c3, 0.95) : rgba(pal.c1, 0.45);
        ctx.lineWidth = idx === activeLine ? 2.6 : 1.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      // Pulsing multiplication pulse traveling along active projective line
      const [la, lb] = lines[activeLine];
      const pu = (t * 0.9) % 1;
      ctx.fillStyle = rgba(pal.c3, 1);
      ctx.beginPath();
      ctx.arc(la.x + (lb.x - la.x) * pu, la.y + (lb.y - la.y) * pu, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Draw 7 basis nodes
      nodes.forEach((n, idx) => {
        const col = idx === 6 ? pal.c3 : idx < 3 ? pal.c1 : pal.c2;
        ctx.fillStyle = rgba(col, 0.22);
        ctx.beginPath();
        ctx.arc(n.x, n.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(pal.bg, 0.96);
        ctx.strokeStyle = rgba(col, 0.95);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 10.5px ui-monospace, Consolas, monospace';
        ctx.fillStyle = rgba(pal.ink, 0.98);
        ctx.fillText(n.lbl, n.x, n.y + 0.5);
      });

      ctx.textAlign = 'center';
      ctx.font = '600 10px ui-monospace, Consolas, monospace';
      ctx.fillStyle = rgba(pal.ink, 0.9);
      ctx.fillText('8D OCTONION FANO PLANE (e₁…e₇)', cx, h - 14);
    }

    const ctrl = {
      id: 'research-math-canvas',
      canvas,
      minW: 260,
      minH: 220,
      w: 460,
      h: 280,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        if (mode === 'wafq') drawWafqLattice(t, pal, w, h);
        else if (mode === 'fano') drawFanoPlane(t, pal, w, h);
        else drawDFRYY(t, pal, w, h);

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     11. #security-shield-canvas — Concentric Zero-Trust Shield Radar
     ======================================================================== */
  function createSecurityShield(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const RINGS = [
      { label: 'X.509 RSA-4096', r: 0.96, spd: 0.14, tone: 'c1' },
      { label: 'HMAC-SHA256', r: 0.76, spd: -0.22, tone: 'c2' },
      { label: 'RFC 9116', r: 0.56, spd: 0.3, tone: 'ok' },
      { label: 'Anti-AI Shield', r: 0.37, spd: -0.38, tone: 'c3' },
    ];

    const ctrl = {
      id: 'security-shield-canvas',
      canvas,
      minW: 260,
      minH: 220,
      w: 440,
      h: 260,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const compact = w < 380;
        const cx = compact ? w * 0.5 : w * 0.36;
        const cy = h * 0.5;
        const maxR = Math.min(h * 0.42, compact ? w * 0.38 : w * 0.27);

        // Radar sweep wedge
        const sweep = t * 1.1;
        ctx.fillStyle = rgba(pal.ok, 0.12);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, sweep - 0.65, sweep);
        ctx.closePath();
        ctx.fill();

        // Concentric segmented Zero-Trust rings
        RINGS.forEach((rg, idx) => {
          const r = maxR * rg.r;
          const col = pal[rg.tone] || pal.c1;
          ctx.strokeStyle = rgba(col, 0.2);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();

          for (let seg = 0; seg < 4; seg += 1) {
            const base = seg * (Math.PI * 0.5) + t * rg.spd;
            ctx.strokeStyle = rgba(col, 0.88);
            ctx.lineWidth = idx === 0 ? 3 : 2.2;
            ctx.beginPath();
            ctx.arc(cx, cy, r, base, base + 0.92);
            ctx.stroke();
          }
        });

        // Hexagonal core shield emblem
        const hr = maxR * 0.2;
        ctx.fillStyle = rgba(pal.ok, 0.18);
        ctx.strokeStyle = rgba(pal.c1, 0.96);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const px = cx + Math.cos(a) * hr;
          const py = cy + Math.sin(a) * hr;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Legend side list
        if (!compact) {
          const lx = w * 0.64;
          let ly = h * 0.28;
          ctx.textAlign = 'left';
          ctx.font = '700 10.5px ui-monospace, Consolas, monospace';
          ctx.fillStyle = rgba(pal.ink, 0.95);
          ctx.fillText('ZERO-TRUST LAYERS', lx, ly - 16);
          RINGS.forEach((rg) => {
            const col = pal[rg.tone] || pal.c1;
            ctx.fillStyle = rgba(col, 0.95);
            ctx.beginPath();
            ctx.arc(lx + 5, ly + 4, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = '600 11px ui-monospace, Consolas, monospace';
            ctx.fillStyle = rgba(pal.ink, 0.9);
            ctx.fillText(rg.label, lx + 16, ly + 8);
            ly += 28;
          });
        }

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     12. #rift-404-canvas — Deconstructed 4D Tesseract Dimensional Rift Vortex
     ======================================================================== */
  function createRift404(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const verts = [];
    for (let i = 0; i < 16; i += 1) {
      verts.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    }
    const edges = [];
    for (let a = 0; a < 16; a += 1) {
      for (let b = a + 1; b < 16; b += 1) {
        const d = a ^ b;
        if (d && (d & (d - 1)) === 0) edges.push([a, b]);
      }
    }

    const ctrl = {
      id: 'rift-404-canvas',
      canvas,
      minW: 300,
      minH: 280,
      w: 600,
      h: 360,
      dpr: 1,
      resize() {
        sizeCanvas2D(ctrl, 2);
      },
      render(t, _dt, pal) {
        const w = ctrl.w;
        const h = ctrl.h;
        ctx.save();
        ctx.setTransform(ctrl.dpr, 0, 0, ctrl.dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const cx = w * 0.5 + (pointer.x - 0.5) * 26;
        const cy = h * 0.5 + (pointer.y - 0.5) * 20;
        const maxR = Math.min(w, h) * 0.44;

        // Swirling rift singularity rings
        for (let r = 0; r < 9; r += 1) {
          const rr = maxR * (0.2 + r * 0.1);
          const rot = t * (0.28 + r * 0.05) * (r % 2 === 0 ? 1 : -1);
          ctx.strokeStyle = rgba(r % 3 === 0 ? pal.c1 : r % 3 === 1 ? pal.c2 : pal.danger, 0.14 + (1 - r / 9) * 0.25);
          ctx.lineWidth = r < 3 ? 2 : 1.1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rr, rr * 0.62, rot, 0, Math.PI * 1.45);
          ctx.stroke();
        }

        // Glow core
        const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 0.72);
        cg.addColorStop(0, rgba(pal.c2, 0.36));
        cg.addColorStop(0.45, rgba(pal.c1, 0.14));
        cg.addColorStop(1, rgba(pal.bg, 0));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * 0.72, 0, Math.PI * 2);
        ctx.fill();

        // Deconstructed 4D hypercube projection
        const axw = t * 0.55 + (pointer.x - 0.5) * 0.8;
        const ayw = t * 0.38 + (pointer.y - 0.5) * 0.7;
        const az = t * 0.23;

        const proj = verts.map((v, idx) => {
          // Slight radial shatter drift per vertex
          const shatter = 1 + 0.16 * Math.sin(t * 1.4 + idx * 0.9);
          let [x, y, z, ww] = v.map((c) => c * shatter);
          let c = Math.cos(axw);
          let s = Math.sin(axw);
          [x, ww] = [x * c - ww * s, x * s + ww * c];
          c = Math.cos(ayw);
          s = Math.sin(ayw);
          [y, ww] = [y * c - ww * s, y * s + ww * c];
          c = Math.cos(az);
          s = Math.sin(az);
          [x, y] = [x * c - y * s, x * s + y * c];

          const s4 = 1 / (2.7 - ww);
          const s3 = 1 / (3.0 - z * s4);
          return {
            x: cx + x * s4 * s3 * maxR * 1.55,
            y: cy + y * s4 * s3 * maxR * 1.55,
            inner: v[3] < 0,
            depth: s4 * s3,
          };
        });

        edges.forEach(([a, b], idx) => {
          // Break every 7th edge visually to evoke dimensional rift
          const pa = proj[a];
          const pb = proj[b];
          const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
          grad.addColorStop(0, rgba(pa.inner ? pal.c2 : pal.c1, idx % 7 === 0 ? 0.3 : 0.86));
          grad.addColorStop(1, rgba(pb.inner ? pal.c3 : pal.c1, idx % 7 === 0 ? 0.22 : 0.86));
          ctx.save();
          if (idx % 7 === 0) ctx.setLineDash([6, 8]);
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1, (pa.depth + pb.depth) * 3.8);
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
          ctx.restore();
        });

        proj.forEach((p) => {
          ctx.fillStyle = rgba(p.inner ? pal.c2 : pal.c1, 0.95);
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(2, p.depth * 14), 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      },
    };
    return ctrl;
  }

  /* ========================================================================
     Bootstrap & Public API
     ======================================================================== */
  const FACTORY_MAP = [
    ['sovereign-bg-canvas', createSovereignBackground],
    ['mesh-topology-canvas', createMeshTopology],
    ['plasma-wave-canvas', createPlasmaWave],
    ['wafq-viz-canvas', createWafqViz],
    ['cmid-radar-canvas', createCmidRadar],
    ['bft-ring-canvas', createBftRing],
    ['hypercomplex-viz-canvas', createHypercomplexViz],
    ['portal-arch-canvas', createPortalArch],
    ['docs-metrics-canvas', createDocsMetrics],
    ['research-math-canvas', createResearchMath],
    ['security-shield-canvas', createSecurityShield],
    ['rift-404-canvas', createRift404],
  ];

  let initialized = false;

  function resizeAll() {
    controllers.forEach((c) => {
      c.resize();
      c.dirty = true;
    });
    if (!isMotionActive()) {
      drawAllStatic();
    } else {
      ensureLoop();
    }
  }

  function refreshTheme() {
    targetPalette = buildPaletteState(getThemeKey());
    if (!isMotionActive()) {
      stopLoop();
      drawAllStatic();
    } else {
      controllers.forEach((c) => {
        c.dirty = true;
      });
      ensureLoop();
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver((entries) => {
        let changed = false;
        entries.forEach((en) => {
          const c = controllers.find((item) => item.canvas === en.target);
          if (c) {
            c.resize();
            c.dirty = true;
            changed = true;
          }
        });
        if (changed && !isMotionActive()) drawAllStatic();
      });
    }

    if ('IntersectionObserver' in window) {
      visObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            const c = controllers.find((item) => item.canvas === en.target);
            if (c) {
              c.visible = en.isIntersecting;
              if (en.isIntersecting) c.dirty = true;
            }
          });
        },
        { rootMargin: '80px 0px 80px 0px', threshold: 0.01 }
      );
    }

    FACTORY_MAP.forEach(([id, factory]) => {
      const el = document.getElementById(id);
      if (!el) return;
      try {
        const ctrl = factory(el);
        if (ctrl) registerController(ctrl);
      } catch (_err) {
        // Keep page clean with zero console errors even if one canvas fails
      }
    });

    window.addEventListener('resize', resizeAll, { passive: true });
    document.addEventListener('tessera:theme-changed', refreshTheme);
    document.addEventListener('tessera:lab-tab-changed', () => {
      window.requestAnimationFrame(() => resizeAll());
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else if (isMotionActive()) ensureLoop();
      else drawAllStatic();
    });

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', refreshTheme);
    }

    if (isMotionActive()) ensureLoop();
    else drawAllStatic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TesseraFX = {
    refreshTheme,
    resizeAll,
  };
})(window);
