// Scara B — toată grafica jocului, desenată ca SVG
const svg = (w, h, s, extra = '') => `<svg viewBox="0 0 ${w} ${h}" ${extra} aria-hidden="true">${s}</svg>`;

/* ---------- Personaje ---------- */
// f: -1 privește spre stânga (inamici), 1 spre dreapta (erou)
function om(o) {
  const { f = -1, piele = '#e8a87c', haina = '#456', pant = '#3b2f4a', papuc = '#221a2c', lat = 0, par = '', spate = '', fata = '', ochi = 1, mustata = '', bun = f > 0, gura = '', brat = [], barbat = '' } = o;
  const x = 100 + f * 8, L = 62 - lat, R = 138 + lat;
  const [a1 = `M${L + 14} 122Q${L - 6} 150 ${L + 4} 176`, a2 = `M${R - 14} 122Q${R + 6} 150 ${R - 4} 176`] = brat;
  const mana = p => { const n = p.match(/-?[\d.]+/g).slice(-2); return `<circle cx="${n[0]}" cy="${n[1]}" r="11" fill="${piele}"/>`; };
  return svg(200, 300, `<g class="corp">${spate}
<path d="${a2}" fill="none" stroke="${haina}" stroke-width="21" stroke-linecap="round"/><path d="${a2}" fill="none" stroke="#0003" stroke-width="21" stroke-linecap="round"/>${mana(a2)}
<path d="M68 168h33l-6 58-12 56H61l6-58zM99 168h33l6 56 8 58h-22l-14-54z" fill="${pant}"/><path d="M120 168h12l6 56 8 58h-10l-9-56zM90 168h11l-6 58-12 56h-9l11-56z" fill="#0003"/>
<path transform="translate(-13 0)" d="M${98 + (f < 0 ? 0 : 6)} 290v-9q0-9-12-9H76q-${f < 0 ? 16 : 6} 2-${f < 0 ? 16 : 6} 18z" fill="${papuc}"/><path transform="translate(19 0)" d="M${130 + (f < 0 ? 0 : 14)} 290v-9q0-9-${f < 0 ? 12 : 22}-9h-14q-${f < 0 ? 14 : 4} 2-${f < 0 ? 14 : 4} 18z" fill="${papuc}"/>
<path d="M${L} 182Q${L - 8} 112 84 104H116Q${R + 8} 112 ${R} 182Q100 192 ${L} 182Z" fill="${haina}"/>${barbat}
<path d="M114 104h2Q${R + 8} 112 ${R} 182Q${R - 10} 186 ${R - 24} 187Q${R - 8} 130 114 104Z" fill="#0003"/>
<path d="M78 120q10 12 6 26M70 150q16 6 12 30M128 128q-14 18-10 50M96 176q8-8 14-24M76 200q10 6 18 2M74 232q12 8 20 2M106 214q8 6 18-2M108 246q8 6 14 0" fill="none" stroke="#0005" stroke-width="3.5" stroke-linecap="round"/><path d="M72 124q-6 16-4 34M80 206q-2 30 0 60" fill="none" stroke="#fff3" stroke-width="4" stroke-linecap="round"/><path d="M88 92h24v16q-12 10-24 0z" fill="${piele}"/><path d="M88 98h24v6q-12 6-24 0z" fill="#0002"/>
<g transform="translate(100 108) scale(.86) translate(-100 -108)"><ellipse cx="${100 - f * 27}" cy="74" rx="7" ry="10" fill="${piele}"/><path d="M68 60Q70 34 100 34T132 60L130 84 117 102 100 107 83 102 70 84Z" fill="${piele}"/>
<path d="M116 36Q132 44 132 60L130 84 117 102 100 107Q120 92 118 66Z" fill="#0002"/>${par}
${ochi ? `<ellipse cx="${x - 12}" cy="69" rx="10" ry="9" fill="#5a231540"/><ellipse cx="${x + 12}" cy="69" rx="10" ry="9" fill="#5a231540"/><ellipse cx="${x - 12}" cy="70" rx="6" ry="5" fill="#fff2d0"/><ellipse cx="${x + 12}" cy="70" rx="6" ry="5" fill="#fff2d0"/><circle cx="${x - 12 + f * 2}" cy="71" r="3.2" fill="#221a2c"/><circle cx="${x + 12 + f * 2}" cy="71" r="3.2" fill="#221a2c"/><path d="M${x - 21} ${bun ? 60 : 58}l16 ${bun ? -2 : 5}M${x + 21} ${bun ? 60 : 58}l-16 ${bun ? -2 : 5}" stroke="#221a2c" stroke-width="4" stroke-linecap="round"/>` : ''}
<path d="M${x} 70q${f * 14} 12 ${f * 2} 14z" fill="#0002"/><ellipse cx="${x + f * 5}" cy="81" rx="8" ry="6" fill="${piele}"/><ellipse cx="${x + f * 5}" cy="81" rx="8" ry="6" fill="#c2402a" opacity=".25"/>
${gura || `<path d="M${x - 8} 94q8 ${f < 0 ? -5 : 6} 16 0" stroke="#5a2333" stroke-width="3" fill="none" stroke-linecap="round"/>`}${mustata}${fata}</g>
<path d="${a1}" fill="none" stroke="${haina}" stroke-width="21" stroke-linecap="round"/>${mana(a1)}${o.prim || ''}</g>`);
}

