// Scara B — conținutul jocului: cărți, obiecte, inamici, întâmplări
// Valorile: v = normal, u = îmbunătățit. În text: {D0} daune, {B0} apărare, {0} valoare simplă, {0|singular|plural}

const STARI = {
  nervi: ['Nervi', 'Fiecare lovitură dă cu {n} mai multe daune.', 1],
  reflexe: ['Reflexe', 'Apărarea din cărți este mai mare cu {n}.', 1],
  expus: ['Expus', 'Primește cu 50% mai multe daune din atacuri. Ture rămase: {n}.', 0],
  molesit: ['Moleșit', 'Atacurile dau cu 25% mai puține daune. Ture rămase: {n}.', 0],
  racit: ['Răcit', 'Primești cu 25% mai puțină Apărare din cărți. Ture rămase: {n}.', 0],
  barfa: ['Bârfă', 'La începutul turei pierde {n} PV, apoi Bârfa scade cu 1. Trece prin Apărare.', 0],
  metal: ['Cască', 'La finalul turei primește {n} Apărare.', 1],
  combo: ['Traseu optim', 'La fiecare a 3-a carte jucată într-o tură primești {n} Apărare.', 1],
  trot: ['Trotinetă', 'Când joci o carte, toți inamicii primesc {n} daune.', 1],
  wapp: ['Grupul scării', 'La începutul turei aplici {n} Bârfă tuturor inamicilor.', 1],
  viral: ['Viral', 'Când aplici Bârfă, aplici cu {n} mai mult.', 1],
  verde: ['Undă verde', 'La începutul turei primești {n} energie în plus.', 1],
  luni: ['Luni dimineața', 'La începutul turei primești {n} Nervi.', 1],
  paza: ['Am un văr', 'Următoarele {n} lovituri care te-ar răni nu îți fac nimic.', 1],
  ritual: ['Dă mai tare', 'La finalul turei primește {n} Nervi.', 1],
  sacose: ['Sacoșe', 'La finalul turei primești {n} Apărare. Unele cărți le aruncă.', 1],
  oala: ['Oala pe foc', 'La finalul turei toți inamicii primesc {n} daune.', 1],
  radio: ['Radio Șanț', 'Când un inamic cade, Bârfa lui trece la ceilalți.', 1],
  rezerva: ['Punga cu pungi', 'La începutul turei primești Sacoșe: {n}.', 1],
  comisia: ['Comisia de scară', 'Când primești Sacoșe, aplici {n} Bârfă tuturor inamicilor.', 1],
  incuiat: ['Trei yale și un lanț', 'Apărarea nu dispare la începutul turei.', 1],
  totblocul: ['Știe tot blocul', 'Bârfa de pe inamici nu mai scade.', 1],
  ochi: ['Cu ochii pe tine', 'După a 3-a carte jucată într-o tură, primește {n} Nervi pentru fiecare carte în plus, de cel mult 3 ori pe tură.', 1],
  teava: ['Țeavă spartă', 'La finalul turei lui, apa te lovește cu {n}, apoi crește cu 2. Apărarea o oprește.', 1],
  tens: ['Tensiune', 'Ai strâns {n}. La 10 sare siguranța: toți inamicii primesc daune cât Tensiunea plus 5, ea revine la 0, iar tu primești 1 energie și o Siguranță arsă.', 1],
  impam: ['Împământare', 'Când sare siguranța, primești {n} Apărare.', 1],
  contorul: ['Contorul se-nvârte', 'La începutul turei primești {n} Tensiune.', 1],
  faza: ['Faza și nulul', 'Când joci un Atac, primești {n} Tensiune.', 1],
  led: ['Bandă cu LED-uri', 'Când sare siguranța, aplici {n} Expus tuturor inamicilor.', 1],
  trifazic: ['Curent trifazic', 'Când sare siguranța, dă de două ori mai multe daune.', 1],
  tablou: ['Tablou nou', 'Când sare siguranța, tragi {n} cărți și nu mai primești Siguranțe arse.', 1],
  timbru: ['Taxă de timbru', 'La fiecare a 4-a carte pe care o joci într-o tură te lovește cu {n}. Apărarea o oprește.', 1],
  fudul: ['Fudul', 'Când joci o Abilitate, primește {n} Nervi, de cel mult 2 ori pe tură.', 1]
};

