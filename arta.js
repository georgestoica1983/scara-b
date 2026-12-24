// Scara B — imaginile pictate ale jocului (dosarul img) și cum se decupează din ele
const CARTI_ATLAS = ["palma", "fereala", "geanta", "expres", "claxon", "ghiont", "douapalme", "umbrela", "cot", "dreapta", "trotuar", "scurtatura", "cafea", "barfa", "recenzie", "nusunt", "usa", "colet", "traseu", "nervi", "varf", "whatsapp", "zvon", "bacsis", "trecere", "dubla", "casca", "energizant", "geam", "lumina", "cartofi", "scandal", "lejer", "verde", "zece", "viral", "trotineta", "var", "fragil", "luni", "zacusca", "oboseala", "rigips", "intretinere", "amenda"];
const OBIECTE_ATLAS = ["o_ghena", "o_covrig", "o_batator", "o_zacusca", "o_carpeta", "o_ness", "o_mileu", "o_peste", "o_papuci", "o_punga", "o_abonament", "o_umbrelam", "o_seminte", "o_telefon", "o_interfon", "o_cutieata", "o_fidelitate", "p_tuica", "p_socata", "p_ness", "p_bors", "p_spray", "p_limonada", "p_colonie", "i_lupta", "i_elita", "i_popas", "i_magazin", "i_eveniment", "i_comoara", "i_atac", "i_bloc", "i_intarire", "i_slabire", "i_carti", "i_somn", "i_lei", "i_inima", "i_pachet", "i_sunet", "i_mut", "i_nervi", "i_reflexe", "i_expus", "i_molesit", "i_racit", "i_barfa", "i_metal", "i_combo", "i_trot", "i_wapp", "i_viral", "i_verde", "i_luni", "i_paza", "i_ritual", "i_fudul", "w_f0", "w_f1", "w_f2", "w_f3", "w_f4", "w_f5"];
const CC = 7, RC = Math.ceil(CARTI_ATLAS.length / CC), CO = 10, RO = Math.ceil(OBIECTE_ATLAS.length / CO);
const poz = (i, c, r) => `background-size:${c * 100}% ${r * 100}%;background-position:${(i % c) / (c - 1) * 100}% ${Math.floor(i / c) / (r - 1) * 100}%`;
const artaCarte = id => `<i class="ac" style="${poz(CARTI_ATLAS.indexOf(id), CC, RC)}"></i>`;
const ob = (k, cls = '') => `<i class="ob ${cls}" style="${poz(OBIECTE_ATLAS.indexOf(k), CO, RO)}"></i>`;
const obiect = id => ob('o_' + id), simb = id => ob('i_' + id, 's'), svgPot = id => ob('p_' + id);
// personaje: img/<nume>.webp așteaptă, _a atacă, _l lovit
const PERS = ['radu', 'tanti', 'parcagiu', 'bormasina', 'controlor', 'costel', 'smecher', 'admin', 'maidanez', 'porumbel', 'tantar', 'lift', 'antena'];
const poza = (k, s = '') => `<img class="p${s}" src="img/${k}${s}.webp" alt="" draggable="false">`;
const SPR = Object.fromEntries(PERS.map(k => [k, `<span class="sp ${k}">${poza(k)}</span>`]));
const luptator = k => `<span class="sp ${k}">${poza(k)}${poza(k, '_a')}${poza(k, '_l')}</span>`;
const decor = (k, extra = '') => `<i class="bgi ${k}" style="background-image:url(img/d_${k}.webp)"></i>${extra}<i class="praf"></i>`;
const casaScarii = () => decor('scara', '<i class="bec"></i>'), terasa = () => decor('terasa'), nonstop = () => decor('nonstop'), banca = () => decor('banca'), blocTitlu = () => decor('titlu');
