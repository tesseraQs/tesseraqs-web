# tesseraQs Sovereign Enclave Web Portal (`tesseraqs.cloud-ip.cc`)

Portal awam rasmi, Hab Ketersambungan Langsung, Makmal Hibrid 7-dalam-1, dan Pusat Attestasi bagi ekosistem keselamatan siber berdaulat **tesseraQs v4.0** yang dihoskan melalui GitHub Pages (`CNAME: tesseraqs.cloud-ip.cc`) dengan pematuhan **Air-Gap Web** (sifar pergantungan CDN luaran dan sifar rahsia ditanam dalam kod klien).

## Persekutuan 9 Repositori Ekosistem v4.0

Manifes penemuan rasmi di [`attestation/ecosystem_manifest.json`](attestation/ecosystem_manifest.json) (skema `2026.12-v4.0`) menyelaraskan 9 repositori rasmi dan 7 titik akhir servis:

| Repositori | Peranan Utama |
| --- | --- |
| `tesseraQs/alif-omega-sovereign-v4` | Teras ASGI ALIF OMEGA-SOVEREIGN v4.0 (`:8000 /api/v1/*`), Wafq 369×369, Algebra Hiperkompleks 4D/8D, LWE, Sumpah LTL, Merkle-DAG & Forensik V-77 |
| `tesseraQs/tesseraQs-Sovereign-Ecosystem` | Monorepo bersepadu PLASMA ASGI Core (`:8000 /api/*`), Command Center GUI (`:3000`), Antigravity + Gemini Bridge (`:8010`), Scribe-Go (`:8080`) & OMEGA C2 Edge (`:5000`) |
| `tesseraQs/Antigravity` | Antigravity Android IDE v2.0.0 (Kotlin 2.4, Jetpack Compose, 10 alatan, Slash Commands, Proceed Gate, SSE Bridge) |
| `tesseraQs/The_Great_Scribe` | Enjin Arkib Pengetahuan Berdaulat Go 1.22 (`:8080`), carian leksikal BM25/FTS5 & konteks epistemik L0–L5 |
| `tesseraQs/TesseraQs_Organisation` | Platform Organisasi AI Autonomi QuantumAI Dynamics (100% Go, Multi-Agent DAG, NIST FIPS 203/204 ML-KEM-1024/ML-DSA-87, BNM RMiT / PDPA / Akta 854) |
| `tesseraQs/Omega-Sovereign-Master` | Teras induk kedaulatan kognitif OMEGA-313, HQS-TLS (`X25519-ML-KEM-768`), OSINT teragih & lejar forensik |
| `tesseraQs/TesseraQs_Graphical_User_Interface` | Antara muka grafik telemetri kawanan, WasmForge, gRPC & Model Alpha Layer 2–5 |
| `tesseraQs/TesseraQs_Prompts_Master` | Enjin penjanaan prompt kognitif, 50 modul pementasan (`mod_01..mod_50`) & Lattice/AES-GCM |
| `tesseraQs/tesseraqs-web` | Portal awam Sovereign Enclave (`tesseraqs.cloud-ip.cc`), Hab Ketersambungan Mesh, Makmal 7-dalam-1 & pusat attestasi |

## Hab Ketersambungan Langsung (Live Connectivity Mesh)

Dikuasakan oleh `js/connectivity.js` dan `attestation/ecosystem_manifest.json`:

- **Penemuan Awal Selamat (Sifar Ralat Konsol):** Semasa muatan halaman awam, hanya manifes asal-sama `attestation/ecosystem_manifest.json` dicapai — tiada capaian loopback tanpa arahan pengendali.
- **Imbasan Nod Atas Permintaan:** Pengendali boleh mengimbas 7 servis secara langsung (`enclave-web`, ALIF v4.0 / PLASMA `:8000`, Antigravity Bridge `:8010`, The Great Scribe Go `:8080`, Command Center `:3000`, dan OMEGA C2 Edge `:5000`) dengan lencana status `#nav-mesh-badge` merentasi semua halaman.
- **Storan Minimum & Selamat:** Konfigurasi URL nod disimpan dalam `localStorage` (`tesseraqs_mesh_config_v4`) bersama pilihan bahasa (`tesseraqs_lang`), manakala token `Bearer` pengendali pilihan hanya disimpan dalam `sessionStorage` efemeral (`tesseraqs_bearer_token`) dan tidak pernah dihantar kepada pihak ketiga.
- **Profil Gandingan Android IDE v2.0 & Strim SSE:** Menyokong eksport profil JSON gandingan (`buildPairingProfile()`) dan penstriman SSE berjenis (`thought|content|done|error`) melalui `/api/bridge/stream`.