const CARTI = {
  // de început
  palma: { e: 'radu', n: 'Palmă', t: 'atac', r: 0, c: 1, v: [6], u: [9], d: 'Dă {D0|daună|daune}.', f: g => g.hit(g.v[0]) },
  fereala: { e: 'radu', n: 'Fereală', t: 'abilitate', r: 0, c: 1, v: [5], u: [8], d: 'Primești {B0} Apărare.', f: g => g.blk(g.v[0]) },
  geanta: { e: 'radu', n: 'Geanta termică', t: 'atac', r: 0, c: 2, v: [8, 2], u: [10, 3], d: 'Dă {D0|daună|daune}. Aplică {1} Expus.', f: g => { g.hit(g.v[0]); g.st('expus', g.v[1]); } },
  expres: { e: 'radu', n: 'Livrare expres', t: 'atac', r: 0, c: 0, v: [3, 1], u: [5, 1], d: 'Dă {D0|daună|daune}. Trage {1|carte|cărți}.', f: g => { g.hit(g.v[0]); g.draw(g.v[1]); } },
  // comune
  claxon: { e: 'radu', n: 'Claxon lung', t: 'atac', r: 1, c: 1, v: [7], u: [10], tot: 1, d: 'Dă {D0|daună|daune} tuturor inamicilor.', f: g => g.all(g.v[0]) },
  ghiont: { n: 'Ghiont în autobuz', t: 'atac', r: 1, c: 0, v: [5], u: [8], d: 'Dă {D0|daună|daune}.', f: g => g.hit(g.v[0]) },
  douapalme: { n: 'Două palme', t: 'atac', r: 1, c: 1, v: [5], u: [7], d: 'Dă {D0|daună|daune} de două ori.', f: g => g.hit(g.v[0], 2) },
  umbrela: { n: 'Umbrela bunicii', t: 'atac', r: 1, c: 2, v: [13, 2], u: [17, 2], d: 'Dă {D0|daună|daune}. Aplică {1} Moleșit.', f: g => { g.hit(g.v[0]); g.st('molesit', g.v[1]); } },
  cot: { n: 'Cot în coaste', t: 'atac', r: 1, c: 1, v: [5, 5], u: [7, 7], d: 'Dă {D0|daună|daune}. Primești {B1} Apărare.', f: g => { g.hit(g.v[0]); g.blk(g.v[1]); } },
  dreapta: { e: 'radu', n: 'Depășire pe dreapta', t: 'atac', r: 1, c: 1, v: [8, 1], u: [11, 1], d: 'Dă {D0|daună|daune}. Trage {1|carte|cărți}.', f: g => { g.hit(g.v[0]); g.draw(g.v[1]); } },
  trotuar: { e: 'radu', n: 'Pe trotuar', t: 'atac', r: 1, c: 1, v: [7], u: [9], d: 'Dă {D0|daună|daune}. Dacă ai jucat deja 2 cărți tura asta, lovește de două ori.', f: g => g.hit(g.v[0], g.jucate >= 2 ? 2 : 1) },
  scurtatura: { n: 'Pe scurtătură', t: 'abilitate', r: 1, c: 1, v: [8, 1], u: [11, 1], d: 'Primești {B0} Apărare. Trage {1|carte|cărți}.', f: g => { g.blk(g.v[0]); g.draw(g.v[1]); } },
  barfa: { n: 'Bârfă la scară', t: 'abilitate', r: 1, c: 1, v: [5], u: [7], tinta: 1, d: 'Aplică {0} Bârfă.', f: g => g.st('barfa', g.v[0]) },
  recenzie: { e: 'radu', n: 'Recenzie de o stea', t: 'atac', r: 1, c: 1, v: [6, 3], u: [8, 4], d: 'Dă {D0|daună|daune}. Aplică {1} Bârfă.', f: g => { g.hit(g.v[0]); g.st('barfa', g.v[1]); } },
  nusunt: { n: '„Nu-s de aici”', t: 'abilitate', r: 1, c: 1, v: [6, 1], u: [8, 2], tinta: 1, d: 'Primești {B0} Apărare. Aplică {1} Moleșit.', f: g => { g.blk(g.v[0]); g.st('molesit', g.v[1]); } },
  usa: { n: 'Ușa de la bloc', t: 'abilitate', r: 1, c: 2, v: [14], u: [19], d: 'Primești {B0} Apărare.', f: g => g.blk(g.v[0]) },
  cafea: { n: 'Cafea la dozator', t: 'abilitate', r: 1, c: 0, v: [1, 1], u: [2, 1], cons: 1, d: 'Primești {0} energie. Trage {1|carte|cărți}. Se consumă.', f: g => { g.en(g.v[0]); g.draw(g.v[1]); } },
  // rare de scară
  colet: { e: 'radu', n: 'Coletul greșit', t: 'atac', r: 2, c: 2, v: [19], u: [25], d: 'Dă {D0|daună|daune}.', f: g => g.hit(g.v[0]) },
  varf: { e: 'radu', n: 'Ora de vârf', t: 'atac', r: 2, c: 'X', v: [7], u: [10], tot: 1, d: 'Dă {D0|daună|daune} tuturor inamicilor de X ori.', f: g => { for (let i = 0; i < g.x; i++) g.all(g.v[0], i); } },
  bacsis: { e: 'radu', n: 'Bacșiș obligatoriu', t: 'atac', r: 2, c: 1, v: [9, 18], u: [13, 25], cons: 1, d: 'Dă {D0|daună|daune}. Dacă dobori ținta, primești {1|leu|lei}. Se consumă.', f: g => { g.hit(g.v[0]); if (g.t.hp <= 0) g.lei(g.v[1]); } },
  dubla: { e: 'radu', n: 'Livrări la rând', t: 'atac', r: 2, c: 1, v: [4], u: [5], d: 'Dă {D0|daună|daune}, apoi încă o dată pentru fiecare carte jucată tura asta.', f: g => g.hit(g.v[0], 1 + g.jucate) },
  cartofi: { n: 'Plasa cu cartofi', t: 'atac', r: 2, c: 2, v: [14, 2], u: [17, 3], d: 'Dă {D0|daună|daune}. Aplică {1} Expus.', f: g => { g.hit(g.v[0]); g.st('expus', g.v[1]); } },
  scandal: { e: 'radu', n: 'Scandal în trafic', t: 'atac', r: 2, c: 2, v: [14, 3], u: [16, 5], m: 1, d: 'Dă {D0|daună|daune}. Nervii contează de {1} ori.', f: g => g.hit(g.v[0], 1, g.v[1]) },
  trecere: { e: 'radu', n: 'Pe trecere', t: 'abilitate', r: 2, c: 0, v: [2], u: [3], tinta: 1, d: 'Aplică {0} Expus.', f: g => g.st('expus', g.v[0]) },
  zvon: { n: 'Zvon de bloc', t: 'abilitate', r: 2, c: 2, cu: 1, v: [], u: [], tinta: 1, cons: 1, d: 'Dublează Bârfa de pe țintă. Se consumă.', f: g => g.t.st.barfa && g.st('barfa', g.t.st.barfa, 1) },
  energizant: { e: 'radu', n: 'Energizant', t: 'abilitate', r: 2, c: 0, v: [2], u: [3], d: 'Primești {0} energie. Pune o Oboseală în teancul de decartate.', f: g => { g.en(g.v[0]); g.add('oboseala'); } },
  geam: { n: 'Strigăt de la geam', t: 'abilitate', r: 2, c: 1, v: [1], u: [2], tot: 1, cons: 1, d: 'Aplică {0} Expus și {0} Moleșit tuturor inamicilor. Se consumă.', f: g => g.vii().forEach(e => { g.stE(e, 'expus', g.v[0]); g.stE(e, 'molesit', g.v[0]); }) },
  lumina: { n: 'Stinge lumina', t: 'abilitate', r: 2, c: 1, v: [14], u: [19], cons: 1, d: 'Primești {B0} Apărare. Se consumă.', f: g => g.blk(g.v[0]) },
  lejer: { e: 'radu', n: 'Trafic lejer', t: 'abilitate', r: 2, c: 0, v: [2], u: [3], cons: 1, d: 'Trage {0|carte|cărți}. Se consumă.', f: g => g.draw(g.v[0]) },
  traseu: { e: 'radu', n: 'Traseu optim', t: 'putere', r: 2, c: 1, v: [5], u: [8], d: 'La fiecare a 3-a carte jucată într-o tură primești {0} Apărare.', f: g => g.eu('combo', g.v[0]) },
  nervi: { e: 'radu', n: 'Nervi la volan', t: 'putere', r: 2, c: 1, v: [2], u: [3], d: 'Primești {0} Nervi.', f: g => g.eu('nervi', g.v[0]) },
  whatsapp: { n: 'Grupul scării', t: 'putere', r: 2, c: 1, v: [2], u: [3], d: 'La începutul turei aplici {0} Bârfă tuturor inamicilor.', f: g => g.eu('wapp', g.v[0]) },
  casca: { e: 'radu', n: 'Cască integrală', t: 'putere', r: 2, c: 1, v: [3], u: [5], d: 'La finalul turei primești {0} Apărare.', f: g => g.eu('metal', g.v[0]) },
  // legendare
  verde: { e: 'radu', n: 'Undă verde', t: 'putere', r: 3, c: 3, cu: 2, v: [1], u: [1], d: 'La începutul turei primești {0} energie în plus.', f: g => g.eu('verde', g.v[0]) },
  zece: { e: 'radu', n: 'Livrare în 10 minute', t: 'abilitate', r: 3, c: 2, cu: 1, v: [], u: [], cons: 1, d: 'Cărțile din mână costă 0 tura asta. Se consumă.', f: g => g.gratis() },
  viral: { n: 'Ai ajuns viral', t: 'putere', r: 3, c: 1, v: [2], u: [3], d: 'Când aplici Bârfă, aplici cu {0} mai mult.', f: g => g.eu('viral', g.v[0]) },
  trotineta: { e: 'radu', n: 'Trotineta electrică', t: 'putere', r: 3, c: 1, v: [1], u: [2], d: 'Când joci o carte, toți inamicii primesc {0|daună|daune}.', f: g => g.eu('trot', g.v[0]) },
  var: { n: '„Am un văr la…”', t: 'abilitate', r: 3, c: 2, cu: 1, v: [1], u: [1], cons: 1, d: 'Următoarea lovitură care te-ar răni nu îți face nimic. Se consumă.', f: g => g.eu('paza', g.v[0]) },
  fragil: { e: 'radu', n: 'Colet „FRAGIL”', t: 'atac', r: 3, c: 2, v: [32], u: [42], cons: 1, d: 'Dă {D0|daună|daune}. Se consumă.', f: g => g.hit(g.v[0]) },
  luni: { e: 'radu', n: 'Luni dimineața', t: 'putere', r: 3, c: 3, v: [2], u: [3], d: 'La începutul turei primești {0} Nervi.', f: g => g.eu('luni', g.v[0]) },
  zacusca: { n: 'Pachet de la mama', t: 'abilitate', r: 3, c: 1, v: [7], u: [10], cons: 1, d: 'Recuperezi {0} PV. Se consumă.', f: g => g.heal(g.v[0]) },
  // ---- Tanti Veta ----
  papuc: { e: 'veta', n: 'Papuc zburător', t: 'atac', r: 0, c: 1, v: [6], u: [9], d: 'Dă {D0|daună|daune}.', f: g => g.hit(g.v[0]) },
  sort: { e: 'veta', n: 'Șorț de casă', t: 'abilitate', r: 0, c: 1, v: [5], u: [8], d: 'Primești {B0} Apărare.', f: g => g.blk(g.v[0]) },
  piata: { e: 'veta', n: 'Drum la piață', t: 'abilitate', r: 0, c: 1, v: [2], u: [3], d: 'Primești {0|Sacoșă|Sacoșe}.', f: g => g.sac(g.v[0]) },
  auzit: { e: 'veta', n: '„Ai auzit, dragă?”', t: 'abilitate', r: 0, c: 1, v: [4], u: [6], tinta: 1, d: 'Aplică {0} Bârfă.', f: g => g.st('barfa', g.v[0]) },
  sacosacap: { e: 'veta', n: 'Sacoșa-n cap', t: 'atac', r: 1, c: 1, v: [7, 1], u: [10, 1], d: 'Dă {D0|daună|daune}. Primești {1|Sacoșă|Sacoșe}.', f: g => { g.hit(g.v[0]); g.sac(g.v[1]); } },
  peste_picior: { e: 'veta', n: 'Căruțul peste picior', t: 'atac', r: 1, c: 1, v: [7, 1], u: [9, 2], d: 'Dă {D0|daună|daune}. Aplică {1} Moleșit.', f: g => { g.hit(g.v[0]); g.st('molesit', g.v[1]); } },
  semintebanca: { e: 'veta', n: 'Semințe pe bancă', t: 'abilitate', r: 1, c: 1, v: [5, 3], u: [7, 4], tinta: 1, d: 'Primești {B0} Apărare. Aplică {1} Bârfă.', f: g => { g.blk(g.v[0]); g.st('barfa', g.v[1]); } },
  coada: { e: 'veta', n: 'Stau la coadă', t: 'abilitate', r: 1, c: 1, v: [7, 1], u: [10, 1], d: 'Primești {B0} Apărare și {1|Sacoșă|Sacoșe}.', f: g => { g.blk(g.v[0]); g.sac(g.v[1]); } },
  acui: { e: 'veta', n: '„A cui ești, mamă?”', t: 'abilitate', r: 1, c: 0, v: [2, 1], u: [3, 1], tinta: 1, d: 'Aplică {0} Bârfă. Trage {1|carte|cărți}.', f: g => { g.st('barfa', g.v[0]); g.draw(g.v[1]); } },
  rafie: { e: 'veta', n: 'Sacoșa de rafie', t: 'abilitate', r: 1, c: 2, v: [6, 3], u: [9, 4], d: 'Primești {B0} Apărare și {1|Sacoșă|Sacoșe}.', f: g => { g.blk(g.v[0]); g.sac(g.v[1]); } },
  rastoarna: { e: 'veta', n: 'Răstoarnă sacoșele', t: 'atac', r: 2, c: 1, v: [5], u: [7], d: 'Arunci toate Sacoșele. Fiecare dă {D0|daună|daune}.', f: g => { const n = C.st.sacose || 0; delete C.st.sacose; if (n) g.hit(g.v[0], n); } },
  oala: { e: 'veta', n: 'Oala pe foc', t: 'putere', r: 2, c: 1, v: [3], u: [5], d: 'La finalul turei toți inamicii primesc {0|daună|daune}.', f: g => g.eu('oala', g.v[0]) },
  tensiune: { e: 'veta', n: 'Luatul tensiunii', t: 'abilitate', r: 2, c: 1, v: [5], u: [8], cons: 1, d: 'Recuperezi {0} PV. Se consumă.', f: g => g.heal(g.v[0]) },
  vizor: { e: 'veta', n: 'Cu ochiul la vizor', t: 'abilitate', r: 2, c: 1, v: [8], u: [11], d: 'Primești {B0} Apărare pentru fiecare inamic care vrea să atace.', f: g => { const n = g.vii().filter(e => INAMICI[e.id].m[e.int].d).length; if (n) g.blkFix(aparare(g.v[0]) * n); } },
  pensie: { e: 'veta', n: 'Ziua de pensie', t: 'abilitate', r: 2, c: 0, v: [1, 2], u: [2, 2], cons: 1, d: 'Primești {0} energie și {1|Sacoșă|Sacoșe}. Se consumă.', f: g => { g.en(g.v[0]); g.sac(g.v[1]); } },
  predica: { e: 'veta', n: 'Predica din ușă', t: 'atac', r: 2, c: 1, v: [2], u: [3], d: 'Dă daune cât de {0} ori Bârfa de pe țintă.', f: g => g.hit((g.t.st.barfa || 0) * g.v[0]) },
  radio: { e: 'veta', n: 'Radio Șanț', t: 'putere', r: 2, c: 1, v: [2], u: [4], d: 'Aplică {0} Bârfă tuturor. Când un inamic cade, Bârfa lui trece la ceilalți.', f: g => { g.eu('radio', 1); g.vii().forEach(e => g.stE(e, 'barfa', g.v[0])); } },
  sacosasac: { e: 'veta', n: 'Punga cu pungi', t: 'putere', r: 2, c: 1, v: [1], u: [2], d: 'La începutul turei primești {0|Sacoșă|Sacoșe}.', f: g => g.eu('rezerva', g.v[0]) },
  muraturi: { e: 'veta', n: 'Borcan de murături', t: 'atac', r: 2, c: 1, v: [9, 2], u: [12, 3], d: 'Dă {D0|daună|daune}. Dacă ținta are Bârfă, aplică {1} Expus.', f: g => { g.hit(g.v[0]); if (g.t.st.barfa) g.st('expus', g.v[1]); } },
  demic: { e: 'veta', n: '„Te știu de mic!”', t: 'abilitate', r: 2, c: 1, v: [2], u: [3], tinta: 1, cons: 1, d: 'Ținta pierde {0} Nervi. Se consumă.', f: g => g.st('nervi', -g.v[0]) },
  loc: { e: 'veta', n: 'Loc pentru bătrâni', t: 'abilitate', r: 2, c: 1, v: [7, 1], u: [9, 2], tot: 1, d: 'Primești {B0} Apărare. Aplică {1} Moleșit tuturor inamicilor.', f: g => { g.blk(g.v[0]); g.vii().forEach(e => g.stE(e, 'molesit', g.v[1])); } },
  comisia: { e: 'veta', n: 'Comisia de scară', t: 'putere', r: 3, c: 2, v: [1], u: [2], d: 'Când primești Sacoșe, aplici {0} Bârfă tuturor inamicilor.', f: g => g.eu('comisia', g.v[0]) },
  incuiat: { e: 'veta', n: 'Trei yale și un lanț', t: 'putere', r: 3, c: 3, cu: 2, v: [], u: [], d: 'Apărarea ta nu mai dispare la începutul turei.', f: g => g.eu('incuiat', 1) },
  adevarul: { e: 'veta', n: 'Se află tot', t: 'atac', r: 3, c: 2, v: [3], u: [4], tot: 1, d: 'Fiecare inamic pierde pe loc de {0} ori Bârfa lui. Bârfa dispare.', f: g => g.vii().forEach(e => { const b = e.st.barfa; if (b) { delete e.st.barfa; raneste(e, b * g.v[0], 0, true); } }) },
  totblocul: { e: 'veta', n: 'Știe tot blocul', t: 'putere', r: 3, c: 3, cu: 2, v: [], u: [], d: 'Bârfa de pe inamici nu mai scade.', f: g => g.eu('totblocul', 1) },
  // ---- Mirela ----
  surub: { e: 'mirela', n: 'Șurubelniță', t: 'atac', r: 0, c: 1, v: [6], u: [9], d: 'Dă {D0|daună|daune}.', f: g => g.hit(g.v[0]) },
  manusi: { e: 'mirela', n: 'Mănuși de cauciuc', t: 'abilitate', r: 0, c: 1, v: [5], u: [8], d: 'Primești {B0} Apărare.', f: g => g.blk(g.v[0]) },
  priza: { e: 'mirela', n: 'Bagă-n priză', t: 'abilitate', r: 0, c: 1, v: [6, 1], u: [9, 1], d: 'Primești {0} Tensiune. Trage {1|carte|cărți}.', f: g => { g.tens(g.v[0]); g.draw(g.v[1]); } },
  scurt: { e: 'mirela', n: 'Scurtcircuit', t: 'atac', r: 0, c: 1, v: [5], u: [9], d: 'Dă {D0|daună|daune} plus Tensiunea ta, care revine la 0.', f: g => { const n = C.st.tens || 0; delete C.st.tens; g.hit(g.v[0] + n); } },
  patent: { e: 'mirela', n: 'Patentul', t: 'atac', r: 1, c: 1, v: [7, 3], u: [10, 4], d: 'Dă {D0|daună|daune}. Primești {1} Tensiune.', f: g => { g.hit(g.v[0]); g.tens(g.v[1]); } },
  cablu: { e: 'mirela', n: 'Cablu prin geam', t: 'atac', r: 1, c: 1, v: [6, 3], u: [8, 4], tot: 1, d: 'Dă {D0|daună|daune} tuturor inamicilor. Primești {1} Tensiune.', f: g => { g.all(g.v[0]); g.tens(g.v[1]); } },
  banda: { e: 'mirela', n: 'Bandă izolatoare', t: 'abilitate', r: 1, c: 1, v: [7, 3], u: [10, 4], d: 'Primești {B0} Apărare și {1} Tensiune.', f: g => { g.blk(g.v[0]); g.tens(g.v[1]); } },
  prelungitor: { e: 'mirela', n: 'Prelungitor', t: 'abilitate', r: 1, c: 0, v: [3, 1], u: [5, 1], d: 'Primești {0} Tensiune. Trage {1|carte|cărți}.', f: g => { g.tens(g.v[0]); g.draw(g.v[1]); } },
  bec: { e: 'mirela', n: 'Schimbă becul', t: 'abilitate', r: 1, c: 1, v: [6], u: [8], d: 'Primești {B0} Apărare. Cu cel puțin 5 Tensiune, primești de două ori.', f: g => { g.blk(g.v[0]); if ((C.st.tens || 0) >= 5) g.blk(g.v[0]); } },
  creion: { e: 'mirela', n: 'Creion de tensiune', t: 'atac', r: 1, c: 0, v: [4, 2], u: [6, 3], d: 'Dă {D0|daună|daune}. Primești {1} Tensiune.', f: g => { g.hit(g.v[0]); g.tens(g.v[1]); } },
  curent: { e: 'mirela', n: 'Te curentează', t: 'atac', r: 2, c: 1, v: [9, 2], u: [12, 3], d: 'Dă {D0|daună|daune}. Dacă ai cel puțin 5 Tensiune, aplică {1} Expus.', f: g => { g.hit(g.v[0]); if ((C.st.tens || 0) >= 5) g.st('expus', g.v[1]); } },
  impamantare: { e: 'mirela', n: 'Împământare', t: 'putere', r: 2, c: 1, v: [8], u: [12], d: 'Când sare siguranța, primești {0} Apărare.', f: g => g.eu('impam', g.v[0]) },
  contorul: { e: 'mirela', n: 'Contorul se-nvârte', t: 'putere', r: 2, c: 1, v: [3], u: [4], d: 'La începutul turei primești {0} Tensiune.', f: g => g.eu('contorul', g.v[0]) },
  faza: { e: 'mirela', n: 'Faza și nulul', t: 'putere', r: 2, c: 1, cu: 0, v: [2], u: [2], d: 'Când joci un Atac, primești {0} Tensiune.', f: g => g.eu('faza', g.v[0]) },
  descarcare: { e: 'mirela', n: 'Descarcă tabloul', t: 'abilitate', r: 2, c: 1, v: [5], u: [9], d: 'Primești {B0} Apărare plus Tensiunea ta, care revine la 0.', f: g => { const n = C.st.tens || 0; delete C.st.tens; g.blk(g.v[0] + n); } },
  scantei: { e: 'mirela', n: 'Scântei', t: 'atac', r: 2, c: 1, v: [3, 3], u: [4, 4], d: 'Dă {D0|daună|daune} de 3 ori. Primești {1} Tensiune.', f: g => { g.hit(g.v[0], 3); g.tens(g.v[1]); } },
  pana: { e: 'mirela', n: 'Pană de curent', t: 'abilitate', r: 2, c: 1, v: [2, 2], u: [3, 4], tot: 1, cons: 1, d: 'Aplică {0} Moleșit tuturor inamicilor. Primești {1} Tensiune. Se consumă.', f: g => { g.vii().forEach(e => g.stE(e, 'molesit', g.v[0])); g.tens(g.v[1]); } },
  acumulator: { e: 'mirela', n: 'Baterie de camion', t: 'abilitate', r: 2, c: 0, v: [2], u: [3], d: 'Dacă ai cel puțin 5 Tensiune, pierzi 5 și primești {0} energie.', f: g => { if ((C.st.tens || 0) >= 5) { pune(C.st, 'tens', -5); g.en(g.v[0]); } } },
  smulge: { e: 'mirela', n: 'Smulge siguranța', t: 'abilitate', r: 2, c: 0, v: [1], u: [2], d: 'Siguranța sare pe loc, oricâtă Tensiune ai. Trage {0|carte|cărți}.', f: g => { g.sare(); g.draw(g.v[0]); } },
  roto: { e: 'mirela', n: 'Rotopercutorul', t: 'atac', r: 2, c: 2, v: [4], u: [5], d: 'Dă {D0|daună|daune} de 4 ori.', f: g => g.hit(g.v[0], 4) },
  led: { e: 'mirela', n: 'Bandă cu LED-uri', t: 'putere', r: 2, c: 1, v: [1], u: [2], d: 'Când sare siguranța, aplici {0} Expus tuturor inamicilor.', f: g => g.eu('led', g.v[0]) },
  trifazic: { e: 'mirela', n: 'Curent trifazic', t: 'putere', r: 3, c: 3, cu: 2, v: [], u: [], d: 'Când sare siguranța, dă de două ori mai multe daune.', f: g => { C.st.trifazic = 1; g.eu('trifazic', 0); } },
  tablou: { e: 'mirela', n: 'Tablou nou', t: 'putere', r: 3, c: 1, v: [1], u: [2], d: 'Când sare siguranța, tragi {0|carte|cărți} și nu mai primești Siguranțe arse.', f: g => g.eu('tablou', g.v[0]) },
  fulger: { e: 'mirela', n: 'Fulger în antenă', t: 'atac', r: 3, c: 2, v: [14, 4], u: [19, 5], tot: 1, d: 'Dă {D0|daună|daune} tuturor inamicilor. Primești {1} Tensiune.', f: g => { g.all(g.v[0]); g.tens(g.v[1]); } },
  supra: { e: 'mirela', n: 'Supratensiune', t: 'abilitate', r: 3, c: 1, cu: 0, v: [], u: [], cons: 1, d: 'Dublează Tensiunea. Se consumă.', f: g => C.st.tens && g.tens(C.st.tens) },
  contorinapoi: { e: 'mirela', n: 'Contor dat înapoi', t: 'abilitate', r: 3, c: 0, v: [2, 3], u: [3, 4], cons: 1, d: 'Primești {0} energie și {1} Tensiune. Se consumă.', f: g => { g.en(g.v[0]); g.tens(g.v[1]); } },
  // pacoste
  arsa: { n: 'Siguranță arsă', t: 'pacoste', r: 9, c: '–', v: [], u: [], fum: 1, d: 'Nu poate fi jucată. Dispare la finalul turei.' },
  copie: { n: 'Copie la indigo', t: 'pacoste', r: 9, c: '–', v: [], u: [], d: 'Nu poate fi jucată. Doar ocupă loc.' },
  bon: { n: 'Bon de ordine', t: 'pacoste', r: 9, c: 1, v: [1], u: [1], cons: 1, d: 'Trage {0|carte|cărți}. Se consumă.', f: g => g.draw(1) },
  restanta: { n: 'Restanță', t: 'pacoste', r: 9, c: '–', v: [], u: [], fum: 1, lipit: 1, d: 'Nu poate fi jucată sau scoasă din pachet. Dispare la finalul turei.' },
  oboseala: { n: 'Oboseală', t: 'pacoste', r: 9, c: '–', v: [], u: [], fum: 1, d: 'Nu poate fi jucată. Dispare la finalul turei.' },
  rigips: { n: 'Praf de rigips', t: 'pacoste', r: 9, c: 1, v: [], u: [], cons: 1, d: 'Mături praful. Se consumă.', f: () => { } },
  intretinere: { n: 'Întreținere', t: 'pacoste', r: 9, c: '–', v: [2], u: [2], d: 'Nu poate fi jucată. Dacă e în mână la finalul turei, pierzi {0} PV.' },
  fum: { n: 'Fum de grătar', t: 'pacoste', r: 9, c: '–', v: [1], u: [1], fum: 1, d: 'Nu poate fi jucată. La finalul turei primești {0} Moleșit și dispare.' },
  ocol: { n: 'Ocol', t: 'pacoste', r: 9, c: 1, v: [], u: [], cons: 1, d: 'Ajungi de unde ai plecat. Se consumă.', f: () => { } },
  amenda: { n: 'Amendă', t: 'pacoste', r: 9, c: '–', v: [5], u: [5], d: 'Nu poate fi jucată. Dacă e în mână la finalul turei, pierzi {0} lei.' }
};
const TIPURI = { atac: 'Atac', abilitate: 'Abilitate', putere: 'Putere', pacoste: 'Pacoste' };
const RARIT = { 0: 'de început', 1: 'comună', 2: 'rară', 3: 'legendară', 9: 'pacoste' };
const CARTI_INCEPUT = ['palma', 'palma', 'palma', 'palma', 'palma', 'fereala', 'fereala', 'fereala', 'fereala', 'geanta', 'expres'];

