// Scara B — motorul jocului
const $ = s => document.querySelector(s), app = $('#scr'), mod = $('#mod');
// ALEA e întâmplarea din reguli; în cursa zilei pornește din dată, deci iese la fel pentru toți. Imaginile folosesc rv.
let ALEA = Math.random; const rv = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function semana(k) { if (!S?.zi) { ALEA = Math.random; return; } let h = 2166136261; for (const c of S.zi + '|' + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619); ALEA = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const locH = () => S.et + '.' + S.col;
const rnd = (a, b) => a + Math.floor(ALEA() * (b - a + 1)), alege = a => a[rnd(0, a.length - 1)];
const amesteca = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let RAPID = false; // teste automate
const stai = ms => RAPID ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
const CHEIE = 'scara-b-cursa', CHEIE_R = 'scara-b-record', CHEIE_S = 'scara-b-sunet', CHEIE_D = 'scara-b-dificultate', CHEIE_T = 'scara-b-trepte', CHEIE_E = 'scara-b-erou', CHEIE_P = 'scara-b-poveste', CHEIE_G = 'scara-b-ghid', CHEIE_ZC = 'scara-b-zi-cursa', CHEIE_Z = 'scara-b-zile'; // trepte: cea mai mare treaptă deschisă, pe erou
const citeste = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const scrie = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };

let S = null; // cursa curentă
let C = null; // lupta curentă
const regula = k => S?.regula === k;
const act = () => S?.act || 1, enMax = () => (regula('curent') ? C?.tura > 1 ? 4 : 2 : 3) + (C?.st.verde || 0) + ['generator', 'lustra', 'video', 'boiler'].filter(are).length;
const locul = (et, a = act()) => a === 4 ? et < 0 ? 'Peron' : et >= 8 ? 'Capul trenului' : 'Vagonul ' + (et + 1) : a === 3 ? et < 0 ? 'Intrarea principală' : et >= NR ? 'Camera 13' : 'Ghișeul ' + (et + 1) : a === 2 ? et < 0 ? 'Strada' : et >= NR ? 'Capăt de linie' : 'Stația ' + (et + 1) : et < 0 ? 'Intrare' : et >= NR ? 'Terasă' : et ? 'Etajul ' + et : 'Parter';
const fundal = () => act() === 4 ? decor(S.et >= NR ? S.boss === 'intarziere' ? 'peron' : 'restaurant' : S.et % 2 ? 'culoar' : 'compart') : act() === 1 ? S.et >= NR ? terasa() : S.et % 2 ? palier() : casaScarii() : act() === 3 ? decor(S.et >= NR ? 'camera' : S.et % 2 ? 'ghisee' : 'hol') : S.et >= NR ? decor(S.boss === 'tramvai' ? 'capat' : 'piata') : decor(S.et % 2 ? 'piata' : 'strada');
const dif = () => DIFICULTATI[S?.dif] || DIFICULTATI.normal; // cursele vechi sunt pe Normal
const tr = n => S?.dif === 'normal' && (S.tr || 0) >= n; // e activă treapta n?
const LUPTE_ACT = [, LUPTE, LUPTE2, LUPTE3, LUPTE4], locPot = () => tr(4) ? 2 : 3;
const dInamic = (m, e) => daune(Math.max(1, Math.round((m.d + Math.floor((e.st.minute || 0) / 10)) * dif().dm * (tr(9) ? 1.12 : 1))), e.st, C.st);
const eroul = () => S?.erou || 'radu'; // cursele vechi nu au erou salvat
const aMea = k => !CARTI[k].e || CARTI[k].e === eroul();
const salveaza = () => { if (!S || S.proba) return; scrie(S.zi ? CHEIE_ZC : CHEIE, S); S.pachet.forEach(c => vazut('c', c.id)); S.rel.forEach(r => vazut('o', r)); S.pot.forEach(p => vazut('p', p)); };
// albumul: c cărți, o obiecte, p poțiuni, i inamici doborâți
const CHEIE_A = 'scara-b-album'; let ALBUM = null;
function vazut(f, id) { if (RAPID || S?.proba) return; ALBUM ||= citeste(CHEIE_A) || {}; const g = ALBUM[f] ||= {}; if (!g[id]) { g[id] = 1; scrie(CHEIE_A, ALBUM); } }
Object.defineProperty(window, 'NR', { get: () => act() === 4 ? 8 : 11 }); // rânduri pe hartă; trenul e mai scurt

/* ---------- Sunet ---------- */
let AC = null, sunet = citeste(CHEIE_S) !== false;
function ton(f, d = .12, tip = 'square', v = .06, f2 = f, dupa = 0) {
  if (!sunet || RAPID) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + dupa, o = AC.createOscillator(), g = AC.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d);
  } catch { }
}
const SUN = {
  lov: () => { ton(190, .13, 'sawtooth', .1, 50); ton(90, .15, 'square', .07, 35); }, bloc: () => ton(330, .12, 'triangle', .13, 520), carte: () => ton(520, .06, 'triangle', .08, 700),
  bani: () => { ton(990, .08); ton(1320, .16, 'square', .05, 1320, .07); }, rau: () => ton(280, .22, 'sawtooth', .05, 140), bun: () => { ton(440, .1, 'triangle', .1); ton(660, .15, 'triangle', .1, 660, .09); },
  castig: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, .2, 'square', .05, f, i * .12)), pierd: () => [392, 330, 262, 196].forEach((f, i) => ton(f, .3, 'triangle', .1, f, i * .2)), pas: () => { ton(140, .06, 'square', .05, 90); ton(160, .06, 'square', .05, 100, .13); }
};

/* ---------- Muzică ----------
   Fișierele din sunet/ au 0,25 s înainte și 0,5 s după buclă, ca reluarea să nu se audă. */
