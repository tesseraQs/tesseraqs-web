/* ==========================================================================
   tesseraQs Shared Site Shell (v5.0 Sovereign Hyper-Observatory)
   Navigation, Realms (aether/gold/omega), FX Mode, Language Toggle, Copy,
   Toasts, Scroll Progress, Sector Spy, Pointer Spotlight/Tilt, Safe Reveals,
   and Dynamic Command Palette (Ctrl+K / Cmd+K)
   ========================================================================== */
(function () {
  'use strict';

  const THEMES = ['aether', 'gold', 'omega'];
  const THEME_LABELS = {
    aether: 'PRISM',
    gold: 'SOLAR',
    omega: 'OMEGA',
  };
  const THEME_NAMES = {
    ms: {
      aether: 'Aether Prism',
      gold: 'Solar Wafq',
      omega: 'Crimson Omega',
    },
    en: {
      aether: 'Aether Prism',
      gold: 'Solar Wafq',
      omega: 'Crimson Omega',
    },
  };

  const LS_LANG = 'tesseraqs_lang';
  const LS_THEME = 'tesseraqs_theme';
  const LS_FX = 'tesseraqs_fx_mode';

  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const isCoarsePointer = () =>
    Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_err) {
      // ignore storage quota / privacy errors
    }
  }

  function getLang() {
    return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ms';
  }

  function getTheme() {
    const t = document.documentElement.getAttribute('data-theme');
    return THEMES.includes(t) ? t : 'aether';
  }

  function getFxMode() {
    return document.documentElement.getAttribute('data-fx') === 'lite' ? 'lite' : 'max';
  }

  function showToast(msg) {
    if (!document.body) return;
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function applyLanguage(lang) {
    const safeLang = lang === 'en' ? 'en' : 'ms';
    document.documentElement.setAttribute('lang', safeLang);
    safeStorageSet(LS_LANG, safeLang);

    document.querySelectorAll('[data-ms][data-en]').forEach((el) => {
      const text = el.getAttribute('data-' + safeLang);
      if (text !== null) el.textContent = text;
    });

    document.querySelectorAll('[data-placeholder-ms][data-placeholder-en]').forEach((el) => {
      const ph = el.getAttribute('data-placeholder-' + safeLang);
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.textContent = safeLang === 'ms' ? 'BM | EN' : 'EN | BM';
      langBtn.setAttribute('aria-pressed', safeLang === 'en' ? 'true' : 'false');
    }

    updateThemeButton(getTheme());
    updateFxButton(getFxMode());
  }

  function updateThemeButton(theme) {
    const btn = document.getElementById('theme-cycle-btn');
    if (!btn) return;
    const label = THEME_LABELS[theme] || 'PRISM';
    const lang = getLang();
    const realmName = (THEME_NAMES[lang] && THEME_NAMES[lang][theme]) || label;
    btn.innerHTML = `<span aria-hidden="true">◈</span><span class="btn-text-desktop"> ${label}</span>`;
    btn.setAttribute('title', lang === 'en' ? `Visual Realm: ${realmName}` : `Alam Visual: ${realmName}`);
    btn.setAttribute('aria-label', lang === 'en' ? `Switch visual realm (${realmName})` : `Tukar alam visual (${realmName})`);
  }

  function updateFxButton(mode) {
    const btn = document.getElementById('fx-toggle-btn');
    if (!btn) return;
    const isLite = mode === 'lite';
    btn.textContent = isLite ? 'FX: LITE' : 'FX: MAX';
    btn.setAttribute('aria-pressed', isLite ? 'true' : 'false');
  }

  function resetAllTilt() {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  }

  function emitThemeChanged() {
    document.dispatchEvent(
      new CustomEvent('tessera:theme-changed', {
        detail: { theme: getTheme(), fx: getFxMode() },
      })
    );
  }

  function applyTheme(theme, opts) {
    const safeTheme = THEMES.includes(theme) ? theme : 'aether';
    document.documentElement.setAttribute('data-theme', safeTheme);
    if (!opts || opts.persist !== false) {
      safeStorageSet(LS_THEME, safeTheme);
    }
    updateThemeButton(safeTheme);
    if (!opts || opts.emit !== false) {
      emitThemeChanged();
    }
    return safeTheme;
  }

  function applyFxMode(mode, opts) {
    const safeMode = mode === 'lite' ? 'lite' : 'max';
    document.documentElement.setAttribute('data-fx', safeMode);
    if (!opts || opts.persist !== false) {
      safeStorageSet(LS_FX, safeMode);
    }
    updateFxButton(safeMode);
    if (safeMode === 'lite') {
      resetAllTilt();
    }
    if (!opts || opts.emit !== false) {
      emitThemeChanged();
    }
    return safeMode;
  }

  // Apply persisted theme & FX mode immediately to avoid visual flash
  const initialThemeRaw = safeStorageGet(LS_THEME);
  const initialTheme = THEMES.includes(initialThemeRaw) ? initialThemeRaw : 'aether';
  const initialFxRaw = safeStorageGet(LS_FX);
  const initialFx =
    initialFxRaw === 'lite' || initialFxRaw === 'max'
      ? initialFxRaw
      : prefersReducedMotion()
      ? 'lite'
      : 'max';

  applyTheme(initialTheme, { persist: false, emit: false });
  applyFxMode(initialFx, { persist: false, emit: false });

  /* ------------------------------------------------------------------------
     Scroll Progress Bar
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    let rafId = 0;

    function update() {
      rafId = 0;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100));
      bar.style.width = `${pct.toFixed(2)}%`;
    }

    function schedule() {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     Sector Rail Active Spy
     ------------------------------------------------------------------------ */
  function initSectorRail() {
    const rail = document.querySelector('.sector-rail');
    if (!rail) return;

    const links = Array.from(rail.querySelectorAll('a[href^="#"]'));
    if (!links.length) return;

    const items = links
      .map((link) => {
        const id = (link.getAttribute('href') || '').slice(1);
        const section = id ? document.getElementById(id) : null;
        return section ? { id, link, section } : null;
      })
      .filter(Boolean);

    if (!items.length) return;

    function setActive(activeId) {
      items.forEach(({ id, link }) => {
        const isActive = id === activeId;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    if ('IntersectionObserver' in window) {
      const visibleMap = new Map();
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            visibleMap.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
          });
          let bestId = '';
          let bestRatio = 0;
          items.forEach(({ id }) => {
            const r = visibleMap.get(id) || 0;
            if (r > bestRatio) {
              bestRatio = r;
              bestId = id;
            }
          });
          if (bestId) setActive(bestId);
        },
        {
          rootMargin: '-22% 0px -45% 0px',
          threshold: [0.05, 0.2, 0.45, 0.7],
        }
      );
      items.forEach(({ section }) => io.observe(section));
    }

    // Fallback scroll spy for fast jumps / very tall sections
    let spyRaf = 0;
    window.addEventListener(
      'scroll',
      () => {
        if (spyRaf) return;
        spyRaf = window.requestAnimationFrame(() => {
          spyRaf = 0;
          const marker = window.scrollY + window.innerHeight * 0.34;
          let current = items[0].id;
          for (let i = 0; i < items.length; i += 1) {
            const top = items[i].section.getBoundingClientRect().top + window.scrollY;
            if (top <= marker) current = items[i].id;
          }
          setActive(current);
        });
      },
      { passive: true }
    );

    setActive(items[0].id);
  }

  /* ------------------------------------------------------------------------
     Delegated rAF-Throttled Pointer Spotlight (--mx/--my) & 3D Tilt (--rx/--ry)
     ------------------------------------------------------------------------ */
  function initPointerFX() {
    const SPOT_SEL = '.card, .holo-card, .repo-card, .node-card, .kpi-card';
    let lastEvent = null;
    let rafId = 0;
    let activeTiltEl = null;

    function processMove() {
      rafId = 0;
      const ev = lastEvent;
      lastEvent = null;
      if (!ev || !ev.target || typeof ev.target.closest !== 'function') return;
      if (isCoarsePointer() || prefersReducedMotion() || getFxMode() === 'lite') {
        if (activeTiltEl) {
          activeTiltEl.style.setProperty('--rx', '0deg');
          activeTiltEl.style.setProperty('--ry', '0deg');
          activeTiltEl = null;
        }
        return;
      }

      const spotEl = ev.target.closest(SPOT_SEL);
      if (spotEl) {
        const rect = spotEl.getBoundingClientRect();
        spotEl.style.setProperty('--mx', `${(ev.clientX - rect.left).toFixed(1)}px`);
        spotEl.style.setProperty('--my', `${(ev.clientY - rect.top).toFixed(1)}px`);
      }

      const tiltEl = ev.target.closest('[data-tilt]');
      if (activeTiltEl && activeTiltEl !== tiltEl) {
        activeTiltEl.style.setProperty('--rx', '0deg');
        activeTiltEl.style.setProperty('--ry', '0deg');
      }
      activeTiltEl = tiltEl || null;
      if (tiltEl) {
        const rect = tiltEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const px = (ev.clientX - rect.left) / rect.width - 0.5;
          const py = (ev.clientY - rect.top) / rect.height - 0.5;
          const maxDeg = 5.5;
          const ry = Math.max(-maxDeg, Math.min(maxDeg, px * maxDeg * 2));
          const rx = Math.max(-maxDeg, Math.min(maxDeg, -py * maxDeg * 2));
          tiltEl.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
          tiltEl.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        }
      }
    }

    document.addEventListener(
      'pointermove',
      (ev) => {
        if (ev.pointerType === 'touch') return;
        lastEvent = ev;
        if (!rafId) rafId = window.requestAnimationFrame(processMove);
      },
      { passive: true }
    );

    document.addEventListener(
      'pointerout',
      (ev) => {
        if (activeTiltEl && (!ev.relatedTarget || !activeTiltEl.contains(ev.relatedTarget))) {
          activeTiltEl.style.setProperty('--rx', '0deg');
          activeTiltEl.style.setProperty('--ry', '0deg');
          activeTiltEl = null;
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      if (activeTiltEl) {
        activeTiltEl.style.setProperty('--rx', '0deg');
        activeTiltEl.style.setProperty('--ry', '0deg');
        activeTiltEl = null;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Safe [data-reveal] IntersectionObserver + 800ms Safety Sweep
     ------------------------------------------------------------------------ */
  function initReveals() {
    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!targets.length) return;

    document.documentElement.classList.add('js-reveal-ready');

    function revealEl(el) {
      el.classList.add('is-visible');
    }

    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const pending = [];

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.98 && rect.bottom > -40) {
        revealEl(el);
      } else {
        pending.push(el);
      }
    });

    if (prefersReducedMotion() || getFxMode() === 'lite' || !('IntersectionObserver' in window)) {
      pending.forEach(revealEl);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealEl(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -20px 0px', threshold: 0.04 }
    );
    pending.forEach((el) => io.observe(el));

    // Safety sweep: ensure zero content can ever remain stuck invisible
    window.setTimeout(() => {
      targets.forEach((el) => {
        if (!el.classList.contains('is-visible')) revealEl(el);
      });
      io.disconnect();
    }, 800);
  }

  /* ------------------------------------------------------------------------
     Dynamic Command Palette (#cmd-palette-modal)
     ------------------------------------------------------------------------ */
  let paletteOverlay = null;
  let paletteInput = null;
  let paletteList = null;
  let paletteFiltered = [];
  let paletteActiveIdx = 0;

  function detectBasePrefix() {
    if (document.getElementById('rift-404-canvas')) return '/';
    const rootLink = document.querySelector('#primary-nav-links a[href="/"], #primary-nav-links a[href="/index.html"]');
    return rootLink ? '/' : '';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fuzzyScore(query, text) {
    if (!query) return 1;
    const q = query.toLowerCase().trim();
    const t = text.toLowerCase();
    if (!q) return 1;
    const direct = t.indexOf(q);
    if (direct !== -1) {
      return 100 - Math.min(40, direct) + (direct === 0 ? 25 : 0);
    }
    let qi = 0;
    let score = 0;
    let streak = 0;
    for (let ti = 0; ti < t.length && qi < q.length; ti += 1) {
      if (t[ti] === q[qi]) {
        qi += 1;
        streak += 1;
        score += 4 + streak * 2;
      } else {
        streak = 0;
      }
    }
    return qi === q.length ? score : 0;
  }

  function goToSection(sectionId, afterFn) {
    const base = detectBasePrefix();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      if (typeof afterFn === 'function') {
        window.setTimeout(afterFn, 160);
      }
      return;
    }
    window.location.href = `${base}index.html#${sectionId}`;
  }

  function buildPaletteCommands() {
    const base = detectBasePrefix();
    const lang = getLang();
    const en = lang === 'en';
    const grpSec = en ? 'Index Sections' : 'Seksyen Indeks';
    const grpPage = en ? 'Pages' : 'Halaman';
    const grpLab = en ? 'Interactive Lab (7 Tabs)' : 'Makmal Interaktif (7 Tab)';
    const grpRealm = en ? 'Visual Realms & FX' : 'Alam Visual & Kesan';
    const grpAct = en ? 'Quick Actions' : 'Tindakan Pantas';

    const sections = [
      ['00', 'hero', en ? 'Hero Observatory' : 'Balai Cerap Utama', 'home utama tesseract'],
      ['01', 'identiti', en ? 'Identity & Unified Entity' : 'Identiti & Entiti Bersepadu', 'entity consolidation unregistered'],
      ['02', 'ketersambungan', en ? 'Connectivity & Live Mesh' : 'Ketersambungan & Mesh Langsung', 'topology ports 8000 8010'],
      ['03', 'ekosistem', en ? 'Ecosystem Module Catalog' : 'Katalog Modul Ekosistem', '16 modules repos'],
      ['04', 'senibina', en ? 'Architecture & Palindrome' : 'Senibina & Palindrom', 'plasma pipeline abcdefgfedcba'],
      ['05', 'makmal', en ? '7-in-1 Interactive Lab' : 'Makmal Interaktif 7-dalam-1', 'sandbox simulator'],
      ['06', 'pertahanan', en ? 'Defense Ladder (T0–T4)' : 'Tangga Pertahanan (T0–T4)', 'cmid zabaniyah containment'],
      ['07', 'perundangan', en ? 'Malaysian Cyber Laws' : 'Perundangan Siber Malaysia', 'act 854 pdpa rmit 563 866'],
      ['08', 'epistemik', en ? 'Epistemic Honesty (L0–L5)' : 'Ketelusan Epistemik (L0–L5)', 'audit maturity'],
      ['09', 'pengesahan', en ? 'Cryptographic Attestation' : 'Pengesahan Kriptografi', 'rfc 9116 manifest ca.crt'],
      ['10', 'soalan', en ? 'FAQ & Official Channels' : 'Soalan Lazim & Saluran Rasmi', 'contact email nsrc'],
    ].map(([num, id, label, kw]) => ({
      group: grpSec,
      title: `${num} — ${label}`,
      meta: `#${id}`,
      keywords: `${num} ${id} ${label} ${kw}`,
      run: () => goToSection(id),
    }));

    const pages = [
      ['index.html', en ? 'Sovereign Enclave (Home)' : 'Enclave Berdaulat (Utama)', 'home index'],
      ['portal.html', en ? 'Ecosystem Portal & CLI' : 'Portal Ekosistem & CLI', 'monorepo termux powershell'],
      ['docs.html', en ? 'API Docs & OpenAPI (95 Paths)' : 'Dokumentasi API & OpenAPI (95 Laluan)', 'openapi sandbox swagger'],
      ['research.html', en ? 'Research & Mathematics' : 'Penyelidikan & Matematik', 'wafq dfryy fano octonion'],
      ['security.html', en ? 'Security & RFC 9116' : 'Keselamatan & RFC 9116', 'zero trust shield pgp'],
      ['privacy.html', en ? 'Privacy & Local Storage' : 'Privasi & Storan Pelayar', 'pdpa localstorage'],
      ['terms.html', en ? 'Governance, BFT & Terms' : 'Tadbir Urus, BFT & Terma', 'laws quorum'],
    ].map(([href, label, kw]) => ({
      group: grpPage,
      title: label,
      meta: href,
      keywords: `${href} ${label} ${kw}`,
      run: () => {
        window.location.href = `${base}${href}`;
      },
    }));

    const labTabs = [
      ['tab-wafq', 'Tab 1 — Wafq 3×3..369×369 & RDWT', 'magic square matrix tensor'],
      ['tab-cmid', 'Tab 2 — OmegaShield CMID & Entropy', 'radar threat shannon'],
      ['tab-intel', 'Tab 3 — Cyber Intel & IOC Defanger', 'ioc sha256 triage'],
      ['tab-legal', 'Tab 4 — Malaysian Legal Calculator', 'akta 854 pdpa dpo dbn'],
      ['tab-ledger', 'Tab 5 — LuhMahfuz Ledger & BFT 8-Node', 'worm quorum hash chain'],
      ['tab-v4-scribe', 'Tab 6 — 4D/8D Hypercomplex & Scribe', 'quaternion octonion bridge'],
      ['tab-console', 'Tab 7 — Sovereign Terminal Console', 'cli help status'],
    ].map(([tabId, label, kw]) => ({
      group: grpLab,
      title: label,
      meta: tabId,
      keywords: `${tabId} ${label} ${kw}`,
      run: () => {
        const triggerTab = () => {
          const btn = document.querySelector(`[data-lab-tab="${tabId}"]`);
          if (btn) btn.click();
        };
        goToSection('makmal', triggerTab);
      },
    }));

    const realms = [
      {
        group: grpRealm,
        title: en ? 'Realm: Aether Prism (Default)' : 'Alam: Aether Prism (Lalai)',
        meta: 'aether',
        keywords: 'theme aether prism cyan violet obsidian',
        run: () => {
          applyTheme('aether');
          showToast(en ? 'Realm switched: Aether Prism' : 'Alam visual: Aether Prism');
        },
      },
      {
        group: grpRealm,
        title: en ? 'Realm: Solar Wafq (Gold & Emerald)' : 'Alam: Solar Wafq (Emas & Zamrud)',
        meta: 'gold',
        keywords: 'theme gold solar wafq emerald amber',
        run: () => {
          applyTheme('gold');
          showToast(en ? 'Realm switched: Solar Wafq' : 'Alam visual: Solar Wafq');
        },
      },
      {
        group: grpRealm,
        title: en ? 'Realm: Crimson Omega (Tactical)' : 'Alam: Crimson Omega (Taktikal)',
        meta: 'omega',
        keywords: 'theme omega crimson red amber tactical',
        run: () => {
          applyTheme('omega');
          showToast(en ? 'Realm switched: Crimson Omega' : 'Alam visual: Crimson Omega');
        },
      },
      {
        group: grpRealm,
        title:
          getFxMode() === 'lite'
            ? en ? 'Enable FX: MAX (Shaders & Tilt)' : 'Aktifkan FX: MAX (Shader & Tilt)'
            : en ? 'Switch to FX: LITE (Power Saver)' : 'Tukar ke FX: LITE (Jimat Kuasa)',
        meta: getFxMode() === 'lite' ? 'max' : 'lite',
        keywords: 'fx effects lite max shader animation tilt toggle',
        run: () => {
          const next = getFxMode() === 'lite' ? 'max' : 'lite';
          applyFxMode(next);
          showToast(next === 'lite' ? 'FX: LITE diaktifkan' : 'FX: MAX diaktifkan');
        },
      },
      {
        group: grpRealm,
        title: en ? 'Switch Language → Bahasa Melayu' : 'Tukar Bahasa → English',
        meta: 'BM / EN',
        keywords: 'lang language bahasa melayu english toggle bm en',
        run: () => {
          const next = getLang() === 'ms' ? 'en' : 'ms';
          applyLanguage(next);
          showToast(next === 'en' ? 'Language switched to English' : 'Bahasa ditukar ke Bahasa Melayu');
        },
      },
    ];

    const actions = [
      {
        group: grpAct,
        title: en ? 'Scan Mesh Nodes (:8000 / :8010 / :8080 / :5000)' : 'Imbas Nod Mesh (:8000 / :8010 / :8080 / :5000)',
        meta: 'SCAN',
        keywords: 'scan mesh probe nodes connect localhost loopback',
        run: () => {
          const scanBtn = document.getElementById('mesh-scan-btn');
          if (scanBtn) {
            goToSection('ketersambungan', () => scanBtn.click());
          } else if (window.TesseraConnectivity && typeof window.TesseraConnectivity.probeAllNodes === 'function') {
            window.TesseraConnectivity.probeAllNodes();
            showToast(en ? 'Scanning local mesh nodes...' : 'Mengimbas nod mesh tempatan...');
          } else {
            goToSection('ketersambungan');
          }
        },
      },
      {
        group: grpAct,
        title: en ? 'Verify Attestation Endpoints (7 Checks)' : 'Sahkan Titik Akhir Attestation (7 Semakan)',
        meta: 'VERIFY',
        keywords: 'verify attestation probe rfc9116 manifest ca.crt',
        run: () => {
          const probeBtn = document.getElementById('probe-attestation-btn');
          if (probeBtn) {
            goToSection('pengesahan', () => probeBtn.click());
          } else {
            goToSection('pengesahan');
          }
        },
      },
      {
        group: grpAct,
        title: en ? 'Compute Wafq 369×369 (M = 25,121,889)' : 'Kira Wafq 369×369 (M = 25,121,889)',
        meta: 'WAFQ 369',
        keywords: 'wafq 369 matrix magic constant 25121889 compute',
        run: () => {
          goToSection('makmal', () => {
            const tabBtn = document.querySelector('[data-lab-tab="tab-wafq"]');
            if (tabBtn) tabBtn.click();
            const preset = document.querySelector('[data-wafq-preset="369"]');
            if (preset) {
              preset.click();
            } else {
              const inp = document.getElementById('wafq-order-input');
              const btn = document.getElementById('wafq-compute-btn');
              if (inp) inp.value = '369';
              if (btn) btn.click();
            }
          });
        },
      },
    ];

    return [...actions, ...realms, ...labTabs, ...sections, ...pages];
  }

  function renderPaletteList(query) {
    if (!paletteList) return;
    const all = buildPaletteCommands();
    const scored = all
      .map((cmd) => ({ cmd, score: fuzzyScore(query, `${cmd.title} ${cmd.keywords} ${cmd.meta} ${cmd.group}`) }))
      .filter((item) => item.score > 0);

    if (query && query.trim()) {
      scored.sort((a, b) => b.score - a.score);
    }

    paletteFiltered = scored.map((s) => s.cmd);
    paletteActiveIdx = 0;

    if (!paletteFiltered.length) {
      const msg = getLang() === 'en' ? 'No matching command or section.' : 'Tiada arahan atau seksyen sepadan.';
      paletteList.innerHTML = `<div class="cmd-palette-empty">${escapeHtml(msg)}</div>`;
      return;
    }

    let html = '';
    let lastGroup = '';
    paletteFiltered.forEach((cmd, idx) => {
      if (!query || !query.trim()) {
        if (cmd.group !== lastGroup) {
          lastGroup = cmd.group;
          html += `<div class="cmd-palette-group">${escapeHtml(cmd.group)}</div>`;
        }
      }
      const isActive = idx === paletteActiveIdx;
      html += `<button type="button" class="cmd-palette-item${isActive ? ' active' : ''}" role="option" aria-selected="${isActive ? 'true' : 'false'}" data-cmd-idx="${idx}"><span>${escapeHtml(cmd.title)}</span><small>${escapeHtml(cmd.meta)}</small></button>`;
    });
    paletteList.innerHTML = html;

    paletteList.querySelectorAll('.cmd-palette-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cmd-idx'));
        executePaletteIndex(idx);
      });
      btn.addEventListener('mouseenter', () => {
        paletteActiveIdx = Number(btn.getAttribute('data-cmd-idx'));
        syncPaletteHighlight();
      });
    });
  }

  function syncPaletteHighlight() {
    if (!paletteList) return;
    paletteList.querySelectorAll('.cmd-palette-item').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-cmd-idx'));
      const active = idx === paletteActiveIdx;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function executePaletteIndex(idx) {
    const cmd = paletteFiltered[idx];
    if (!cmd) return;
    closeCommandPalette();
    try {
      cmd.run();
    } catch (_err) {
      // safe no-op
    }
  }

  function ensureCommandPaletteDOM() {
    if (paletteOverlay && document.body.contains(paletteOverlay)) return;

    paletteOverlay = document.createElement('div');
    paletteOverlay.id = 'cmd-palette-modal';
    paletteOverlay.className = 'cmd-palette-overlay';
    paletteOverlay.setAttribute('role', 'dialog');
    paletteOverlay.setAttribute('aria-modal', 'true');
    paletteOverlay.setAttribute('aria-label', 'Palet Arahan tesseraQs');
    paletteOverlay.hidden = true;

    paletteOverlay.innerHTML = [
      '<div class="cmd-palette-dialog">',
      '  <div class="cmd-palette-head" style="display:flex;align-items:center;gap:0.65rem;padding:0.85rem 1rem;border-bottom:1px solid var(--border);">',
      '    <span style="font-family:var(--mono);color:var(--accent);font-weight:700;" aria-hidden="true">⌘</span>',
      '    <input type="search" class="cmd-palette-input" autocomplete="off" spellcheck="false" placeholder="Cari seksyen, halaman, tab makmal, tema, atau tindakan..." />',
      '    <kbd style="font-family:var(--mono);font-size:0.7rem;color:var(--muted);border:1px solid var(--border);border-radius:6px;padding:0.15rem 0.45rem;">ESC</kbd>',
      '  </div>',
      '  <div class="cmd-palette-list" role="listbox"></div>',
      '</div>',
    ].join('');

    document.body.appendChild(paletteOverlay);
    paletteInput = paletteOverlay.querySelector('.cmd-palette-input');
    paletteList = paletteOverlay.querySelector('.cmd-palette-list');

    paletteOverlay.addEventListener('click', (ev) => {
      if (ev.target === paletteOverlay) {
        closeCommandPalette();
      }
    });

    if (paletteInput) {
      paletteInput.addEventListener('input', () => {
        renderPaletteList(paletteInput.value);
      });
      paletteInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          if (paletteFiltered.length) {
            paletteActiveIdx = (paletteActiveIdx + 1) % paletteFiltered.length;
            syncPaletteHighlight();
          }
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          if (paletteFiltered.length) {
            paletteActiveIdx = (paletteActiveIdx - 1 + paletteFiltered.length) % paletteFiltered.length;
            syncPaletteHighlight();
          }
        } else if (ev.key === 'Enter') {
          ev.preventDefault();
          executePaletteIndex(paletteActiveIdx);
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          closeCommandPalette();
        }
      });
    }
  }

  function closeCommandPalette() {
    if (!paletteOverlay) return;
    paletteOverlay.hidden = true;
    paletteOverlay.classList.remove('open');
  }

  function openCommandPalette() {
    if (!document.body) return;
    ensureCommandPaletteDOM();
    const en = getLang() === 'en';
    if (paletteInput) {
      paletteInput.placeholder = en
        ? 'Search sections, pages, lab tabs, realms, or actions...'
        : 'Cari seksyen, halaman, tab makmal, tema, atau tindakan...';
      paletteInput.value = '';
    }
    renderPaletteList('');
    paletteOverlay.hidden = false;
    paletteOverlay.classList.add('open');
    window.requestAnimationFrame(() => {
      if (paletteInput) paletteInput.focus();
    });
  }

  function initCommandPalette() {
    const triggerBtn = document.getElementById('cmd-palette-btn');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', openCommandPalette);
    }

    document.addEventListener('keydown', (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && String(ev.key).toLowerCase() === 'k') {
        ev.preventDefault();
        if (paletteOverlay && !paletteOverlay.hidden) closeCommandPalette();
        else openCommandPalette();
      } else if (ev.key === 'Escape' && paletteOverlay && !paletteOverlay.hidden) {
        closeCommandPalette();
      }
    });
  }

  /* ------------------------------------------------------------------------
     DOM Ready Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('portal-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // Mobile nav toggle
    const navToggle = document.getElementById('nav-toggle-btn');
    const navLinks = document.getElementById('primary-nav-links');
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      navLinks.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          navLinks.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Language toggle
    const savedLang = safeStorageGet(LS_LANG) || 'ms';
    applyLanguage(savedLang);
    const langBtn = document.getElementById('lang-toggle-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const cur = getLang();
        const next = cur === 'ms' ? 'en' : 'ms';
        applyLanguage(next);
        showToast(next === 'en' ? 'Language switched to English' : 'Bahasa ditukar ke Bahasa Melayu');
      });
    }

    // Theme cycle button (aether -> gold -> omega)
    updateThemeButton(getTheme());
    const themeBtn = document.getElementById('theme-cycle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const idx = THEMES.indexOf(getTheme());
        const next = THEMES[(idx + 1) % THEMES.length];
        applyTheme(next);
        const name = (THEME_NAMES[getLang()] && THEME_NAMES[getLang()][next]) || THEME_LABELS[next];
        showToast(getLang() === 'en' ? `Visual Realm: ${name}` : `Alam Visual: ${name}`);
      });
    }

    // FX mode toggle button (max <-> lite)
    updateFxButton(getFxMode());
    const fxBtn = document.getElementById('fx-toggle-btn');
    if (fxBtn) {
      fxBtn.addEventListener('click', () => {
        const next = getFxMode() === 'lite' ? 'max' : 'lite';
        applyFxMode(next);
        showToast(next === 'lite' ? 'Mod grafik: FX LITE (jimat kuasa)' : 'Mod grafik: FX MAX (penuh)');
      });
    }

    // Emit initial theme state so canvases / engines synchronize cleanly
    emitThemeChanged();

    // Copy buttons for <pre> blocks or custom [data-copy-target]
    document.querySelectorAll('[data-copy-text], [data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        let content = btn.getAttribute('data-copy-text');
        if (!content) {
          const targetSel = btn.getAttribute('data-copy-target');
          const el = targetSel ? document.querySelector(targetSel) : null;
          content = el ? el.textContent : '';
        }
        if (!content) return;
        try {
          await navigator.clipboard.writeText(content.trim());
          const orig = btn.textContent;
          btn.textContent = 'Disalin!';
          showToast('Teks disalin ke papan keratan');
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        } catch (_err) {
          showToast('Sila salin secara manual');
        }
      });
    });

    // Back to top button
    const topBtn = document.getElementById('back-to-top-btn');
    if (topBtn) {
      window.addEventListener(
        'scroll',
        () => {
          if (window.scrollY > 380) topBtn.classList.add('visible');
          else topBtn.classList.remove('visible');
        },
        { passive: true }
      );
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    }

    initScrollProgress();
    initSectorRail();
    initPointerFX();
    initReveals();
    initCommandPalette();
  });

  window.TesseraSite = {
    showToast,
    applyLanguage,
    applyTheme,
    applyFxMode,
    openCommandPalette,
  };
})();