// pv și dm înmulțesc viața și daunele inamicilor; popas: cât recuperezi la odihnă
const DIFICULTATI = {
  usor: { n: 'La plimbare', d: 'Pentru poveste și pentru prima cursă. Inamicii sunt mai blânzi, iar odihna te ajută mai mult.', pv: .88, dm: .84, popas: .4 },
  normal: { n: 'Pe bune', d: 'Dificultatea adevărată. Fiecare victorie îți deschide o treaptă mai grea.', pv: 1, dm: 1, popas: .3 },
  greu: { n: 'Ca la bloc', ascuns: 1, d: '', pv: 1.12, dm: 1.15, popas: .25 } // doar pentru cursele începute înainte de trepte
};
// treptele se adună: treapta 5 le are și pe primele patru
const TREPTE = [
  ['Fără trepte', 'Jocul de bază. Câștigă o cursă ca să deschizi treapta 1.'],
  ['Necazuri la tot pasul', 'Pe hartă apar mai multe lupte grele.'],
  ['Somn prost', 'Între acte recuperezi doar 80% din viața pierdută.'],
  ['Buzunare goale', 'Luptele și comorile îți dau cu 25% mai puțini lei.'],
  ['Geantă mică', 'Ai loc pentru o poțiune mai puțin.'],
  ['Restanță', 'Începi cu o Restanță în pachet și nu poți scăpa de ea.'],
  ['Taxă de ghenă', 'Scoaterea unei cărți costă 100 de lei, apoi cu 50 mai mult de fiecare dată.'],
  ['Marfă puțină', 'Cărțile legendare și cele îmbunătățite apar de două ori mai rar.'],
  ['Piele groasă', 'Inamicii au mai multă viață.'],
  ['Mână grea', 'Inamicii lovesc mai tare.'],
  ['Două audiențe', 'La finalul actului 3 te așteaptă doi șefi, unul după altul.']
];
const EROI = {
  radu: { n: 'Radu', rol: 'Curierul', hp: 80, pachet: CARTI_INCEPUT, rel: 'covrig', d: 'Rapid și nervos. Joacă multe cărți ieftine la rând și lovește tare.', stil: ['Nervi', 'cărți la rând', 'viteză'], intro: 'Pe cutie scrie doar „Scara B”. Restul adresei s-a șters de la ploaie. Uite un bloc cu scara B. Liftul e stricat, dar comanda e încă fierbinte. La interfon, cineva zice: „Încearcă mai sus!”', terasa: 'Pe terasă nu e niciun client, doar niște rufe și un vecin care fumează: „Scara B? Sunt o mie de scări B, șefu’. Întreabă în piață, acolo se știe tot.” Jos tocmai trece tramvaiul 0.', capat: 'Prin piață te-au trimis fiecare în altă parte, până s-a terminat linia. Ultimul om a ridicat din umeri: „Adresele se caută la Instituție, camera 13.” Cutia mai e caldă. Abia.', gata: 'În camera 13 ai găsit adresa întreagă: Scara B, parter, apartamentul 1. Adică prima ușă pe lângă care ai trecut. Clientul a deschis, a pipăit cutia și a zis: „E călduță.” Ai primit cinci stele și un covrig.', rau: 'Clientul a anulat comanda, dar mâine e altă tură.' },
  veta: { n: 'Tanti Veta', rol: 'Pensionara', hp: 72, pachet: ['papuc', 'papuc', 'papuc', 'papuc', 'sort', 'sort', 'sort', 'sort', 'piata', 'auzit'], rel: 'carut', d: 'Răbdătoare și bine informată. Se apără cu sacoșele și își macină inamicii cu bârfe.', stil: ['Sacoșe', 'Bârfă', 'Apărare'], intro: 'În avizier a apărut o reclamație: „La Scara B e prea multă gălăgie.” Fără nume, fără semnătură. Tanti Veta locuiește aici de patruzeci de ani și nu știe cine a scris-o. Așa ceva nu se poate.', terasa: 'A întrebat la fiecare etaj și n-a recunoscut nimeni. De pe terasă se vede însă piața, iar în piață se află orice. Căruțul e deja la scară.', capat: 'În piață toți auziseră de reclamație, dar nimeni nu văzuse hârtia. „Originalul e la Instituție, doamnă, camera 13.” Își aranjează bereta și trage căruțul peste prag.', gata: 'În camera 13 era originalul, cu tot cu semnătură: Veta, Scara B, 1994. Uitase. A împăturit hârtia, s-a întors acasă și a zis tuturor că făptașul s-a mutat.', rau: 'S-a așezat pe trepte, să-și tragă sufletul. A aflat totuși trei lucruri noi.' },
  mirela: { n: 'Mirela', rol: 'Electriciana', hp: 75, pachet: ['surub', 'surub', 'surub', 'surub', 'manusi', 'manusi', 'manusi', 'manusi', 'priza', 'scurt'], rel: 'trusa', d: 'Curajoasă și cam neatentă la semnele cu „Pericol”. Strânge Tensiune până sare siguranța și îi curentează pe toți.', stil: ['Tensiune', 'lovituri pentru toți', 'risc'], intro: 'La Scara B s-a luat curentul. Jumătate din becuri clipesc, liftul s-a oprit între etaje, iar vinovat, zic vecinii, e „ceva de sus”. Mirela își ia trusa și urcă.', terasa: 'Sus totul e în regulă, dar de pe terasă pleacă un cablu negru, gros cât mâna, spre piață și linia tramvaiului 0. Deci nu e „ceva de sus”. E ceva de departe.', capat: 'Cablul trece pe sub tarabe, pe sub șine și intră într-o clădire mare, cu ghișee. Toate becurile ard, deși e trecut de program. Schema trebuie să fie la camera 13.', gata: 'În camera 13 era schema întregului cartier, cu un singur cerculeț roșu: Scara B, parter, în spatele cutiilor poștale. S-a întors, a ridicat un buton și s-a făcut lumină. Factura vine luna viitoare.', rau: 'Și-a scuturat părul ridicat, a pus bandă izolatoare și a zis: „Aproape.”' }
};