const PIESE = { bloc: 66.2824, lupta1: 56.4705, cartier: 49.5540, lupta2: 52.3636, boss: 90.6667, institutie: 53.3333, lupta3: 64, tren: 64, lupta4: 82.0310 };
const CUSUT = { bloc: 0.2017, lupta1: 0.49, cartier: 0.5259, lupta2: 0.3863, boss: 0.1867, institutie: 0.1797, lupta3: 0.3029, tren: 0.5509, lupta4: 0.5958 }; // unde se lipește bucla, în locul cel mai liniștit
const HARTI = ['bloc', 'cartier', 'institutie', 'tren']; // muzica de hartă
const CHEIE_M = 'scara-b-muzica'; let volM = citeste(CHEIE_M) ?? (sunet ? 60 : 0); const M = { poz: {}, buf: {}, acum: null, vrea: null, pornit: false };
const volum = () => (volM / 100) ** 1.6 * .8;
function contextAudio() { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended' && !document.hidden) AC.resume(); } catch { } return AC; }
function opreste(s, d = .9) {
  if (!s) return; if (s.el) { const v = s.el.volume, t0 = Date.now(), k = setInterval(() => { const f = 1 - (Date.now() - t0) / (d * 1000); if (f <= 0) { clearInterval(k); s.el.pause(); } else s.el.volume = v * f; }, 60); return; }
  const t = AC.currentTime; M.poz[s.k] = (t - s.t) % PIESE[s.k]; s.g.gain.cancelScheduledValues(t); s.g.gain.setValueAtTime(s.g.gain.value, t); s.g.gain.linearRampToValueAtTime(0, t + d); s.n.stop(t + d + .05);
}
async function canta(k) {
  if (RAPID || !M.pornit) return; M.vrea = k; const tinta = volM ? k : null; if ((M.acum?.k || null) === tinta) return;
  if (!tinta) { opreste(M.acum, .3); M.acum = null; return; }
  if (!contextAudio()) return;
  try { M.buf[k] ||= fetch(`sunet/${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)); await M.buf[k]; }
  catch { // deschis direct de pe disc: redare simplă
    if (M.vrea !== k || M.acum?.k === k || !volM) return; opreste(M.acum); const el = new Audio(`sunet/${k}.mp3`); el.loop = true; el.volume = volum(); M.acum = { k, el }; el.play().catch(() => { }); return;
  }
  const buf = await M.buf[k]; if (M.vrea !== k || M.acum?.k === k || !volM) return; // între timp s-a schimbat ecranul
  opreste(M.acum); const n = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; n.buffer = buf; n.loop = true; n.loopStart = CUSUT[k]; n.loopEnd = CUSUT[k] + PIESE[k]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volum(), t + 1.1); n.connect(g).connect(AC.destination); const p = HARTI.includes(k) ? M.poz[k] || 0 : 0; // harta continuă de unde a rămas
  n.start(t, CUSUT[k] + p); M.acum = { k, n, g, t: t - p };
  for (const q in M.buf) if (q !== k && q !== HARTI[act() - 1]) delete M.buf[q]; // pe telefon, memoria contează
}
const potriveste = () => canta(C && !C.gata ? C.fel === 'boss' ? 'boss' : 'lupta' + act() : HARTI[act() - 1]);
function schimbaVolum(v) { volM = v; scrie(CHEIE_M, v); if (!v || !M.acum) return potriveste(); if (M.acum.el) M.acum.el.volume = volum(); else { const g = M.acum.g.gain, t = AC.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(volum(), t, .05); } }
for (const ev of ['pointerup', 'keydown']) document.addEventListener(ev, () => { if (!M.pornit) { M.pornit = true; contextAudio(); potriveste(); } }, { capture: true });
document.addEventListener('visibilitychange', () => { if (M.acum?.el) document.hidden ? M.acum.el.pause() : M.acum.el.play().catch(() => { }); if (AC) document.hidden ? AC.suspend() : AC.resume(); });
function ecranSunet() {
  fereastra(`<h2>Sunet</h2><div class="ajut sunet"><label for="volm"><b>Muzică</b> <span id="volt">${volM ? volM + '%' : 'oprită'}</span></label><input type="range" id="volm" min="0" max="100" step="5" value="${volM}"><button class="btn alt" id="efe" aria-pressed="${sunet}">Efecte: ${sunet ? 'pornite' : 'oprite'}</button></div><button class="btn" data-x>Gata</button>`, bara);
  $('#volm').oninput = e => { $('#volt').textContent = +e.target.value ? e.target.value + '%' : 'oprită'; schimbaVolum(+e.target.value); };
  $('#efe').onclick = e => { sunet = !sunet; scrie(CHEIE_S, sunet); e.target.textContent = `Efecte: ${sunet ? 'pornite' : 'oprite'}`; e.target.setAttribute('aria-pressed', sunet); SUN.carte(); };
}

/* ---------- Text ---------- */
const cuDe = n => { const r = Math.abs(n) % 100; return Math.abs(n) >= 20 && (r === 0 || r >= 20) ? n + ' de' : '' + n; };
const val = c => { const k = CARTI[c.id]; return c.u ? k.u : k.v; };
const costBaza = c => { const k = CARTI[c.id]; return c.u && k.cu != null ? k.cu : k.c; };
const cost = c => typeof costBaza(c) === 'number' && c.zero ? 0 : costBaza(c);
function descriere(c) {
  const k = CARTI[c.id], v = val(c);
  return k.d.replace(/\{([DB]?)(\d)(?:\|([^|}]+)\|([^}]+))?\}/g, (_, tip, i, sg, pl) => {
    const b = v[+i]; let n = b;
    if (C && tip === 'D') n = daune(b, C.st, null, k.m ? v[1] : 1);
    if (C && tip === 'B') n = aparare(b);
    const cls = n > b ? 'sus' : n < b ? 'minus' : '';
    if (!sg) return `<b class="${cls}">${n}</b>`;
    const s = n === 1 ? '1' : cuDe(n), [nr, de] = s.split(' ');
    return `<b class="${cls}">${nr}</b>${de ? ' de' : ''} ${n === 1 ? sg : pl}`;
  }).replace(/(Expus|Moleșit|Bârf[ăa]|Nervi[i]?|Apărare|Reflexe|Oboseală|Sacoș(?:e|ele|ă)(?![a-zăâîșț])|Tensiune(?:a)?|Cămar[ăa])/g, '<b>$1</b>');
}
// pe telefon, cartea din mână arată doar numele și cifrele; textul întreg apare când o atingi
function peScurt(c) {
  const k = CARTI[c.id], v = val(c), o = [], ori = k.d.match(/de (\d) ori|de (două) ori\./), x = ori && k.t === 'atac' && !/Dacă|cât de|X ori/.test(k.d) ? '×' + (ori[1] || 2) : '';
  const D = k.d.match(/\{D(\d)/), B = k.d.match(/\{B(\d)/), cif = (ic, n, b, y = '') => o.push(`<span class="${n > b ? 'sus' : n < b ? 'minus' : ''}">${simb(ic)}${n}${y}</span>`);
  if (D) { const b = v[+D[1]]; cif('atac', C ? daune(b, C.st, null, k.m ? v[1] : 1) : b, b, x); } if (B) { const b = v[+B[1]]; cif('bloc', C ? aparare(b) : b, b); }
  for (const [ic, re] of [['barfa', /\{(\d)\} Bârfă/], ['tens', /\{(\d)\} Tensiune/], ['sacose', /\{(\d)\|Sacoș/], ['nervi', /\{(\d)\} Nervi/], ['expus', /\{(\d)\} Expus/], ['molesit', /\{(\d)\} Moleșit/], ['camara', /\{(\d)\} în Cămară/]]) { const m = k.d.match(re); if (m && o.length < 2) cif(ic, v[+m[1]], v[+m[1]]); }
  const lung = Math.max(...k.n.split(/[ -]/).map(w => w.length));
  return `<span class="mini"><b style="font-size:${Math.min(k.n.length > 17 ? 11 : 13, 118 / lung).toFixed(1)}px">${k.n}${c.u ? '+' : ''}</b><i${x && o.length > 1 ? ' class="lat"' : ''}>${o.join('')}</i></span>`;
}
function htmlCarte(c, extra = '', tag = 'button') {
  const k = CARTI[c.id], q = cost(c), b = k.c;
  return `<${tag} class="card ${k.t} r${k.r} ${c.u ? 'plus' : ''} ${extra.cls || ''}" ${extra.at || ''}><span class="cost ${typeof q === 'number' && q < b ? 'jos' : q === '–' ? 'nu' : ''}">${q}</span><span class="nm">${k.n}</span><span class="art">${artaCarte(c.id)}</span><span class="tp">${TIPURI[k.t]}${k.r > 0 && k.r < 4 ? ', ' + RARIT[k.r] : ''}</span><span class="ds"><span>${descriere(c)}</span></span>${extra.mini ? peScurt(c) : ''}${c.u ? '<i class="stea"></i>' : ''}</${tag}>`;
}
const cuvinte = c => { const t = CARTI[c.id].d, o = []; for (const s of ['camara', 'comanda', 'tens', 'sacose', 'expus', 'molesit', 'barfa', 'nervi']) if (new RegExp({ camara: 'Cămar', comanda: 'deoparte', tens: 'Tensiun', sacose: 'Sacoș', expus: 'Expus', molesit: 'Moleșit', barfa: 'Bârf', nervi: 'Nerv' }[s]).test(t)) o.push(`<b>${STARI[s][0]}:</b> ${{ camara: 'oprește daune după Apărare și nu dispare.', comanda: 'cărțile puse deoparte așteaptă „Livrare completă”.', tens: 'la 10 sare siguranța: îi lovește pe toți cu atât plus 5 și îți dă 1 energie și 5 Apărare.', sacose: 'fiecare îți dă 1 Apărare la finalul turei.', expus: '+50% daune primite din atacuri.', molesit: '−25% daune date.', barfa: 'pierde atâta viață la începutul turei, apoi scade cu 1.', nervi: 'daune în plus la fiecare lovitură.' }[s]}`); if (/consumă/.test(t)) o.push('<b>Se consumă:</b> o folosești o singură dată pe luptă.'); return o.join(' '); };

/* ---------- Bara de sus ---------- */
function bara() {
  potriveste();
  $('#bar').classList.toggle('on', !!S); $('#bar').classList.toggle('inlupta', !!C); if (!S) return;
  $('#hp').textContent = `${S.hp}/${S.max}`; $('#lei').textContent = S.lei;
  $('#et').textContent = locul(S.et).replace('Etajul', 'Et.').replace('Stația', 'St.').replace('Capăt de linie', 'Capăt').replace('Ghișeul', 'Gh.').replace('Intrarea principală', 'Intrare');
  $('#rel').innerHTML = S.rel.map(r => `<button data-tip="${RELICVE[r][0]}|${RELICVE[r][1]}" aria-label="${RELICVE[r][0]}">${obiect(r)}</button>`).join('');
  $('#pots').innerHTML = [0, 1, 2].slice(0, locPot()).map(i => S.pot[i] ? `<button data-pot="${i}" data-tip="${POTIUNI[S.pot[i]].n}|${POTIUNI[S.pot[i]].d}" aria-label="Poțiune: ${POTIUNI[S.pot[i]].n}">${svgPot(S.pot[i])}</button>` : '<i></i>').join('');
  $('#bp').innerHTML = `${simb('pachet')}<span>${S.pachet.length}</span>`; $('#bs').innerHTML = simb(sunet || volM ? 'sunet' : 'mut');
}

/* ---------- Ferestre ---------- */
let inchideMod = null;
function fereastra(html, laInchis) { mod.innerHTML = `<div class="in">${html}</div>`; mod.classList.add('on'); mod.scrollTop = 0; inchideMod = laInchis || null; ascundeTip(); mod.querySelector('.btn,button')?.focus({ preventScroll: true }); }
const gata = v => { mod.classList.remove('on'); mod.innerHTML = ''; const f = inchideMod; inchideMod = null; f?.(v); };
function veziTeanc(titlu, l) {
  const s = [...l].sort((a, b) => a.id.localeCompare(b.id));
  fereastra(`<h2>${titlu} (${l.length})</h2><div class="cs">${s.map(c => htmlCarte(c, {}, 'div')).join('') || '<p>Nimic aici.</p>'}</div><button class="btn" data-x>Închide</button>`);
}
function alegeCarte(titlu, filtru, imb) {
  const l = S.pachet.filter(filtru); if (!l.length) return Promise.resolve(null);
  return new Promise(rez => {
    const lista = () => {
      fereastra(`<h2>${titlu}</h2><div class="cs">${l.map((c, i) => htmlCarte(c, { at: `data-i="${i}"` })).join('')}</div><button class="btn alt" data-x>Renunță</button>`, () => rez(null));
      mod.querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); conf(l[b.dataset.i]); });
    };
    const conf = c => {
      fereastra(`<h2>${imb ? 'Îmbunătățești cartea?' : 'Scoți cartea?'}</h2><div class="per">${htmlCarte(c, {}, 'div')}${imb ? `<span class="b" style="font-size:32px">→</span>${htmlCarte({ ...c, u: 1 }, {}, 'div')}` : ''}</div><div class="per" style="gap:14px"><button class="btn" id="mda">Da</button><button class="btn alt" id="mnu">Înapoi</button></div>`, () => rez(null));
      $('#mda').onclick = () => { inchideMod = null; gata(); SUN.bun(); rez(c); }; $('#mnu').onclick = lista;
    };
    lista();
  });
}
const ajutor = () => { fereastra(`<h2>Cum se joacă</h2><div class="ajut">
<p><b>Scopul:</b> pleci de la Scara B cu o întrebare și cauți răspunsul din om în om. Urci blocul până pe terasă, apoi străbați cartierul până la capătul liniei de tramvai și intri în Instituție, până la camera 13. De acolo te întorci acasă cu trenul de noapte. În tunel, o tură, nu se vede ce pregătesc inamicii.</p>
<p><b>Harta:</b> mergi din oprire în oprire, doar pe drumurile desenate. Cele luminate sunt la un pas. Ține apăsat pe o oprire ca să vezi unde poți ajunge de acolo.</p>
<p><b>Cursa zilei:</b> un singur act, același pentru toți, cu o regulă nouă în fiecare zi. Contează prima încercare, iar rezultatul îl poți trimite prietenilor.</p><p><b>Lupta:</b> în fiecare tură ai 3 energie și tragi 5 cărți. Numărul din colț e costul. Trage cartea spre inamic sau apas-o de două ori.</p>
<p><b>Semnul de deasupra inamicului</b> arată ce va face: o stea roșie cu un număr înseamnă atac. Dacă nu lovești tu primul, apără-te.</p>
<p><b>PV</b> sunt punctele tale de viață. Nu se refac singure între lupte.</p>
<p><b>Apărarea</b> oprește daunele, dar dispare la începutul turei tale.</p>
<p><b>După luptă</b> alegi o carte nouă. Un pachet mic și bun bate unul mare, așa că poți și să refuzi.</p>
<p><b>Dificultatea:</b> „La plimbare” e pentru început. Pe „Pe bune”, fiecare victorie cu un erou îi deschide o treaptă mai grea, până la a zecea.</p>
<p><b>Taste:</b> 1–9 alege o carte, Enter o joacă, săgețile schimbă ținta, E încheie tura.</p>
<p>Cursa se salvează singură în browserul tău. Dacă ieși în mijlocul unei lupte, lupta o iei de la capăt.</p></div>${S ? '' : '<button class="btn" id="prb">Joacă lupta de probă</button>'}<button class="btn ${S ? '' : 'alt'}" data-x>Am înțeles</button>`); if ($('#prb')) $('#prb').onclick = e => { e.stopPropagation(); gata(); scrie(CHEIE_G, 1); luptaProba(); }; };

/* ---------- Harta ---------- */
const SIMB_NOD = { L: 'lupta', E: 'elita', P: 'popas', M: 'magazin', I: 'eveniment', C: 'comoara' };
const NUME_NOD = { L: 'Luptă', E: 'Luptă grea', P: 'Popas', M: 'Non-stop', I: 'Întâmplare', C: 'Debara' };
function genHarta() {
  const scurt = NR < 10, rC = scurt ? 3 : 5, rG = scurt ? 2 : 4; const h = Array.from({ length: NR }, () => Array(5).fill(null)), st = amesteca([0, 1, 2, 3, 4]);
  for (let p = 0; p < 5; p++) {
    let c = p < 3 ? st[p] : rnd(0, 4);
    for (let r = 0; r < NR; r++) {
      h[r][c] ||= { l: [] };
      if (r === NR - 1) break;
      let ops = [c - 1, c, c + 1].filter(n => n >= 0 && n < 5 && !(n < c && h[r][c - 1]?.l.includes(c)) && !(n > c && h[r][c + 1]?.l.includes(c)));
      const n = alege(ops); if (!h[r][c].l.includes(n)) h[r][c].l.push(n); c = n;
    }
  }
  for (let r = 0; r < NR; r++) for (let c = 0; c < 5; c++) {
    const n = h[r][c]; if (!n) continue;
    const par = r ? h[r - 1].filter(p => p?.l.includes(c)).map(p => p.t) : [];
    if (r === 0) n.t = 'L'; else if (r === rC) n.t = 'C'; else if (r === NR - 1) n.t = 'P';
    else for (let i = 0; i < 30; i++) {
      const x = ALEA(); const e = tr(1) ? .185 : .115; n.t = x < e ? 'E' : x < e + .11 ? 'P' : x < e + .2 ? 'M' : x < e + .43 ? 'I' : 'L';
      if ((r < rG && 'EP'.includes(n.t)) || (r === NR - 2 && n.t === 'P') || (r < 2 && n.t === 'M') || (n.t !== 'L' && n.t !== 'I' && par.includes(n.t))) { n.t = 'L'; continue; }
      break;
    }
  }
  // garantează cel puțin o luptă grea și un magazin
  const t = h.flatMap((r, i) => r.filter(Boolean).map(n => [i, n]));
  if (!t.some(([, n]) => n.t === 'E')) alege(t.filter(([i, n]) => i > rC && i < NR - 1))[1].t = 'E';
  if (!t.some(([, n]) => n.t === 'M')) alege(t.filter(([i, n]) => i > 1 && i < NR - 1 && i !== rC && (scurt || i < 5) && n.t !== 'E'))[1].t = 'M';
  return h;
}
const alSefului = (a, fara) => alege(LUPTE_ACT[a].boss.map(x => x[0]).filter(x => x !== fara));
function curseGoala(cine, nivel = 'normal', treapta = 0) {
  const E = EROI[cine], bun = nivel === 'usor';
  ALEA = Math.random; S = { erou: cine, dif: nivel, tr: nivel === 'normal' ? treapta : 0, hp: E.hp, max: E.hp, lei: 99, pachet: E.pachet.map(id => ({ id })), rel: [E.rel], pot: bun ? ['socata'] : [], et: -1, col: -1, drum: [], act: 1, boss: '', lupte: 0, ev: [], cur: null, ultim: '', noroc: -5, sansaPot: 40, scoase: 0, stat: { dobor: 0, daune: 0, carti: 0 } };
}
function curseNoua(cine = 'radu', nivel = 'normal', treapta = 0) {
  curseGoala(cine, nivel, treapta);
  if (tr(5)) S.pachet.push({ id: 'restanta' }); S.boss = alSefului(1); S.harta = genHarta();
  const v = citeste(CHEIE_P) || {}; if (!RAPID && !v[cine]) { v[cine] = 1; scrie(CHEIE_P, v); S.cur = { t: 'intro' }; return reia(); } // povestea, doar prima dată cu fiecare erou
  salveaza(); ecranHarta();
}
const liber = (r, c) => S.et === -1 ? r === 0 : r === S.et + 1 && S.harta[S.et][S.col].l.includes(c);
// geometria hărții, în procente din lățimea și înălțimea drumurilor
const HX = c => c * 20 + 10, HY = r => (NR - 1 - r + .5) / NR * 100;
const curba = (r, c, d) => r < 0 ? [50, 104, 50, 101, HX(d), 100, HX(d), HY(0)] : r === NR - 1 ? [HX(c), HY(r), HX(c), 1, 50, 3, 50, 0] : [HX(c), HY(r), HX(c), HY(r) - 4, HX(d), HY(r + 1) + 4, HX(d), HY(r + 1)];
const peCurba = (q, t) => { const u = 1 - t, f = i => u * u * u * q[i] + 3 * u * u * t * q[i + 2] + 3 * u * t * t * q[i + 4] + t * t * t * q[i + 6]; return [f(0), f(1)]; };
// toate opririle și drumurile la care mai poți ajunge pornind dintr-un loc
function deAici(r, c) {
  const nod = new Set([r + '.' + c]), dr = new Set(); let rand = [c];
  for (let q = r; q < NR - 1; q++) { const urm = new Set(); rand.forEach(a => S.harta[q][a].l.forEach(d => { dr.add(q + '.' + a + '.' + d); nod.add(q + 1 + '.' + d); urm.add(d); })); rand = [...urm]; }
  rand.forEach(a => dr.add(NR - 1 + '.' + a + '.b')); return { nod, dr };
}
const CAMERE = 8; // primele opt sunt locuite, ultimele patru sunt holuri, puse în spatele opririlor
const camera = (r, c, nod) => { const k = nod ? CAMERE + (r + c * 3) % 4 : (r * 3 + c * 5) % CAMERE; // imaginea vine din stil, după act
  return `<i class="cam"><i style="background-position:${k % 4 / 3 * 100}% ${Math.floor(k / 4) / 2 * 100}%"></i></i>`; };
function ecranHarta() {
  C = null; S.cur = null; salveaza(); bara(); ascundeTip();
  let rows = '', nod = '', lin = ''; const a1 = act() === 1, a2 = act() === 2, a3 = act() === 3, a4 = act() === 4, pfx = 'img/h_o' + (a1 ? '' : act());
  const facut = (r, c) => S.drum[r] === c, inca = S.et >= 0 ? deAici(S.et, S.col) : null;
  const drum = (r, c, d, sef) => { const f = !sef && facut(r, c) && facut(r + 1, d), k = r + '.' + c + '.' + (sef ? 'b' : d), stins = !f && inca && !inca.dr.has(k), q = curba(r, c, d), p = `<path d="M${q[0]} ${q[1]}C${q.slice(2).join(' ')}"`;
    // scări în bloc, străzi în cartier, covor de hol la Instituție, podețe între vagoane
    const st = [['#17100b', 21], ...f ? [['#d8452f', 15], ['#8f2418', 15, '3 6']] : a1 ? [['#d9a765', 15], ['#94602f', 15, '3 6']] : a2 ? [['#646a80', 15], ['#fff4dc', 2.5, '9 8']] : a3 ? [['#e0c070', 15], ['#3f8a78', 9]] : [['#c4ccd8', 15], ['#6a7488', 15, '2 5']]];
    if (f) st.push(['#fff0cf', 5, '5 11']); // urme de pași
    lin += `<g data-dr="${k}"${stins ? ' class="stins"' : ''}>${st.map(([co, w, l]) => `${p} stroke="${co}" stroke-width="${w}"${l ? ` stroke-dasharray="${l}"` : ''}/>`).join('')}</g>`; };
  for (let r = NR - 1; r >= 0; r--) {
    rows += `<div class="rd"><span>${a2 || a3 || a4 ? r + 1 : r || 'P'}</span>${[0, 1, 2, 3, 4].map(c => camera(r, c, S.harta[r][c])).join('')}</div>`;
    S.harta[r].forEach((n, c) => {
      if (!n) return;
      if (r < NR - 1) n.l.forEach(d => drum(r, c, d)); else drum(r, c, 0, 1);
      const l = liber(r, c), g = r <= S.et, st = !l && !facut(r, c) && (g || inca && !inca.nod.has(r + '.' + c));
      nod += `<button class="nod ${l ? 'liber' : g ? 'gata' : ''} ${facut(r, c) ? 'aici' : ''} ${st ? 'stins' : ''}" data-r="${r}" data-c="${c}" ${l ? '' : 'aria-disabled="true" tabindex="-1"'} style="left:calc(var(--st) + (100% - var(--st)) * ${HX(c) / 100});top:${HY(r)}%" aria-label="${NUME_NOD[n.t]}, ${locul(r).toLowerCase()}" data-tip="${NUME_NOD[n.t]}|${{ L: 'Lei și o carte nouă.', E: 'Inamic puternic. Lasă în urmă un obiect.', P: 'Recuperezi viață sau îmbunătățești o carte.', M: 'Cărți, obiecte și poțiuni pe lei.', I: 'Se poate întâmpla orice.', C: 'Un obiect pe gratis.' }[n.t]}"><img src="${pfx}_${n.t}.webp" alt="" draggable="false">${simb(SIMB_NOD[n.t])}</button>`;
    });
  }
  const bl = S.et === NR - 1;
  app.innerHTML = `<div class="map a${act()} ${a4 && S.et >= 0 ? 'plecat' : ''}">${a4 ? '<div class="camp" aria-hidden="true"><b><i></i></b></div>' : ''}<div class="bloc" style="--st:${innerWidth > 640 ? 58 : 34}px"><div class="acop"></div><button class="bossn ${bl ? 'liber' : ''}" ${bl ? '' : 'disabled'} data-boss data-tip="${INAMICI[S.boss].n}|Te așteaptă ${a4 ? S.boss === 'intarziere' ? 'pe ultimul peron' : 'în capul trenului' : a3 ? 'în camera 13' : a2 ? 'la capăt de linie' : 'pe terasă'}." aria-label="Boss: ${INAMICI[S.boss].n}">${SPR[S.boss]}</button>${rows}<svg class="tv" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">${lin.replace(/<path/g, '<path vector-effect="non-scaling-stroke"')}</svg>${nod}<div class="intr"><i></i></div><div class="omul" aria-hidden="true"><span>${SPR[S.erou]}</span></div></div><div class="leg">${S.zi ? `<button class="zir" data-tip="${REGULI[S.regula].join('|')}"><b>Cursa zilei:</b> ${REGULI[S.regula][0]}</button>` : ''}${Object.keys(SIMB_NOD).map(k => `<span>${simb(SIMB_NOD[k])}${NUME_NOD[k]}</span>`).join('')}</div></div>`;
  const m = $('.map'), b = $('.bloc'), sus = b.offsetTop + HY(Math.min(NR - 1, S.et + 1)) / 100 * b.clientHeight - 62, tinta = bl ? 0 : m.scrollHeight - m.clientHeight - Math.max(0, S.et - 1) * 104; m.scrollTop = Math.min(tinta, sus); // pe ecrane joase, oprirea următoare trebuie să se vadă
  asazaOmul(S.et < 0 ? [50, 104] : [HX(S.col), HY(S.et)]);
  app.querySelectorAll('.nod.liber').forEach(b => b.onclick = () => { if (!lung) mergi(+b.dataset.c, () => intra(+b.dataset.r, +b.dataset.c)); });
  if (bl) $('.bossn').onclick = () => mergi(0, () => { S.et = NR; S.cur = { t: 'lupta', inam: [S.boss], fel: 'boss' }; SUN.pas(); reia(); });
  trasee($('.bloc'));
}
// omulețul: stă la oprirea ta și merge pe drum până la următoarea
function asazaOmul([x, y]) { const o = $('.omul'); if (!o) return; const st = parseFloat($('.bloc').style.getPropertyValue('--st')); o.style.left = `calc(${st}px + (100% - ${st}px) * ${x / 100})`; o.style.top = y + '%'; }
let peDrum = null;
function mergi(d, apoi) {
  if (peDrum) return; if (RAPID || matchMedia('(prefers-reduced-motion:reduce)').matches) return apoi();
  const q = curba(S.et, S.col, d), o = $('.omul'), m = $('.map'), dur = 950, t0 = performance.now(), b = $('.bloc'), s0 = m.scrollTop, dy = (q[7] - q[1]) / 100 * b.clientHeight, s1 = Math.max(0, Math.min(m.scrollHeight - m.clientHeight, s0 + (S.et < 0 ? 0 : dy)));
  let pas = 0; ascundeTip(); aprinde(null); m.classList.add('merge'); o.classList.add('merge'); o.classList.toggle('stg', q[6] < q[0] - 1);
  const gata_ = () => { if (!peDrum) return; cancelAnimationFrame(peDrum.id); clearTimeout(peDrum.plasa); removeEventListener('pointerdown', gata_, true); peDrum = null; if (o.isConnected) apoi(); };
  const cadru = t => { if (!peDrum) return; if (!o.isConnected) return gata_(); const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; asazaOmul(peCurba(q, e)); m.scrollTop = s0 + (s1 - s0) * e; const p = Math.floor(k * 4); if (p > pas && p < 4) { pas = p; SUN.pas(); } if (k >= 1) return gata_(); peDrum.id = requestAnimationFrame(cadru); };
  peDrum = { id: requestAnimationFrame(cadru), plasa: setTimeout(gata_, dur + 500) }; // plasa: dacă pagina e ascunsă, cadrele se opresc
  setTimeout(() => peDrum && addEventListener('pointerdown', gata_, true), 0);
}
// ții apăsat pe o oprire (sau treci cu mausul peste ea): se aprind drumurile care pornesc de acolo
let lung = false;
function aprinde(n) {
  const b = $('.bloc'); if (!b) return; b.classList.toggle('arata', !!n); const v = n && deAici(+n.dataset.r, +n.dataset.c);
  b.querySelectorAll('.nod').forEach(x => x.classList.toggle('on', !!v && v.nod.has(x.dataset.r + '.' + x.dataset.c))); b.querySelectorAll('g[data-dr]').forEach(x => x.classList.toggle('on', !!v && v.dr.has(x.dataset.dr)));
}
function trasee(b) {
  let ceas = 0, x0 = 0, y0 = 0; const stop = () => { clearTimeout(ceas); if (lung) { aprinde(null); ascundeTip(); setTimeout(() => lung = false, 60); } };
  b.addEventListener('pointerdown', e => { const n = e.target.closest('.nod'); lung = false; if (!n || peDrum || e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; ceas = setTimeout(() => { lung = true; aprinde(n); arataTip(n); }, 380); });
  b.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 12 && !lung) clearTimeout(ceas); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, stop));
  b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') aprinde(null); });
  b.addEventListener('contextmenu', e => { if (e.target.closest('.nod')) e.preventDefault(); });
  b.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !peDrum) aprinde(e.target.closest('.nod')); });
  b.addEventListener('focusin', e => { if (e.target.matches('.nod:focus-visible')) aprinde(e.target); }); b.addEventListener('focusout', () => aprinde(null));
}
function intra(r, c) {
  semana(`nod${r}.${c}`);
  SUN.pas(); S.et = r; S.col = c; S.drum[r] = c; const t = S.harta[r][c].t;
  if (t === 'L' || t === 'E') {
    const l = LUPTE_ACT[act()][t === 'E' ? 'elita' : S.lupte < (act() === 1 ? 3 : 2) ? 'usor' : 'greu'].filter(x => x.join() !== S.ultim), i = alege(l);
    S.ultim = i.join(); S.cur = { t: 'lupta', inam: regula('musafiri') && t === 'L' && i.length < 4 ? [...i, alege([, ['tantar', 'maidanez', 'gandac'], ['cioara'], ['dosar'], ['clandestin']][act()])] : i, fel: t === 'E' ? 'elita' : 'lupta' }; if (t === 'L') S.lupte++;
  } else if (t === 'P') S.cur = { t: 'popas' };
  else if (t === 'M') S.cur = { t: 'magazin', marfa: genMarfa() };
  else if (t === 'C') S.cur = { t: 'comoara', r: relicvaNoua(), lei: catiLei(rnd(24, 38)) };
  else { const tot = INTAMPLARI.filter(e => (e.act || 1) === act() && (!e.e || e.e === eroul())); let l = tot.filter(e => !S.ev.includes(e.id)); if (!l.length) { S.ev = []; l = tot; } const ale = l.filter(e => e.e), e = alege(ale.length && ALEA() < .4 ? ale : l); S.ev.push(e.id); S.cur = { t: 'ev', id: e.id }; }
  reia();
}
function reia() { salveaza(); bara(); ({ lupta: ecranLupta, popas: ecranPopas, magazin: ecranMagazin, comoara: ecranComoara, ev: ecranEv, premii: ecranPremii, sef: ecranSef, intro: ecranIntro })[S.cur?.t]?.() ?? (S.cur || ecranHarta()); }

