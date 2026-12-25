/* ==========================================================================
   tesseraQs Ecosystem Live Connectivity Mesh & Bridge Connector
   Connects https://tesseraqs.cloud-ip.cc seamlessly to:
   - Public Enclave Attestation Mesh (same-origin HTTPS, always active)
   - ALIF OMEGA-SOVEREIGN v4.0 ASGI Gateway (:8000 / custom gateway)
   - PLASMA ASGI Sovereign Core (:8000 / custom gateway)
   - Antigravity + Gemini Hybrid Bridge (:8010 / Android IDE v2.0 SSE)
   - The Great Scribe Go Knowledge API (:8080)
   - Teluk Intan OMEGA C2 Edge Listener (:5000)
   - React Command Center GUI (:3000)
   IMPORTANT: Loopback/custom node probes run ONLY on explicit operator action
   so normal public page loads produce ZERO console or network errors.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'tesseraqs_mesh_config_v4';
  const TOKEN_SESSION_KEY = 'tesseraqs_bearer_token';

  const DEFAULT_CONFIG = {
    coreUrl: 'http://127.0.0.1:8000',
    bridgeUrl: 'http://127.0.0.1:8010',
    scribeUrl: 'http://127.0.0.1:8080',
    uiUrl: 'http://127.0.0.1:3000',
    c2Url: 'http://127.0.0.1:5000',
  };

  function cleanUrl(u, fallback) {
    const raw = String(u || fallback || '').trim().replace(/\/+$/, '');
    if (!raw) return fallback;
    if (!/^https?:\/\//i.test(raw)) return fallback;
    return raw;
  }

  function loadConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        coreUrl: cleanUrl(saved.coreUrl, DEFAULT_CONFIG.coreUrl),
        bridgeUrl: cleanUrl(saved.bridgeUrl, DEFAULT_CONFIG.bridgeUrl),
        scribeUrl: cleanUrl(saved.scribeUrl, DEFAULT_CONFIG.scribeUrl),
        uiUrl: cleanUrl(saved.uiUrl, DEFAULT_CONFIG.uiUrl),
        c2Url: cleanUrl(saved.c2Url, DEFAULT_CONFIG.c2Url),
      };
    } catch (_err) {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig(next) {
    const merged = { ...loadConfig(), ...next };
    merged.coreUrl = cleanUrl(merged.coreUrl, DEFAULT_CONFIG.coreUrl);
    merged.bridgeUrl = cleanUrl(merged.bridgeUrl, DEFAULT_CONFIG.bridgeUrl);
    merged.scribeUrl = cleanUrl(merged.scribeUrl, DEFAULT_CONFIG.scribeUrl);
    merged.uiUrl = cleanUrl(merged.uiUrl, DEFAULT_CONFIG.uiUrl);
    merged.c2Url = cleanUrl(merged.c2Url, DEFAULT_CONFIG.c2Url);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (_err) {
      // ignore storage quota errors
    }
    state.config = merged;
    return merged;
  }

  function getBearerToken() {
    try {
      return sessionStorage.getItem(TOKEN_SESSION_KEY) || '';
    } catch (_err) {
      return '';
    }
  }

  function setBearerToken(tok) {
    try {
      const clean = String(tok || '').trim();
      if (clean) sessionStorage.setItem(TOKEN_SESSION_KEY, clean);
      else sessionStorage.removeItem(TOKEN_SESSION_KEY);
    } catch (_err) {
      // ignore
    }
  }

  const state = {
    config: loadConfig(),
    manifest: null,
    nodes: {
      enclave: { id: 'enclave', name: 'Sovereign Enclave Web', status: 'checking', latencyMs: null, detail: 'tesseraqs.cloud-ip.cc' },
      core: { id: 'core', name: 'ALIF v4.0 / PLASMA ASGI (:8000)', status: 'standby', engine: null, latencyMs: null, detail: 'Klik Imbas Nod untuk menyambung' },
      bridge: { id: 'bridge', name: 'Antigravity Bridge (:8010)', status: 'standby', latencyMs: null, detail: 'Serasi Android IDE v2.0 & SSE' },
      scribe: { id: 'scribe', name: 'The Great Scribe Go (:8080)', status: 'standby', latencyMs: null, detail: 'Carian BM25 & Konteks L0–L5' },
      c2: { id: 'c2', name: 'OMEGA C2 Edge (:5000)', status: 'standby', latencyMs: null, detail: 'Telemetri Teluk Intan Node' },
      ui: { id: 'ui', name: 'Command Center GUI (:3000)', status: 'standby', latencyMs: null, detail: 'React + Vite + Tailwind Console' },
    },
  };

  function emitUpdate() {
    updateNavIndicator();
    document.dispatchEvent(new CustomEvent('tessera:connectivity-updated', { detail: state }));
  }

  function updateNavIndicator() {
    const badge = document.getElementById('nav-mesh-badge');
    if (!badge) return;
    const liveLocalCount = ['core', 'bridge', 'scribe', 'c2'].filter((k) => state.nodes[k].status === 'online').length;
    if (liveLocalCount > 0) {
      badge.innerHTML = `<span class="node-dot online"></span><span>MESH: ${liveLocalCount + 1} NOD AKTIF</span>`;
    } else if (state.nodes.enclave.status === 'online') {
      badge.innerHTML = `<span class="node-dot online"></span><span class="conn-label-full">ENCLAVE</span><span>AKTIF</span>`;
    }
  }

  async function timedFetch(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs || 2200);
    const t0 = performance.now();
    try {
      const headers = Object.assign({}, (options && options.headers) || {});
      const tok = getBearerToken();
      if (tok && !headers.Authorization) {
        headers.Authorization = 'Bearer ' + tok;
      }
      const resp = await fetch(url, Object.assign({}, options, { headers, signal: controller.signal, cache: 'no-store' }));
      clearTimeout(timer);
      const ms = Math.round(performance.now() - t0);
      const ct = resp.headers.get('content-type') || '';
      let data = null;
      if (ct.includes('application/json')) {
        data = await resp.json();
      } else {
        data = await resp.text();
      }
      return { ok: resp.ok, status: resp.status, latencyMs: ms, data };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, status: 0, latencyMs: Math.round(performance.now() - t0), error: err && err.message ? err.message : 'Unreachable' };
    }
  }

  async function loadPublicManifest() {
    const res = await timedFetch('attestation/ecosystem_manifest.json', { method: 'GET' }, 4000);
    if (res.ok && res.data && typeof res.data === 'object') {
      state.manifest = res.data;
      state.nodes.enclave = {
        id: 'enclave',
        name: 'Sovereign Enclave Web',
        status: 'online',
        latencyMs: res.latencyMs,
        detail: `${(res.data.repositories || []).length} Repositori • Skema ${res.data.schema_version || 'v4.0'}`,
      };
    } else {
      state.nodes.enclave.status = 'online';
      state.nodes.enclave.detail = 'Portal Statik Aktif';
    }
    emitUpdate();
    return state.manifest;
  }

  async function probeAllNodes() {
    const cfg = state.config;

    // 1. Probe :8000 (PLASMA /api/health first, then ALIF v4.0 /health)
    const plasmaRes = await timedFetch(cfg.coreUrl + '/api/health', { method: 'GET' }, 2000);
    if (plasmaRes.ok && plasmaRes.data && typeof plasmaRes.data === 'object') {
      state.nodes.core = {
        id: 'core',
        name: 'PLASMA ASGI Core (:8000)',
        status: 'online',
        engine: 'plasma',
        latencyMs: plasmaRes.latencyMs,
        detail: `ONLINE (${plasmaRes.latencyMs}ms) • Model: ${plasmaRes.data.plasma_model || 'PLASMA Local'}`,
        meta: plasmaRes.data,
      };
    } else {
      const alifRes = await timedFetch(cfg.coreUrl + '/health', { method: 'GET' }, 2000);
      if (alifRes.ok && alifRes.data && typeof alifRes.data === 'object') {
        state.nodes.core = {
          id: 'core',
          name: 'ALIF OMEGA-SOVEREIGN v4.0 (:8000)',
          status: 'online',
          engine: 'alif-v4',
          latencyMs: alifRes.latencyMs,
          detail: `ONLINE (${alifRes.latencyMs}ms) • v${alifRes.data.version || '4.0.0'}`,
          meta: alifRes.data,
        };
      } else {
        state.nodes.core = {
          id: 'core',
          name: 'ALIF v4.0 / PLASMA (:8000)',
          status: 'offline',
          engine: null,
          latencyMs: null,
          detail: 'Tidak aktif atau CORS Loopback ketat — Fallback Pelayar Aktif',
        };
      }
    }

    // 2. Probe :8010 Antigravity Bridge
    const bridgeRes = await timedFetch(cfg.bridgeUrl + '/api/health', { method: 'GET' }, 2000);
    if (bridgeRes.ok && bridgeRes.data && typeof bridgeRes.data === 'object') {
      const model = (bridgeRes.data.config && bridgeRes.data.config.model) || 'gemini-2.5-flash';
      state.nodes.bridge = {
        id: 'bridge',
        name: 'Antigravity Bridge (:8010)',
        status: 'online',
        latencyMs: bridgeRes.latencyMs,
        detail: `ONLINE (${bridgeRes.latencyMs}ms) • ${model} • Android v2.0 Ready`,
        meta: bridgeRes.data,
      };
    } else {
      state.nodes.bridge = {
        id: 'bridge',
        name: 'Antigravity Bridge (:8010)',
        status: 'offline',
        latencyMs: null,
        detail: 'Tidak aktif — Jalankan start_ecosystem.ps1 -WithBridge',
      };
    }

    // 3. Probe :8080 The Great Scribe Go
    const scribeRes = await timedFetch(cfg.scribeUrl + '/healthz', { method: 'GET' }, 1800);
    if (scribeRes.ok) {
      state.nodes.scribe = {
        id: 'scribe',
        name: 'The Great Scribe Go (:8080)',
        status: 'online',
        latencyMs: scribeRes.latencyMs,
        detail: `ONLINE (${scribeRes.latencyMs}ms) • Indeks BM25 Aktif`,
        meta: scribeRes.data,
      };
    } else {
      state.nodes.scribe = {
        id: 'scribe',
        name: 'The Great Scribe Go (:8080)',
        status: 'offline',
        latencyMs: null,
        detail: 'Tidak aktif — Arkib BM25 Pelayar Aktif',
      };
    }

    // 4. Probe :5000 OMEGA C2 Edge Listener
    const c2Res = await timedFetch(cfg.c2Url + '/health', { method: 'GET' }, 1800);
    if (c2Res.ok) {
      state.nodes.c2 = {
        id: 'c2',
        name: 'OMEGA C2 Edge (:5000)',
        status: 'online',
        latencyMs: c2Res.latencyMs,
        detail: `ONLINE (${c2Res.latencyMs}ms) • Teluk Intan Telemetry`,
        meta: c2Res.data,
      };
    } else {
      state.nodes.c2 = {
        id: 'c2',
        name: 'OMEGA C2 Edge (:5000)',
        status: 'offline',
        latencyMs: null,
        detail: 'Tidak aktif — Jalankan python3 c2_listener.py',
      };
    }

    // 5. Command Center UI (:3000) status hint
    state.nodes.ui = {
      id: 'ui',
      name: 'Command Center GUI (:3000)',
      status: state.nodes.core.status === 'online' ? 'online' : 'standby',
      latencyMs: null,
      detail: cfg.uiUrl,
    };

    emitUpdate();
    return state.nodes;
  }

  async function queryLiveOrFallback(kind, payload) {
    const cfg = state.config;
    // Only call live endpoints if operator has probed and node is online
    if (kind === 'wafq' && state.nodes.core.status === 'online' && state.nodes.core.engine === 'plasma') {
      const r = await timedFetch(
        cfg.coreUrl + '/api/wafq/compute',
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
        2500
      );
      if (r.ok && r.data && r.data.tensor) return { live: true, source: 'PLASMA :8000', data: r.data.tensor };
    }
    if (kind === 'cmid' && state.nodes.core.status === 'online') {
      const path = state.nodes.core.engine === 'alif-v4' ? '/api/v1/security/cmid' : '/api/security/cmid';
      const body = state.nodes.core.engine === 'alif-v4' ? { text: payload.prompt } : { prompt: payload.prompt };
      const r = await timedFetch(
        cfg.coreUrl + path,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
        2500
      );
      if (r.ok && r.data) return { live: true, source: state.nodes.core.name, data: r.data };
    }
    if (kind === 'intel' && state.nodes.core.status === 'online' && state.nodes.core.engine === 'plasma') {
      const r = await timedFetch(
        cfg.coreUrl + '/api/intel/analyze',
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
        2500
      );
      if (r.ok && r.data && r.data.intel) return { live: true, source: 'PLASMA :8000', data: r.data.intel };
    }
    if (kind === 'knowledge') {
      const q = encodeURIComponent(payload.q || '');
      if (state.nodes.scribe.status === 'online') {
        const r = await timedFetch(`${cfg.scribeUrl}/v1/knowledge/context?q=${q}&limit=5`, { method: 'GET' }, 2500);
        if (r.ok && r.data && Array.isArray(r.data.sources)) return { live: true, source: 'Scribe-Go :8080', sources: r.data.sources };
      }
      if (state.nodes.bridge.status === 'online') {
        const r = await timedFetch(`${cfg.bridgeUrl}/v1/knowledge/context?q=${q}&limit=5`, { method: 'GET' }, 2500);
        if (r.ok && r.data && Array.isArray(r.data.sources)) return { live: true, source: 'Antigravity Bridge :8010', sources: r.data.sources };
      }
      if (state.nodes.core.status === 'online' && state.nodes.core.engine === 'plasma') {
        const r = await timedFetch(`${cfg.coreUrl}/v1/knowledge/context?q=${q}&limit=5`, { method: 'GET' }, 2500);
        if (r.ok && r.data && Array.isArray(r.data.sources)) return { live: true, source: 'PLASMA :8000', sources: r.data.sources };
      }
    }
    return { live: false, source: 'Enjin Pelayar Tempatan (Offline-Safe)' };
  }

  async function streamBridgePrompt(prompt, autonomous, onEvent) {
    const cfg = state.config;
    const resp = await fetch(cfg.bridgeUrl + '/api/bridge/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, autonomous: Boolean(autonomous), mode: 'fast' }),
    });
    if (!resp.ok || !resp.body) {
      const txt = await resp.text();
      throw new Error(`HTTP ${resp.status}: ${txt}`);
    }
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';
      parts.forEach((chunk) => {
        const line = chunk.trim();
        if (line.startsWith('data:')) {
          try {
            const evt = JSON.parse(line.slice(5).trim());
            onEvent(evt);
          } catch (_e) {
            // ignore partial line
          }
        }
      });
    }
  }

  function buildPairingProfile() {
    const cfg = state.config;
    return {
      ecosystem: 'tesseraQs Sovereign Ecosystem v4.0',
      portal_url: 'https://tesseraqs.cloud-ip.cc',
      manifest_url: 'https://tesseraqs.cloud-ip.cc/attestation/ecosystem_manifest.json',
      openapi_url: 'https://tesseraqs.cloud-ip.cc/openapi.json',
      root_ca_url: 'https://tesseraqs.cloud-ip.cc/ca.crt',
      endpoints: {
        alif_or_plasma_core: cfg.coreUrl,
        antigravity_bridge: cfg.bridgeUrl,
        antigravity_sse_stream: cfg.bridgeUrl + '/api/bridge/stream',
        great_scribe_context: cfg.scribeUrl + '/v1/knowledge/context',
        command_center_gui: cfg.uiUrl,
        omega_c2_listener: cfg.c2Url + '/omni-listener',
      },
      android_ide_v2: {
        compatible: true,
        bridge_health_probe: cfg.bridgeUrl + '/api/health',
        stream_protocol: 'typed-sse (thought|content|done|error)',
      },
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadPublicManifest();
  });

  global.TesseraConnectivity = {
    getState: () => state,
    loadConfig,
    saveConfig,
    getBearerToken,
    setBearerToken,
    timedFetch,
    loadPublicManifest,
    probeAllNodes,
    queryLiveOrFallback,
    streamBridgePrompt,
    buildPairingProfile,
  };
})(window);
