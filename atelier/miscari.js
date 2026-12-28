// Poziții noi: _v avânt, _b se apără, _o obosit, _w se bucură, _p se plictisește, _c clipește
{
const og = s => `<g transform="translate(380 0) scale(-1 1)">${s}</g>`;
const pz = (k, e, p, peste = {}) => fig({ ...FIG[k], drept: 0, ...peste, cap: { ...FIG[k].cap, ...peste.cap }, poz: { [e]: p } }, e);
// pleoape: h 1 = închise, h 0 = pe jumătate
const pleoape = (t, h) => h ? F_('M-45-55Q-32-70-19-54-28-39-43-44Z', t, 0) + F_('M-17-54Q-3-69 15-55 6-38-13-43Z', t, 0) + L_('M-43-50q10 8 21 0M-14-50q12 9 26 0', '#2a1410', 4.4)
  : F_('M-46-53Q-32-72-18-53L-22-51Q-32-53-43-51Z', t) + F_('M-18-53Q-3-71 16-54L11-51Q-2-53-14-51Z', t);
const ochelari = h => C_(-33, -52, 15, '#7a2a3a') + C_(-2, -52, 16, '#7a2a3a') + C_(-33, -52, 11, h === 2 ? '#dfe6d4' : '#e0bc98') + C_(-2, -52, 12, h === 2 ? '#dfe6d4' : '#e0bc98') + (h === 2 ? '' : h ? L_('M-41-51q8 7 15 0M-11-51q9 8 18 0', '#1a1010', 4) : F_('M-44-52H-22Q-24-41-33-41-42-41-44-52Z', '#dfe6d4', 0) + F_('M-14-52H10Q8-40-2-40-12-40-14-52Z', '#dfe6d4', 0) + C_(-36, -48, 3.8, '#1a1010') + C_(-6, -48, 4.2, '#1a1010') + L_('M-44-53H-22M-14-53H10', '#5a3020', 3.4)) + L_('M14-54L28-52', '#7a2a3a', 4);
const stropi = l => l.map(q => F_(`M${q[0]} ${q[1] - 13}Q${q[0] + 11} ${q[1] + 3} ${q[0]} ${q[1] + 9} ${q[0] - 11} ${q[1] + 3} ${q[0]} ${q[1] - 13}Z`, '#8fdcff')).join('');
const arc = (d, c = '#ffd070') => L_(d, c, 5);
const geantaMare = (x, y, r, k) => G(F_('M-66-78H62L66 84H-70Z', '#8a2032') + F_('M-66-78H62L64-46H-68Z', '#c84a5a') + F_('M-34-26H30V46H-34Z', '#e8d9b0') + L_('M18-8L-4 22-20 6', '#8a2032', 10) + F_('M-66-80Q0-96 62-80L60-68Q0-82-64-68Z', '#4a1018'), x, y, r, k);

// ---- Radu (desenat cu fața spre stânga, apoi întors) ----
const RT = '#cf9468', R = {
  _c: fig({ ...FIG.radu, cap: { ...FIG.radu.cap, fata: pleoape(RT, 1) } }, 0),
  _v: pz('radu', 0, { h: [218, 226], l: 16, c: -8, n: [168, 176], f: [262, 112], pn: [266, 362, 0], pf: [172, 362, 0], iN: 1, iF: 1, mF: 'palma' }),
  _b: pz('radu', 0, { h: [226, 258], l: -4, c: 10, n: [168, 214], f: [112, 150], pn: [264, 362, 0], pf: [186, 362, 0], iN: 1, iF: 1 }, { spate: 0, cap: { gs: 7 }, guler: 0, pic: { ...FIG.radu.pic, l1: 60, l2: 58 }, fata: K => geantaMare(118, 238, -4, 1.12) + K.N.h }),
  _o: pz('radu', 0, { h: [232, 240], l: -42, c: 22, n: [214, 292], f: [156, 296], pn: [254, 362, 0], pf: [172, 362, 0], iN: 1, iF: 1 }, { guler: 0, cap: { spr: '#2a1810', bland: 1, fata: pleoape(RT, 0) + F_('M-40-19Q-22-27-6-19-6-2-20 1-36 0-40-19Z', '#3a0c10') + F_('M-32-10Q-22-15-14-9-14 8-22 10-32 8-32-10Z', '#e8506a') }, fata: () => stropi([[96, 118], [84, 156], [112, 88]]) }),
  _w: pz('radu', 1, { h: [206, 222], l: 6, c: -4, n: [106, 96], f: [158, 212], pn: [246, 362, 0], pf: [168, 362, 0], iN: -1, iF: -1 }, { guler: 0, cap: { bland: 1 }, pN: 0, fata: K => G(F_('M-19-36H19V34H-19Z', '#1c1c28') + F_('M-13-28H13V22H-13Z', '#8ae0ff', 2) + C_(0, 28, 3, '#8a8a9a'), K.N.m[0] - 12, K.N.m[1] - 20, -16) + K.N.h + G(F_('M0-20Q3-3 20 0 3 3 0 20-3 3-20 0-3-3 0-20Z', '#fffbe0'), 62, 56) + arc('M58 100l-16 6M96 30l-4-16M66 28l-10-12', '#fff0a0') }),
  _p: pz('radu', 0, { h: [200, 218], l: 2, c: -10, n: [138, 158], f: [214, 206], pn: [236, 362, 0], pf: [150, 358, 16], iN: 1, iF: -1, rN: 176 }, { guler: 0, cap: { bland: 1, fata: pleoape(RT, 0) }, fata: K => G(F_('M-13-12H13V12H-13Z', '#2a2836') + C_(0, 0, 11, '#ffd23c') + C_(0, 0, 7, '#fffbe8') + L_('M0 0V-5M0 0L4 2', '#2a2836', 2.4), K.N.m[0] + 16, K.N.m[1] + 2, 0, 1.25) }),
};
// ---- Tanti Veta ----
const papucel = (x, y, r) => G(F_('M-10-8Q22-26 60-22 78-16 74-2 68 10 46 10L-6 10Z', '#c2402a') + F_('M20-20Q42-26 60-22 78-16 74-2 48-8 20-20Z', '#e8806a') + F_('M-10 6L46 8Q68 8 74-2L74 6Q66 16 46 16L-8 14Z', '#2a1410'), x, y, r, 1.1);
const rafieM = (x, y, r, k) => G(L_('M-30-66Q-8-108 26-66', TUS, 15) + L_('M-30-66Q-8-108 26-66', '#a83040', 9) + F_('M-58-66H54L64 76H-68Z', '#f4ead0') + L_('M-60-22H58M-64 24H61M-22-66L-26 76M18-66L22 76', '#2f5590', 8) + L_('M-62 2H60', '#a83040', 7), x, y, r, k);
const TV = '#dcae8a', V = {
  _c: fig({ ...FIG.veta, cap: { ...FIG.veta.cap, fata: ochelari(1) } }, 0),
  _v: pz('veta', 0, { h: [214, 268], l: 16, c: -6, n: [246, 222], f: [218, 110], pn: [240, 362, 0], pf: [174, 362, 0], iN: -1, iF: 1 }, { cap: { bland: 0, spr: '#8a827a' }, pF: 0, fundal: K => FIG.veta.fundal({ ...K, i: 2 }) + papucel(218, 104, -118) }),
  _b: pz('veta', 0, { h: [214, 272], l: 4, c: 8, n: [170, 226], f: [116, 162], pn: [238, 362, 0], pf: [176, 362, 0], iN: 1, iF: 1 }, { cap: { bland: 0, spr: '#8a827a' }, pF: 0, fata: K => rafieM(112, 236, -6, 1.12) + K.N.h + G(MANI.pumn(TV), 116, 158, 190, 1.1) }),
  _o: pz('veta', 0, { h: [220, 274], l: 12, c: 12, n: [276, 216], f: [146, 282], pn: [244, 362, 0], pf: [178, 362, 0], iN: 1, iF: 1 }, { pF: 0, cap: { fata: ochelari(0) + F_('M-40-19Q-22-27-6-19-6-4-20-1-36-2-40-19Z', '#3a0c10') }, fata: () => stropi([[106, 128], [96, 168], [128, 92]]) }),
  _w: pz('veta', 1, { h: [200, 266], l: -2, c: -4, n: [118, 196], f: [104, 178], pn: [226, 362, 0], pf: [162, 362, 0], iN: 1, iF: 1, mN: 'palma', mF: 'palma' }, { pF: 0, cap: { bland: 1 }, fata: () => C_(66, 146, 9, '#f4ecdc') + C_(50, 168, 7, '#f4ecdc') + C_(84, 128, 6, '#f4ecdc') + arc('M52 206l-16 6M46 188H28M100 118l-4-18') }),
  _p: pz('veta', 0, { h: [198, 266], l: -2, c: -6, n: [140, 238], f: [128, 170], pn: [224, 362, 0], pf: [162, 362, 0], iN: 1, iF: 1 }, { pF: 0, fata: K => G(F_('M-22-30H22L4 30Z', '#fff4dc') + F_('M-24-30Q0-48 24-30L18-22H-18Z', '#3a3438'), K.N.m[0] - 14, K.N.m[1] - 6, -10) + K.N.h + [[92, 196, 20], [78, 226, 60], [100, 262, -30], [66, 268, 10]].map(q => G(F_('M0-8Q6 0 0 8-6 0 0-8Z', '#3a3438'), q[0], q[1], q[2])).join('') }),
};
// ---- Mirela ----
const cleste = (x, y, r, k = 1) => G(FIG.mirela.pF(0), x, y, r, k);
const MT = '#dba785', M = {
  _c: fig({ ...FIG.mirela, cap: { ...FIG.mirela.cap, fata: pleoape(MT, 1) } }, 0),
  _v: pz('mirela', 0, { h: [216, 228], l: 16, c: -6, n: [262, 214], f: [284, 122], rF: -24, pn: [262, 362, 0], pf: [172, 362, 0], iN: -1, iF: 1, rN: 0 }, { cap: { bland: 0 } }),
  _b: pz('mirela', 0, { h: [222, 238], l: 12, c: 6, n: [122, 176], f: [116, 136], pn: [256, 362, 0], pf: [178, 362, 0], iN: 1, iF: 1, mN: 'palma', mF: 'palma', rN: 0 }, { pF: 0, pN: 0, brat: { ...FIG.mirela.brat, km: 1.3 }, cap: { bland: 0, fata: pleoape(MT, 1) }, fata: K => FIG.mirela.fata(K) + arc('M58 116l-16-8M50 146H32M58 178l-16 10', '#8fe4ff') }),
  _o: pz('mirela', 0, { h: [214, 238], l: -22, c: 18, n: [196, 292], f: [138, 286], pn: [242, 362, 0], pf: [166, 362, 0], iN: 1, iF: 1, rF: 100, rN: 20 }, { cap: { fata: pleoape(MT, 0) + F_('M-40-19Q-22-27-6-19-6-4-20-1-36-2-40-19Z', '#3a0c10'), par: FIG.mirela.cap.par }, pN: 0, fundal: () => [[268, 34, 17], [288, 12, 13], [250, 14, 11]].map(q => C_(q[0], q[1], q[2], '#a8a4b4') + C_(q[0] + q[2], q[1] + 5, q[2] * .7, '#a8a4b4')).join('') }),
  _w: pz('mirela', 1, { h: [200, 220], l: 2, c: -6, n: [252, 194], f: [106, 122], pn: [234, 362, 0], pf: [162, 362, 0], iN: -1, iF: 1, mF: 'arata', rN: 0 }, { pN: 0, pF: 0, cap: { bland: 1 }, fata: K => FIG.mirela.fata({ ...K, i: 0 }) + cleste(66, 84, -40, 1.05) + arc('M22 72Q30 34 66 36M104 60Q112 92 96 108', '#8fe4ff') }),
  _p: pz('mirela', 0, { h: [200, 220], l: 0, c: -4, n: [262, 92], f: [150, 200], pn: [234, 362, 0], pf: [160, 362, 0], iN: 1, iF: 1, rN: 200 }, { pF: 0, nSub: 0, pN: 0, cap: { fata: pleoape(MT, 0) }, fata: K => FIG.mirela.fata(K) + cleste(K.N.m[0], K.N.m[1], 226, 1) + K.N.h + arc('M288 40l10-12M300 58l14-4', '#fff0a0') }),
};
for (const [k, o] of [['radu', R], ['veta', V], ['mirela', M]]) for (const u in o) FIGURI[k + u] = panza(og(o[u]));
for (const v of [0, 1, 2, 3]) { const n = 'clandestin' + (v ? v + 1 : ''); [0, 1, 2, 3].forEach(i => FIGURI[n + ['', '_a', '_l', '_c'][i]] = panza(clandestin(i, v))); }
}
