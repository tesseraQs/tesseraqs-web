'use strict';

import { WafqRDWTClient, renderRDWTEnergyRing } from './wafq-worker-client.js';

const PRESET_ORDERS = [3, 9, 27, 81, 369];

function mountLabUI(host) {
  let root = document.getElementById('omega-wafq-worker-panel');
  if (root) return root;

  root = document.createElement('div');
  root.id = 'omega-wafq-worker-panel';
  root.style.cssText = [
    'margin-top:1rem',
    'padding:1rem',
    'border:1px solid rgba(0,240,255,0.35)',
    'border-radius:12px',
    'background:rgba(6,10,20,0.88)',
    'box-shadow:0 0 20px rgba(0,240,255,0.12)',
    'color:#e6f7ff',
    'font-family:ui-monospace,SFMono-Regular,Menlo,monospace',
  ].join(';');

  root.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
      <strong style="color:#00f0ff;letter-spacing:0.06em;">⚡ ENJIN WEB WORKER WAFQ × RDWT (ZERO-BLOCKING)</strong>
      <span id="wafq-worker-status" style="font-size:0.8rem;color:#ff3b8b;">SEDIA</span>
    </div>
    <div id="wafq-preset-bar" style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
      ${PRESET_ORDERS.map(
        (n) =>
          `<button type="button" class="wafq-preset-btn" data-order="${n}" style="padding:0.4rem 0.75rem;border:1px solid #00f0ff;background:#091324;color:#00f0ff;border-radius:8px;cursor:pointer;">${n}×${n}</button>`
      ).join('')}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;align-items:center;">
      <div>
        <canvas id="rdwt-energy-ring-canvas" style="width:100%;height:240px;display:block;border:1px solid rgba(255,59,139,0.3);border-radius:10px;background:#040711;"></canvas>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;font-size:0.82rem;">
        <div id="wafq-worker-metrics" style="padding:0.65rem;border-radius:8px;background:#081020;border:1px solid rgba(0,240,255,0.2);line-height:1.5;">
          Pilih tertib Wafq (cth. 369×369) untuk mengira tensor RDWT.
        </div>
        <div id="wafq-slice-grid" style="display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:2px;font-size:0.68rem;text-align:center;"></div>
      </div>
    </div>
  `;

  host.appendChild(root);
  return root;
}

function renderSliceGrid(container, slice, sliceSize) {
  container.style.gridTemplateColumns = `repeat(${sliceSize}, minmax(0, 1fr))`;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < slice.length; i++) {
    const cell = document.createElement('div');
    cell.textContent = String(slice[i]);
    cell.style.cssText =
      'padding:3px 2px;background:#0b172c;border:1px solid rgba(0,240,255,0.18);border-radius:4px;color:#bfefff;';
    frag.appendChild(cell);
  }
  container.replaceChildren(frag);
}

function initWafqLabBridge() {
  const host =
    document.querySelector('#makmal') ||
    document.querySelector('[data-section="makmal"]') ||
    document.body;
  if (!host) return;

  const panel = mountLabUI(host);
  const statusEl = panel.querySelector('#wafq-worker-status');
  const metricsEl = panel.querySelector('#wafq-worker-metrics');
  const sliceEl = panel.querySelector('#wafq-slice-grid');
  const canvas =
    document.querySelector('#rdwt-energy-ring-canvas') ||
    panel.querySelector('canvas');

  const client = new WafqRDWTClient('./js/wafq-rdwt.worker.js');
  let latestRing = null;

  client.onProgress = ({ percent, stage }) => {
    statusEl.textContent = `${stage} (${percent}%)`;
  };

  async function runOrder(n) {
    try {
      statusEl.textContent = `Memproses ${n}×${n}...`;
      const centerOffset = Math.max(0, Math.floor((n - Math.min(9, n)) / 2));
      const res = await client.compute({
        n,
        levels: 3,
        sliceRow: centerOffset,
        sliceCol: centerOffset,
        sliceSize: Math.min(9, n),
      });

      latestRing = res.ringEnergy;
      renderRDWTEnergyRing(canvas, latestRing);
      renderSliceGrid(sliceEl, res.slice, res.sliceMeta.sliceSize);

      statusEl.textContent = `SELESAI (${res.elapsedMs} ms)`;
      metricsEl.innerHTML = [
        `<div><strong>Tertib:</strong> ${res.n}×${res.n} (${res.totalCells.toLocaleString()} sel)</div>`,
        `<div><strong>Pemalar Magik M(n):</strong> ${res.verification.magicConstant.toLocaleString()} (${res.verification.valid ? 'SAH' : 'RALAT'})</div>`,
        `<div><strong>Nisbah Parseval:</strong> ${res.rdwt.parsevalRatio.toFixed(10)}</div>`,
        `<div><strong>Potongan Aktif:</strong> [${res.sliceMeta.startRow},${res.sliceMeta.startCol}] (${res.sliceMeta.sliceSize}×${res.sliceMeta.sliceSize})</div>`,
      ].join('');
    } catch (err) {
      statusEl.textContent = 'RALAT WORKER';
      metricsEl.textContent = err instanceof Error ? err.message : String(err);
    }
  }

  panel.querySelectorAll('.wafq-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.getAttribute('data-order')) || 9;
      runOrder(n);
    });
  });

  window.addEventListener('resize', () => {
    if (latestRing) renderRDWTEnergyRing(canvas, latestRing);
  });

  // Jalankan pratonton awal 9x9 tanpa membebankan muatan halaman
  runOrder(9);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWafqLabBridge, { once: true });
} else {
  initWafqLabBridge();
}
