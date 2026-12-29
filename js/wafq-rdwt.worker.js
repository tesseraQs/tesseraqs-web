/* eslint-disable no-restricted-globals */
'use strict';

const state = { n: 0, matrix: null, magicConstant: 0, activeJobId: 0 };

function sanitizeFinite(value, fallback, min = -Infinity, max = Infinity) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function clampOddOrder(rawN) {
  let n = Math.floor(sanitizeFinite(rawN, 9, 3, 999));
  if (n % 2 === 0) n += 1;
  return Math.min(999, Math.max(3, n));
}

function buildWafqSiamese(n) {
  const total = n * n;
  const grid = new Uint32Array(total);
  let r = 0;
  let c = n >> 1;
  for (let k = 1; k <= total; k++) {
    grid[r * n + c] = k;
    const nr = r === 0 ? n - 1 : r - 1;
    const nc = c === n - 1 ? 0 : c + 1;
    if (grid[nr * n + nc] !== 0) {
      r = r === n - 1 ? 0 : r + 1;
    } else {
      r = nr;
      c = nc;
    }
  }
  return grid;
}

function verifyWafq(grid, n) {
  const magicConstant = (n * (n * n + 1)) / 2;
  let maxError = 0;
  let diagMain = 0;
  let diagAnti = 0;

  for (let r = 0; r < n; r++) {
    let rowSum = 0;
    const rowOffset = r * n;
    for (let c = 0; c < n; c++) rowSum += grid[rowOffset + c];
    maxError = Math.max(maxError, Math.abs(rowSum - magicConstant));
    diagMain += grid[rowOffset + r];
    diagAnti += grid[rowOffset + (n - 1 - r)];
  }
  for (let c = 0; c < n; c++) {
    let colSum = 0;
    for (let r = 0; r < n; r++) colSum += grid[r * n + c];
    maxError = Math.max(maxError, Math.abs(colSum - magicConstant));
  }
  maxError = Math.max(maxError, Math.abs(diagMain - magicConstant), Math.abs(diagAnti - magicConstant));
  return { valid: maxError === 0, magicConstant, maxError };
}

function extractSlice(grid, n, reqRow, reqCol, reqSize) {
  const sliceSize = Math.floor(sanitizeFinite(reqSize, Math.min(9, n), 1, Math.min(27, n)));
  const maxOffset = Math.max(0, n - sliceSize);
  const startRow = Math.floor(sanitizeFinite(reqRow, 0, 0, maxOffset));
  const startCol = Math.floor(sanitizeFinite(reqCol, 0, 0, maxOffset));
  const data = new Uint32Array(sliceSize * sliceSize);
  for (let r = 0; r < sliceSize; r++) {
    const srcOffset = (startRow + r) * n + startCol;
    const dstOffset = r * sliceSize;
    for (let c = 0; c < sliceSize; c++) data[dstOffset + c] = grid[srcOffset + c];
  }
  return { startRow, startCol, sliceSize, data };
}

function computeRDWTEnergy(grid, n, options, onProgress) {
  const total = n * n;
  const levels = Math.floor(sanitizeFinite(options.levels, 3, 1, 5));
  const ringBins = Math.floor(sanitizeFinite(options.ringBins, 72, 12, 360));
  const heatmapSize = Math.floor(sanitizeFinite(options.heatmapSize, Math.min(64, n), 9, 128));
  const yinWeight = sanitizeFinite(options.yinWeight, 0.5, 0, 1);
  const yangWeight = sanitizeFinite(options.yangWeight, 0.5, 0, 1);

  const mid = (total + 1) * 0.5;
  const invSpan = total > 1 ? 1 / (mid - 1) : 1;
  let current = new Float64Array(total);
  let nextLL = new Float64Array(total);
  let inputEnergy = 0;

  for (let i = 0; i < total; i++) {
    const v = (grid[i] - mid) * invSpan;
    current[i] = v;
    inputEnergy += v * v;
  }

  const detailAccum = new Float32Array(total);
  const levelSummaries = [];
  let cumulativeDetailEnergy = 0;

  for (let lvl = 0; lvl < levels; lvl++) {
    const step = 1 << lvl;
    let eLL = 0, eLH = 0, eHL = 0, eHH = 0;

    for (let r = 0; r < n; r++) {
      const rShift = (r + step) % n;
      const rowA = r * n;
      const rowB = rShift * n;
      for (let c = 0; c < n; c++) {
        const cShift = (c + step) % n;
        const a = current[rowA + c];
        const b = current[rowA + cShift];
        const cv = current[rowB + c];
        const d = current[rowB + cShift];

        const ll = (a + b + cv + d) * 0.25;
        const lh = (a - b + cv - d) * 0.25;
        const hl = (a + b - cv - d) * 0.25;
        const hh = (a - b - cv + d) * 0.25;

        const idx = rowA + c;
        nextLL[idx] = ll;
        detailAccum[idx] += lh * lh + hl * hl + hh * hh;

        eLL += ll * ll;
        eLH += lh * lh;
        eHL += hl * hl;
        eHH += hh * hh;
      }
    }

    cumulativeDetailEnergy += eLH + eHL + eHH;
    levelSummaries.push({
      level: lvl + 1,
      step,
      energyLL: eLL,
      energyLH: eLH,
      energyHL: eHL,
      energyHH: eHH,
      dfryyWeightedDetail: yinWeight * eLH + yangWeight * eHL + 0.5 * (yinWeight + yangWeight) * eHH,
    });

    const tmp = current;
    current = nextLL;
    nextLL = tmp;

    onProgress(Math.round(35 + ((lvl + 1) / levels) * 50), `RDWT Aras ${lvl + 1}/${levels}`);
  }

  const finalLLEnergy = levelSummaries[levelSummaries.length - 1].energyLL;
  const reconstructedEnergy = finalLLEnergy + cumulativeDetailEnergy;
  const parsevalRatio = inputEnergy > 0 ? reconstructedEnergy / inputEnergy : 1;

  const ringEnergy = new Float32Array(ringBins);
  const ringCounts = new Uint32Array(ringBins);
  const heatmap = new Float32Array(heatmapSize * heatmapSize);
  const heatmapCounts = new Uint32Array(heatmapSize * heatmapSize);

  const center = (n - 1) * 0.5;
  const twoPi = Math.PI * 2;
  const scaleToHeat = heatmapSize / n;

  for (let r = 0; r < n; r++) {
    const dy = r - center;
    const hr = Math.min(heatmapSize - 1, Math.floor(r * scaleToHeat));
    const rowOffset = r * n;
    const heatRowOffset = hr * heatmapSize;
    for (let c = 0; c < n; c++) {
      const val = detailAccum[rowOffset + c];
      const dx = c - center;
      let angle = Math.atan2(dy, dx);
      if (angle < 0) angle += twoPi;
      const bin = Math.min(ringBins - 1, Math.floor((angle / twoPi) * ringBins));
      ringEnergy[bin] += val;
      ringCounts[bin] += 1;

      const hc = Math.min(heatmapSize - 1, Math.floor(c * scaleToHeat));
      const hIdx = heatRowOffset + hc;
      heatmap[hIdx] += val;
      heatmapCounts[hIdx] += 1;
    }
  }

  let maxRing = 0;
  for (let i = 0; i < ringBins; i++) {
    if (ringCounts[i] > 0) ringEnergy[i] /= ringCounts[i];
    if (ringEnergy[i] > maxRing) maxRing = ringEnergy[i];
  }
  if (maxRing > 0) for (let i = 0; i < ringBins; i++) ringEnergy[i] /= maxRing;

  let maxHeat = 0;
  for (let i = 0; i < heatmap.length; i++) {
    if (heatmapCounts[i] > 0) heatmap[i] /= heatmapCounts[i];
    if (heatmap[i] > maxHeat) maxHeat = heatmap[i];
  }
  if (maxHeat > 0) for (let i = 0; i < heatmap.length; i++) heatmap[i] /= maxHeat;

  return { inputEnergy, reconstructedEnergy, parsevalRatio, levels: levelSummaries, heatmapSize, heatmap, ringBins, ringEnergy };
}

