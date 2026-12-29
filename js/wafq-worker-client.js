'use strict';

export class WafqRDWTClient {
  constructor(workerUrl = './js/wafq-rdwt.worker.js') {
    this.workerUrl = workerUrl;
    this.worker = null;
    this.seq = 0;
    this.pending = new Map();
    this.onProgress = null;
    this._init();
  }

  _init() {
    this.worker = new Worker(this.workerUrl);
    this.worker.onmessage = (event) => {
      const msg = event.data || {};
      if (msg.type === 'PROGRESS') {
        if (typeof this.onProgress === 'function') this.onProgress(msg);
        return;
      }

      const task = this.pending.get(msg.jobId);
      if (!task) return;
      this.pending.delete(msg.jobId);

      if (msg.type === 'ERROR') {
        task.reject(new Error(msg.error || 'Ralat Web Worker'));
        return;
      }

      if (msg.type === 'COMPUTE_RESULT') {
        task.resolve({
          ...msg,
          heatmap: new Float32Array(msg.heatmapBuffer),
          ringEnergy: new Float32Array(msg.ringBuffer),
          slice: new Uint32Array(msg.sliceBuffer),
        });
      } else if (msg.type === 'SLICE_RESULT') {
        task.resolve({
          ...msg,
          slice: new Uint32Array(msg.sliceBuffer),
        });
      }
    };

    this.worker.onerror = (err) => {
      const error = new Error(err.message || 'Kegagalan fatal Web Worker');
      for (const task of this.pending.values()) task.reject(error);
      this.pending.clear();
    };
  }

  compute(params = {}) {
    const jobId = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(jobId, { resolve, reject });
      this.worker.postMessage({ type: 'COMPUTE', jobId, payload: params });
    });
  }

  slice(params = {}) {
    const jobId = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(jobId, { resolve, reject });
      this.worker.postMessage({ type: 'SLICE', jobId, payload: params });
    });
  }

  terminate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.pending.clear();
  }
}

export function renderRDWTEnergyRing(canvas, ringEnergy) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !ringEnergy || ringEnergy.length === 0) return;

  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const cx = rect.width * 0.5;
  const cy = rect.height * 0.5;
  const baseRadius = Math.min(rect.width, rect.height) * 0.34;
  const maxAmp = Math.min(rect.width, rect.height) * 0.08;

  ctx.beginPath();
  const bins = ringEnergy.length;
  for (let i = 0; i <= bins; i++) {
    const angle = (i / bins) * Math.PI * 2 - Math.PI * 0.5;
    const mag = ringEnergy[i % bins];
    const r = baseRadius + mag * maxAmp;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(0, 240, 255, 0.55)';
  ctx.shadowBlur = 10;
  ctx.stroke();
}
