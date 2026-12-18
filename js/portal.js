/* ==========================================================================
   tesseraQs Sovereign Enclave Interactive Portal Controller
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
     1. 4D -> 3D Tesseract Hypercube Interactive Canvas
     ------------------------------------------------------------------------ */
  function initTesseractCanvas() {
    const canvas = document.getElementById('tesseract-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const toggleBtn = document.getElementById('tesseract-toggle-btn');
    const orderDisplay = document.getElementById('hero-wafq-readout');

    let paused = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let angleXW = 0.55;
    let angleYW = 0.35;
    let angleXY = 0.25;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    // 16 vertices of a 4D hypercube (+/-1, +/-1, +/-1, +/-1)
    const vertices = [];
    for (let i = 0; i < 16; i += 1) {
      vertices.push([
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1,
      ]);
    }
    // 32 edges where Hamming distance == 1
    const edges = [];
    for (let a = 0; a < 16; a += 1) {
      for (let b = a + 1; b < 16; b += 1) {
        const diff = a ^ b;
        if (diff && (diff & (diff - 1)) === 0) edges.push([a, b]);
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    }

    function project4D(v) {
      let [x, y, z, w] = v;
      // Rotate XW
      let c = Math.cos(angleXW);
      let s = Math.sin(angleXW);
      let nx = x * c - w * s;
      let nw = x * s + w * c;
      x = nx;
      w = nw;
      // Rotate YW
      c = Math.cos(angleYW);
      s = Math.sin(angleYW);
      let ny = y * c - w * s;
      nw = y * s + w * c;
      y = ny;
      w = nw;
      // Rotate XY
      c = Math.cos(angleXY);
      s = Math.sin(angleXY);
      nx = x * c - y * s;
      ny = x * s + y * c;
      x = nx;
      y = ny;

      const dist4 = 2.6;
      const wScale = 1 / (dist4 - w);
      const x3 = x * wScale;
      const y3 = y * wScale;
      const z3 = z * wScale;

      const dist3 = 2.8;
      const zScale = 1 / (dist3 - z3);
      return {
        x: x3 * zScale,
        y: y3 * zScale,
        depth: wScale * zScale,
      };
    }

    function drawFrame() {
      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w, h) * 0.56;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Subtle concentric orbital ring
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(w, h) * 0.44, 0, Math.PI * 2);
      ctx.stroke();

      const projected = vertices.map((v) => {
        const p = project4D(v);
        return {
          px: cx + p.x * scale,
          py: cy + p.y * scale,
          depth: p.depth,
          isInner: v[3] < 0,
        };
      });

      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const grad = ctx.createLinearGradient(pa.px, pa.py, pb.px, pb.py);
        grad.addColorStop(0, pa.isInner ? '#c084fc' : '#22d3ee');
        grad.addColorStop(1, pb.isInner ? '#818cf8' : '#38bdf8');
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(1.1, ((pa.depth + pb.depth) * 0.5) * 4.5);
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(pa.px, pa.py);
        ctx.lineTo(pb.px, pb.py);
        ctx.stroke();
      });

      ctx.globalAlpha = 1;
      projected.forEach((p) => {
        ctx.fillStyle = p.isInner ? '#e0e7ff' : '#67e8f9';
        ctx.beginPath();
        ctx.arc(p.px, p.py, Math.max(2.2, p.depth * 8.5), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function tick() {
      if (!paused && !dragging) {
        angleXW += 0.008;
        angleYW += 0.0055;
        angleXY += 0.004;
      }
      drawFrame();
      requestAnimationFrame(tick);
    }

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      angleXW += dx * 0.01;
      angleYW += dy * 0.01;
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    if (toggleBtn) {
      toggleBtn.textContent = paused ? 'Sambung Animasi' : 'Jeda Animasi';
      toggleBtn.addEventListener('click', () => {
        paused = !paused;
        toggleBtn.textContent = paused ? 'Sambung Animasi' : 'Jeda Animasi';
      });
    }

    if (orderDisplay) {
      const orders = [
        'Wafq 3×3 (M = 15)',
        'Wafq 9×9 (M = 369)',
        'Wafq 33×33 (M = 17,985)',
        'Wafq 369×369 (M = 25,121,889)',
      ];
      let idx = 1;
      setInterval(() => {
        if (!paused) {
          idx = (idx + 1) % orders.length;
          orderDisplay.textContent = orders[idx];
        }
      }, 3200);
    }

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     2. Ecosystem 12-Module Catalog + Modal Inspector
     ------------------------------------------------------------------------ */
  const ECOSYSTEM_MODULES = [
    {
      id: 'asgi-core',
      name: 'PLASMA ASGI Sovereign Core',
      cat: 'core',
      level: 'L2 • 44/44 Ujian Python',
      endpoint: '127.0.0.1:8000 • 34+ Endpoints',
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
      name: 'Wafq (3×3–369×369) & DFRYY RDWT',
      cat: 'core',
      level: 'L2 • Teras Matematik',
      endpoint: 'POST /api/wafq/compute',
      summary: 'Penjana matriks Wafq ganjil (Siamese), genap berganda (Inversion), dan genap tunggal (Strachey) sehingga 369×369 (M₃₆₉ = 25,121,889) digabung bersama penguraian Yin-Yang DFRYY.',
      details: [
        'Menjamin pemalar keseimbangan M = n(n² + 1) / 2 pada setiap baris, lajur, dan kedua-dua pepenjuru.',
        'Mengira produk Hadamard RDWT serta entropi taburan magnitud tensor secara langsung.',
        'Boleh diuji terus tanpa pelayan melalui Makmal Wafq & RDWT di halaman ini.',
      ],
      labTab: 'tab-wafq',
    },
    {
      id: 'omega-shield',
      name: 'OmegaShield, Zabaniyah & CMID',
      cat: 'defense',
      level: 'L2 • Pertahanan Aktif',
      endpoint: 'POST /api/security/cmid',
      summary: 'Pintu keselamatan input ZabaniyahGate, pengesan manipulasi kognitif tiga-paksi CMID (PSY, NESTED, ASYM), penapis entropi Shannon (ε ≤ 0.05) dan tanda air anti-latihan.',
      details: [
        'Mengesan percubaan jailbreak DWIBAHASA (BM + EN), suntikan delimitator sistem, dan eksploitasi XSS/SQLi/null-byte.',
        'Mengkuarantin muatan berisiko tanpa mendedahkan rahsia sistem atau menjejaskan kestabilan pelayan.',
        'Mencetuskan keputusan adaptif boleh-balik T0–T4 secara serta-merta.',
      ],
      labTab: 'tab-cmid',
    },
    {
      id: 'luhmahfuz',
      name: 'Lejar WORM LuhMahfuz & Kiram Katibin',
      cat: 'research',
      level: 'L2 • Rantai SHA-256',
      endpoint: 'GET /api/ledger/verify',
      summary: 'Lejar append-only berantai SHA-256 (SQLite BEFORE UPDATE/DELETE ABORT) bersama dwi-saluran pemerhatian Raqib (kejayaan) dan Atid (anomali).',
      details: [
        'Setiap rekod mengikat index, cap masa UTC, aliran, payload_hash dan prev_hash secara kriptografi.',
        'Sebarang pengubahsuaian blok pertengahan dikesan serta-merta oleh pengesah rantai Merkle/hash.',
        'Disokong juga secara langsung di Makmal Lejar menggunakan Web Crypto API.',
      ],
      labTab: 'tab-ledger',
    },
    {
      id: 'hamalatul-arsh',
      name: 'Kuorum BFT Hamalatul ‘Arsh (8-Nod)',
      cat: 'defense',
      level: 'L1–L2 • Tadbir Urus',
      endpoint: 'POST /api/quorum/evaluate',
      summary: 'Enjin konsensus toleransi kesalahan Byzantine (BFT) 8-nod dengan ambang minimum ≥ 6/8 serta kawalan dwi-kelulusan sebelum pembatalan kekal.',
      details: [
        'Pembendungan sementara T2–T4 berlaku pantas dan boleh-balik.',
        'Pembatalan kekal (REVOKED) memerlukan sekurang-kurangnya 2 pelulus berbeza, bukti sah, dan kuorum ≥ 6/8.',
        'Pihak terkesan boleh mengemukakan rayuan (APPEALED -> RESTORED) secara append-only.',
      ],
      labTab: 'tab-ledger',
    },
    {
      id: 'master-go',
      name: 'Master-Orchestrator-Go & Scribe-Go',
      cat: 'core',
      level: 'L2 • Go 1.22 Nucleus',
      endpoint: '127.0.0.1:8080 • /v1/knowledge/*',
      summary: 'Teras penghalaan berprestasi tinggi dalam Go 1.22 dan enjin carian leksikal BM25 Scribe-Go untuk pembekalan konteks terhad yang memelihara label epistemik L0–L5.',
      details: [
        'Menyediakan carian leksikal pantas (/v1/knowledge/search) dan konteks terhad (/v1/knowledge/context) untuk Gemini.',
        'Memastikan tiada dakwaan tidak berasas dinaikkan taraf tanpa rujukan sumber sah.',
        'Dibina dan diuji dalam CI GitHub Actions (go build ./...).',
      ],
      labTab: 'tab-console',
    },
    {
      id: 'command-center',
      name: 'Command Center (React + Vite)',
      cat: 'web',
      level: 'L2 • Verified TS Core',
      endpoint: '127.0.0.1:3000 • Vite Build',
      summary: 'Antara muka pusat kawalan moden berasaskan React, TypeScript, Tailwind & Firebase untuk visualisasi Wafq, radar unjuran, AutoHealer, graf semantik, dan panel perundangan.',
      details: [
        'Menggabungkan 10 paparan khusus termasuk WafqVisualizer, OmegaShieldView, CyberLegalView, dan AgentOrchestratorView.',
        'Pemisahan chunk vendor Firebase & Google GenAI untuk pemuatan pantas.',
        'Disahkan melalui node tests/verify_core.mjs (ALL_TS_CORE_CHECKS_PASSED).',
      ],
      labTab: 'tab-wafq',
    },
    {
      id: 'antigravity-bridge',
      name: 'Antigravity Bridge & Gemini 2.5 Adapter',
      cat: 'core',
      level: 'L1–L2 • Hybrid AI',
      endpoint: '127.0.0.1:8010 • LocalAgentConfig',
      summary: 'Penghubung SDK Google Antigravity dan Gemini 2.5 Flash/Pro dengan pengurusan belanjawan giliran, penstriman SSE, dan pendedahan alatan pertahanan siber terkawal.',
      details: [
        'Mengasingkan interaksi sembang biasa daripada orkestrasi ejen berautonomi berbilang langkah.',
        'Kunci GEMINI_API_KEY diurus hanya melalui pembolehubah persekitaran pelayan, bukan di klien awam.',
        'Mengekalkan tag L0–L5 dalam setiap rumusan yang dijana.',
      ],
      labTab: 'tab-console',
    },
    {
      id: 'antigravity-android',
      name: 'Antigravity Android IDE v2.0 (Mobile & DeX)',
      cat: 'core',
      level: 'L2 • Kotlin & Compose',
      endpoint: 'APK • /api/bridge/stream & Direct SSE',
      summary: 'IDE Mudah Alih & Ruang Kerja Ejen AI Autonomi Berbilang Langkah untuk Android (setaraf Antigravity Windows) dengan 10 alatan fail/kod, Brain Artifacts Proceed Gate, Studio 4K/Video, dan Local-First Outbox.',
      details: [
        'Menyokong arahan slash (/goal, /plan, /review, /test, /subagent), editor kod dwi-lajur JetBrains Mono, carian grep, dan konsol diagnostik sandboks.',
        'Sifar kunci keras (ApiKeyVault .env + BYOK DataStore) dengan penghalaan 3-lapisan: Firebase AI Logic, Sovereign Bridge (:8010), dan Direct Gemini REST SSE.',
        'Diuji dengan JUnit + Robolectric dan peraturan keselamatan Cloud Firestore 7-koleksi.',
      ],
      labTab: 'tab-console',
    },
    {
      id: 'cyber-intel-swarm',
      name: 'Kawanan Ejen Forensik, OSINT & ThreatIntel',
      cat: 'defense',
      level: 'L2 • Baca-Sahaja',
      endpoint: 'POST /api/agents/{forensic,osint,threatintel}/*',
      summary: 'Tiga ejen pakar baca-sahaja: ForensicAgent (garis masa & SHA-256), OSINTAgent (heuristik pancingan & defang IOC), serta ThreatIntelAgent (MITRE ATT&CK & CVE).',
      details: [
        'Pengekstrakan dan defanging automatik URL (hxxps://), IPv4 ([.]), e-mel ([at]) dan hash SHA-256.',
        'Operasi OSINT luar hanya diaktifkan secara opt-in (ALLOW_EXTERNAL_OSINT=true).',
        'Pengesahan integriti fail dan korelasi IOC terus terhadap rekod lejar.',
      ],
      labTab: 'tab-intel',
    },
    {
      id: 'legal-compliance',
      name: 'Enjin Pematuhan Perundangan Siber Malaysia',
      cat: 'defense',
      level: 'L1–L2 • Statut Tempatan',
      endpoint: 'POST /api/legal/assess & /api/incidents/*',
      summary: 'Pemetaan kewajipan berkanun bagi Akta Keselamatan Siber 2024 [Akta 854], PDPA 2010 & Pindaan [Akta A1727], Akta Jenayah Komputer 1997 [Akta 563] dan Akta Keselamatan Dalam Talian 2025 [Akta 866].',
      details: [
        'Mengira tempoh notifikasi kritikal: <= 6 jam (NC4S/NACSA), <= 14 hari laporan tambahan, <= 72 jam DBN (JPDP).',
        'Menyokong penjanaan pakej insiden dan penghantaran notifikasi berstruktur.',
        'Disertakan penafian kejuruteraan yang jelas bahawa ia bukan nasihat guaman rasmi.',
      ],
      labTab: 'tab-legal',
    },
    {
      id: 'provenance-quarantine',
      name: 'Provenance Artifak & Kuarantin Baca-Sahaja',
      cat: 'research',
      level: 'L2 • Fasa 1 & 3',
      endpoint: 'POST /api/provenance/{register,verify}',
      summary: 'Pendaftaran manifes SHA-256, pemeriksaan tandatangan statik PE/ELF/ZIP/skrip tanpa pelaksanaan, serta jejak rantaian jagaan (Chain of Custody).',
      details: [
        'Menganalisis bait mentah dalam memori terasing tanpa melaksanakan kod yang tidak dipercayai.',
        'Menghalang pengubahsuaian senyap melalui pengesahan hash bebas terhadap manifes termeterai.',
        'Menyokong semakan status DISPUTED apabila ketidakpadanan dikesan.',
      ],
      labTab: 'tab-intel',
    },
    {
      id: 'teluk-intan-c2',
      name: 'Teluk Intan Edge C2 & CLI Verifier',
      cat: 'web',
      level: 'L2 • ARM64 / POSIX',
      endpoint: '127.0.0.1:5000 & tesseraqs.cloud-ip.cc',
      summary: 'Nod pinggir berdaulat Teluk Intan (Termux ARM64 / Linux POSIX) dengan pendengar telemetri HMAC-SHA256, perlindungan anti-replay, metrik Prometheus, dan pengesahan RFC 9116.',
      details: [
        'Dilengkapi skrip tessera_cli.py dan verify_defense.sh untuk audit titik akhir langsung.',
        'Menerbitkan /openapi.json, /ca.crt (Root CA RSA-4096), /.well-known/security.txt, dan bukti ZKP konsensus.',
        'Menguatkuasakan sekatan bot latihan AI melalui robots.txt.',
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
    const modalLaunchBtn = document.getElementById('modal-launch-lab');
    const modalCloseBtn = document.getElementById('modal-close-btn');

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
          m.endpoint.toLowerCase().includes(q);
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
          <article class="card card-hover">
            <span class="mono-tag cyan">${esc(m.level)}</span>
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
     3. PLASMA Pipeline & Palindromic ABCDEFGFEDCBA Stepper
     ------------------------------------------------------------------------ */
  function initPipelineExplorer() {
    const stages = [
      {
        step: '01 • INPUT GATE',
        name: 'ZabaniyahGate',
        module: 'plasma/celestial_lifecycle.py',
        summary: 'Pemeriksaan deterministik awal bagi saiz muatan (<= 8192 aksara), bait null, suntikan tag skrip XSS, corak SQLi, serta perlindungan anti-replay nonce.',
        invariant: 'Gagal mana-mana semakan -> sekatan serta-merta (BLOCK) tanpa memanggil enjin AI.',
      },
      {
        step: '02 • SCREENING',
        name: 'OmegaShield & CMID',
        module: 'alif/core/omega_shield.py',
        summary: 'Skor risiko tiga-paksi (PSY 35%, NESTED 40%, ASYM 25%) digabung dengan penapis kepastian Zero-Inference entropi Shannon (ambang ε <= 0.05).',
        invariant: 'Mengasingkan manipulasi arahan sebelum pengiraan tensor atau sintesis.',
      },
      {
        step: '03 • ADAPTIVE',
        name: 'Keputusan T0–T4',
        module: 'plasma/threat_decision.py',
        summary: 'Mengklasifikasikan tahap ancaman kepada monitor (T0), step_up (T1), quarantine (T2), suspend (T3) atau escalate (T4) dengan tempoh tamat dan rujukan rayuan.',
        invariant: 'Pembendungan kecemasan bersifat boleh-balik (reversible: true); atribusi kekal diasingkan.',
      },
      {
        step: '04 • TENSOR',
        name: 'DFRYY & Wafq RDWT',
        module: 'alif/core/wafq_engine.py',
        summary: 'Menguraikan vektor keadaan kepada fakta membina (Yang) vs anomali (Yin), memetakan ke matriks simetri Wafq 3×3–369×369 untuk kestabilan isotropik.',
        invariant: 'Setiap baris, lajur dan pepenjuru sentiasa memenuhi pemalar M_n = n(n² + 1)/2.',
      },
      {
        step: '05 • MEMORY & AI',
        name: 'KnowledgeVault + Gemini',
        module: 'alif/core/knowledge.py & plasma/orchestrator.py',
        summary: 'Mengambil konteks terhad daripada indeks SQLite FTS5 dengan tag epistemik L0–L5 sebelum dihantar ke Gemini 2.5 Flash atau enjin tempatan PLASMA.',
        invariant: 'Gemini bertindak sebagai antara muka bahasa berpagar, bukan pemegang autoriti mutlak.',
      },
      {
        step: '06 • SEAL',
        name: 'Lejar LuhMahfuz WORM',
        module: 'plasma/storage.py & celestial_lifecycle.py',
        summary: 'Memeterai keputusan, hash payload dan tanda air anti-latihan ke aliran Raqib/Atid rantai SHA-256 yang tidak boleh dipadam atau diubah secara senyap.',
        invariant: 'Pencetus SQLite BEFORE UPDATE/DELETE ABORT menjamin integriti WORM.',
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

    // Palindromic ABCDEFGFEDCBA symmetry explorer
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
      };
      palRow.querySelectorAll('.pal-node').forEach((b) => {
        b.addEventListener('click', () => updatePal(Number(b.getAttribute('data-pal'))));
      });
      updatePal(0);
    }
  }

  /* ------------------------------------------------------------------------
     4. 6-in-1 Interactive Sovereign Lab
     ------------------------------------------------------------------------ */
  function initInteractiveLab() {
    const E = window.TesseraEngines;
    if (!E) return;

    // Tab Switching
    const tabBtns = document.querySelectorAll('[data-lab-tab]');
    const panels = document.querySelectorAll('.lab-panel');
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-lab-tab');
        tabBtns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        panels.forEach((p) => p.classList.toggle('active', p.id === target));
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

    function renderWafq() {
      if (!wafqOrderInp || !wafqGridWrap || !wafqSummary) return;
      const order = Math.max(3, Math.min(369, parseInt(wafqOrderInp.value, 10) || 9));
      wafqOrderInp.value = String(order);
      const rawVec = (wafqVecInp ? wafqVecInp.value : '0.85, -0.42, 0.65')
        .split(',')
        .map((x) => parseFloat(x.trim()))
        .filter((x) => Number.isFinite(x));
      const vec = rawVec.length ? rawVec : [0.85, -0.42, 0.65];

      const res = E.WafqEngine.computeRDWT(order, vec);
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
          <span class="mono-tag violet">Masa: ${res.executionTimeMs} ms</span>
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

    function renderCMID() {
      if (!cmidInput || !cmidOut) return;
      const res = E.OmegaShield.evaluateCMIDThreat(cmidInput.value);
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
      const rep = await E.CyberIntel.analyzeIntel(intelInput.value, 'portal-triage');
      latestIntelBundle = rep;
      intelOut.innerHTML = `
        <div class="pill-list">
          <span class="mono-tag ${rep.threatDecision.threat_level === 'T4' || rep.threatDecision.threat_level === 'T3' ? 'rose' : 'cyan'}">Tahap ${esc(rep.threatDecision.threat_level)} • ${esc(rep.threatDecision.action)}</span>
          <span class="mono-tag violet">Skor Indikator: ${rep.indicatorScore}</span>
          <span class="mono-tag">IOC Selamat: ${rep.iocCount}</span>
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
        nciiSector: legalForm.querySelector('#leg-sector')?.value || 'Tenaga / Perbankan',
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
        : '<div class="callout">Tandakan satu atau lebih senario pematuhan di sebelah kiri untuk memetakan kewajipan Akta 854, PDPA A1727, Akta 563 dan Akta 866.</div>';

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
      await ledger.appendEvent('RAQIB_KHAYR', 'WAFQ_SYMMETRY_CHECK', { order: 369, magicConstant: 25121889 });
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

    // 8-Node BFT Quorum Evaluator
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
    }
    if (bftGrid) {
      if (bftApprover1) bftApprover1.addEventListener('input', renderBFT);
      if (bftApprover2) bftApprover2.addEventListener('input', renderBFT);
      if (bftEvidence) bftEvidence.addEventListener('change', renderBFT);
      renderBFT();
    }

    /* --- TAB 6: Interactive Sovereign Terminal --- */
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
            '  status            - Semak status enclave, nod & komponen utama',
            '  modules           - Senaraikan 12 modul ekosistem tesseraQs',
            '  wafq <n>          - Kira pemalar Wafq M_n & simetri (cth: wafq 369)',
            '  cmid <teks>       - Uji pengesanan manipulasi kognitif CMID',
            '  hash <teks>       - Kira digest SHA-256 (Web Crypto API)',
            '  defang <teks>     - Ekstrak & defang IOC daripada teks mentah',
            '  laws              - Ringkasan akta siber Malaysia yang dipetakan',
            '  epistemic         - Papar skala ketelusan epistemik L0-L5',
            '  verify            - Jalankan pengesahan titik akhir attestation langsung',
            '  clear             - Kosongkan skrin terminal',
          ].join('\n')
        );
        return;
      }
      if (cmd === 'status') {
        logTerm(
          'Gerbang       : https://tesseraqs.cloud-ip.cc (AKTIF)\n' +
          'Pangkalan Nod : Teluk Intan Operational Base, Perak, MY\n' +
          'Enjin Teras   : PLASMA ASGI (:8000) | Bridge (:8010) | Scribe-Go (:8080) | C2 (:5000)\n' +
          'Ujian Semasa  : 44/44 Python unittest OK | TS Core Checks PASSED'
        );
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
          '4. Online Safety Act 2025 [Act 866] & CMA 1998 s.233 (MCMC & NSRC 997)'
        );
        return;
      }
      if (cmd === 'epistemic') {
        logTerm(
          'L0: Naratif/Hipotesis | L1: Spesifikasi | L2: Prototaip Teruji (44 ujian) | L3: Integrasi CI | L4: Audit Bebas | L5: Pengeluaran HSM/Pensijilan'
        );
        return;
      }
      if (cmd === 'verify') {
        logTerm('Menguji titik akhir pengesahan kriptografi...');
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
     5. Malaysian Cyber Law Table Filter + Live Attestation Probe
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
            <article class="card">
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
    // Run silently on load for local / live self-verification
    executeProbe();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTesseractCanvas();
    initModuleCatalog();
    initPipelineExplorer();
    initInteractiveLab();
    initLawFilter();
    initAttestationCenter();
  });
})();