/* ---------- Cursa: ajutoare ---------- */
const catiLei = n => Math.round(n * (tr(3) ? .75 : 1));
function relicvaNoua(fara = []) { const l = Object.keys(RELICVE).filter(r => RELICVE[r][2] === undefined && !S.rel.includes(r) && !fara.includes(r)); return l.length ? alege(l) : null; }
function iaRelicva(r) { if (!r) { S.lei += 50; bara(); return '50 de lei'; } S.rel.push(r); if (r === 'dosar') amesteca(S.pachet.filter(c => !c.u && CARTI[c.id].r < 9)).slice(0, 5).forEach(c => c.u = 1); if (r === 'zacusca') { S.max += 8; S.hp += 8; } SUN.bun(); bara(); return RELICVE[r][0]; }
function iaPotiune(p) { if (S.pot.length >= locPot()) return false; S.pot.push(p); SUN.bun(); bara(); return true; }
// șansele cresc după fiecare carte comună și revin la loc după una legendară
function cartiPremiu(n, fel) {
  const o = [], j = tr(7) ? .5 : 1, imb = [0, 0, .25, .5, .5][act()] * j;
  while (o.length < n) {
    const x = ALEA() * 100, leg = Math.max(0, (fel === 'elita' ? 10 : 3) * j + (S.noroc ?? -5)), rare = fel === 'elita' ? 40 : 37, r = fel === 'boss' || x < leg ? 3 : x < leg + rare ? 2 : 1;
    if (fel !== 'boss') { if (r === 3) S.noroc = -5; else if (r === 1) S.noroc = Math.min(40, (S.noroc ?? -5) + 1); }
    const id = alege(Object.keys(CARTI).filter(k => CARTI[k].r === r && aMea(k) && !o.some(c => c.id === k))); o.push(r < 3 && ALEA() < imb ? { id, u: 1 } : { id });
  }
  return o;
}
const Gc = { // folosit în întâmplări
  pierde: n => { S.hp = Math.max(1, S.hp - n); SUN.lov(); }, viata: n => { S.hp = Math.min(S.max, S.hp + n); SUN.bun(); }, max: n => { S.max += n; S.hp += n; SUN.bun(); },
  bani: n => { S.lei = Math.max(0, S.lei + n); SUN.bani(); }, are: n => S.lei >= n, carte: id => S.pachet.push({ id }),
  carteNoua: r => { const id = alege(Object.keys(CARTI).filter(k => CARTI[k].r === r && CARTI[k].e === eroul())); S.pachet.push({ id }); vazut('c', id); return CARTI[id].n[0] === '„' ? CARTI[id].n : `„${CARTI[id].n}”`; },
  relicva: () => iaRelicva(relicvaNoua()), potiune: () => { const p = alege(Object.keys(POTIUNI)); return iaPotiune(p) ? POTIUNI[p].n : (S.lei += 20, '20 de lei, că nu mai ai loc de poțiuni'); },
  scoate: async () => { const c = await alegeCarte('Alege o carte de scos', c => !CARTI[c.id].lipit); if (c) S.pachet.splice(S.pachet.indexOf(c), 1); return c; },
  imbunatateste: async () => { const c = await alegeCarte('Alege o carte de îmbunătățit', c => !c.u && CARTI[c.id].r < 9, true); if (c) c.u = 1; return c; }
};

/* ---------- Popas, debara, întâmplări, magazin ---------- */
const bg = s => `<div class="bg">${s}</div>`;
function ecranPopas() {
  const nu = are('lustra') ? 'Lustra cu ciucuri nu te lasă să te odihnești.' : regula('salariu') ? 'E zi de salariu, nu de odihnă.' : '';
  const n = Math.floor(S.max * dif().popas) + (S.rel.includes('cutieata') ? 12 : 0);
  app.innerHTML = `<div class="sc">${bg(act() === 4 ? decor('peron') : banca())}<div class="pan" style="margin:0 auto auto"><h2>${act() === 4 ? 'Zece minute pe peron' : act() === 3 ? 'Banca din curtea Instituției' : 'Banca din fața blocului'}</h2><p>${act() === 4 ? 'Trenul stă și nu spune de ce. Pisica scării s-a urcat și ea, nu se știe când.' : act() === 3 ? 'Ai ieșit o clipă la aer. Pisica scării te-a urmărit până aici.' : 'Ai coborât o clipă să-ți tragi sufletul. Pisica scării ți-a făcut loc.'}</p><button class="opt" id="o1" ${nu ? 'disabled' : ''}><b>Odihnește-te</b><small>${nu || `Recuperezi ${n} PV (ai ${S.hp} din ${S.max}).`}</small></button><button class="opt" id="o2" ${S.pachet.some(c => !c.u && CARTI[c.id].r < 9) ? '' : 'disabled'}><b>Exersează</b><small>Îmbunătățești o carte pentru totdeauna.</small></button>${nu ? '<button class="btn alt" id="o3">Mergi mai departe</button>' : ''}</div></div>`;
  $('#o1').onclick = () => { Gc.viata(n); ecranHarta(); }; if ($('#o3')) $('#o3').onclick = ecranHarta;
  $('#o2').onclick = async () => { if (await Gc.imbunatateste()) ecranHarta(); };
}
function ecranComoara() {
  const { r, lei } = S.cur;
  app.innerHTML = `<div class="sc">${bg(fundal())}<div class="pan"><h2>${act() === 4 ? 'Plasa de bagaje' : act() === 3 ? 'Magazia de rechizite' : act() === 2 ? 'Garajul uitat' : 'Debaraua de la etajul 5'}</h2><p>${act() === 4 ? 'Sus, între un geamantan legat cu sfoară și o pereche de schiuri, cineva a uitat ceva bun.' : act() === 3 ? 'Patru mii de agrafe, o ștampilă din 1983 și, sub un teanc de formulare, ceva bun.' : act() === 2 ? 'Ușa de tablă e doar trântită. Înăuntru: o bicicletă fără roți, patru anvelope și ceva bun.' : 'Între o sanie, trei covoare și niște borcane goale găsești ceva bun.'}</p><button class="opt" id="o1" style="display:flex;gap:14px;align-items:center"><span style="width:58px;height:58px;flex:none">${r ? obiect(r) : simb('lei')}</span><span><b>${r ? RELICVE[r][0] : '50 de lei'}</b><small>${r ? RELICVE[r][1] + ' ' : ''}Plus ${cuDe(lei)} lei uitați într-un buzunar.</small></span></button></div></div>`;
  $('#o1').onclick = () => { Gc.bani(lei); iaRelicva(r); ecranHarta(); };
}
function ecranEv() {
  semana('ev' + locH());
  const e = INTAMPLARI.find(x => x.id === S.cur.id);
  app.innerHTML = `<div class="sc">${bg(fundal())}<div class="pan ev"><div class="fig">${SPR[e.spr]}</div><div><h2>${e.n}</h2><p id="tx">${e.txt}</p><div class="recs" id="ops">${e.op.map((o, i) => `<button class="opt" data-i="${i}" ${o.c && !o.c(Gc) ? 'disabled' : ''}><b>${o.t}</b><small>${o.e}</small></button>`).join('')}</div></div></div></div>`;
  app.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => {
    app.querySelectorAll('[data-i]').forEach(x => x.disabled = true);
    const t = await e.op[b.dataset.i].f(Gc); S.cur = null; salveaza(); bara();
    $('#tx').textContent = t; $('#ops').innerHTML = '<button class="btn" id="mai">Mai departe</button>'; $('#mai').onclick = ecranHarta;
  });
}
function genMarfa() {
  const k = Object.keys(CARTI), p = { 1: 50, 2: 75, 3: 150 }, m = [], ia = f => alege(k.filter(id => f(CARTI[id]) && aMea(id) && !m.some(x => x.id === id)));
  [c => c.t === 'atac' && c.r === 1, c => c.t === 'atac' && c.r === 2, c => c.t === 'abilitate' && c.r === 1, c => c.t === 'putere' && c.r === 2, c => c.r === 3].forEach(f => { const id = ia(f); m.push({ k: 'c', id, p: Math.round(p[CARTI[id].r] * rnd(90, 110) / 100) }); }); const ief = alege(m); ief.p = Math.round(ief.p / 2); ief.red = 1;
  const r1 = relicvaNoua(), r2 = relicvaNoua([r1]); [r1, r2].filter(Boolean).forEach(id => m.push({ k: 'r', id, p: rnd(143, 175) }));
  amesteca(Object.keys(POTIUNI)).slice(0, 2).forEach(id => m.push({ k: 'p', id, p: rnd(47, 58) })); m.push({ k: 'x', p: tr(6) ? 100 + 50 * (S.scoase || 0) : 75 + 25 * (S.scoase || 0) }); return m;
}
function ecranMagazin() {
  const m = S.cur.marfa, pr = x => Math.round(x.p * (S.rel.includes('fidelitate') ? .75 : 1) * (regula('promotie') ? .5 : 1));
  const et = x => `<span class="pr ${pr(x) > S.lei ? 'sc2' : ''}">${simb('lei')}${pr(x)}${x.red ? ' redus' : ''}</span>`;
  const it = (x, i) => `<div class="it ${x.v ? 'dus' : ''}">${x.k === 'c' ? htmlCarte(x, { at: `data-i="${i}"` }) : x.k === 'r' ? `<button class="obj" data-i="${i}" data-tip="${RELICVE[x.id][0]}|${RELICVE[x.id][1]}">${obiect(x.id)}${RELICVE[x.id][0]}</button>` : x.k === 'p' ? `<button class="obj" data-i="${i}" data-tip="${POTIUNI[x.id].n}|${POTIUNI[x.id].d}">${svgPot(x.id)}${POTIUNI[x.id].n}</button>` : `<button class="obj" data-i="${i}" data-tip="Aruncă la ghenă|Scoți definitiv o carte din pachet.">${obiect('ghena')}Scoate o carte</button>`}${et(x)}</div>`;
  app.innerHTML = `<div class="sc">${bg(act() === 4 ? decor('restaurant') : nonstop())}<div class="shop" ><div class="raft"><p id="msg" style="text-align:center;margin:0 0 8px;font-weight:700">${act() === 4 ? '„Bufetul e deschis. Cafea nu avem.”' : '„Bună seara! Pungă doriți?”'}</p><div class="cs">${m.map((x, i) => x.k === 'c' ? it(x, i) : '').join('')}</div></div><div class="raft"><div class="cs">${m.map((x, i) => x.k !== 'c' ? it(x, i) : '').join('')}</div></div><button class="btn" id="ies" style="justify-self:center">Înapoi la drum</button></div></div>`;
  $('#ies').onclick = ecranHarta;
  app.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => {
    const x = m[b.dataset.i], zi = t => $('#msg').textContent = t; if (x.v) return;
    if (pr(x) > S.lei) { SUN.rau(); return zi('„Pe caiet nu mai dăm, șefu’.”'); }
    if (x.k === 'p' && S.pot.length >= locPot()) { SUN.rau(); return zi('Nu mai ai loc de poțiuni. Bea una mai întâi.'); }
    if (x.k === 'x' && !await Gc.scoate()) return;
    const p = pr(x); S.lei -= p; x.v = 1; SUN.bani(); if (x.k === 'x') S.scoase = (S.scoase || 0) + 1;
    if (x.k === 'c') S.pachet.push({ id: x.id }); if (x.k === 'r') iaRelicva(x.id); if (x.k === 'p') iaPotiune(x.id);
    salveaza(); bara(); ascundeTip(); const sc = $('.sc').scrollTop; ecranMagazin(); $('.sc').scrollTop = sc; $('#msg').textContent = '„Mulțumim, mai poftiți!”';
  });
}

/* ---------- Luptă: calcule ---------- */
function daune(b, st, t, m = 1) { let n = b + (st.nervi || 0) * m; if (st.molesit > 0) n *= .75; if (t?.expus > 0) n *= 1.5; if (regula('luna')) n *= 1.3; return Math.max(0, Math.floor(n)); }
function aparare(b) { let n = b + (C.st.reflexe || 0); if (C.st.racit > 0) n *= .75; return Math.max(0, Math.floor(n)); }
const vii = () => C.en.filter(e => e.hp > 0), are = r => S.rel.includes(r);
function pune(st, k, n) { st[k] = (st[k] || 0) + n; if (!st[k]) delete st[k]; }
/* ---------- Mișcare ----------
   Regulile se aplică pe loc; doar imaginea așteaptă până ajunge lovitura (INT, în milisecunde). */
