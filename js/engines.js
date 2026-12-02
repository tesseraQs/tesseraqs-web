/* ==========================================================================
   tesseraQs Sovereign Browser Engines
   Pure deterministic client-side implementations of:
   - SovereignWafqEngine (3x3 .. 369x369 + DFRYY + RDWT Tensor)
   - OmegaShieldEngine (CMID Tri-Axis + Zabaniyah Gate + Shannon Entropy)
   - CyberIntelEngine (IOC Extraction, Defanging & SHA-256 Evidence Digest)
   - MalaysianLegalEngine (Act 854, PDPA A1727, Act 563, Act 866)
   - LuhMahfuzLedger (SHA-256 Hash-Chained WORM Ledger) & HamalatulArsh BFT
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
    // Deterministic pure-JS fallback only if SubtleCrypto is unavailable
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
          policy_version: '2026.11-TADM-v1',
          appeal_reference: 'APPEAL-WEB-' + now,
        },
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
          policy_version: '2026.11-TADM-v1',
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
        agencies.add('Pengawal Selia Sektor (' + String(input.sectorRegulator).trim() + ')');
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

  global.TesseraEngines = {
    sha256Hex,
    WafqEngine,
    OmegaShield,
    CyberIntel,
    MalaysianLegal,
    LuhMahfuzLedger,
    evaluateBFTQuorum,
  };
})(window);