self.onmessage = function onMessage(event) {
  const msg = event.data || {};
  const { type, jobId = 0, payload = {} } = msg;
  try {
    if (type === 'SLICE') {
      if (!state.matrix) {
        self.postMessage({ type: 'ERROR', jobId, error: 'Matriks Wafq belum dijana.' });
        return;
      }
      const slice = extractSlice(state.matrix, state.n, payload.sliceRow, payload.sliceCol, payload.sliceSize);
      self.postMessage(
        { type: 'SLICE_RESULT', jobId, n: state.n, startRow: slice.startRow, startCol: slice.startCol, sliceSize: slice.sliceSize, sliceBuffer: slice.data.buffer },
        [slice.data.buffer]
      );
      return;
    }

    if (type === 'COMPUTE') {
      state.activeJobId = jobId;
      const t0 = performance.now();
      const n = clampOddOrder(payload.n);
      self.postMessage({ type: 'PROGRESS', jobId, percent: 10, stage: `Menjana Wafq ${n}x${n}` });
      const grid = buildWafqSiamese(n);
      self.postMessage({ type: 'PROGRESS', jobId, percent: 25, stage: 'Mengesahkan Pemalar Magik' });
      const verification = verifyWafq(grid, n);
      state.n = n;
      state.matrix = grid;
      state.magicConstant = verification.magicConstant;

      const rdwt = computeRDWTEnergy(grid, n, payload, (percent, stage) => {
        if (state.activeJobId === jobId) self.postMessage({ type: 'PROGRESS', jobId, percent, stage });
      });
      const slice = extractSlice(grid, n, payload.sliceRow, payload.sliceCol, payload.sliceSize);
      const elapsedMs = Number((performance.now() - t0).toFixed(2));
      self.postMessage({ type: 'PROGRESS', jobId, percent: 100, stage: 'Selesai' });
      self.postMessage(
        {
          type: 'COMPUTE_RESULT',
          jobId,
          n,
          totalCells: n * n,
          elapsedMs,
          verification,
          rdwt: {
            inputEnergy: rdwt.inputEnergy,
            reconstructedEnergy: rdwt.reconstructedEnergy,
            parsevalRatio: rdwt.parsevalRatio,
            levels: rdwt.levels,
            heatmapSize: rdwt.heatmapSize,
            ringBins: rdwt.ringBins,
          },
          sliceMeta: { startRow: slice.startRow, startCol: slice.startCol, sliceSize: slice.sliceSize },
          heatmapBuffer: rdwt.heatmap.buffer,
          ringBuffer: rdwt.ringEnergy.buffer,
          sliceBuffer: slice.data.buffer,
        },
        [rdwt.heatmap.buffer, rdwt.ringEnergy.buffer, slice.data.buffer]
      );
      return;
    }
    self.postMessage({ type: 'ERROR', jobId, error: `Arahan tidak dikenali: ${type}` });
  } catch (err) {
    self.postMessage({ type: 'ERROR', jobId, error: err instanceof Error ? err.message : String(err) });
  }
};
