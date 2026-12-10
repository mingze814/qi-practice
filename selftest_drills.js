// Shared by apps/selftest.html and apps/mobile.html. Hand-written (not generated).
// Drill generators: GEN[id]() -> {q, kind: "num"|"vec"|"set"|"choice", ans | options+correct, work}. The ids must match the "drills" entries of selftest/*.json.
// Classic script: the consts below are globals shared with the page, so pages must not redeclare fmt, shuffle, pick, FN, GEN, r1, vecStr, AXIS, norm, ANG, PAULI.
'use strict';
const fmt = x => (Math.abs(x) < 5e-10 ? 0 : +x.toFixed(4)).toString();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const FN = {sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, tanh: Math.tanh, exp: Math.exp, ln: Math.log, log: Math.log2, log2: Math.log2, abs: Math.abs,
  h: x => (x <= 0 || x >= 1) ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x)};

/* ---------- drill generators: each returns {q, kind, ans | options+correct, work} ---------- */
const r1 = () => pick([-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6]);
const vecStr = v => `(${v.map(fmt).join(', ')})`;
const AXIS = [['|0⟩', [0, 0, 1]], ['|1⟩', [0, 0, -1]], ['|+⟩', [1, 0, 0]], ['|−⟩', [-1, 0, 0]], ['|+i⟩', [0, 1, 0]], ['|−i⟩', [0, -1, 0]]];
const norm = v => Math.hypot(...v);
const ANG = [['π/6', Math.PI / 6], ['π/4', Math.PI / 4], ['π/3', Math.PI / 3], ['π/2', Math.PI / 2], ['2π/3', 2 * Math.PI / 3], ['3π/4', 3 * Math.PI / 4]];
const PAULI = {X: {X: [0, 'I'], Y: [1, 'Z'], Z: [3, 'Y']}, Y: {X: [3, 'Z'], Y: [0, 'I'], Z: [1, 'X']}, Z: {X: [1, 'Y'], Y: [3, 'X'], Z: [0, 'I']}}; // [power of i, result]
const GEN = {
  'd-purity': () => { let v; do { v = [r1(), r1(), r1()]; } while (norm(v) > 1); const a = (1 + norm(v) ** 2) / 2;
    return {q: `ρ = ½(I + r·σ) with r = ${vecStr(v)}. &nbsp;tr ρ² = ?`, kind: 'num', ans: a, work: `|r|² = ${fmt(norm(v) ** 2)} ⇒ ½(1 + ${fmt(norm(v) ** 2)}) = ${fmt(a)}`}; },
  'd-mixeig': () => { const [A, B] = shuffle(AXIS).slice(0, 2), p = pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75]); const v = A[1].map((x, i) => p * x + (1 - p) * B[1][i]); const a = (1 + norm(v)) / 2;
    return {q: `ρ = ${p}·${A[0]}⟨·| + ${fmt(1 - p)}·${B[0]}⟨·|. &nbsp;Larger eigenvalue = ?`, kind: 'num', ans: a, work: `r = ${vecStr(v)}, |r| = ${fmt(norm(v))} ⇒ λ₊ = ${fmt(a)}`}; },
  'd-purebloch': () => { const P = pick([['√3/2', '1/2', Math.sqrt(3) / 2, 0.5], ['1/2', '√3/2', 0.5, Math.sqrt(3) / 2], ['1/√2', '−1/√2', Math.SQRT1_2, -Math.SQRT1_2], ['3/5', '4/5', 0.6, 0.8], ['4/5', '−3/5', 0.8, -0.6], ['√3/2', '−1/2', Math.sqrt(3) / 2, -0.5]]);
    const v = [2 * P[2] * P[3], 0, P[2] ** 2 - P[3] ** 2]; return {q: `|ψ⟩ = ${P[0]}|0⟩ ${P[1].startsWith('−') ? '− ' + P[1].slice(1) : '+ ' + P[1]}|1⟩. &nbsp;Bloch vector r = ?`, kind: 'vec', ans: v, work: `(2ab, 0, a² − b²) = ${vecStr(v)}`}; },
  'd-pauli': () => { const n = pick([2, 3]), ps = Array.from({length: n}, () => pick(['X', 'Y', 'Z'])); let ph = 0, cur = 'I';
    for (const p of ps) { if (cur === 'I') cur = p; else { const [k, r] = PAULI[cur][p]; ph += k; cur = r; } }
    const PH = ['', 'i', '−', '−i'], lab = (k, c) => (PH[k % 4] + c).replace(/^$/, 'I'); const truth = lab(ph, cur);
    const all = []; for (const k of [0, 1, 2, 3]) for (const c of ['I', 'X', 'Y', 'Z']) all.push(lab(k, c));
    const opts = shuffle([truth, ...shuffle(all.filter(x => x !== truth)).slice(0, 5)]);
    return {q: `Simplify ${ps.join('')}`, kind: 'choice', options: opts, correct: opts.indexOf(truth), work: `${ps.join('')} = ${truth}`}; },
  'd-rot': () => { const ax = pick(['x', 'y']), [tl, t] = pick(ANG); const v = ax === 'x' ? [0, -Math.sin(t), Math.cos(t)] : [Math.sin(t), 0, Math.cos(t)]; const comp = pick(ax === 'x' ? [1, 2] : [0, 2]);
    return {q: `R<sub>${ax}</sub>(${tl})|0⟩: &nbsp;⟨${'XYZ'[comp]}⟩ = ?`, kind: 'num', ans: v[comp], work: `Rotate ẑ by ${tl} about ${ax}: r = ${vecStr(v)}`}; },
  'd-thermal': () => { const E = pick([2, 3, 4, 5, 9]); const a = (E - 1) / (E + 1);
    return {q: `H = −(ω/2)Z, e<sup>βω</sup> = ${E}. &nbsp;⟨Z⟩ = ?`, kind: 'num', ans: a, work: `p₀ − p₁ = (${E} − 1)/(${E} + 1) = ${fmt(a)}`}; },
  'd-schmidt': () => { let c; do { c = [0, 0, 0, 0].map(() => pick([0, 1, 1, 2])); } while (c.filter(Boolean).length < 2); const N = c.reduce((s, x) => s + x * x, 0), det = (c[0] * c[3] - c[1] * c[2]) / N;
    const a = (1 + Math.sqrt(Math.max(0, 1 - 4 * det * det))) / 2; const terms = ['00', '01', '10', '11'].map((b, i) => c[i] ? `${c[i] === 1 ? '' : c[i]}|${b}⟩` : '').filter(Boolean).join(' + ');
    return {q: `|ψ⟩ = (${terms})/√${N}. &nbsp;Largest Schmidt weight λ₁² = ?`, kind: 'num', ans: a, work: `det Ψ = ${c[0] * c[3] - c[1] * c[2]}/${N} ⇒ λ₁² = (1 + √(1 − 4·${fmt(det * det)}))/2 = ${fmt(a)}`}; },
  'd-entropy': () => { const [tl, t] = pick([['π/8', Math.PI / 8], ['π/6', Math.PI / 6], ['π/5', Math.PI / 5], ['π/3', Math.PI / 3], ['3π/8', 3 * Math.PI / 8]]); const a = FN.h(Math.cos(t) ** 2);
    return {q: `|ψ⟩ = cos(${tl})|00⟩ + sin(${tl})|11⟩. &nbsp;S(ρ<sub>A</sub>) in bits = ?`, kind: 'num', ans: a, work: `h(cos²(${tl})) = h(${fmt(Math.cos(t) ** 2)}) = ${fmt(a)}`}; },
  'd-steer': () => { const [l, v] = pick([...AXIS, ['cos(π/8)|0⟩ + e<sup>iπ/4</sup>sin(π/8)|1⟩', [0.5, 0.5, Math.SQRT1_2]], ['(|0⟩ + e<sup>iπ/3</sup>|1⟩)/√2', [0.5, Math.sqrt(3) / 2, 0]]]); const a = [v[0], -v[1], v[2]];
    return {q: `Shared |Φ⁺⟩. Alice gets outcome ${l}. &nbsp;Bob's Bloch vector = ?`, kind: 'vec', ans: a, work: `|a*⟩: (x, y, z) → (x, −y, z) = ${vecStr(a)}`}; },
  'd-corr': () => { const p = pick([1, 1, 0.9, 0.75, 0.5]), d = pick([0, 30, 45, 60, 90, 120, 135, 180]); const a = -p * Math.cos(d * Math.PI / 180);
    return {q: `Werner p = ${p}, analyser angles differ by ${d}°. &nbsp;E(a, b) = ?`, kind: 'num', ans: a, work: `−p cos ${d}° = ${fmt(a)}`}; },
  'd-chsh': () => { const p = pick([1, 1, 0.9, 0.8]); const ang = () => pick([0, 45, 90, 135, 180, 225, 270, 315]); let A, a; do { A = [ang(), ang(), ang(), ang()]; const E = (x, y) => -p * Math.cos((x - y) * Math.PI / 180); a = Math.abs(E(A[0], A[2]) + E(A[0], A[3]) + E(A[1], A[2]) - E(A[1], A[3])); } while (Math.random() < 0.6 && a < 1.9);
    return {q: `Werner p = ${p}; A₀ = ${A[0]}°, A₁ = ${A[1]}°, B₀ = ${A[2]}°, B₁ = ${A[3]}°. &nbsp;|S| = ?`, kind: 'num', ans: a, work: `Differences A₀−B₀ = ${A[0] - A[2]}°, A₀−B₁ = ${A[0] - A[3]}°, A₁−B₀ = ${A[1] - A[2]}°, A₁−B₁ = ${A[1] - A[3]}° ⇒ |S| = ${fmt(a)}`}; },
  'd-werner': () => { const p = pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]); const a = (1 - 3 * p) / 4;
    return {q: `ρ<sub>W</sub>(${p}). &nbsp;Smallest eigenvalue of ρ<sup>T<sub>B</sub></sup> = ?`, kind: 'num', ans: a, work: `(1 − 3·${p})/4 = ${fmt(a)} ⇒ ${a < 0 ? 'entangled' : 'separable'}`}; },
  'd-channel': () => { const v = [r1(), 0, r1()], ch = pick(['dep', 'pd', 'ad']), g = pick([0.19, 0.36, 0.51, 0.64, 0.75]), c = pick([0, 2]);
    const out = ch === 'dep' ? v.map(x => (1 - g) * x) : ch === 'pd' ? [Math.sqrt(1 - g) * v[0], 0, v[2]] : [Math.sqrt(1 - g) * v[0], 0, g + (1 - g) * v[2]];
    const name = {dep: `depolarising, p = ${g}`, pd: `phase damping, λ = ${g}`, ad: `amplitude damping, γ = ${g}`}[ch];
    return {q: `${name}; input r = ${vecStr(v)}. &nbsp;${'xyz'[c]}′ = ?`, kind: 'num', ans: out[c], work: `r′ = ${vecStr(out)}`}; },
  'd-trdist': () => { const a = [r1(), 0, r1()], b = [r1(), 0, r1()]; const d = norm(a.map((x, i) => x - b[i])) / 2;
    return {q: `r = ${vecStr(a)}, s = ${vecStr(b)}. &nbsp;D(ρ, σ) = ?`, kind: 'num', ans: d, work: `½|r − s| = ${fmt(d)}`}; },
  'd-fid': () => { const al = pick([0, 30, 60, 90]), th = pick([60, 90, 120, 180, 45]); const v = x => [Math.sin(x * Math.PI / 180), 0, Math.cos(x * Math.PI / 180)]; const a = Math.cos(th * Math.PI / 360);
    return {q: `Pure states with r = ${vecStr(v(al))}, s = ${vecStr(v(al + th))}. &nbsp;F = |⟨ψ|φ⟩| = ?`, kind: 'num', ans: a, work: `Angle Θ = ${th}° ⇒ cos(Θ/2) = ${fmt(a)}`}; },
  'd-teleport': () => { const m = [pick([0, 1]), pick([0, 1])]; const opts = ['none', 'X', 'Z', 'ZX (X first)']; const c = m[0] * 2 + m[1];
    return {q: `Teleportation outcome (M₁, M₂) = (${m[0]}, ${m[1]}). &nbsp;Bob's correction?`, kind: 'choice', options: opts, correct: c, work: `Z<sup>${m[0]}</sup>X<sup>${m[1]}</sup>`}; },
  /* ---- tutorial drills (notes/tutorial, bank: selftest/core_tutorial.json) ---- */
  'd-tut-eig2': () => { const a = pick([-2, -1, 0, 1, 2, 3]), d = pick([-2, -1, 0, 1, 2]), br = pick([-2, -1, 0, 1, 2]), bi = pick([-1, 0, 1, 2]); const n = Math.hypot((a - d) / 2, Math.hypot(br, bi)), big = pick([true, false]); const ans = (a + d) / 2 + (big ? n : -n);
    const b = bi === 0 ? `${br}` : `${br === 0 ? '' : br}${bi < 0 ? '−' : br === 0 ? '' : '+'}${Math.abs(bi) === 1 ? '' : Math.abs(bi)}i`, bs = bi === 0 ? `${br}` : `${br === 0 ? '' : br}${bi < 0 ? (br === 0 ? '' : '+') : '−'}${Math.abs(bi) === 1 ? '' : Math.abs(bi)}i`;
    return {q: `${big ? 'Larger' : 'Smaller'} eigenvalue of [[${a}, ${b}], [${bs}, ${d}]] = ?`, kind: 'num', ans, work: `a₀ = (a+d)/2 = ${fmt((a + d) / 2)}, |n| = √(((a−d)/2)² + |b|²) = √(${fmt(((a - d) / 2) ** 2)} + ${br * br + bi * bi}) = ${fmt(n)} ⇒ λ = ${fmt(ans)}`}; },
  'd-tut-ptrace': () => { let c; do { c = [0, 0, 0, 0].map(() => pick([0, 1, 1, 2, -1])); } while (c.filter(Boolean).length < 2); const N = c.reduce((s, x) => s + x * x, 0);
    const which = pick(['A00', 'A01', 'B00', 'B01']); const v = {A00: c[0] ** 2 + c[1] ** 2, A01: c[0] * c[2] + c[1] * c[3], B00: c[0] ** 2 + c[2] ** 2, B01: c[0] * c[1] + c[2] * c[3]}[which] / N;
    const terms = ['00', '01', '10', '11'].map((b, i) => c[i] ? `${c[i] === 1 ? '+' : c[i] === -1 ? '−' : c[i] > 0 ? '+' + c[i] : '−' + -c[i]}|${b}⟩` : '').filter(Boolean).join(' ').replace(/^\+/, '');
    const rule = {A00: 'row 0 of C · row 0 of C (ρ_A = CC†)', A01: 'row 0 · row 1 of C (ρ_A = CC†)', B00: 'column 0 · column 0 of C (ρ_B = CᵀC*)', B01: 'column 0 · column 1 of C (ρ_B = CᵀC*)'}[which];
    return {q: `|ψ⟩ = (${terms})/√${N}. &nbsp;(ρ<sub>${which[0]}</sub>)<sub>${which[1]}${which[2]}</sub> = ?`, kind: 'num', ans: v, work: `C = [[${c[0]}, ${c[1]}], [${c[2]}, ${c[3]}]]/√${N}; ${rule} = ${fmt(v * N)}/${N} = ${fmt(v)}`}; },
  'd-tut-ctrl': () => { const g = pick(['CNOT₁→₂', 'CNOT₂→₁', 'CZ', 'SWAP', 'C₀NOT₁→₂']); const a = pick([0, 1]), b = pick([0, 1]); let s = 1, o;
    if (g === 'CNOT₁→₂') o = [a, a ^ b]; else if (g === 'CNOT₂→₁') o = [a ^ b, b]; else if (g === 'CZ') { o = [a, b]; s = a & b ? -1 : 1; } else if (g === 'SWAP') o = [b, a]; else o = [a, (1 - a) ^ b];
    const lab = (sg, x) => `${sg < 0 ? '−' : ''}|${x[0]}${x[1]}⟩`, truth = lab(s, o);
    const all = []; for (const sg of [1, -1]) for (const x of [[0, 0], [0, 1], [1, 0], [1, 1]]) all.push(lab(sg, x));
    const opts = shuffle([truth, ...shuffle(all.filter(x => x !== truth && (!x.startsWith('−') || g === 'CZ'))).slice(0, 3)]);
    const form = {'CNOT₁→₂': '|0⟩⟨0|⊗1 + |1⟩⟨1|⊗X', 'CNOT₂→₁': '1⊗|0⟩⟨0| + X⊗|1⟩⟨1|', CZ: '|0⟩⟨0|⊗1 + |1⟩⟨1|⊗Z', SWAP: 'Σ|ba⟩⟨ab|', 'C₀NOT₁→₂': '|0⟩⟨0|⊗X + |1⟩⟨1|⊗1 (control on 0)'}[g];
    return {q: `${g} |${a}${b}⟩ = ?`, kind: 'choice', options: opts, correct: opts.indexOf(truth), work: `${g} = ${form} ⇒ ${truth}`}; },
  'd-tut-thermal': () => { const E = pick([2, 3, 4, 7, 9]), what = pick(['p1', 'S', 'E']); const p1 = 1 / (E + 1), p0 = E / (E + 1);
    const ans = what === 'p1' ? p1 : what === 'S' ? FN.h(p1) : -(p0 - p1) / 2;
    const q = {p1: 'excited-state population p₁', S: 'S(ρ<sub>β</sub>) in bits', E: '⟨E⟩ in units of ω'}[what];
    const work = {p1: `p₀/p₁ = e<sup>βω</sup> = ${E} ⇒ p₁ = 1/(${E}+1) = ${fmt(p1)}`, S: `p₁ = 1/${E + 1} ⇒ S = h(${fmt(p1)}) = ${fmt(ans)}`, E: `⟨E⟩ = −(ω/2)(p₀ − p₁) = −(ω/2)·${fmt(p0 - p1)} = ${fmt(ans)}ω`}[what];
    return {q: `H = −(ω/2)Z, e<sup>βω</sup> = ${E}. &nbsp;${q} = ?`, kind: 'num', ans, work}; },
  'd-tut-pcomm': () => { const n = pick([3, 4, 5]), L = ['I', 'X', 'Y', 'Z', 'X', 'Y', 'Z']; const P = Array.from({length: n}, () => pick(L)), Q = Array.from({length: n}, () => pick(L));
    const cl = P.map((p, k) => p !== 'I' && Q[k] !== 'I' && p !== Q[k] ? k + 1 : 0).filter(Boolean); const opts = ['commute', 'anticommute'];
    return {q: `Do ${P.join('')} and ${Q.join('')} commute?`, kind: 'choice', options: opts, correct: cl.length % 2, work: `clashing sites: ${cl.length ? cl.join(', ') : 'none'} (${cl.length}, ${cl.length % 2 ? 'odd' : 'even'}) ⇒ ${opts[cl.length % 2]}`}; },
  /* ---- Problem Set 3 drills (bank: selftest/core_part2.json) ---- */
  'd-hadamard-sign': () => { const n = pick([2, 3, 4]), x = Array.from({length: n}, () => pick([0, 1])), z = Array.from({length: n}, () => pick([0, 1])); const both = x.map((a, i) => a & z[i]).reduce((s, a) => s + a, 0); const opts = ['+1', '−1'];
    return {q: `x = ${x.join('')}, z = ${z.join('')}. &nbsp;(−1)<sup>x·z</sup> = ?`, kind: 'choice', options: opts, correct: both % 2, work: `positions with x<sub>i</sub> = z<sub>i</sub> = 1: ${both} ⇒ x·z = ${both % 2} (mod 2) ⇒ ${opts[both % 2]}`}; },
  'd-dj-outcome': () => { const n = pick([2, 3]); let s; do { s = Array.from({length: n}, () => pick([0, 1])); } while (!s.some(Boolean) && Math.random() < 0.7); const c = pick([0, 1]);
    const terms = s.map((b, i) => b ? `x<sub>${i + 1}</sub>` : '').filter(Boolean), f = terms.length ? terms.join(' ⊕ ') + (c ? ' ⊕ 1' : '') : String(c);
    const all = []; for (let k = 0; k < 2 ** n; k++) all.push(k.toString(2).padStart(n, '0')); const truth = s.join('');
    const opts = shuffle([truth, ...shuffle(all.filter(a => a !== truth)).slice(0, 3)]);
    return {q: `Deutsch–Jozsa, n = ${n}, f = ${f}. &nbsp;Measured z = ?`, kind: 'choice', options: opts, correct: opts.indexOf(truth), work: `f = s·x ⊕ c with s = ${truth}${c ? ', c = 1 (global sign only)' : ''} ⇒ z = s = ${truth}${s.some(Boolean) ? ' (balanced)' : ' (constant)'}`}; },
  'd-grover-k': () => { let N, M, th, kr; do { N = pick([4, 8, 16, 32, 64, 128, 256]); M = pick([1, 1, 2, 3, 4]); th = Math.asin(Math.sqrt(M / N)); kr = Math.PI / (4 * th) - 0.5; } while (M / N >= 0.3 || Math.abs((kr % 1) - 0.5) < 0.12);
    const k = Math.round(kr), P = Math.sin((2 * k + 1) * th) ** 2, askP = Math.random() < 0.5;
    return {q: `Grover, N = ${N}, M = ${M} marked. &nbsp;${askP ? 'Success probability at the optimal k' : 'Optimal number of iterations k'} = ?`, kind: 'num', ans: askP ? P : k, work: `sin θ = √(${M}/${N}) ⇒ θ = ${fmt(th)}; k = π/(4θ) − ½ = ${fmt(kr)} ⇒ k = ${k}; P = sin²(${2 * k + 1}θ) = ${fmt(P)}`}; },
  'd-simon-solve': () => { const s = pick([1, 2, 3, 4, 5, 6, 7]), dot = (a, b) => { let c = a & b, p = 0; while (c) { p ^= c & 1; c >>= 1; } return p; }; const perp = [1, 2, 3, 4, 5, 6, 7].filter(z => !dot(z, s)); const [z1, z2] = shuffle(perp).slice(0, 2);
    const b = v => v.toString(2).padStart(3, '0'), eq = z => b(z).split('').map((c, i) => c === '1' ? `s<sub>${i + 1}</sub>` : '').filter(Boolean).join(' ⊕ ') + ' = 0';
    const opts = [1, 2, 3, 4, 5, 6, 7].map(b);
    return {q: `Simon, n = 3. Two runs gave z = ${b(z1)} and z = ${b(z2)}. &nbsp;The hidden s ≠ 000 is ?`, kind: 'choice', options: opts, correct: s - 1, work: `${eq(z1)}, ${eq(z2)} (mod 2) ⇒ s = ${b(s)}`}; },
  /* ---- tutorial T11 drills (bank: selftest/core_tutorial.json). The sign / z·s = 0 drills are covered by d-hadamard-sign and d-simon-solve ---- */
  'd-tut-gf2': () => { const n = pick([3, 4]), dot = (a, b) => { let c = a & b, p = 0; while (c) { p ^= c & 1; c >>= 1; } return p; }; const s = 1 + Math.floor(Math.random() * (2 ** n - 1)); const perp = []; for (let z = 1; z < 2 ** n; z++) if (!dot(z, s)) perp.push(z);
    let zs, cand; do { zs = shuffle(perp).slice(0, n - 1); cand = []; for (let t = 1; t < 2 ** n; t++) if (zs.every(z => !dot(z, t))) cand.push(t); } while (cand.length !== 1);
    const b = v => v.toString(2).padStart(n, '0'), all = []; for (let t = 1; t < 2 ** n; t++) all.push(b(t)); const truth = b(s), opts = shuffle([truth, ...shuffle(all.filter(a => a !== truth)).slice(0, 5)]);
    return {q: `n = ${n}. Runs gave z = ${zs.map(b).join(', ')} (all with z·s = 0 mod 2). &nbsp;The hidden s ≠ 0 is ?`, kind: 'choice', options: opts, correct: opts.indexOf(truth), work: `Each z gives a parity equation on the s<sub>i</sub>; eliminate mod 2 ⇒ s = ${truth}`}; },
  'd-tut-grover': () => { const N = pick([4, 8, 8, 16]), a = Array.from({length: N}, () => pick([-2, -1, 0, 1, 2, 3, 4])), m = a.reduce((x, y) => x + y, 0) / N, j = Math.floor(Math.random() * N), ans = 2 * m - a[j];
    return {q: `Inversion about the mean D: a → 2ā − a on the amplitudes (${a.join(', ')}). &nbsp;New amplitude at position ${j + 1} (counting from 1) = ?`, kind: 'num', ans, work: `ā = ${fmt(a.reduce((x, y) => x + y, 0))}/${N} = ${fmt(m)} ⇒ 2·${fmt(m)} − (${a[j]}) = ${fmt(ans)}`}; },
  /* ---- Problem Set 4 drills (bank: selftest/core_part2.json) ---- */
  'd-pe-prob': () => { const t = pick([2, 3]), N = 2 ** t, [s, phi] = pick([['1/3', 1 / 3], ['1/6', 1 / 6], ['1/8', 1 / 8], ['3/8', 3 / 8], ['1/5', 0.2], ['2/3', 2 / 3], ['5/6', 5 / 6], ['1/12', 1 / 12]]), y = Math.floor(Math.random() * N);
    let re = 0, im = 0; for (let k = 0; k < N; k++) { re += Math.cos(2 * Math.PI * k * (phi - y / N)); im += Math.sin(2 * Math.PI * k * (phi - y / N)); } const p = (re * re + im * im) / (N * N), d = phi - y / N;
    return {q: `Phase estimation, t = ${t} counting qubits, φ = ${s}. &nbsp;p(y = ${y}) = ?`, kind: 'num', ans: p, work: `δ = φ − y/${N} = ${fmt(d)}; p = sin²(${N}πδ)/(${N * N} sin²(πδ)) = ${fmt(p)}`}; },
  'd-qft-entry': () => { const N = pick([4, 8]), x = Math.floor(Math.random() * N), y = Math.floor(Math.random() * N);
    if (Math.random() < 0.5) { const th = ((x * y) % N) / N; return {q: `F<sub>${N}</sub>: ⟨y|F|x⟩ = N<sup>−1/2</sup>e<sup>2πiθ</sup> for x = ${x}, y = ${y}. &nbsp;θ (a fraction of a turn, mod 1) = ?`, kind: 'num', ans: th, work: `θ = xy/N = ${x * y}/${N} ≡ ${fmt(th)} (mod 1)`}; }
    const r = (N - x) % N, opts = Array.from({length: N}, (_, i) => `|${i}⟩`); return {q: `F<sub>${N}</sub>² |${x}⟩ = ?`, kind: 'choice', options: opts, correct: r, work: `F² : |x⟩ → |−x mod ${N}⟩ = |${r}⟩`}; },
  'd-pc-factor': () => { const c = 1 + Math.floor(Math.random() * 7), j = pick([1, 2, 3]), w = 2 ** (3 - j), a = ((c * w) / 4) % 2;
    return {q: `N = 8, P<sub>c</sub> with c = ${c} = ⊗ diag(1, e<sup>iθ<sub>j</sub></sup>), qubit 1 = most significant. &nbsp;θ<sub>${j}</sub>/π (mod 2) = ?`, kind: 'num', ans: a, work: `weight w = ${w}: θ = 2π·${c}·${w}/8 = π·${c * w}/4 ≡ ${fmt(a)}π`}; },
  'd-htest': () => { const [s, phi] = pick([['1/8', 1 / 8], ['1/6', 1 / 6], ['1/12', 1 / 12], ['3/8', 3 / 8], ['1/3', 1 / 3], ['1/4', 1 / 4], ['5/12', 5 / 12]]), im = Math.random() < 0.4;
    const a = im ? (1 + Math.sin(2 * Math.PI * phi)) / 2 : Math.cos(Math.PI * phi) ** 2;
    return {q: `Hadamard test, U|u⟩ = e<sup>2πiφ</sup>|u⟩, φ = ${s}${im ? ', with S<sup>†</sup> on the control before the second H' : ''}. &nbsp;p(0) = ?`, kind: 'num', ans: a, work: im ? `(1 + sin 2π·${s})/2 = ${fmt(a)}` : `cos²(π·${s}) = (1 + cos 2π·${s})/2 = ${fmt(a)}`}; },
  /* ---- tutorial T13 / T10 drills (bank: selftest/core_tutorial.json) ---- */
  'd-tut-shift-diag': () => { const N = pick([4, 8]), n = N === 4 ? 2 : 3, L = ['1', 'T', 'S', 'ST', 'Z', 'ZT', 'S†', 'S†T'], str = c => Array.from({length: n}, (_, i) => L[(c * 2 ** (n - 1 - i) * (8 / N)) % 8]).join('⊗'); const c = 1 + Math.floor(Math.random() * (N - 1)), truth = str(c);
    const others = [...new Set(Array.from({length: N - 1}, (_, i) => str(i + 1)).filter(s => s !== truth))]; const opts = shuffle([truth, ...shuffle(others).slice(0, 3)]);
    return {q: `N = ${N}: P<sub>${c}</sub> = Σ<sub>y</sub> ω<sup>${c}y</sup>|y⟩⟨y| = ?`, kind: 'choice', options: opts, correct: opts.indexOf(truth), work: `qubit weights ${Array.from({length: n}, (_, i) => 2 ** (n - 1 - i)).join(', ')}: phase 2π·${c}·w/${N} per qubit (½ turn = Z, ¼ = S, ⅛ = T) ⇒ ${truth}`}; },
  'd-tut-hadamard-test-p0': () => { const [re, im] = pick([[0.5, 0.5], [0.8, 0.6], [0.6, -0.8], [0, 1], [-0.6, 0.6], [0.3, -0.4]]), useIm = Math.random() < 0.5, a = (1 + (useIm ? im : re)) / 2;
    const z = `${re}${im < 0 ? ' − ' : ' + '}${Math.abs(im)}i`;
    return {q: `⟨ψ|U|ψ⟩ = ${z}. Hadamard test${useIm ? ' with S<sup>†</sup> on the control before the second H' : ''}. &nbsp;p(0) = ?`, kind: 'num', ans: a, work: `p(0) = (1 + ${useIm ? 'Im' : 'Re'})/2 = (1 + ${useIm ? im : re})/2 = ${fmt(a)}`}; },
  'd-tut-binfrac': () => { const n = pick([3, 4]), x = 1 + Math.floor(Math.random() * (2 ** n - 1)), j = 1 + Math.floor(Math.random() * n), m = n - j + 1, v = (x % 2 ** m) / 2 ** m, b = x.toString(2).padStart(n, '0');
    return {q: `n = ${n}, x = ${b}. In F|x⟩ one qubit is (|0⟩ + e<sup>2πiθ</sup>|1⟩)/√2 with θ = 0.x<sub>${j}</sub>…x<sub>${n}</sub>. &nbsp;θ = ?`, kind: 'num', ans: v, work: `last ${m} bit${m > 1 ? 's' : ''} of ${b}: ${(x % 2 ** m).toString(2).padStart(m, '0')}₂/${2 ** m} = ${fmt(v)}`}; },
  /* ---- Problem Set 5 drills (banks: selftest/core_part2.json, core_part3.json) ---- */
  'd-order-mod': () => { const [N, a] = pick([[15, 2], [15, 4], [15, 7], [15, 8], [15, 11], [15, 13], [15, 14], [21, 2], [21, 4], [21, 5], [21, 8], [21, 10], [21, 13], [21, 16], [21, 17], [35, 2], [33, 2], [33, 10]]);
    const pw = []; let x = 1, r = 0; do { x = (x * a) % N; r++; pw.push(x); } while (x !== 1);
    return {q: `Order of ${a} modulo ${N}: the smallest r ≥ 1 with ${a}<sup>r</sup> ≡ 1 (mod ${N}). &nbsp;r = ?`, kind: 'num', ans: r, work: `${a}<sup>k</sup> mod ${N} for k = 1, 2, …: ${pw.join(', ')} ⇒ r = ${r}`}; },
  'd-shor-good': () => { const gcd = (u, v) => v ? gcd(v, u % v) : u; const [N, a] = pick([[15, 2], [15, 7], [15, 11], [15, 14], [21, 2], [21, 4], [21, 5], [21, 8], [21, 13], [21, 20], [35, 2], [35, 6], [35, 34], [33, 2], [33, 10], [33, 32]]);
    let x = 1, r = 0; do { x = (x * a) % N; r++; } while (x !== 1); let truth, why;
    if (r % 2) { truth = 'fails: r is odd'; why = `r = ${r} is odd`; } else { const y = Number(BigInt(a) ** BigInt(r / 2) % BigInt(N)); if (y === N - 1) { truth = 'fails: a<sup>r/2</sup> ≡ −1 (mod N)'; why = `r = ${r}, a<sup>r/2</sup> ≡ ${y} ≡ −1`; } else { const f = [gcd(y - 1, N), gcd(y + 1, N)].sort((u, v) => u - v); truth = `factors ${f[0]} and ${f[1]}`; why = `r = ${r}, x = a<sup>r/2</sup> ≡ ${y}: gcd(${y - 1}, ${N}) = ${f[0]}, gcd(${y + 1}, ${N}) = ${f[1]}`; } }
    const pf = [3, 5, 7, 11].filter(q => N % q === 0), fake = pf.length > 1 ? `factors ${pf[0]} and ${N / pf[0]}` : 'factors 1 and ' + N, all = ['fails: r is odd', 'fails: a<sup>r/2</sup> ≡ −1 (mod N)', fake, `factors 1 and ${N}`];
    const opts = shuffle([truth, ...shuffle([...new Set(all)].filter(o => o !== truth && !(o.startsWith('factors') && truth.startsWith('factors')))).slice(0, 3)]);
    return {q: `Shor with N = ${N}, a = ${a} (the order finder returns the true order r). &nbsp;Outcome of the classical post-processing?`, kind: 'choice', options: opts, correct: opts.indexOf(truth), work: why}; },
  'd-cond-info': () => { const SA = pick([0.5, 1, 1.5, 2]), SB = pick([0.5, 1, 1.5, 2]), lo = Math.abs(SA - SB), hi = SA + SB, SAB = lo + 0.5 * Math.floor(Math.random() * ((hi - lo) / 0.5 + 1)), ask = pick(['cond', 'cond', 'mi']);
    const a = ask === 'cond' ? SAB - SB : SA + SB - SAB;
    return {q: `A two-party state has S(A) = ${SA}, S(B) = ${SB}, S(AB) = ${SAB} bits. &nbsp;${ask === 'cond' ? 'S(A|B)' : 'I(A:B)'} = ?`, kind: 'num', ans: a, work: ask === 'cond' ? `S(A|B) = S(AB) − S(B) = ${SAB} − ${SB} = ${fmt(a)}${a < 0 ? ' (negative ⇒ entangled)' : ''}` : `I = S(A) + S(B) − S(AB) = ${SA} + ${SB} − ${SAB} = ${fmt(a)}`}; },
  'd-hbin-bloch': () => { const R = pick([0.2, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), lam = (1 + R) / 2, a = FN.h(lam);
    return {q: `ρ = ½(I + r·σ) with |r| = ${R}. &nbsp;S(ρ) in bits (2 decimals) = ?`, kind: 'num', tol: 0.01, ans: a, work: `λ = (1 + ${R})/2 = ${fmt(lam)} ⇒ S = h(${fmt(lam)}) = ${fmt(a)}`}; },
  'd-helstrom': () => { const c2 = pick([0.5, 0.25, 0.75, 0.36, 0.64]), s = Math.sqrt(1 - c2), P = (1 + s) / 2, ask = pick(['P', 'P', 'I']), a = ask === 'P' ? P : 1 - FN.h(P);
    return {q: `Two equiprobable pure states with |⟨ψ|φ⟩|² = ${c2}. &nbsp;${ask === 'P' ? 'Best single-shot success probability P (Helstrom)' : 'Information I = 1 − h(P) from the optimal measurement, in bits (2 decimals)'} = ?`, kind: 'num', tol: ask === 'P' ? 0.005 : 0.01, ans: a, work: `P = ½(1 + √(1 − ${c2})) = ${fmt(P)}${ask === 'I' ? `; I = 1 − h(${fmt(P)}) = ${fmt(a)}` : ''}`}; },
  'd-rhon-weight': () => { const lam = pick([0.9, 0.8, 0.75, 0.7]), n = pick([3, 4, 5]), k = pick([1, 2]), C = (m, j) => j === 0 ? 1 : C(m, j - 1) * (m - j + 1) / j, v = lam ** (n - k) * (1 - lam) ** k, a = C(n, k) * v;
    return {q: `ρ has eigenvalues (${lam}, ${fmt(1 - lam)}). In ρ<sup>⊗${n}</sup> the eigenvalue ${lam}<sup>${n - k}</sup>·${fmt(1 - lam)}<sup>${k}</sup> occurs C(${n}, ${k}) times. &nbsp;Total weight (multiplicity × value) = ?`, kind: 'num', ans: a, work: `C(${n}, ${k}) = ${C(n, k)}; value = ${fmt(v)}; weight = ${fmt(a)}`}; },
  /* ---- tutorial T6 / T12 / T14 drills (bank: selftest/core_tutorial.json) ---- */
  'd-tut-cf': () => { const [N, r] = pick([[15, 4], [15, 3], [15, 5], [21, 6], [21, 5], [21, 4], [35, 12], [35, 6]]), Q = 2 ** Math.ceil(2 * Math.log2(N)), gcd = (u, v) => v ? gcd(v, u % v) : u;
    let s; do { s = 1 + Math.floor(Math.random() * (r - 1)); } while (gcd(s, r) !== 1); const y = Math.round(s * Q / r);
    const quo = []; let n = y, d = Q; while (d) { quo.push(Math.floor(n / d)); [n, d] = [d, n % d]; }
    let p0 = 1, p1 = quo[0], q0 = 0, q1 = 1; const conv = [[p1, q1]]; for (const a of quo.slice(1)) { [p0, p1] = [p1, a * p1 + p0]; [q0, q1] = [q1, a * q1 + q0]; conv.push([p1, q1]); }
    const best = conv.filter(c => c[1] < N).pop();
    return {q: `Shor, N = ${N}, Q = ${Q}: you measure y = ${y}. &nbsp;Denominator of the last convergent of y/Q that is below N = ?`, kind: 'num', ans: best[1], work: `Euclid on (${y}, ${Q}): [${quo.join('; ')}]; convergents ${conv.map(c => c[0] + '/' + c[1]).join(', ')} ⇒ ${best[0]}/${best[1]}`}; },
  'd-tut-ent-list': () => { const L = pick([['½, ¼, ¼', [1 / 2, 1 / 4, 1 / 4]], ['½, ¼, ⅛, ⅛', [1 / 2, 1 / 4, 1 / 8, 1 / 8]], ['⅓, ⅓, ⅓', [1 / 3, 1 / 3, 1 / 3]], ['⅓, ⅓, ⅙, ⅙', [1 / 3, 1 / 3, 1 / 6, 1 / 6]], ['¼, ¼, ¼, ⅛, ⅛', [1 / 4, 1 / 4, 1 / 4, 1 / 8, 1 / 8]], ['½, ⅙, ⅙, ⅙', [1 / 2, 1 / 6, 1 / 6, 1 / 6]], ['¾, ⅛, ⅛', [3 / 4, 1 / 8, 1 / 8]]]), a = -L[1].reduce((t, p) => t + p * Math.log2(p), 0);
    return {q: `Entropy H of the distribution (${L[0]}) in bits (2 decimals) = ?`, kind: 'num', tol: 0.01, ans: a, work: `Σ p·log(1/p) = ${fmt(a)} (log 3 = 1.585, log 6 = 2.585; group equal entries)`}; },
  'd-tut-fibre': () => { const [N, a] = pick([[15, 7], [15, 2], [15, 11], [21, 2], [21, 4], [21, 5], [21, 8]]), M = pick([8, 16]), cnt = {}; for (let x = 0, v = 1; x < M; x++, v = (v * a) % N) cnt[v] = (cnt[v] || 0) + 1;
    const sizes = Object.values(cnt), rank = sizes.length, big = Math.max(...sizes) / M, ask = pick(['rank', 'big']); const list = Array.from({length: M}, (_, x) => { let v = 1; for (let i = 0; i < x; i++) v = (v * a) % N; return v; }).join(', ');
    return {q: `|Ψ⟩ = M<sup>−1/2</sup> Σ<sub>x&lt;${M}</sub> |x⟩|${a}<sup>x</sup> mod ${N}⟩ (values: ${list}). &nbsp;${ask === 'rank' ? 'Schmidt rank' : 'Largest Schmidt weight λ<sub>max</sub>'} = ?`, kind: 'num', ans: ask === 'rank' ? rank : big, work: `fibre sizes ${sizes.join(', ')} of ${M}: rank = ${rank} (number of distinct values), λ = size/${M}, λ<sub>max</sub> = ${fmt(big)}`}; },
};