let INT = 0, FEL = '';
const LINISTE = matchMedia('(prefers-reduced-motion: reduce)'), fara = () => RAPID || LINISTE.matches;
const la = (ms, f) => { if (RAPID) return; const L = C, t = () => { if (L === C && $('.fight')) f(); }; ms > 0 ? setTimeout(t, ms) : t(); };
const elem = cine => cine === 'eu' ? $('.er') : cine.el;
function strat() { const z = $('.fight'); if (!z) return null; let s = z.querySelector('.strat'); if (!s) { s = document.createElement('div'); s.className = 'strat'; z.append(s); } return s; }
function centru(el, sus = .5) { const z = $('.fight').getBoundingClientRect(), a = (el.querySelector('.spr') || el).getBoundingClientRect(); return [a.left - z.left + a.width / 2, a.top - z.top + a.height * sus, a.width, a.height]; }
const CHEI_ST = Object.fromEntries(Object.entries(STARI).map(([k, v]) => [v[0], k]));
function pluteste(cine, t, col = '#fff', i = 0) {
  la(INT + i * 110, () => {
    const el = elem(cine), z = strat(); if (!el || !z) return; const [x, y, w] = centru(el, .32), d = document.createElement('div'), ic = CHEI_ST[t] || (t === 'Blocat' ? 'bloc' : ''), n = /^-\d/.test(t) ? +t.slice(1) : 0;
    d.className = 'fl'; d.innerHTML = (ic ? simb(ic) : '') + t; d.style.cssText = `color:${col};left:${Math.max(50, Math.min(z.clientWidth - 50, x + (i % 3 - 1) * Math.min(38, w * .16)))}px;top:${y}px${n ? `;font-size:${Math.min(72, 38 + n)}px` : ''}`; z.append(d); setTimeout(() => d.remove(), 950);
  });
}
// tăietură pictată peste țintă
function fx(el, tip = '') {
  if (RAPID || !el) return; const d = document.createElement('div'); d.className = 'fx ' + tip; d.style.setProperty('--r', rv(-35, 35) + 'deg');
  d.innerHTML = '<svg viewBox="0 0 100 100"><path d="M4 96Q58 66 97 3Q78 62 4 96Z" fill="#fff4d0"/><path d="M4 96Q66 74 97 3Q86 72 4 96Z" fill="#e8502a"/></svg>'; el.append(d); setTimeout(() => d.remove(), 380);
}
const anim = (el, c, ms = 440) => { if (!el || RAPID) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); clearTimeout(el['t_' + c]); el['t_' + c] = setTimeout(() => el.classList.remove(c), ms); };
const CUL = { papuc: '#e0505a', sacosa: '#e9dcc0', borcan: '#8fc48a', cartof: '#c98a42', colet: '#e8b36b', stea: '#ffc62e', patent: '#b8c4c2', fulger: '#c8f4ff', bula: '#d0a8f0', nota: '#ffd23c', foaie: '#fff8e8', stampila: '#e0402e', rosie: '#e8402a', pepene: '#f0505a', picatura: '#8ad0f0', bomba: '#f0ece0', caramida: '#c86a4a', moneda: '#ffd23c', mic: '#a8502a', nor: '#e0a8d8', receptor: '#e0402e', ceapa: '#d8a050', samanta: '#4a4038', perna: '#f4ecdc' };
function stropi(x, y, col, n = 7) {
  const z = strat(); if (!z || fara()) return;
  for (let i = 0; i < n; i++) { const d = document.createElement('i'), a = Math.random() * 6.28, q = rv(26, 74), m = rv(6, 13); d.className = 'strop'; d.style.cssText = `left:${x}px;top:${y}px;width:${m}px;height:${m}px;background:${col}`; z.append(d); d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * q}px,${Math.sin(a) * q - 14}px)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * q * 1.2}px,${Math.sin(a) * q + 26}px) scale(.3)`, opacity: 0 }], { duration: rv(320, 480), easing: 'ease-out' }).onfinish = () => d.remove(); }
}
function arunca(ce, deLa, spre, dupa = 0, dur = 250) {
  if (fara() || !deLa || !spre) return;
  la(dupa, () => {
    const z = strat(); if (!z || !deLa.isConnected || !spre.isConnected) return; const [x0, y0] = centru(deLa, .4), [x1, y1] = centru(spre, .45), d = document.createElement('i'), k = ZBOR.indexOf(ce), sus = Math.min(70, Math.abs(x1 - x0) * .16, Math.max(8, Math.min(y0, y1) - 46)), s = Math.sign(x1 - x0) || 1, drept = ce === 'fulger' || ce === 'nota', rot = drept || ce === 'bula' ? 0 : 420 * s;
    d.className = 'zb'; d.style.backgroundPosition = `${k % 6 * 20}% ${Math.floor(k / 6) / (Math.ceil(ZBOR.length / 6) - 1) * 100}%`; z.append(d);
    const pasi = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return { transform: `translate(${x0 + (x1 - x0) * t}px,${y0 + (y1 - y0) * t - (drept ? 0 : sus * 4 * t * (1 - t))}px) rotate(${drept && ce === 'fulger' ? -60 * s : rot * t}deg) scale(${.7 + .4 * t})` }; });
    d.animate(pasi, { duration: dur, easing: 'linear' }).onfinish = () => { d.remove(); stropi(x1, y1, CUL[ce] || '#fff'); };
  });
}
// se trage înapoi, lovește, revine; lovitura ajunge la 40% din durată
function sare(el, dir, dur = 470, dist = 0) {
  const s = el?.querySelector('.spr'); if (!s || RAPID) return; const w = s.offsetWidth, d = Math.min(150, dist || w * .3) * dir;
  if (fara()) return anim(el, 'sar', dur);
  s.animate([{ transform: 'none' }, { transform: `translateX(${-dir * w * .09}px) rotate(${-dir * 5}deg) scale(1.03,.96)`, offset: .2, easing: 'cubic-bezier(.5,0,.9,.4)' }, { transform: `translateX(${d}px) rotate(${dir * 4}deg) scale(1.05,.98)`, offset: .4 }, { transform: `translateX(${d * .92}px) rotate(${dir * 2}deg)`, offset: .62, easing: 'ease-in-out' }, { transform: 'none' }], { duration: dur });
  if (s.querySelector('.p_v')) anim(el, 'avant', dur * .26); setTimeout(() => anim(el, 'sar', dur * .52), dur * .2);
}
function recul(el, dir, n = 5) {
  if (!el || RAPID) return; anim(el, 'lov', 400); const s = el.querySelector('.spr'); if (!s || fara()) return; const k = dir * Math.min(46, 12 + n * 1.3), g = dir * Math.min(13, 3 + n * .35);
  s.animate([{ transform: 'none', filter: 'brightness(2.4)' }, { transform: `translateX(${k}px) rotate(${g}deg) scale(.96,1.02)`, filter: 'brightness(1.5)', offset: .22, easing: 'ease-out' }, { transform: `translateX(${-k * .16}px) rotate(${-g * .2}deg)`, filter: 'none', offset: .68 }, { transform: 'none', filter: 'none' }], { duration: 400 });
}
// eroul ține o clipă o poziție: apar (se apără), bucur (a câștigat)
const pozitie = (c, ms) => { const e = $('.er'); if (e) anim(e, c, ms); };
// dacă stai mult pe gânduri, eroul se plictisește
let plic = 0;
function nerabdare() {
  clearTimeout(plic); const e = $('.er'); if (!e) return; e.classList.remove('pl'); if (fara() || !C || C.gata) return;
  plic = setTimeout(() => { const q = $('.er'); if (q && C && !C.ocupat && !C.gata && !document.hidden && !q.classList.contains('istovit')) { q.classList.add('pl'); plic = setTimeout(nerabdare, 4200); } else nerabdare(); }, 9000);
}
['pointerdown', 'keydown'].forEach(k => document.addEventListener(k, nerabdare, true));
const gest = (el, tare) => { const s = el?.querySelector('.spr'); if (s && !fara()) s.animate([{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: .25 }, { transform: `translateY(${tare ? -20 : -12}px) scale(.97,1.06)`, offset: .55 }, { transform: 'scale(1.02,.98)', offset: .82 }, { transform: 'none' }], { duration: tare ? 480 : 360, easing: 'ease-out' }); };
// ce aruncă fiecare carte sau mutare; restul lovesc de aproape
const ZB_CARTE = { papuc: 'papuc', sacosacap: 'sacosa', rastoarna: 'sacosa', muraturi: 'borcan', predica: 'bula', cartofi: 'cartof', colet: 'colet', fragil: 'colet', expres: 'colet', bacsis: 'moneda', recenzie: 'stea', claxon: 'nota', patent: 'patent', scurt: 'fulger', curent: 'fulger', scantei: 'fulger', cablu: 'fulger', fulger: 'fulger', livreaza: 'colet', retur: 'colet', borcanarunc: 'borcan', nuatinge: 'fulger' };
const ZB_INAMIC = { sandu: { capac: 'nor', zeama: 'picatura' }, ceapa: { funie: 'ceapa', arunca: 'ceapa' }, difuzor: { alo: 'nota', urla: 'nota' }, sforaitor: { perna: 'perna' }, sile: { bas: 'nota' }, tutu: { scuipa: 'samanta' }, locul47: { genti: 'sacosa' }, intarziere: { litere: 'foaie', goarna: 'nota' }, supra: { pv: 'foaie' }, familia: { ceapa: 'ceapa', varza: 'borcan', copil: 'nota' }, cazan: { rugina: 'picatura', abur: 'nor' }, nasul: { lautar: 'nota' }, calc: { virus: 'foaie', ferestre: 'foaie', eroare: 'fulger' }, bormasina: { praf: 'caramida' }, costel: { refren: 'nota' }, smecher: { bas: 'nota' }, vecina: { galeata: 'picatura', reclama: 'foaie' }, controlor: { pv: 'foaie' }, admin: { stampila: 'stampila', chitante: 'foaie', restante: 'foaie', caldura: 'picatura' }, antena: { zapping: 'fulger', fulger: 'fulger', telenovela: 'nota' }, porumbel: { bomba: 'bomba' }, lift: { blocaj: 'fulger' }, gratar: { fum: 'mic' }, parfumuri: { pufaie: 'nor' }, tonomat: { sapte: 'moneda', lamai: 'moneda', inghite: 'moneda' }, groapa: { crapa: 'caramida', tasneste: 'picatura' }, tramvai: { scantei: 'fulger', bilete: 'foaie' }, regina: { cantar: 'moneda', rosii: 'rosie', pepene: 'pepene', ultim: 'rosie' }, dosar: { taie: 'foaie' }, functionara: { copie: 'foaie', urm: 'stampila' }, xerox: { blocaj: 'foaie', fata: 'foaie' }, platforma: { chitanta: 'foaie' }, director: { telefon: 'receptor', vise: 'foaie', comisie: 'foaie' }, registratura: { stampile: 'stampila' } };
// șefii care se uită la cât i-ai lovit într-o tură
function loviturile(e, r) {
  const era = e.luat || 0; e.luat = era + r;
  if (e.id === 'cazan' && era < 15 && e.luat >= 15) pluteste(e, 'Supapa deschisă!', '#8fe6ff', 2);
  if (e.id === 'calc' && era < 15 && e.luat >= 15 && C.mana.some(c => c.bloc)) { C.mana.forEach(c => delete c.bloc); pluteste(e, 'Repornire!', '#8fe6ff', 2); }
}
const DORM = { lift: ['porneste', 2], sforaitor: ['mormaie', 3] }; // cu ce se trezesc și câte ture dorm
function raneste(e, n, i = 0, direct) { // n final
  if (e.hp <= 0) return; let r = n; if (!direct && e.st.vant && !e.prins) { e.prins = 1; pluteste(e, 'Pe lângă!', '#c8ecf4', i); la(INT + i * 110, () => { SUN.pas(); anim(e.el, 'scut', 300); }); return; }
  if (!direct) { const a = Math.min(e.blk, n); e.blk -= a; r -= a; if (!r) { pluteste(e, 'Blocat', '#9cc4f2', i); la(INT + i * 110, () => { SUN.bloc(); anim(e.el, 'scut', 300); }); return; } }
  e.hp = Math.max(0, e.hp - r); S.stat.daune += r; loviturile(e, r); if (!direct && e.st.unsprezece) pune(e.st, 'unsprezece', -1); pluteste(e, '-' + r, direct ? '#5cf0a0' : '#ffd23c', i); if (!direct) { const aproape = FEL !== 'arunca'; la(INT + i * 110, () => { SUN.lov(); recul(e.el, 1, r); if (aproape) fx(e.el); if (r > 17) anim($('.stage'), 'zgudui', 320); }); }
  if (e.hp <= 0) { S.stat.dobor++; vazut('i', e.id); if (C.st.radio && e.st.barfa) vii().forEach(x => { pune(x.st, 'barfa', e.st.barfa); pluteste(x, 'Bârfă', '#e0b0ff', 1); }); return; }
  if (DORM[e.id] && !e.treaz) { e.treaz = 1; e.int = DORM[e.id][0]; }
  if (INAMICI[e.id].seq2 && !e.faza && e.hp <= e.max / 2) { e.faza = 1; e.int = 'sedinta'; e.k = -1; }
}
function taie(n) { // inamicul lovește jucătorul; întoarce viața pierdută
  const a = Math.min(C.blk, n); C.blk -= a; let r = n - a;
  if (r > 0 && C.st.camara) { const q = Math.min(r, C.st.camara); r -= q; pune(C.st, 'camara', -q); if (r > 0) pluteste('eu', 'Cămara, goală!', '#8fc48a', 1); }
  if (r > 0 && C.st.paza) { pune(C.st, 'paza', -1); pluteste('eu', 'Am un văr!', '#ffd23c'); return; }
  if (!r) { pluteste('eu', 'Blocat', '#9cc4f2'); SUN.bloc(); anim($('.er'), 'scut', 300); pozitie('apar', 650); return; }
  if (r <= 5 && are('telefon')) r = 1;
  S.hp = Math.max(0, S.hp - r); pluteste('eu', '-' + r, '#ff8a7a'); if (are('pres') && !C.pres) { C.pres = 1; C.blk += 9; pluteste('eu', '+9', '#9cc4f2', 1); } SUN.lov(); recul($('.er'), -1, r); if (FEL !== 'arunca') fx($('.er'), 'rau'); if (r > 9) anim($('.fight'), 'zgudui', 320);
}
function trage(n) {
  while (n-- > 0 && C.mana.length < 10) { if (!C.tras.length) { if (!C.dec.length) break; C.tras = amesteca(C.dec); C.dec = []; } C.mana.push(C.tras.pop()); }
}
function ctx(c, t, x) {
  const v = c ? val(c) : [], zb = c && ZB_CARTE[c.id], zboara = (e, i = 0) => { if (zb && !RAPID) arunca(zb, $('.er'), e.el, INT - 250 + i * 110); }, G = {
    v, t, x, jucate: C.jucate, vii,
    hit(b, ori = 1, m = 1) { const plus = C.primul && are('batator') ? 8 : 0; if (c) C.primul = 0; for (let i = 0; i < ori; i++) { if (t.hp > 0) zboara(t, i); raneste(t, daune(b + (i ? 0 : plus), C.st, t.st, m), i); } },
    all(b, i = 0) { const plus = C.primul && are('batator') ? 8 : 0; C.primul = 0; vii().forEach(e => { zboara(e, i); raneste(e, daune(b + plus, C.st, e.st), i); }); },
    fix: n => raneste(t, n), blk: b => G.blkFix(aparare(b)), blkFix: n => { C.blk += n; la(0, () => anim($('.er'), 'scut', 300)); pluteste('eu', '+' + n, '#9cc4f2'); SUN.bloc(); },
    stE(e, k, n, brut) { if (e.hp <= 0) return; if (k === 'barfa' && !brut) n += C.st.viral || 0; if (k === 'barfa' && !brut && !INT) { arunca('bula', $('.er'), e.el, 0, 300); if (!RAPID) { C.imp = performance.now() + 300; la(300, () => pluteste(e, STARI[k][0], '#e0b0ff', 1)); pune(e.st, k, n); return; } } pune(e.st, k, n); pluteste(e, STARI[k][0], '#e0b0ff', 1); }, st: (k, n, brut) => G.stE(t, k, n, brut),
    eu: (k, n) => { pune(C.st, k, n); pluteste('eu', STARI[k][0], '#ffd23c'); SUN.bun(); }, draw: trage, en: n => C.e += n, lei: n => { S.lei += n; SUN.bani(); pluteste('eu', '+' + n + ' lei', '#ffd23c'); },
    sac: n => { G.eu('sacose', n); if (C.st.comisia) vii().forEach(e => G.stE(e, 'barfa', C.st.comisia)); },
    camara: n => G.eu('camara', n), deoparte: () => puneDeoparte(), livreaza: () => livrare(G.t, c),
    tens: n => { G.eu('tens', n); if (C.st.tens >= 10) sareSiguranta(G); }, sare: () => sareSiguranta(G),
    heal: n => { S.hp = Math.min(S.max, S.hp + n); pluteste('eu', '+' + n, '#5cf0a0'); SUN.bun(); }, add: id => C.dec.push(noua({ id })), gratis: () => C.mana.forEach(k => k.zero = 1)
  }; return G;
}
// Radu: comanda la pachet
const deLivrat = c => typeof costBaza(c) === 'number' && CARTI[c.id].r < 9 && c.id !== 'livreaza';
function puneAici(c) { C.mana.splice(C.mana.indexOf(c), 1); delete c.bloc; (C.pus ||= []).push(c); C.st.comanda = C.pus.length; pluteste('eu', 'Comanda la pachet', '#ffd23c', 1); }
function puneDeoparte() {
  const l = C.mana.filter(deLivrat); if (!l.length) return; if (l.length === 1 || RAPID) return puneAici([...l].sort((a, b) => costBaza(b) - costBaza(a))[0]);
  const L = C; C.ocupat = true;
  setTimeout(() => {
    if (L !== C) return; const inapoi = c => { C.ocupat = false; if (c) puneAici(c); deseneaza(); };
    fereastra(`<h2>Ce pui deoparte?</h2><div class="cs">${l.map((c, i) => htmlCarte(c, { at: `data-i="${i}"` })).join('')}</div><button class="btn alt" data-x>Nimic</button>`, () => inapoi(null));
    mod.querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); inchideMod = null; gata(); SUN.carte(); inapoi(l[b.dataset.i]); });
  }, 260);
}
function livrare(t, care) {
  const l = C.pus || []; C.pus = []; delete C.st.comanda; const i0 = INT;
  l.forEach((c, i) => {
    const k = CARTI[c.id]; if (S.hp <= 0 || !vii().length) { C.dec.push(c); return; }
    if (t.hp <= 0) t = vii()[0]; if (!RAPID) INT = i0 + 160 * (i + 1); pluteste('eu', k.n, '#ffe6b0', 0); k.f(ctx(c, t, 0));
    if (k.t === 'putere') { if (are('bibelou')) trage(1); } else (k.cons ? C.cons : C.dec).push(c);
  }); INT = i0;
}
// Mirela: toată Tensiunea lovește toți inamicii, iar ea primește 1 energie și 5 Apărare
function sareSiguranta(g) {
  if (!C.st.tens) return; const n = (C.st.tens + 5) * (C.st.trifazic ? 2 : 1); delete C.st.tens; if (!RAPID) { anim($('.stage'), 'fulgera', 420); ton(1400, .1, 'sawtooth', .07, 90); ton(70, .3, 'square', .09, 40, .05); }
  pluteste('eu', 'Sare siguranța!', '#8fe6ff', 2); const i0 = INT, f0 = FEL; if (!RAPID) { FEL = 'arunca'; C.imp = performance.now() + INT + 170; } vii().forEach(e => { arunca('fulger', $('.er'), e.el, INT, 170); if (!RAPID) INT = i0 + 170; if (C.st.led) g.stE(e, 'expus', C.st.led); raneste(e, n); INT = i0; }); FEL = f0;
  C.e++; g.blkFix(5 + (C.st.impam || 0)); if (C.st.tablou) trage(C.st.tablou); else C.dec.push(noua({ id: 'arsa' }));
}
// Supracontrolorul: plătești sau rămâi fără o carte până la finalul luptei
function controlBilet() {
  const plata = () => { S.lei -= 20; SUN.bani(); pluteste('eu', '-20 lei', '#ffd23c'); bara(); }, da = c => { C.mana.splice(C.mana.indexOf(c), 1); C.cons.push(c); (C.pleaca ||= {})[c.uid] = ['cons', null]; pluteste('eu', 'Ține loc de bilet', '#ffd23c'); };
  if (RAPID) { if (S.lei >= 20) plata(); else if (C.mana.length) da([...C.mana].sort((a, b) => CARTI[b.id].r % 9 - CARTI[a.id].r % 9).pop()); else S.hp = Math.max(0, S.hp - 12); return; }
  const L = C; C.ocupat = true;
  setTimeout(() => {
    if (L !== C) return; const l = [...C.mana], gt = f => { inchideMod = null; gata(); C.ocupat = false; f(); if (!sfarsit()) deseneaza(); };
    const inapoi = () => { const i = C.cons.findIndex(c => c.id === 'bilet'); if (i >= 0) C.mana.push(C.cons.splice(i, 1)[0]); };
    fereastra(`<h2>„Biletul la control!”</h2><button class="btn" id="bpl" ${S.lei < 20 ? 'disabled' : ''}>Plătește 20 de lei</button>${l.length ? `<p><b>Sau dă o carte. O iei înapoi după luptă.</b></p><div class="cs">${l.map((c, i) => htmlCarte(c, { at: `data-i="${i}"` })).join('')}</div>` : ''}<button class="btn alt" data-x>Mai caută prin buzunare</button>`, () => { C.ocupat = false; inapoi(); deseneaza(); });
    $('#bpl').onclick = e => { e.stopPropagation(); gt(plata); }; mod.querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); gt(() => da(l[b.dataset.i])); });
  }, 260);
}
let UID = 1; const noua = c => { vazut('c', c.id); return { ...c, uid: UID++ }; };

/* ---------- Luptă: desfășurare ---------- */
function ecranLupta() {
  const { inam, fel } = S.cur; semana('lupta' + locH());
  C = { fel, tura: 0, e: 0, blk: 0, st: {}, mana: [], tras: S.proba ? S.pachet.map(noua) : amesteca(S.pachet.map(noua)), dec: [], cons: [], jucate: 0, total: 0, primul: 1, sel: null, tinta: 0, ocupat: true, gata: false };
  C.en = inam.map((id, i) => { const d = INAMICI[id], tarziu = act() === 1 && fel === 'lupta' && S.et > 5 ? 1.15 : 1, hp = Math.round(rnd(...d.hp) * dif().pv * tarziu * (tr(8) ? 1.1 : 1) * (regula('promotie') ? 1.15 : 1)); return { id, i, hp, max: hp, blk: 0, st: {}, k: d.r ? i % d.seq.length : 0, int: null }; });
  C.en.forEach(e => { const s = { calc: { blocat: 1 }, curentul: { vant: 1 }, locul47: { bagaje: 1 }, intarziere: { minute: 5 }, familia: { unsprezece: 11 }, supra: S.spaga ? { nervi: Math.min(4, 2 * S.spaga) } : {} }[e.id]; Object.assign(e.st, s); if (e.id === 'nasutren') C.vin = ['spaga']; }); C.en.forEach(planifica); bara();
  app.innerHTML = `<div class="fight"><div class="stage ${fel === 'boss' ? 'sus' : ''}">${bg(fundal())}<div class="er" style="--lx:-12px;--sx:40px"><div class="spr">${luptator(eroul())}</div><div class="hud" style="width:100%;display:grid;justify-items:center"></div></div><div class="ens n${C.en.length}">${C.en.map((e, i) => `<div class="en" data-e="${i}" style="--h:${400 * (INAMICI[e.id].s || 1)}px"><div class="int"></div><div class="spr">${luptator(e.id, e.id === 'clandestin' ? (i + S.et + 1) % 4 : 0)}</div><div class="hud" style="width:100%;display:grid;justify-items:center"></div></div>`).join('')}</div></div><div class="hand"></div><div class="ctl"><button class="pil" id="pt" aria-label="Teancul de tras"></button><div class="enr" data-tip="Energie|O cheltui ca să joci cărți."></div><div id="hint" aria-live="polite"></div><button class="pil" id="pd" aria-label="Teancul de decartate"></button><button class="btn" id="stop">Gata tura</button></div></div>`;
  C.en.forEach((e, i) => { e.el = app.querySelector(`[data-e="${i}"]`); e.el.onclick = () => { if (C.sel) joaca(C.sel, e); }; });
  $('#stop').onclick = gataTura; $('#pt').onclick = () => veziTeanc('De tras', C.tras); $('#pd').onclick = () => veziTeanc('Decartate', C.dec.concat(C.cons));
  marime();
  if (are('carpeta')) C.blk = 10; if (are('covorbun')) { C.blk += 15; pune(C.st, 'reflexe', 1); } if (are('geamantan')) C.en.forEach(e => pune(e.st, 'nervi', 1)); if (are('generator')) C.tras = amesteca(C.tras.concat(noua({ id: 'oboseala' }), noua({ id: 'oboseala' }))); if (are('trusa')) pune(C.st, 'tens', 5); if (are('video')) C.en.forEach(e => e.blk = 10); if (are('boiler')) S.hp = Math.max(1, S.hp - 3); if (are('mileu')) pune(C.st, 'reflexe', 1); if (are('peste')) pune(C.st, 'nervi', 1);
  if (are('termos') && fel !== 'lupta') { S.hp = Math.min(S.max, S.hp + 8); bara(); } if (are('fluier')) C.en.forEach(e => pune(e.st, 'molesit', 1));
  if (are('seminte')) C.en.forEach(e => pune(e.st, 'expus', 1)); if (are('interfon')) C.en.forEach(e => pune(e.st, 'barfa', 3));
  return turaMea();
}
function banda(t) { if (RAPID) return; const d = document.createElement('div'); d.className = 'banda'; d.textContent = t; $('.fight')?.append(d); setTimeout(() => d.remove(), 1000); }
function planifica(e) {
  const d = INAMICI[e.id];
  if (DORM[e.id] && !e.treaz) { if (C.tura < DORM[e.id][1]) { e.int = 'doarme'; return; } e.treaz = 1; }
  if (d.rnd) { e.int = alege(Object.keys(d.m).filter(k => k !== e.int)); return; }
  if (e.id === 'intarziere' && (e.st.minute || 0) >= 60) { e.int = 'anulat'; return; }
  if (e.id === 'cazan' && (e.st.presiune || 0) >= 9) { e.int = 'explozie'; return; }
  const s = e.faza ? d.seq2 : d.seq; if (e.k < 0) e.k = 0; if (e.k >= s.length) e.k = e.faza ? 0 : d.de || 0; e.int = s[e.k++];
}
// Calculatorul din 1998: blochează cărți, dar lasă mereu măcar trei libere
function blocheaza() { const e = vii().find(e => e.st.blocat); if (!e) return; amesteca(C.mana.filter(c => typeof costBaza(c) !== 'string' || costBaza(c) === 'X')).slice(3).slice(0, e.st.blocat).forEach(c => c.bloc = 1); }
async function turaMea() { nerabdare();
  const L = C; C.tura++; if (C.tura > 1 && !C.st.incuiat) C.blk = Math.min(C.blk, are('carut') ? 6 : 0); C.jucate = 0; C.e = enMax(); C.en.forEach(e => { e.luat = 0; e.prins = 0; }); if (C.rebus) { C.e++; C.rebus = 0; } if (C.st.geam && C.tura % 3 === 0) C.e += C.st.geam;
  C.tunel = act() === 4 && S.boss !== undefined && !(C.fel === 'boss' && S.boss === 'intarziere') && C.tura % 4 === 3; const sc = $('.stage'); if (sc) sc.classList.toggle('tunel', C.tunel); if (C.tunel) banda('Tunel!');
  if (C.st.vin) C.blk += C.st.vin; if (C.st.pivnita) pune(C.st, 'camara', C.st.pivnita);
  let n = 5 + (are('punga') ? 1 : 0) + (are('geamantan') ? 2 : 0); if (C.tura === 1) { if (are('ness')) C.e++; if (are('papuci')) n += 2; banda(C.fel === 'boss' ? INAMICI[S.boss].n : S.zi ? REGULI[S.regula][0] : 'Hai la treabă!'); }
  if (C.tura === 3 && are('ceas')) C.e += 2; const g = ctx(); if (C.st.luni) g.eu('nervi', C.st.luni); if (C.st.rezerva) g.sac(C.st.rezerva); if (C.st.wapp) vii().forEach(e => g.stE(e, 'barfa', C.st.wapp));
  if (C.st.manasigura && (C.st.tens || 0) >= 7) { C.e++; n++; }
  if (C.st.contorul) { g.tens(C.st.contorul); if (sfarsit()) return L; } (C.vin || []).forEach(id => C.mana.push(noua({ id }))); C.vin = []; trage(n); blocheaza(); C.ocupat = false; deseneaza(); GH?.facut('t'); await stai(1); return L;
}
function sfarsit() {
  if (C.gata) return true;
  if (S.hp <= 0) { C.gata = true; const L = C; deseneaza(); SUN.pierd(); stai(900).then(() => L === C && ecranFinal(false)); return true; }
  if (!vii().length) { C.gata = true; const L = C; deseneaza(); if (!RAPID) setTimeout(() => { if (L === C) { pozitie('bucur', 3000); gest($('.er'), 1); } }, 420); stai(fara() ? 800 : 1500).then(() => L === C && castig()); return true; }
  return false;
}
const potJuca = c => !c.bloc && !(regula('liniste') && C.jucate >= 4) && S.lei >= (CARTI[c.id].lei || 0) && (typeof cost(c) === 'number' ? cost(c) <= C.e : cost(c) === 'X');
const cereTinta = c => { const k = CARTI[c.id]; return (k.t === 'atac' && !k.tot) || k.tinta; };
function joaca(c, t) {
  if (C.ocupat || C.gata || (GH && !GH.voie('c', c.id))) return false; const k = CARTI[c.id];
  if (!potJuca(c)) { SUN.rau(); indiciu(regula('liniste') && C.jucate >= 4 ? 'Gata cu gălăgia: ai jucat 4 cărți tura asta.' : c.bloc ? 'Sistemul nu merge. Dă-i cel puțin 15 daune ca să repornească.' : S.lei < (CARTI[c.id].lei || 0) ? 'Nu ai destui lei.' : cost(c) === '–' ? 'Cartea asta nu poate fi jucată.' : 'Nu ai destulă energie.'); return false; }
  if (cereTinta(c)) { t ||= vii().length === 1 ? vii()[0] : null; if (!t || t.hp <= 0) { indiciu('Alege un inamic.'); return false; } }
  const x = C.e; C.e -= cost(c) === 'X' ? C.e : cost(c); C.mana.splice(C.mana.indexOf(c), 1); C.sel = null; SUN.carte(); S.stat.carti++;
  const gx = ctx(c, t, x), zb = ZB_CARTE[c.id], er = $('.er');
  (C.pleaca ||= {})[c.uid] = [k.t === 'putere' ? 'putere' : k.cons ? 'cons' : k.t, cereTinta(c) && t ? t.el : null];
  if (!RAPID && er) { if (k.t === 'atac') { INT = zb ? 330 : 190; FEL = zb ? 'arunca' : ''; const u = (t || vii()[0]).el; sare(er, 1, 470, zb ? 0 : Math.max(40, (centru(u)[0] - centru(er)[0]) * .5)); C.imp = performance.now() + INT; } else { gest(er, k.t === 'putere'); if (/\{B\d/.test(k.d)) pozitie('apar', 850); } }
  const dublu = C.st.dublu; if (dublu) pune(C.st, 'dublu', -1); k.f(gx);
  if (dublu && S.hp > 0 && vii().length) { if (!RAPID && INT) INT += 220; k.f(ctx(c, t && t.hp <= 0 ? vii()[0] : t, x)); }
  if (k.t === 'atac') { if (C.st.faza) gx.tens(C.st.faza); } if (k.t === 'putere' && are('bibelou')) trage(1);
  if (k.t === 'abilitate') vii().forEach(e => { if (e.st.fudul && (e.fud = e.fudT === C.tura ? e.fud + 1 : 1) <= 2) { e.fudT = C.tura; pune(e.st, 'nervi', e.st.fudul); pluteste(e, 'Nervi', '#ff8a7a', 1); } });
  if (k.t !== 'putere') { delete c.zero; (k.cons ? C.cons : C.dec).push(c); }
  C.jucate++; C.total++; vii().forEach(e => { if (e.st.minute) pune(e.st, 'minute', 1); }); if (C.jucate > 3 && C.jucate < 7) vii().forEach(e => { if (e.st.ochi) { pune(e.st, 'nervi', e.st.ochi); pluteste(e, 'Te-am văzut!', '#ff8a7a', 1); } }); if (C.jucate % 4 === 0) vii().forEach(e => { if (e.st.timbru && S.hp > 0) { pluteste(e, 'Taxă de timbru!', '#ff8a7a', 1); taie(e.st.timbru); } }); if (C.st.trot && c.id !== 'trotineta') vii().forEach(e => raneste(e, daune(C.st.trot, {}, null), 2));
  if (C.st.combo && C.jucate % 3 === 0 && c.id !== 'traseu') ctx().blkFix(C.st.combo); if (are('abonament') && C.total % 10 === 0) { C.e++; pluteste('eu', '+1 energie', '#ffd23c'); }
  INT = 0; FEL = ''; bara(); GH?.facut('c'); if (!sfarsit()) deseneaza(); return true;
}
const scade = (st, l) => l.forEach(k => { if (st[k] > 0) pune(st, k, -1); });
async function gataTura() {
  if (C.ocupat || C.gata || (GH && !GH.voie('g'))) return; GH?.facut('g'); const L = C; C.ocupat = true; C.sel = null; if (are('rebus') && C.e > 0) C.rebus = 1; const g = ctx();
  for (const c of C.mana) { if (c.id === 'intretinere') { S.hp = Math.max(0, S.hp - 2); pluteste('eu', '-2', '#ff8a7a'); } if (c.id === 'bilet') { S.hp = Math.max(0, S.hp - 12); pluteste('eu', '-12', '#ff8a7a'); SUN.rau(); } if (c.id === 'galagie') { pune(C.st, 'expus', 1); pluteste('eu', 'Expus', '#e0b0ff', 1); } if (c.id === 'fum') { pune(C.st, 'molesit', 2); pluteste('eu', 'Moleșit', '#e0b0ff', 1); } if (c.id === 'amenda') { const p = Math.min(5, S.lei); S.lei -= p; pluteste('eu', `-${p} lei`, '#ffd23c', 1); } delete c.zero; delete c.bloc; (CARTI[c.id].fum ? C.cons : C.dec).push(c); }
  if (C.st.grupc) { const p = C.mana.filter(deLivrat).sort((a, b) => costBaza(b) - costBaza(a))[0]; if (p) { const u = C.dec.lastIndexOf(p); if (u >= 0) C.dec.splice(u, 1); const v = C.cons.lastIndexOf(p); if (v >= 0) C.cons.splice(v, 1); puneAici(p); } }
  C.mana = []; if (C.st.muchie && (C.st.tens || 0) >= 7) g.blkFix(C.st.muchie); if (C.st.metal) g.blkFix(C.st.metal); if (C.st.sacose) g.blkFix(C.st.sacose); if (C.st.oala) vii().forEach(e => raneste(e, C.st.oala, 1)); if (!C.blk && are('umbrelam')) g.blkFix(6);
  scade(C.st, ['molesit', 'racit']); bara(); deseneaza(); if (sfarsit()) return; await stai(450);
  for (const e of C.en) {
    if (e.hp <= 0 || e.nou2 === C.tura) continue; if (e.pastreaza) e.pastreaza = 0; else if (!e.st.bagaje) e.blk = 0;
    if (e.st.barfa) { raneste(e, e.st.barfa, 0, true); if (!C.st.totblocul) pune(e.st, 'barfa', -1); deseneaza(); if (sfarsit()) return; await stai(380); if (L !== C) return; if (e.hp <= 0) continue; }
    if (e.st.tei) { pune(e.st, 'tei', -1); pluteste(e, 'Sforăie…', '#d8e08a'); scade(e.st, ['expus', 'molesit']); deseneaza(); await stai(520); if (L !== C) return; continue; }
    const m = INAMICI[e.id].m[e.int], zb = ZB_INAMIC[e.id]?.[e.int]; pluteste(e, m.n, '#fff'); if (!m.d) gest(e.el, m.eu); FEL = zb ? 'arunca' : '';
    if (m.curat) for (const k of ['expus', 'molesit', 'barfa']) delete e.st[k];
    if (m.d) for (let i = 0; i < (m.x || 1); i++) { sare(e.el, -1, m.x ? 330 : 480, zb || !e.el ? 0 : RAPID ? 0 : Math.max(40, (centru(e.el)[0] - centru($('.er'))[0]) * .45)); if (zb) arunca(zb, e.el, $('.er'), m.x ? 20 : 90, m.x ? 170 : 200); await stai(m.x ? 190 : zb ? 290 : 200); if (L !== C) return; if (m.ridica && C.blk) { pluteste('eu', 'Apărarea, ridicată!', '#ffd23c', 1); C.blk = 0; } taie(dInamic(m, e)); bara(); deseneaza(); if (sfarsit()) return; }
    if (m.b) { e.blk += m.b; SUN.bloc(); la(0, () => anim(e.el, 'scut', 300)); } if (m.vind) e.hp = Math.min(e.max, e.hp + m.vind); if (m.toti) vii().forEach(x => { if (m.toti.b) { x.blk += m.toti.b; x.pastreaza = C.en.indexOf(x) > C.en.indexOf(e) ? 1 : 0; } if (m.toti.nervi) { pune(x.st, 'nervi', m.toti.nervi); pluteste(x, 'Nervi', '#ff8a7a', 1); } });
    for (const k in m.eu || {}) { pune(e.st, k, m.eu[k]); if (k === 'ritual') e.nou = 1; SUN.rau(); } for (const k in m.st || {}) { pune(C.st, k, m.st[k]); pluteste('eu', (m.st[k] < 0 ? m.st[k] + ' ' : '') + STARI[k][0], '#e0b0ff', 1); SUN.rau(); }
    if (m.lei) { const p = Math.min(m.lei, S.lei); S.lei -= p; if (p) { pluteste('eu', `-${p} lei`, '#ffd23c', 2); SUN.bani(); bara(); } } if (m.da) { S.lei += m.da; pluteste('eu', `+${m.da} lei`, '#ffd23c', 2); SUN.bani(); bara(); }
    if (m.inghite) { for (let i = 0; i < m.inghite && C.tras.length; i++) C.cons.push(C.tras.pop()); pluteste('eu', 'Cărți înghițite', '#d8d3e0', 2); }
    if (m.add) { for (let i = 0; i < m.add[1]; i++) C.dec.push(noua({ id: m.add[0] })); pluteste('eu', `+${m.add[1]} ${CARTI[m.add[0]].n}`, '#d8d3e0', 2); }
    if (m.mana) (C.vin ||= []).push(m.mana);
    if (m.cheama) { const r = C.en.find(x => x.id === e.id && x.hp <= 0); if (r && (C.rude = (C.rude || 0) + 1) <= 2) { Object.assign(r, { hp: Math.ceil(r.max * .7), st: {}, blk: 0, k: 0, int: 'rontaie', nou2: C.tura }); r.el?.classList.remove('mort'); pluteste(r, 'A venit vărul!', '#ffd23c'); } }
    if (e.st.teava && e.int !== 'sparge') { await stai(260); if (L !== C) return; pluteste(e, 'Apa crește', '#7ab8cc', 2); arunca('picatura', e.el, $('.er'), 0, 200); await stai(200); if (L !== C) return; taie(e.st.teava); pune(e.st, 'teava', 2); bara(); deseneaza(); if (sfarsit()) return; }
    if (e.st.unsprezece) e.blk += e.st.unsprezece; if (e.st.minute) e.st.minute = e.int === 'anulat' ? 5 : e.st.minute + 10;
    if (e.st.ritual) { if (e.nou) e.nou = 0; else pune(e.st, 'nervi', e.st.ritual); }
    if (e.id === 'cazan') { if (e.int === 'explozie') delete e.st.presiune; else if ((e.luat || 0) >= 15) { const n = Math.min(3, e.st.presiune || 0); if (n) pune(e.st, 'presiune', -n); } else { pune(e.st, 'presiune', e.faza ? 4 : 3); pluteste(e, 'Presiune', '#ff8a7a', 1); } }
    scade(e.st, ['expus', 'molesit']); planifica(e); deseneaza(); await stai(420); if (L !== C) return;
  }
  scade(C.st, ['expus']); C.en.forEach(e => { if (e.hp > 0 && e.id === 'lift' && e.int === 'doarme' && C.tura >= 2) planifica(e); });
  FEL = ''; await turaMea();
}
function foloseste(i, t) {
  const p = POTIUNI[S.pot[i]]; if (!p) return;
  if (!C && !p.ori) return; if (C && (C.ocupat || C.gata)) return;
  if (p.nusef && C?.fel === 'boss') { SUN.rau(); ascundeTip(); return indiciu('Șefii nu beau ceai de tei.'); }
  if (p.tinta) t ||= vii()[C.tinta] || vii()[0];
  if (C) { p.f(ctx(null, t)); } else Gc.viata(14);
  S.pot.splice(i, 1); if (!C) salveaza(); ascundeTip(); bara(); if (C && !sfarsit()) deseneaza();
}
function castig() {
  if (S.proba) return ecranProba(); semana('premii' + locH()); if (C.fel === 'elita') S.stat.grele = (S.stat.grele || 0) + 1;
  if (C.en.every(e => e.plecat)) { C = null; S.cur = null; return ecranHarta(); } // nașul a plecat cu banii: fără premiu
  SUN.castig(); S.hp = Math.min(S.max, S.hp + (are('covrig') ? 5 : 0) + (are('centrala') ? 12 : 0)); const fel = C.fel; C = null;
  const a = act(), pot = ALEA() * 100 < (S.sansaPot ?? 40); S.sansaPot = (S.sansaPot ?? 40) + (pot ? -10 : 10);
  const lei = catiLei({ boss: rnd(95, 105), elita: rnd(25, 35) }[fel] || rnd(10, 20)) + (are('portofel') ? 12 : 0), P = { t: 'premii', fel, lei, pot: pot ? alege(Object.keys(POTIUNI)) : null };
  if (fel === 'boss' && (S.zi || a === 4)) return ecranFinal(true);
  if (fel === 'boss' && a === 3 && tr(10) && !S.dublu) {
    S.dublu = 1; S.boss = alSefului(3, S.boss); S.et = NR - 1; S.cur = { ...P, carti: cartiPremiu(3, 'boss'), rel: null }; return reia(); // treapta 10: urmează al doilea șef
  }
  S.cur = { ...P, carti: cartiPremiu(3, fel), rel: fel === 'elita' ? relicvaNoua() : null };
  if (fel === 'boss') S.cur.apoi = amesteca(Object.keys(RELICVE).filter(r => RELICVE[r][2] === 2 && !are(r))).slice(0, 3); reia();
}
function ecranIntro() {
  app.innerHTML = `<div class="sc">${bg(casaScarii())}<div class="pan ev"><div class="fig">${SPR[eroul()]}</div><div><h2>Scara B</h2><p>${EROI[eroul()].intro}</p><button class="btn" id="mai">Hai sus!</button></div></div></div>`;
  $('#mai').onclick = () => { SUN.pas(); ecranHarta(); };
}
// între acte: premiu mare și plecarea în cartier
function ecranSef() {
  const E = EROI[eroul()], a = act(), lipsa = S.max - S.hp, cat = tr(2) ? Math.ceil(lipsa * .8) : lipsa;
  app.innerHTML = `<div class="sc">${bg(fundal())}<div class="pan ev"><div class="fig">${SPR[eroul()]}</div><div><h2>${a === 1 ? 'Ai ajuns pe terasă!' : a === 2 ? 'Capăt de linie!' : 'Personalul de noapte'}</h2><p>${a === 1 ? E.terasa : a === 2 ? E.capat : E.tren}</p><p><b>Alege un premiu mare. ${tr(2) ? `Recuperezi și ${cat} PV.` : 'Îți refaci și viața.'}</b></p><div class="recs">${S.cur.ob.map(r => `<button class="opt" data-r="${r}" style="display:flex;gap:12px;align-items:center"><span style="width:52px;height:52px;flex:none">${obiect(r)}</span><span><b>${RELICVE[r][0]}</b><small>${RELICVE[r][1]}</small></span></button>`).join('')}</div></div></div></div>`;
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    iaRelicva(b.dataset.r); Object.assign(S, { act: a + 1, hp: Math.min(S.max, S.hp + cat), et: -1, col: -1, drum: [], lupte: 0, ev: [], ultim: '', boss: alSefului(a + 1) }); if (S.act === 4) S.spaga = 0; S.harta = genHarta(); ecranHarta();
  });
}
function ecranPremii() {
  const p = S.cur, rd = (id, ic, t, d) => `<button class="opt" id="${id}" style="display:flex;gap:12px;align-items:center"><span style="width:42px;height:42px;flex:none">${ic}</span><span><b>${t}</b><small>${d}</small></span></button>`;
  app.innerHTML = `<div class="sc">${bg(fundal())}<div class="pan" style="width:min(100%,760px)"><h2>${p.fel === 'boss' ? 'Șeful a căzut!' : act() === 4 ? 'Loc liber' : act() === 3 ? 'Următorul ghișeu' : act() === 2 ? 'Drum liber' : 'Etaj cucerit'}</h2><div class="recs">${p.lei ? rd('pl', simb('lei'), `${cuDe(p.lei)} lei`, 'Pune-i în buzunar.') : ''}${p.rel ? rd('pr', obiect(p.rel), RELICVE[p.rel][0], RELICVE[p.rel][1]) : ''}${p.pot ? rd('pp', svgPot(p.pot), POTIUNI[p.pot].n, S.pot.length >= locPot() ? `Nu ai loc: ai deja ${locPot()} poțiuni.` : POTIUNI[p.pot].d) : ''}</div>${p.carti ? `<p><b>Alege o carte pentru pachet:</b></p><div class="cs">${p.carti.map((c, i) => htmlCarte(c, { at: `data-i="${i}"` })).join('')}</div>` : ''}<button class="btn" id="mai" style="justify-self:center">${p.carti ? 'Fără carte, mergi mai departe' : 'Mai departe'}</button></div></div>`;
  const re = () => { salveaza(); bara(); ascundeTip(); ecranPremii(); };
  if (p.lei) $('#pl').onclick = () => { Gc.bani(p.lei); p.lei = 0; re(); }; if (p.rel) $('#pr').onclick = () => { iaRelicva(p.rel); p.rel = null; re(); }; if (p.pot) $('#pp').onclick = () => { if (iaPotiune(p.pot)) { p.pot = null; re(); } else SUN.rau(); };
  const pleaca = () => { if (p.lei) Gc.bani(p.lei); if (p.rel) iaRelicva(p.rel); if (p.pot) iaPotiune(p.pot); if (p.apoi) { S.cur = { t: 'sef', ob: p.apoi }; return reia(); } ecranHarta(); };
  app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { S.pachet.push(p.carti[b.dataset.i]); SUN.carte(); pleaca(); }); $('#mai').onclick = pleaca;
}
function ecranFinal(v) {
  if (S.zi) return ecranZiFinal(v);
  const s = S, r = citeste(CHEIE_R) || { et: 0, vict: 0 }; const a = s.act || 1, fd = bg(v ? casaScarii() : fundal()); r.et = Math.max(r.et, s.et + (a - 1) * 20); if (v) { r.vict++; const k = s.erou || 'radu'; (r.eroi ||= {})[k] = (r.eroi[k] || 0) + 1; const q = s.dif || 'normal'; (r.dif ||= {})[q] = (r.dif[q] || 0) + 1; } let nou = ''; if (v && s.dif === 'normal') { const T = citeste(CHEIE_T) || {}, k = s.erou || 'radu', t = s.tr || 0; if (t >= (T[k] || 0) && t < 10) { T[k] = t + 1; scrie(CHEIE_T, T); nou = `Ai deschis treapta ${t + 1} pentru ${EROI[k].n}: ${TREPTE[t + 1][0]}.`; } else if (t === 10) nou = 'Ai trecut și de treapta 10. Mai sus nu mai e nimic, nici măcar terasă.'; } scrie(CHEIE_R, r); scrie(CHEIE, null); C = null; S = null; bara();
  app.innerHTML = `<div class="sc">${fd}<div class="pan ev"><div class="fig">${SPR[s.erou || 'radu']}</div><div><h2 ${v ? 'data-vict' : ''}>${v ? 'Înapoi la Scara B!' : a === 4 ? 'Ai coborât prea devreme' : a === 3 ? 'Reveniți mâine' : a === 2 ? 'Te-ai oprit pe drum' : 'Te-ai oprit pe scări'}</h2><p>${v ? `${INAMICI[s.boss].n} a rămas în urmă. ${EROI[s.erou || 'radu'].gata}` : `Ai ajuns până la ${locul(Math.max(0, s.et), a).toLowerCase()}. ${EROI[s.erou || 'radu'].rau}`}</p><div class="fin"><span><b>${s.stat.dobor}</b>${s.stat.dobor === 1 ? 'inamic doborât' : 'inamici doborâți'}</span><span><b>${s.stat.carti}</b>cărți jucate</span><span><b>${s.stat.daune}</b>daune date</span></div><p>Dificultate: <b>${(DIFICULTATI[s.dif] || DIFICULTATI.normal).n}${s.tr ? ', treapta ' + s.tr : ''}</b></p>${nou ? `<p class="nou"><b>${nou}</b></p>` : ''}<button class="btn" id="iar">Încă o cursă</button><button class="btn alt" id="ac">Ecranul de start</button></div></div></div>`;
  $('#iar').onclick = ecranEroi; $('#ac').onclick = ecranTitlu;
}

/* ---------- Luptă: desen ---------- */
function intentie(e) {
  if (C.tunel && !e.st.tei) return [simb('tunel'), 'Tunel|E beznă în vagon. Tura asta nu se vede ce pregătește.'];
  if (e.st.tei) return [simb('somn'), 'Ceai de tei|Ațipește. Nu face nimic tura asta.'];
  const m = INAMICI[e.id].m[e.int], t = [], n = m.d ? dInamic(m, e) : 0; let h = '';
  if (m.d) { h += simb('atac') + n + (m.x ? '×' + m.x : ''); t.push(`Atacă: ${cuDe(n)} daune${m.x ? ` de ${m.x} ori` : ''}.`); }
  if (m.b) { h += simb('bloc'); t.push(`Primește ${m.b} Apărare.`); } if (m.somn) { h = `<span style="background:#54456a;border-radius:8px">${simb('somn')}</span>`; t.push('Doarme. Se trezește dacă îl rănești.'); }
  if (m.lei) { h += simb('lei'); t.push(`Îți ia până la ${m.lei} lei.`); } if (m.da) { h += simb('lei'); t.push(`Îți cad ${m.da} lei.`); } if (m.inghite) { h += simb('carti'); t.push(`Îți înghite ${m.inghite} cărți din teancul de tras, până la finalul luptei.`); }
  if (m.vind) t.push(`Recuperează ${m.vind} PV.`);
  if (m.eu) { h += simb('intarire'); t.push('Se întărește.'); } if (m.toti) { h += simb(m.toti.b ? 'bloc' : 'intarire'); t.push(m.toti.b ? `Toți inamicii primesc ${m.toti.b} Apărare.` : `Toți inamicii primesc ${m.toti.nervi} Nervi.`); } if (m.ridica) t.push('Îți ia mai întâi toată Apărarea.'); if (m.st) { h += simb('slabire'); t.push('Te slăbește.'); } if (m.add) { h += simb('carti'); t.push(`Îți bagă în pachet: ${CARTI[m.add[0]].n} (${m.add[1]}).`); } if (m.cheama) { h += simb('comisia'); t.push('Dacă a căzut unul din ei, îl aduce înapoi.'); } if (m.mana) { h += simb('lei'); t.push({ plic: 'Primești în mână un plic: poți da 25 de lei ca să se liniștească.', spaga: 'Îți dă iar ocazia să vă înțelegeți, pentru 20 de lei.', bilet: 'În tura următoare trebuie să arăți biletul: plătești, dai o carte sau pierzi 12 PV.' }[m.mana]); } if (m.curat) t.push('Scapă de efectele rele.');
  return [h, `${m.n}|${t.join(' ')}`];
}
function hud(hp, max, blk, st, nume) {
  const b = st.barfa && nume ? Math.min(hp, st.barfa) : 0;
  return `${nume ? `<div class="nme">${nume}</div>` : ''}<div class="hpb ${blk ? 'are' : ''}"><div class="bk">${ob('i_bloc')}<b>${blk}</b></div><i class="${b ? 'ot' : ''}" style="width:${hp / max * 100}%"></i>${b ? `<i style="width:${(hp - b) / max * 100}%"></i>` : ''}<span>${hp}/${max}</span></div><div class="sts">${Object.keys(st).map(k => `<button data-tip="${STARI[k][0]}|${STARI[k][1].replace('{n}', st[k])}" aria-label="${STARI[k][0]} ${st[k]}">${simb(k)}${st[k]}</button>`).join('')}</div>`;
}
let CW = 144, MIC = false;
function marime() {
  const w = innerWidth, h = innerHeight; MIC = w <= 640; const f = MIC ? Math.max(62, Math.min(88, (w - 16) / 5 - 4)) / 9.6 : Math.max(9.5, Math.min(15.5, w / 27, h / 48)); CW = f * 9.6;
  const x = $('.hand'); if (x) { x.classList.toggle('mic', MIC); x.style.setProperty('--cf', f + 'px'); x.style.setProperty('--ch', (MIC ? Math.min(CW * 1.78, h * .19) : f * 13.6) + 'px'); }
}
const indiciu = t => { const h = $('#hint'); if (h) h.innerHTML = t; };
// bara de viață arată o clipă, mai deschis, cât s-a pierdut
function puneHud(o, el, hp, max, blk, st, nume) {
  const k = [hp, max, blk, JSON.stringify(st)].join(); if (o.hudK === k) return; el.innerHTML = hud(hp, max, blk, st, nume);
  if (o.hudV > hp && !fara()) { const b = el.querySelector('.hpb'); b.insertAdjacentHTML('afterbegin', `<i class="pier" style="width:${o.hudV / max * 100}%"></i>`); const q = b.firstChild; q.animate([{ width: o.hudV / max * 100 + '%' }, { width: o.hudV / max * 100 + '%', offset: .35 }, { width: hp / max * 100 + '%' }], { duration: 650, easing: 'ease-out', fill: 'forwards' }); }
  o.hudK = k; o.hudV = hp;
}
function desInamici() {
  if (!C || !$('.fight')) return;
  $('.er').classList.toggle('istovit', S.hp > 0 && S.hp <= S.max * .3);
  for (const e of C.en) {
    const h = e.el.querySelector('.hud');
    if (e.hp <= 0) { if (!e.el.classList.contains('mort')) { const [x, y, , q] = centru(e.el, .9); if (e.caz) stropi(x, y, '#b8a888', 9); e.el.classList.add('mort'); } puneHud(e, h, 0, e.max, 0, {}, INAMICI[e.id].n); continue; }
    e.caz = 1; puneHud(e, h, e.hp, e.max, e.blk, e.st, INAMICI[e.id].n);
    const [a, t] = intentie(e), i = e.el.querySelector('.int'); if (i.dataset.h !== a) { i.innerHTML = a; i.dataset.h = a; } i.dataset.tip = t;
  }
}
function deseneaza() {
  if (RAPID || !C || !$('.fight')) return;
  puneHud(C, $('.er .hud'), S.hp, S.max, C.blk, C.st, ''); $('.er').dataset.t = (C.st.tens || 0) >= 7 ? 2 : (C.st.tens || 0) >= 4 ? 1 : 0;
  const dt = (C.imp || 0) - performance.now(); dt > 0 ? la(dt, desInamici) : desInamici();
  const en = $('.enr'); if (en.textContent !== `${C.e}/${enMax()}`) { en.textContent = `${C.e}/${enMax()}`; anim(en, 'bate', 260); } en.classList.toggle('gol', !C.e);
  $('#pt').innerHTML = `${simb('pachet')}<span class="txt">De tras</span>${C.tras.length}`; $('#pd').innerHTML = `<span class="txt">Decartate</span>${C.dec.length}${simb('pachet')}`;
  $('#stop').disabled = C.ocupat; mana_();
}
// cartea jucată zboară la țintă, se topește în erou, arde sau trece la decartate
function pleacaCarte(el, z, cum, nr) {
  const u = el.dataset.uid; el.dataset.uid = 'x'; el.style.pointerEvents = 'none'; el.classList.remove('ok', 'no'); if (C.pleaca) delete C.pleaca[u];
  if (fara()) return el.remove(); const q = z.getBoundingClientRect(), h = el.offsetHeight, w = el.offsetWidth, din = el.style.transform || 'none', spre = (b, k, r = 0) => { const a = b.getBoundingClientRect(); return `translate(${a.left + a.width / 2 - q.left - w / 2}px,${a.top + a.height / 2 - q.top - 16 - h / 2}px) rotate(${r}deg) scale(${k})`; };
  const pd = spre($('#pd'), .16, 40), er = $('.er .spr'), tip = cum?.[0]; let f, t = 300; el.style.zIndex = 60; el.style.transition = 'none';
  if (tip === 'atac') { f = [{ transform: din }, { transform: spre(cum[1]?.querySelector('.spr') || $('.ens'), .3, 18), opacity: .9, offset: .8 }, { transform: spre(cum[1]?.querySelector('.spr') || $('.ens'), .12, 40), opacity: 0 }]; t = 260; }
  else if (tip === 'putere') { f = [{ transform: din, filter: 'none' }, { transform: spre($('.stage'), 1.15), filter: 'brightness(1.5)', offset: .45 }, { transform: spre(er, .1), filter: 'brightness(2.6)', opacity: 0 }]; t = 520; }
  else if (tip === 'cons') { f = [{ transform: din, filter: 'none', opacity: 1 }, { transform: spre($('.stage'), 1), filter: 'sepia(1) brightness(1.4)', opacity: 1, offset: .5 }, { transform: spre($('.stage'), 1.1).replace(/px\) r/, 'px) translateY(-50px) r'), filter: 'sepia(1) brightness(3)', opacity: 0 }]; t = 480; }
  else if (tip) { f = [{ transform: din }, { transform: spre($('.stage'), .85), offset: .45 }, { transform: pd, opacity: .3 }]; t = 420; }
  else { f = [{ transform: din }, { transform: pd, opacity: .2 }]; t = 220 + nr * 35; }
  el.animate(f, { duration: t, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'forwards' }).onfinish = () => { el.remove(); if (tip && tip !== 'putere' && tip !== 'cons') anim($('#pd'), 'bate', 220); };
}
function mana_() {
  const z = $('.hand'), W = z.clientWidth, n = C.mana.length, pas = Math.min(CW + (MIC ? 4 : 10), (W - CW - (MIC ? 12 : 24)) / Math.max(1, n - 1)), x0 = (W - CW - pas * (n - 1)) / 2;
  let dus = 0; const sel = C.sel, iS = C.mana.indexOf(sel), viz = new Set(C.mana.map(c => '' + c.uid));
  z.querySelectorAll('.card').forEach(el => { if (!viz.has(el.dataset.uid) && el.dataset.uid !== 'x') pleacaCarte(el, z, C.pleaca?.[el.dataset.uid], dus++); });
  C.mana.forEach((c, i) => {
    let el = z.querySelector(`[data-uid="${c.uid}"]`); const h = htmlCarte(c, { at: `data-uid="${c.uid}"`, mini: 1 }), nou = !el;
    if (nou) { z.insertAdjacentHTML('beforeend', h); el = z.lastElementChild; el.style.transform = `translate(${-CW * .4}px,${CW * .7}px) scale(.2) rotate(-25deg)`; el.dataset.h = h; legaCarte(el, c); void el.offsetWidth; }
    else if (el.dataset.h !== h) { const t = document.createElement('div'); t.innerHTML = h; el.innerHTML = t.firstChild.innerHTML; el.dataset.h = h; }
    const s = c === sel, k = i - (n - 1) / 2, r = n > 1 ? k * (MIC ? .6 : 1.6) : 0, zoom = MIC ? 178 / CW : Math.max(1.12, Math.min(1.7, 170 / CW));
    let x = x0 + pas * i; if (iS >= 0 && !s && !MIC) x += Math.sign(i - iS) * Math.max(0, Math.min(CW * .3, CW - pas)); if (s) x = Math.max(CW * (zoom - 1) / 2 + 6, Math.min(W - CW - CW * (zoom - 1) / 2 - 6, x));
    el.style.transition = nou ? `transform .3s cubic-bezier(.2,.9,.3,1.15) ${i * .05}s` : ''; el.style.zIndex = i + 1; el.classList.toggle('sel', s); el.classList.toggle('ok', potJuca(c) && !s && !C.ocupat); el.classList.toggle('no', !potJuca(c)); el.classList.toggle('blocata', !!c.bloc);
    el.style.transform = s ? `translate(${x}px,-14px) scale(${zoom})` : `translate(${x}px,${Math.abs(k) * 3}px) rotate(${r}deg)`;
  });
  const ti = sel && cereTinta(sel) && potJuca(sel); $('.stage').classList.toggle('tinta', !!ti); const v = vii(); if (C.tinta >= v.length) C.tinta = 0; C.en.forEach(e => e.el.classList.toggle('pe', !!ti && v[C.tinta] === e));
  GH?.aseaza();
  indiciu(sel ? cuvinte(sel) || (cereTinta(sel) ? 'Apasă pe inamic sau trage cartea spre el.' : 'Mai apasă o dată ca să o joci.') : C.ocupat ? '' : regula('liniste') ? C.jucate < 4 ? `Mai poți juca ${4 - C.jucate === 1 ? 'o carte' : 4 - C.jucate + ' cărți'}. Copilul doarme.` : 'Gata cu gălăgia. Apasă „Gata tura”.' : C.tura === 1 && S.lupte < 2 ? 'Trage o carte în sus ca s-o joci.' : '');
}
function legaCarte(el, c) {
  let p = null; const tintaLa = x => vii().reduce((a, e) => { const r = e.el.getBoundingClientRect(), d = Math.abs(x - r.left - r.width / 2); return !a || d < a[1] ? [e, d] : a; }, null)?.[0];
  el.onpointerdown = e => { if (e.button) return; p = { x: e.clientX, y: e.clientY, m: 0, era: C.sel === c }; try { el.setPointerCapture(e.pointerId); } catch { } };
  el.onpointermove = e => {
    if (!p || C.ocupat) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (!p.m && Math.hypot(dx, dy) < 9) return;
    if (!p.m) { p.m = 1; C.sel = c; mana_(); el.classList.add('drag'); }
    const z = $('.hand').getBoundingClientRect(), s = MIC ? 1.7 : 1.1; el.style.transform = `translate(${e.clientX - z.left - CW / 2}px,${e.clientY - z.top - 16 - CW * 1.05}px) scale(${s})`;
    p.sus = e.clientY < z.top + 12; if (cereTinta(c) && p.sus) { const t = tintaLa(e.clientX); C.tinta = vii().indexOf(t); C.en.forEach(q => q.el.classList.toggle('pe', q === t)); }
  };
  el.onpointerup = e => {
    if (!p) return; const q = p; p = null; el.classList.remove('drag');
    if (q.m) { if (!q.sus || !joaca(c, cereTinta(c) ? tintaLa(e.clientX) : null)) { C.sel = null; const h = $('#hint').innerHTML; mana_(); if (q.sus) indiciu(h); } return; }
    if (q.era) { if (!joaca(c, null) && !potJuca(c)) { C.sel = null; const h = $('#hint').innerHTML; mana_(); indiciu(h); } } else { C.sel = c; mana_(); }
  };
  el.onpointercancel = () => { p = null; el.classList.remove('drag'); C.sel = null; mana_(); };
  el.onclick = e => { if (e.detail === 0) { if (C.sel === c) joaca(c, vii()[C.tinta]); else { C.sel = c; mana_(); } } };
}

/* ---------- Lupta de probă ---------- */
let GH = null;
const PASI = [
  { la: '.en .int', t: 'Semnul ăsta îți arată ce urmează. Maidanezul vrea să te muște: <b>6 daune</b>.', b: 'Am înțeles' },
  { la: '.enr', t: 'Ai <b>3 energie</b> în fiecare tură. Numărul din colțul cărții arată cât costă.', b: 'Mai departe' },
  { c: 'palma', t: 'Lovește-l! Trage <b>Palma</b> peste el, sau atinge cartea și apoi câinele.' },
  { c: 'fereala', t: 'Acum apără-te cu <b>Fereală</b>. Trage-o în sus, sau atinge-o de două ori. Oprește 5 din cele 6 daune.' },
  { c: 'palma', t: 'Mai ai 1 energie. Încă o <b>Palmă</b>!' },
  { g: 1, la: '#stop', t: 'Ai terminat energia. Apasă <b>Gata tura</b> și vine rândul lui.' },
  { w: 1 },
  { la: '.er .hud', t: 'Ai pierdut doar 1 PV, restul a fost oprit de Apărare. Ea dispare la începutul turei tale, iar <b>PV nu se refac</b> între lupte.', b: 'Bine de știut' },
  { la: '.en .int', t: 'Acum nu atacă, doar se întărește. Deci nu te mai apăra: <b>lovește cu tot!</b>', b: 'Hai!' },
  { c: 'geanta', t: 'Începe cu <b>Geanta termică</b>. Îl lasă <b>Expus</b>, adică primește cu 50% mai multe daune.' },
  { c: 'palma', t: 'Și acum <b>Palma</b>. Vezi? Dă 9 în loc de 6.' }
];
function luptaProba() {
  const P = ['palma', 'fereala', 'palma', 'geanta', 'fereala', 'fereala', 'palma', 'fereala', 'palma', 'expres']; // se trage de la coadă
  S = { proba: 1, erou: 'radu', dif: 'normal', tr: 0, hp: 80, max: 80, lei: 0, pachet: P.map(id => ({ id })), rel: [], pot: [], et: 0, col: 0, drum: [], act: 1, boss: 'admin', lupte: 9, ev: [], cur: { t: 'lupta', inam: ['maidanez'], fel: 'lupta' }, ultim: '', stat: { dobor: 0, daune: 0, carti: 0 } };
  let i = 0; const scoate = () => document.querySelectorAll('.spot,.ghid').forEach(x => x.remove());
  GH = {
    voie(f, id) { const p = PASI[i]; if (!p || (f === 'c' ? p.c === id : p.g)) return true; SUN.rau(); return false; },
    facut(f) { const p = PASI[i]; if (p && ((f === 'c' && p.c) || (f === 'g' && p.g) || (f === 't' && p.w))) this.urm(); },
    urm() { i++; scoate(); setTimeout(() => this.aseaza(), f_(PASI[i]) ? 500 : 60); },
    aseaza() {
      const p = PASI[i], z = $('.fight'); if (!GH || !p || p.w || !z || C?.ocupat || C?.gata) return scoate();
      const carte = p.c && C.mana.find(c => c.id === p.c), ales = C.sel && C.sel.id === p.c, el = p.la ? $(p.la) : ales ? (cereTinta(C.sel) ? $('.en .spr') : $(`[data-uid="${C.sel.uid}"]`)) : carte && $(`[data-uid="${carte.uid}"]`); if (!el) return scoate();
      let sp = z.querySelector('.spot'), g = z.querySelector('.ghid');
      if (!g) { z.insertAdjacentHTML('beforeend', `<div class="spot"></div><div class="ghid" role="status"><p>${p.t}</p>${p.b ? `<button class="btn">${p.b}</button>` : ''}<button class="sari">Sari peste</button></div>`); sp = z.querySelector('.spot'); g = z.querySelector('.ghid'); if (p.b) g.querySelector('.btn').onclick = e => { e.stopPropagation(); SUN.carte(); this.urm(); }; g.querySelector('.sari').onclick = e => { e.stopPropagation(); GH = null; ecranEroi(); }; }
      const pune_ = () => {
        if (!el.isConnected || !g.isConnected) return; const q = z.getBoundingClientRect(), a = el.getBoundingClientRect(), m = 8, x = a.left - q.left - m, y = a.top - q.top - m, w = a.width + 2 * m, h = a.height + 2 * m;
        sp.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; sp.classList.toggle('liber', !!ales); sp.classList.toggle('ascuns', !!z.querySelector('.drag') && !cereTinta(C.sel || {id:'palma'}));
        const gh = g.offsetHeight, gw = g.offsetWidth, sus = y - gh - 12, jos = y + h + 12, sub = jos + gh < q.height - 6;
        g.style.left = Math.max(8, Math.min(q.width - gw - 8, x + w / 2 - gw / 2)) + 'px'; g.style.top = (ales ? 8 : sus > 6 ? sus : sub ? jos : 8) + 'px';
      }; pune_(); setTimeout(pune_, 330);
    }
  };
  const f_ = p => p && (p.c || p.la === '.er .hud');
  bara(); ecranLupta(); C.en[0].hp = C.en[0].max = 27; deseneaza(); setTimeout(() => GH?.aseaza(), 1000);
}
function ecranProba() {
  GH = null; C = null; S = null; bara();
  app.innerHTML = `<div class="sc">${bg(casaScarii())}<div class="pan ev"><div class="fig">${SPR.radu}</div><div><h2>Asta a fost tot!</h2><p>Restul înveți din mers:</p><p>După fiecare luptă <b>alegi o carte nouă</b>. Un pachet mic și bun bate unul mare.</p><p>Pe hartă <b>îți alegi drumul</b>: lupte, magazin, popas sau surprize.</p><p>Dacă nu știi ce face ceva, <b>atinge-l</b> și îți explică.</p><p>Prima cursă o pierde aproape toată lumea. Mai încerci o dată.</p><button class="btn" id="mai">Alege eroul</button><button class="btn alt" id="iar">Repetă lupta de probă</button></div></div></div>`;
  $('#mai').onclick = ecranEroi; $('#iar').onclick = luptaProba;
}
function intreabaGhid() {
  fereastra(`<h2>Ai mai jucat așa ceva?</h2><div class="ajut"><p>Scara B e un joc de cărți pe ture, în genul Slay the Spire. Dacă e prima dată, îți arăt într-o luptă scurtă tot ce trebuie.</p></div><button class="btn" id="gda">Arată-mi cum se joacă</button><button class="btn alt" id="gnu">Știu deja, hai la joc</button>`);
  const f = g => e => { e.stopPropagation(); scrie(CHEIE_G, 1); inchideMod = null; gata(); SUN.carte(); g(); }; $('#gda').onclick = f(luptaProba); $('#gnu').onclick = f(ecranEroi);
}

/* ---------- Album ---------- */
function ecranAlbum(fila = 'c') {
  ALBUM ||= citeste(CHEIE_A) || {}; const are = (f, id) => ALBUM[f]?.[id], K = Object.keys;
  const FILE = { c: ['Cărți', K(CARTI).map(k => ['c', k])], o: ['Obiecte', [...K(RELICVE).map(k => ['o', k]), ...K(POTIUNI).map(k => ['p', k])]], i: ['Inamici', K(INAMICI).map(k => ['i', k])] };
  const nr = l => l.filter(x => are(...x)).length, gol = '<span class="nec">?</span>';
  const lucru = ([f, k]) => { const d = f === 'o' ? RELICVE[k] : [POTIUNI[k].n, POTIUNI[k].d], ok = are(f, k); return `<div class="obj al ${ok ? '' : 'ascuns'}">${f === 'o' ? obiect(k) : svgPot(k)}<b>${ok ? d[0] : '???'}</b>${ok ? `<small>${d[1]}</small>` : ''}</div>`; };
  const carti = (t, l) => `<h3>${t} <small>${nr(l)} din ${l.length}</small></h3><div class="cs">${l.map(([, k]) => are('c', k) ? htmlCarte({ id: k }, {}, 'div') : `<div class="card pacoste ascuns">${gol}</div>`).join('')}</div>`;
  const c = FILE.c[1], cu = f => c.filter(([, k]) => f(CARTI[k]));
  const corp = fila === 'c' ? carti('Radu', cu(k => k.e === 'radu')) + carti('Tanti Veta', cu(k => k.e === 'veta')) + carti('Mirela', cu(k => k.e === 'mirela')) + carti('Ale tuturor', cu(k => !k.e && k.r < 9)) + carti('Pacoste', cu(k => k.r === 9))
    : fila === 'o' ? `<div class="cs">${FILE.o[1].map(lucru).join('')}</div>` : `<div class="cs">${FILE.i[1].map(([, k]) => `<div class="obj al ${are('i', k) ? '' : 'ascuns'}">${SPR[k]}<b>${are('i', k) ? INAMICI[k].n : '???'}</b>${INAMICI[k].boss ? '<small>Boss</small>' : INAMICI[k].elita ? '<small>Luptă grea</small>' : ''}</div>`).join('')}</div>`;
  fereastra(`<h2>Album</h2><div class="dif" role="tablist">${K(FILE).map(k => `<button role="tab" aria-selected="${k === fila}" aria-checked="${k === fila}" data-f="${k}"><b>${FILE[k][0]}</b><span>${nr(FILE[k][1])} din ${FILE[k][1].length}</span></button>`).join('')}</div>${corp}<button class="btn" data-x>Închide</button>`);
  mod.querySelectorAll('[data-f]').forEach(b => b.onclick = e => { e.stopPropagation(); ecranAlbum(b.dataset.f); });
}

/* ---------- Alegerea eroului ---------- */
function ecranEroi() {
  S = null; C = null; bara(); ascundeTip(); const r = citeste(CHEIE_R)?.eroi || {}, T = citeste(CHEIE_T) || {}, s = citeste(CHEIE), dc = citeste(CHEIE_D), ec = citeste(CHEIE_E);
  let nivel = DIFICULTATI[dc] && !DIFICULTATI[dc].ascuns ? dc : 'normal', cine = EROI[ec] ? ec : 'radu', t = T[cine] || 0;
  app.innerHTML = `<div class="sc eroi">${bg(casaScarii())}<h2>Cine urcă?</h2><div class="cine" role="radiogroup" aria-label="Eroul">${Object.entries(EROI).map(([k, e]) => `<button class="pan" role="radio" data-k="${k}"><span class="fig">${SPR[k]}</span><span class="b">${e.n}</span><span class="rol">${e.rol}, ${e.hp} PV</span>${r[k] ? `<span class="vi">Victorii: ${r[k]}</span>` : ''}</button>`).join('')}</div><div class="pan des"><div id="dese"></div><div class="dif" role="radiogroup" aria-label="Dificultate">${Object.entries(DIFICULTATI).filter(([, d]) => !d.ascuns).map(([k, d]) => `<button role="radio" data-d="${k}"><b>${d.n}</b></button>`).join('')}</div><div id="trp"></div></div>${s ? '<p class="av">Ai o cursă începută. Dacă pornești alta, cea veche se pierde.</p>' : ''}<div class="bt"><button class="btn" id="go">Pornește</button><button class="btn alt" id="inap">Înapoi</button></div></div>`;
  const arata = () => {
    const e = EROI[cine], sus = T[cine] || 0; t = Math.min(t, sus);
    app.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-checked', b.dataset.k === cine)); app.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-checked', b.dataset.d === nivel));
    $('#dese').innerHTML = `<p>${e.d}</p><p class="rl">${obiect(e.rel)}<span><b>${RELICVE[e.rel][0]}.</b> ${RELICVE[e.rel][1]}</span></p>`;
    $('#trp').innerHTML = nivel === 'usor' ? `<p>${DIFICULTATI.usor.d}</p>` : `<div class="pas"><button class="btn alt" id="tm" aria-label="Treapta mai mică" ${t ? '' : 'disabled'}>−</button><b>${t ? 'Treapta ' + t : 'Treapta de bază'}</b><button class="btn alt" id="tp" aria-label="Treapta mai mare" ${t < sus ? '' : 'disabled'}>+</button></div><p><b>${TREPTE[t][0]}.</b> ${TREPTE[t][1]}${t > 1 ? ' Se adună cu treptele de dinainte.' : ''}${t && t === sus && t < 10 ? ' Câștigă aici ca s-o deschizi pe următoarea.' : ''}</p>`;
    if ($('#tm')) { $('#tm').onclick = () => { t--; SUN.carte(); arata(); }; $('#tp').onclick = () => { t++; SUN.carte(); arata(); }; }
  }; arata();
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { cine = b.dataset.k; t = T[cine] || 0; SUN.carte(); arata(); });
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { nivel = b.dataset.d; scrie(CHEIE_D, nivel); SUN.carte(); arata(); });
  $('#go').onclick = () => { scrie(CHEIE_E, cine); SUN.bun(); curseNoua(cine, nivel, t); }; $('#inap').onclick = ecranTitlu;
}

/* ---------- Titlu ---------- */
/* ---------- Cursa zilei ----------
   Ziua se schimbă la miezul nopții, ora României. Eroul, actul și regula vin pe rând: 3, 4 și 7, deci se repetă la fel abia după 84 de zile. */
const NUME_ACT = [, 'Blocul', 'Cartierul', 'Instituția', 'Trenul de noapte'], LUNI = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
const oraRo = () => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const azi = () => { const p = oraRo(); return `${p.year}-${p.month}-${p.day}`; }, ziText = z => `${+z.slice(8)} ${LUNI[z.slice(5, 7) - 1]}`;
function cursaDin(z) { const n = Math.round((Date.parse(z + 'T00:00:00Z') - Date.UTC(2026, 11, 28)) / 864e5), m = q => ((n % q) + q) % q; return { act: m(4) + 1, erou: Object.keys(EROI)[m(3)], regula: Object.keys(REGULI)[m(7)] }; }
function curseZilei(z) {
  const d = cursaDin(z), E = EROI[d.erou], k = d.act - 1, Z = citeste(CHEIE_Z) || {};
  curseGoala(d.erou); Object.assign(S, d, { zi: z, oficial: !Z[z], ev: [] }); semana('start');
  // la actele 2–4 pornești cu un pachet întărit, același pentru toți
  const ia = (r, t) => { const id = alege(Object.keys(CARTI).filter(c => CARTI[c].r === r && aMea(c) && (!t || CARTI[c].t === t) && !S.pachet.some(x => x.id === c))); if (id) S.pachet.push({ id }); };
  [[], [[1, 'atac'], [1, 'abilitate'], [2, 'atac'], [2, 'abilitate'], [2], [3], [3]], [[1, 'atac'], [1, 'abilitate'], [2, 'atac'], [2, 'abilitate'], [2, 'putere'], [2, 'atac'], [2], [3], [3], [3]], [[1, 'atac'], [1, 'abilitate'], [2, 'atac'], [2, 'atac'], [2, 'abilitate'], [2, 'abilitate'], [2, 'putere'], [3], [3], [3]]][k].forEach(x => ia(...x));
  for (let i = 0; i < [0, 2, 3, 4][k]; i++) S.pachet.splice(S.pachet.findIndex(c => c.id === E.pachet[0]), 1);
  amesteca(S.pachet.filter(c => !c.u)).sort((a, b) => CARTI[b.id].r - CARTI[a.id].r).slice(0, [0, 6, 9, 9][k]).forEach(c => c.u = 1);
  for (let i = 0; i < [0, 3, 4, 4][k]; i++) S.rel.push(relicvaNoua(['zacusca']));
  S.rel.push(...amesteca(Object.keys(RELICVE).filter(q => RELICVE[q][2] === 2 && !['lustra', 'dosar'].includes(q))).slice(0, k)); if (k) S.pot = ['bors', 'socata'];
  S.max += k * 3; S.hp = S.max;
  if (regula('salariu')) S.lei = 300; if (regula('musafiri')) S.rel.push(relicvaNoua());
  if (regula('curatenie')) { const p = [...S.pachet].sort((a, b) => CARTI[b.id].r - CARTI[a.id].r || !!b.u - !!a.u), ap = p.filter(c => /\{B\d/.test(CARTI[c.id].d)).slice(0, 2), re = p.filter(c => !ap.includes(c)), at = re.filter(c => CARTI[c.id].t === 'atac').slice(0, 2); S.pachet = [...ap, ...at, ...re.filter(c => !at.includes(c)).slice(0, 2)]; if (!k) S.pachet.forEach(c => c.u = 1); }
  S.boss = alSefului(d.act); S.harta = genHarta();
  if (S.oficial) { Z[z] = { inceput: 1 }; const l = Object.keys(Z).sort(); while (l.length > 40) delete Z[l.shift()]; scrie(CHEIE_Z, Z); }
  ecranHarta();
}
const patrate = q => '🟩'.repeat(q.v ? 5 : q.p) + (q.v ? '' : '🟥' + '⬜'.repeat(4 - q.p));
const mesajZi = (z, q) => { const d = cursaDin(z); return `🏢 Scara B, cursa din ${ziText(z)}\n${EROI[d.erou].n} · ${REGULI[d.regula][0]}\n${patrate(q)} ${q.v ? 'Am trecut de' : 'M-a oprit'}: ${q.cine}\n⭐ ${cuDe(q.scor)} puncte\nTu cât faci? https://blocul.vercel.app/#zi`; };
const htmlTrimite = (z, q) => `<a class="btn" id="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(mesajZi(z, q))}">Trimite pe grup</a><button class="btn alt" id="cop">Copiază mesajul</button>`;
function legaTrimite(z, q) {
  $('#cop').onclick = async () => { const t = mesajZi(z, q); let ok = 0; try { await navigator.clipboard.writeText(t); ok = 1; } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { } a.remove(); }
    if (ok) { $('#cop').textContent = 'Copiat!'; SUN.bun(); } else fereastra(`<h2>Copiază de aici</h2><textarea class="mes" readonly rows="6">${t}</textarea><button class="btn" data-x>Gata</button>`); };
}
const htmlScor = q => `<div class="zis"><span class="pat">${patrate(q)}</span><b>${q.scor}</b><span>${cuDe(q.scor).replace(/^\d+ ?/, '')} puncte</span></div><p>${q.v ? 'Ai trecut de' : 'Te-a oprit'}: <b>${q.cine}</b>.</p>`;
function ecranZi() {
  S = null; C = null; bara(); ascundeTip(); const z = azi(), d = cursaDin(z), Z = citeste(CHEIE_Z) || {}, q = Z[z], s = citeste(CHEIE_ZC), a = s?.zi === z ? s : null, p = oraRo(), min = 1440 - p.hour * 60 - +p.minute, ist = Object.keys(Z).filter(k => k !== z && Z[k].scor != null).sort().slice(-6).reverse();
  app.innerHTML = `<div class="sc">${bg(casaScarii())}<div class="pan ev zi"><div class="fig">${SPR[d.erou]}</div><div><h2>Cursa zilei</h2><p><b>${ziText(z)}</b>: ${EROI[d.erou].n}, ${NUME_ACT[d.act]}. Aceeași cursă pentru toți.</p><div class="reg"><b>${REGULI[d.regula][0]}</b>${REGULI[d.regula][1]}</div>
    ${q?.scor != null ? `<p><b>Rezultatul tău de azi:</b></p>${htmlScor(q)}<div class="bt">${htmlTrimite(z, q)}</div>` : ''}
    ${a ? `<button class="btn" id="zc">Continuă ${a.oficial ? 'cursa' : 'antrenamentul'}</button>` : ''}${!a || q?.scor != null ? `<button class="btn ${q?.scor != null || a ? 'alt' : ''}" id="zn">${q ? 'Joacă la antrenament' : 'Pornește'}</button>` : ''}
    ${q ? '' : '<p>Contează prima încercare. După ea poți rejuca ziua, la antrenament.</p>'}${s && s.zi !== z ? `<button class="btn alt" id="zv">Termină cursa din ${ziText(s.zi)}</button>` : ''}
    ${citeste(CHEIE_G) || citeste(CHEIE_R) || citeste(CHEIE) ? '' : '<p>N-ai mai jucat? Încearcă întâi lupta de probă.</p><button class="btn alt" id="zg">Lupta de probă</button>'}
    ${ist.length ? `<p class="ist"><b>Zilele trecute:</b> ${ist.map(k => `<span>${ziText(k)}: <b>${Z[k].scor}</b></span>`).join('')}</p>` : ''}<p class="mic">Cursa nouă vine peste ${min >= 60 ? (h => h === 1 ? 'o oră' : cuDe(h) + ' ore')(Math.floor(min / 60)) : min === 1 ? 'un minut' : cuDe(min) + ' minute'}.</p><button class="btn alt" id="zi0">Înapoi</button></div></div></div>`;
  const reiau = () => { S = s; SUN.bun(); reia(); }; if ($('#zc')) $('#zc').onclick = reiau; if ($('#zv')) $('#zv').onclick = reiau; if ($('#zn')) $('#zn').onclick = () => { SUN.bun(); curseZilei(azi()); }; if ($('#zg')) $('#zg').onclick = () => { scrie(CHEIE_G, 1); luptaProba(); };
  if ($('#cop')) legaTrimite(z, q); $('#zi0').onclick = ecranTitlu;
}
// punctaj: drumul 300, fiecare luptă grea 50, șeful 300, viața rămasă până la 200
function ecranZiFinal(v) {
  const s = S, n = v ? NR : S.et, q = { v: v ? 1 : 0, p: Math.min(4, Math.floor(n / NR * 5)), scor: Math.round(300 * n / NR) + 50 * (S.stat.grele || 0) + (v ? 300 + Math.round(200 * S.hp / S.max) : 0), cine: v ? INAMICI[S.boss].n : [...new Set(S.cur.inam)].map(k => INAMICI[k].n).join(' și ') }, fd = bg(v ? casaScarii() : fundal()), Z = citeste(CHEIE_Z) || {};
  if (s.oficial) { Z[s.zi] = q; scrie(CHEIE_Z, Z); } scrie(CHEIE_ZC, null); C = null; S = null; ALEA = Math.random; bara(); const of = Z[s.zi];
  app.innerHTML = `<div class="sc">${fd}<div class="pan ev zi"><div class="fig">${SPR[s.erou]}</div><div><h2 ${v ? 'data-vict' : ''}>${v ? 'Zi câștigată!' : 'Atât pe ziua de azi'}</h2><p><b>${ziText(s.zi)}</b>: ${REGULI[s.regula][0]}</p>${htmlScor(q)}${s.oficial ? '' : `<p>A fost antrenament.${of?.scor != null ? ` Rezultatul tău oficial a rămas ${of.scor}.` : ''}</p>`}<div class="bt">${of?.scor != null ? htmlTrimite(s.zi, of) : ''}</div><button class="btn alt" id="zi1">Cursa zilei</button><button class="btn alt" id="ac">Ecranul de start</button></div></div></div>`;
  if (of?.scor != null) legaTrimite(s.zi, of); $('#zi1').onclick = ecranZi; $('#ac').onclick = ecranTitlu;
}
function ecranTitlu() {
  S = null; C = null; bara(); const r = citeste(CHEIE_R), s = citeste(CHEIE);
  app.innerHTML = `<div class="titlu">${bg(blocTitlu())}<div class="er2 a">${SPR.veta}</div><div class="er2 b">${SPR.mirela}</div><div class="er2">${SPR.radu}</div><div class="cx"><h1 class="plac"><img src="img/m_placuta.webp" width="1016" height="376" alt="Scara B"></h1><p>Pe cutie scrie doar „Scara B”. Restul adresei s-a șters, liftul e stricat, iar comanda se răcește.</p><div class="bt">${s ? '<button class="btn" id="cont">Continuă cursa</button>' : ''}<button class="btn ${s ? 'alt' : ''}" id="nou">Cursă nouă</button><button class="btn alt zib" id="zi">Cursa zilei</button><button class="btn alt" id="cum">Cum se joacă</button><button class="btn alt" id="alb">Album</button><button class="btn alt" id="son">Sunet</button></div>${r ? `<p style="margin-bottom:0">${r.vict ? `Victorii: ${r.vict}` : `Record: ${locul(r.et % 20, Math.floor(r.et / 20) + 1).toLowerCase()}`}</p>` : ''}</div></div>`;
  $('#nou').onclick = () => { SUN.carte(); citeste(CHEIE_G) || r || s ? ecranEroi() : intreabaGhid(); }; $('#zi').onclick = () => { SUN.carte(); ecranZi(); }; $('#cum').onclick = ajutor; $('#son').onclick = ecranSunet; $('#alb').onclick = () => ecranAlbum(); if (s) $('#cont').onclick = () => { S = s; SUN.bun(); reia(); };
}