const SPR = {
  radu: om({
    f: 1, haina: '#ff4f79', pant: '#2d3f73', papuc: '#fff',
    spate: '<path d="M10 92l54-10 8 88-56 8z" fill="#ff4f79"/><path d="M10 92l54-10 2 20-54 10z" fill="#ff86a2"/><path d="M50 85l14-3 8 88-14 2z" fill="#0003"/><path d="M22 126l28-5 2 26-28 5z" fill="#fff"/><path d="M28 138l8 6 11-17" fill="none" stroke="#ff4f79" stroke-width="5" stroke-linecap="round"/>',
    barbat: '<path d="M76 108l10 74M100 110v78" stroke="#fff" stroke-width="4"/><path d="M62 150q38 10 76 0v10q-38 10-76 0z" fill="#ffd23c"/>',
    par: '<path d="M62 64Q60 22 100 22T140 60L140 66Q100 50 66 68Z" fill="#ffd23c"/><path d="M118 25Q140 34 140 66L126 60Q128 40 118 25Z" fill="#d99a10"/><path d="M80 29Q98 20 116 26" stroke="#fff8" stroke-width="5" fill="none" stroke-linecap="round"/>',
    brat: ['M78 124Q90 160 128 150', 'M124 124Q156 140 160 128'],
    prim: '<path d="M118 128l26-6 8 36-26 6z" fill="#221a2c"/><path d="M122 131l19-4 6 26-19 4z" fill="#7de3f0"/><circle cx="131" cy="152" r="9" fill="#e8a87c"/>'
  }),
  parcagiu: om({
    haina: '#3566b8', pant: '#3566b8', lat: 10, papuc: '#e8e0d0',
    barbat: '<path d="M56 180Q48 116 82 106L92 188Q70 188 56 180ZM144 180Q152 116 118 106L108 188Q130 188 144 180Z" fill="#d9f03c"/><path d="M54 150l37 4v9l-37-4zM146 150l-37 4v9l37-4z" fill="#fff"/>',
    par: '<path d="M66 58Q66 28 100 28T134 56L134 60H66Z" fill="#26365e"/><path d="M40 60Q60 48 104 54L104 62Q70 58 44 66Z" fill="#1a2747"/>',
    mustata: '<path d="M74 92Q90 82 94 88Q102 82 116 92Q104 98 94 93Q84 98 74 92Z" fill="#4a3428"/>',
    brat: ['M70 124Q40 134 40 158', 'M134 124Q156 150 138 166'],
    prim: '<path d="M8 112q26-12 46-4l4 60H14z" fill="#fff"/><path d="M18 120v44M28 116v48M38 115v49M47 116v48" stroke="#c9d3e6" stroke-width="4"/><path d="M8 168h56l4 12H4z" fill="#fff"/><path d="M8 180l-6 106h9l8-106zM58 180l8 106h9l-8-106z" fill="#dfe6f2"/><circle cx="40" cy="160" r="11" fill="#e8a87c"/>'
  }),
  bormasina: om({
    haina: '#f7f4ec', pant: '#5b7f95', lat: 16, papuc: '#a0522d',
    barbat: '<path d="M84 104q16 22 32 0" fill="#e8a87c"/><path d="M96 130l-3 8M106 142l-3 8M80 150l-3 7" stroke="#d8cfbb" stroke-width="4"/><path d="M50 180q50 18 100 0l-2 10q-48 14-96 0z" fill="#e8a87c"/>',
    par: '<path d="M127 60q8 4 6 24l-6-2z" fill="#6b4a36"/><path d="M76 44q10-8 22-6" stroke="#fff7" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M68 62h64v6H68z" fill="#e2512e"/><rect x="66" y="60" width="26" height="18" rx="6" fill="#aee6ee" stroke="#e2512e" stroke-width="4"/><rect x="96" y="60" width="26" height="18" rx="6" fill="#aee6ee" stroke="#e2512e" stroke-width="4"/>',
    gura: '<path d="M80 92h24v7q-12 5-24 0z" fill="#5a2333"/><path d="M82 92h20v3H82z" fill="#fff"/>',
    brat: ['M66 126Q56 160 66 150', 'M136 126Q140 166 92 158'],
    prim: '<g class="tremur"><path d="M34 124h50q8 0 8 8v12H34z" fill="#e2512e"/><path d="M62 142h18l6 34H66z" fill="#2b2438"/><path d="M22 128h12v14H22z" fill="#2b2438"/><path d="M-6 133h28v4H-6z" fill="#9aa3b2"/><path d="M40 129h30" stroke="#ffa184" stroke-width="4" stroke-linecap="round"/><circle cx="72" cy="152" r="11" fill="#e8a87c"/></g>'
  }),
  controlor: om({
    haina: '#8fb6dc', pant: '#22315c', papuc: '#15101c',
    barbat: '<path d="M92 106l8 8 8-8 3 6-8 9 5 44-8 10-8-10 5-44-8-9z" fill="#b3202c"/><path d="M116 128h16v18h-16z" fill="#fff"/><path d="M119 132h10M119 137h10M119 142h6" stroke="#22315c" stroke-width="2"/><path d="M62 172q38 10 76 0v12q-38 8-76 0z" fill="#15101c"/>',
    par: '<path d="M64 52Q60 24 100 22T136 52Q100 42 64 52Z" fill="#22315c"/><path d="M64 50q36-10 72 0v10q-36-9-72 0z" fill="#15101c"/><path d="M48 62Q68 50 96 55L94 62Q70 58 50 68Z" fill="#15101c"/><circle cx="92" cy="40" r="7" fill="#ffd23c"/>',
    fata: '<path d="M71 63h18v14H71zM95 63h18v14H95zM89 68h6" fill="#fff5" stroke="#221a2c" stroke-width="3"/>',
    brat: ['M74 124Q36 130 34 112', 'M126 124Q150 150 134 172'],
    prim: '<path d="M16 72h32v38H16z" fill="#2b2438"/><path d="M21 77h22v14H21z" fill="#b9f2c4"/><path d="M21 96h5v4h-5zM30 96h5v4h-5zM39 96h4v4h-4z" fill="#fff"/><path d="M20 72V50q6 5 12 0t12 0v22z" fill="#fff"/><path d="M24 58h14M24 64h10" stroke="#b3202c" stroke-width="2.5"/><circle cx="36" cy="112" r="11" fill="#e8a87c"/>'
  }),
  costel: om({
    haina: '#8a49b8', pant: '#e8d9b8', lat: 8, papuc: '#6b3b22', piele: '#ee9f7c',
    spate: '<g transform="translate(0 40)"><path d="M138 158h54v90h-54z" fill="#2b2438"/><path d="M180 158h12v90h-12z" fill="#0005"/><circle class="puls" cx="163" cy="184" r="14" fill="#ff4f79"/><circle cx="163" cy="184" r="6" fill="#2b2438"/><circle class="puls" cx="163" cy="222" r="18" fill="#ffd23c"/><circle cx="163" cy="222" r="8" fill="#2b2438"/></g>',
    barbat: '<path d="M86 104l14 40 14-40z" fill="#ee9f7c"/><path d="M92 112q8 6 16 0" stroke="#ffd23c" stroke-width="3" fill="none"/><circle cx="74" cy="140" r="5" fill="#ffd23c"/><circle cx="82" cy="164" r="5" fill="#ff8ab0"/><circle cx="124" cy="146" r="5" fill="#ffd23c"/><circle cx="114" cy="170" r="5" fill="#7de3f0"/><circle cx="66" cy="164" r="4" fill="#7de3f0"/>',
    par: '<path d="M66 66Q60 30 94 28Q138 26 134 72L128 72Q128 54 112 48Q88 58 72 52Z" fill="#cfcad6"/>',
    gura: '<ellipse cx="90" cy="95" rx="10" ry="7" fill="#5a2333"/><path d="M83 97q7 6 14 0z" fill="#ff7a8a"/>',
    mustata: '<path d="M74 88Q90 80 108 88Q90 90 74 88Z" fill="#a9a3b3"/>',
    brat: ['M72 124Q42 140 58 114', 'M130 124Q166 108 160 78'],
    prim: '<path d="M54 116l14-16 6 6-14 16z" fill="#2b2438"/><circle cx="74" cy="98" r="10" fill="#b8bccb"/><path d="M68 93l12 10M67 99l8 8" stroke="#7a7f92" stroke-width="2"/><circle cx="58" cy="116" r="11" fill="#ee9f7c"/>'
  }),
  smecher: om({
    haina: '#2b2438', pant: '#2b2438', lat: 18, papuc: '#fff', piele: '#d98f64',
    barbat: '<path d="M44 170Q38 124 66 112" stroke="#ff4f79" stroke-width="6" fill="none"/><path d="M88 104l12 20 12-20z" fill="#fff"/><path d="M84 108Q100 156 116 108" stroke="#ffd23c" stroke-width="6" fill="none"/><path d="M92 136h16v16l-8 7-8-7z" fill="#ffd23c"/><path d="M96 141h8v6h-8z" fill="#d99a10"/>',
    par: '<path d="M68 60Q66 30 100 28T132 60L128 66L126 50H74L72 66Z" fill="#1b1524"/>',
    ochi: 0,
    fata: '<path d="M66 62h54l4 5-6 14q-14 6-20-6h-6q-6 12-20 6l-8-12z" fill="#15101c"/><path d="M72 66l8 10M100 66l8 10" stroke="#fff9" stroke-width="3"/>',
    gura: '<path d="M82 94q12 2 18-4" stroke="#5a2333" stroke-width="3" fill="none" stroke-linecap="round"/>',
    brat: ['M62 126Q26 150 40 176', 'M142 126Q184 116 166 72'],
    spate: '<g class="puls"><path d="M112 14h82v52h-82z" fill="#ff4f79"/><path d="M112 14h82v10h-82z" fill="#ff86a2"/><circle cx="133" cy="44" r="16" fill="#2b2438"/><circle cx="173" cy="44" r="16" fill="#2b2438"/><circle cx="133" cy="44" r="8" fill="#7de3f0"/><circle cx="173" cy="44" r="8" fill="#ffd23c"/></g>',
    prim: '<path d="M20 176h44v26H20z" fill="#7a4a2a"/><path d="M20 176h44v8H20z" fill="#96603a"/><path d="M30 176q12-16 24 0" stroke="#7a4a2a" stroke-width="4" fill="none"/><circle cx="42" cy="172" r="11" fill="#d98f64"/>'
  }),
  admin: om({
    haina: '#8c5a34', pant: '#4a4038', lat: 14, papuc: '#221a2c', piele: '#f0b48c',
    barbat: '<path d="M84 104l16 34 16-34z" fill="#f7f4ec"/><path d="M96 112h8l4 34-8 10-8-10z" fill="#1f7a72"/><path d="M58 150h24v20H58z" fill="#7a4a28"/><path d="M62 150v-8h4v8zM70 150v-10h4v10z" fill="#3566b8"/><path d="M112 186q14 16 26 0" fill="none" stroke="#c9a24a" stroke-width="4"/><path d="M116 192v16M124 196v18M132 192v14" stroke="#ffd23c" stroke-width="4"/>',
    par: '<path d="M126 58Q138 62 132 86L124 84Z" fill="#8d8794"/><path d="M68 66q-4-8 0-16l4 4z" fill="#8d8794"/><path d="M132 48Q100 26 70 48M130 42Q100 20 74 40M124 36Q100 20 80 34" stroke="#8d8794" stroke-width="4" fill="none"/>',
    fata: '<circle cx="80" cy="71" r="12" fill="#fff6" stroke="#221a2c" stroke-width="3.5"/><circle cx="105" cy="71" r="12" fill="#fff6" stroke="#221a2c" stroke-width="3.5"/>',
    mustata: '<path d="M80 91h24l3 6H77z" fill="#6d6775"/>',
    brat: ['M68 124Q24 116 26 84', 'M136 124Q166 150 142 162'],
    prim: '<path d="M4 58q0-10 10-10h4q-6-32 8-32t8 32h4q10 0 10 10v8H4z" fill="#7a2f1d"/><path d="M20 22q6-6 10 0" stroke="#d9765a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M2 66h48v9H2z" fill="#3566b8"/><circle cx="26" cy="86" r="12" fill="#f0b48c"/><path d="M108 132l40-8 10 48-40 8z" fill="#7a4a2a"/><path d="M113 137l32-6 7 36-32 6z" fill="#fff"/><path d="M118 143l20-4M119 150l24-5M121 157l14-3" stroke="#8d8794" stroke-width="2.5"/><path d="M136 160l12-3 1 6-12 3z" fill="#c2222f"/><circle cx="146" cy="170" r="11" fill="#f0b48c"/>'
  }),
  tanti: om({
    bun: 1,    haina: '#3f8f6b', pant: '#d8b48c', lat: 16, papuc: '#c2222f', piele: '#f0b48c',
    barbat: '<path d="M66 124h68l8 66q-42 12-84 0z" fill="#fff"/><path d="M70 140h60M67 158h66M64 176h72" stroke="#ff4f79" stroke-width="4"/>',
    par: '<path d="M60 84Q54 26 100 26T140 84L128 100Q136 60 116 48H80Q66 60 70 98Z" fill="#c2222f"/><circle cx="84" cy="38" r="4" fill="#fff"/><circle cx="104" cy="34" r="4" fill="#fff"/><circle cx="122" cy="46" r="4" fill="#fff"/><path d="M88 104l12 16 14-16z" fill="#c2222f"/>',
    gura: '<path d="M82 92q10 9 20 0" stroke="#5a2333" stroke-width="3" fill="none" stroke-linecap="round"/>',
    brat: ['M68 126Q40 150 48 164', 'M134 126Q160 156 104 168'],
    prim: '<path d="M18 160h68v26q0 12-12 12H30q-12 0-12-12z" fill="#e2512e"/><path d="M14 156h76v9H14z" fill="#ff8a66"/><path d="M34 146q-6-8 0-14t0-14M54 146q-6-8 0-14t0-14M74 146q-6-8 0-14t0-14" stroke="#fff9" stroke-width="4" fill="none" stroke-linecap="round"/>'
  }),
  maidanez: svg(200, 170, `<g class="corp">
<path d="M164 84q32-6 28-44q-12 20-34 26z" fill="#a8683a"/><path d="M70 102h18v56H70zM144 100h18v58h-18z" fill="#8a5029"/>
<path d="M56 66Q100 54 158 66Q180 80 170 112Q140 122 84 116Q54 108 56 66Z" fill="#c98347"/><path d="M84 116Q140 122 170 112Q174 100 173 92Q130 108 66 98Q72 112 84 116Z" fill="#0002"/><path d="M110 62q24-4 40 3q4 22-14 26t-26-29z" fill="#fff3df"/>
<path d="M54 104h20v54H54q-6 0-6-6h8zM128 106h20v52h-20q-6 0-6-6h8z" fill="#c98347"/>
<path d="M30 50Q34 22 64 24Q94 26 92 60Q92 90 64 92H36Q8 94 8 78Q10 66 30 62Z" fill="#c98347"/><path d="M8 78Q10 66 30 62Q44 68 40 92H36Q8 94 8 78Z" fill="#fff3df"/>
<path d="M70 26Q92 10 100 40Q98 62 86 60Q74 46 70 26ZM40 30L34 6Q54 10 58 26Z" fill="#8a5029"/>
<ellipse cx="12" cy="72" rx="8" ry="6" fill="#221a2c"/><path d="M14 88h30l-4 8q-14 6-24 0z" fill="#5a2333"/><path d="M18 88l4 7 4-7zM32 88l4 7 4-7z" fill="#fff"/><circle cx="42" cy="52" r="6" fill="#fff"/><circle cx="40" cy="53" r="3.4" fill="#221a2c"/><path d="M32 42l16 4" stroke="#5a2f14" stroke-width="4" stroke-linecap="round"/>
<path d="M84 36l12 3-3 12-11-3z" fill="#ffd23c"/></g>`),
  porumbel: svg(160, 150, `<g class="corp"><path d="M70 112v26h-12M92 112v26H80" stroke="#ff6d5a" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M112 70l44 30-12 4 4 10-46-4z" fill="#5d6a86"/><path d="M34 60Q36 28 58 28Q82 30 84 56Q124 58 122 96Q112 124 76 122Q34 118 34 60Z" fill="#8e9cba"/><path d="M36 66Q58 84 84 58Q88 76 76 86Q50 98 36 84Z" fill="#4fae95"/><path d="M36 74Q56 90 82 70Q84 80 76 86Q50 98 36 84Z" fill="#9a5cc0"/>
<path d="M74 80Q110 66 128 92Q112 112 88 106Q74 98 74 80Z" fill="#6f7d9d"/><path d="M92 84l22 18M104 82l16 14" stroke="#3f4860" stroke-width="5"/><path d="M36 46L14 54l22 8z" fill="#ffd23c"/><circle cx="48" cy="44" r="8" fill="#ff9a3c"/><circle cx="46" cy="44" r="4" fill="#221a2c"/><path d="M36 33l22 6" stroke="#3f4860" stroke-width="5" stroke-linecap="round"/></g>`),
  tantar: svg(160, 150, `<g class="zbor"><g class="aripi"><ellipse cx="96" cy="34" rx="34" ry="13" transform="rotate(-32 96 34)" fill="#d9f4ffcc"/><ellipse cx="114" cy="50" rx="32" ry="11" transform="rotate(-12 114 50)" fill="#d9f4ff99"/></g>
<path d="M76 74q-10 22-4 44M90 78q0 20 10 38M102 80q12 14 24 32" stroke="#3b2f4a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M80 62Q124 56 144 92Q112 96 82 82Z" fill="#c2222f"/><path d="M100 60l-6 27M116 64l-6 28M130 74l-6 20" stroke="#6b1220" stroke-width="5"/><circle cx="76" cy="68" r="17" fill="#54456a"/><circle cx="54" cy="66" r="16" fill="#6b5a84"/><path d="M42 74L8 100" stroke="#221a2c" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="60" r="8" fill="#fff"/><circle cx="46" cy="62" r="4" fill="#221a2c"/><path d="M38 50l18 5" stroke="#221a2c" stroke-width="4" stroke-linecap="round"/><path d="M58 50q2-16-8-22M64 52q8-12 4-22" stroke="#3b2f4a" stroke-width="3" fill="none"/></g>`),
  lift: svg(200, 260, `<g class="corp"><path d="M14 8h172v242H14z" fill="#6e6a78"/><path d="M168 8h18v242h-18z" fill="#4d4a57"/><path d="M28 48h144v196H28z" fill="#241a2e"/>
<path d="M28 48h62l-6 26 8 24-8 26 8 26-8 26 8 26-6 42H28z" fill="#e2933c"/><path d="M172 48h-62l6 26-8 24 8 26-8 26 8 26-8 26 6 42h58z" fill="#c67522"/><path d="M36 56h40v60H36zM124 56h40v60h-40z" fill="#fff2b8"/><path d="M52 74h22v26H52zM126 74h22v26h-22z" fill="#c2222f"/><circle cx="60" cy="88" r="5" fill="#221a2c"/><circle cx="134" cy="88" r="5" fill="#221a2c"/><path d="M38 66l40 12M162 66l-40 12" stroke="#7a3d0c" stroke-width="8" stroke-linecap="round"/>
<path d="M84 124l8 26-8 26 8 26h16l8-26-8-26 8-26z" fill="#7a1226"/><path d="M86 124l12 12-10 6zM114 176l-12 6 10 10zM88 176l12 8-8 12zM114 126l-10 14 12 6z" fill="#fff"/>
<path d="M54 16h92v24H54z" fill="#1b1524"/><text x="100" y="35" text-anchor="middle" font-size="20" font-weight="700" fill="#ff5a4a" font-family="monospace">Et. ??</text>
<path d="M30 206l54-10 3 26-54 10z" fill="#fff"/><text x="58" y="219" transform="rotate(-10 58 214)" text-anchor="middle" font-size="13" font-weight="700" fill="#c2222f" font-family="Rubik,sans-serif">DEFECT</text></g>`),
  antena: svg(220, 260, `<g class="corp"><path d="M112 150L70 250M118 150v100M124 150l44 100" stroke="#4d4a57" stroke-width="10" stroke-linecap="round"/><path d="M90 206h54" stroke="#4d4a57" stroke-width="7"/><path d="M136 140Q190 160 176 210T206 244" stroke="#221a2c" stroke-width="6" fill="none"/>
<path d="M36 34Q170-10 190 88Q200 170 120 176Q20 176 36 34Z" fill="#8f93a6"/><ellipse cx="96" cy="100" rx="56" ry="82" transform="rotate(-32 96 100)" fill="#e6e8f0"/><ellipse cx="92" cy="102" rx="44" ry="68" transform="rotate(-32 92 102)" fill="#c3c8d8"/>
<ellipse cx="86" cy="98" rx="34" ry="26" fill="#fff"/><circle class="puls" cx="78" cy="98" r="17" fill="#ff4f79"/><circle cx="76" cy="98" r="8" fill="#221a2c"/><path d="M48 76l62-4" stroke="#4d4a57" stroke-width="9" stroke-linecap="round"/><path d="M66 142l10 6 8-8 10 7 9-9 10 5" stroke="#221a2c" stroke-width="5" fill="none" stroke-linejoin="round"/>
<path d="M130 160L34 128" stroke="#4d4a57" stroke-width="7"/><path d="M16 116l24 4-4 20-22-6z" fill="#221a2c"/><path class="puls" d="M20 88l-14 14 10 2-12 16" stroke="#ffd23c" stroke-width="5" fill="none" stroke-linejoin="round"/><path class="puls" d="M176 20l16-14-2 14 16-8" stroke="#ffd23c" stroke-width="5" fill="none"/></g>`)
};