const RELICVE = {
  carut: ['Căruț în carouri', 'La începutul turei păstrezi până la 6 Apărare din tura trecută.', 0],
  covrig: ['Covrig cald', 'După fiecare luptă recuperezi 5 PV.', 0],
  batator: ['Bătător de covoare', 'Primul atac din fiecare luptă dă cu 8 mai multe daune.'],
  zacusca: ['Borcan de zacuscă', 'Când îl primești: +8 PV maximi.'],
  carpeta: ['Carpeta de pe perete', 'Începi fiecare luptă cu 10 Apărare.'],
  ness: ['Ness cu spumă', 'În prima tură a fiecărei lupte primești 1 energie.'],
  mileu: ['Mileu de macrame', 'Începi fiecare luptă cu 1 Reflexe.'],
  peste: ['Peștele de sticlă', 'Începi fiecare luptă cu 1 Nervi. Stă pe televizor.'],
  papuci: ['Papuci de musafiri', 'În prima tură a fiecărei lupte tragi 2 cărți în plus.'],
  punga: ['Sertarul cu de toate', 'Tragi 1 carte în plus în fiecare tură.'],
  abonament: ['Abonament de autobuz', 'La fiecare a 10-a carte jucată primești 1 energie.'],
  umbrelam: ['Umbrelă de la metrou', 'Dacă închei tura fără Apărare, primești 6 Apărare.'],
  seminte: ['Pungă de semințe', 'La începutul luptei aplici 1 Expus tuturor inamicilor.'],
  telefon: ['Telefon cu butoane', 'O lovitură care ți-ar lua cel mult 5 PV îți ia doar 1.'],
  interfon: ['Interfon defect', 'La începutul luptei aplici 3 Bârfă tuturor inamicilor.'],
  cutieata: ['Cutie de biscuiți cu ață', 'La popas recuperezi cu 12 PV mai mult.'],
  fidelitate: ['Card de fidelitate', 'La non-stop toate prețurile scad cu 25%.'],
  bibelou: ['Bibelou cu balerină', 'Când joci o Putere, tragi 1 carte.'],
  ceas: ['Ceasul din sufragerie', 'În a 3-a tură a fiecărei lupte primești 2 energie.'],
  pres: ['Preșul „Bun venit”', 'Prima dată când pierzi PV într-o luptă, primești 9 Apărare.'],
  portofel: ['Portofel de piele', 'După fiecare luptă primești cu 12 lei mai mult.'],
  trusa: ['Trusa lu’ tata', 'Începi fiecare luptă cu 5 Tensiune.', 0],
  // premii mari, după boss
  video: ['Interfon cu video', 'Primești 1 energie în plus în fiecare tură. Inamicii încep lupta cu 10 Apărare.', 2],
  boiler: ['Boiler electric', 'Primești 1 energie în plus în fiecare tură. La începutul luptei pierzi 3 PV.', 2],
  generator: ['Generator de balcon', 'Primești 1 energie în plus în fiecare tură. Începi luptele cu 2 cărți Oboseală în teanc.', 2],
  lustra: ['Lustra cu ciucuri', 'Primești 1 energie în plus în fiecare tură. La popas nu te mai poți odihni.', 2],
  geamantan: ['Geamantanul de sub pat', 'Tragi 2 cărți în plus în fiecare tură. Inamicii încep lupta cu 1 Nervi.', 2],
  covorbun: ['Covorul bun', 'Începi fiecare luptă cu 15 Apărare și 1 Reflexe.', 2],
  centrala: ['Centrală proprie', 'După fiecare luptă recuperezi 12 PV.', 2],
  dosar: ['Dosarul cu șină', 'Când îl primești: îmbunătățești 5 cărți la întâmplare.', 2]
};

