/* ==========================================================================
   tesseraQs Unified API Documentation & Live API Sandbox (docs.html — v4.0)
   Covers: ALIF OMEGA-SOVEREIGN v4.0, PLASMA ASGI, Antigravity Bridge,
   The Great Scribe Go, QuantumAI Organisation, OMEGA C2 & Attestation Mesh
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
    // Public Enclave Discovery & Attestation
    { method: 'GET', path: '/attestation/ecosystem_manifest.json', group: 'attestation', base: 'https://tesseraqs.cloud-ip.cc', port: 'HTTPS :443', desc: 'Manifes persekutuan & penemuan servis bagi kesemua 9 repositori rasmi dan 7 nod runtime ekosistem tesseraQs.', body: '' },
    { method: 'GET', path: '/attestation/sovereign_consensus.json', group: 'attestation', base: 'https://tesseraqs.cloud-ip.cc', port: 'HTTPS :443', desc: 'Rekod konsensus ZKP Teluk Intan Node (CTO, Corporate Secretary & Legal, The Great Scribe).', body: '' },
    { method: 'GET', path: '/attestation/security.json', group: 'attestation', base: 'https://tesseraqs.cloud-ip.cc', port: 'HTTPS :443', desc: 'Manifes pendedahan kerentanan terkoordinasi RFC 9116 dalam format JSON.', body: '' },
    { method: 'GET', path: '/openapi.json', group: 'attestation', base: 'https://tesseraqs.cloud-ip.cc', port: 'HTTPS :443', desc: 'Spesifikasi penuh OpenAPI 3.1.0 v4.0 bersepadu merentas seluruh ekosistem.', body: '' },

    // ALIF OMEGA-SOVEREIGN v4.0 (:8000 /api/v1/*)
    { method: 'GET', path: '/api/v1/status', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Status operasi penuh tanpa rahsia ALIF v4.0: mod PQC, meterai integriti SQLite WAL, m_369, dan kesihatan penyedia.', body: '' },
    { method: 'GET', path: '/api/v1/laws', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Menyenaraikan 5 Undang-Undang Mutlak Ekosistem ALIF OMEGA-SOVEREIGN.', body: '' },
    { method: 'POST', path: '/api/v1/laws/evaluate', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Menilai konteks masa jalan secara deterministik terhadap 5 Undang-Undang Mutlak.', body: '{"context":{"offline_ready":true,"no_hardcoded_secrets":true}}' },
    { method: 'GET', path: '/api/v1/wafq/constant/369', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Mengira pemalar ajaib tepat M_n = n(n²+1)/2 bagi sebarang n ganjil (M_369 = 25,121,889).', body: '' },
    { method: 'POST', path: '/api/v1/wafq/matrix/verify', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Menjana atau mengesahkan simetri matriks Wafq 2D di luar gelung acara.', body: '{"order":9}' },
    { method: 'POST', path: '/api/v1/wafq/hypercomplex/ops', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Operasi tepat Algebra Kuaternion 4D & Oktinion 8D Cayley-Dickson (multiply, conjugate, inverse, chaos_rotate).', body: '{"algebra":"octonion","op":"multiply","a":[1,0.5,-0.25,0.75,0.2,-0.1,0.4,0.3],"b":[0.5,-0.5,0.75,0.25,-0.3,0.2,0.1,-0.4]}' },
    { method: 'POST', path: '/api/v1/wafq/vpu/command', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menghantar muatan arahan ke WafqVPU 9×9 NVMe_Controller berpengesahan HMAC-SHA256.', body: '{"payload":{"cmd":"STATUS"}}' },
    { method: 'POST', path: '/api/v1/wafq/palindrome', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Melaksanakan pengesahan pantulan simetri maju/songsang ABCDEFGFEDCBA (Δ_simetri = 0).', body: '{"payload":{"signal":[1,2,3]},"tolerance":1e-9,"simulate_fault":false}' },
    { method: 'GET', path: '/api/v1/wafq/matrix114', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Memulangkan pendaftaran deterministik 114 lapisan kognitif Matrix-114.', body: '' },
    { method: 'POST', path: '/api/v1/security/tesseraqs', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Imbasan Tembok Api Semantik TesseraQs (norma L2, penolakan NaN/Inf & normalisasi Unicode).', body: '{"data":"Semak integriti mesej"}' },
    { method: 'POST', path: '/api/v1/security/yinyang', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Sintesis rekursif YinyangDialectics dan matriks perdebatan keseimbangan.', body: '{"data":"Analisis postur keselamatan","depth":2,"run_debate":true}' },
    { method: 'POST', path: '/api/v1/security/cmid', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Analisis TriAxisCMID termasuk penyahkodan lapisan terselindung (decoded_layers).', body: '{"text":"Semak status nod tempatan"}' },
    { method: 'POST', path: '/api/v1/security/shield/watermark', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menjana atau mengesahkan tanda air provenance Anti-Training Shield HMAC-SHA256.', body: '{"text":"Dokumen berdaulat","author_id":"tesseraQs"}' },
    { method: 'POST', path: '/api/v1/security/shield/tensor', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Mengenakan gangguan terhad (bounded perturbation PSNR) pada vektor tensor.', body: '{"vector":[0.25,0.5,0.75],"epsilon":0.01}' },
    { method: 'GET', path: '/api/v1/crypto/status', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Melaporkan mod kriptografi sebenar: Ed25519+SHA3-256, ketersediaan ML-DSA-65, dan parameter LWE.', body: '' },
    { method: 'POST', path: '/api/v1/crypto/lwe/roundtrip', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Ujian penyulitan & penyahsulitan kitaran penuh Learning With Errors (LWEMemoryCipher).', body: '{"message":"Ujian kekisi LWE"}' },
    { method: 'POST', path: '/api/v1/crypto/oath/verify', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Mengesahkan jejak peristiwa terhadap invarian LTL Sumpah Kedaulatan (I_sub, I_harm, I_tot).', body: '{"events":[{"action":"READ_STATUS","authorized":true,"harm":0.01}]}' },
    { method: 'GET', path: '/api/v1/ledger/verify', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Mengesahkan hash, pautan induk, dan urutan monotonik lejar Merkle-DAG.', body: '' },
    { method: 'GET', path: '/api/v1/ledger/chain', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Membaca nod peristiwa bertandatangan terkini daripada lejar Merkle-DAG.', body: '' },
    { method: 'POST', path: '/api/v1/ledger/append', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menambah nod peristiwa bertandatangan Ed25519+SHA3-256 ke lejar Merkle-DAG.', body: '{"event_type":"AUDIT_CHECK","payload":{"ok":true}}' },
    { method: 'GET', path: '/api/v1/ledger/receipt', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menjana resit pengesahan SwissCertLand kalis-balik (rollback-resistant).', body: '' },
    { method: 'GET', path: '/api/v1/orchestrator/providers', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Laporan kesihatan penyedia pengkomputeran yang dibenarkan dan status CircuitBreaker.', body: '' },
    { method: 'GET', path: '/api/v1/orchestrator/agy-status', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Status kesediaan integrasi Google Antigravity SDK (v0.1.24) tanpa mendedahkan rahsia.', body: '' },
    { method: 'POST', path: '/api/v1/orchestrator/agy-run', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menyaring (TesseraQs + CMID) dan melaksanakan prompt melalui ALIFAntigravityAgent.', body: '{"prompt":"Ringkaskan status integriti lejar"}' },
    { method: 'POST', path: '/api/v1/orchestrator/jobs', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menghantar kerja DAG bertopologi ke ALIF_SwarmOrchestrator dengan CheckpointStore atomik.', body: '{"tasks":[{"task_id":"t1","title":"Audit","description":"Semak Wafq","depends_on":[]}],"run_immediately":true}' },
    { method: 'GET', path: '/api/v1/evolution/evaluate', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (Bearer)', desc: 'Menilai struktur AST kod sumber dan skor kebajikan komposit (Virtue Score 1.0000).', body: '' },
    { method: 'POST', path: '/api/v1/forensics/contradictions', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Mengesan percanggahan masa Yin-Yang antara log akses sistem dengan log komunikasi.', body: '{"access_logs":[],"email_logs":[],"tolerance_minutes":15}' },
    { method: 'POST', path: '/api/v1/forensics/collusion', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Analisis kekuatan nod, kitaran dan tepi berwajaran tinggi dalam graf pakatan OMEGA_COLLUSION_V77.', body: '{"graph":{"edges":[["A","B",0.9]]}}' },
    { method: 'POST', path: '/api/v1/v77/dtw', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Pengiraan Adaptive Dynamic Time Warping (A-DTW) berkekangan Sakoe-Chiba.', body: '{"series_a":[1,2,3,2,1],"series_b":[1,2,2.8,2,1],"window_ratio":0.25}' },
    { method: 'POST', path: '/api/v1/v77/spikes', group: 'alif-v4', base: 'http://127.0.0.1:8000', port: ':8000 (ALIF v4)', desc: 'Mengesan lonjakan anomali numerik menggunakan Median Absolute Deviation (MAD).', body: '{"series":[10,10.2,9.9,10.1,42.0,10.0],"z_threshold":3.5}' },

    // Antigravity Bridge (:8010)
    { method: 'GET', path: '/api/health', group: 'bridge', base: 'http://127.0.0.1:8010', port: ':8010 (Bridge)', desc: 'Probe kesihatan Antigravity Bridge: keserasian Android IDE v2.0, konfigurasi BudgetConfig & senarai 8 alatan.', body: '' },
    { method: 'POST', path: '/api/bridge/stream', group: 'bridge', base: 'http://127.0.0.1:8010', port: ':8010 (SSE)', desc: 'Penstriman SSE bertaip (thought, content, done, error) bagi Google Antigravity SDK & Gemini 2.5 (Desktop & Android v2.0).', body: '{"prompt":"Analisis pematuhan Akta 854","autonomous":true,"mode":"fast"}' },

    // PLASMA ASGI Core (:8000)
    { method: 'GET', path: '/api/health', group: 'core', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Status kesihatan sistem PLASMA/ASGI, kiraan KnowledgeVault, kesediaan SDK Gemini dan pengesahan integriti lejar.', body: '' },
    { method: 'GET', path: '/api/ledger/verify', group: 'core', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Mengesahkan keseluruhan rantai hash SHA-256 LuhMahfuz dari blok Genesis serta memulangkan kaunter Raqib/Atid.', body: '' },
    { method: 'POST', path: '/api/orchestrate', group: 'core', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Melaksanakan paip penuh PLASMA: ZabaniyahGate -> CMID -> T0-T4 -> DFRYY/Wafq RDWT -> KnowledgeVault -> Meterai LuhMahfuz.', body: '{"prompt":"Nilaikan keselamatan nod","order":369}' },
    { method: 'POST', path: '/api/orchestrate/stream', group: 'core', base: 'http://127.0.0.1:8000', port: ':8000 (SSE)', desc: 'Penstriman Server-Sent Events (SSE) bagi setiap peringkat paip PLASMA secara masa nyata.', body: '{"prompt":"Analisis Wafq 9x9","order":9}' },
    { method: 'POST', path: '/api/wafq/compute', group: 'core', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menjana matriks Wafq (3x3 hingga 369x369) dan mengira tenaga tensor RDWT serta entropi taburan.', body: '{"order":369,"stateVector":[0.85,-0.12,0.44]}' },
    { method: 'POST', path: '/api/security/cmid', group: 'defense', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Penilaian manipulasi kognitif tiga-paksi CMID (PSY, NESTED, ASYM) serta pemeriksaan ZabaniyahGate.', body: '{"prompt":"Semak input ini"}' },
    { method: 'POST', path: '/api/threat/evaluate', group: 'defense', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menghasilkan rekod keputusan boleh-balik T0-T4 memisahkan pemerhatian (occurrence), impak, dan atribusi.', body: '{"subjectId":"node-01","prompt":"ujian","impact":"medium"}' },
    { method: 'POST', path: '/api/intel/analyze', group: 'defense', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Mengekstrak dan mendefang IOC selamat (URL, IPv4, SHA-256, e-mel) daripada laporan insiden siber.', body: '{"reportText":"Phishing OTP di https://contoh.invalid/tac"}' },

    // Malaysian Legal, Governance & Provenance
    { method: 'POST', path: '/api/legal/assess', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Memetakan kewajipan Akta 854 (NCII & CSSP), PDPA Akta A1727 (s.12A/12B), Akta 563 dan Akta 866.', body: '{"isNciiEntity":true,"nciiSector":"Tenaga","personalDataAffected":true,"affectedSubjectsCount":1500}' },
    { method: 'POST', path: '/api/incidents/package', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Membina pakej insiden forensik dan kesiapsiagaan laporan berkanun NC4S/JPDP/PDRM.', body: '{"subjectId":"inc-01","reportText":"Akses tanpa izin"}' },
    { method: 'POST', path: '/api/incidents/notify', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menghantar notifikasi insiden Akta 854 (<= 6 jam) melalui webhook/e-mel dan menambat resit ke LuhMahfuz.', body: '{"incidentId":"inc-01","severity":"T4"}' },
    { method: 'GET', path: '/api/incidents/notify/log', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Log audit penghantaran notifikasi insiden terdahulu.', body: '' },
    { method: 'POST', path: '/api/provenance/register', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Mendaftar artifak baca-sahaja dengan digest SHA-256, imbasan kuarantin statik dan label L0-L5.', body: '{"label":"log.txt","content":"sampel log","epistemicLevel":"L1"}' },
    { method: 'GET', path: '/api/provenance/artifacts', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menyenaraikan manifes artifak yang didaftarkan dalam storan bukti.', body: '' },
    { method: 'POST', path: '/api/provenance/verify', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Mengesahkan integriti artifak terhadap manifes SHA-256 termeterai secara bebas.', body: '{"artifactId":"art-sample","content":"sampel log"}' },
    { method: 'GET', path: '/api/governance/decisions', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Mendapatkan garis masa keputusan WORM dan status terkini subjek.', body: '' },
    { method: 'POST', path: '/api/governance/revoke', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Pembatalan kekal tertakluk kepada dwi-kelulusan (>= 2 pelulus), bukti sah dan kuorum BFT >= 6/8.', body: '{"subjectId":"sub-1","approvers":["op-a","op-b"],"evidenceRefs":["ev-1"]}' },
    { method: 'POST', path: '/api/governance/appeal', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Mengemukakan rayuan dan bukti balas secara append-only (APPEALED / RESTORED).', body: '{"subjectId":"sub-1","appealReference":"APPEAL-1","counterEvidence":["log-ok"],"restore":true}' },
    { method: 'POST', path: '/api/quorum/evaluate', group: 'governance', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menilai vektor undi 8-nod BFT Hamalatul Arsh (ambang minimum 6/8).', body: '{"votes":[true,true,true,true,true,true,false,true]}' },

    // The Great Scribe Go (:8080) & KnowledgeVault
    { method: 'GET', path: '/healthz', group: 'knowledge', base: 'http://127.0.0.1:8080', port: ':8080 (Scribe-Go)', desc: 'Probe kesihatan pelayan Go The Great Scribe dan kiraan dokumen arkib dimuatkan.', body: '' },
    { method: 'GET', path: '/v1/knowledge/search?q=Wafq&limit=5', group: 'knowledge', base: 'http://127.0.0.1:8080', port: ':8080 / :8000', desc: 'Carian leksikal BM25/FTS5 dalam arkib The Great Scribe dengan pemeliharaan tag L0-L5.', body: '' },
    { method: 'GET', path: '/v1/knowledge/context?q=Protokol+Omega', group: 'knowledge', base: 'http://127.0.0.1:8080', port: ':8080 / :8010', desc: 'Membekalkan pakej konteks terhad bersumber untuk Gemini & Antigravity Bridge tanpa mendedahkan rahsia.', body: '' },
    { method: 'GET', path: '/api/knowledge', group: 'knowledge', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menyenaraikan entri KnowledgeVault FTS5 tempatan.', body: '' },
    { method: 'POST', path: '/api/knowledge', group: 'knowledge', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menambah entri pengetahuan berlabel epistemik L0-L5 ke KnowledgeVault.', body: '{"title":"Nota Wafq","content":"M9=369","epistemicLevel":"L2"}' },

    // Extended Agents & QuantumAI Organisation
    { method: 'POST', path: '/api/agents/run', group: 'agents', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'Menjalankan kawanan ejen autonomi berbilang peranan dengan had giliran terkawal.', body: '{"goal":"Audit log perimeter","order":33,"maxTurns":4}' },
    { method: 'POST', path: '/api/agents/forensic/timeline', group: 'agents', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'ForensicAgent: Menyusun garis masa peristiwa dan mengesan jurang masa mencurigakan (>1j / >24j).', body: '{"events":[{"timestamp":"2026-12-01T01:00:00Z","description":"Login"}]}' },
    { method: 'POST', path: '/api/agents/forensic/verify', group: 'agents', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'ForensicAgent: Semakan integriti SHA-256 baca-sahaja (LULUS / GAGAL).', body: '{"filename":"cfg.json","content":"{}"}' },
    { method: 'POST', path: '/api/agents/osint/domain', group: 'agents', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'OSINTAgent: Analisis heuristik domain dan pengesanan corak pancingan.', body: '{"domain":"example.invalid"}' },
    { method: 'POST', path: '/api/agents/threatintel/ttp', group: 'agents', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'ThreatIntelAgent: Carian katalog TTP MITRE ATT&CK tempatan.', body: '{"query":"T1566"}' },
    { method: 'POST', path: '/api/agents/threatintel/cve', group: 'agents', base: 'http://127.0.0.1:8000', port: ':8000 (PLASMA)', desc: 'ThreatIntelAgent: Carian katalog CVE kritikal tempatan (tidak sensitif huruf besar/kecil).', body: '{"cveId":"CVE-2024-3400"}' },
    { method: 'POST', path: '/api/v1/agi/dag/execute', group: 'agents', base: 'http://127.0.0.1:8090', port: 'QuantumAI Go', desc: 'QuantumAI Organisation: Perancangan & pelaksanaan selari DAG AGI dengan pengesanan kitaran dependency.', body: '{"goal":"Audit PQC ML-KEM-1024"}' },
    { method: 'POST', path: '/api/v1/agi/risk/assess', group: 'agents', base: 'http://127.0.0.1:8090', port: 'QuantumAI Go', desc: 'QuantumAI Organisation: Penilaian risiko multi-horizon 1, 3, dan 5 tahun (kewangan, teknikal & PQC).', body: '{"horizon_years":[1,3,5]}' },

    // Teluk Intan OMEGA C2 (:5000)
    { method: 'GET', path: '/health', group: 'c2', base: 'http://127.0.0.1:5000', port: ':5000 (C2 Edge)', desc: 'Status kesihatan dan identiti nod OMEGA C2 Telemetry Listener (Teluk Intan Edge).', body: '' },
    { method: 'GET', path: '/ready', group: 'c2', base: 'http://127.0.0.1:5000', port: ':5000 (C2 Edge)', desc: 'Readiness probe mengesahkan artifak pertahanan dan direktori modul boleh dicapai.', body: '' },
    { method: 'GET', path: '/metrics', group: 'c2', base: 'http://127.0.0.1:5000', port: ':5000 (C2 Edge)', desc: 'Pendedahan metrik masa jalan dalam format teks Prometheus.', body: '' },
    { method: 'POST', path: '/omni-listener', group: 'c2', base: 'http://127.0.0.1:5000', port: ':5000 (C2 Edge)', desc: 'Penghantar intent autonomi disahkan tandatangan HMAC-SHA256 (X-Sovereign-Signature) dan anti-replay.', body: '{"module":"docs","intent":"USER_DIRECTIVE","directive":"[DIRECTIVE: RECURSIVE SIMULATION]"}' },
  ];

  function buildCurl(ep) {
    if (ep.method === 'GET') {
      return `curl -s "${ep.base}${ep.path}"`;
    }
    return `curl -X ${ep.method} "${ep.base}${ep.path}" -H "Content-Type: application/json" -d '${ep.body || '{}'}'`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const listEl = document.getElementById('api-endpoint-list');
    const searchEl = document.getElementById('api-search-input');
    const chips = document.querySelectorAll('#api-filter-chips .chip');
    const countEl = document.getElementById('api-count-badge');

    // Live Sandbox controls
    const sbBase = document.getElementById('sb-base-url');
    const sbMethod = document.getElementById('sb-method');
    const sbPath = document.getElementById('sb-path');
    const sbToken = document.getElementById('sb-token');
    const sbBody = document.getElementById('sb-body');
    const sbSendBtn = document.getElementById('sb-send-btn');
    const sbOut = document.getElementById('sb-output');

    if (!listEl) return;

    let group = 'all';
    let query = '';

    function render() {
      const q = query.trim().toLowerCase();
      const filtered = ENDPOINTS.filter((e) => {
        const gOk = group === 'all' || e.group === group;
        const tOk =
          !q ||
          e.path.toLowerCase().includes(q) ||
          e.desc.toLowerCase().includes(q) ||
          e.method.toLowerCase().includes(q) ||
          e.port.toLowerCase().includes(q);
        return gOk && tOk;
      });
      if (countEl) countEl.textContent = `${filtered.length} / ${ENDPOINTS.length} Endpoint Utama (95 dalam openapi.json)`;
      if (!filtered.length) {
        listEl.innerHTML = `<article class="card holo-card" style="text-align:center;"><span class="mono-tag amber">TIADA PADANAN</span><p style="margin:0.55rem 0 0;">Tiada endpoint sepadan dengan carian atau penapis semasa. Cuba kosongkan carian atau pilih <strong>Semua</strong>.</p></article>`;
        return;
      }
      listEl.innerHTML = filtered
        .map((ep, idx) => {
          const curlStr = buildCurl(ep);
          return `
          <article class="card holo-card" style="margin-bottom:0.85rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.6rem;">
              <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
                <span class="method-badge method-${ep.method.toLowerCase()}">${esc(ep.method)}</span>
                <code style="font-size:0.95rem;color:#fff;">${esc(ep.path)}</code>
              </div>
              <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
                <span class="mono-tag cyan">${esc(ep.port)}</span>
                <button type="button" class="btn btn-sm btn-secondary" data-load-sb="${idx}">Muat ke Penguji</button>
              </div>
            </div>
            <p style="margin:0.65rem 0 0.75rem;">${esc(ep.desc)}</p>
            <div class="pre-wrap">
              <pre id="api-cmd-${idx}">${esc(curlStr)}</pre>
              <button type="button" class="copy-btn" data-api-copy="api-cmd-${idx}">Salin</button>
            </div>
          </article>`;
        })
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

      listEl.querySelectorAll('[data-load-sb]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ep = filtered[Number(btn.getAttribute('data-load-sb'))];
          if (!ep) return;
          if (sbBase) sbBase.value = ep.base;
          if (sbMethod) sbMethod.value = ep.method;
          if (sbPath) sbPath.value = ep.path;
          if (sbBody) sbBody.value = ep.body || '';
          const box = document.getElementById('api-live-sandbox');
          if (box) box.scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    if (sbSendBtn && sbOut) {
      sbSendBtn.addEventListener('click', async () => {
        const base = (sbBase ? sbBase.value.trim() : 'https://tesseraqs.cloud-ip.cc').replace(/\/+$/, '');
        const method = sbMethod ? sbMethod.value : 'GET';
        const path = sbPath && sbPath.value.trim().startsWith('/') ? sbPath.value.trim() : '/' + (sbPath ? sbPath.value.trim() : '');
        const tok = sbToken ? sbToken.value.trim() : '';
        const rawBody = sbBody ? sbBody.value.trim() : '';

        sbOut.textContent = `Menghantar ${method} ${base}${path} ...`;
        const headers = {};
        if (tok) headers.Authorization = 'Bearer ' + tok;
        const opts = { method, headers, cache: 'no-store' };
        if (method !== 'GET' && method !== 'HEAD' && rawBody) {
          headers['Content-Type'] = 'application/json';
          opts.body = rawBody;
        }
        const t0 = performance.now();
        try {
          const resp = await fetch(base + path, opts);
          const ms = Math.round(performance.now() - t0);
          const text = await resp.text();
          let formatted = text;
          try {
            formatted = JSON.stringify(JSON.parse(text), null, 2);
          } catch (_e) {
            // keep text
          }
          sbOut.textContent = `HTTP ${resp.status} (${ms}ms) — ${base}${path}\n\n${formatted}`;
        } catch (err) {
          const ms = Math.round(performance.now() - t0);
          sbOut.textContent =
            `Tidak dapat menghubungi ${base}${path} (${ms}ms): ${err.message}\n` +
            `Nota: Pastikan perkhidmatan tempatan aktif dan membenarkan CORS pelayar (atau uji endpoint awam https://tesseraqs.cloud-ip.cc).`;
        }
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