/* ---------- Indicii plutitoare și taste ---------- */
const tip = $('#tip'), ascundeTip = () => tip.style.display = 'none';
function arataTip(el) { const [a, b] = el.dataset.tip.split('|'); tip.innerHTML = `<b>${a}</b>${b || ''}`; tip.style.display = 'block'; const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)) + 'px'; tip.style.top = (r.bottom + t.height + 14 < innerHeight ? r.bottom + 8 : r.top - t.height - 8) + 'px'; }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const t = e.target.closest?.('[data-tip]'); t ? arataTip(t) : ascundeTip(); });
document.addEventListener('focusin', e => { if (e.target.matches?.('[data-tip]:focus-visible')) arataTip(e.target); else ascundeTip(); });
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-tip]'); if (e.target.closest?.('[data-x]')) return gata();
  const p = e.target.closest?.('[data-pot]');
  if (p) { const i = +p.dataset.pot, q = POTIUNI[S.pot[i]], ok = C ? !C.ocupat && !C.gata : q.ori, tn = q.tinta && C && vii().length > 1;
    fereastra(`<h2>${q.n}</h2><div style="width:90px;height:90px">${svgPot(S.pot[i])}</div><p style="margin:0">${q.d}${ok ? '' : ' O poți folosi doar în luptă.'}</p><div class="cs">${ok ? (tn ? vii().map((v, j) => `<button class="btn" data-j="${C.en.indexOf(v)}">${INAMICI[v.id].n} ${j + 1}</button>`).join('') : '<button class="btn" data-j="-1">Folosește</button>') : ''}<button class="btn alt" id="arunca">Aruncă</button><button class="btn alt" data-x>Înapoi</button></div>`);
    mod.querySelectorAll('[data-j]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const v = C?.en[b.dataset.j]; gata(); foloseste(i, v); }); $('#arunca').onclick = ev => { ev.stopPropagation(); gata(); S.pot.splice(i, 1); bara(); }; return; }
  if (t && !t.matches('.nod,.obj,.bossn')) arataTip(t); else ascundeTip();
  if (C?.sel && !C.ocupat && !e.target.closest('.card,.en,.ctl,#bar,#mod')) { if (!cereTinta(C.sel) && e.target.closest('.stage')) joaca(C.sel); else { C.sel = null; mana_(); } }
});
document.addEventListener('keydown', e => {
  if (mod.classList.contains('on')) { if (e.key === 'Escape') gata(); return; } if (!C || C.ocupat || C.gata) return;
  const v = vii(); if (/^[0-9]$/.test(e.key)) { const c = C.mana[(+e.key + 9) % 10]; if (c) { C.sel = C.sel === c ? null : c; mana_(); } }
  else if (/^Arrow(Left|Right)$/.test(e.key)) { C.tinta = (C.tinta + (e.key === 'ArrowRight' ? 1 : v.length - 1)) % v.length; mana_(); }
  else if (e.key === 'Enter' && C.sel && !document.activeElement.closest?.('.card,.ctl,#bar')) joaca(C.sel, v[C.tinta]); else if (e.key.toLowerCase() === 'e') gataTura(); else if (e.key === 'Escape') { C.sel = null; mana_(); }
});
addEventListener('resize', () => { if (C) { marime(); deseneaza(); GH?.aseaza(); } });
$('#ihp').innerHTML = simb('inima'); $('#ilei').innerHTML = simb('lei');
$('#bp').onclick = () => veziTeanc('Pachetul tău', S.pachet); $('#bh').onclick = ajutor; $('#bs').onclick = ecranSunet;

/* ---------- Pornire ---------- */
function porneste(d) { if (d?.S?.harta) { S = d.S; reia(); } else if (dinLink()) ecranZi(); else ecranTitlu(); }
function dinLink() { if (location.hash !== '#zi') return false; try { history.replaceState(null, '', location.pathname + location.search); } catch { } return true; } // linkul din mesaj
addEventListener('hashchange', () => { if (!S && dinLink()) ecranZi(); });
window.claude?.hot?.snapshot?.(() => ({ S: S?.proba ? citeste(CHEIE) : C ? citeste(S.zi ? CHEIE_ZC : CHEIE) || S : S }));
if (window.claude?.hot?.ready) window.claude.hot.ready(porneste); else porneste(window.claude?.hot?.data);