const POTIUNI = {
  tuica: { n: 'Țuică', d: 'Primești 3 Nervi pentru lupta asta.', c: '#ffe27a', f: g => g.eu('nervi', 3) },
  socata: { n: 'Socată', d: 'Recuperezi 14 PV.', c: '#c8e66b', ori: 1, f: g => g.heal(14) },
  ness: { n: 'Ness la ibric', d: 'Primești 2 energie.', c: '#a8643a', forma: 'cana', f: g => g.en(2) },
  bors: { n: 'Borș', d: 'Primești 14 Apărare.', c: '#ff9a3c', forma: 'cana', f: g => g.blkFix(14) },
  spray: { n: 'Spray de gândaci', d: 'Dă 20 de daune unui inamic.', c: '#c2222f', forma: 'spray', tinta: 1, f: g => g.fix(20) },
  limonada: { n: 'Limonadă cu mentă', d: 'Trage 3 cărți.', c: '#8be0b0', f: g => g.draw(3) },
  colonie: { n: 'Colonie de duminică', d: 'Aplică 3 Expus unui inamic.', c: '#b48cf0', forma: 'spray', tinta: 1, f: g => g.st('expus', 3) }
};

// Mutări: d daune, x de câte ori, b apărare, st efecte pe tine, eu efecte pe sine, add cărți, vind se vindecă, lei fură
const INAMICI = {
  maidanez: { n: 'Maidanez', hp: [14, 18], s: .8, m: { musca: { n: 'Mușcă', d: 6 }, maraie: { n: 'Mârâie', eu: { nervi: 2 } }, zgarie: { n: 'Zgârie', d: 4, b: 4 } }, seq: ['musca', 'maraie', 'musca', 'zgarie'], r: 1 },
  tantar: { n: 'Țânțar', hp: [9, 12], s: .72, m: { inteapa: { n: 'Înțeapă', d: 4, vind: 3 }, bazaie: { n: 'Bâzâie la ureche', st: { molesit: 1 } } }, seq: ['inteapa', 'inteapa', 'bazaie'], r: 1 },
  porumbel: { n: 'Porumbel', hp: [16, 20], s: .72, m: { ciuguleste: { n: 'Ciugulește', d: 2, x: 3 }, bomba: { n: 'Bombardament', d: 4, st: { racit: 1 } }, umfla: { n: 'Se umflă în pene', b: 6, eu: { nervi: 1 } } }, seq: ['ciuguleste', 'bomba', 'umfla'], r: 1 },
  costel: { n: 'Nea Costel, karaoke', hp: [46, 50], m: { proba: { n: 'Probă de microfon', eu: { ritual: 3 } }, refren: { n: 'Refrenul, din nou', d: 6 } }, seq: ['proba', 'refren'], de: 1 },
  parcagiu: { n: 'Paznicul locului de parcare', hp: [44, 48], m: { scaun: { n: 'Pune scaunul', b: 9, eu: { nervi: 2 } }, loc: { n: '„Aici e locul meu!”', d: 10 }, fluier: { n: 'Fluieră', d: 6, st: { expus: 2 } } }, seq: ['loc', 'scaun', 'fluier'] },
  bormasina: { n: 'Vecinul cu bormașina', hp: [52, 57], m: { gaureste: { n: 'Găurește, e ora 7', d: 3, x: 4 }, praf: { n: 'Dărâmă un perete', d: 6, add: ['rigips', 2] }, pauza: { n: 'Pauză de țigară', b: 12 } }, seq: ['praf', 'gaureste', 'pauza', 'gaureste'] },
  controlor: { n: 'Controlorul', hp: [48, 53], m: { bilete: { n: '„Biletele la control!”', st: { expus: 2, molesit: 1 } }, pv: { n: 'Proces-verbal', d: 8, add: ['amenda', 1] }, urmareste: { n: 'Te fugărește', d: 13 } }, seq: ['bilete', 'urmareste', 'pv'] },
  vecina: { n: 'Vecina de la 2', hp: [46, 51], m: { panda: { n: 'Dă perdeaua la o parte', b: 7, eu: { ochi: 1 } }, galeata: { n: 'Găleata cu apă', d: 8, st: { racit: 1 } }, reclama: { n: '„Vă reclam la administrație!”', d: 11 }, soptit: { n: 'Notează în caiet', b: 8, st: { molesit: 1 } } }, seq: ['panda', 'reclama', 'galeata', 'soptit'], de: 1 },
  gandac: { n: 'Chiriaș neplătit', hp: [10, 13], s: .74, m: { rontaie: { n: 'Ronțăie', d: 4 }, valiza: { n: 'Trântește valiza', d: 6 }, rude: { n: 'Își cheamă rudele', cheama: 1, b: 4 } }, seq: ['rontaie', 'rude', 'valiza'], r: 1 },
  mester: { n: 'Meșterul Gicu', hp: [86, 92], s: 1.08, elita: 1, m: { sparge: { n: '„Aici era o problemă”', b: 8, eu: { teava: 3 } }, cheie: { n: 'Cheia franceză', d: 11 }, scotch: { n: 'Pune scotch', b: 13, eu: { nervi: 1 } }, maine: { n: '„Revin mâine!”', d: 7, st: { molesit: 1 } } }, seq: ['sparge', 'cheie', 'maine', 'scotch'], de: 1 },
  lift: { n: 'Liftul Stricat', hp: [92, 96], s: 1.15, elita: 1, m: { doarme: { n: 'Blocat între etaje', b: 8, somn: 1 }, porneste: { n: 'Pornește singur', b: 6, eu: { nervi: 1 } }, tranteste: { n: 'Trântește ușile', d: 17 }, blocaj: { n: 'Cădere de tensiune', d: 6, st: { nervi: -1, reflexe: -1 } } }, seq: ['tranteste', 'tranteste', 'blocaj'] },
  smecher: { n: 'Șmecherul cu boxa', hp: [82, 86], s: 1.08, elita: 1, m: { volum: { n: 'Dă volumul la maximum', eu: { fudul: 2 } }, bas: { n: 'Bas în piept', d: 14 }, umar: { n: 'Umăr la umăr', d: 6, st: { expus: 2 } } }, seq: ['volum', 'umar', 'bas', 'bas'], de: 1 },
  admin: { n: 'Administratorul', hp: [162, 162], s: 1.2, boss: 1, m: { lista: { n: 'Afișează lista de plată', add: ['intretinere', 2], b: 12 }, stampila: { n: 'Ștampilă', d: 16 }, caldura: { n: 'Oprește căldura', d: 7, st: { racit: 2, molesit: 2 } }, chitante: { n: 'Teanc de chitanțe', d: 4, x: 4 }, sedinta: { n: 'Ședință de bloc!', b: 20, eu: { nervi: 3 }, curat: 1 }, restante: { n: 'Restanțe cu penalizări', d: 24 } }, seq: ['lista', 'stampila', 'caldura', 'chitante'], seq2: ['restante', 'chitante', 'lista'] },
  antena: { n: 'Antena', hp: [168, 168], s: 1.2, boss: 1, m: { purici: { n: 'Purici pe ecran', add: ['oboseala', 3], st: { molesit: 2 } }, zapping: { n: 'Zapping', d: 3, x: 5 }, cauta: { n: 'Caută semnal…', b: 16, eu: { nervi: 2 } }, fulger: { n: 'Semnal la maximum', d: 24 }, telenovela: { n: 'Episodul 847', d: 9, st: { expus: 2 } }, sedinta: { n: 'Schimbă satelitul!', b: 18, eu: { nervi: 2 }, curat: 1 } }, seq: ['purici', 'zapping', 'telenovela', 'cauta', 'fulger'], seq2: ['zapping', 'cauta', 'fulger', 'telenovela'] }
};
Object.assign(INAMICI, {
  cioara: { n: 'Cioară', hp: [26, 31], s: .8, m: { ciupeste: { n: 'Ciupește', d: 9 }, fura: { n: 'Fură ceva lucios', d: 5, lei: 9 }, stol: { n: 'Cheamă stolul', b: 7, eu: { nervi: 2 } } }, seq: ['ciupeste', 'fura', 'stol'], r: 1 },
  motan: { n: 'Motanul din piață', hp: [38, 43], s: .86, m: { zgarie: { n: 'Zgârie', d: 5, x: 3 }, scuipa: { n: 'Se zburlește', b: 9, st: { molesit: 1 } }, sare: { n: 'Sare la gât', d: 14 } }, seq: ['zgarie', 'scuipa', 'sare'], r: 1 },
  taxi: { n: 'Taximetristul', hp: [72, 78], m: { aparat: { n: '„Aparatul e stricat”', lei: 12, st: { expus: 2 } }, ocol: { n: 'O ia pe ocolite', d: 11, add: ['ocol', 2] }, gaz: { n: 'Calcă accelerația', d: 18 } }, seq: ['aparat', 'gaz', 'ocol'] },
  gratar: { n: 'Șeful grătarului', hp: [78, 84], m: { aprinde: { n: 'Suflă în cărbuni', eu: { ritual: 2 }, b: 10 }, fum: { n: 'Întoarce micii', d: 9, add: ['fum', 2] }, cleste: { n: 'Cleștele încins', d: 7, x: 2 } }, seq: ['aprinde', 'fum', 'cleste'], de: 1 },
  parfumuri: { n: 'Domnul cu parfumuri', hp: [66, 72], m: { pufaie: { n: '„Original, din duty-free!”', d: 7, st: { molesit: 2, racit: 1 } }, negociaza: { n: 'Lasă la preț', b: 13, eu: { nervi: 2 } }, insista: { n: 'Se ține după tine', d: 6, x: 3 } }, seq: ['pufaie', 'insista', 'negociaza'] },
  tonomat: { n: 'Aparatul „Noroc”', hp: [128, 134], s: 1.1, elita: 1, rnd: 1, m: { sapte: { n: '7 – 7 – 7', d: 24 }, lamai: { n: 'Trei lămâi', d: 5, x: 4 }, cirese: { n: 'Cireșe: îți cade ceva', b: 16, da: 12 }, clopotei: { n: 'Clopoței', d: 9, eu: { nervi: 2 } }, inghite: { n: 'Îți înghite fisa', d: 12, lei: 15 } } },
  groapa: { n: 'Groapa', hp: [134, 142], s: 1.12, elita: 1, m: { crapa: { n: 'Crapă asfaltul', d: 14, st: { expus: 2 } }, inghite: { n: 'Înghite tot', d: 9, inghite: 3 }, tasneste: { n: 'Țeavă spartă', d: 5, x: 4 }, surpa: { n: 'Se surpă', b: 18, eu: { nervi: 3 } } }, seq: ['crapa', 'inghite', 'tasneste', 'surpa'] },
  tramvai: { n: 'Tramvaiul 0', hp: [230, 230], s: 1.2, boss: 1, m: { clopotel: { n: 'Sună clopoțelul', b: 18, st: { expus: 2 } }, goana: { n: 'Trece pe roșu', d: 21 }, bilete: { n: 'Control pe ambele uși', d: 11, add: ['amenda', 2] }, scantei: { n: 'Scântei pe fir', d: 5, x: 4 }, sedinta: { n: 'Sare de pe șine!', b: 28, eu: { nervi: 2 }, curat: 1 }, capat: { n: 'Capăt de linie', d: 24 } }, seq: ['clopotel', 'goana', 'scantei', 'bilete'], seq2: ['capat', 'scantei', 'clopotel'] },
  regina: { n: 'Regina Pieței', hp: [224, 224], s: 1.2, boss: 1, m: { striga: { n: '„Hai la roșii, hai!”', b: 16, eu: { nervi: 2 } }, cantar: { n: 'Cântarul măsluit', d: 15, lei: 20, st: { molesit: 2 } }, rosii: { n: 'Ploaie de roșii', d: 4, x: 5 }, pepene: { n: 'Pepene la cap', d: 22 }, sedinta: { n: 'Se închide piața!', b: 24, eu: { nervi: 2 }, curat: 1 }, ultim: { n: 'Trei la preț de doi', d: 9, x: 3 } }, seq: ['cantar', 'rosii', 'striga', 'pepene'], seq2: ['ultim', 'pepene', 'rosii'] }
});
// ---- actul 3: Instituția ----
Object.assign(INAMICI, {
  dosar: { n: 'Dosar cu șină', hp: [34, 39], s: .74, m: { taie: { n: 'Taie cu hârtia', d: 5, x: 2 }, sina: { n: 'Trântește șina', d: 12 }, copie: { n: 'Se multiplică', b: 7, add: ['copie', 1] } }, seq: ['taie', 'copie', 'sina'], r: 1 },
  trotineta: { n: 'Trotinetă abandonată', hp: [50, 56], s: .84, m: { goana: { n: 'Vine pe trotuar', d: 16 }, bip: { n: 'Bip! Bip!', b: 9, eu: { nervi: 2 } }, picior: { n: 'Te lovește la gleznă', d: 8, st: { expus: 1 } } }, seq: ['goana', 'picior', 'bip'], r: 1 },
  ficus: { n: 'Ficusul de pe hol', hp: [58, 64], s: .86, m: { umbra: { n: 'Ține umbră', toti: { b: 9 } }, ingras: { n: 'Dă din frunze', toti: { nervi: 2 } }, creanga: { n: 'Palmă cu frunza', d: 12 } }, seq: ['creanga', 'umbra', 'ingras'], r: 1 },
  functionara: { n: 'Doamna de la ghișeu', hp: [98, 106], m: { copie: { n: '„Vă mai trebuie o copie!”', d: 9, add: ['copie', 2] }, geam: { n: 'Închide geamul', b: 18, eu: { nervi: 2 } }, urm: { n: '„Următorul!”', d: 21 }, pauza: { n: 'Pauză de masă', b: 8, vind: 10, st: { molesit: 2 } } }, seq: ['copie', 'urm', 'geam', 'pauza'] },
  paznic: { n: 'Paznicul de noapte', hp: [94, 102], m: { lanterna: { n: 'Lanterna în ochi', d: 8, st: { expus: 2 } }, baston: { n: 'Bastonul', d: 10, x: 2 }, legit: { n: '„Legitimația!”', b: 12, st: { molesit: 2, racit: 1 } } }, seq: ['lanterna', 'baston', 'legit'] },
  xerox: { n: 'Xeroxul', hp: [88, 96], m: { incalzire: { n: 'Se încălzește', b: 10, eu: { ritual: 3 } }, blocaj: { n: 'Hârtie blocată', d: 7, add: ['copie', 1] }, fata: { n: 'Față-verso', d: 6, x: 2 } }, seq: ['incalzire', 'blocaj', 'fata'], de: 1 },
  portar: { n: 'Portarul', hp: [172, 180], s: 1.14, elita: 1, m: { taxa: { n: '„Aveți taxa de timbru?”', b: 14, eu: { timbru: 4 } }, bariera: { n: 'Lasă bariera', d: 24 }, unde: { n: '„Unde mergeți?”', d: 8, x: 2, st: { molesit: 1 } }, registru: { n: 'Vă trece în registru', b: 16, eu: { nervi: 2 } } }, seq: ['taxa', 'unde', 'bariera', 'registru'], de: 1 },
  platforma: { n: 'Mașina de ridicări', hp: [182, 190], s: 1.14, elita: 1, m: { carlig: { n: 'Aruncă cârligul', ridica: 1, d: 13 }, girofar: { n: 'Pornește girofarul', b: 18, eu: { nervi: 2 } }, ridica: { n: 'Vă ridică', d: 26 }, chitanta: { n: 'Chitanță pe parbriz', d: 9, lei: 20, add: ['amenda', 1] } }, seq: ['carlig', 'chitanta', 'ridica', 'girofar'] },
  director: { n: 'Domnul Director', hp: [286, 286], s: 1.2, boss: 1, m: { telefon: { n: 'Dă un telefon', d: 23 }, semneaza: { n: 'Semnează în primire', b: 20, eu: { nervi: 2 } }, vise: { n: 'Vă pune pe drumuri', d: 5, x: 4 }, comisie: { n: 'Numește o comisie', d: 10, add: ['copie', 2], st: { expus: 2 } }, sedinta: { n: 'Ședință de urgență!', b: 28, eu: { nervi: 2 }, curat: 1 }, afara: { n: '„Dați-l afară!”', d: 27 } }, seq: ['comisie', 'telefon', 'vise', 'semneaza'], seq2: ['afara', 'vise', 'semneaza'] },
  registratura: { n: 'Registratura', hp: [276, 276], s: 1.22, boss: 1, m: { bon: { n: 'Luați bon de ordine', b: 14, add: ['bon', 3] }, stampile: { n: 'Ploaie de ștampile', d: 4, x: 5 }, hol: { n: '„Așteptați pe hol!”', d: 13, st: { molesit: 2, racit: 1 } }, sertar: { n: 'Trântește sertarul', d: 25 }, sedinta: { n: 'Program prelungit!', b: 26, eu: { nervi: 2, timbru: 3 }, curat: 1 }, inchis: { n: 'S-a închis!', d: 29 } }, seq: ['bon', 'stampile', 'hol', 'sertar'], seq2: ['stampile', 'inchis', 'hol'] }
});
const LUPTE3 = {
  usor: [['dosar', 'dosar', 'dosar'], ['paznic'], ['trotineta', 'trotineta'], ['functionara']],
  greu: [['functionara', 'ficus'], ['xerox', 'dosar'], ['paznic', 'dosar'], ['trotineta', 'trotineta', 'dosar'], ['ficus', 'dosar', 'dosar'], ['xerox', 'ficus'], ['paznic', 'trotineta'], ['taxi', 'trotineta']],
  elita: [['portar'], ['platforma']],
  boss: [['director'], ['registratura']]
};
const LUPTE2 = {
  usor: [['cioara', 'cioara'], ['parfumuri'], ['motan', 'cioara'], ['taxi']],
  greu: [['cioara', 'cioara', 'cioara'], ['motan', 'motan'], ['gratar'], ['taxi', 'cioara'], ['parfumuri', 'motan'], ['gratar', 'cioara'], ['taxi', 'maidanez']],
  elita: [['tonomat'], ['groapa']],
  boss: [['tramvai'], ['regina']]
};
const LUPTE = {
  usor: [['maidanez', 'maidanez'], ['costel'], ['tantar', 'tantar', 'tantar'], ['parcagiu'], ['gandac', 'gandac', 'gandac']],
  greu: [['porumbel', 'porumbel', 'porumbel'], ['parcagiu', 'porumbel'], ['bormasina'], ['controlor'], ['maidanez', 'maidanez', 'maidanez'], ['costel', 'tantar'], ['controlor', 'tantar'], ['bormasina', 'porumbel'], ['vecina'], ['vecina', 'gandac'], ['maidanez', 'gandac', 'gandac']],
  elita: [['lift'], ['smecher'], ['mester']],
  boss: [['admin'], ['antena']]
};