/* ---------- Ilustrații pentru cărți (120x64) ---------- */
const tusI = c => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? ' stroke="#1c1412" stroke-width="2" stroke-linejoin="round" paint-order="stroke"' : '';
const P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}${tusI(c)}/>`, Ln = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${r > 5 ? tusI(c) : ''}/>`, T = (x, y, s, c, t) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" font-family="Rubik,sans-serif" fill="${c}">${t}</text>`;
const mana = '<path d="M46 60V40l-9-10q-2-7 5-6l9 8V13q0-5 4-5t4 5v14V8q0-5 4-5t4 5v19V11q0-5 4-5t4 5v18V18q0-4 4-4t4 4v24q0 10-6 18z" fill="#f5b98f"/>';
const scuter = '<path d="M26 44h42l10-26h8l-2 8 10 18" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M22 36h36l6 14H26z" fill="#ff4f79"/><path d="M24 14h24v20H24z" fill="#ffd23c"/><circle cx="34" cy="52" r="9" fill="#221a2c"/><circle cx="94" cy="52" r="9" fill="#221a2c"/><circle cx="34" cy="52" r="3" fill="#fff"/><circle cx="94" cy="52" r="3" fill="#fff"/>';
const cafea = '<path d="M44 20h32l-5 40H49z" fill="#fff"/><path d="M41 14h38v8H41z" fill="#7a4a2a"/><path d="M46 32h28l-2 14H48z" fill="#e2512e"/>', abur = Ln('M52 10q-4-4 0-8M66 10q-4-4 0-8', '#fff9', 3);
const telefon = '<path d="M42 4h36q5 0 5 5v55H37V9q0-5 5-5z" fill="#221a2c"/><path d="M42 11h36v53H42z" fill="#fff"/>';
const cutie = '<path d="M36 22l26-10 24 10-25 10z" fill="#e8b36b"/><path d="M36 22l25 10v28L36 50z" fill="#c98a42"/><path d="M61 32l25-10v28L61 60z" fill="#a86c2c"/><path d="M48 17l25 10v8l-5 2v-8L43 19z" fill="#fff4cf"/>';
const G2 = (a, s) => `<g transform="rotate(${a} 60 32)">${s}</g>`;
const ARTA = {
  fum: O(36, 40, 20, '#8f8a96') + O(62, 28, 24, '#a8a3ae') + O(88, 42, 18, '#7a7582') + O(50, 14, 11, '#a8a3aeaa') + O(82, 12, 8, '#a8a3aeaa') + P('M46 64q0-14 8-20 2 8 7 9 0-14 8-18 0 12 8 16 6 6 4 13z', '#e8702a'),
  ocol: Ln('M14 52H40Q58 52 58 36T76 20H92Q106 20 106 34T92 48H78', '#fff', 7) + P('M82 36L64 48l18 12z', '#fff') + P('M8 40h24v18H8z', '#ffd23c') + P('M12 34h16v8H12z', '#ffe08a') + O(13, 59, 4, '#221a2c') + O(27, 59, 4, '#221a2c'),
  papuc: G2(-18, P('M16 34Q18 18 44 18L88 24Q108 28 106 42 104 52 88 52L34 50Q16 48 16 34z', '#c2222f') + P('M16 34Q18 18 44 18L56 20Q48 36 52 50L34 50Q16 48 16 34z', '#5a1a20') + P('M62 21L88 24Q108 28 106 42 80 30 62 21z', '#ff8a8a')) + Ln('M6 14h18M2 26h10M8 58h16', '#fff', 4),
  sort: P('M44 6h32l4 18 14 4-6 34H32l-6-34 14-4z', '#e9dcc0') + P('M30 36h60l-2 10H32z', '#a83040') + P('M50 40h22v14H50z', '#c98347') + Ln('M44 6Q60-6 76 6M26 28L10 22M94 28l16-6', '#a83040', 4),
  piata: P('M10 30h100v8H10z', '#8a5029') + P('M8 6h104l-6 16H14z', '#c2222f') + P('M34 6h20l-2 16H32zM74 6h18l4 16H76z', '#e9dcc0') + O(26, 26, 8, '#d2461f') + O(42, 25, 8, '#d2461f') + O(62, 26, 8, '#5a9a3a') + O(78, 25, 8, '#5a9a3a') + O(96, 26, 8, '#e0a020') + P('M16 38h8v26h-8zM96 38h8v26h-8z', '#5a3018') + P('M44 42h32l4 22H40z', '#3566b8'),
  auzit: O(34, 32, 20, '#f0b48c') + P('M14 30Q14 8 36 8t22 18Q36 18 14 30z', '#7a3a8a') + P('M50 38h14v12H48z', '#f0b48c') + O(98, 34, 18, '#e0a070') + P('M78 32Q78 12 98 12t20 20Q98 22 78 32z', '#3f8f6b') + Ln('M62 22q8-6 14 0M64 32h10M62 42q8 6 14 0', '#fff', 4) + O(28, 30, 2.6, '#221a2c') + O(44, 30, 2.6, '#221a2c'),
  sacosacap: G2(14, P('M36 22h44l8 40H28z', '#e9dcc0') + P('M34 34h48l2 10H31z', '#3566b8') + Ln('M46 22Q46 2 58 2t12 20', '#a83040', 5)) + Ln('M96 10l12-8M100 24h16M94 40l12 8', '#ffd23c'),
  peste_picior: P('M54 4h34l4 34H58z', '#a83040') + Ln('M54 16h36M56 28h36M66 4l3 34M78 4l3 34', '#e9dcc0', 3) + Ln('M88 6l16-6M60 40v10', '#9aa3b2', 5) + O(62, 50, 11, '#221a2c') + O(62, 50, 4, '#9aa3b2') + P('M8 60q0-14 18-14h26l-4 14z', '#5a3018') + Ln('M30 30l-6-10M44 28V16M18 38L8 32', '#ffd23c', 4),
  semintebanca: P('M6 44h108v9H6z', '#a05a2c') + P('M20 53h8v11h-8zM92 53h8v11h-8z', '#221a2c') + P('M46 12h30l-4 32H50z', '#e2512e') + P('M46 12l5-6 5 6 5-6 5 6 5-6 5 6z', '#ff8a66') + [[56, 28], [66, 32], [60, 38], [24, 38], [90, 40], [100, 38]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="3.4" ry="6" fill="#221a2c" transform="rotate(35 ${p})"/>`).join(''),
  coada: [12, 40, 68, 96].map((x, i) => O(x + 6, 16, 9, ['#f0b48c', '#d6a27c', '#e8a87c', '#c98a64'][i]) + P(`M${x - 6} 60V38q0-12 12-12t12 12v22z`, ['#7a3a8a', '#3566b8', '#8a5029', '#3f8f6b'][i]) + P(`M${x - 3} 13q0-9 9-9t9 9z`, ['#a83040', '#221a2c', '#c4bfb8', '#e0a020'][i])).join(''),
  acui: O(60, 34, 27, '#f0b48c') + P('M32 28Q32 2 60 2t28 26Q60 14 32 28z', '#7a3a8a') + `<circle cx="49" cy="34" r="10" fill="#fff" stroke="#c8a04a" stroke-width="3.5"/><circle cx="73" cy="34" r="10" fill="#fff" stroke="#c8a04a" stroke-width="3.5"/>` + O(52, 35, 4, '#221a2c') + O(76, 35, 4, '#221a2c') + Ln('M52 52q8 5 16 0', '#5a2333', 3) + T(106, 34, 34, '#ffd23c', '?'),
  rafie: P('M26 20h68l4 44H22z', '#e9dcc0') + Ln('M36 20l-3 44M50 20l-1 44M70 20l1 44M84 20l3 44', '#3566b8', 5) + Ln('M25 32h70M24 44h72M23 56h74', '#c2222f', 4) + Ln('M42 20Q42 2 54 2t12 18', '#3566b8', 5),
  rastoarna: G2(150, P('M-84-60h40l6 36h-52z', '#e9dcc0') + P('M-86-50h44l2 9h-48z', '#a83040')) + O(38, 54, 8, '#c98a42') + O(56, 46, 8, '#d2461f') + O(74, 56, 7, '#5a9a3a') + O(92, 48, 8, '#c98a42') + P('M18 40l10-5 8 14-10 6z', '#7de3f0') + Ln('M50 32v-6M66 36l4-8M86 34l6-6', '#fff', 4),
  oala: P('M28 26h64v20q0 10-12 10H40q-12 0-12-10z', '#b8481e') + P('M24 20h72v8H24z', '#e88a4a') + P('M16 26h12v6H16zM92 26h12v6H92z', '#5a2812') + Ln('M46 14q-6-6 0-12M62 14q-6-6 0-12M78 14q-6-6 0-12', '#fff9', 4) + P('M36 64q2-8 8-8 0 4 4 8zM54 64q2-10 8-10 0 5 6 10zM76 64q2-8 8-8 0 4 4 8z', '#3aa0e0'),
  tensiune: P('M8 24h44v22H8z', '#3566b8') + P('M8 30h44v4H8z', '#e9dcc0') + O(88, 32, 24, '#e9dcc0') + O(88, 32, 18, '#fff') + Ln('M88 32l10-10M76 40l3-2M74 30h4M79 20l3 3M100 40l-3-2', '#c2222f', 3.4) + Ln('M52 38q8 16 18 4', '#221a2c', 5),
  vizor: P('M0 0h120v64H0z', '#5a2f1c') + O(60, 32, 28, '#c8a04a') + O(60, 32, 21, '#efe0c0') + O(60, 32, 13, '#3f8f6b') + O(60, 32, 7, '#120c0e') + O(56, 28, 3, '#fff') + Ln('M34 14l8 6M86 14l-8 6M60 2v6', '#3a1c0a', 4),
  pensie: P('M22 14h70v42H22z', '#e9dcc0') + P('M22 14l35 24 35-24z', '#c9b78a') + O(57, 36, 9, '#c2222f') + P('M40 4h44v12H40z', '#6cc79c') + P('M46 0h44v12H46z', '#3f8f6b') + O(98, 50, 9, '#ffd23c') + O(98, 50, 5, '#d99a10'),
  predica: P('M6 4h42v60H6z', '#6e6a78') + P('M12 10h36v54H12z', '#120c0e') + O(32, 30, 11, '#f0b48c') + P('M20 28q0-14 12-14t12 14q-12-6-24 0z', '#7a3a8a') + P('M18 64q0-20 14-20t16 20z', '#8a5029') + O(37, 34, 3.4, '#5a2333') + P('M58 8h54v30H78L64 50l3-12h-9z', '#fff') + Ln('M66 17h38M66 27h30', '#c2222f', 5),
  radio: P('M20 20h72v40H20z', '#8a5029') + O(42, 40, 14, '#221a2c') + O(42, 40, 7, '#c98347') + P('M62 28h24v10H62z', '#ffe08a') + O(68, 50, 5, '#e9dcc0') + O(82, 50, 5, '#e9dcc0') + Ln('M80 20L98 2', '#9aa3b2', 4) + Ln('M102 14q8 6 6 16M108 6q14 10 10 30', '#9be0b8', 4),
  sacosasac: P('M22 16h76l5 48H17z', '#3f8f6b') + P('M36 26h48l3 38H33z', '#e0a020') + P('M48 36h26l2 28H46z', '#c2222f') + Ln('M42 16Q42 0 60 0t18 16M50 26q0-8 10-8t10 8M55 36q0-6 6-6t6 6', '#e9dcc0', 4),
  muraturi: P('M40 14h40q6 4 6 12v30q0 8-8 8H42q-8 0-8-8V26q0-8 6-12z', '#a8d8b0aa') + P('M42 4h36v10H42z', '#c2222f') + P('M44 26q8-4 10 8l2 22q-8 6-12-2zM60 24q8-2 9 8l0 22q-8 6-10-2zM74 28q7 0 6 10l-2 18q-7 4-8-4z', '#4f8a3a') + O(52, 56, 5, '#d2461f') + O(70, 22, 4, '#e9dcc0'),
  demic: O(30, 22, 12, '#f0b48c') + P('M10 64q0-28 20-28t20 28z', '#7a3a8a') + Ln('M42 42L70 34', '#7a3a8a', 9) + O(74, 33, 6, '#f0b48c') + Ln('M76 32l12-3', '#f0b48c', 5) + O(100, 42, 9, '#e0a070') + P('M88 64q0-14 12-14t12 14z', '#3566b8') + Ln('M96 40l3 2M105 40l-3 2M97 47h6', '#5a2333', 2.4),
  loc: P('M34 6q0-4 6-4h30q8 0 8 8v28H34z', '#3566b8') + P('M28 38h54q6 0 6 7v8H28z', '#5a8be0') + P('M34 53h6v11h-6zM78 53h6v11h-6z', '#9aa3b2') + O(100, 18, 14, '#ffd23c') + Ln('M97 10v8l-4 8M97 18l6 8M106 14v14', '#221a2c', 3) + O(97, 7, 2.6, '#221a2c'),
  comisia: [18, 60, 102].map((x, i) => O(x, 22, 12, ['#d6a27c', '#f0b48c', '#c98a64'][i]) + P(`M${x - 18} 56q0-22 18-22t18 22z`, ['#3f8f6b', '#7a3a8a', '#8a5029'][i]) + P(`M${x - 12} 19q0-13 12-13t12 13z`, ['#c2222f', '#e9dcc0', '#3566b8'][i])).join('') + P('M0 48h120v16H0z', '#5a3018') + P('M46 44h28v9H46z', '#fff'),
  incuiat: P('M20 0h80v64H20z', '#7a4a2a') + [14, 34, 54].map(y => P(`M64 ${y - 7}h22v14H64z`, '#c8a04a') + O(75, y, 3, '#221a2c')).join('') + Ln('M28 22q10 12 20 0t18 2', '#c8ccd0', 5) + O(30, 48, 4, '#c8a04a'),
  adevarul: P('M60 2l9 14 17-8-2 17 20 2-15 11 14 13-19 1 3 14-17-8-10 8-9-9-18 7 4-15-20-2 15-12-13-14 20-1-2-16 15 9z', '#9be0b8') + P('M34 16h50v26H62L50 54l2-12H34z', '#fff') + T(59, 37, 22, '#c2222f', '!!!'),
  totblocul: P('M28 2h64v62H28z', '#6e6a78') + [0, 1, 2].map(r => [0, 1, 2].map(c => P(`M${34 + c * 19} ${7 + r * 19}h14v13H${34 + c * 19}z`, '#ffd23c') + O(41 + c * 19, 15 + r * 19, 3.6, '#5a2333')).join('')).join('') + Ln('M20 14L8 8M20 32H4M20 50L8 56M100 14l12-6M100 32h16M100 50l12 6', '#9be0b8', 4),
  palma: mana + Ln('M12 20h18M8 34h20M14 48h18', '#fff', 4),
  fereala: P('M60 4l28 9q2 34-28 49Q30 47 32 13z', '#fff') + P('M60 11l21 7q0 26-21 37z', '#9cc4f2') + P('M60 11v44Q39 44 39 18z', '#d6e7fb'),
  geanta: P('M36 14l40-6 10 46-42 8z', '#ff4f79') + P('M36 14l40-6 3 12-41 7z', '#ff9ab2') + P('M50 32l18-3 3 16-18 3z', '#fff') + Ln('M94 14l10-6M98 28h14M94 42l10 6', '#ffd23c'),
  expres: P('M66 2L36 36h20L46 62l38-38H62z', '#ffd23c') + Ln('M10 18h20M6 32h18M12 46h20', '#fff', 4),
  claxon: P('M22 24h18l32-16v48L40 40H22z', '#ffd23c') + P('M22 32h18l32 16v8L40 40H22z', '#d99a10') + Ln('M82 22q8 10 0 20M92 14q16 18 0 36M103 8q20 24 0 48', '#fff', 5),
  ghiont: P('M0 40Q30 20 56 34l22-8q12 2 8 14L56 58H0z', '#3566b8') + O(82, 32, 11, '#f5b98f') + Ln('M98 14l8-8M102 30h12M98 46l8 6', '#fff', 5),
  douapalme: `<g transform="translate(-22 4) scale(.9)">${mana}</g><g transform="translate(34 4) scale(.9)">${mana}</g>`,
  umbrela: P('M20 40Q24 6 62 6t42 34q-10-8-14 0-7-8-14 0-7-8-14 0-7-8-14 0-7-8-14 0-6-8-14 0z', '#c2222f') + P('M62 6q42 0 42 34-10-8-14 0Q86 14 62 6z', '#8f1522') + Ln('M62 38v18q0 6-6 6t-6-5', '#221a2c'),
  cot: Ln('M10 58L40 20L88 34', '#3566b8', 22) + O(40, 20, 11, '#5a8be0') + O(94, 36, 10, '#f5b98f') + Ln('M22 10l-8-6M34 2V-4M14 24H4', '#fff'),
  dreapta: P('M20 64L48 0h24l28 64z', '#54456a') + Ln('M60 60V48M60 36v-8M60 18v-6', '#fff', 4) + `<g transform="translate(62 20) scale(.45)">${scuter}</g>`,
  trotuar: scuter + Ln('M2 24h12M0 36h10', '#fff', 4),
  scurtatura: P('M0 64V26h34v38zM86 64V14h34v50z', '#54456a') + P('M8 34h8v8H8zM20 34h8v8h-8zM94 22h8v8h-8zM106 22h8v8h-8z', '#ffd23c') + Ln('M40 60Q48 30 60 40T78 12', '#fff', 5) + P('M70 10l18-6-4 19z', '#fff'),
  cafea: cafea + abur,
  barfa: P('M14 8h54v30H40L28 50V38H14z', '#fff') + P('M58 24h50v26H94v12L82 50H58z', '#9be0b8') + Ln('M24 18h34M24 28h22', '#54456a', 4) + O(72, 37, 3, '#1f5b46') + O(83, 37, 3, '#1f5b46') + O(94, 37, 3, '#1f5b46'),
  recenzie: telefon + P('M60 16l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z', '#ffd23c') + Ln('M48 54h24', '#c9c3d3', 4),
  nusunt: O(60, 26, 18, '#f5b98f') + P('M34 64q2-20 26-20t26 20z', '#3566b8') + Ln('M24 40q-10-4-8-18M96 40q10-4 8-18', '#f5b98f', 8) + Ln('M52 34h16', '#5a2333', 3) + O(54, 24, 2.5, '#221a2c') + O(66, 24, 2.5, '#221a2c') + Ln('M49 17h8M63 17h8', '#5a2f14', 3),
  usa: P('M34 2h52v62H34z', '#6e6a78') + P('M40 8h40v56H40z', '#3f8f9b') + P('M46 14h28v20H46z', '#bfeaf0') + Ln('M53 14v20M60 14v20M67 14v20', '#26606b', 3) + O(73, 44, 3.5, '#ffd23c') + P('M90 16h14v22H90z', '#c9c3d3') + O(94, 22, 1.6, '#221a2c') + O(100, 22, 1.6, '#221a2c') + O(94, 28, 1.6, '#221a2c') + O(100, 28, 1.6, '#221a2c'),
  colet: cutie + T(100, 30, 26, '#fff', '?'),
  traseu: Ln('M16 54L36 24L64 44L98 14', '#fff', 6) + O(16, 54, 7, '#ff4f79') + O(36, 24, 5, '#ffd23c') + O(64, 44, 5, '#ffd23c') + P('M98 0q12 0 12 11 0 8-12 21-12-13-12-21 0-11 12-11z', '#ff4f79') + O(98, 11, 4, '#fff'),
  nervi: O(60, 38, 22, '#e2512e') + Ln('M46 28l10 6M74 28l-10 6', '#221a2c', 4) + Ln('M50 50q10-8 20 0', '#221a2c', 4) + Ln('M42 14q-6-6 0-12M60 10V2M78 14q6-6 0-12', '#fff', 4) + O(53, 38, 2.5, '#221a2c') + O(67, 38, 2.5, '#221a2c'),
  varf: P('M4 34h30l6 10v14H4z', '#3566b8') + P('M42 30h34l6 12v16H42z', '#ffd23c') + P('M84 34h30v24H84z', '#ff4f79') + P('M10 38h18l4 8H10zM48 35h22l4 8H48zM90 39h18v7H90z', '#dff5fa') + O(13, 58, 5, '#221a2c') + O(31, 58, 5, '#221a2c') + O(51, 58, 5, '#221a2c') + O(73, 58, 5, '#221a2c') + O(94, 58, 5, '#221a2c') + O(108, 58, 5, '#221a2c') + Ln('M22 22v-8M60 18V8M100 22v-8', '#fff', 4),
  whatsapp: telefon + P('M46 16h20v9H46zM46 42h22v9H46z', '#e4dff0') + P('M54 29h20v9H54z', '#9be0b8') + O(84, 10, 10, '#ff4f79') + T(84, 14.5, 12, '#fff', '99'),
  zvon: P('M8 34q0-24 24-24t24 24-24 24H8z', '#9be0b8') + P('M112 34q0-24-24-24T64 34t24 24h24z', '#4fae85') + T(32, 42, 22, '#1f5b46', '×') + T(88, 42, 22, '#fff', '2'),
  bacsis: P('M18 18h70v36H18z', '#3f8f6b', 'transform="rotate(-8 53 36)"') + P('M28 16h70v36H28z', '#6cc79c') + O(63, 34, 12, '#d4f5e2') + T(63, 40, 16, '#1f5b46', 'lei'.slice(0, 1).toUpperCase()) + O(100, 50, 10, '#ffd23c') + O(100, 50, 6, '#d99a10'),
  trecere: P('M0 64L24 14h72l24 50z', '#54456a') + P('M14 58l8-14h10l-6 14zM40 58l5-14h10l-3 14zM66 58l-2-14h10l5 14zM94 58l-6-14h10l8 14zM30 34l5-9h8l-4 9zM54 34l1-9h9l1 9zM78 34l-4-9h8l6 9z', '#fff'),
  dubla: `<g transform="translate(-24 6) scale(.9)">${cutie}</g><g transform="translate(30 6) scale(.9)">${cutie}</g>`,
  casca: P('M28 40Q26 4 62 4t34 38v12H76L70 42H28z', '#ffd23c') + P('M62 4q34 0 34 38v12H82Q90 20 62 4z', '#d99a10') + P('M28 26h36q8 0 8 8v8H28z', '#221a2c') + P('M34 30h20l-6 8H34z', '#7de3f0'),
  energizant: P('M44 8h32l3 6v44l-4 4H45l-4-4V14z', '#22b5c9') + P('M68 8h8l3 6v44l-4 4h-7z', '#137e8d') + P('M62 18L48 38h10l-4 16 18-22H61z', '#ffd23c') + P('M44 6h32v4H44z', '#dfe6f2'),
  geam: P('M36 4h66v56H36z', '#fff') + P('M42 10h24v44H42zM72 10h24v44H72z', '#7de3f0') + O(54, 30, 11, '#f5b98f') + P('M42 27q2-14 14-12 10 2 9 10z', '#c2222f') + P('M42 54q0-14 12-14t12 14z', '#3f8f6b') + O(48, 35, 4, '#5a2333') + Ln('M28 24L12 14M26 36H8M28 48L12 58', '#fff', 5),
  lumina: Ln('M60 0v16', '#221a2c', 4) + P('M48 16h24v10H48z', '#54456a') + O(60, 40, 17, '#8f87a3') + Ln('M52 38l4 6 4-6 4 6 4-6', '#221a2c', 2.5) + Ln('M24 14l72 44', '#ff4f79', 6),
  cartofi: P('M38 24q22-8 44 0l8 34q-30 10-60 0z', '#7de3f0cc') + Ln('M46 24q0-20 14-20t14 20', '#7de3f0', 5) + O(48, 46, 10, '#c98a42') + O(66, 50, 10, '#e0a45c') + O(60, 34, 9, '#c98a42') + O(78, 40, 8, '#c98a42'),
  scandal: P('M60 0l9 15 17-9-2 18 22 1-15 13 17 13-21 1 4 17-18-7-10 9-10-10-19 7 4-17-22-2 17-13L18 25l22-1-3-18 16 9z', '#ffd23c') + T(60, 42, 25, '#c2222f', '#!?'),
  lejer: P('M42 2h36v60H42z', '#221a2c') + O(60, 13, 7, '#54202a') + O(60, 32, 7, '#5a4a1c') + O(60, 51, 8, '#5be08a') + O(60, 51, 13, '#5be08a55'),
  verde: [16, 46, 76].map(x => P(`M${x} 6h22v54H${x}z`, '#221a2c') + O(x + 11, 16, 5, '#54202a') + O(x + 11, 32, 5, '#5a4a1c') + O(x + 11, 49, 7, '#5be08a')).join(''),
  zece: O(60, 34, 27, '#fff') + O(60, 34, 21, '#d6e7fb') + Ln('M60 34V18M60 34l10 8', '#c2222f', 5) + P('M54 0h12v8H54z', '#fff') + Ln('M8 24h16M4 36h18M10 48h16', '#ffd23c', 4),
  viral: telefon + P('M60 54L46 40q-6-10 4-14 6-1 10 6 4-7 10-6 10 4 4 14z', '#ff4f79') + Ln('M92 30l10-12M94 44h16M26 30L16 18M24 44H8', '#ffd23c', 5),
  trotineta: Ln('M78 6h14M86 6l10 44', '#fff', 6) + P('M24 46h66v7H24z', '#22b5c9') + O(26, 54, 8, '#221a2c') + O(97, 54, 8, '#221a2c') + O(26, 54, 3, '#fff') + O(97, 54, 3, '#fff') + P('M54 8L42 28h10l-5 14 17-20H54z', '#ffd23c'),
  var: O(42, 24, 13, '#f5b98f') + P('M18 64q0-26 24-26t24 26z', '#22315c') + O(80, 24, 13, '#e8a87c') + P('M56 64q0-26 24-26t24 26z', '#ff4f79') + P('M66 20h28v7H66z', '#221a2c') + Ln('M40 42q22 12 40 4', '#22315c', 9) + O(82, 45, 6, '#f5b98f'),
  fragil: cutie + P('M66 38l14-6v16l-14 6z', '#fff') + T(73, 49, 13, '#c2222f', '!') + Ln('M98 8l6 8M106 26h10M20 14l-8-6M22 36H10', '#fff', 5),
  luni: P('M30 8h60v52H30z', '#fff') + P('M30 8h60v14H30z', '#c2222f') + Ln('M44 4v8M76 4v8', '#221a2c', 5) + T(60, 47, 20, '#221a2c', 'LUNI'),
  zacusca: P('M40 18h40q6 4 6 10v26q0 8-8 8H42q-8 0-8-8V28q0-6 6-10z', '#e2512e') + P('M72 18h8q6 4 6 10v26q0 8-8 8h-8z', '#a8341a') + P('M38 6h44v12H38z', '#fff') + Ln('M42 12h36', '#ff4f79', 3) + P('M44 32h32v18H44z', '#fff4cf') + T(60, 45, 10, '#7a2f1d', 'MAMA'),
  oboseala: O(60, 34, 24, '#b7aec6') + Ln('M46 32q5 5 10 0M64 32q5 5 10 0', '#221a2c', 4) + O(60, 47, 4, '#221a2c') + T(94, 24, 20, '#fff', 'z') + T(106, 12, 14, '#fff', 'z'),
  rigips: P('M0 64V48q20-16 36-4 14-18 34-4 16-14 50 6v18z', '#d8d3e0') + O(30, 24, 7, '#d8d3e0aa') + O(62, 16, 10, '#d8d3e0aa') + O(90, 26, 6, '#d8d3e0aa') + O(44, 8, 4, '#d8d3e0aa'),
  intretinere: P('M34 2h52v62H34z', '#fff') + Ln('M41 12h38M41 21h24M41 30h38M41 39h20', '#8f87a3', 3) + T(60, 56, 10, '#c2222f', 'RESTANT') ,
  amenda: P('M30 10h60v46H30z', '#ffd6de') + T(60, 32, 12, '#c2222f', 'AMENDĂ') + Ln('M38 40h44M38 48h26', '#c2222f', 3)
};
const artaCarte = id => svg(120, 64, ARTA[id] || '', 'preserveAspectRatio="xMidYMid meet"');

/* ---------- Obiecte (48x48) ---------- */
const OB = {
  carut: P('M14 8h20l4 28H12z', '#a83040') + Ln('M12 16h24M12 26h25M20 8l-1 28M29 8l2 28', '#e9dcc0', 2.6) + Ln('M34 8L44 2M14 36v5h20', '#9aa3b2', 4) + O(16, 41, 5, '#221a2c') + O(34, 41, 5, '#221a2c'),
  ghena: P('M10 14h28l-3 30H13z', '#54706a') + P('M7 8h34v7H7zM19 3h10v6H19z', '#7a9a90') + Ln('M19 20v18M29 20v18', '#2a3a36', 3),
  covrig: '<path d="M24 5q20 0 20 19T24 43 4 24 24 5zm0 13q-7 0-7 6t7 6 7-6-7-6z" fill="#c9782c" fill-rule="evenodd"/><path d="M12 14l3 2M24 9v3M36 14l-3 3M9 26h3M37 27h3M16 37l2-3M31 37l-2-3" stroke="#fff4cf" stroke-width="3" stroke-linecap="round"/>',
  batator: Ln('M24 26v18', '#8a5029', 5) + '<g fill="none" stroke="#c98347" stroke-width="4"><circle cx="24" cy="10" r="7"/><circle cx="15" cy="19" r="7"/><circle cx="33" cy="19" r="7"/></g>',
  zacusca: '<g transform="translate(-24 -1) scale(.8)">' + ARTA.zacusca + '</g>',
  carpeta: P('M4 8h40v30H4z', '#8f1522') + P('M8 12h32v22H8z', '#22315c') + O(33, 18, 4, '#ffd23c') + P('M12 34l5-12 6 4 5-5 6 13z', '#c98347') + Ln('M8 38v5M16 38v5M24 38v5M32 38v5M40 38v5', '#ffd23c', 2.5),
  ness: P('M10 16h24v18q0 8-8 8h-8q-8 0-8-8z', '#e2512e') + Ln('M34 20q9 0 8 7t-9 6', '#e2512e', 4) + P('M9 12h26v6H9z', '#c98a5a'),
  mileu: '<g fill="#fff"><circle cx="24" cy="24" r="13"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle cx="${24 + 14 * Math.cos(a * Math.PI / 180)}" cy="${24 + 14 * Math.sin(a * Math.PI / 180)}" r="6"/>`).join('') + '</g><circle cx="24" cy="24" r="8" fill="none" stroke="#b7aec6" stroke-width="3" stroke-dasharray="3 3"/><circle cx="24" cy="24" r="3" fill="#b7aec6"/>',
  peste: P('M4 24Q14 8 30 18L44 6q-4 18 1 32L30 30Q14 40 4 24z', '#22b5c9') + P('M12 24q8-9 18-6v12q-10 3-18-6z', '#ff8a3c') + O(11, 22, 3, '#fff') + O(11, 22, 1.5, '#221a2c') + Ln('M36 16l5-5M36 32l6 4', '#bdf3f8', 3),
  papuci: P('M6 20q0-8 8-8t8 8l1 18q-1 5-8 5t-8-5z', '#c2222f') + P('M26 14q0-8 8-8t8 8l1 18q-1 5-8 5t-8-5z', '#c2222f') + P('M6 22q8-6 17 0v8q-8-4-16 0zM26 16q8-6 17 0v8q-8-4-16 0z', '#ffb3c4'),
  punga: P('M4 20h40v22H4z', '#8a5029') + P('M8 24h32v14H8z', '#a8683a') + O(24, 31, 3.4, '#ffd23c') + P('M10 20l4-12 8 2-2 10zM28 20l2-14 7 1 0 13z', '#dfe6f2') + Ln('M20 18q4-12 10-6', '#c2222f', 3) + O(25, 14, 4, '#5a9a3a'),
  generator: P('M5 16h34v24H5z', '#c2222f') + P('M9 20h14v12H9z', '#221a2c') + O(16, 26, 4, '#ffd23c') + P('M26 20h10v5H26z', '#fff') + P('M8 40h6v5H8zM30 40h6v5h-6z', '#221a2c') + Ln('M12 16V9h20v7', '#8a8e92', 4) + P('M42 6l-6 11h5l-3 10 9-13h-5z', '#ffd23c'),
  lustra: Ln('M24 2v10M8 24q0-12 16-12t16 12', '#d99a10', 4) + O(8, 28, 6, '#fff0b0') + O(24, 26, 7, '#fff0b0') + O(40, 28, 6, '#fff0b0') + Ln('M8 36v6M16 32v8M24 35v10M32 32v8M40 36v6', '#7de3f0', 3),
  geamantan: P('M4 14h40v28H4z', '#8a5029') + P('M4 14h40v7H4z', '#a8683a') + P('M10 14h5v28h-5zM33 14h5v28h-5z', '#5a3018') + Ln('M17 14V7h14v7', '#5a3018', 4) + O(24, 28, 4, '#ffd23c'),
  covorbun: P('M5 6h30q8 0 8 8t-8 8H13v20H5z', '#8f1522') + P('M13 22h24v20H13z', '#c2222f') + P('M17 26h16v12H17z', '#22315c') + O(25, 32, 4, '#ffd23c') + O(35, 14, 4, '#5a0e18') + Ln('M14 43v3M20 43v3M26 43v3M32 43v3', '#ffd23c', 2.5),
  centrala: P('M9 4h30v36H9z', '#fff') + P('M14 9h20v8H14z', '#22315c') + O(24, 27, 6, '#dfe6f2') + P('M24 21q6 6 3 11-6 3-7-3 3 0 4-8z', '#ff7a2a') + Ln('M16 40v6M24 40v6M32 40v6', '#c98347', 3.4),
  dosar: P('M6 8h16l4 5h16v30H6z', '#e0a45c') + P('M11 17h26v20H11z', '#fff') + Ln('M15 22h18M15 27h18M15 32h10', '#8f87a3', 2.4) + O(33, 34, 6, '#c2222f') + Ln('M9 12v28', '#8a8e92', 3),
  abonament: P('M4 12h40v26H4z', '#3566b8') + P('M4 12h40v8H4z', '#ffd23c') + P('M9 24h10v10H9z', '#fff') + Ln('M24 26h14M24 32h9', '#fff', 3),
  umbrelam: '<g transform="translate(-13 4) scale(.6)">' + ARTA.umbrela + '</g>',
  seminte: P('M10 10h28l-3 34H13z', '#e2512e') + P('M10 10l4-5 4 5 6-5 6 5 4-5 4 5z', '#ff8a66') + [[20, 24], [29, 27], [22, 35]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="3" ry="5.5" fill="#221a2c" transform="rotate(20 ${p})"/>`).join(''),
  telefon: P('M14 3h20v42H14z', '#54456a') + P('M17 7h14v11H17z', '#b9f2c4') + [22, 28, 34, 40].map(y => P(`M17 ${y}h4v3h-4zM22 ${y}h4v3h-4zM27 ${y}h4v3h-4z`, '#fff')).join(''),
  interfon: P('M12 4h24v40H12z', '#a9a3b3') + Ln('M17 11h14M17 15h14', '#54456a', 2) + [22, 29, 36].map(y => O(18, y, 2, '#ffd23c') + P(`M22 ${y - 2}h10v4H22z`, '#fff')).join('') + Ln('M36 8l8-4M36 20l9 2', '#ff4f79', 3),
  cutieata: P('M5 20h38v20q0 4-19 4T5 40z', '#22315c') + '<ellipse cx="24" cy="20" rx="19" ry="7" fill="#3566b8"/>' + O(17, 18, 4, '#ff4f79') + O(27, 20, 4, '#ffd23c') + O(33, 16, 3, '#fff') + Ln('M30 12l8-9', '#dfe6f2', 2.5),
  fidelitate: P('M4 12h40v26H4z', '#ff4f79') + [11, 20, 29, 38].map((x, i) => O(x, 20, 3.6, i < 3 ? '#fff' : '#ff9ab2') + O(x, 30, 3.6, '#ff9ab2')).join('')
};
const sticla = (c, forma) => forma === 'cana' ? P('M8 12h24v28q0 4-4 4H12q-4 0-4-4z', c) + Ln('M32 18q9 0 8 8t-8 8', c, 4) + P('M8 12h24v6H8z', '#fff8')
  : forma === 'spray' ? P('M13 14h22v30H13z', c) + P('M17 6h14v8H17z', '#fff') + P('M13 24h22v8H13z', '#fff') + Ln('M12 6L4 2M12 10H3', '#fff', 2.5)
  : P('M19 3h10v10q8 5 8 13v15q0 4-4 4H15q-4 0-4-4V26q0-8 8-13z', '#ffffff77') + P('M12 26h24v15q0 4-4 4H15q-3 0-3-4z', c) + P('M18 2h12v6H18z', '#c98a42') + Ln('M17 24v14', '#fff9', 3);
const obiect = id => svg(48, 48, OB[id] || '');

/* ---------- Simboluri mici ---------- */
const SIMB = {
  lupta: P('M7 36V22q0-5 5-5V11q0-4 4-4t4 3q1-3 4-3t4 3q1-2 4-2t4 4v3q4 0 4 5v9q0 9-9 9H17q-10 0-10-7z', '#c2222f') + Ln('M12 17v6h8M20 10v10M28 10v10M36 14v6', '#7a0f1a', 2.5),
  elita: P('M5 14l9 8 10-15 10 15 9-8-4 27H9z', '#7c2fb0') + O(24, 27, 4, '#ffd23c') + P('M9 36h30l-1 5H10z', '#51187a'),
  popas: P('M5 17h38v7H5zM5 28h38v6H5z', '#8a5029') + Ln('M10 14v28M38 14v28', '#4a2a14', 4),
  magazin: P('M9 18h30l3 26H6z', '#0f7f8f') + Ln('M16 20q0-14 8-14t8 14', '#0a5966', 4) + T(24, 37, 15, '#fff', '24'),
  eveniment: T(24, 41, 44, '#22315c', '?'),
  comoara: P('M12 14h24q4 3 4 8v16q0 6-6 6H14q-6 0-6-6V22q0-5 4-8z', '#d2461f') + P('M11 5h26v9H11z', '#8f1522') + P('M14 24h20v11H14z', '#fff4cf'),
  atac: P('M24 3l5 11 11-5-4 11 9 6-10 4 3 12-11-4-5 8-5-9-11 4 3-12-7-5 9-4-5-11 12 4z', '#ff5a3c') + O(24, 25, 7, '#ffd23c'),
  bloc: P('M24 4l17 6q2 24-17 34Q5 34 7 10z', '#4a90e2') + P('M24 9v29q12-8 12-24z', '#2f6cb8'),
  intarire: P('M24 4l17 18H31v20H17V22H7z', '#ffb020'),
  slabire: P('M24 44L7 26h10V6h14v20h10z', '#9a5cc0'),
  carti: P('M8 10l20-4 6 30-20 4z', '#fff') + P('M20 12h20v30H20z', '#ffb3c4') + T(30, 34, 20, '#c2222f', '!'),
  somn: T(16, 38, 26, '#fff', 'z') + T(34, 24, 20, '#fff', 'z'),
  lei: O(24, 24, 20, '#ffd23c') + O(24, 24, 15, '#d99a10') + T(24, 32, 22, '#fff4cf', 'L'),
  inima: P('M24 43L7 26Q-1 12 11 7q9-2 13 7 4-9 13-7 12 5 4 19z', '#ff4f79'),
  pachet: P('M6 12l24-6 6 32-24 6z', '#fff9') + P('M16 8h26v34H16z', '#fff') + P('M20 13h18v13H20z', '#ff4f79') + Ln('M21 32h16M21 37h10', '#8f87a3', 2.5),
  sunet: P('M6 17h9L27 7v34L15 31H6z', '#fff') + Ln('M33 17q5 7 0 14M38 11q10 13 0 26', '#fff', 4),
  mut: P('M6 17h9L27 7v34L15 31H6z', '#fff') + Ln('M33 18l10 12M43 18L33 30', '#ff4f79', 4),
  // stări
  nervi: P('M26 3Q42 18 38 32 34 45 23 45 9 43 9 30q0-9 7-14 0 7 5 8Q18 12 26 3z', '#ff5a3c') + P('M25 24q8 8 5 15-3 4-7 4-7-1-6-9 1 3 4 3 0-7 4-13z', '#ffd23c'),
  reflexe: P('M28 3L9 28h13l-4 18 21-27H25z', '#5be08a'),
  expus: O(24, 24, 20, '#ff5a3c') + O(24, 24, 13, '#fff') + O(24, 24, 6, '#ff5a3c'),
  molesit: P('M24 4q14 18 14 28 0 12-14 12T10 32Q10 22 24 4z', '#7de3f0') + Ln('M18 33q6-5 12 0', '#1b5f6b', 3),
  racit: Ln('M24 4v40M7 14l34 20M41 14L7 34', '#7db4ff', 5),
  barfa: P('M4 8h40v24H24L12 44V32H4z', '#5cc98f') + O(15, 20, 3, '#0e4a30') + O(24, 20, 3, '#0e4a30') + O(33, 20, 3, '#0e4a30'),
  metal: P('M8 30Q8 8 26 8t16 24v6H30l-4-8z', '#ffd23c') + P('M8 20h18v8H8z', '#221a2c'),
  combo: O(10, 36, 6, '#ff4f79') + O(24, 24, 6, '#ffd23c') + O(38, 12, 6, '#5be08a') + Ln('M14 32l6-5M28 20l6-5', '#fff', 3),
  trot: P('M28 3L9 28h13l-4 18 21-27H25z', '#22b5c9'),
  wapp: P('M14 3h20v42H14z', '#fff') + P('M17 9h14v10H17zM17 23h14v10H17z', '#5cc98f'),
  viral: SIMB_inima('#ff8ab0'), verde: O(24, 24, 18, '#5be08a') + O(24, 24, 9, '#c9ffdb'),
  luni: P('M6 8h36v34H6z', '#fff') + P('M6 8h36v10H6z', '#c2222f') + T(24, 36, 17, '#221a2c', 'L'),
  paza: P('M24 4l17 6q2 24-17 34Q5 34 7 10z', '#ffd23c') + Ln('M16 24l6 7 11-14', '#221a2c', 5),
  ritual: O(15, 35, 8, '#ff8ab0') + O(35, 31, 8, '#ff8ab0') + Ln('M22 35V9l19-4v26', '#ff8ab0', 4),
  ochi: P('M3 24Q24 2 45 24 24 46 3 24z', '#fff2d0') + O(24, 24, 10, '#3f8f6b') + O(24, 24, 5, '#221a2c') + O(21, 21, 2, '#fff'),
  teava: P('M4 10h24v12H4z', '#8a9a98') + P('M26 6h7v20h-7z', '#5a6866') + P('M36 26q9 11 0 17-9-6 0-17zM22 28q8 9 0 15-8-6 0-15z', '#4ab0dc') + Ln('M36 12l8-4M37 18h8', '#4ab0dc', 4),
  sacose: P('M10 16h28l4 28H6z', '#e9dcc0') + P('M9 24h30l1 8H8z', '#c2222f') + Ln('M17 16q0-11 7-11t7 11', '#3566b8', 4),
  oala: P('M8 20h32v16q0 6-6 6H14q-6 0-6-6z', '#d2561f') + P('M5 15h38v6H5z', '#ff9a5a') + Ln('M18 11q-4-4 0-8M30 11q-4-4 0-8', '#fff', 3),
  radio: P('M5 16h38v26H5z', '#a8643a') + O(17, 29, 8, '#221a2c') + P('M28 21h11v6H28z', '#ffe08a') + Ln('M34 16L43 4', '#dfe6f2', 3),
  rezerva: P('M7 16h34l3 28H4z', '#3fae75') + P('M15 24h18l2 20H13z', '#ffd23c') + Ln('M16 16q0-11 8-11t8 11', '#e9dcc0', 4),
  comisia: O(12, 16, 7, '#f0b48c') + O(36, 16, 7, '#f0b48c') + O(24, 13, 8, '#f0b48c') + P('M3 42q0-18 9-18h24q9 0 9 18z', '#8a49b8'),
  incuiat: P('M8 20h32v24H8z', '#ffd23c') + Ln('M15 20v-6q0-9 9-9t9 9v6', '#dfe6f2', 5) + O(24, 31, 4, '#221a2c'),
  totblocul: P('M10 4h28v40H10z', '#b7aec6') + [0, 1, 2].map(r => P(`M15 ${9 + r * 12}h7v7h-7zM26 ${9 + r * 12}h7v7h-7z`, '#ffb020')).join(''),
  fudul: P('M4 16h40l-5 16q-12 4-15-8-3 12-15 8z', '#221a2c') + Ln('M10 20l5 7M29 20l5 7', '#fff', 3)
};
function SIMB_inima(c) { return `<path d="M24 43L7 26Q-1 12 11 7q9-2 13 7 4-9 13-7 12 5 4 19z" fill="${c}"/>`; }
const simb = id => svg(48, 48, SIMB[id] || '', 'class="s"');

/* ---------- Decoruri ---------- */
const cerBlocuri = `<path d="M0 0h1200v600H0z" fill="url(#cer)"/><circle cx="930" cy="210" r="86" fill="#fff0b8"/><path d="M0 330h90V210h150v80h90V170h130v170h120V240h170v90h110V190h140v120h200v290H0z" fill="#e8768a"/><path d="M0 420h160V300h170v90h120V330h200v80h140V290h150v110h260v200H0z" fill="#a94a7d"/>`;
const cerDef = '<defs><linearGradient id="cer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a6b"/><stop offset=".6" stop-color="#ffc07a"/></linearGradient></defs>';
function casaScarii(et) {
  const pete = Array.from({ length: 90 }, (_, i) => `<path d="M${(i * 137) % 1200} ${486 + (i * 53) % 112}l9 -3 5 6 -8 4z" fill="${['#f5dcc0', '#8f3a34', '#e59a7a'][i % 3]}"/>`).join('');
  return svg(1200, 600, `${cerDef}<path d="M0 0h1200v600H0z" fill="#f3dfb4"/><path d="M0 0h1200v40H0z" fill="#e0c68e"/>
<g transform="translate(0 62)"><g transform="translate(90 50) scale(.21 .3)">${cerBlocuri}</g><path d="M84 44h264v192H84zM96 56v168h114V56zM222 56v168h114V56z" fill="#fff" fill-rule="evenodd"/><path d="M78 232h276v14H78z" fill="#c9ab72"/>
<path d="M124 232q-4-34 14-52 2 22 4 30 10-22 22-22-2 28-18 44z" fill="#3f9b63"/><path d="M118 212h42l-6 24h-30z" fill="#c2512e"/></g>
<path d="M0 312h1200v162H0z" fill="#26998f"/><path d="M0 312h1200v9H0z" fill="#0f5f5a"/><path d="M0 440h1200v34H0z" fill="#1b7a73"/>
<g transform="translate(0 44)"><path d="M150 284h210v116H150z" fill="#c8cbd6"/>${[0, 1, 2, 3].map(x => [0, 1, 2].map(y => `<path d="M${156 + x * 51} ${290 + y * 36}h46v31h-46z" fill="${(x + y) % 4 == 3 ? '#8d92a3' : '#a7acbd'}"/><path d="M${162 + x * 51} ${296 + y * 36}h34v4h-34z" fill="#4d5163"/>`).join('')).join('')}<path d="M262 296l30-12 8 18-30 10z" fill="#fff"/></g>
<path d="M470 196h170v278H470z" fill="#7b7687"/><path d="M482 208h146v266H482z" fill="#d9822b"/><path d="M553 208h4v266h-4z" fill="#8a4a10"/><path d="M506 236h32v84h-32zM572 236h32v84h-32z" fill="#fff0b8"/><path d="M656 330h24v44h-24z" fill="#c8cbd6"/><circle cx="668" cy="352" r="7" fill="#ff4f3c"/>
<text x="555" y="182" text-anchor="middle" font-family="Bungee,Impact,sans-serif" font-size="34" fill="#b3402c">${et}</text>
<path d="M730 0v352H1200" fill="none" stroke="#ffcf24" stroke-width="13"/><path d="M730 246h56v52h-56z" fill="#e6e1ea"/><path d="M738 254h40v14h-40z" fill="#4d5163"/>
<path d="M790 176h128v74h-128z" fill="#fff"/><text x="854" y="208" text-anchor="middle" font-size="17" font-weight="800" font-family="Rubik,sans-serif" fill="#c2222f">NU TRÂNTIȚI</text><text x="854" y="232" text-anchor="middle" font-size="17" font-weight="800" font-family="Rubik,sans-serif" fill="#c2222f">UȘA!!!</text>
<path d="M1200 474H960v-38h50v-38h50v-38h50v-38h50v-38h40z" fill="#c9705a"/><path d="M960 436h50v8h-50zM1010 398h50v8h-50zM1060 360h50v8h-50zM1110 322h50v8h-50z" fill="#f0a88c"/><path d="M950 330L1190 150M970 316v120M1020 280v118M1070 242v118M1120 204v118" stroke="#3b2f4a" stroke-width="9" fill="none"/>
<path d="M0 474h1200v126H0z" fill="#cf6f58"/><path d="M0 474h1200v10H0z" fill="#8f3a34"/>${pete}<path d="M400 0v144" stroke="#3b2f4a" stroke-width="5"/><circle cx="400" cy="158" r="17" fill="#fffbe0"/><circle cx="400" cy="158" r="44" fill="#fff6b055"/>`, 'preserveAspectRatio="xMidYMax slice"');
}
const terasa = () => svg(1200, 600, `${cerDef}${cerBlocuri}<path d="M0 440h1200v160H0z" fill="#6b4a72"/><path d="M0 424h1200v26H0z" fill="#8f6590"/><path d="M0 450h1200v9H0z" fill="#4b3058"/>
<path d="M180 220h170v220H180z" fill="#7d5580"/><path d="M168 206h194v20H168z" fill="#9c70a0"/><path d="M230 290h70v150h-70z" fill="#4b3058"/><path d="M300 220h50v220h-50z" fill="#0002"/><path d="M700 440V200M660 220h80M668 246h64M676 272h48" stroke="#4b3058" stroke-width="8"/><path d="M350 270Q540 330 700 210" stroke="#4b3058" stroke-width="4" fill="none"/><path d="M430 296l44 6-4 58-46-6zM500 302l40-2 6 40-44 4zM576 286l34-10 14 62-38 6z" fill="#fff"/><path d="M500 302l40-2 6 40-44 4z" fill="#ffd23c"/>`, 'preserveAspectRatio="xMidYMax slice"');

// Fațada de pe ecranul de titlu
function blocTitlu() {
  let s = `${cerDef}${cerBlocuri}<path d="M640 40h470v560H640z" fill="#c9b8c4"/><path d="M1040 40h70v560h-70z" fill="#9c86a0"/><path d="M628 22h494v24H628z" fill="#8a7092"/>`;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
    const x = 662 + c * 76, y = 62 + r * 76, k = (r * 7 + c * 3) % 6, l = (r * 5 + c * 11) % 3;
    s += `<path d="M${x} ${y}h58v46h-58z" fill="${l ? '#ffe27a' : '#5b3f6b'}"/><path d="M${x + 27} ${y}h4v46h-4z" fill="#fff"/>`;
    if (k == 1) s += `<path d="M${x - 5} ${y + 24}h68v32h-68z" fill="#4f9fb5"/><path d="M${x - 5} ${y + 24}h68v6h-68z" fill="#8fd6e4"/>`;
    if (k == 2) s += `<path d="M${x - 5} ${y + 28}h68" stroke="#4b3058" stroke-width="3"/><path d="M${x} ${y + 28}h14v20h-14z" fill="#ff4f79"/><path d="M${x + 18} ${y + 28}h16v14h-16z" fill="#fff"/><path d="M${x + 38} ${y + 28}h12v24h-12z" fill="#3566b8"/>`;
    if (k == 3) s += `<ellipse cx="${x + 62}" cy="${y + 34}" rx="9" ry="13" transform="rotate(-25 ${x + 62} ${y + 34})" fill="#fff"/><circle cx="${x + 56}" cy="${y + 36}" r="3" fill="#4b3058"/>`;
    if (k == 4) s += `<path d="M${x + 14} ${y + 48}h34v16h-34z" fill="#fff"/><circle cx="${x + 30}" cy="${y + 56}" r="6" fill="#8a7092"/>`;
    if (k == 5) s += `<path d="M${x + 6} ${y + 46}q0-14 10-18t12 18zM${x + 30} ${y + 46}q2-22 12-20t8 20z" fill="#3f9b63"/><path d="M${x} ${y + 44}h58v8h-58z" fill="#c2512e"/>`;
  }
  s += `<path d="M1026 22V596M1026 180H640M1026 410H640" stroke="#ffcf24" stroke-width="8" fill="none"/><path d="M0 560h1200v40H0z" fill="#54305e"/><path d="M0 556h1200v8H0z" fill="#7d4a80"/><path d="M820 500h110v62H820z" fill="#4b3058"/><path d="M806 484h138v18H806z" fill="#ff4f79"/><path d="M832 510h40v52h-40zM878 510h40v52h-40z" fill="#8fd6e4"/><circle cx="875" cy="462" r="20" fill="#ffd23c"/><text x="875" y="472" font-family="Bungee,Impact,sans-serif" font-size="30" text-anchor="middle" fill="#4b3058">B</text>`;
  return svg(1200, 600, s, 'preserveAspectRatio="xMaxYMax slice"');
}
const nonstop = () => svg(1200, 600, `<path d="M0 0h1200v600H0z" fill="#54305e"/><path d="M0 90h1200v400H0z" fill="#ffe08a"/><path d="M120 40h960v96H120z" fill="#0f8f9f"/><text x="600" y="112" text-anchor="middle" font-family="Bungee,Impact,sans-serif" font-size="62" fill="#fff">NON-STOP „LA VALI”</text>${[190, 300, 410].map((y, r) => `<path d="M40 ${y + 60}h1120v12H40z" fill="#a86c2c"/>` + Array.from({ length: 26 }, (_, i) => { const c = ['#c2222f', '#3f8f6b', '#3566b8', '#ff8a3c', '#fff', '#8a49b8'][(i * 5 + r * 2) % 6], h = 30 + (i * 17 + r * 9) % 26; return `<path d="M${52 + i * 43} ${y + 60 - h}h30v${h}h-30z" fill="${c}"/><path d="M${52 + i * 43} ${y + 66 - h / 1.4}h30v9h-30z" fill="#0002"/>`; }).join('')).join('')}<path d="M0 490h1200v110H0z" fill="#c2512e"/><path d="M0 484h1200v14H0z" fill="#ff8a66"/>`, 'preserveAspectRatio="xMidYMid slice"');
const banca = () => svg(1200, 600, `${cerDef}${cerBlocuri}<path d="M0 470h1200v130H0z" fill="#4c7f4e"/><path d="M0 500h1200v100H0z" fill="#8f6590"/><path d="M120 60h30v420h-30z" fill="#6b4226"/><circle cx="135" cy="110" r="130" fill="#3f8f57"/><circle cx="230" cy="60" r="90" fill="#57a86a"/><path d="M960 180h14v320h-14z" fill="#3b2f4a"/><path d="M930 150h74l-12 34h-50z" fill="#fff0b8"/><path d="M880 500l70-320h40l80 320z" fill="#fff0b833"/>
<path d="M390 350h440v28H390zM390 392h440v28H390zM370 440h480v26H370z" fill="#d9713c"/><path d="M390 372h440v6H390zM390 414h440v6H390zM370 458h480v8H370z" fill="#a34a1f"/><path d="M430 340h16v210h-16zM774 340h16v210h-16z" fill="#3b2f4a"/><path d="M650 420q4-24 24-24t26 24v18h-50z" fill="#ff9a3c"/><path d="M654 404l2-16 12 8zM682 396l12-8 2 16z" fill="#ff9a3c"/><path d="M700 438q24 0 20-26" stroke="#ff9a3c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M664 412h6M680 412h6" stroke="#3b2f4a" stroke-width="3"/>`, 'preserveAspectRatio="xMidYMax slice"');
