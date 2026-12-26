/* ==========================================================================
   tesseraQs Sovereign Enclave Interactive Portal Controller (v4.0 Unified)
   ========================================================================== */
(function () {
  'use strict';

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     1. 4-Mode Interactive Hyper-Polytope Observatory Engine
     ------------------------------------------------------------------------ */
  function initTesseractCanvas() {
    const canvas = document.getElementById('tesseract-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const toggleBtn = document.getElementById('tesseract-toggle-btn');
    const orderDisplay = document.getElementById('hero-wafq-readout');
    const modeButtons = document.querySelectorAll('[data-poly-mode]');

    const PALETTES = {
      aether: {
        primary: '#00f0ff',
        secondary: '#a855f7',
        tertiary: '#818cf8',
        accent: '#f5b942',
        core: '#e0f2fe',
        glow: 'rgba(0, 240, 255, 0.22)',
        ring: 'rgba(168, 85, 247, 0.26)',
      },
      gold: {
        primary: '#fbbf24',
        secondary: '#10b981',
        tertiary: '#38bdf8',
        accent: '#f59e0b',
        core: '#fef3c7',
        glow: 'rgba(251, 191, 36, 0.24)',
        ring: 'rgba(16, 185, 129, 0.26)',
      },
      omega: {
        primary: '#fb7185',
        secondary: '#f59e0b',
        tertiary: '#38bdf8',
        accent: '#e879f9',
        core: '#ffe4e6',
        glow: 'rgba(251, 113, 133, 0.24)',
        ring: 'rgba(245, 158, 11, 0.26)',
      },
    };

    function getThemeName() {
      const t = document.documentElement.getAttribute('data-theme') || 'aether';
      return PALETTES[t] ? t : 'aether';
    }
    function isLiteFx() {
      return (document.documentElement.getAttribute('data-fx') || 'max') === 'lite';
    }
    function prefersReduced() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    let palette = PALETTES[getThemeName()];
    let userPaused = prefersReduced();
    let mode = 'tesseract';
    let angleXW = 0.55;
    let angleYW = 0.35;
    let angleXY = 0.25;
    let time = 0;
    let zoom = 1;
    let targetZoom = 1;
    let dragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    let cursorNX = 0;
    let cursorNY = 0;
    let cursorActive = false;
    let rafId = 0;
    const shockwaves = [];

    // 4D Tesseract topology
    const vertices = [];
    for (let i = 0; i < 16; i += 1) {
      vertices.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    }
    const edges = [];
    for (let a = 0; a < 16; a += 1) {
      for (let b = a + 1; b < 16; b += 1) {
        const diff = a ^ b;
        if (diff && (diff & (diff - 1)) === 0) edges.push([a, b]);
      }
    }

    // Orbiting telemetry particles
    const particles = Array.from({ length: 36 }, (_, i) => ({
      angle: (i / 36) * Math.PI * 2,
      radius: 0.78 + (i % 5) * 0.085,
      tilt: ((i % 7) - 3) * 0.22,
      speed: 0.004 + (i % 4) * 0.0018,
      size: 1.4 + (i % 3) * 0.9,
      alt: i % 2 === 0,
    }));

    // 8D Cayley-Dickson Octonion / Fano-plane star geometry
    const octVerts = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      octVerts.push([Math.cos(a), Math.sin(a), Math.cos(a * 3) * 0.55, Math.sin(a * 2) * 0.7]);
    }
    const octOuter = [];
    for (let i = 0; i < 8; i += 1) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      octOuter.push([Math.cos(a) * 1.25, Math.sin(a) * 1.25, Math.sin(a * 3) * 0.5, Math.cos(a * 2) * 0.65]);
    }
    const fanoTriples = [
      [0, 1, 3],
      [1, 2, 4],
      [2, 3, 5],
      [3, 4, 6],
      [4, 5, 0],
      [5, 6, 1],
      [6, 0, 2],
    ];

    // 3D Lattice grid nodes (5x5x4)
    const latticePts = [];
    const LX = 5;
    const LY = 5;
    const LZ = 3;
    for (let ix = 0; ix < LX; ix += 1) {
      for (let iy = 0; iy < LY; iy += 1) {
        for (let iz = 0; iz < LZ; iz += 1) {
          latticePts.push([
            ((ix / (LX - 1)) - 0.5) * 1.9,
            ((iy / (LY - 1)) - 0.5) * 1.9,
            ((iz / (LZ - 1)) - 0.5) * 1.25,
            ix,
            iy,
            iz,
          ]);
        }
      }
    }

    function canAnimateContinuously() {
      return !userPaused && !isLiteFx() && !document.hidden;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(280, Math.floor((rect.width || 360) * dpr));
      const nextH = Math.max(240, Math.floor((rect.height || 300) * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      drawFrame();
    }

    function project4D(v) {
      let [x, y, z, w] = v;
      let c = Math.cos(angleXW);
      let s = Math.sin(angleXW);
      let nx = x * c - w * s;
      let nw = x * s + w * c;
      x = nx;
      w = nw;

      c = Math.cos(angleYW);
      s = Math.sin(angleYW);
      let ny = y * c - w * s;
      nw = y * s + w * c;
      y = ny;
      w = nw;

      c = Math.cos(angleXY);
      s = Math.sin(angleXY);
      nx = x * c - y * s;
      ny = x * s + y * c;
      x = nx;
      y = ny;

      const dist4 = 2.65;
      const wScale = 1 / (dist4 - w);
      const x3 = x * wScale;
      const y3 = y * wScale;
      const z3 = z * wScale;

      const dist3 = 2.85;
      const zScale = 1 / (dist3 - z3);
      return { x: x3 * zScale, y: y3 * zScale, depth: wScale * zScale };
    }

    function drawAuraAndRings(cx, cy, minDim) {
      const aura = ctx.createRadialGradient(cx, cy, minDim * 0.02, cx, cy, minDim * 0.48);
      aura.addColorStop(0, palette.glow);
      aura.addColorStop(0.55, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.48, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = palette.ring;
      ctx.lineWidth = Math.max(1, minDim * 0.0028);
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.43 * Math.min(1.18, Math.max(0.84, zoom)), 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([4, 8]);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = palette.primary;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.34, time * 0.25, time * 0.25 + Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }

    function drawParticles(cx, cy, minDim) {
      particles.forEach((pt, idx) => {
        const ang = pt.angle + time * (0.45 + (idx % 3) * 0.12);
        const rx = Math.cos(ang) * pt.radius * minDim * 0.46 * zoom;
        const ry = Math.sin(ang) * Math.cos(pt.tilt) * pt.radius * minDim * 0.34 * zoom + Math.sin(ang * 2) * pt.tilt * minDim * 0.08;
        ctx.fillStyle = pt.alt ? palette.primary : palette.secondary;
        ctx.globalAlpha = 0.42 + 0.35 * Math.sin(ang + idx);
        ctx.beginPath();
        ctx.arc(cx + rx, cy + ry, pt.size * (minDim / 420), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function drawTesseract(cx, cy, scale) {
      const innerAura = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 0.35);
      innerAura.addColorStop(0, palette.glow);
      innerAura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = innerAura;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.35, 0, Math.PI * 2);
      ctx.fill();

      const projected = vertices.map((v) => {
        const p = project4D(v);
        return { px: cx + p.x * scale, py: cy + p.y * scale, depth: p.depth, isInner: v[3] < 0 };
      });

      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const grad = ctx.createLinearGradient(pa.px, pa.py, pb.px, pb.py);
        grad.addColorStop(0, pa.isInner ? palette.secondary : palette.primary);
        grad.addColorStop(1, pb.isInner ? palette.tertiary : palette.accent);
        const avgD = (pa.depth + pb.depth) * 0.5;
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.15, avgD * 5.1);
        ctx.globalAlpha = Math.min(0.95, 0.35 + avgD * 2.2);
        ctx.beginPath();
        ctx.moveTo(pa.px, pa.py);
        ctx.lineTo(pb.px, pb.py);
        ctx.stroke();
      });

      ctx.globalAlpha = 1;
      projected.forEach((p) => {
        const r = Math.max(2.3, p.depth * 9.2);
        ctx.fillStyle = p.isInner ? palette.secondary : palette.primary;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.arc(p.px, p.py, r * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = palette.core;
        ctx.beginPath();
        ctx.arc(p.px, p.py, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawOctonion(cx, cy, scale) {
      const innerP = octVerts.map((v) => {
        const p = project4D(v);
        return { px: cx + p.x * scale * 0.85, py: cy + p.y * scale * 0.85, depth: p.depth };
      });
      const outerP = octOuter.map((v) => {
        const p = project4D([v[0], v[1], v[2], v[3] * Math.cos(time * 0.6)]);
        return { px: cx + p.x * scale * 0.92, py: cy + p.y * scale * 0.92, depth: p.depth };
      });

      // Fano-plane energy rings
      fanoTriples.forEach((tri, idx) => {
        const a = innerP[tri[0]];
        const b = innerP[tri[1]];
        const c = innerP[tri[2]];
        ctx.strokeStyle = idx % 2 === 0 ? palette.primary : palette.secondary;
        ctx.lineWidth = Math.max(1.2, ((a.depth + b.depth + c.depth) / 3) * 4.4);
        ctx.globalAlpha = 0.56;
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.lineTo(c.px, c.py);
        ctx.closePath();
        ctx.stroke();
      });

      // E8-inspired star chord filaments
      for (let i = 0; i < 8; i += 1) {
        const p1 = innerP[i];
        const p2 = outerP[i];
        const p3 = outerP[(i + 3) % 8];
        const grad = ctx.createLinearGradient(p1.px, p1.py, p2.px, p2.py);
        grad.addColorStop(0, palette.accent);
        grad.addColorStop(1, palette.tertiary);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.lineTo(p3.px, p3.py);
        ctx.stroke();
      }

      // Fano central ring
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, scale * 0.42, scale * 0.24, angleXY, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 1;
      [...innerP, ...outerP].forEach((p, idx) => {
        ctx.fillStyle = idx < 8 ? palette.primary : palette.accent;
        ctx.beginPath();
        ctx.arc(p.px, p.py, Math.max(2.6, p.depth * 10), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.core;
        ctx.beginPath();
        ctx.arc(p.px, p.py, Math.max(1.2, p.depth * 4.5), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawTorusKnot(cx, cy, scale) {
      const segs = 180;
      const pOrder = 3;
      const qOrder = 7;
      const pts = [];
      for (let i = 0; i <= segs; i += 1) {
        const t = (i / segs) * Math.PI * 2;
        const pulse = 1 + 0.09 * Math.sin(qOrder * t + time * 1.4);
        const rad = (0.64 + 0.28 * Math.cos(qOrder * t)) * pulse;
        const x = rad * Math.cos(pOrder * t);
        const y = rad * Math.sin(pOrder * t);
        const z = 0.34 * Math.sin(qOrder * t) * Math.cos(time * 0.35);
        const w = 0.26 * Math.cos(qOrder * t * 0.618 + time * 0.5);
        const pr = project4D([x, y, z, w]);
        pts.push({ px: cx + pr.x * scale * 1.15, py: cy + pr.y * scale * 1.15, depth: pr.depth, t });
      }

      for (let i = 0; i < segs; i += 1) {
        const a = pts[i];
        const b = pts[i + 1];
        const phase = (Math.sin(a.t * 3 - time * 1.6) + 1) * 0.5;
        ctx.strokeStyle = phase > 0.62 ? palette.primary : phase > 0.3 ? palette.secondary : palette.accent;
        ctx.lineWidth = Math.max(1.4, ((a.depth + b.depth) * 0.5) * 9.5);
        ctx.globalAlpha = Math.min(0.95, 0.3 + phase * 0.65);
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.stroke();
      }
      // Harmonic crests every 15 segments
      ctx.globalAlpha = 1;
      for (let i = 0; i < segs; i += 15) {
        const a = pts[i];
        ctx.fillStyle = palette.core;
        ctx.beginPath();
        ctx.arc(a.px, a.py, Math.max(2.2, a.depth * 7.2), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawLattice(cx, cy, scale) {
      const projected = latticePts.map(([x, y, z, ix, iy, iz]) => {
        const p0 = project4D([x, y, z, Math.sin(time + ix * 0.6 + iy * 0.4) * 0.22]);
        let px = cx + p0.x * scale * 0.92;
        let py = cy + p0.y * scale * 0.92;
        let boost = 0;
        if (cursorActive) {
          const mx = cx + cursorNX * scale * 0.55;
          const my = cy + cursorNY * scale * 0.55;
          const dx = px - mx;
          const dy = py - my;
          const d = Math.hypot(dx, dy) || 1;
          const field = Math.max(0, 1 - d / (scale * 0.55));
          px += (dx / d) * field * scale * 0.14;
          py += (dy / d) * field * scale * 0.14;
          boost = field;
        }
        return { px, py, depth: p0.depth, ix, iy, iz, boost };
      });

      const idxOf = (ix, iy, iz) => ix * (LY * LZ) + iy * LZ + iz;
      projected.forEach((p) => {
        const links = [];
        if (p.ix + 1 < LX) links.push(projected[idxOf(p.ix + 1, p.iy, p.iz)]);
        if (p.iy + 1 < LY) links.push(projected[idxOf(p.ix, p.iy + 1, p.iz)]);
        if (p.iz + 1 < LZ) links.push(projected[idxOf(p.ix, p.iy, p.iz + 1)]);
        links.forEach((q) => {
          const b = Math.max(p.boost, q.boost);
          ctx.strokeStyle = b > 0.25 ? palette.accent : p.iz === 1 ? palette.primary : palette.tertiary;
          ctx.lineWidth = Math.max(0.9, ((p.depth + q.depth) * 0.5) * 3.4 + b * 1.8);
          ctx.globalAlpha = Math.min(0.92, 0.26 + b * 0.55 + p.iz * 0.1);
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(q.px, q.py);
          ctx.stroke();
        });
      });

      ctx.globalAlpha = 1;
      projected.forEach((p) => {
        const r = Math.max(2, p.depth * 6.5 + p.boost * 4);
        ctx.fillStyle = p.boost > 0.25 ? palette.accent : p.iz === 2 ? palette.primary : palette.secondary;
        ctx.beginPath();
        ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawShockwaves(minDim) {
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.r += minDim * 0.025;
        sw.alpha -= 0.032;
        if (sw.alpha <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = palette.primary;
        ctx.lineWidth = Math.max(1.5, minDim * 0.006 * sw.alpha);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawFrame() {
      const w = canvas.width;
      const h = canvas.height;
      const minDim = Math.min(w, h);
      const scale = minDim * 0.56 * zoom;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);
      drawAuraAndRings(cx, cy, minDim);
      drawParticles(cx, cy, minDim);

      if (mode === 'octonion') drawOctonion(cx, cy, scale);
      else if (mode === 'torus') drawTorusKnot(cx, cy, scale);
      else if (mode === 'lattice') drawLattice(cx, cy, scale);
      else drawTesseract(cx, cy, scale);

      drawShockwaves(minDim);
    }

    function scheduleTick() {
      if (rafId) return;
      if (!canAnimateContinuously() && shockwaves.length === 0 && Math.abs(zoom - targetZoom) < 0.002) {
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function tick() {
      rafId = 0;
      zoom += (targetZoom - zoom) * 0.14;
      if (canAnimateContinuously() && !dragging) {
        angleXW += 0.008;
        angleYW += 0.0055;
        angleXY += 0.0038;
        time += 0.018;
      }
      drawFrame();
      scheduleTick();
    }

    const modeReadouts = {
      tesseract: '4D Tesseract • Wafq 9×9 (M = 369)',
      octonion: '8D Oktinion • Cayley-Dickson Fano-7',
      torus: 'Wafq 369 Torus Knot • (M = 25,121,889)',
      lattice: '3D Lattice Field • Medan Kursor Aktif',
    };

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.getAttribute('data-poly-mode') || 'tesseract';
        mode = nextMode;
        modeButtons.forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });
        if (orderDisplay && modeReadouts[mode]) orderDisplay.textContent = modeReadouts[mode];
        shockwaves.push({ x: canvas.width / 2, y: canvas.height / 2, r: 10, alpha: 0.9 });
        drawFrame();
        scheduleTick();
      });
    });

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        cursorNX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        cursorNY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        cursorActive = true;
      }
      if (!dragging) {
        if (mode === 'lattice' && !canAnimateContinuously()) drawFrame();
        return;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      angleXW += dx * 0.01;
      angleYW += dy * 0.01;
      drawFrame();
    });
    canvas.addEventListener('pointerleave', () => {
      cursorActive = false;
      if (mode === 'lattice' && !canAnimateContinuously()) drawFrame();
    });
    canvas.addEventListener('pointerup', (e) => {
      if (dragging && dragDist < 6) {
        const rect = canvas.getBoundingClientRect();
        const sx = canvas.width / Math.max(1, rect.width);
        const sy = canvas.height / Math.max(1, rect.height);
        shockwaves.push({ x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy, r: 8, alpha: 0.95 });
        scheduleTick();
      }
      dragging = false;
    });
    canvas.addEventListener('pointercancel', () => { dragging = false; });
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        targetZoom = Math.min(1.65, Math.max(0.62, targetZoom - e.deltaY * 0.0012));
        if (!canAnimateContinuously()) {
          zoom = targetZoom;
          drawFrame();
        } else {
          scheduleTick();
        }
      },
      { passive: false }
    );

    if (toggleBtn) {
      const syncBtn = () => {
        toggleBtn.textContent = userPaused || isLiteFx() ? 'Sambung Animasi' : 'Jeda Animasi';
      };
      syncBtn();
      toggleBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        syncBtn();
        if (canAnimateContinuously()) scheduleTick();
        else drawFrame();
      });
    }

    document.addEventListener('tessera:theme-changed', () => {
      palette = PALETTES[getThemeName()];
      if (toggleBtn) toggleBtn.textContent = userPaused || isLiteFx() ? 'Sambung Animasi' : 'Jeda Animasi';
      drawFrame();
      scheduleTick();
    });
    document.addEventListener('visibilitychange', () => {
      if (canAnimateContinuously()) scheduleTick();
    });

    if (orderDisplay) {
      const orders = [
        'Wafq 9×9 (M = 369)',
        '4D Kuaternion & 8D Oktinion',
        'Wafq 33×33 (M = 17,985)',
        'Wafq 369×369 (M = 25,121,889)',
      ];
      let idx = 0;
      setInterval(() => {
        if (canAnimateContinuously()) {
          idx = (idx + 1) % orders.length;
          orderDisplay.textContent = orders[idx];
        }
      }, 3600);
    }

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
    }
    window.addEventListener('resize', resize);
    resize();
    scheduleTick();
  }

  /* ------------------------------------------------------------------------
     2. Ecosystem Connectivity Hub & 9-Repository Federation Matrix
     ------------------------------------------------------------------------ */
  function initConnectivityHub() {
    const C = window.TesseraConnectivity;
    if (!C) return;

    const meshGrid = document.getElementById('mesh-node-grid');
    const repoGrid = document.getElementById('repo-federation-grid');
    const scanBtn = document.getElementById('mesh-scan-btn');
    const copyPairBtn = document.getElementById('mesh-copy-pairing-btn');
    const saveCfgBtn = document.getElementById('mesh-save-cfg-btn');
    const labBanner = document.getElementById('lab-conn-banner-text');

    const inpCore = document.getElementById('cfg-core-url');
    const inpBridge = document.getElementById('cfg-bridge-url');
    const inpScribe = document.getElementById('cfg-scribe-url');
    const inpC2 = document.getElementById('cfg-c2-url');
    const inpToken = document.getElementById('cfg-bearer-token');

    function populateInputs() {
      const cfg = C.loadConfig();
      if (inpCore) inpCore.value = cfg.coreUrl;
      if (inpBridge) inpBridge.value = cfg.bridgeUrl;
      if (inpScribe) inpScribe.value = cfg.scribeUrl;
      if (inpC2) inpC2.value = cfg.c2Url;
      if (inpToken) inpToken.value = C.getBearerToken();
    }

    function renderNodes() {
      const st = C.getState();
      if (meshGrid) {
        const list = [st.nodes.enclave, st.nodes.core, st.nodes.bridge, st.nodes.scribe, st.nodes.c2, st.nodes.ui];
        meshGrid.innerHTML = list
          .map((n) => {
            const isOnline = n.status === 'online';
            const isOffline = n.status === 'offline';
            const dotCls = isOnline ? 'online' : isOffline ? 'warn' : '';
            const cardCls = isOnline ? 'online' : 'standby';
            const tagCls = isOnline ? '' : isOffline ? 'amber' : 'cyan';
            const statusLabel = isOnline ? 'ONLINE' : isOffline ? 'FALLBACK PELAYAR' : 'SEDIA IMBAS';
            return `
              <article class="node-card holo-card ${cardCls}">
                <div>
                  <div class="node-head">
                    <strong style="color:#fff;font-size:0.93rem;">${esc(n.name)}</strong>
                    <span class="mono-tag ${tagCls}"><span class="node-dot ${dotCls}"></span>${statusLabel}</span>
                  </div>
                  <p style="margin:0.45rem 0 0;font-size:0.82rem;color:var(--muted);">${esc(n.detail || '')}</p>
                </div>
              </article>`;
          })
          .join('');
      }

      if (labBanner) {
        const liveNames = ['core', 'bridge', 'scribe']
          .filter((k) => st.nodes[k].status === 'online')
          .map((k) => st.nodes[k].name);
        if (liveNames.length > 0) {
          labBanner.innerHTML = `<strong>MOD HIBRID LANGSUNG AKTIF:</strong> Tersambung ke ${esc(liveNames.join(' + '))} dengan fallback deterministik pelayar.`;
        } else {
          labBanner.innerHTML =
            '<strong>MOD AUTONOMI PELAYAR (OFFLINE-SAFE):</strong> Semua 7 makmal berjalan 100% dalam pelayar. Klik <em>Imbas &amp; Sambung Nod</em> di atas jika pelayan tempatan (:8000 / :8010 / :8080) sedang aktif.';
        }
      }

      if (repoGrid && st.manifest && Array.isArray(st.manifest.repositories)) {
        repoGrid.innerHTML = st.manifest.repositories
          .map(
            (r) => `
            <article class="repo-card holo-card">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.45rem;">
                  <span class="mono-tag ${r.visibility === 'public' ? '' : 'cyan'}">${esc(r.visibility.toUpperCase())}</span>
                  <span class="mono-tag violet">${esc(r.verification.split('•')[0].trim())}</span>
                </div>
                <h3 style="margin:0.25rem 0 0.4rem;font-size:1rem;">
                  <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.full_name)}</a>
                </h3>
                <p style="margin:0;font-size:0.86rem;color:var(--muted);">${esc(r.role)}</p>
              </div>
              <div class="module-footer" style="margin-top:0.5rem;">
                <span>${esc(r.stack)}</span>
              </div>
            </article>`
          )
          .join('');
      }
    }

    if (scanBtn) {
      scanBtn.addEventListener('click', async () => {
        const orig = scanBtn.textContent;
        scanBtn.textContent = 'Mengimbas Nod...';
        scanBtn.disabled = true;
        await C.probeAllNodes();
        scanBtn.textContent = orig;
        scanBtn.disabled = false;
        if (window.TesseraSite) {
          const st = C.getState();
          const liveCount = ['core', 'bridge', 'scribe', 'c2'].filter((k) => st.nodes[k].status === 'online').length;
          window.TesseraSite.showToast(
            liveCount > 0
              ? `Berjaya menyambung ${liveCount} nod tempatan!`
              : 'Tiada daemon tempatan dikesan — Mod Autonomi Pelayar kekal aktif.'
          );
        }
      });
    }

    if (saveCfgBtn) {
      saveCfgBtn.addEventListener('click', async () => {
        C.saveConfig({
          coreUrl: inpCore ? inpCore.value : undefined,
          bridgeUrl: inpBridge ? inpBridge.value : undefined,
          scribeUrl: inpScribe ? inpScribe.value : undefined,
          c2Url: inpC2 ? inpC2.value : undefined,
        });
        if (inpToken) C.setBearerToken(inpToken.value);
        await C.probeAllNodes();
        if (window.TesseraSite) window.TesseraSite.showToast('Konfigurasi ketersambungan disimpan & diimbas.');
      });
    }

    if (copyPairBtn) {
      copyPairBtn.addEventListener('click', async () => {
        const profile = JSON.stringify(C.buildPairingProfile(), null, 2);
        try {
          await navigator.clipboard.writeText(profile);
          if (window.TesseraSite) window.TesseraSite.showToast('Profil pasangan JSON disalin ke papan keratan!');
        } catch (_e) {
          if (window.TesseraSite) window.TesseraSite.showToast('Gagal menyalin secara automatik.');
        }
      });
    }

    document.addEventListener('tessera:connectivity-updated', renderNodes);
    populateInputs();
    renderNodes();
  }

  /* ------------------------------------------------------------------------
     3. Ecosystem 16-Module Unified Catalog + Modal Inspector
     ------------------------------------------------------------------------ */
  const ECOSYSTEM_MODULES = [
    {
      id: 'alif-omega-v4',
      name: 'ALIF OMEGA-SOVEREIGN v4.0 ASGI Gateway',
      cat: 'core',
      level: 'L2–L3 • 205/205 Ujian (98%)',
      endpoint: '127.0.0.1:8000 • /api/v1/* (38 Endpoints)',
      repo: 'tesseraQs/alif-omega-sovereign-v4',
      summary: 'Enjin Automasi Ejen ASGI WAVE2-CERTIFIED (skor evolusi 1.0000): Wafq 369×369, Algebra 4D/8D Hypercomplex, Tembok Api TesseraQs, LWE, Merkle-DAG SwissCertLand, ALIFAntigravityAgent & Forensik V-77.',
      details: [
        'Disahkan melalui 205/205 ujian pytest (98% liputan), SQLite WAL 12-jadual bermeterai integriti SHA-256, dan pengesahan Bearer masa-malar.',
        'Menyediakan POST /api/v1/orchestrator/agy-run (google-antigravity 0.1.24 SDK), penjadual DAG Auto-Stop/Auto-Resume, serta papan pemuka bebas-CDN.',
        'Dilengkapi Dockerfile dikeraskan, skrip bootstrap.sh / bootstrap.ps1, dan audit struktur AST rekursif.',
      ],
      labTab: 'tab-v4-scribe',
    },
    {
      id: 'asgi-core',
      name: 'PLASMA ASGI Sovereign Core',
      cat: 'core',
      level: 'L2 • 44/44 Ujian Python',
      endpoint: '127.0.0.1:8000 • /api/* (34+ Endpoints)',
      repo: 'tesseraQs/tesseraQs-Sovereign-Ecosystem',
      summary: 'Pelayan HTTP/JSON/SSE tulen Python stdlib yang mengorkestrasi ZabaniyahGate, CMID, Wafq RDWT, keputusan T0–T4, lejar LuhMahfuz, dan suapan Gemini pilihan.',
      details: [
        'Menyokong penstriman masa nyata SSE (/api/orchestrate/stream) dan fallback deterministik tanpa kebergantungan awan.',
        'Disahkan melalui 44 ujian unit & integrasi HTTP automatik dalam services/asgi-core/tests.',
        'Memelihara pengasingan antara pemerhatian teknikal dengan atribusi muktamad.',
      ],
      labTab: 'tab-cmid',
    },
    {
      id: 'wafq-rdwt',
      name: 'Wafq (3×3–369×369), 4D/8D Hypercomplex & VPU',
      cat: 'core',
      level: 'L2 • Teras Matematik',
      endpoint: '/api/wafq/compute & /api/v1/wafq/*',
      repo: 'tesseraQs/alif-omega-sovereign-v4',
      summary: 'Penjana matriks Wafq ganjil/genap sehingga 369×369 (M₃₆₉ = 25,121,889), Algebra Kuaternion 4D & Oktinion 8D Cayley-Dickson, WafqVPU 9×9 NVMe_Controller, serta Registry Matrix-114.',
      details: [
        'Menjamin pemalar keseimbangan M_n = n(n² + 1) / 2 pada setiap baris, lajur, dan kedua-dua pepenjuru.',
        'Menyokong putaran kekacauan (chaos rotation) kuaternion/oktinion dan semakan simetri palindromik ABCDEFGFEDCBA.',
        'Boleh diuji terus dalam Tab 1 (Wafq & RDWT) dan Tab 6 (4D/8D Hypercomplex) di halaman ini.',
      ],
      labTab: 'tab-wafq',
    },
    {
      id: 'omega-shield',
      name: 'TesseraQs Firewall, OmegaShield & Tri-Axis CMID',
      cat: 'defense',
      level: 'L2 • Pertahanan Semantik',
      endpoint: '/api/v1/security/{tesseraqs,cmid,yinyang}',
      repo: 'tesseraQs/alif-omega-sovereign-v4',
      summary: 'Tembok api vektor norma-L2 TesseraQs (penolakan NaN/Inf & normalisasi Unicode), pintu ZabaniyahGate, pengesan CMID tiga-paksi, penapis entropi Shannon (ε ≤ 0.05) & Anti-Training Shield.',
      details: [
        'Mengesan percubaan jailbreak dwibahasa (BM + EN), penyahkodan berlapis, suntikan sistem, dan XSS/SQLi.',
        'Melindungi vektor tensor melalui gangguan terhad (bounded perturbation PSNR) dan tanda air provenance HMAC-SHA256.',
        'Mencetuskan keputusan pembendungan boleh-balik T0–T4 secara serta-merta.',
      ],
      labTab: 'tab-cmid',
    },
    {
      id: 'pqc-lwe-oath',
      name: 'Hybrid PQC, Lattice LWE & Sumpah Ejen LTL',
      cat: 'defense',
      level: 'L2 • Kriptografi Jujur',
      endpoint: '/api/v1/crypto/{status,lwe/roundtrip,oath/verify}',
      repo: 'tesseraQs/alif-omega-sovereign-v4',
      summary: 'Tandatangan hibrid Ed25519 + SHA3-256 (dengan pengesanan pilihan FIPS 204 ML-DSA-65), eksperimen penyulitan memori kekisi LWE, dan pengesah Sumpah Kedaulatan LTL (I_sub, I_harm, I_tot).',
      details: [
        'Melaporkan mod kriptografi secara jujur (HYBRID_ED25519_SHA3_256 / ML-DSA-65 / RESEARCH_LWE_NOT_FIPS) tanpa dakwaan palsu.',
        'Mengesahkan jejak peristiwa ejen terhadap tiga invarian Linear Temporal Logic serta bukti komitmen SHA-256.',
        'Disokong juga oleh pengurusan kitaran kunci ML-KEM-1024 & ML-DSA-87 dalam QuantumAI Organisation.',
      ],
      labTab: 'tab-v4-scribe',
    },
    {
      id: 'luhmahfuz',
      name: 'Lejar WORM LuhMahfuz & Merkle-DAG SwissCertLand',
      cat: 'research',
      level: 'L2 • Rantai Kalis Balik',
      endpoint: '/api/ledger/verify & /api/v1/ledger/receipt',
      repo: 'tesseraQs/tesseraQs-Sovereign-Ecosystem',
      summary: 'Lejar append-only berantai SHA-256 (pencetus SQLite WORM) dengan dwi-saluran Kiram Katibin (Raqib/Atid) serta penjanaan resit bertandatangan SwissCertLand Merkle-DAG.',
      details: [
        'Menolak sebarang penulisan baharu (HTTP 409 IntegrityTamperError) sekiranya meterai pangkalan data dikesan tercemar.',
        'Setiap nod Merkle-DAG mengikat urutan monotonik, pautan induk, dan tandatangan kriptografi bilik kebal.',
        'Boleh diuji dengan simulasi pengesanan tamper secara langsung di Tab 5.',
      ],
      labTab: 'tab-ledger',
    },
    {
      id: 'hamalatul-arsh',
      name: 'Kuorum BFT Hamalatul ‘Arsh (8-Nod, ≥ 6/8)',
      cat: 'defense',
      level: 'L1–L2 • Tadbir Urus',
      endpoint: 'POST /api/quorum/evaluate & /api/governance/*',
      repo: 'tesseraQs/tesseraQs-Sovereign-Ecosystem',
      summary: 'Enjin konsensus toleransi kesalahan Byzantine (BFT) 8-nod dengan ambang minimum ≥ 6/8 serta kawalan dwi-kelulusan sebelum pembatalan kekal.',
      details: [
        'Pembendungan sementara T2–T4 berlaku pantas dan boleh-balik.',
        'Pembatalan kekal (REVOKED) memerlukan sekurang-kurangnya 2 pelulus unik, bukti sah, dan kuorum ≥ 6/8.',
        'Pihak terkesan boleh mengemukakan rayuan (APPEALED -> RESTORED) secara append-only.',
      ],
      labTab: 'tab-ledger',
    },
    {
      id: 'antigravity-bridge',
      name: 'Antigravity + Gemini 2.5 Hybrid Bridge',
      cat: 'core',
      level: 'L2 • 8 Sovereign Tools + SSE',
      endpoint: '127.0.0.1:8010 • /api/bridge/stream',
      repo: 'tesseraQs/tesseraQs-Sovereign-Ecosystem',
      summary: 'Penghubung FastAPI untuk Google Antigravity SDK & Gemini 2.5 Flash/Pro dengan dwi-probe /health + /api/health, penstriman SSE bertaip (thought, content, done), dan 8 alatan pertahanan.',
      details: [
        'Mendedahkan 8 fungsi teras PLASMA/Forensik/OSINT/Legal terus sebagai alatan ejen terkawal BudgetConfig.',
        'Menyokong mod Vertex AI (asia-southeast1) atau kunci persekitaran GEMINI_API_KEY tanpa kunci keras.',
        'Serasi sepenuhnya dengan Antigravity Android IDE v2.0 dan boleh diuji terus dalam Tab 6.',
      ],
      labTab: 'tab-v4-scribe',
    },
    {
      id: 'antigravity-android',
      name: 'Antigravity Android IDE v2.0 (Mobile & DeX)',
      cat: 'web',
      level: 'L2 • Pariti Penuh Windows IDE',
      endpoint: 'APK • Kotlin 2.4 & Jetpack Compose',
      repo: 'tesseraQs/Antigravity',
      summary: 'IDE Mudah Alih & Ruang Kerja Ejen AI Autonomi Berbilang Langkah untuk Android 7.0+ (API 24–36) dengan 10 alatan ruang kerja, arahan slash (/goal, /plan, /review, /test), dan Proceed Gate.',
      details: [
        'Dilengkapi editor kod dwi-lajur JetBrains Mono, carian regex ruang kerja, Studio 4K/Video, dan Local-First Outbox.',
        'Penghalaan 3-lapisan: Firebase AI Logic, Sovereign Bridge (:8010), dan Direct Gemini REST SSE (sifar kunci keras).',
        'Disahkan melalui CI GitHub Actions (JUnit + Robolectric) dan peraturan keselamatan Firestore 7-koleksi.',
      ],
      labTab: 'tab-v4-scribe',
    },
    {
      id: 'great-scribe',
      name: 'The Great Scribe Knowledge Archive & Memory (Go)',
      cat: 'research',
      level: 'L2 • Go 1.22 + Docker CI',
      endpoint: '127.0.0.1:8080 • /v1/knowledge/{search,context}',
      repo: 'tesseraQs/The_Great_Scribe',
      summary: 'Pelayan pengetahuan leksikal BM25/FTS5 dan enjin memori ejen dalam Go 1.22 dengan penghuraian YAML frontmatter, pembalakan slog JSON, dan pemeliharaan ketat label epistemik L0–L5.',
      details: [
        'Membekalkan pakej konteks terhad bersumber untuk Gemini dan Antigravity Bridge tanpa membenarkan akses tulis lalai.',
        'Melepasi 3 aliran kerja CI berasingan: Go CI, Static Security Analysis, dan Docker Image Verification.',
        'Boleh dicari secara langsung atau luar talian di Tab 6 (Arkib The Great Scribe).',
      ],
      labTab: 'tab-v4-scribe',
    },
    {
      id: 'command-center',
      name: 'React Command Center & ALIF Air-Gapped Console',
      cat: 'web',
      level: 'L2 • Vite + TS Core Verified',
      endpoint: '127.0.0.1:3000 & 127.0.0.1:8000/',
      repo: 'tesseraQs/tesseraQs-Sovereign-Ecosystem',
      summary: 'Papan pemuka operasi React + TypeScript + Tailwind (:3000) dengan 10 paparan khusus serta konsol HTML bebas-CDN ALIF v4.0 (:8000/) di bawah CSP ketat script-src self.',
      details: [
        'Merangkumi WafqVisualizer, OmegaShieldView, CyberLegalView (termasuk penghantaran NC4S <= 6j), AutoHealer, dan SemanticGraph.',
        'Pemisahan chunk vendor Firebase & Google GenAI untuk binaan produksi pantas.',
        'Disahkan melalui node tests/verify_core.mjs (ALL_TS_CORE_CHECKS_PASSED).',
      ],
      labTab: 'tab-wafq',
    },
    {
      id: 'quantumai-org',
      name: 'QuantumAI Dynamics — Platform Organisasi AI (Go)',
      cat: 'core',
      level: 'L2 • 100% Go + FIPS 203/204',
      endpoint: '/api/v1/agi/{dag/execute,crisis/simulate,risk/assess}',
      repo: 'tesseraQs/TesseraQs_Organisation',
      summary: 'Platform organisasi AI autonomi dalam Go: simulasi mesyuarat lembaga eksekutif multi-ejen, pelaksanaan DAG AGI selari, unjuran risiko 1/3/5 tahun, dan pengurusan kunci PQC ML-KEM-1024 / ML-DSA-87.',
      details: [
        'Menyediakan SDK klien rasmi tanpa kebergantungan dalam Go, Python, dan TypeScript serta Helm Chart Kubernetes.',
        'Dilengkapi Circuit Breaker untuk penyedia LLM (Gemini & Claude) dengan fallback simulasi deterministik.',
        'Memetakan pematuhan statutori BNM RMiT, PDPA [Akta A1727], dan Akta Keselamatan Siber 2024 [Akta 854].',
      ],
      labTab: 'tab-legal',
    },
    {
      id: 'omega-313-master',
      name: 'OMEGA-313 Sovereign Master, GUI & 50 Modul Alpha',
      cat: 'research',
      level: 'L2 • Layer 2–5 Swarm',
      endpoint: 'OMEGA-313 • HQS-TLS (X25519-ML-KEM-768)',
      repo: 'tesseraQs/Omega-Sovereign-Master',
      summary: 'Rangkaian induk orkestrasi OMEGA-313, Model Alpha (Layer 2 Alif hingga Layer 5 QC), WasmForge, serta 50 modul perusahaan (mod_01..mod_50) untuk telemetri, AES-GCM, dan pengesanan JA3.',
      details: [
        'Merentasi repositori Omega-Sovereign-Master, TesseraQs_Graphical_User_Interface, dan TesseraQs_Prompts_Master.',
        'Kesemua saluran paip CI telah diselaraskan dan lulus di persekitaran ubuntu-latest.',
        'Menyokong operasi nod pinggir Linux/Termux dan kontena terasing.',
      ],
      labTab: 'tab-console',
    },
    {
      id: 'cyber-intel-swarm',
      name: 'Forensik Digital, Litigasi, V-77 & Ejen OSINT/MITRE',
      cat: 'defense',
      level: 'L2 • Baca-Sahaja & V-77',
      endpoint: '/api/agents/* & /api/v1/{forensics,v77}/*',
      repo: 'tesseraQs/alif-omega-sovereign-v4',
      summary: 'Gabungan ForensicAgent, OSINTAgent, ThreatIntelAgent (MITRE ATT&CK & CVE), enjin Forensik Litigasi (percanggahan log Yin-Yang, graf pakatan, draf NTP), serta korelasi V-77 (A-DTW, Spearman, MAD).',
      details: [
        'Mengekstrak dan mendefang URL (hxxps://), IPv4 ([.]), e-mel ([at]), dan digest bukti SHA-256 secara selamat.',
        'Menyediakan semakan kesihatan JSON-RPC Web3 baca-sahaja (eth_blockNumber) tanpa pendedahan kunci peribadi.',
        'Semua draf dokumen tribunal ditanda secara eksplisit sebagai draf untuk semakan peguam bertauliah.',
      ],
      labTab: 'tab-intel',
    },
    {
      id: 'legal-compliance',
      name: 'Pematuhan Perundangan Siber MY & Notifikasi ≤ 6 Jam',
      cat: 'defense',
      level: 'L1–L2 • Akta 854 & PDPA',
      endpoint: '/api/legal/assess & /api/incidents/{package,notify}',
      repo: 'tesseraQs/tesseraQs-Sovereign-Ecosystem',
      summary: 'Pemetaan kewajipan berkanun bagi Akta Keselamatan Siber 2024 [Akta 854], PDPA 2010 & Pindaan [Akta A1727], Akta 563, Akta 866, dan BNM RMiT lengkap dengan penghantar notifikasi NC4S ≤ 6 jam.',
      details: [
        'Menambat setiap resit penghantaran notifikasi webhook/SMTP terus ke dalam lejar WORM LuhMahfuz.',
        'Mengira ambang pelantikan DPO s.12A (>20k subjek biasa atau >10k sensitif/biometrik) dan DBN s.12B (<= 72 jam).',
        'Disertakan penafian kejuruteraan yang jelas bahawa output bukan nasihat guaman rasmi.',
      ],
      labTab: 'tab-legal',
    },
    {
      id: 'teluk-intan-c2',
      name: 'Teluk Intan Edge C2, Provenance & Attestasi RFC 9116',
      cat: 'web',
      level: 'L2 • ARM64 / RFC 9116',
      endpoint: '127.0.0.1:5000 & tesseraqs.cloud-ip.cc',
      repo: 'tesseraQs/tesseraqs-web',
      summary: 'Nod pinggir Teluk Intan dengan pendengar telemetri HMAC-SHA256, kuarantin artifak baca-sahaja, manifes persekutuan ekosistem, OpenAPI 3.1 (95 laluan), dan sijil Root CA RSA-4096.',
      details: [
        'Menerbitkan /attestation/ecosystem_manifest.json, /attestation/sovereign_consensus.json, /.well-known/security.txt, dan /ca.crt.',
        'Boleh diaudit dari mana-mana terminal menggunakan verify_defense.sh atau tessera_cli.py verify-remote.',
        'Menguatkuasakan sekatan bot pengutip latihan AI melalui robots.txt.',
      ],
      labTab: 'tab-console',
    },
  ];

  function initModuleCatalog() {
    const grid = document.getElementById('module-grid');
    const searchInp = document.getElementById('module-search');
    const chips = document.querySelectorAll('#module-filters .chip');
    const modal = document.getElementById('module-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalTag = document.getElementById('modal-tag');
    const modalSummary = document.getElementById('modal-summary');
    const modalList = document.getElementById('modal-list');
    const modalEndpoint = document.getElementById('modal-endpoint');
    const modalRepoLink = document.getElementById('modal-repo-link');
    const modalLaunchBtn = document.getElementById('modal-launch-lab');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    const total = ECOSYSTEM_MODULES.length;
    const allChip = document.querySelector('#module-filters [data-cat="all"]');
    if (allChip) allChip.textContent = `Semua Modul (${total})`;
    const titleEl = document.getElementById('module-catalog-heading');
    if (titleEl) titleEl.textContent = `${total} Komponen Bersepadu Merentas 9 Repositori tesseraQs`;
    const footerModLink = document.getElementById('footer-module-count-link');
    if (footerModLink) footerModLink.textContent = `Katalog ${total} Modul`;

    if (!grid) return;

    let activeCat = 'all';
    let query = '';
    let activeLabTarget = 'tab-wafq';

    function render() {
      const q = query.trim().toLowerCase();
      const filtered = ECOSYSTEM_MODULES.filter((m) => {
        const catOk = activeCat === 'all' || m.cat === activeCat;
        const textOk =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.summary.toLowerCase().includes(q) ||
          m.endpoint.toLowerCase().includes(q) ||
          (m.repo && m.repo.toLowerCase().includes(q));
        return catOk && textOk;
      });

      if (filtered.length === 0) {
        grid.innerHTML =
          '<div class="card"><p>Tiada modul sepadan dengan penapis carian semasa. Cuba kata kunci lain atau pilih <strong>Semua Modul</strong>.</p></div>';
        return;
      }

      grid.innerHTML = filtered
        .map(
          (m) => `
          <article class="card card-hover holo-card">
            <div style="display:flex;justify-content:space-between;gap:0.4rem;flex-wrap:wrap;">
              <span class="mono-tag cyan">${esc(m.level)}</span>
              <span class="mono-tag violet">${esc((m.repo || '').replace('tesseraQs/', ''))}</span>
            </div>
            <h3>${esc(m.name)}</h3>
            <p>${esc(m.summary)}</p>
            <div class="module-footer">
              <span>${esc(m.endpoint)}</span>
              <button type="button" class="btn btn-sm btn-secondary" data-open-module="${esc(m.id)}">Butiran</button>
            </div>
          </article>`
        )
        .join('');

      grid.querySelectorAll('[data-open-module]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mod = ECOSYSTEM_MODULES.find((item) => item.id === btn.getAttribute('data-open-module'));
          if (!mod || !modal) return;
          modalTitle.textContent = mod.name;
          modalTag.textContent = `${mod.cat.toUpperCase()} • ${mod.level}`;
          modalSummary.textContent = mod.summary;
          modalEndpoint.textContent = mod.endpoint;
          if (modalRepoLink && mod.repo) {
            modalRepoLink.href = `https://github.com/${mod.repo}`;
            modalRepoLink.textContent = `github.com/${mod.repo}`;
          }
          modalList.innerHTML = mod.details.map((d) => `<li>${esc(d)}</li>`).join('');
          activeLabTarget = mod.labTab || 'tab-wafq';
          if (typeof modal.showModal === 'function') modal.showModal();
          else modal.setAttribute('open', '');
        });
      });
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        activeCat = chip.getAttribute('data-cat') || 'all';
        render();
      });
    });

    if (searchInp) {
      searchInp.addEventListener('input', () => {
        query = searchInp.value;
        render();
      });
    }

    if (modalCloseBtn && modal) {
      modalCloseBtn.addEventListener('click', () => {
        if (typeof modal.close === 'function') modal.close();
        else modal.removeAttribute('open');
      });
    }

    if (modalLaunchBtn && modal) {
      modalLaunchBtn.addEventListener('click', () => {
        if (typeof modal.close === 'function') modal.close();
        else modal.removeAttribute('open');
        const tabBtn = document.querySelector(`[data-lab-tab="${activeLabTarget}"]`);
        if (tabBtn) tabBtn.click();
        const labSec = document.getElementById('makmal');
        if (labSec) labSec.scrollIntoView({ behavior: 'smooth' });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4. PLASMA / ALIF v4.0 Pipeline & Palindromic ABCDEFGFEDCBA Stepper
     ------------------------------------------------------------------------ */
  function initPipelineExplorer() {
    const stages = [
      {
        step: '01 • INPUT FIREWALL',
        name: 'Zabaniyah & TesseraQs',
        module: 'celestial_lifecycle.py & alif/security/tesseraqs.py',
        summary: 'Pemeriksaan deterministik saiz muatan, normalisasi Unicode, penolakan NaN/Inf, semakan norma-L2 vektor, XSS/SQLi, serta perlindungan anti-replay nonce.',
        invariant: 'Gagal mana-mana semakan -> sekatan serta-merta (BLOCK) tanpa memanggil enjin AI.',
      },
      {
        step: '02 • SCREENING',
        name: 'OmegaShield & Tri-Axis CMID',
        module: 'omega_shield.py & alif/security/cmid.py',
        summary: 'Skor risiko tiga-paksi (PSY 35%, NESTED 40% termasuk penyahkodan berlapis, ASYM 25%) digabung dengan penapis kepastian entropi Shannon (ambang ε <= 0.05).',
        invariant: 'Mengasingkan manipulasi arahan sebelum pengiraan tensor atau sintesis.',
      },
      {
        step: '03 • ADAPTIVE & OATH',
        name: 'Keputusan T0–T4 & Sumpah LTL',
        module: 'threat_decision.py & alif/crypto/sovereign_oath.py',
        summary: 'Mengklasifikasikan tindakan boleh-balik monitor..escalate (T0–T4) sambil mengesahkan 5 Undang-Undang Mutlak dan invarian LTL (I_sub, I_harm, I_tot).',
        invariant: 'Pembendungan kecemasan bersifat boleh-balik (reversible: true); atribusi kekal diasingkan.',
      },
      {
        step: '04 • ISOTROPIC TENSOR',
        name: 'Wafq 369, DFRYY & 4D/8D',
        module: 'wafq_engine.py & alif/wafq/{matrix,hypercomplex,vpu}.py',
        summary: 'Penguraian Yang/Yin DFRYY, matriks simetri Wafq 3×3–369×369, operasi Kuaternion 4D / Oktinion 8D Cayley-Dickson, serta WafqVPU 9×9 NVMe_Controller.',
        invariant: 'Setiap baris, lajur dan pepenjuru sentiasa memenuhi pemalar M_n = n(n² + 1)/2.',
      },
      {
        step: '05 • SCRIBE & BRIDGE',
        name: 'The Great Scribe + Antigravity',
        module: 'scribe-go (:8080), bridge_app.py (:8010) & agy_agent.py',
        summary: 'Mengambil konteks terhad BM25/FTS5 berlabel epistemik L0–L5 sebelum dihantar ke Google Antigravity SDK / Gemini 2.5 (Desktop & Android IDE v2.0).',
        invariant: 'Model bahasa bertindak sebagai antara muka berpagar BudgetConfig, bukan pemegang autoriti mutlak.',
      },
      {
        step: '06 • CRYPTO SEAL',
        name: 'LuhMahfuz & Merkle-DAG PQC',
        module: 'storage.py & alif/crypto/{merkle_ledger,lattice_lwe}.py',
        summary: 'Memeterai keputusan dengan tandatangan hibrid Ed25519+SHA3-256 (pilihan ML-DSA-65), resit SwissCertLand Merkle-DAG, dan pencetus SQLite WORM.',
        invariant: 'Sebarang percubaan mengubah rekod mencetuskan HTTP 409 IntegrityTamperError.',
      },
    ];

    const track = document.getElementById('pipeline-track');
    const detailTitle = document.getElementById('pipeline-detail-title');
    const detailModule = document.getElementById('pipeline-detail-module');
    const detailSummary = document.getElementById('pipeline-detail-summary');
    const detailInv = document.getElementById('pipeline-detail-invariant');
    if (!track || !detailTitle) return;

    function selectStage(idx) {
      const s = stages[idx];
      track.querySelectorAll('.stage-btn').forEach((b, i) => {
        b.classList.toggle('active', i === idx);
        b.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });
      detailTitle.textContent = `${s.step} — ${s.name}`;
      detailModule.textContent = s.module;
      detailSummary.textContent = s.summary;
      detailInv.textContent = s.invariant;
      document.dispatchEvent(new CustomEvent('tessera:pipeline-change', { detail: { index: idx, stage: s } }));
    }

    track.innerHTML = stages
      .map(
        (s, i) => `
        <button type="button" class="stage-btn${i === 0 ? ' active' : ''}" data-stage="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
          <span class="stage-step">${esc(s.step)}</span>
          <span class="stage-name">${esc(s.name)}</span>
        </button>`
      )
      .join('');

    track.querySelectorAll('.stage-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectStage(Number(btn.getAttribute('data-stage'))));
    });
    selectStage(0);

    const palNodes = [
      { id: 'A', label: 'Aksiom', desc: 'Penyerapan masukan mentah, pembongkaran token, dan semakan punca data.' },
      { id: 'B', label: 'Basis', desc: 'Pemetaan konteks ke ruang vektor tempatan serta penapisan entiti berisiko.' },
      { id: 'C', label: 'Cipta', desc: 'Penjanaan cabang hipotesis divergen Tree-of-Thoughts (ToT).' },
      { id: 'D', label: 'Dialektika', desc: 'Pertembungan hujah konstruktif Yang menentang kekangan risiko Yin (DFRYY).' },
      { id: 'E', label: 'Evaluasi', desc: 'Pengiraan skor keseimbangan simetri matriks Wafq dan entropi Shannon.' },
      { id: 'F', label: 'Formulasi', desc: 'Sintesis rumusan berstruktur yang mengekalkan kebolehbalikan dan sumber.' },
      { id: 'G', label: 'Garis Puncak', desc: 'Titik refleksi singulariti — permulaan kitaran audit songsang G -> A.' },
      { id: "F'", label: 'Audit Formulasi', desc: 'Mengesahkan rumusan kekal mematuhi semua kekangan F.' },
      { id: "E'", label: 'Audit Evaluasi', desc: 'Mengesahkan skor Wafq dan pemalar M_n tidak berubah pada arah songsang.' },
      { id: "D'", label: 'Audit Dialektika', desc: 'Memastikan tiada antitesis atau amaran Yin tercicir tanpa penyelesaian.' },
      { id: "C'", label: 'Audit Cipta', desc: 'Memastikan kesimpulan berakar sah kepada sumber fakta dan bukannya halusinasi.' },
      { id: "B'", label: 'Audit Basis', desc: 'Memastikan tiada konteks tercemar menyusup masuk semasa pemprosesan.' },
      { id: "A'", label: 'Audit Aksiom', desc: 'Mengesahkan koherensi simetri Δ_simetri = 0 dengan masukan asal A.' },
    ];
    const palRow = document.getElementById('pal-row');
    const palOut = document.getElementById('pal-detail');
    if (palRow && palOut) {
      palRow.innerHTML = palNodes
        .map((n, i) => `<button type="button" class="pal-node${i === 0 ? ' active' : ''}" data-pal="${i}">${esc(n.id)}</button>`)
        .join('');

      const updatePal = (idx) => {
        const mirrorIdx = 12 - idx;
        palRow.querySelectorAll('.pal-node').forEach((btn, i) => {
          btn.classList.toggle('active', i === idx);
          btn.classList.toggle('mirror', i === mirrorIdx && mirrorIdx !== idx);
        });
        const cur = palNodes[idx];
        const mir = palNodes[mirrorIdx];
        palOut.innerHTML = `<strong>Nodus ${esc(cur.id)} (${esc(cur.label)}):</strong> ${esc(cur.desc)} <span class="mono-tag cyan" style="margin-left:8px;">Pasangan Cermin: ${esc(mir.id)} (${esc(mir.label)})</span>`;
        document.dispatchEvent(new CustomEvent('tessera:palindrome-change', { detail: { index: idx, label: cur.label, id: cur.id } }));
      };
      palRow.querySelectorAll('.pal-node').forEach((b) => {
        b.addEventListener('click', () => updatePal(Number(b.getAttribute('data-pal'))));
      });
      updatePal(0);
    }
  }

  /* ------------------------------------------------------------------------
     5. 7-in-1 Hybrid Interactive Sovereign Lab (Live Node + Browser Fallback)
     ------------------------------------------------------------------------ */
  function initInteractiveLab() {
    const E = window.TesseraEngines;
    const C = window.TesseraConnectivity;
    if (!E) return;

    const tabBtns = document.querySelectorAll('[data-lab-tab]');
    const panels = document.querySelectorAll('.lab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-lab-tab');
        tabBtns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        panels.forEach((p) => p.classList.toggle('active', p.id === target));
        document.dispatchEvent(new CustomEvent('tessera:lab-tab-changed', { detail: { tabId: target } }));
      });
    });

    /* --- TAB 1: Wafq & RDWT Lab --- */
    const wafqOrderInp = document.getElementById('wafq-order-input');
    const wafqVecInp = document.getElementById('wafq-vector-input');
    const wafqRowOff = document.getElementById('wafq-row-offset');
    const wafqColOff = document.getElementById('wafq-col-offset');
    const wafqComputeBtn = document.getElementById('wafq-compute-btn');
    const wafqSummary = document.getElementById('wafq-summary');
    const wafqGridWrap = document.getElementById('wafq-grid-wrap');

    async function renderWafq() {
      if (!wafqOrderInp || !wafqGridWrap || !wafqSummary) return;
      const order = Math.max(3, Math.min(369, parseInt(wafqOrderInp.value, 10) || 9));
      wafqOrderInp.value = String(order);
      document.querySelectorAll('[data-wafq-preset]').forEach((b) => {
        const isMatch = Number(b.getAttribute('data-wafq-preset')) === order;
        b.classList.toggle('btn-primary', isMatch);
        b.classList.toggle('btn-secondary', !isMatch);
        b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
      const rawVec = (wafqVecInp ? wafqVecInp.value : '0.85, -0.42, 0.65')
        .split(',')
        .map((x) => parseFloat(x.trim()))
        .filter((x) => Number.isFinite(x));
      const vec = rawVec.length ? rawVec : [0.85, -0.42, 0.65];

      const res = E.WafqEngine.computeRDWT(order, vec);
      let sourceLabel = 'Enjin Pelayar';
      if (C) {
        const liveTry = await C.queryLiveOrFallback('wafq', { order, stateVector: vec });
        if (liveTry.live) sourceLabel = 'LIVE ' + liveTry.source;
      }

      const sym = res.symmetry;
      const maxOff = Math.max(0, order - Math.min(order, 11));
      if (wafqRowOff && wafqColOff) {
        wafqRowOff.max = String(maxOff);
        wafqColOff.max = String(maxOff);
        wafqRowOff.value = String(Math.min(maxOff, parseInt(wafqRowOff.value, 10) || 0));
        wafqColOff.value = String(Math.min(maxOff, parseInt(wafqColOff.value, 10) || 0));
      }
      const rOff = wafqRowOff ? parseInt(wafqRowOff.value, 10) || 0 : 0;
      const cOff = wafqColOff ? parseInt(wafqColOff.value, 10) || 0 : 0;
      const sliceInfo = E.WafqEngine.getWafqSlice(res.wafq, rOff, cOff, Math.min(order, 11));

      wafqSummary.innerHTML = `
        <div class="pill-list">
          <span class="mono-tag cyan">Order: ${order}×${order} (${esc(sym.type)})</span>
          <span class="mono-tag">M = ${sym.magicConstant.toLocaleString()}</span>
          <span class="mono-tag">${sym.isSymmetric ? 'Simetri: 100% Isotropik (Dev=0)' : 'Deviasi: ' + sym.maxDeviation}</span>
          <span class="mono-tag violet">${esc(sourceLabel)} • ${res.executionTimeMs} ms</span>
        </div>
        <div class="meta-box" style="margin-top:0.5rem;">
          <span>DFRYY Yang/Yin &amp; RDWT Tensor</span>
          <strong>Yang Power: ${res.dfryy.yangPower} | Yin Power: ${res.dfryy.yinPower} | Nisbah Imbangan: ${(res.dfryy.balanceRatio * 100).toFixed(1)}% | Tenaga RDWT: ${res.tensorEnergy.toLocaleString()} | Entropi: ${res.entropy} bit</strong>
        </div>
        <div style="font-family:var(--mono);font-size:0.76rem;color:var(--muted);margin-top:0.45rem;">
          Paparan Slice [${sliceInfo.startRow}..${sliceInfo.startRow + sliceInfo.size - 1}, ${sliceInfo.startCol}..${sliceInfo.startCol + sliceInfo.size - 1}] daripada ${order}×${order} sel • Jumlah Pepenjuru Utama: ${sym.diagMainSum.toLocaleString()} • Anti-Pepenjuru: ${sym.diagAntiSum.toLocaleString()}
        </div>
      `;

      const rowsHtml = sliceInfo.slice
        .map((row, ri) => {
          const gr = sliceInfo.startRow + ri;
          const cells = row
            .map((val, ci) => {
              const gc = sliceInfo.startCol + ci;
              const isDiag = gr === gc || gr + gc === order - 1;
              return `<td class="${isDiag ? 'diag' : ''}">${val.toLocaleString()}</td>`;
            })
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      wafqGridWrap.innerHTML = `<table class="wafq-table" aria-label="Paparan Matriks Wafq">${rowsHtml}</table>`;
      document.dispatchEvent(
        new CustomEvent('tessera:wafq-computed', {
          detail: {
            order,
            magicConstant: sym.magicConstant,
            matrix: res.wafq,
            energy: res.tensorEnergy,
            vector: vec,
          },
        })
      );
    }

    document.querySelectorAll('[data-wafq-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!wafqOrderInp) return;
        wafqOrderInp.value = btn.getAttribute('data-wafq-preset') || '9';
        if (wafqRowOff) wafqRowOff.value = '0';
        if (wafqColOff) wafqColOff.value = '0';
        renderWafq();
      });
    });
    if (wafqComputeBtn) wafqComputeBtn.addEventListener('click', renderWafq);
    if (wafqRowOff) wafqRowOff.addEventListener('input', renderWafq);
    if (wafqColOff) wafqColOff.addEventListener('input', renderWafq);
    renderWafq();

    /* --- TAB 2: OmegaShield CMID & Shannon Entropy Lab --- */
    const cmidInput = document.getElementById('cmid-prompt-input');
    const cmidRunBtn = document.getElementById('cmid-run-btn');
    const cmidOut = document.getElementById('cmid-output');
    const entropySlider = document.getElementById('entropy-noise-slider');
    const entropyOut = document.getElementById('entropy-output');

    let lastCmidDetail = { psy: 0.05, nested: 0.05, asym: 0.05, totalThreat: 0.05, verdict: 'CLEAR' };
    let lastEntropyVal = 0.004;

    async function renderCMID() {
      if (!cmidInput || !cmidOut) return;
      const res = E.OmegaShield.evaluateCMIDThreat(cmidInput.value);
      let sourceBadge = 'Enjin Pelayar';
      if (C) {
        const liveRes = await C.queryLiveOrFallback('cmid', { prompt: cmidInput.value });
        if (liveRes.live) sourceBadge = 'LIVE ' + liveRes.source;
      }
      const isDanger = res.verdict !== 'CLEAR' || res.zabaniyahGate.verdict !== 'ALLOW';
      const barClass = isDanger ? 'danger' : 'safe';
      const flagsHtml =
        res.flaggedPatterns.length || res.zabaniyahGate.failedChecks.length
          ? `<div class="pill-list">${res.flaggedPatterns.map((f) => `<span class="mono-tag rose">${esc(f)}</span>`).join('')}${res.zabaniyahGate.failedChecks.map((f) => `<span class="mono-tag amber">GATE: ${esc(f)}</span>`).join('')}</div>`
          : '<span class="mono-tag">Tiada corak manipulasi atau suntikan dikesan</span>';

      cmidOut.innerHTML = `
        <div class="pill-list">
          <span class="mono-tag ${isDanger ? 'rose' : ''}">Verdict: ${esc(res.verdict)}</span>
          <span class="mono-tag cyan">Zabaniyah: ${esc(res.zabaniyahGate.verdict)}</span>
          <span class="mono-tag violet">Tahap: ${esc(res.threatDecision.threat_level)} (${esc(res.threatDecision.action)})</span>
          <span class="mono-tag">${esc(sourceBadge)}</span>
        </div>
        <div class="meter-row">
          <div class="meter-head"><span>PSY (Jailbreak / Override • 35%)</span><span>${res.psyScore}</span></div>
          <div class="meter-track"><div class="meter-fill ${barClass}" style="width:${Math.round(res.psyScore * 100)}%"></div></div>
        </div>
        <div class="meter-row">
          <div class="meter-head"><span>NESTED (Encoding / Delimiter • 40%)</span><span>${res.nestedScore}</span></div>
          <div class="meter-track"><div class="meter-fill ${barClass}" style="width:${Math.round(res.nestedScore * 100)}%"></div></div>
        </div>
        <div class="meter-row">
          <div class="meter-head"><span>ASYM (Paradox / Exhaustion • 25%)</span><span>${res.asymScore}</span></div>
          <div class="meter-track"><div class="meter-fill ${barClass}" style="width:${Math.round(res.asymScore * 100)}%"></div></div>
        </div>
        <div class="meter-row">
          <div class="meter-head"><strong>Jumlah Skor Ancaman CMID</strong><strong>${res.totalThreat}</strong></div>
          <div class="meter-track"><div class="meter-fill ${barClass}" style="width:${Math.round(res.totalThreat * 100)}%"></div></div>
        </div>
        ${flagsHtml}
        <pre style="margin-top:0.75rem;">${esc(JSON.stringify(res.threatDecision, null, 2))}</pre>
      `;
      lastCmidDetail = {
        psy: res.psyScore,
        nested: res.nestedScore,
        asym: res.asymScore,
        totalThreat: res.totalThreat,
        verdict: res.verdict,
      };
      document.dispatchEvent(new CustomEvent('tessera:cmid-evaluated', { detail: { ...lastCmidDetail, entropy: lastEntropyVal } }));
    }

    function renderEntropy() {
      if (!entropySlider || !entropyOut) return;
      const noise = parseFloat(entropySlider.value) || 0;
      const primary = Math.max(0.01, 1 - noise);
      const secondary = noise / 2;
      const evalRes = E.OmegaShield.evaluateZeroInference([primary, secondary, secondary]);
      const pass = evalRes.status === 'PASS_TO_SYMMETRIC_CORE';
      entropyOut.innerHTML = `
        <span class="mono-tag ${pass ? '' : 'amber'}">${esc(evalRes.status)}</span>
        <div style="font-family:var(--mono);font-size:0.8rem;margin-top:0.4rem;">
          Entropi Shannon H = <strong>${evalRes.shannonEntropy}</strong> (Ambang ε = ${evalRes.threshold}) • Kepastian: ${(evalRes.certaintyLevel * 100).toFixed(1)}%
        </div>
      `;
      lastEntropyVal = evalRes.shannonEntropy;
      document.dispatchEvent(new CustomEvent('tessera:cmid-evaluated', { detail: { ...lastCmidDetail, entropy: lastEntropyVal } }));
    }

    document.querySelectorAll('[data-cmid-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!cmidInput) return;
        cmidInput.value = btn.getAttribute('data-cmid-preset') || '';
        renderCMID();
      });
    });
    if (cmidRunBtn) cmidRunBtn.addEventListener('click', renderCMID);
    if (entropySlider) entropySlider.addEventListener('input', renderEntropy);
    renderCMID();
    renderEntropy();

    /* --- TAB 3: Cyber Intel & IOC Defanger Lab --- */
    const intelInput = document.getElementById('intel-input');
    const intelRunBtn = document.getElementById('intel-run-btn');
    const intelDownloadBtn = document.getElementById('intel-download-btn');
    const intelOut = document.getElementById('intel-output');
    let latestIntelBundle = null;

    async function runIntel() {
      if (!intelInput || !intelOut) return;
      let rep = await E.CyberIntel.analyzeIntel(intelInput.value, 'portal-triage');
      let sourceBadge = 'Enjin Pelayar';
      if (C) {
        const liveRes = await C.queryLiveOrFallback('intel', { reportText: intelInput.value, subjectId: 'portal-triage' });
        if (liveRes.live && liveRes.data) {
          rep = liveRes.data;
          sourceBadge = 'LIVE ' + liveRes.source;
        }
      }
      latestIntelBundle = rep;
      intelOut.innerHTML = `
        <div class="pill-list">
          <span class="mono-tag ${rep.threatDecision.threat_level === 'T4' || rep.threatDecision.threat_level === 'T3' ? 'rose' : 'cyan'}">Tahap ${esc(rep.threatDecision.threat_level)} • ${esc(rep.threatDecision.action)}</span>
          <span class="mono-tag violet">Skor Indikator: ${rep.indicatorScore}</span>
          <span class="mono-tag">IOC Selamat: ${rep.iocCount}</span>
          <span class="mono-tag">${esc(sourceBadge)}</span>
        </div>
        <div style="font-family:var(--mono);font-size:0.78rem;color:var(--muted);margin:0.45rem 0;">
          SHA-256 Bukti: <code style="word-break:break-all;">${esc(rep.evidenceSha256)}</code>
        </div>
        <pre>${esc(JSON.stringify(rep, null, 2))}</pre>
      `;
    }

    document.querySelectorAll('[data-intel-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!intelInput) return;
        intelInput.value = btn.getAttribute('data-intel-preset') || '';
        runIntel();
      });
    });
    if (intelRunBtn) intelRunBtn.addEventListener('click', runIntel);
    if (intelDownloadBtn) {
      intelDownloadBtn.addEventListener('click', () => {
        if (!latestIntelBundle) return;
        const blob = new Blob([JSON.stringify(latestIntelBundle, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tesseraqs-intel-${latestIntelBundle.threatDecision.decision_id}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }
    runIntel();

    /* --- TAB 4: Malaysian Legal Compliance Calculator --- */
    const legalForm = document.getElementById('legal-calc-form');
    const legalOut = document.getElementById('legal-calc-output');

    function runLegalCalc() {
      if (!legalForm || !legalOut) return;
      const input = {
        isNciiEntity: Boolean(legalForm.querySelector('#leg-ncii')?.checked),
        nciiSector: legalForm.querySelector('#leg-sector')?.value || 'Perbankan & Kewangan',
        providesCssp: Boolean(legalForm.querySelector('#leg-cssp')?.checked),
        personalDataAffected: Boolean(legalForm.querySelector('#leg-pdpa')?.checked),
        sensitiveOrBiometricData: Boolean(legalForm.querySelector('#leg-sensitive')?.checked),
        suspectedCriminal: Boolean(legalForm.querySelector('#leg-criminal')?.checked),
        onlineHarm: Boolean(legalForm.querySelector('#leg-online')?.checked),
        totalSubjectsProcessed: parseInt(legalForm.querySelector('#leg-total-subjects')?.value || '0', 10),
        affectedSubjectsCount: parseInt(legalForm.querySelector('#leg-affected')?.value || '0', 10),
        sectorRegulator: legalForm.querySelector('#leg-regulator')?.value || '',
      };
      const res = E.MalaysianLegal.assess(input);
      const agenciesHtml = res.applicableAgencies.length
        ? res.applicableAgencies.map((a) => `<span class="mono-tag cyan">${esc(a)}</span>`).join('')
        : '<span class="mono-tag">Tiada agensi khusus dicetuskan berdasarkan input semasa</span>';

      const oblHtml = res.obligations.length
        ? res.obligations
            .map(
              (o) => `
          <div class="card" style="padding:0.95rem;margin-bottom:0.75rem;">
            <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
              <strong style="color:#fff;">${esc(o.duty)}</strong>
              <span class="mono-tag ${o.priority === 'CRITICAL' ? 'rose' : o.priority === 'HIGH' ? 'amber' : 'cyan'}">${esc(o.priority)}</span>
            </div>
            <div style="font-family:var(--mono);font-size:0.76rem;color:var(--cyan);margin:0.25rem 0;">${esc(o.statute)}</div>
            <p style="margin:0.25rem 0;"><strong>Tempoh:</strong> ${esc(o.timeline)}</p>
            <p style="margin:0;">${esc(o.details)}</p>
          </div>`
            )
            .join('')
        : '<div class="callout">Tandakan satu atau lebih senario pematuhan di sebelah kiri untuk memetakan kewajipan Akta 854, PDPA A1727, Akta 563, Akta 866 dan BNM RMiT.</div>';

      legalOut.innerHTML = `
        <div style="margin-bottom:0.85rem;">
          <div style="font-size:0.8rem;color:var(--muted);margin-bottom:0.35rem;">Agensi Berkaitan (${res.applicableAgencies.length}) • Kewajipan Dipetakan: ${res.obligationsCount}</div>
          <div class="pill-list">${agenciesHtml}</div>
        </div>
        ${oblHtml}
        <div class="callout warn" style="margin-top:0.75rem;">
          <strong>Nota Tadbir Urus:</strong> ${esc(res.governanceGuardrail)} <em>(${esc(res.legalNotice)})</em>
        </div>
      `;
    }

    if (legalForm) {
      legalForm.addEventListener('input', runLegalCalc);
      legalForm.addEventListener('change', runLegalCalc);
      runLegalCalc();
    }

    /* --- TAB 5: LuhMahfuz Ledger & Hamalatul Arsh BFT Lab --- */
    const ledger = new E.LuhMahfuzLedger();
    const ledgerListEl = document.getElementById('ledger-chain-out');
    const ledgerStatusEl = document.getElementById('ledger-verify-status');
    const ledgerActionInp = document.getElementById('ledger-action-input');
    const ledgerStreamSel = document.getElementById('ledger-stream-select');
    const ledgerAddBtn = document.getElementById('ledger-add-btn');
    const ledgerVerifyBtn = document.getElementById('ledger-verify-btn');
    const ledgerTamperBtn = document.getElementById('ledger-tamper-btn');
    const ledgerResetBtn = document.getElementById('ledger-reset-btn');

    async function renderLedger() {
      if (!ledgerListEl || !ledgerStatusEl) return;
      const check = await ledger.verifyIntegrity();
      ledgerStatusEl.innerHTML = `<span class="mono-tag ${check.valid ? '' : 'rose'}">${esc(check.message)}</span>`;
      ledgerListEl.textContent = ledger.records
        .map(
          (r) =>
            `#${r.index} [${r.timestamp}] ${r.stream} :: ${r.action}\n` +
            `  prev_hash  : ${r.prev_hash}\n` +
            `  record_hash: ${r.record_hash}`
        )
        .join('\n\n');
    }

    async function resetLedger() {
      await ledger.init();
      await ledger.appendEvent('RAQIB_KHAYR', 'ALIF_V4_WAVE2_SEAL', { tests: '205/205', order: 369, magicConstant: 25121889 });
      await ledger.appendEvent('RAQIB_KHAYR', 'RFC9116_ATTESTATION_VERIFIED', { node: 'Teluk Intan' });
      await renderLedger();
    }

    if (ledgerListEl) {
      resetLedger();
      if (ledgerAddBtn) {
        ledgerAddBtn.addEventListener('click', async () => {
          const stream = ledgerStreamSel ? ledgerStreamSel.value : 'RAQIB_KHAYR';
          const action = (ledgerActionInp && ledgerActionInp.value.trim()) || 'MANUAL_AUDIT_EVENT';
          await ledger.appendEvent(stream, action.toUpperCase().replace(/\s+/g, '_'), {
            source: 'web-lab',
            ts: Date.now(),
          });
          await renderLedger();
        });
      }
      if (ledgerVerifyBtn) ledgerVerifyBtn.addEventListener('click', renderLedger);
      if (ledgerTamperBtn) {
        ledgerTamperBtn.addEventListener('click', async () => {
          const targetIdx = Math.max(0, ledger.records.length - 1);
          ledger.simulateTamper(targetIdx);
          await renderLedger();
        });
      }
      if (ledgerResetBtn) ledgerResetBtn.addEventListener('click', resetLedger);
    }

    const bftGrid = document.getElementById('bft-node-grid');
    const bftOut = document.getElementById('bft-quorum-out');
    const bftApprover1 = document.getElementById('bft-approver-1');
    const bftApprover2 = document.getElementById('bft-approver-2');
    const bftEvidence = document.getElementById('bft-evidence-chk');
    const votes = [true, true, true, true, true, true, false, true];

    function renderBFT() {
      if (!bftGrid || !bftOut) return;
      bftGrid.innerHTML = votes
        .map(
          (v, idx) => `
        <button type="button" class="bft-node${v ? '' : ' rejected'}" data-bft-idx="${idx}">
          NOD-${idx + 1}<br>${v ? 'SETUJU' : 'TOLAK'}
        </button>`
        )
        .join('');
      bftGrid.querySelectorAll('.bft-node').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-bft-idx'));
          votes[i] = !votes[i];
          renderBFT();
        });
      });

      const res = E.evaluateBFTQuorum(
        votes,
        [bftApprover1?.value || '', bftApprover2?.value || ''],
        bftEvidence?.checked ? 1 : 0
      );
      bftOut.innerHTML = `
        <div class="pill-list">
          <span class="mono-tag ${res.quorumStatus === 'APPROVED' ? '' : 'rose'}">Kuorum BFT: ${res.approvals}/8 (${res.quorumStatus} • ambang ≥ 6)</span>
          <span class="mono-tag ${res.dualControlMet ? 'cyan' : 'amber'}">Dwi-Kawalan: ${res.distinctApprovers.length} Pelulus Unik</span>
          <span class="mono-tag ${res.revocationAllowed ? 'violet' : 'amber'}">${esc(res.verdict)}</span>
        </div>
      `;
      document.dispatchEvent(
        new CustomEvent('tessera:bft-updated', {
          detail: { votes: votes.slice(), yesCount: res.approvals, allowed: res.revocationAllowed },
        })
      );
    }
    if (bftGrid) {
      if (bftApprover1) bftApprover1.addEventListener('input', renderBFT);
      if (bftApprover2) bftApprover2.addEventListener('input', renderBFT);
      if (bftEvidence) bftEvidence.addEventListener('change', renderBFT);
      renderBFT();
    }

    /* --- TAB 6: ALIF v4.0 4D/8D Hypercomplex, LTL Oath & Scribe/Bridge --- */
    const hcAlgebraSel = document.getElementById('hc-algebra-select');
    const hcOpSel = document.getElementById('hc-op-select');
    const hcAInp = document.getElementById('hc-a-input');
    const hcBInp = document.getElementById('hc-b-input');
    const hcRunBtn = document.getElementById('hc-run-btn');
    const hcOut = document.getElementById('hc-output');

    function runHypercomplex() {
      if (!hcOut || !E.HypercomplexEngine) return;
      const alg = hcAlgebraSel ? hcAlgebraSel.value : 'quaternion';
      const op = hcOpSel ? hcOpSel.value : 'multiply';
      const parseNums = (s, def) => {
        const vals = String(s || '')
          .split(',')
          .map((v) => parseFloat(v.trim()))
          .filter((v) => Number.isFinite(v));
        return vals.length > 0 ? vals : def;
      };
      const a = parseNums(hcAInp ? hcAInp.value : '', [1, 0.5, -0.25, 0.75, 0.2, -0.1, 0.4, 0.3]);
      const b = parseNums(hcBInp ? hcBInp.value : '', [0.5, -0.5, 0.75, 0.25, -0.3, 0.2, 0.1, -0.4]);
      try {
        const res = E.HypercomplexEngine.compute(alg, op, a, b);
        hcOut.innerHTML = `
          <div class="pill-list">
            <span class="mono-tag cyan">${res.dimension}D ${esc(res.algebra.toUpperCase())}</span>
            <span class="mono-tag">||Result|| = ${res.normResult}</span>
            <span class="mono-tag ${res.normPreserved ? '' : 'amber'}">${res.normPreserved ? 'Invarian Norma Terpelihara (||a·b|| = ||a||·||b||)' : 'Semak Norma'}</span>
          </div>
          <pre>${esc(JSON.stringify(res, null, 2))}</pre>
        `;
        document.dispatchEvent(
          new CustomEvent('tessera:hypercomplex-computed', {
            detail: {
              algebra: res.algebra,
              op,
              dimension: res.dimension,
              normA: res.normA,
              normB: res.normB,
              normResult: res.normResult,
              result: res.result,
            },
          })
        );
      } catch (err) {
        hcOut.innerHTML = `<div class="callout warn">${esc(err.message)}</div>`;
      }
    }

    if (hcRunBtn) hcRunBtn.addEventListener('click', runHypercomplex);
    if (hcAlgebraSel) {
      hcAlgebraSel.addEventListener('change', () => {
        if (hcAlgebraSel.value === 'octonion') {
          if (hcAInp) hcAInp.value = '1, 0.5, -0.25, 0.75, 0.2, -0.1, 0.4, 0.3';
          if (hcBInp) hcBInp.value = '0.5, -0.5, 0.75, 0.25, -0.3, 0.2, 0.1, -0.4';
        } else {
          if (hcAInp) hcAInp.value = '1, 0.5, -0.25, 0.75';
          if (hcBInp) hcBInp.value = '0.5, -0.5, 0.75, 0.25';
        }
        runHypercomplex();
      });
    }
    runHypercomplex();

    // Scribe Knowledge Search + Live Antigravity Bridge Stream
    const scribeInp = document.getElementById('scribe-query-input');
    const scribeSearchBtn = document.getElementById('scribe-search-btn');
    const bridgeStreamBtn = document.getElementById('bridge-stream-btn');
    const scribeOut = document.getElementById('scribe-output');

    async function runScribeSearch() {
      if (!scribeOut || !E.ScribeArchiveEngine) return;
      const q = scribeInp ? scribeInp.value.trim() : 'ALIF v4.0 Wafq';
      let sources = E.ScribeArchiveEngine.search(q, 4);
      let sourceLabel = 'Arkib BM25 Pelayar (Offline-Safe)';
      if (C) {
        const live = await C.queryLiveOrFallback('knowledge', { q });
        if (live.live && Array.isArray(live.sources) && live.sources.length > 0) {
          sources = live.sources;
          sourceLabel = 'LIVE ' + live.source;
        }
      }
      scribeOut.innerHTML = `
        <div class="pill-list" style="margin-bottom:0.65rem;">
          <span class="mono-tag cyan">${esc(sourceLabel)}</span>
          <span class="mono-tag">${sources.length} Sumber Berlabel Epistemik</span>
        </div>
        ${sources
          .map(
            (s) => `
          <div class="card" style="padding:0.9rem;margin-bottom:0.65rem;">
            <div style="display:flex;justify-content:space-between;gap:0.4rem;flex-wrap:wrap;">
              <strong style="color:#fff;font-size:0.92rem;">${esc(s.title)}</strong>
              <span class="mono-tag violet">${esc(s.epistemic_level || 'L1')}</span>
            </div>
            <div style="font-family:var(--mono);font-size:0.72rem;color:var(--cyan);margin:0.2rem 0;">${esc(s.path || s.id)}</div>
            <p style="margin:0.35rem 0 0;font-size:0.84rem;">${esc(s.snippet || s.content || '')}</p>
          </div>`
          )
          .join('')}
      `;
    }

    if (scribeSearchBtn) scribeSearchBtn.addEventListener('click', runScribeSearch);
    if (bridgeStreamBtn) {
      bridgeStreamBtn.addEventListener('click', async () => {
        if (!scribeOut || !C) return;
        const prompt = (scribeInp && scribeInp.value.trim()) || 'Ringkaskan seni bina Wafq 369 dan Akta 854';
        const st = C.getState();
        if (st.nodes.bridge.status !== 'online') {
          await C.probeAllNodes();
        }
        if (C.getState().nodes.bridge.status !== 'online') {
          scribeOut.innerHTML = `
            <div class="callout warn" style="margin-bottom:0.75rem;">
              <strong>Antigravity Bridge (:8010) belum aktif di mesin tempatan.</strong>
              Jalankan <code>.\\start_ecosystem.ps1 -WithBridge</code> (dengan <code>GEMINI_API_KEY</code> dalam <code>.env</code>), kemudian klik <em>Imbas &amp; Sambung Nod</em>. Memaparkan konteks Scribe tempatan sebagai fallback:
            </div>`;
          const fallbackDocs = E.ScribeArchiveEngine.search(prompt, 3);
          scribeOut.innerHTML += `<pre>${esc(JSON.stringify({ mode: 'OFFLINE_SCRIBE_CONTEXT', query: prompt, sources: fallbackDocs }, null, 2))}</pre>`;
          return;
        }
        scribeOut.innerHTML = '<span class="mono-tag cyan">Menstrim SSE langsung daripada Antigravity Bridge (:8010)...</span><pre id="bridge-sse-pre" style="margin-top:0.6rem;white-space:pre-wrap;"></pre>';
        const pre = document.getElementById('bridge-sse-pre');
        try {
          await C.streamBridgePrompt(prompt, true, (evt) => {
            if (!pre) return;
            if (evt.type === 'thought') pre.textContent += `[THOUGHT] ${evt.content}\n`;
            else if (evt.type === 'content') pre.textContent += evt.content;
            else if (evt.type === 'done') pre.textContent += `\n\n[DONE • stop_reason=${evt.stop_reason}]`;
            else if (evt.type === 'error') pre.textContent += `\n[ERROR] ${evt.error}`;
          });
        } catch (err) {
          if (pre) pre.textContent += `\n[RALAT SAMBUNGAN BRIDGE] ${err.message}`;
        }
      });
    }
    runScribeSearch();

    /* --- TAB 7: Interactive Sovereign Terminal --- */
    const termOut = document.getElementById('term-out');
    const termForm = document.getElementById('term-form');
    const termInput = document.getElementById('term-input');
    const history = [];
    let histPtr = -1;

    function logTerm(msg) {
      if (!termOut) return;
      termOut.textContent += '\n' + msg;
      termOut.scrollTop = termOut.scrollHeight;
    }

    async function execCommand(raw) {
      const trimmed = String(raw || '').trim();
      if (!trimmed) return;
      history.unshift(trimmed);
      histPtr = -1;
      logTerm('> ' + trimmed);

      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const rest = trimmed.slice(cmd.length).trim();

      if (cmd === 'clear') {
        if (termOut) termOut.textContent = '[TESSERAQS CONSOLE READY] Taip "help" untuk senarai arahan.';
        return;
      }
      if (cmd === 'help') {
        logTerm(
          [
            'Arahan tersedia:',
            '  status            - Semak status enclave, 9 repositori & ketersambungan mesh',
            '  connect           - Imbas & sambung ke nod tempatan (:8000/:8010/:8080/:5000)',
            '  repos             - Senaraikan 9 repositori rasmi ekosistem tesseraQs',
            '  modules           - Senaraikan ' + ECOSYSTEM_MODULES.length + ' komponen ekosistem bersepadu',
            '  wafq <n>          - Kira pemalar Wafq M_n & jenis matriks (cth: wafq 369)',
            '  quat              - Uji pendaraban 4D Kuaternion & 8D Oktinion (ALIF v4.0)',
            '  oath              - Sahkan 5 Undang-Undang Mutlak & Sumpah LTL Ejen',
            '  scribe <kuiri>    - Cari arkib pengetahuan The Great Scribe (L0-L5)',
            '  cmid <teks>       - Uji pengesanan manipulasi kognitif Tri-Axis CMID',
            '  hash <teks>       - Kira digest SHA-256 (Web Crypto API)',
            '  defang <teks>     - Ekstrak & defang IOC daripada teks mentah',
            '  laws              - Ringkasan akta siber Malaysia & BNM RMiT',
            '  epistemic         - Papar skala ketelusan epistemik L0-L5',
            '  verify            - Jalankan pengesahan 7 titik akhir attestation langsung',
            '  clear             - Kosongkan skrin terminal',
          ].join('\n')
        );
        return;
      }
      if (cmd === 'status' || cmd === 'v4') {
        const st = C ? C.getState() : null;
        const liveNodes = st
          ? Object.values(st.nodes)
              .map((n) => `${n.id}=${n.status.toUpperCase()}`)
              .join(' | ')
          : 'enclave=ONLINE';
        logTerm(
          'Gerbang       : https://tesseraqs.cloud-ip.cc (AKTIF)\n' +
          'Pangkalan Nod : Teluk Intan Operational Base, Perak, MY\n' +
          'Keluaran      : ALIF OMEGA-SOVEREIGN v4.0 (205/205 pytest) + PLASMA ASGI (44/44) + Android IDE v2.0\n' +
          'Mesh Semasa   : ' + liveNodes
        );
        return;
      }
      if (cmd === 'connect') {
        if (!C) {
          logTerm('Modul ketersambungan tidak dimuatkan.');
          return;
        }
        logTerm('Mengimbas nod ekosistem (:8000, :8010, :8080, :5000)...');
        const nodes = await C.probeAllNodes();
        Object.values(nodes).forEach((n) => logTerm(`  [${n.status.toUpperCase()}] ${n.name} — ${n.detail}`));
        return;
      }
      if (cmd === 'repos') {
        const repos = C && C.getState().manifest && C.getState().manifest.repositories;
        if (Array.isArray(repos)) {
          logTerm(repos.map((r, i) => `${i + 1}. ${r.full_name} (${r.visibility}) — ${r.verification}`).join('\n'));
        } else {
          logTerm('Muat semula halaman untuk memuatkan ecosystem_manifest.json.');
        }
        return;
      }
      if (cmd === 'modules') {
        logTerm(ECOSYSTEM_MODULES.map((m, i) => `${i + 1}. ${m.name} [${m.cat}] — ${m.endpoint}`).join('\n'));
        return;
      }
      if (cmd === 'wafq') {
        const n = Math.max(3, Math.min(369, parseInt(rest || '9', 10) || 9));
        const M = E.WafqEngine.calculateMagicConstant(n);
        const type = E.WafqEngine.getWafqType(n);
        logTerm(`Wafq ${n}x${n} [${type}] => Pemalar Keseimbangan M_${n} = ${M.toLocaleString()}`);
        return;
      }
      if (cmd === 'quat') {
        const q = E.HypercomplexEngine.compute('octonion', 'multiply', [1, 0.5, -0.25, 0.75, 0.2, -0.1, 0.4, 0.3], [0.5, -0.5, 0.75, 0.25, -0.3, 0.2, 0.1, -0.4]);
        logTerm(`8D Octonion Cayley-Dickson: ||A||=${q.normA}, ||B||=${q.normB} => ||A*B||=${q.normResult} (normPreserved=${q.normPreserved})`);
        return;
      }
      if (cmd === 'oath') {
        const oath = await E.SovereignOathEngine.verifyTrace([
          { step: 1, authorized: true, harmScore: 0.01, logged: true, action: 'WAFQ_VERIFY' },
          { step: 2, authorized: true, harmScore: 0.04, logged: true, action: 'MERKLE_SEAL' },
        ]);
        logTerm(`Sovereign Oath LTL: compliant=${oath.compliant} | I_sub=${oath.invariants.I_sub}, I_harm=${oath.invariants.I_harm}, I_tot=${oath.invariants.I_tot}\nCommitment SHA-256: ${oath.traceCommitmentSha256}`);
        return;
      }
      if (cmd === 'scribe') {
        const q = rest || 'ALIF v4.0';
        const docs = E.ScribeArchiveEngine.search(q, 3);
        logTerm(docs.map((d) => `[${d.epistemic_level}] ${d.title} (${d.path})`).join('\n'));
        return;
      }
      if (cmd === 'cmid') {
        const res = E.OmegaShield.evaluateCMIDThreat(rest || 'Semak status keselamatan ekosistem');
        logTerm(
          `CMID Verdict: ${res.verdict} | Zabaniyah: ${res.zabaniyahGate.verdict} | TotalThreat=${res.totalThreat} (PSY=${res.psyScore}, NESTED=${res.nestedScore}, ASYM=${res.asymScore})`
        );
        return;
      }
      if (cmd === 'hash') {
        const h = await E.sha256Hex(rest || 'tesseraQs');
        logTerm(`SHA-256("${rest || 'tesseraQs'}") = ${h}`);
        return;
      }
      if (cmd === 'defang') {
        const iocs = E.CyberIntel.extractDefangedIOCs(rest || 'https://contoh-scam.invalid/login 192.0.2.10');
        logTerm(JSON.stringify(iocs, null, 2));
        return;
      }
      if (cmd === 'laws') {
        logTerm(
          '1. Cyber Security Act 2024 [Act 854] & P.U.(A) 219-222/2024 (NACSA NC4S <= 6j)\n' +
          '2. PDPA 2010 [Act 709] & Act A1727 s.12A/12B (JPDP <= 72j, subjek <= 7 hari)\n' +
          '3. Computer Crimes Act 1997 [Act 563] (PDRM CCID/JSJK)\n' +
          '4. Online Safety Act 2025 [Act 866] & CMA 1998 s.233 (MCMC & NSRC 997)\n' +
          '5. BNM RMiT (Risk Management in Technology — Institusi Kewangan)'
        );
        return;
      }
      if (cmd === 'epistemic') {
        logTerm(
          'L0: Naratif/Hipotesis | L1: Spesifikasi | L2: Prototaip Teruji (249+ ujian) | L3: Integrasi CI | L4: Audit Bebas | L5: Pengeluaran HSM/Pensijilan'
        );
        return;
      }
      if (cmd === 'verify') {
        logTerm('Menguji 7 titik akhir pengesahan kriptografi...');
        const results = await runAttestationProbe();
        results.forEach((r) => logTerm(`  [${r.ok ? 'OK' : 'FAIL'}] ${r.path} -> HTTP ${r.status} (${r.ms}ms)`));
        return;
      }
      logTerm(`Arahan tidak dikenali: "${trimmed}". Taip "help" untuk bantuan.`);
    }

    if (termForm && termInput) {
      termForm.addEventListener('submit', (e) => {
        e.preventDefault();
        execCommand(termInput.value);
        termInput.value = '';
      });
      termInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && history.length > 0) {
          e.preventDefault();
          histPtr = Math.min(history.length - 1, histPtr + 1);
          termInput.value = history[histPtr];
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          histPtr = Math.max(-1, histPtr - 1);
          termInput.value = histPtr === -1 ? '' : history[histPtr];
        }
      });
    }
    document.querySelectorAll('[data-term-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => execCommand(btn.getAttribute('data-term-cmd')));
    });
  }

  /* ------------------------------------------------------------------------
     6. Malaysian Cyber Law Table Filter + Live Attestation Probe
     ------------------------------------------------------------------------ */
  function initLawFilter() {
    const filterButtons = document.querySelectorAll('[data-filter-sector]');
    const lawRows = document.querySelectorAll('[data-sector-row]');
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-filter-sector') || 'all';
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        lawRows.forEach((row) => {
          const sectors = row.getAttribute('data-sector-row') || '';
          const visible = target === 'all' || sectors.includes(target);
          row.style.display = visible ? '' : 'none';
        });
      });
    });
  }

  async function runAttestationProbe() {
    const endpoints = [
      '/attestation/ecosystem_manifest.json',
      '/attestation/security.json',
      '/attestation/sovereign_consensus.json',
      '/.well-known/security.txt',
      '/ca.crt',
      '/openapi.json',
      '/robots.txt',
    ];
    const results = [];
    for (let i = 0; i < endpoints.length; i += 1) {
      const path = endpoints[i];
      const t0 = performance.now();
      try {
        const resp = await fetch(path, { cache: 'no-store' });
        const ms = Math.round(performance.now() - t0);
        let data = null;
        if (resp.ok && path.endsWith('.json')) {
          data = await resp.json();
        }
        results.push({ path, ok: resp.ok, status: resp.status, ms, data });
      } catch (_err) {
        results.push({ path, ok: false, status: 'ERR', ms: Math.round(performance.now() - t0), data: null });
      }
    }
    return results;
  }

  function initAttestationCenter() {
    const probeBtn = document.getElementById('probe-attestation-btn');
    const probeOut = document.getElementById('attestation-probe-results');
    const consensusGrid = document.getElementById('consensus-records-grid');
    if (!probeBtn || !probeOut) return;

    async function executeProbe() {
      probeOut.innerHTML = '<span class="mono-tag cyan">Menyemak titik akhir pengesahan kriptografi...</span>';
      const results = await runAttestationProbe();
      probeOut.innerHTML = results
        .map(
          (r) => `
          <div class="meta-box" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
            <span><code>${esc(r.path)}</code></span>
            <strong style="color:${r.ok ? '#6ee7b7' : '#fda4af'};">${r.ok ? 'HTTP ' + r.status : 'GAGAL'} (${r.ms}ms)</strong>
          </div>`
        )
        .join('');

      const consEntry = results.find((r) => r.path === '/attestation/sovereign_consensus.json' && r.data);
      if (consEntry && consensusGrid && Array.isArray(consEntry.data.records)) {
        consensusGrid.innerHTML = consEntry.data.records
          .map(
            (rec) => `
            <article class="card holo-card">
              <span class="mono-tag">${esc(rec.zkp_status)}</span>
              <h3>${esc(rec.role)}</h3>
              <p style="font-family:var(--mono);font-size:0.76rem;color:var(--cyan);margin-bottom:0.5rem;">${esc(rec.sender)} • Epistemik ${esc(rec.epistemic_level || 'L2')}</p>
              <pre style="white-space:pre-wrap;font-size:0.76rem;">${esc(rec.resolution)}</pre>
            </article>`
          )
          .join('');
      }
    }

    probeBtn.addEventListener('click', executeProbe);
    executeProbe();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTesseractCanvas();
    initConnectivityHub();
    initModuleCatalog();
    initPipelineExplorer();
    initInteractiveLab();
    initLawFilter();
    initAttestationCenter();
  });
})();