// Fiecare opțiune: t text, c condiție, f efect → text final
const INTAMPLARI = [
  { id: 'curent', n: 'Curentul', spr: 'tanti', txt: 'Două geamuri deschise pe același palier. Tanti Lenuța a încremenit în ușă: „Vine curentul, maică! Te trage la șale!”',
    op: [{ t: 'Trece prin curent', e: 'Pierzi 7 PV. Scoți o carte din pachet.', f: async g => { g.pierde(7); await g.scoate(); return 'Te trage, dar parcă ți-a luat și o grijă de pe cap.'; } },
      { t: 'Închide geamurile', e: 'Primești 25 de lei.', f: g => { g.bani(25); return 'Tanti îți strecoară ceva în buzunar. „Ia, să-ți iei un covrig.”'; } }] },
  { id: 'sarmale', n: 'Miros de sarmale', spr: 'tanti', txt: 'Ușa de la apartamentul 14 e întredeschisă, iar oala fierbe încet. „Ești slab, mamă. Intră, că nu te întreabă nimeni nimic.”',
    op: [{ t: 'Stai la masă', e: 'Recuperezi 22 PV.', f: g => { g.viata(22); return 'Trei porții. Refuzul nu a fost luat în calcul.'; } },
      { t: 'Cere rețeta', e: '+6 PV maximi.', f: g => { g.max(6); return '„Pui cât cuprinde.” Atât scrie pe foaie, dar te simți mai puternic.'; } }] },
  { id: 'lift', n: 'Liftul merge?!', spr: 'lift', txt: 'Ușile se deschid singure. Înăuntru, becul pâlpâie și cineva a scris pe perete „nu”.',
    op: [{ t: 'Urcă în lift', e: 'Jumătate din șanse: un obiect. Altfel pierzi 12 PV.', f: g => { if (Math.random() < .5) { const r = g.relicva(); return `Cineva a uitat ceva pe podea: ${r}.`; } g.pierde(12); return 'Te-a lăsat la același etaj, dar mai de sus.'; } },
      { t: 'O iei pe scări', e: 'Recuperezi 6 PV.', f: g => { g.viata(6); return 'Mișcare, aer, sănătate. Și mândria intactă.'; } }] },
  { id: 'nunta', n: 'Nuntă în fața blocului', spr: 'costel', txt: 'Cortul ocupă toată parcarea. Muzica se aude până la terasă, iar cineva îți pune deja o farfurie în mână.',
    op: [{ t: 'Pune plic', c: g => g.are(60), e: 'Dai 60 de lei. Primești un obiect.', f: g => { g.bani(-60); return `Nașul te îmbrățișează și îți dă la plecare: ${g.relicva()}.`; } },
      { t: 'Intră în horă', e: 'Recuperezi 12 PV. Primești o Întreținere în pachet.', f: g => { g.viata(12); g.carte('intretinere'); return 'Ai dansat trei ore. Nota a venit pe numele tău.'; } },
      { t: 'Treci pe lângă', e: 'Nimic.', f: () => 'Te-ai strecurat, dar melodia îți rămâne în cap.' }] },
  { id: 'alba', n: 'Alba-neagra', spr: 'smecher', txt: 'O cutie de carton, trei pahare și un domn foarte vorbitor. „Hai, șefu’, ochiul vede, mâna ia!”',
    op: [{ t: 'Pariază', c: g => g.are(30), e: 'Pui 30 de lei. O șansă din trei să primești 110 lei.', f: g => { g.bani(-30); if (Math.random() < 1 / 3) { g.bani(110); return 'Ai nimerit! Domnul s-a făcut mic și masa a dispărut.'; } return 'Bila nu era nicăieri. Nici domnul nu mai e.'; } },
      { t: 'Răstoarnă cutia', e: 'Pierzi 6 PV. Primești 40 de lei.', f: g => { g.pierde(6); g.bani(40); return 'Banii au zburat, tu ai fugit, dreptatea a învins.'; } }] },
  { id: 'ghiseu', n: 'Ghișeul 4', spr: 'controlor', txt: '„Vă trebuie dosar cu șină. Nu de-ăsta. Și o copie. Și xeroxul e la parter.”',
    op: [{ t: 'Stai la coadă', e: 'Pierzi 5 PV. Îmbunătățești o carte.', f: async g => { g.pierde(5); await g.imbunatateste(); return 'După patru ore ai primit exact hârtia cu care ai venit, dar ștampilată.'; } },
      { t: 'Taxă de urgență', c: g => g.are(45), e: 'Dai 45 de lei. Îmbunătățești două cărți.', f: async g => { g.bani(-45); await g.imbunatateste(); await g.imbunatateste(); return 'Rezolvat în două minute, cu tot cu copie.'; } },
      { t: 'Revii mâine', e: 'Nimic.', f: () => 'Mâine e închis.' }] },
  { id: 'colind', n: 'Colindătorii', spr: 'radu', txt: 'Patru copii cu căciuli prea mari au urcat până aici pe scări. Au traistă, au o stea și știu o singură strofă.',
    op: [{ t: 'Dă-le covrigi și 20 de lei', c: g => g.are(20), e: 'Dai 20 de lei. Recuperezi 15 PV și +3 PV maximi.', f: g => { g.bani(-20); g.max(3); g.viata(15); return 'Au cântat strofa de patru ori. A fost frumos de fiecare dată.'; } },
      { t: 'Cântă cu ei', e: 'Primești o poțiune.', f: g => `Primești din traistă: ${g.potiune()}.` }] },
  // ---- actul 2 ----
  { id: 'bancomat', act: 2, n: 'Bancomatul generos', spr: 'tonomat', txt: 'Ai cerut 50 de lei. Bancomatul se gândește, tușește și începe să scoată bancnote fără să se mai oprească.',
    op: [{ t: 'Ia tot', e: 'Primești 90 de lei și o Amendă în pachet.', f: g => { g.bani(90); g.carte('amenda'); return 'Ai buzunarele pline. Și o scrisoare de la bancă, deja.'; } },
      { t: 'Ia cât ai cerut', e: 'Primești 40 de lei.', f: g => { g.bani(40); return 'Comisionul a fost de 10 lei. Bancomatul pare dezamăgit de tine.'; } }] },
  { id: 'vechituri', act: 2, n: 'Taraba cu vechituri', spr: 'parfumuri', txt: '„Totul e de la bunica!” Pe pătură: un telefon fără baterie, trei linguri, o ramă și un lucru care te privește.',
    op: [{ t: 'Cumpără lucrul', c: g => g.are(75), e: 'Dai 75 de lei. Primești un obiect.', f: g => { g.bani(-75); return `Acasă îți dai seama ce e: ${g.relicva()}.`; } },
      { t: 'Negociază până obosiți', e: 'Pierzi 8 PV. Primești o poțiune.', f: g => { g.pierde(8); return `După o oră, ți-a dat ceva doar ca să pleci: ${g.potiune()}.`; } },
      { t: 'Mergi mai departe', e: 'Nimic.', f: () => '„Lasă că vii mâine!”, strigă după tine.' }] },
  { id: 'sah', act: 2, n: 'Șahiștii din parc', spr: 'costel', txt: 'Doisprezece oameni se uită la doi. „Mută calul, măi!” Se eliberează un scaun și toată lumea se uită la tine.',
    op: [{ t: 'Joacă o partidă', e: 'Jumătate din șanse: îmbunătățești două cărți. Altfel pierzi 9 PV.', f: async g => { if (Math.random() < .5) { await g.imbunatateste(); await g.imbunatateste(); return 'Mat în patru. S-a lăsat o liniște cum nu mai fusese din 1987.'; } g.pierde(9); return 'Ai pierdut, iar doisprezece oameni ți-au explicat de ce.'; } },
      { t: 'Dă sfaturi de pe margine', e: 'Recuperezi 18 PV.', f: g => { g.viata(18); return 'Nimeni nu te-a ascultat, dar ce bine te-ai simțit.'; } }] },
  { id: 'statie', act: 2, n: 'Autobuzul nu mai vine', spr: 'controlor', txt: 'Panoul scrie „2 min” de aproape o oră. O doamnă a scos termosul. Un domn a scos șezlongul.',
    op: [{ t: 'Aștepți cu ei', e: 'Recuperezi 25 PV. Primești o Oboseală în pachet.', f: g => { g.viata(25); g.carte('oboseala'); return 'Au venit trei deodată, toate goale, toate retrase la garaj.'; } },
      { t: 'O iei pe jos', e: 'Pierzi 6 PV. Scoți o carte din pachet.', f: async g => { g.pierde(6); await g.scoate(); return 'Pe drum ai lăsat ceva ce oricum cărai degeaba.'; } }] },
  { id: 'fantana', act: 2, n: 'Fântâna fără apă', spr: 'motan', txt: 'Arteziana din rond n-a mai mers de ani buni, dar oamenii tot aruncă monede. Un motan le păzește.',
    op: [{ t: 'Adună monedele', e: 'Pierzi 7 PV. Primești 55 de lei.', f: g => { g.pierde(7); g.bani(55); return 'Motanul a avut și el o părere.'; } },
      { t: 'Aruncă o monedă', c: g => g.are(15), e: 'Dai 15 lei. +5 PV maximi.', f: g => { g.bani(-15); g.max(5); return 'Pentru o clipă, fântâna a gâlgâit. Poate ți s-a părut.'; } }] },
  // ---- actul 3 ----
  { id: 'cafea', act: 3, n: 'Automatul de cafea', spr: 'tonomat', txt: 'E singurul lucru din clădire care lucrează după ora 14. Butonul „cu lapte” e lipit cu scoci, iar cineva a scris dedesubt „aveți încredere”.',
    op: [{ t: 'Apasă „cu lapte”', c: g => g.are(25), e: 'Dai 25 de lei. Recuperezi 24 PV.', f: g => { g.bani(-25); g.viata(24); return 'Nu era lapte. Dar era caldă și era a ta.'; } },
      { t: 'Dă-i un pumn', e: 'Jumătate din șanse: 60 de lei. Altfel pierzi 8 PV.', f: g => { if (Math.random() < .5) { g.bani(60); return 'A dat tot restul din ultimii patru ani.'; } g.pierde(8); return 'Automatul nu a simțit nimic. Tu da.'; } }] },
  { id: 'petitie', act: 3, n: 'Formularul 13-bis', spr: 'functionara', txt: '„Se completează cu pix albastru, dar nu de-ăsta albastru.” Formularul are nouă pagini. A zecea se eliberează separat.',
    op: [{ t: 'Completează tot', e: 'Pierzi 9 PV. Îmbunătățești două cărți.', f: async g => { g.pierde(9); await g.imbunatateste(); await g.imbunatateste(); return 'La final te durea mâna, dar scriai frumos.'; } },
      { t: 'Semnează fără să citești', e: 'Primești un obiect și o Copie la indigo în pachet.', f: g => { g.carte('copie'); return `Se pare că ai semnat pentru ${g.relicva()}. Și încă pentru ceva.`; } },
      { t: 'Zi că revii', e: 'Nimic.', f: () => '„Așa zic toți.”' }] },
  { id: 'asteptare', act: 3, n: 'Sala de așteptare', spr: 'ficus', txt: 'Pe ecran scrie 012. Pe bonul tău scrie 913. Lângă tine, un domn și-a adus pernă și un ficus.',
    op: [{ t: 'Ațipește pe scaun', e: 'Recuperezi 30 PV. Primești o Oboseală în pachet.', f: g => { g.viata(30); g.carte('oboseala'); return 'Te-ai trezit la 013. Domnul cu perna îți ținuse locul.'; } },
      { t: 'Vinde-ți bonul', e: 'Primești 65 de lei.', f: g => { g.bani(65); return 'S-a ținut licitație. Ficusul a oferit și el.'; } }] },
  { id: 'arhiva', act: 3, n: 'Arhiva de la subsol', spr: 'dosar', txt: 'Rafturi până în tavan, un bec și un foșnet. Undeva pe aici e și dosarul tău, de când erai mic.',
    op: [{ t: 'Caută-ți dosarul', e: 'Pierzi 8 PV. Scoți două cărți din pachet.', f: async g => { g.pierde(8); await g.scoate(); await g.scoate(); return 'L-ai găsit. Ai rupt două pagini de care nu erai mândru.'; } },
      { t: 'Ia ce strălucește', e: 'Primești o poțiune și 30 de lei.', f: g => { g.bani(30); return `Într-o cutie de pantofi: ${g.potiune()}.`; } }] },
  { id: 'panou', act: 3, n: 'Tabloul electric', spr: 'mirela', txt: 'O ușă de metal, un fulger galben și un lacăt desfăcut. Pe un bilet scrie: „Nu atingeți. Serios. Gicu.”',
    op: [{ t: 'Atinge', e: 'Pierzi 10 PV. +8 PV maximi.', f: g => { g.pierde(10); g.max(8); return 'Ți s-a ridicat părul, dar parcă vezi mai clar.'; } },
      { t: 'Stinge lumina și treci', e: 'Recuperezi 14 PV.', f: g => { g.viata(14); return 'Pentru prima oară azi, liniște în toată clădirea.'; } }] }
];
