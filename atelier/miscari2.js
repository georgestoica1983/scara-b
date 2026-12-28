// Clipit și avânt pentru toți ceilalți inamici, pornind de la poziția lor de așteptare
{
const lumina = c => { const m = /^#(\w)(\w)(\w)$/.exec(c) ? c.replace(/^#(\w)(\w)(\w)$/, '#$1$1$2$2$3$3') : c, n = parseInt(m.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const luma = c => { const [r, g, b] = lumina(c); return .3 * r + .59 * g + .11 * b; };
// găsește ochii (o formă deschisă cu o pupilă în ea) și îi închide de tot sau pe jumătate
const DOAR = { mester: [0, 150], intarziere: [50, 200], platforma: [100, 260] }; // unde să caute ochii, pe înălțime
function ochi(svgText, pleoapa, jumate, nume, unde = [-99, 999]) {
  const z = document.createElement('div'); z.style.cssText = 'position:absolute;left:0;top:0;width:460px;height:380px;visibility:hidden'; z.innerHTML = svgText; document.body.append(z);
  const v = z.firstChild; v.setAttribute('width', 460); v.setAttribute('height', 380); v.style.cssText = 'width:460px;height:380px';
  const f = [...v.querySelectorAll('path,circle,ellipse')].filter(x => !x.closest('clipPath') && /^#[0-9a-f]{3,6}$/i.test(x.getAttribute('fill') || '')).map(x => ({ x, b: x.getBoundingClientRect(), c: x.getAttribute('fill') }));
  const ochii = new Map();
  f.forEach((q, i) => { if (q.x.tagName !== 'circle' || q.b.width > 34 || q.b.width < 5) return; const [r, g] = lumina(q.c); if (!(luma(q.c) < 75 || (r > 150 && g < 80))) return; const mx = q.b.x + q.b.width / 2, my = q.b.y + q.b.height / 2, sus = v.getBoundingClientRect().y; if (my - sus < unde[0] || my - sus > unde[1]) return;
    for (let j = i - 1; j >= Math.max(0, i - 8); j--) { const o = f[j]; if (luma(o.c) > 140 && o.b.width < 84 && o.b.height < 84 && o.b.width > q.b.width * 1.25 && mx > o.b.x && mx < o.b.right && my > o.b.y - 2 && my < o.b.bottom + 2) { if (!ochii.has(o)) ochii.set(o, []); ochii.get(o).push(q); break; } } });
  const NS = 'http://www.w3.org/2000/svg';
  ochii.forEach((pup, o) => {
    const bb = o.x.getBBox(), k = jumate ? .5 : 1, el = o.x; const ultim = pup.at(-1).x, cl = el.cloneNode(true); cl.setAttribute('fill', pleoapa || '#888');
    if (jumate) { const id = 'j' + Math.random().toString(36).slice(2), cp = document.createElementNS(NS, 'clipPath'), re = document.createElementNS(NS, 'rect'); cp.id = id; Object.entries({ x: bb.x - 4, y: bb.y - 4, width: bb.width + 8, height: bb.height * .42 + 4 }).forEach(([a, b]) => re.setAttribute(a, b)); cp.append(re); const g = document.createElementNS(NS, 'g'); g.setAttribute('clip-path', `url(#${id})`); g.append(cl); ultim.after(cp, g); }
    else { ultim.after(cl); }
    const l = document.createElementNS(NS, 'path'), y = bb.y + bb.height * (jumate ? .42 : .56), s = jumate ? 0 : bb.height * .34; l.setAttribute('d', `M${bb.x + bb.width * .1} ${y}Q${bb.x + bb.width / 2} ${y + s} ${bb.x + bb.width * .9} ${y}`); l.setAttribute('fill', 'none'); l.setAttribute('stroke', '#1a1010'); l.setAttribute('stroke-width', Math.max(3.6, bb.height * .16)); l.setAttribute('stroke-linecap', 'round');
    (jumate ? ultim.nextSibling.nextSibling : ultim.nextSibling).after(l);
  });
  if (nume) console.log('OCHI', nume, ochii.size); v.removeAttribute('width'); v.removeAttribute('height'); v.removeAttribute('style'); const h = z.innerHTML; z.remove(); return [h, ochii.size];
}
// culoarea pleoapei la obiecte și animale; la oameni e pielea
const PL = { curentul: '#8cc4d6', intarziere: '#26344a', cazan: '#b8562a', calc: '#2a7a5a', dosar: '#c8904c', trotineta: '#3a3a48', ficus: '#c8683c', xerox: '#a8b0bc', platforma: '#d8902c', registratura: '#8a7a66', cioara: '#3a3a4a', motan: '#8a8078', tonomat: '#7a2448', groapa: '#4a4a56', tramvai: '#a82c2c', gandac: '#8a4a24', maidanez: '#c88444', porumbel: '#7a8cb4', tantar: '#6a4a7a', lift: '#c8782c', antena: '#a8b0c4', vecina: '#d8a07c', familia: '#c88c68', nasul: '#c88c68' };
const OAMENI = ['sandu', 'ceapa', 'difuzor', 'nasutren', 'sforaitor', 'sile', 'tutu', 'bebe', 'locul47', 'supra', 'functionara', 'paznic', 'portar', 'director', 'parcagiu', 'bormasina', 'controlor', 'costel', 'smecher', 'admin', 'taxi', 'gratar', 'parfumuri', 'regina', 'mester'];
const OBIECTE = Object.keys(PL);
const vop = (d, din, in_) => [new RegExp('(' + d + '[^>]*fill=")' + din + '"', 'g'), '$1' + in_ + '"'];
const DIRECT = {
  motan: [vop('d="M-44-22Q', '#d8d040', PL.motan), vop('d="M-30-23h5', '#120c08', PL.motan), [/(<path d="M-14 0h14l-7 9z")/, L_('M-42-18Q-28-8-16-14M28-18Q14-8 2-14', '#120c08', 5) + '$1']],
  groapa: [[/fill="#ffc030"/g, 'fill="#5a5a60"'], [/fill="#1a0a04"/g, 'fill="#5a5a60"']],
  tramvai: [vop('d="M104 118L', '#ffe08a', '#a82a20'), [/fill="#a80c0c"/g, 'fill="#a82a20"']],
  tantar: [vop('r="13"', '#c83a2a', '#6e5c80'), vop('r="4.6"', '#140c08', '#6e5c80'), [/(<path d="M-60-18L-28-12")/, L_('M-54-4Q-42 5-31-4', '#140c08', 4.5) + '$1']],
  antena: [vop('rx="50"', '#ece6d4', PL.antena), vop('r="23"', '#c01c3a', PL.antena), vop('r="12"', '#140a0c', PL.antena), vop('r="5"', '#fff', PL.antena), [/(<path d="M-104-44L14-34)/, L_('M-88-8Q-42 26 4-8', '#2a2836', 7) + '$1']],
  calc: [vop('d="M118 88H168', '#9affb0', '#0e3a2a'), vop('d="M122 108h20', '#0a1420', '#0e3a2a'), [/(<path d="M108 76L172 100)/, L_('M120 124H166M204 124H252', '#9affb0', 9) + '$1']],
  tonomat: [[/>\?<\/text>/g, '>7</text>']],
  bormasina: [[/(<path d="M-43-52l8-5)/, L_('M-40-42l14-16M-4-42l14-16', '#ffffff', 6) + '$1']],
};
// avântul: trupul pe spate, brațul care lovește tras înapoi, invers decât în poziția de atac
function avant(d) {
  const a = d.poz[0], b = d.poz[1], tras = (x, y) => { const dx = x[0] - y[0], dy = x[1] - y[1], L = Math.hypot(dx, dy) || 1, m = Math.min(46, L * .55); return [x[0] + dx / L * m + 14, x[1] + dy / L * m + 4]; };
  return { ...a, h: [a.h[0] + 14, a.h[1] + 7], l: a.l + 17, c: (a.c || 0) - 9, n: tras(a.n, b.n), f: tras(a.f, b.f), rN: a.rN, rF: a.rF, pn: [a.pn[0] + 8, a.pn[1], a.pn[2]], pf: a.pf };
}
const RETUS = {}; // corecturi pentru avânt, unde regula generală nu iese bine
const cuPoz = (k, p, f) => { const v = FIG[k].poz; FIG[k].poz = [p, v[1], v[2]]; try { return f(); } finally { FIG[k].poz = v; } };
const FCT = { sforaitor, locul47 };
for (const k of OAMENI) {
  const p = { ...avant(FIG[k]), ...RETUS[k] }, face = () => FCT[k] ? FCT[k](0) : fig(FIG[k], 0), q = { locul47: .9, supra: .94 }[k] || 1;
  FIGURI[k + '_v'] = panza((q === 1 ? face_ => face_ : s => `<g transform="translate(${190 * (1 - q)} ${364 * (1 - q)}) scale(${q})">${s}</g>`)(cuPoz(k, p, face)));
  const [h, n] = ochi(FIGURI[k], FIG[k].ten, 0, k, DOAR[k]); if (n) FIGURI[k + '_c'] = h;
}
for (const k of OBIECTE) {
  const [h, n] = ochi(FIGURI[k], PL[k], 0, k, DOAR[k]); if (n) FIGURI[k + '_c'] = h;
  const [j] = ochi(FIGURI[k], PL[k], 1, 0, DOAR[k]); // lăsat pe spate, cu picioarele pe loc
  FIGURI[k + '_v'] = j.replace(/^(<svg[^>]*>)([\s\S]*)(<\/svg>)$/, '$1<g transform="matrix(1.03 0 -.13 .95 42 18.2)">$2</g>$3');
}
for (const k in DIRECT) { const v = DIRECT[k].reduce((a, [x, y]) => a.replace(x, y), FIGURI[k]); if (v === FIGURI[k]) console.log('OCHI nimic la', k); FIGURI[k + '_c'] = v; }
['', '2', '3', '4'].forEach((v, i) => { const [j] = ochi(FIGURI['clandestin' + v], ['#b06a2c', '#8a6a52', '#c8743a', '#d8983c'][i], 1); FIGURI['clandestin' + v + '_v'] = j.replace(/^(<svg[^>]*>)([\s\S]*)(<\/svg>)$/, '$1<g transform="matrix(1.03 0 -.16 .94 52 21.8)">$2</g>$3'); });
// șmecherul își ridică ochelarii pe nas (poză întreagă, nu petec)
FIGURI.smecher_c = panza(cuPoz('smecher', { ...FIG.smecher.poz[0], f: [116, 116], iF: 1, mF: 'arata' }, () => fig({ ...FIG.smecher, cap: { ...FIG.smecher.cap, ochi: 1, spr: '#181216', fata: G(FIG.smecher.cap.fata, 0, -13, -7) } }, 0)));
}
