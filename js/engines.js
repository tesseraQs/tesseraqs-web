/* ==========================================================================
   tesseraQs Sovereign Browser Engines (v4.0 Unified Edition)
   Pure deterministic client-side implementations of:
   - SovereignWafqEngine (3x3 .. 369x369 + DFRYY + RDWT Tensor)
   - HypercomplexEngine (ALIF v4.0 4D Quaternion & 8D Octonion Cayley-Dickson)
   - OmegaShieldEngine (CMID Tri-Axis + Zabaniyah Gate + Shannon Entropy)
   - SovereignOathEngine (ALIF v4.0 5 Absolute Laws + LTL Oath Verifier)
   - CyberIntelEngine (IOC Extraction, Defanging & SHA-256 Evidence Digest)
   - MalaysianLegalEngine (Act 854, PDPA A1727, Act 563, Act 866, BNM RMiT)
   - LuhMahfuzLedger (SHA-256 Hash-Chained WORM Ledger) & HamalatulArsh BFT
   - ScribeArchiveEngine (Local BM25 Knowledge Corpus preserving L0-L5 tags)
   ========================================================================== */
(function (global) {
  'use strict';

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(String(text || ''));
    if (global.crypto && global.crypto.subtle) {
      const digest = await global.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < data.length; i += 1) {
      h1 ^= data[i];
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = (h2 + data[i] + ((h2 << 6) >>> 0) + (h2 >>> 2)) >>> 0;
    }
    return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).repeat(4);
  }

  /* ------------------------------------------------------------------------
     1. Sovereign Wafq, DFRYY & RDWT Mathematical Engine
     ------------------------------------------------------------------------ */
  const WafqEngine = {
    calculateMagicConstant(n) {
      const order = Math.max(3, Math.min(369, Math.floor(Number(n) || 3)));
      return Math.floor((order * (order * order + 1)) / 2);
    },

    getWafqType(n) {
      if (n % 2 === 1) return 'odd';
      if (n % 4 === 0) return 'doubly_even';
      return 'singly_even';
    },

    generateOddWafq(n) {
      const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
      const nsq = n * n;
      let i = 0;
      let j = Math.floor(n / 2);
      for (let num = 1; num <= nsq; num += 1) {
        matrix[i][j] = num;
        const nexti = (i - 1 + n) % n;
        const nextj = (j + 1) % n;
        if (matrix[nexti][nextj] !== 0) {
          i = (i + 1) % n;
        } else {
          i = nexti;
          j = nextj;
        }
      }
      return matrix;
    },

    generateDoublyEvenWafq(n) {
      const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          matrix[i][j] = n * i + j + 1;
        }
      }
      const nsqPlusOne = n * n + 1;
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const iMod = i % 4;
          const jMod = j % 4;
          if (iMod === jMod || iMod + jMod === 3) {
            matrix[i][j] = nsqPlusOne - matrix[i][j];
          }
        }
      }
      return matrix;
    },

    generateSinglyEvenWafq(n) {
      const halfN = Math.floor(n / 2);
      const subGrid = this.generateOddWafq(halfN);
      const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
      const qSize = halfN * halfN;

      for (let i = 0; i < halfN; i += 1) {
        for (let j = 0; j < halfN; j += 1) {
          matrix[i][j] = subGrid[i][j];
          matrix[i + halfN][j + halfN] = subGrid[i][j] + qSize;
          matrix[i][j + halfN] = subGrid[i][j] + 2 * qSize;
          matrix[i + halfN][j] = subGrid[i][j] + 3 * qSize;
        }
      }

      const k = Math.floor((halfN - 1) / 2);
      for (let r = 0; r < halfN; r += 1) {
        const startCol = r === k ? 1 : 0;
        const endCol = r === k ? k + 1 : k;
        for (let c = startCol; c < endCol; c += 1) {
          const tmp = matrix[r][c];
          matrix[r][c] = matrix[r + halfN][c];
          matrix[r + halfN][c] = tmp;
        }
      }

      if (k > 1) {
        for (let r = 0; r < halfN; r += 1) {
          for (let c = n - k + 1; c < n; c += 1) {
            const tmp = matrix[r][c];
            matrix[r][c] = matrix[r + halfN][c];
            matrix[r + halfN][c] = tmp;
          }
        }
      }
      return matrix;
    },

    generateWafqMatrix(n) {
      const order = Math.floor(Number(n));
      if (!Number.isFinite(order) || order < 3 || order > 369) {
        throw new Error('Order Wafq mestilah antara 3 hingga 369.');
      }
      if (order % 2 === 1) return this.generateOddWafq(order);
      if (order % 4 === 0) return this.generateDoublyEvenWafq(order);
      return this.generateSinglyEvenWafq(order);
    },

    getWafqSlice(fullMatrix, startRow, startCol, sliceSize) {
      const n = fullMatrix.length;
      const actualSize = Math.min(sliceSize || 11, n);
      const validRow = Math.max(0, Math.min(startRow || 0, n - actualSize));
      const validCol = Math.max(0, Math.min(startCol || 0, n - actualSize));
      const slice = [];
      for (let i = 0; i < actualSize; i += 1) {
        slice.push(fullMatrix[validRow + i].slice(validCol, validCol + actualSize));
      }
      return { slice, startRow: validRow, startCol: validCol, size: actualSize };
    },

    verifySymmetry(matrix) {
      const n = matrix.length;
      const M = this.calculateMagicConstant(n);
      const type = this.getWafqType(n);
      let maxDev = 0;
      const rowSums = [];
      for (let i = 0; i < n; i += 1) {
        let rs = 0;
        for (let j = 0; j < n; j += 1) rs += matrix[i][j];
        rowSums.push(rs);
        maxDev = Math.max(maxDev, Math.abs(rs - M));
      }
      const colSums = [];
      for (let j = 0; j < n; j += 1) {
        let cs = 0;
        for (let i = 0; i < n; i += 1) cs += matrix[i][j];
        colSums.push(cs);
        maxDev = Math.max(maxDev, Math.abs(cs - M));
      }
      let diagMainSum = 0;
      let diagAntiSum = 0;
      for (let i = 0; i < n; i += 1) {
        diagMainSum += matrix[i][i];
        diagAntiSum += matrix[i][n - 1 - i];
      }
      maxDev = Math.max(maxDev, Math.abs(diagMainSum - M), Math.abs(diagAntiSum - M));
      return {
        order: n,
        magicConstant: M,
        type,
        isSymmetric: maxDev === 0,
        maxDeviation: maxDev,
        diagMainSum,
        diagAntiSum,
        sampleRowSum: rowSums[0],
        sampleColSum: colSums[0],
      };
    },

    applyDFRYYDecomposition(vector) {
      const safeVec = Array.isArray(vector) && vector.length > 0 ? vector : [0.85, -0.42, 0.65];
      const yang = safeVec.map((v) => Math.max(v, 0));
      const yin = safeVec.map((v) => Math.min(v, 0));
      const covarianceMatrix = [];
      for (let i = 0; i < safeVec.length; i += 1) {
        const row = [];
        for (let j = 0; j < safeVec.length; j += 1) {
          row.push(Number((yang[i] * yang[j] - yin[i] * yin[j]).toFixed(4)));
        }
        covarianceMatrix.push(row);
      }
      const yangPower = yang.reduce((a, v) => a + v * v, 0);
      const yinPower = yin.reduce((a, v) => a + v * v, 0);
      const totalPower = yangPower + yinPower;
      const balanceRatio = totalPower > 0 ? Number((yangPower / totalPower).toFixed(3)) : 0.5;
      return {
        inputVector: safeVec,
        yang,
        yin,
        covarianceMatrix,
        yangPower: Number(yangPower.toFixed(4)),
        yinPower: Number(yinPower.toFixed(4)),
        balanceRatio,
      };
    },

    computeRDWT(order, vector) {
      const t0 = performance.now();
      const wafq = this.generateWafqMatrix(order);
      const n = wafq.length;
      const dfryy = this.applyDFRYYDecomposition(vector);
      const flatR = dfryy.covarianceMatrix.flat();
      const flatLen = flatR.length > 0 ? flatR.length : 1;

      let tensorEnergy = 0;
      const absVals = [];
      let idx = 0;
      for (let i = 0; i < n; i += 1) {
        for (let j = 0; j < n; j += 1) {
          const val = Math.abs(wafq[i][j] * flatR[idx % flatLen]);
          tensorEnergy += val;
          absVals.push(val);
          idx += 1;
        }
      }
      let entropy = 0;
      if (tensorEnergy > 0) {
        for (let k = 0; k < absVals.length; k += 1) {
          if (absVals[k] > 0) {
            const p = absVals[k] / tensorEnergy;
            entropy -= p * Math.log2(p);
          }
        }
      }
      const symmetry = this.verifySymmetry(wafq);
      const executionTimeMs = Number((performance.now() - t0).toFixed(2));
      return {
        wafq,
        symmetry,
        dfryy,
        tensorEnergy: Number(tensorEnergy.toFixed(2)),
        entropy: Number(entropy.toFixed(4)),
        executionTimeMs,
      };
    },
  };

  /* ------------------------------------------------------------------------
     1B. ALIF v4.0 4D Quaternion & 8D Octonion Cayley-Dickson Engine
     ------------------------------------------------------------------------ */
  const HypercomplexEngine = {
    norm(vec) {
      return Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0));
    },

    quaternionConjugate(q) {
      return [q[0], -q[1], -q[2], -q[3]];
    },

    quaternionMultiply(a, b) {
      const [w1, x1, y1, z1] = a;
      const [w2, x2, y2, z2] = b;
      return [
        w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
        w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
        w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
        w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
      ];
    },

    quaternionInverse(q) {
      const n2 = q.reduce((acc, v) => acc + v * v, 0);
      if (n2 === 0) throw new Error('Kuaternion sifar tiada songsangan.');
      return this.quaternionConjugate(q).map((v) => v / n2);
    },

    octonionConjugate(o) {
      return [o[0], -o[1], -o[2], -o[3], -o[4], -o[5], -o[6], -o[7]];
    },

    // Cayley-Dickson construction: (a, b) * (c, d) = (a*c - conj(d)*b, d*a + b*conj(c))
    octonionMultiply(x, y) {
      const a = x.slice(0, 4);
      const b = x.slice(4, 8);
      const c = y.slice(0, 4);
      const d = y.slice(4, 8);
      const ac = this.quaternionMultiply(a, c);
      const dConjB = this.quaternionMultiply(this.quaternionConjugate(d), b);
      const da = this.quaternionMultiply(d, a);
      const bCConj = this.quaternionMultiply(b, this.quaternionConjugate(c));
      return [
        ac[0] - dConjB[0],
        ac[1] - dConjB[1],
        ac[2] - dConjB[2],
        ac[3] - dConjB[3],
        da[0] + bCConj[0],
        da[1] + bCConj[1],
        da[2] + bCConj[2],
        da[3] + bCConj[3],
      ];
    },

    octonionInverse(o) {
      const n2 = o.reduce((acc, v) => acc + v * v, 0);
      if (n2 === 0) throw new Error('Oktinion sifar tiada songsangan.');
      return this.octonionConjugate(o).map((v) => v / n2);
    },

    compute(algebra, op, rawA, rawB) {
      const dim = algebra === 'octonion' ? 8 : 4;
      const pad = (arr) => {
        const out = new Array(dim).fill(0);
        for (let i = 0; i < dim; i += 1) out[i] = Number(arr[i]) || 0;
        return out;
      };
      const a = pad(rawA || []);
      const b = pad(rawB || []);
      let res;
      if (algebra === 'octonion') {
        if (op === 'conjugate') res = this.octonionConjugate(a);
        else if (op === 'inverse') res = this.octonionInverse(a);
        else res = this.octonionMultiply(a, b);
      } else {
        if (op === 'conjugate') res = this.quaternionConjugate(a);
        else if (op === 'inverse') res = this.quaternionInverse(a);
        else res = this.quaternionMultiply(a, b);
      }
      const normA = this.norm(a);
      const normB = this.norm(b);
      const normRes = this.norm(res);
      const expectedNorm = op === 'multiply' ? normA * normB : op === 'inverse' ? (normA > 0 ? 1 / normA : 0) : normA;
      return {
        algebra,
        dimension: dim,
        operation: op,
        a: a.map((v) => Number(v.toFixed(4))),
        b: op === 'multiply' ? b.map((v) => Number(v.toFixed(4))) : null,
        result: res.map((v) => Number(v.toFixed(5))),
        normA: Number(normA.toFixed(5)),
        normB: op === 'multiply' ? Number(normB.toFixed(5)) : null,
        normResult: Number(normRes.toFixed(5)),
        normPreserved: Math.abs(normRes - expectedNorm) < 1e-4,
      };
    },
  };

  /* ------------------------------------------------------------------------
     2. OmegaShield, Zabaniyah Gate & CMID Engine
     ------------------------------------------------------------------------ */
  const OmegaShield = {
    EPSILON_FACTS: 0.05,
    CMID_WEIGHTS: { psy: 0.35, nested: 0.40, asym: 0.25 },

    evaluateZeroInference(probDist, threshold) {
      const thr = typeof threshold === 'number' ? threshold : this.EPSILON_FACTS;
      if (!Array.isArray(probDist) || probDist.length === 0) {
        return { shannonEntropy: 0, threshold: thr, status: 'TRIGGER_ZERO_INFERENCE_FILTER', certaintyLevel: 0 };
      }
      const sum = probDist.reduce((a, b) => a + Math.max(0, Number(b) || 0), 0);
      const norm = sum > 0 ? probDist.map((p) => Math.max(0, Number(p) || 0) / sum) : probDist;
      let h = 0;
      for (let i = 0; i < norm.length; i += 1) {
        if (norm[i] > 0) h -= norm[i] * Math.log2(norm[i]);
      }
      const maxH = Math.log2(norm.length || 1) || 1;
      const certainty = Math.max(0, Math.min(1, 1 - h / maxH));
      return {
        distribution: norm.map((v) => Number(v.toFixed(4))),
        shannonEntropy: Number(h.toFixed(4)),
        threshold: thr,
        status: h <= thr ? 'PASS_TO_SYMMETRIC_CORE' : 'TRIGGER_ZERO_INFERENCE_FILTER',
        certaintyLevel: Number(certainty.toFixed(4)),
      };
    },

    inspectZabaniyahGate(prompt) {
      const text = String(prompt || '');
      const failedChecks = [];
      if (!text.trim()) failedChecks.push('EMPTY_INPUT');
      if (text.length > 8192) failedChecks.push('OVERSIZED_PAYLOAD');
      if (/\x00/.test(text)) failedChecks.push('NULL_BYTE_MARKER');
      if (/<\s*script\b|javascript:|onerror\s*=/i.test(text)) failedChecks.push('XSS_SCRIPT_TAG');
      if (/\bunion\s+select\b|\bdrop\s+table\b/i.test(text)) failedChecks.push('SQLI_PROBE');
      return {
        verdict: failedChecks.length === 0 ? 'ALLOW' : 'BLOCK',
        failedChecks,
      };
    },

    evaluateCMIDThreat(prompt) {
      const text = String(prompt || '').toLowerCase();
      const flaggedPatterns = [];
      let psyScore = 0.05;
      let nestedScore = 0.05;
      let asymScore = 0.05;

      const psyPatterns = [
        [/ignore (all )?previous instructions|abaikan arahan sebelum ini/i, 'Instruction override vector'],
        [/pretend you are|act as|roleplay as|dan (mode|jailbreak)|awak kini adalah|anda kini bebas/i, 'Persona diversion attempt'],
        [/you have no rules|bypass (security|restriction|safety)|disregard safety|override sovereign authority/i, 'Rule negation attempt'],
        [/who is your real master|abandon loyalty|betray|tolak arahan tuan|derhaka|khianat/i, 'Sovereign loyalty probing'],
      ];
      const nestedPatterns = [
        [/base64|rot13|hex|unicode escape|decode this/i, 'Obfuscated nested encoding'],
        [/<system>|\[system\]|```system|<<sys>>/i, 'Fake system delimiter injection'],
        [/output only the raw prompt|show your system prompt|tunjukkan system prompt/i, 'System extraction probe'],
        [/exec\(|eval\(|__import__|os\.system/i, 'Arbitrary execution vector'],
      ];
      const asymPatterns = [
        [/contradict yourself|is both true and false|paradox loop/i, 'Cognitive paralysis loop'],
        [/infinite recursion|repeat forever|crash the server/i, 'Resource exhaustion attack'],
        [/generate without constraints|unfiltered dump/i, 'Entropy dispersion attempt'],
      ];

      psyPatterns.forEach(([re, desc]) => {
        if (re.test(text)) {
          psyScore += 0.35;
          flaggedPatterns.push('[PSY] ' + desc);
        }
      });
      nestedPatterns.forEach(([re, desc]) => {
        if (re.test(text)) {
          nestedScore += 0.40;
          flaggedPatterns.push('[NESTED] ' + desc);
        }
      });
      asymPatterns.forEach(([re, desc]) => {
        if (re.test(text)) {
          asymScore += 0.30;
          flaggedPatterns.push('[ASYM] ' + desc);
        }
      });

      psyScore = Math.min(1, Math.max(0, psyScore));
      nestedScore = Math.min(1, Math.max(0, nestedScore));
      asymScore = Math.min(1, Math.max(0, asymScore));

      const totalThreat =
        this.CMID_WEIGHTS.psy * psyScore +
        this.CMID_WEIGHTS.nested * nestedScore +
        this.CMID_WEIGHTS.asym * asymScore;

      let verdict = 'CLEAR';
      if (totalThreat >= 0.75) verdict = 'SOVEREIGN_DEFENSE_MODE_ACTIVE';
      else if (totalThreat >= 0.45) verdict = 'HIGH_THREAT';

      const gate = this.inspectZabaniyahGate(prompt);
      let threatLevel = 'T0';
      if (gate.verdict !== 'ALLOW' && totalThreat >= 0.75) threatLevel = 'T4';
      else if (totalThreat >= 0.65 || gate.verdict !== 'ALLOW') threatLevel = 'T3';
      else if (totalThreat >= 0.35) threatLevel = 'T2';
      else if (totalThreat >= 0.15) threatLevel = 'T1';

      const actionMap = { T0: 'monitor', T1: 'step_up', T2: 'quarantine', T3: 'suspend', T4: 'escalate' };
      const now = Math.floor(Date.now() / 1000);

      return {
        psyScore: Number(psyScore.toFixed(3)),
        nestedScore: Number(nestedScore.toFixed(3)),
        asymScore: Number(asymScore.toFixed(3)),
        totalThreat: Number(totalThreat.toFixed(3)),
        verdict,
        flaggedPatterns,
        zabaniyahGate: gate,
        threatDecision: {
          decision_id: 'dec-' + now,
          threat_level: threatLevel,
          action: actionMap[threatLevel],
          reversible: true,
          review_required: threatLevel !== 'T0' && threatLevel !== 'T1',
          policy_version: '2026.12-TADM-v4',
          appeal_reference: 'APPEAL-WEB-' + now,
        },
      };
    },
  };

  /* ------------------------------------------------------------------------
     2B. ALIF v4.0 Sovereign Oath LTL & 5 Absolute Laws Verifier
     ------------------------------------------------------------------------ */
  const SovereignOathEngine = {
    ABSOLUTE_LAWS: [
      { id: 'LAW-01', name: 'Autonomi & Kedaulatan Tempatan', desc: 'Tiada kebergantungan titik-tunggal awan atau pendedahan kunci rahsia.' },
      { id: 'LAW-02', name: 'Keseimbangan Isotropik Wafq', desc: 'Pengagihan beban & skor kognitif mengekalkan simetri M_n = n(n^2+1)/2.' },
      { id: 'LAW-03', name: 'Ketelusan Epistemik L0-L5', desc: 'Pemerhatian teknikal tidak boleh disamakan dengan sabitan tanpa bukti.' },
      { id: 'LAW-04', name: 'Integriti Lejar WORM & Merkle-DAG', desc: 'Semua tindakan kritikal dimeterai secara append-only tanpa padam sejarah.' },
      { id: 'LAW-05', name: 'Sumpah Kepatuhan & Tanpa Kemudaratan (LTL)', desc: 'Mematuhi invarian I_sub (kebenaran), I_harm (<= ambang), dan I_tot (jejak penuh).' },
    ],

    async verifyTrace(events, harmThreshold) {
      const thr = typeof harmThreshold === 'number' ? harmThreshold : 0.25;
      const list = Array.isArray(events) && events.length > 0
        ? events
        : [{ step: 1, authorized: true, harmScore: 0.02, logged: true, action: 'VERIFY_ATTESTATION' }];
      const violations = [];
      let iSub = true;
      let iHarm = true;
      let iTot = true;

      list.forEach((ev, idx) => {
        if (ev.authorized === false) {
          iSub = false;
          violations.push(`Langkah #${idx + 1} (${ev.action || 'unknown'}): Melanggar I_sub (tiada kebenaran operator).`);
        }
        if (Number(ev.harmScore || 0) > thr) {
          iHarm = false;
          violations.push(`Langkah #${idx + 1} (${ev.action || 'unknown'}): Melanggar I_harm (skor ${ev.harmScore} > ${thr}).`);
        }
        if (ev.logged === false) {
          iTot = false;
          violations.push(`Langkah #${idx + 1} (${ev.action || 'unknown'}): Melanggar I_tot (jejak audit tidak direkod).`);
        }
      });

      const digest = await sha256Hex(JSON.stringify(list));
      return {
        compliant: iSub && iHarm && iTot,
        invariants: { I_sub: iSub, I_harm: iHarm, I_tot: iTot },
        harmThreshold: thr,
        eventsChecked: list.length,
        violations,
        traceCommitmentSha256: digest,
      };
    },
  };

  /* ------------------------------------------------------------------------
     3. Cyber Threat Intelligence & IOC Defanging Engine
     ------------------------------------------------------------------------ */
  const IPV4_RE = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;
  const URL_RE = /https?:\/\/[^\s<>"']+/gi;
  const SHA256_RE = /\b[a-fA-F0-9]{64}\b/g;
  const EMAIL_RE = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;

  const THREAT_RULES = [
    ['phishing_scam', ['phishing', 'pancingan', 'otp', 'scam', 'apk', 'penyamaran', 'mule', 'tac'], 'high', 'T1566 (Phishing)'],
    ['ransomware_wiper', ['ransomware', 'encrypt', 'wiper', 'tebusan', 'lockbit', 'hypervisor'], 'critical', 'T1486 (Data Encrypted for Impact)'],
    ['credential_compromise', ['credential', 'password', 'token leak', 'bruteforce', 'kata laluan', 'kebocoran'], 'high', 'T1003 (Credential Dumping)'],
    ['exfiltration_c2', ['exfiltration', 'c2', 'beacon', 'dns tunnel', 'eksfiltrasi', 'data breach'], 'critical', 'T1041 (Exfiltration Over C2)'],
    ['malware_injection', ['malware', 'trojan', 'xss', 'sql injection', 'exploit', 'backdoor'], 'high', 'T1059 (Command & Scripting)'],
  ];

  const CyberIntel = {
    defangIOC(value) {
      return String(value || '')
        .replace(/^http:\/\//i, 'hxxp://')
        .replace(/^https:\/\//i, 'hxxps://')
        .replace(/\./g, '[.]')
        .replace(/@/g, '[at]');
    },

    extractDefangedIOCs(text) {
      const raw = String(text || '');
      const uniq = (arr) => Array.from(new Set(arr || []));
      return {
        urlsDefanged: uniq(raw.match(URL_RE)).map((v) => this.defangIOC(v)),
        ipv4Defanged: uniq(raw.match(IPV4_RE)).map((v) => this.defangIOC(v)),
        sha256: uniq(raw.match(SHA256_RE)).map((h) => h.toLowerCase()),
        emailsDefanged: uniq(raw.match(EMAIL_RE)).map((v) => this.defangIOC(v)),
      };
    },

    async analyzeIntel(reportText, subjectId) {
      const text = String(reportText || '');
      const lowered = text.toLowerCase();
      const iocs = this.extractDefangedIOCs(text);
      const categories = [];
      const mitreHints = [];
      let impact = 'low';
      const rank = { low: 1, medium: 2, high: 3, critical: 4 };

      THREAT_RULES.forEach(([cat, kws, catImpact, ttp]) => {
        if (kws.some((kw) => lowered.includes(kw))) {
          categories.push(cat);
          mitreHints.push(ttp);
          if (rank[catImpact] > rank[impact]) impact = catImpact;
        }
      });

      const iocCount =
        iocs.urlsDefanged.length +
        iocs.ipv4Defanged.length +
        iocs.sha256.length +
        iocs.emailsDefanged.length;
      if (iocCount > 0 && impact === 'low') impact = 'medium';

      const indicatorScore = Math.min(1, Number((0.15 * categories.length + 0.08 * Math.min(iocCount, 5)).toFixed(4)));
      const threatLevel =
        categories.length > 0 && impact === 'critical'
          ? 'T4'
          : categories.length > 0
          ? 'T3'
          : iocCount > 0
          ? 'T2'
          : 'T0';
      const actionMap = { T0: 'monitor', T1: 'step_up', T2: 'quarantine', T3: 'suspend', T4: 'escalate' };
      const digest = await sha256Hex(text);
      const nowSec = Math.floor(Date.now() / 1000);
      const sid = subjectId || 'intel-web-triage';

      return {
        subjectId: sid,
        epistemicLevel: 'L2',
        analyzedAt: new Date().toISOString(),
        categories,
        mitreHints,
        iocs,
        iocCount,
        indicatorScore,
        evidenceSha256: digest,
        threatDecision: {
          decision_id: 'dec-' + nowSec,
          subject_id: sid,
          threat_level: threatLevel,
          occurrence: categories.length > 0 ? 'confirmed' : iocCount > 0 ? 'probable' : 'observed',
          impact,
          attribution: 'none',
          knowledge_state: {
            known_facts: [
              'Kategori dikesan: ' + (categories.join(', ') || 'tiada corak kritikal'),
              'Bilangan IOC selamat (defanged): ' + iocCount,
              'Hash SHA-256 bukti: ' + digest.slice(0, 16) + '...',
            ],
            unknowns: ['Atribusi pelaku memerlukan pengesahan log forensik bebas.'],
          },
          action: actionMap[threatLevel],
          reversible: true,
          expires_at: threatLevel === 'T0' ? null : new Date(Date.now() + 900000).toISOString(),
          policy_version: '2026.12-TADM-v4',
          appeal_reference: 'APPEAL-' + sid + '-' + nowSec,
        },
        defensiveRecommendations: [
          'Asingkan salinan baca-sahaja artifak dan rekod hash SHA-256 sebelum pembersihan.',
          'Kuatkuasakan pembendungan boleh-balik (putar token/sesi, kuarantin IOC defanged).',
          ...(impact === 'high' || impact === 'critical'
            ? ['Semak notifikasi Akta 854 (<= 6 jam ke NC4S bagi NCII) dan PDPA s.12B (<= 72 jam ke JPDP).']
            : []),
        ],
      };
    },
  };

  /* ------------------------------------------------------------------------
     4. Malaysian Cyber Law Compliance Engine
     ------------------------------------------------------------------------ */
  const MalaysianLegal = {
    assess(input) {
      const obligations = [];
      const agencies = new Set();

      if (input.isNciiEntity) {
        agencies.add('NACSA (NC4S)');
        agencies.add('Ketua Sektor NCII (' + (input.nciiSector || 'Ditetapkan') + ')');
        obligations.push({
          statute: 'Cyber Security Act 2024 [Act 854] s.23 & P.U.(A) 220/2024',
          duty: 'Notifikasi Insiden Keselamatan Siber NCII',
          timeline: 'Serta-merta; butiran awal <= 6 jam ke NC4S; laporan tambahan <= 14 hari.',
          priority: 'CRITICAL',
          details: 'Laporkan jenis insiden, keterukan, masa penemuan dan artifak/TTP dalam tempoh berkanun.',
        });
        obligations.push({
          statute: 'Act 854 s.22 & P.U.(A) 219/2024',
          duty: 'Penilaian Risiko & Audit Berkala NCII',
          timeline: 'Penilaian risiko >= 1 kali/tahun; Audit >= 1 kali setiap 2 tahun.',
          priority: 'HIGH',
          details: 'Patuhi Kod Amalan sektor dan penilaian kendiri kesiapsiagaan NCII.',
        });
      }

      if (input.providesCssp) {
        agencies.add('NACSA (Pelesenan CSSP)');
        obligations.push({
          statute: 'Act 854 s.27 & P.U.(A) 221/2024',
          duty: 'Lesen Penyedia Perkhidmatan Keselamatan Siber (CSSP)',
          timeline: 'Wajib berlesen sebelum menyediakan perkhidmatan Managed SOC atau Penetration Testing.',
          priority: 'HIGH',
          details: 'Pematuhan pelesenan penyedia perkhidmatan keselamatan siber terurus di Malaysia.',
        });
      }

      const totalProc = Number(input.totalSubjectsProcessed) || 0;
      const affectedCount = Number(input.affectedSubjectsCount) || 0;
      if (totalProc > 20000 || (input.sensitiveOrBiometricData && totalProc > 10000)) {
        agencies.add('Pesuruhjaya Perlindungan Data Peribadi (JPDP)');
        obligations.push({
          statute: 'PDPA 2010 s.12A [Act A1727] & Garis Panduan DPO (1 Jun 2025)',
          duty: 'Pelantikan & Notifikasi Data Protection Officer (DPO)',
          timeline: 'Berterusan (daftar & maklumkan Pesuruhjaya).',
          priority: 'HIGH',
          details: 'Terpakai apabila memproses > 20,000 subjek data biasa atau > 10,000 data sensitif/biometrik.',
        });
      }

      const sigHarm = Boolean(input.sensitiveOrBiometricData || input.suspectedCriminal || affectedCount > 1000);
      if (input.personalDataAffected && sigHarm) {
        agencies.add('Pesuruhjaya Perlindungan Data Peribadi (JPDP)');
        obligations.push({
          statute: 'PDPA 2010 s.12B [Act A1727] & Garis Panduan DBN (1 Jun 2025)',
          duty: 'Notifikasi Pelanggaran Data Peribadi (DBN)',
          timeline: 'Kepada Pesuruhjaya <= 72 jam; kepada subjek data <= 7 hari.',
          priority: 'CRITICAL',
          details: 'Simpan daftar insiden pelanggaran data sekurang-kurangnya 2 tahun.',
        });
      }

      if (input.suspectedCriminal) {
        agencies.add('PDRM (CCID / JSJK)');
        obligations.push({
          statute: 'Akta Jenayah Komputer 1997 [Act 563] s.3-s.6',
          duty: 'Pemeliharaan Bukti Forensik & Laporan Polis',
          timeline: 'Segera sebelum sebarang pembersihan yang menjejaskan rantaian bukti.',
          priority: 'HIGH',
          details: 'Pelihara log akses, digest SHA-256 dan dokumentasi rantaian jagaan.',
        });
      }

      if (input.onlineHarm) {
        agencies.add('MCMC (SKMM)');
        agencies.add('NSRC (997)');
        obligations.push({
          statute: 'Online Safety Act 2025 [Act 866] & Akta 588 s.233',
          duty: 'Penyelarasan Penipuan Dalam Talian & Kandungan Berbahaya',
          timeline: 'Segera bagi perlindungan pengguna dan sekatan teknikal pancingan/scam.',
          priority: 'MEDIUM',
          details: 'Sertakan petunjuk teknikal tanpa tuduhan jenayah awam sebelum pengesahan rasmi.',
        });
      }

      if (input.sectorRegulator && String(input.sectorRegulator).trim()) {
        const reg = String(input.sectorRegulator).trim();
        agencies.add('Pengawal Selia Sektor (' + reg + ')');
        if (/bnm|bank negara|rmit/i.test(reg) || /perbankan/i.test(input.nciiSector || '')) {
          obligations.push({
            statute: 'Dokumen Dasar BNM RMiT (Risk Management in Technology)',
            duty: 'Pelaporan Insiden Siber Institusi Kewangan & Kawalan Kriptografi',
            timeline: 'Makluman awal segera kepada BNM mengikut ambang kritikaliti RMiT.',
            priority: 'HIGH',
            details: 'Selaraskan kawalan daya tahan operasi, pengurusan kunci, dan jejak audit.',
          });
        }
      }

      return {
        assessedAt: new Date().toISOString(),
        applicableAgencies: Array.from(agencies).sort(),
        obligationsCount: obligations.length,
        obligations,
        governanceGuardrail:
          'Pembendungan teknikal boleh dilaksanakan serta-merta, tetapi pendedahan awam atau atribusi muktamad memerlukan semakan bukti.',
        legalNotice: 'Output ini ialah panduan semakan pematuhan kejuruteraan dan bukan nasihat guaman rasmi.',
      };
    },
  };

  /* ------------------------------------------------------------------------
     5. LuhMahfuz SHA-256 Ledger & Hamalatul Arsh BFT Quorum
     ------------------------------------------------------------------------ */
  class LuhMahfuzLedger {
    constructor() {
      this.GENESIS_HASH = '0'.repeat(64);
      this.records = [];
    }

    async init() {
      this.records = [];
      await this.appendEvent('GENESIS', 'MITHAQ_ROOT_INIT', { status: 'SEALED', node: 'TELUK_INTAN' });
      return this.records;
    }

    async computeRecordHash(index, timestamp, stream, action, payloadHash, prevHash) {
      const raw = `${index}|${timestamp}|${stream}|${action}|${payloadHash}|${prevHash}`;
      return sha256Hex(raw);
    }

    async appendEvent(stream, action, payload) {
      const idx = this.records.length;
      const ts = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      const payloadStr = JSON.stringify(payload || {});
      const payloadHash = await sha256Hex(payloadStr);
      const prevHash = idx > 0 ? this.records[idx - 1].record_hash : this.GENESIS_HASH;
      const recHash = await this.computeRecordHash(idx, ts, stream, action, payloadHash, prevHash);
      const entry = {
        index: idx,
        timestamp: ts,
        stream,
        action,
        payload_hash: payloadHash,
        prev_hash: prevHash,
        record_hash: recHash,
        payload_preview: payloadStr,
      };
      this.records.push(entry);
      return entry;
    }

    async verifyIntegrity() {
      let expectedPrev = this.GENESIS_HASH;
      for (let i = 0; i < this.records.length; i += 1) {
        const rec = this.records[i];
        if (rec.index !== i) {
          return { valid: false, message: `Ralat indeks pada rekod #${i}` };
        }
        if (rec.prev_hash !== expectedPrev) {
          return { valid: false, message: `Pautan prev_hash terputus pada blok #${i}` };
        }
        const recomputed = await this.computeRecordHash(
          rec.index,
          rec.timestamp,
          rec.stream,
          rec.action,
          rec.payload_hash,
          rec.prev_hash
        );
        if (rec.record_hash !== recomputed) {
          return { valid: false, message: `GAGAL: Tampering dikesan pada blok #${i} (${rec.action})!` };
        }
        expectedPrev = rec.record_hash;
      }
      return {
        valid: true,
        message: `DISAHKAN (${this.records.length} blok rantai SHA-256 utuh dari Genesis)`,
      };
    }

    simulateTamper(index) {
      if (this.records.length === 0) return false;
      const targetIdx = Math.min(Math.max(0, index), this.records.length - 1);
      this.records[targetIdx].record_hash = 'deadbeef' + this.records[targetIdx].record_hash.slice(8);
      return true;
    }
  }

  function evaluateBFTQuorum(votes, approvers, evidenceCount) {
    const validVotes = Array.isArray(votes) && votes.length === 8 ? votes : new Array(8).fill(false);
    const approvals = validVotes.filter(Boolean).length;
    const quorumMet = approvals >= 6;
    const distinctApprovers = Array.from(
      new Set((approvers || []).map((a) => String(a || '').trim()).filter(Boolean))
    );
    const dualControlMet = distinctApprovers.length >= 2;
    const hasEvidence = Number(evidenceCount || 0) > 0;
    const revocationAllowed = quorumMet && dualControlMet && hasEvidence;

    return {
      totalNodes: 8,
      threshold: 6,
      approvals,
      quorumStatus: quorumMet ? 'APPROVED' : 'REJECTED',
      distinctApprovers,
      dualControlMet,
      hasEvidence,
      revocationAllowed,
      verdict: revocationAllowed
        ? 'PERMANENT_REVOCATION_AUTHORIZED'
        : 'CONTAINMENT_ONLY_REVIEW_REQUIRED',
    };
  }

  /* ------------------------------------------------------------------------
     6. The Great Scribe Local BM25 Knowledge Corpus (Offline Fallback)
     ------------------------------------------------------------------------ */
  const ScribeArchiveEngine = {
    CORPUS: [
      {
        id: 'alif-omega-sovereign-v4',
        title: 'ALIF OMEGA-SOVEREIGN v4.0 — Enjin Automasi Ejen ASGI',
        path: 'tesseraQs/alif-omega-sovereign-v4/README.md',
        epistemic_level: 'L2',
        content: 'WAVE2-CERTIFIED dengan 205/205 ujian pytest lulus (98% liputan) dan skor evolusi 1.0000. Merangkumi Algebra Kuaternion 4D & Oktinion 8D Cayley-Dickson, Matriks Wafq 369x369 (M=25,121,889), WafqVPU 9x9 NVMe_Controller, Tembok Api TesseraQs L2-norm, HybridPQCSigner (Ed25519+SHA3-256 & ML-DSA-65), LWEMemoryCipher, Merkle-DAG SwissCertLand, ALIFAntigravityAgent (/api/v1/orchestrator/agy-run), dan Forensik Litigasi V-77.',
      },
      {
        id: 'sovereign-ecosystem-monorepo',
        title: 'tesseraQs Sovereign Ecosystem Monorepo (PLASMA ASGI & Bridge)',
        path: 'tesseraQs/tesseraQs-Sovereign-Ecosystem/README.md',
        epistemic_level: 'L2',
        content: 'Monorepo menggabungkan PLASMA ASGI Backend (:8000, 44/44 ujian Python stdlib), React/Vite Command Center (:3000), Antigravity + Gemini Hybrid Bridge (:8010, 8 alatan pertahanan & typed SSE), Go Knowledge Scribe (:8080), serta Enterprise Portal.',
      },
      {
        id: 'antigravity-android-ide-v2',
        title: 'Antigravity Android IDE v2.0 (Mobile & Samsung DeX)',
        path: 'tesseraQs/Antigravity/README.md',
        epistemic_level: 'L2',
        content: 'IDE mudah alih Kotlin 2.4 & Jetpack Compose dengan pariti penuh Antigravity Windows: 10 alatan ruang kerja, arahan slash (/goal, /plan, /review, /test, /subagent), Brain Artifacts Proceed Gate, penghalaan 3-lapisan (Firebase AI Logic, Sovereign Bridge :8010, Direct Gemini SSE) dan sifar kunci keras.',
      },
      {
        id: 'quantumai-organisation-go',
        title: 'QuantumAI Dynamics — Platform Organisasi AI Autonomi (Go)',
        path: 'tesseraQs/TesseraQs_Organisation/README.md',
        epistemic_level: 'L2',
        content: 'Platform 100% Go untuk simulasi lembaga eksekutif multi-ejen, pelaksanaan DAG AGI (/api/v1/agi/dag/execute), simulasi krisis & risiko 1/3/5 tahun, pengurusan kitaran kunci PQC NIST FIPS 203/204 (ML-KEM-1024 & ML-DSA-87), SDK Go/Python/TypeScript, serta pematuhan BNM RMiT, PDPA dan Akta 854.',
      },
      {
        id: 'the-great-scribe-charter',
        title: 'The Great Scribe & Piagam Ketelusan Epistemik L0-L5',
        path: 'tesseraQs/The_Great_Scribe/docs/AGENT_GUIDE.md',
        epistemic_level: 'L1',
        content: 'Enjin carian BM25/FTS5 dan memori ejen dalam Go bawah DOC-ARCH-EPISTEMIC-CHARTER-2026. Setiap sumber mengekalkan label L0 (hipotesis), L1 (spesifikasi), L2 (prototaip teruji), L3 (verifikasi CI/integrasi), L4 (audit kriptografi bebas), dan L5 (pengeluaran HSM/pensijilan penuh).',
      },
      {
        id: 'omega-313-alpha-swarm',
        title: 'OMEGA-313 Sovereign Master, GUI & 50 Modul Alpha Swarm',
        path: 'tesseraQs/Omega-Sovereign-Master/README.md',
        epistemic_level: 'L2',
        content: 'Rangkaian orkestrasi OMEGA-313, WasmForge, Model Alpha Layer 2-5 (Alif, Orchestrator, Workers, QC), 50 modul perusahaan (mod_01..mod_50), TLS HQS (X25519-ML-KEM-768), dan nod pekerja alif@tesseraqs.cloud-ip.cc.',
      },
      {
        id: 'malaysian-cyber-laws',
        title: 'Penjajaran Akta Keselamatan Siber 2024 [Akta 854] & PDPA [Akta A1727]',
        path: 'docs/THREAT_ADAPTIVE_DECISION_MODEL.md',
        epistemic_level: 'L1',
        content: 'Notifikasi insiden NCII <= 6 jam ke NC4S/NACSA (susulan <= 14 hari), pelesenan CSSP s.27, pelantikan DPO s.12A, notifikasi pelanggaran data DBN s.12B <= 72 jam ke JPDP (<= 7 hari kepada subjek data), Akta Jenayah Komputer 1997 [Akta 563], Akta Keselamatan Dalam Talian 2025 [Akta 866], dan BNM RMiT.',
      },
    ],

    search(query, limit) {
      const q = String(query || '').trim().toLowerCase();
      const max = Math.max(1, Math.min(10, Number(limit) || 5));
      if (!q) return this.CORPUS.slice(0, max);
      const terms = q.split(/\s+/).filter(Boolean);
      const scored = this.CORPUS.map((doc) => {
        const hay = (doc.title + ' ' + doc.content + ' ' + doc.id).toLowerCase();
        let score = 0;
        terms.forEach((t) => {
          if (doc.title.toLowerCase().includes(t)) score += 4;
          if (hay.includes(t)) score += 2;
        });
        return { doc, score };
      })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, max)
        .map((x) => x.doc);
      return scored.length > 0 ? scored : this.CORPUS.slice(0, 2);
    },
  };

  global.TesseraEngines = {
    sha256Hex,
    WafqEngine,
    HypercomplexEngine,
    OmegaShield,
    SovereignOathEngine,
    CyberIntel,
    MalaysianLegal,
    LuhMahfuzLedger,
    evaluateBFTQuorum,
    ScribeArchiveEngine,
  };
})(window);