## Struktur Halaman & Aset

- `index.html` — Portal utama Sovereign Enclave: visualisasi 4D Tesseract, **Hab Ketersambungan Mesh**, **Katalog 16 Modul** ekosistem v4.0 (monorepo, ALIF v4.0, Antigravity Android IDE v2.0, QuantumAI Org, Scribe-Go, OMEGA-313, GUI & Prompts Master), penjelajah paip PLASMA & simetri palindromik `ABCDEFGFEDCBA`, **Makmal Hibrid 7-dalam-1** (live-with-browser-fallback):
  1. Wafq 3×3–369×369, DFRYY & Tensor RDWT
  2. OmegaShield CMID, Zabaniyah Gate & Entropi Shannon
  3. Penyahaktif & Pengekstrak IOC (CyberIntel) + Digest SHA-256
  4. Kalkulator Pematuhan Akta Siber Malaysia (Akta 854, PDPA A1727, Akta 563, Akta 866 & BNM RMiT)
  5. Lejar WORM SHA-256 LuhMahfuz & Kuorum BFT 8-Nod Hamalatul ‘Arsh (`>= 6/8`)
  6. Algebra Hiperkompleks 4D/8D (Kuaternion/Oktonion) & Pengesah Sumpah LTL (`I_sub`, `I_harm`, `I_tot`) / 5 Hukum Mutlak ALIF v4.0
  7. Konsol Terminal Berdaulat, Arkib BM25 Scribe & Strim Antigravity Bridge
- `portal.html` — Portal pembangun, peta port monorepo (`:8000`, `:3000`, `:8010`, `:8080`, `:5000`), integrasi `Antigravity Android IDE v2.0`, CLI `tessera_cli.py`, panduan nod pinggir Termux ARM64, dan pelan hala tuju Fasa 0–10.
- `docs.html` & `openapi.json` — Dokumentasi interaktif **OpenAPI 3.1.0 v4.0.0 (95 laluan)** beserta **Live API Sandbox** merangkumi Public Attestation, PLASMA ASGI Core, Knowledge / Scribe-Go, Governance, Extended Agents, Antigravity Bridge, ALIF OMEGA-SOVEREIGN v4.0 (`/api/v1/*`), dan QuantumAI Organisation.
- `research.html` — 6 kertas ringkas penyelidikan matematik & keselamatan: Geometri Wafq, DFRYY & RDWT, Simetri Palindromik & Bento-Box, CMID & PQC, Algebra Hiperkompleks 4D/8D (`WafqVPU` 9×9 `NVMe_Controller`, `Matrix-114`), serta Kekisi LWE (`RESEARCH_LWE_NOT_FIPS`), Sumpah LTL & Analitik V-77 (`Sakoe-Chiba A-DTW`, `Spearman`, `MAD`).
- `security.html` — Polisi pendedahan kerentanan RFC 9116, pautan `/attestation/ecosystem_manifest.json`, sijil Root CA RSA-4096 (`ca.crt`), pengerasan ASGI ALIF v4.0 (strict loopback CORS, constant-time Bearer token auth, `Content-Security-Policy: script-src 'self'`), dan perlindungan `BudgetConfig` Antigravity Bridge.
- `privacy.html` — Dasar privasi selaras PDPA 2010 [Akta 709], Pindaan 2024 [Akta A1727], penjajaran risiko teknologi BNM RMiT, serta dokumentasi tepat kunci storan pelayar (`tesseraqs_lang`, `tesseraqs_mesh_config_v4`, `tesseraqs_bearer_token`).
- `terms.html` — Terma perkhidmatan, kawalan pembatalan boleh-balik T0–T4 & kuorum BFT `>= 6/8`, 5 Hukum Mutlak ALIF OMEGA-SOVEREIGN v4.0, Sumpah LTL (`I_sub`, `I_harm`, `I_tot`), penjajaran BNM RMiT, dan penafian wajib semakan peguam bertauliah bagi draf forensik / *Notice to Produce* (NTP) tribunal.
- **Aset Attestasi & Pengesahan:** `attestation/ecosystem_manifest.json`, `attestation/security.json`, `attestation/sovereign_consensus.json`, `.well-known/security.txt`, `security.json`, `security.txt`, `ca.crt`, `robots.txt`, `sitemap.xml`, `verify_defense.sh`, `manifest.webmanifest`, `404.html`.

## Pengesahan Langsung

```sh
curl -fsSL https://tesseraqs.cloud-ip.cc/verify_defense.sh | sh
```
