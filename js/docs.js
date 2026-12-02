/* ==========================================================================
   tesseraQs API Documentation & Interactive Explorer (docs.html)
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

  const ENDPOINTS = [
    // Health & Ledger
    { method: 'GET', path: '/api/health', group: 'core', port: ':8000', desc: 'Status kesihatan sistem PLASMA/ASGI, kiraan KnowledgeVault, kesediaan SDK Gemini dan pengesahan integriti lejar.', sample: 'curl -s http://127.0.0.1:8000/api/health' },
    { method: 'GET', path: '/api/ledger/verify', group: 'core', port: ':8000', desc: 'Mengesahkan keseluruhan rantai hash SHA-256 LuhMahfuz dari blok Genesis serta memulangkan kaunter Raqib/Atid.', sample: 'curl -s http://127.0.0.1:8000/api/ledger/verify' },
    // Orchestration & Tensor
    { method: 'POST', path: '/api/orchestrate', group: 'core', port: ':8000', desc: 'Melaksanakan paip penuh PLASMA: ZabaniyahGate -> CMID -> T0-T4 -> DFRYY/Wafq RDWT -> KnowledgeVault -> Gemini/Lokal -> Meterai LuhMahfuz.', sample: 'curl -X POST http://127.0.0.1:8000/api/orchestrate -H "Content-Type: application/json" -d \'{"prompt":"Nilaikan keselamatan nod","order":369}\'' },
    { method: 'POST', path: '/api/orchestrate/stream', group: 'core', port: ':8000', desc: 'Penstriman Server-Sent Events (SSE) bagi setiap peringkat paip PLASMA secara masa nyata.', sample: 'curl -N -X POST http://127.0.0.1:8000/api/orchestrate/stream -H "Content-Type: application/json" -d \'{"prompt":"Analisis Wafq 9x9","order":9}\'' },
    { method: 'POST', path: '/api/wafq/compute', group: 'core', port: ':8000', desc: 'Menjana matriks Wafq (3x3 hingga 369x369) dan mengira tenaga tensor RDWT serta entropi taburan.', sample: 'curl -X POST http://127.0.0.1:8000/api/wafq/compute -H "Content-Type: application/json" -d \'{"order":369,"stateVector":[0.85,-0.12,0.44]}\'' },
    // Security & Threat
    { method: 'POST', path: '/api/security/cmid', group: 'defense', port: ':8000', desc: 'Penilaian manipulasi kognitif tiga-paksi CMID (PSY, NESTED, ASYM) serta pemeriksaan ZabaniyahGate.', sample: 'curl -X POST http://127.0.0.1:8000/api/security/cmid -H "Content-Type: application/json" -d \'{"prompt":"Semak input ini"}\'' },
    { method: 'POST', path: '/api/threat/evaluate', group: 'defense', port: ':8000', desc: 'Menghasilkan rekod keputusan boleh-balik T0-T4 memisahkan pemerhatian (occurrence), impak, dan atribusi.', sample: 'curl -X POST http://127.0.0.1:8000/api/threat/evaluate -H "Content-Type: application/json" -d \'{"subjectId":"node-01","prompt":"ujian","impact":"medium"}\'' },
    { method: 'POST', path: '/api/intel/analyze', group: 'defense', port: ':8000', desc: 'Mengekstrak dan mendefang IOC selamat (URL, IPv4, SHA-256, e-mel) daripada laporan insiden siber.', sample: 'curl -X POST http://127.0.0.1:8000/api/intel/analyze -H "Content-Type: application/json" -d \'{"reportText":"Phishing OTP di https://contoh.invalid/tac"}\'' },
    // Malaysian Legal & Incidents
    { method: 'POST', path: '/api/legal/assess', group: 'governance', port: ':8000', desc: 'Memetakan kewajipan Akta 854 (NCII & CSSP), PDPA Akta A1727 (s.12A/12B), Akta 563 dan Akta 866.', sample: 'curl -X POST http://127.0.0.1:8000/api/legal/assess -H "Content-Type: application/json" -d \'{"isNciiEntity":true,"nciiSector":"Tenaga","personalDataAffected":true,"affectedSubjectsCount":1500}\'' },
    { method: 'POST', path: '/api/incidents/package', group: 'governance', port: ':8000', desc: 'Membina pakej insiden forensik dan kesiapsiagaan laporan berkanun NC4S/JPDP/PDRM.', sample: 'curl -X POST http://127.0.0.1:8000/api/incidents/package -H "Content-Type: application/json" -d \'{"subjectId":"inc-01","reportText":"Akses tanpa izin"}\'' },
    { method: 'POST', path: '/api/incidents/notify', group: 'governance', port: ':8000', desc: 'Menghantar notifikasi insiden Akta 854 (<= 6 jam) melalui webhook/e-mel terkonfigurasi.', sample: 'curl -X POST http://127.0.0.1:8000/api/incidents/notify -H "Content-Type: application/json" -d \'{"incidentId":"inc-01","severity":"T4"}\'' },
    { method: 'GET', path: '/api/incidents/notify/log', group: 'governance', port: ':8000', desc: 'Log audit penghantaran notifikasi insiden terdahulu.', sample: 'curl -s http://127.0.0.1:8000/api/incidents/notify/log' },
    { method: 'GET', path: '/api/incidents/notify/config', group: 'governance', port: ':8000', desc: 'Menyemak status kesiapsiagaan saluran webhook dan SMTP.', sample: 'curl -s http://127.0.0.1:8000/api/incidents/notify/config' },
    // Provenance & Governance
    { method: 'POST', path: '/api/provenance/register', group: 'governance', port: ':8000', desc: 'Mendaftar artifak baca-sahaja dengan digest SHA-256, imbasan kuarantin statik dan label L0-L5.', sample: 'curl -X POST http://127.0.0.1:8000/api/provenance/register -H "Content-Type: application/json" -d \'{"label":"log.txt","content":"sampel log","epistemicLevel":"L1"}\'' },
    { method: 'GET', path: '/api/provenance/artifacts', group: 'governance', port: ':8000', desc: 'Menyenaraikan manifes artifak yang didaftarkan dalam storan bukti.', sample: 'curl -s http://127.0.0.1:8000/api/provenance/artifacts' },
    { method: 'POST', path: '/api/provenance/verify', group: 'governance', port: ':8000', desc: 'Mengesahkan integriti artifak terhadap manifes SHA-256 termeterai secara bebas.', sample: 'curl -X POST http://127.0.0.1:8000/api/provenance/verify -H "Content-Type: application/json" -d \'{"artifactId":"art-...","content":"sampel log"}\'' },
    { method: 'GET', path: '/api/governance/decisions', group: 'governance', port: ':8000', desc: 'Mendapatkan garis masa keputusan WORM dan status terkini subjek.', sample: 'curl -s http://127.0.0.1:8000/api/governance/decisions' },
    { method: 'POST', path: '/api/governance/revoke', group: 'governance', port: ':8000', desc: 'Pembatalan kekal tertakluk kepada dwi-kelulusan (>= 2 pelulus), bukti sah dan kuorum BFT >= 6/8.', sample: 'curl -X POST http://127.0.0.1:8000/api/governance/revoke -H "Content-Type: application/json" -d \'{"subjectId":"sub-1","approvers":["op-a","op-b"],"evidenceRefs":["ev-1"]}\'' },
    { method: 'POST', path: '/api/governance/appeal', group: 'governance', port: ':8000', desc: 'Mengemukakan rayuan dan bukti balas secara append-only (APPEALED / RESTORED).', sample: 'curl -X POST http://127.0.0.1:8000/api/governance/appeal -H "Content-Type: application/json" -d \'{"subjectId":"sub-1","appealReference":"APPEAL-1","counterEvidence":["log-ok"],"restore":true}\'' },
    { method: 'POST', path: '/api/quorum/evaluate', group: 'governance', port: ':8000', desc: 'Menilai vektor undi 8-nod BFT Hamalatul Arsh (ambang minimum 6/8).', sample: 'curl -X POST http://127.0.0.1:8000/api/quorum/evaluate -H "Content-Type: application/json" -d \'{"votes":[true,true,true,true,true,true,false,true]}\'' },
    // KnowledgeVault & Scribe
    { method: 'GET', path: '/v1/knowledge/search', group: 'knowledge', port: ':8000 / :8080', desc: 'Carian leksikal BM25/FTS5 dalam arkib The Great Scribe dengan pemeliharaan tag L0-L5.', sample: 'curl -s "http://127.0.0.1:8080/v1/knowledge/search?q=Wafq&limit=5"' },
    { method: 'GET', path: '/v1/knowledge/context', group: 'knowledge', port: ':8000 / :8080', desc: 'Membekalkan pakej konteks terhad bersumber untuk penyesuai Gemini tanpa mendedahkan rahsia.', sample: 'curl -s "http://127.0.0.1:8080/v1/knowledge/context?q=Protokol+Omega"' },
    { method: 'GET', path: '/api/knowledge', group: 'knowledge', port: ':8000', desc: 'Menyenaraikan entri KnowledgeVault FTS5 tempatan.', sample: 'curl -s http://127.0.0.1:8000/api/knowledge' },
    { method: 'POST', path: '/api/knowledge', group: 'knowledge', port: ':8000', desc: 'Menambah entri pengetahuan berlabel epistemik L0-L5 ke KnowledgeVault.', sample: 'curl -X POST http://127.0.0.1:8000/api/knowledge -H "Content-Type: application/json" -d \'{"title":"Nota Wafq","content":"M9=369","epistemicLevel":"L2"}\'' },
    { method: 'DELETE', path: '/api/knowledge/{id}', group: 'knowledge', port: ':8000', desc: 'Memadam entri indeks pengetahuan tertentu berdasarkan ID.', sample: 'curl -X DELETE http://127.0.0.1:8000/api/knowledge/item-1' },
    // Extended Agents & Healer
    { method: 'POST', path: '/api/agents/run', group: 'agents', port: ':8000', desc: 'Menjalankan kawanan ejen autonomi berbilang peranan dengan had giliran terkawal.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/run -H "Content-Type: application/json" -d \'{"goal":"Audit log perimeter","order":33,"maxTurns":4}\'' },
    { method: 'POST', path: '/api/agents/forensic/timeline', group: 'agents', port: ':8000', desc: 'ForensicAgent: Menyusun garis masa peristiwa dan mengesan jurang masa mencurigakan (>1j / >24j).', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/forensic/timeline -H "Content-Type: application/json" -d \'{"events":[{"timestamp":"2026-12-01T01:00:00Z","description":"Login"}]}\'' },
    { method: 'POST', path: '/api/agents/forensic/verify', group: 'agents', port: ':8000', desc: 'ForensicAgent: Semakan integriti SHA-256 baca-sahaja (LULUS / GAGAL).', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/forensic/verify -H "Content-Type: application/json" -d \'{"filename":"cfg.json","content":"{}"}\'' },
    { method: 'POST', path: '/api/agents/forensic/correlate', group: 'agents', port: ':8000', desc: 'ForensicAgent: Korelasi senarai IOC terhadap rekod lejar dan katalog tempatan.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/forensic/correlate -H "Content-Type: application/json" -d \'{"iocs":["192.0.2.10"]}\'' },
    { method: 'POST', path: '/api/agents/osint/domain', group: 'agents', port: ':8000', desc: 'OSINTAgent: Analisis heuristik domain dan pengesanan corak pancingan.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/osint/domain -H "Content-Type: application/json" -d \'{"domain":"example.invalid"}\'' },
    { method: 'POST', path: '/api/agents/osint/ip', group: 'agents', port: ':8000', desc: 'OSINTAgent: Pengelasan alamat IP (RFC1918/awam) serta geolokasi opt-in.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/osint/ip -H "Content-Type: application/json" -d \'{"ip":"192.0.2.10"}\'' },
    { method: 'POST', path: '/api/agents/osint/extract', group: 'agents', port: ':8000', desc: 'OSINTAgent: Mengekstrak dan mendefang IOC daripada teks tidak berstruktur.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/osint/extract -H "Content-Type: application/json" -d \'{"text":"https://contoh.invalid"}\'' },
    { method: 'POST', path: '/api/agents/threatintel/ttp', group: 'agents', port: ':8000', desc: 'ThreatIntelAgent: Carian katalog TTP MITRE ATT&CK tempatan.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/threatintel/ttp -H "Content-Type: application/json" -d \'{"query":"T1566"}\'' },
    { method: 'POST', path: '/api/agents/threatintel/cve', group: 'agents', port: ':8000', desc: 'ThreatIntelAgent: Carian katalog CVE kritikal tempatan.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/threatintel/cve -H "Content-Type: application/json" -d \'{"cveId":"CVE-2024-3400"}\'' },
    { method: 'POST', path: '/api/agents/threatintel/assess', group: 'agents', port: ':8000', desc: 'ThreatIntelAgent: Penilaian postur risiko ekosistem bersepadu.', sample: 'curl -X POST http://127.0.0.1:8000/api/agents/threatintel/assess -H "Content-Type: application/json" -d \'{"indicators":["phishing","T1566"]}\'' },
    { method: 'GET', path: '/api/healer/diagnostics', group: 'core', port: ':8000', desc: 'Menjalankan diagnostik AutoHealer ke atas simetri Wafq, DFRYY, KnowledgeVault & CMID.', sample: 'curl -s http://127.0.0.1:8000/api/healer/diagnostics' },
    { method: 'POST', path: '/api/healer/remediate', group: 'core', port: ':8000', desc: 'Melaksanakan tindakan pemulihan selamat (realign_wafq, flush_entropy, optimize_kb).', sample: 'curl -X POST http://127.0.0.1:8000/api/healer/remediate -H "Content-Type: application/json" -d \'{"actionType":"realign_wafq"}\'' },
    // Teluk Intan C2 Listener (:5000)
    { method: 'GET', path: '/health', group: 'c2', port: ':5000', desc: 'Status kesihatan dan identiti nod OMEGA C2 Telemetry Listener (Teluk Intan Edge).', sample: 'curl -s http://127.0.0.1:5000/health' },
    { method: 'GET', path: '/ready', group: 'c2', port: ':5000', desc: 'Readiness probe mengesahkan artifak pertahanan dan direktori modul boleh dicapai.', sample: 'curl -s http://127.0.0.1:5000/ready' },
    { method: 'GET', path: '/health/detailed', group: 'c2', port: ':5000', desc: 'Diagnostik kesihatan terperinci, semakan integriti artifak, rate-limit dan anti-replay.', sample: 'curl -s http://127.0.0.1:5000/health/detailed' },
    { method: 'GET', path: '/metrics', group: 'c2', port: ':5000', desc: 'Pendedahan metrik masa jalan dalam format teks Prometheus.', sample: 'curl -s http://127.0.0.1:5000/metrics' },
    { method: 'GET', path: '/telemetry/stats', group: 'c2', port: ':5000', desc: 'Statistik operasi telemetri, uptime dan pecahan intent dalam format JSON.', sample: 'curl -s http://127.0.0.1:5000/telemetry/stats' },
    { method: 'POST', path: '/omni-listener', group: 'c2', port: ':5000', desc: 'Penghantar intent autonomi disahkan tandatangan HMAC-SHA256 (X-Sovereign-Signature) dan anti-replay.', sample: 'curl -X POST http://127.0.0.1:5000/omni-listener -H "Content-Type: application/json" -d \'{"module":"docs","intent":"USER_DIRECTIVE","directive":"[DIRECTIVE: RECURSIVE SIMULATION]"}\'' },
  ];

  document.addEventListener('DOMContentLoaded', () => {
    const listEl = document.getElementById('api-endpoint-list');
    const searchEl = document.getElementById('api-search-input');
    const chips = document.querySelectorAll('#api-filter-chips .chip');
    const countEl = document.getElementById('api-count-badge');
    if (!listEl) return;

    let group = 'all';
    let query = '';

    function render() {
      const q = query.trim().toLowerCase();
      const filtered = ENDPOINTS.filter((e) => {
        const gOk = group === 'all' || e.group === group;
        const tOk = !q || e.path.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q) || e.method.toLowerCase().includes(q);
        return gOk && tOk;
      });
      if (countEl) countEl.textContent = `${filtered.length} / ${ENDPOINTS.length} Endpoint`;
      listEl.innerHTML = filtered
        .map(
          (ep, idx) => `
          <article class="card" style="margin-bottom:0.85rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
              <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
                <span class="method-badge method-${ep.method.toLowerCase()}">${esc(ep.method)}</span>
                <code style="font-size:0.95rem;color:#fff;">${esc(ep.path)}</code>
              </div>
              <span class="mono-tag cyan">${esc(ep.port)} • ${esc(ep.group.toUpperCase())}</span>
            </div>
            <p style="margin:0.65rem 0 0.75rem;">${esc(ep.desc)}</p>
            <div class="pre-wrap">
              <pre id="api-cmd-${idx}">${esc(ep.sample)}</pre>
              <button type="button" class="copy-btn" data-api-copy="api-cmd-${idx}">Salin</button>
            </div>
          </article>`
        )
        .join('');

      listEl.querySelectorAll('[data-api-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const target = document.getElementById(btn.getAttribute('data-api-copy'));
          if (!target) return;
          try {
            await navigator.clipboard.writeText(target.textContent.trim());
            btn.textContent = 'Disalin!';
            if (window.TesseraSite) window.TesseraSite.showToast('Arahan API disalin');
            setTimeout(() => { btn.textContent = 'Salin'; }, 1400);
          } catch (_err) {
            if (window.TesseraSite) window.TesseraSite.showToast('Salin secara manual');
          }
        });
      });
    }

    chips.forEach((c) => {
      c.addEventListener('click', () => {
        chips.forEach((x) => x.classList.remove('active'));
        c.classList.add('active');
        group = c.getAttribute('data-api-group') || 'all';
        render();
      });
    });

    if (searchEl) {
      searchEl.addEventListener('input', () => {
        query = searchEl.value;
        render();
      });
    }

    render();
  });
})();
