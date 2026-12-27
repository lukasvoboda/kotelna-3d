// Ovládání modelu: čísla dílů, detail s fotkou, postupy, navigace. Texty bere z mapa.js (PRVKY, POSTUPY).
import { THREE, OrbitControls, renderer, scene, canvas, V, W, $, klik, PAKY, KNOFLIKY, KOLEBKY, DLAZDICE, SIRKA, zdi, prava, plyn, zaZdi, darling, levaPlus, neon, neonSvit, lampa, obloha, zadni, bocni, svitidlo, displej, SCENKY, REZIMY, rezim, zastrcka, PSI, dech, RURY } from './scena.js';

const cam = new THREE.PerspectiveCamera(38, 1, .03, 40), ctl = new OrbitControls(cam, canvas);
ctl.enableDamping = true; ctl.dampingFactor = .13; ctl.rotateSpeed = .55; ctl.minDistance = .22; ctl.maxDistance = 14; ctl.maxPolarAngle = Math.PI * .53; ctl.minAzimuthAngle = -1.75; ctl.maxAzimuthAngle = 1.75; // zezadu není nic vidět
const klid = matchMedia('(prefers-reduced-motion:reduce)'), uzky = () => innerWidth <= 700;
const POHLEDY = {
  cela: ['Celá kotelna', [3.5, 4.6, 9.2], [.8, 1.36, 1.5], innerWidth < innerHeight ? 7.6 : 5.6], rozvody: ['Rozvody', [1.2, 1.95, 2.35], [1.0, 1.62, .05], 1.75], bojler: ['Bojler a filtr', [2.15, 2.25, 2.2], [.25, 2.0, .35], 1.6],
  rojek: ['Kotel Rojek', [2.2, 1.55, 2.0], [.8, .72, .65], 1.35], plyn: ['Plynový kotel', [3.35, 1.75, 2.5], [2.98, 1.6, .2], 1.0], darling: ['Darling', [-.35, 1.6, 5.7], [-1.05, .66, 3.68], 1.15], schody: ['Schody a pejsci', [-.75, 2.15, 4.25], [1.45, 1.12, 2.85], 2.3]
};
const TABULE = [[2.35, 1.95, 3.12], [.03, 1.76, 3.12], 2.45];
const EXTRA = { S0: 'Schody a podesta', P1: 'Pejsek s obojkem', P2: 'Černý pejsek na dece', N0: 'Neon Kotelna U Bočků', B0: 'Bojler', I0: 'Plynový kotel Immergas' };
const PR = Object.fromEntries(PRVKY.map(p => [p.id, p])), nazev = id => PR[id]?.nazev ?? EXTRA[id] ?? id;

// ---------- místa dílů ----------
const DILY = {}; for (const g of klik) (DILY[g.userData.id] ??= []).push(g);
scene.updateMatrixWorld(true);
const BOX = {}; for (const id in DILY) { BOX[id] = new THREE.Box3(); for (const g of DILY[id]) BOX[id].union(new THREE.Box3().setFromObject(g)); }
const KOTVA = { G3: V(2.05, 2.7, .14), G4: W(1262, 952, .155), G5: W(1262, 934, .115), H6: V(.27, .6, .14) };
const VENTIL = V(.1, .1, .1), J8 = V(-1.5, 1.28, 3.17);
const STRED = {}; for (const id in BOX) STRED[id] = KOTVA[id] ?? (PAKY[id] ? DILY[id][0].getWorldPosition(V(0, 0, 0)) : BOX[id].getCenter(V(0, 0, 0)));
STRED.J8 = J8; for (const id of ['F2', 'F3']) { STRED[id] = KNOFLIKY[id].getWorldPosition(V(0, 0, 0)); BOX[id] = new THREE.Box3().setFromCenterAndSize(STRED[id], VENTIL.clone().multiplyScalar(.75)); } for (const id in PAKY) BOX[id] = new THREE.Box3().setFromCenterAndSize(STRED[id], VENTIL);
// kam dát číslo, aby nezakrylo to, co má být vidět
const POPIS = { F2: [0, .045], F4: [0, .045], F3: [0, .045], I2: [-.095, .03], I3: [0, .042], I4: [0, -.026], I5: [0, -.026], C5: [0, .06], H3: [0, .06], J3: [0, .075], H11: [0, .05], B6: [0, .05], B1: [0, .05], F1: [0, .09], J8: [0, .1] };
// velká tělesa, která mohou číslo zakrýt
const ZAKRYV = []; scene.traverse(o => { if (!o.isMesh || !o.castShadow || o.geometry.type === 'TubeGeometry') return; const s = new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).toArray().sort((a, b) => b - a); if (s[1] > .13) ZAKRYV.push(o); });
const patri = o => { for (; o; o = o.parent) if (o.userData.id) return o.userData.id; };
const vidno = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const ray = new THREE.Raycaster();
function zakryto(p, id, z = cam.position) { const s = p.clone().sub(z), d = s.length(); ray.set(z, s.normalize()); ray.far = Math.max(.01, d - .05); const h = ray.intersectObjects(ZAKRYV, false).some(h => vidno(h.object) && patri(h.object) !== id && !(patri(h.object) === 'H1' && /^H1[1-5]$/.test(id) && z.x > p.x)); ray.far = Infinity; return h; }

// ---------- kamera ----------
let navrat = null, pohled = '', cisla = true, let0 = null, kresli = true, ustalit = 0, posun = [0, 0], posunCil = [0, 0], po = null;
function posunCilovy() { const o = !$('panel').hidden; posunCil = !o ? [0, 0] : uzky() ? [0, $('panel').offsetHeight / 2 - 20] : [$('panel').offsetWidth / 2 + 8, 0]; }
function nastavPosun() { const [x, y] = posun; if (x || y) cam.setViewOffset(innerWidth, innerHeight, x, y, innerWidth, innerHeight); else cam.clearViewOffset(); }
const volno = () => { const o = !$('panel').hidden; return [(innerWidth - (o && !uzky() ? $('panel').offsetWidth + 16 : 0)) / innerHeight, (innerHeight - (o && uzky() ? $('panel').offsetHeight : 0)) / innerHeight]; };
function kamera([p, c, s]) { // na úzké obrazovce couvne, aby se vešla celá šířka
  const c3 = V(...c), sm = V(...p).sub(c3), tg = Math.tan(cam.fov * Math.PI / 360), [a] = volno();
  return [c3.clone().add(sm.setLength(Math.max(sm.length(), s * (a < 1 ? .8 : 1) / 2 / tg / Math.min(a, 1.6) * 1.02 + .3))), c3];
}
function let_([p, c], hned, hotovo) {
  posunCilovy(); po = hotovo;
  if (hned || klid.matches) { cam.position.copy(p); ctl.target.copy(c); posun = [...posunCil]; nastavPosun(); ctl.update(); let0 = null; po = null; hotovo?.(); }
  else { const d = cam.position.distanceTo(p); let0 = { t: performance.now(), T: 700 + Math.min(900, d * 260), p0: cam.position.clone(), c0: ctl.target.clone(), o0: [...posun], p, c }; }
  zmena();
}
const zmena = () => { kresli = true; ustalit = performance.now(); };
function naPohled(k, hned) { pohled = k; nav(); let_(kamera(k === 'tabule' ? TABULE : POHLEDY[k].slice(1)), hned); }
// kam se postavit, aby byl díl vidět: nejmíň zakrytý z několika směrů
const SMERY = [[.12, .1, 1], [.5, .22, .85], [-.45, .18, .9], [.95, .22, .3], [1, .15, -.05], [-.95, .25, .3], [.3, .65, .7], [-.2, -.25, 1], [.35, -.2, .9], [-.75, .38, .55]];
const VYCHOZI = { A: 3, B1: 4, B6: 4, H1: 3, H8: 5, H11: 3, H12: 3, H13: 3, H14: 3, H15: 3, P1: 5, P2: 5, S0: 5, N0: 0, G3: 2, J6: 9, J7: 1, J2: 1, J9: 6 };
function zaber(ids) {
  const b = new THREE.Box3(); ids.forEach(i => { const q = KOTVA[i] ? new THREE.Box3().setFromCenterAndSize(KOTVA[i], V(.12, .12, .12)) : BOX[i]; b.union(q); });
  const c = b.getCenter(V(0, 0, 0)), r = b.getSize(V(0, 0, 0)).length() / 2, [a, h] = volno(), tg = Math.tan(cam.fov * Math.PI / 360), d = Math.max(ids.length > 1 ? .75 : .5, (r + .06) / tg / Math.min(a, h, 1) * .92);
  const prv = VYCHOZI[ids[0]] ?? VYCHOZI[ids[0][0]] ?? 0; let nej = null; const cile = ids.flatMap(i => { const q = BOX[i].getSize(V(0, 0, 0)).multiplyScalar(.3); return KOTVA[i] ? [[i, STRED[i]]] : [[i, STRED[i]], [i, STRED[i].clone().add(V(q.x, q.y, 0))], [i, STRED[i].clone().sub(V(q.x, q.y, 0))]]; });
  const stav = [darling.visible, prava.visible, ...LEVA.map(o => o.visible), ...ZADNI.map(o => o.visible)];
  SMERY.forEach((s, i) => { for (const m of [1, .72]) { const p = c.clone().add(V(...s).setLength(d * m)); if (p.y < .12) continue; schovej(p, c); let v = cile.filter(([id, q]) => zakryto(q, id, p)).length * 3 + (i === prv ? 0 : 1 + i * .05) + (m < 1 ? .6 : 0); if (!nej || v < nej.v) nej = { v, p }; } });
  [darling, prava, ...LEVA, ...ZADNI].forEach((o, i) => o.visible = stav[i]);
  return [nej.p, c];
}

// stěna, která by při otáčení stála mezi okem a kotelnou, se schová
const ZADNI = [zdi.children[0]], LEVA = [...zdi.children.slice(1, 7), levaPlus];
function schovej(p, c) {
  prava.visible = p.x < SIRKA && c.x < SIRKA + .3; const l = !(p.x < 0 && c.x > -.05) && !(p.x > 0 && c.x < -.3), z = !(p.z < 0 && c.z > -.12);
  darling.visible = !(p.x < 0 && c.x > -.05); LEVA.forEach(o => o.visible = l); ZADNI.forEach(o => o.visible = z);
}

// ---------- horní a dolní ovládání ----------
function nav() { $('rezim').hidden = pohled !== 'plyn'; $('nav').innerHTML = `<button data-postupy="1" class="hl" aria-pressed="${pohled === 'tabule'}">Postupy</button><button data-okruh="topeni" aria-pressed="${pohled === 'okruhy'}">Topení a voda</button>` + Object.entries(POHLEDY).map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === pohled}">${v[0]}</button>`).join(''); }
let noc = false; const DEN = [[lampa, lampa.intensity, .06], [obloha, .6, .3], [zadni, 1.5, .05], [bocni, .8, .05], [neonSvit[0], .35, 3.2], [neonSvit[1], .3, 3.2]];
function svetla() { for (const [l, d, k] of DEN) l.intensity = d * (noc ? k : 1); scene.environmentIntensity = noc ? .05 : .3; svitidlo.emissiveIntensity = noc ? 0 : 1.3; svitidlo.color.set(noc ? '#8b8f94' : '#fffdf4'); displej.emissiveIntensity = noc ? 1 : .75; neon.userData.zar.material.opacity = noc ? 1 : .85; scene.background.set(noc ? '#0c0f12' : '#2a3136'); }
$('nav').onclick = e => { const b = e.target.closest('button'); if (!b) return; zavri(true); if (b.dataset.okruh) okruhy(b.dataset.okruh); else if (b.dataset.postupy) { naPohled('tabule'); if (uzky()) seznam(); } else naPohled(b.dataset.k); const f = $('nav').querySelector('[aria-pressed=true]'); f?.focus({ preventScroll: true }); f?.scrollIntoView({ block: 'nearest', inline: 'center' }); };
$('rezim').onclick = e => zvolRezim(e);
$('cisla').onclick = () => { cisla = !cisla; $('cisla').setAttribute('aria-pressed', cisla); zmena(); };
$('noc').onclick = () => { noc = !noc; $('noc').setAttribute('aria-pressed', noc); svetla(); zmena(); };
ctl.addEventListener('start', () => { kolo = null; volne(); }); ctl.addEventListener('change', zmena);

// ---------- pohyb ----------
// Bod modelu pod myší nebo prstem. Kolem něj se otáčí a k němu se přibližuje.
function podKurzorem(x, y) {
  namir(x, y); for (const h of ray.intersectObjects(scene.children.filter(o => !RAMY.includes(o)), true)) if (vidno(h.object) && h.object.material.colorWrite !== false) return h.point;
}
// osa otáčení se přesune do hloubky daného bodu, pohled se tím nezmění
function osaDo(p) { const f = cam.getWorldDirection(V(0, 0, 0)), h = p.clone().sub(cam.position).dot(f); if (h > .1) ctl.target.copy(cam.position).addScaledVector(f, THREE.MathUtils.clamp(h, ctl.minDistance + .02, ctl.maxDistance - .5)); }
const volne = () => { const f = po; let0 = null; po = null; navrat = null; f?.(); if (pohled) { pohled = ''; nav(); } };
// posun celé kamery, drží se u domu
const MEZE = new THREE.Box3(V(-2.2, 0, -.2), V(3.6, 3.3, 5));
function posunO(v) { const c = ctl.target.clone().add(v); MEZE.clampPoint(c, c); v.copy(c).sub(ctl.target); ctl.target.add(v); cam.position.add(v); }
function priblizK(p, f) { // celý pohled se zvětší kolem bodu p, takže p zůstane pod kurzorem
  const d = cam.position.distanceTo(p), g = THREE.MathUtils.clamp(d * f, .28, 13) / d, n = p.clone().add(cam.position.clone().sub(p).multiplyScalar(g)); if (n.y < .12 || n.z < .06) return;
  cam.position.copy(n); ctl.target.sub(p).multiplyScalar(g).add(p); const o = ctl.target.distanceTo(cam.position); if (o < ctl.minDistance + .02 || o > ctl.maxDistance - .1) osaDo(p);
}
let kolo = null; // rozjetý zoom kolečkem nebo dvěma prsty na touchpadu
addEventListener('wheel', e => {
  if (e.target !== canvas) return; e.preventDefault(); e.stopImmediatePropagation(); volne();
  const t = performance.now(), px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1), k = THREE.MathUtils.clamp(px, -160, 160) * (e.ctrlKey ? .012 : .0024);
  if (!kolo || t - kolo.t > 350 || Math.hypot(e.clientX - kolo.x, e.clientY - kolo.y) > 14) kolo = { x: e.clientX, y: e.clientY, z: 0, p: podKurzorem(e.clientX, e.clientY) ?? ctl.target.clone() };
  kolo.t = t; kolo.z += k; zmena();
}, { passive: false, capture: true });
let drzi = null; const SMER = { nahoru: [0, 1], dolu: [0, -1], vlevo: [-1, 0], vpravo: [1, 0] };
function pohni(co, dt) {
  if (co === 'domu') return naPohled('cela'); volne(); const d = cam.position.distanceTo(ctl.target), q = SMER[co];
  if (q) posunO(V(1, 0, 0).applyQuaternion(cam.quaternion).multiplyScalar(q[0]).add(V(0, q[1], 0)).multiplyScalar(dt * Math.max(.3, d * .55)));
  else if (co === 'tocvlevo' || co === 'tocvpravo') cam.position.sub(ctl.target).applyAxisAngle(V(0, 1, 0), (co === 'tocvlevo' ? 1 : -1) * dt * 1.2).add(ctl.target);
  else priblizK(ctl.target.clone(), Math.exp((co === 'bliz' ? -1 : 1) * dt * 1.3));
  zmena();
}
const zmackni = co => { if (co === 'domu') pohni(co); else drzi = { co, t: performance.now(), min: performance.now() + 220 }; };
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) { zmackni(b.dataset.m); b.setPointerCapture(e.pointerId); } });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('pad').addEventListener(t, () => { if (drzi) drzi.konec = true; });
$('pad').addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); if (b) pohni(b.dataset.m, .25); } });
const KLAV = { ArrowUp: 'nahoru', ArrowDown: 'dolu', ArrowLeft: 'vlevo', ArrowRight: 'vpravo', w: 'nahoru', s: 'dolu', a: 'vlevo', d: 'vpravo', q: 'tocvlevo', e: 'tocvpravo', '+': 'bliz', '=': 'bliz', '-': 'dal', Home: 'domu' };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('velka').hidden) $('velka').click(); else zavri(); return; } const k = KLAV[e.key] ?? KLAV[e.key.toLowerCase()]; if (!k || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('#panel, #velka')) return; e.preventDefault(); if (!e.repeat) zmackni(k); });
addEventListener('keyup', () => { if (drzi) drzi.konec = true; }); addEventListener('blur', () => { drzi = null; });
// co dělá tažení jedním prstem nebo levým tlačítkem
$('ruka').onclick = () => { const p = $('ruka').getAttribute('aria-pressed') !== 'true'; $('ruka').setAttribute('aria-pressed', p); ctl.mouseButtons.LEFT = p ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.touches.ONE = p ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; canvas.classList.toggle('ruka', p); };
// dvojklik na místo: přiletět k němu
let klepl = null;
function dvojklik(x, y) {
  const p = podKurzorem(x, y); if (!p) return; const s = cam.position.clone().sub(p), d = s.length(), n = p.clone().add(s.setLength(Math.max(.45, d * .45))); pohled = ''; nav(); navrat = null; let_([n, p]);
}

// ---------- páčky ----------
const FOTO = Object.fromEntries(Object.entries(PAKY).map(([id, q]) => [id, q.userData.uhel])); let toci = [];
const dej_ = (id, u) => { PAKY[id].userData.uhel = u; PAKY[id].rotation.z = -u * Math.PI / 180; };
// kontrolka F4 svítí červeně, dokud je zapnutý přepínač F2
const kontrolka = new THREE.Mesh(new THREE.SphereGeometry(.009, 20, 12), new THREE.MeshBasicMaterial({ color: '#ff2a1a' })); kontrolka.position.copy(STRED.F4); kontrolka.position.z = BOX.F4.max.z; kontrolka.visible = false; kontrolka.raycast = () => {}; scene.add(kontrolka);
// kolébky I4 a I5: 1 = obě na Z (plyn ohřívá vodu), 0 = obě obráceně
const kolebky = z => { KOLEBKY.I4.rotation.y = -.22 * z; KOLEBKY.I5.rotation.y = .22 * z; };
// stav všeho, co se v postupech přepíná: přepínače F2 a F3 (0/1), vypínače I4 a I5 (1 = na Z), zástrčka Darlingu, režim plynového kotle
const ZAKLAD = { f2: 0, f3: 0, vyp: 1, zas: 0, rez: 'zima' }, CLEN = { F2: 'f2', F3: 'f3', I4: 'vyp', I5: 'vyp', J8: 'zas', I2: 'rez' };
const NASTAV = { f2: v => { KNOFLIKY.F2.rotation.z = -v * 35 * Math.PI / 180; kontrolka.visible = v > .9; }, f3: v => { KNOFLIKY.F3.rotation.z = -v * Math.PI / 6; }, vyp: v => kolebky(v * 2 - 1), zas: zastrcka, rez: v => { rezim(v); rezimy(); } };
let stav = { ...ZAKLAD }, scenka = null;
const dejStav = s => { stav = { ...s }; for (const k in NASTAV) NASTAV[k](s[k]); };
function uklid() { if (scenka) { scenka.s.f(null); scenka = null; } toci = []; }
function hraj(nazev) { const s = SCENKY[nazev]; uklid(); if (klid.matches) { scenka = { s }; s.f(s.klid); } else scenka = { s, t0: performance.now() + 200 }; renderer.shadowMap.needsUpdate = true; zmena(); }
// všechno nastavit tak, jak to má být před krokem k
function stavPred(p, k) {
  uklid(); const s = { ...FOTO, ...p.start }, z = { ...ZAKLAD, ...p.stav };
  for (const q of p.kroky.slice(0, k)) { Object.assign(s, q.pol); for (const c in ZAKLAD) if (q[c] !== undefined) z[c] = q[c]; }
  for (const id in PAKY) dej_(id, s[id]); dejStav(z); renderer.shadowMap.needsUpdate = true;
}
const hybe = q => !!(q.pol || q.anim || Object.keys(ZAKLAD).some(c => q[c] !== undefined));
// přehrát, co se v kroku děje: páčky, přepínače, zásuvka, čištění
function otoc(q) {
  if (q.anim) hraj(q.anim); const t = performance.now() + 250;
  toci = Object.entries(q.pol || {}).map(([id, b]) => { const a = PAKY[id].userData.uhel; return { t, a, r: ((b - a + 540) % 360) - 180, f: u => dej_(id, u), b }; });
  for (const c in ZAKLAD) if (q[c] !== undefined && q[c] !== stav[c]) { const a = stav[c], b = q[c]; stav[c] = b; toci.push(c === 'rez' ? { t, a: 0, r: 1, b: 1, f: v => NASTAV.rez(v > .5 ? b : a) } : { t, a, r: b - a, b, f: NASTAV[c], T: c === 'zas' ? 3000 : 1300 }); }
  if (klid.matches) { toci.forEach(q => q.f(q.b)); toci = []; renderer.shadowMap.needsUpdate = true; } zmena();
}
// ukázky v detailu dílu, mimo postup
const UKAZKY = { F2: ['Ukázat zapnutí', { f2: 1 }], F3: ['Ukázat zapnutí', { f3: 1 }], J8: ['Ukázat zapojení', { zas: 1 }], H15: ['Ukázat čištění', { anim: 'cisteni' }], H13: ['Ukázat vyhrabání popela', { anim: 'popel' }] };
const ZABERY = { cisteni: [[2.2, 1.45, 1.6], [1.12, .74, .67], 1.0], popel: [[1.95, 1.3, 1.75], [1.17, .26, .68], .95] };
// režimy plynového kotle: tlačítka pod modelem a v detailu kotle
const ikona = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${REZIMY[k][2]}"/></svg>`;
const volbaRezimu = () => `<div class="rezimy" role="group" aria-label="Režim plynového kotle">${Object.keys(REZIMY).map(k => `<button data-rez="${k}" aria-pressed="${stav.rez === k}">${ikona(k)}${REZIMY[k][0]}</button>`).join('')}</div><p class="corez">${REZIMY[stav.rez][1]}</p>`;
function rezimy() { for (const e of document.querySelectorAll('.rezimy')) for (const b of e.children) b.setAttribute('aria-pressed', b.dataset.rez === stav.rez); for (const e of document.querySelectorAll('.corez')) e.textContent = REZIMY[stav.rez][1]; }
const zvolRezim = e => { const b = e.target.closest('[data-rez]'); if (!b) return false; stav.rez = b.dataset.rez; NASTAV.rez(stav.rez); zmena(); return true; };

// ---------- topení a ohřev vody ----------
// Obarví trubky podle okruhu. Směr proudění u konkrétních trubek nevíme, pohyb je proto jen v obrázku v panelu.
const BARVY = { t: '#ff7a12', b: '#ff7a12', k: '#ff7a12', s: '#1f78e6', h: '#d3123c', n: '#9a86bd', 't?': '#ffc08a', 'k?': '#ffc08a', 's?': '#9cc6f7', 'h?': '#f3a0b0' }, PATRI = { topeni: 'tkn', voda: 'bkshn' };
const natery = Object.fromEntries(Object.entries(BARVY).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k === 'n' ? .12 : .42, roughness: .55 })])), sede = new THREE.MeshStandardMaterial({ color: '#8f9498', roughness: .9, transparent: true, opacity: .3, depthWrite: false });
let okruh = null;
function obarvi(k) { okruh = k; for (const r of RURY) r.o.material = !k ? r.m : PATRI[k].includes(r.d[0]) ? natery[r.d] : sede; renderer.shadowMap.needsUpdate = true; zmena(); }
const cesta = (c, d, o = '') => `<path d="${d}" stroke="#1b2226" stroke-width="13"/><path d="${d}" stroke="${c}" stroke-width="9"/><path class="tok" d="${d}" stroke="#fff" stroke-width="4" ${o}/>`, napis = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const KOTEL = '<rect x="10" y="52" width="72" height="92" rx="6" fill="#d9dee2" stroke="#1b2226" stroke-width="3"/><path d="M46 78c4 12 15 16 15 29a15 15 0 0 1-30 0c0-8 5-11 7-18 3 3 4 5 5 7 3-6 4-11 3-18z" fill="#c23b22"/>' + napis(46, 164, 'kotel');
const OBRAZKY = {
  topeni: `<svg viewBox="0 0 330 196" role="img" aria-label="Voda koluje z kotle do radiátoru a zpátky">${cesta('#ff7a12', 'M82 74H210')}${cesta('#ffc08a', 'M210 126H82')}${KOTEL}<g fill="#fff" stroke="#1b2226" stroke-width="3">${[0, 1, 2, 3, 4].map(i => `<rect x="${206 + i * 21}" y="56" width="19" height="88" rx="8"/>`).join('')}</g>${napis(146, 56, 'horká tam')}${napis(142, 147, 'chladnější zpátky')}${napis(258, 166, 'podlaha a žebříky')}${napis(165, 188, 'pořád dokola stejná voda')}</svg>`,
  voda: `<svg viewBox="0 0 330 196" role="img" aria-label="Studená voda přitéká do bojleru, ohřeje se a odtéká do sprchy">${cesta('#1f78e6', 'M160 184V128')}<rect x="124" y="30" width="72" height="116" rx="16" fill="#f0d98a" stroke="#1b2226" stroke-width="3"/>${cesta('#d3123c', 'M160 44V14H282V40')}${cesta('#ff7a12', 'M82 74H172Q186 74 186 87T172 100H82')}${KOTEL}<path d="M262 42h40l6 12h-52z" fill="#d9dee2" stroke="#1b2226" stroke-width="3" stroke-linejoin="round"/><path class="tok" d="M266 62V130M282 62V130M298 62V130" stroke="#d3123c" stroke-width="4"/><path d="M250 140h64" stroke="#1b2226" stroke-width="5"/>${napis(282, 164, 'sprcha')}${napis(204, 132, 'bojler', 'start')}${napis(172, 184, 'studená přitéká', 'start')}</svg>`
};
const VYKLADY = {
  topeni: `<p>Topná voda koluje v <b>uzavřeném okruhu</b>. V kotli se ohřeje, v patrech odevzdá teplo a vrátí se. Z kohoutku nikdy neteče.</p><h3>Kdy se topí</h3><ul><li>Plynový kotel na sněhulákovi. Voda jde přes D9.</li><li>Rojek, když jsou otevřené D6 a D7.</li></ul>`,
  voda: `<p>Voda na sprchu <b>projde jednou</b>. Studená přiteče do bojleru, ohřeje se a z kohoutku odteče. Topná voda z kotle bojler jen zahřívá, s vodou ve sprše se nemíchá.</p><h3>Kdy se ohřívá voda</h3><ul><li>Plynový kotel na sněhulákovi i deštníku, když jsou I4 a I5 na Z.</li><li>Rojek, jen když jsou otevřené C2 a C3.</li><li>Solár elektřinou, ten ale netopí.</li></ul>`
};
const LEGENDA = { topeni: [['t', 'topná voda'], ['t?', 'topná voda, můj odhad'], ['n', 'nevíme, ke kterému okruhu patří']], voda: [['b', 'topná voda, která ohřívá bojler'], ['s', 'studená voda'], ['h', 'teplá voda do kohoutků'], ['n', 'nevíme, ke kterému okruhu patří']] };
function okruhy(k, hned) {
  if (ukol) zavri(true); detailId = null; oznac([]); obarvi(k); otevri(`<div class="hlava"><h2>Topení a ohřev vody</h2>${KRIZ}</div><div class="rezimy" role="group" aria-label="Co obarvit">${[['topeni', 'Topení'], ['voda', 'Ohřev vody']].map(([i, t]) => `<button data-okruh="${i}" aria-pressed="${i === k}">${t}</button>`).join('')}</div><div class="schema">${OBRAZKY[k]}</div><ul class="legenda">${LEGENDA[k].map(([c, t]) => `<li><i style="background:${BARVY[c]}"></i>${t}</li>`).join('')}</ul>${VYKLADY[k]}<div class="od"><b>Zeptejte se dědy</b><br>Z kotelny vedou k plynovému kotli ještě trubky s D1, s D2 a D3 a s filtrem D5. Která z nich je zpátečka topení a které dvě ohřívají bojler? A k čemu jsou dvě černé trubky?</div><p class="mimo">${k === 'voda' ? 'Světlejší odstín je můj odhad. ' : ''}Obrázek ukazuje princip, ne skutečné vedení trubek.</p>`);
  pohled = 'okruhy'; nav(); let_(kamera(OKRUHY), hned); pohled = 'okruhy';
}
const OKRUHY = [[1.45, 1.95, 3.6], [.98, 1.72, .15], 1.95];

// ---------- výběr a panel ----------
const RAMY = Array.from({ length: 6 }, () => { const b = new THREE.Box3Helper(new THREE.Box3(), '#f2cf4a'); b.material.depthTest = false; b.material.transparent = true; b.renderOrder = 9; b.visible = false; scene.add(b); return b; });
let vyber = [], ukol = null, detailId = null;
function oznac(ids) { vyber = ids; RAMY.forEach((r, i) => { const id = ids[i]; r.visible = !!id && !PAKY[id] && id !== 'J8' && !(id in EXTRA && id[1] !== '0') && id !== 'S0' && id !== 'N0'; if (id) r.box.copy(KOTVA[id] ? new THREE.Box3().setFromCenterAndSize(KOTVA[id], V(.07, .07, .07)) : BOX[id]).expandByScalar(.012); r.updateMatrixWorld(true); }); zmena(); }
let otevreno = 0; const otevri = h => { otevreno = performance.now(); if ($('panel').hidden) navrat = let0 ? [let0.p.clone(), let0.c.clone()] : [cam.position.clone(), ctl.target.clone()]; $('panel').innerHTML = h; $('panel').hidden = false; $('panel').scrollTop = 0; document.body.classList.add('ma-panel'); posunCilovy(); };
function zavri(ticho) { if ($('panel').hidden) return; ukol = detailId = null; if (okruh) { obarvi(null); if (pohled === 'okruhy') { pohled = ''; nav(); } } uklid(); for (const id in PAKY) dej_(id, FOTO[id]); dejStav(ZAKLAD); $('rezim').innerHTML = volbaRezimu(); renderer.shadowMap.needsUpdate = true; $('panel').hidden = true; document.body.classList.remove('ma-panel'); oznac([]); if (!ticho) { const n = navrat; navrat = null; let_(n ?? [cam.position.clone(), ctl.target.clone()]); canvas.focus({ preventScroll: true }); } }
const KRIZ = '<button class="zavri" data-zavri="1" aria-label="Zavřít"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
const POZN = { I0: 'V modelu stojí vedle, aby byl vidět. Ve skutečnosti je hned za stěnou s trubkami.', J1: 'Darling je ve vedlejší místnosti. Kde přesně vůči kotelně stojí, je v modelu můj odhad.' };
function detail(id, hned) {
  detailId = id; const p = PR[id], ps = ukol ? [] : POSTUPY.filter(q => q.kroky.some(k => k.ids.includes(id)));
  otevri(`${ukol ? '<button class="zpet" data-krok="0">Zpátky na postup</button>' : okruh ? `<button class="zpet" data-okruh="${okruh}">Zpátky na topení a vodu</button>` : ''}<div class="hlava"><h2>${p ? `<b class="cislo">${esc(id)}</b>` : ''}${esc(nazev(id))}</h2>${KRIZ}</div>${/^I[02]$/.test(id) && !ukol ? `${volbaRezimu()}<br>` : ''}${p?.foto ? `<button class="foto" data-foto="${id}" aria-label="Zvětšit fotku"><img src="img/${id}.jpg" alt="Skutečná fotka: ${esc(p.nazev)}" width="640" height="640"></button>` : ''}${p ? `<dl><dt>Na fotce je vidět</dt><dd>${esc(p.vidim)}</dd>${p.napis ? `<dt>Napsáno na místě</dt><dd>${esc(p.napis)}</dd>` : ''}${p.deda ? `<div class="de"><dt>Řekl děda</dt><dd>${esc(p.deda)}</dd></div>` : ''}${p.odhad ? `<div class="od"><dt>Můj odhad, potvrdí děda</dt><dd>${esc(p.odhad)}</dd></div>` : ''}</dl>` : ''}${UKAZKY[id] && !ukol ? `<button class="znovu" data-ukaz="${id}">${UKAZKY[id][0]}</button>` : ''}${POZN[id] ? `<p class="mimo">${POZN[id]}</p>` : ''}${ps.length ? `<h3>Používá se v postupech</h3><div class="cipy">${ps.map(q => `<button data-postup="${q.id}">${esc(q.n)}</button>`).join('')}</div>` : ''}`);
  oznac([id]); pohled = ''; nav(); const kr = ukol && ukol.p.kroky[ukol.k], c = CLEN[id], jen = kr && { ...(kr.pol && id in kr.pol && { pol: { [id]: kr.pol[id] } }), ...(c && kr[c] !== undefined && { [c]: kr[c] }) }; if (ukol) stavPred(ukol.p, ukol.k); else { uklid(); if (c !== 'rez' && id !== 'I0') dejStav({ ...ZAKLAD, rez: stav.rez }); }
  if (/^P[12]$/.test(id)) zavrti(id === 'P1' ? 0 : 1, 900);
  let_(zaber([id]), hned, jen && hybe(jen) ? () => otoc(jen) : null);
  // fotka vyletí z místa, kde díl v modelu je
  const f = $('panel').querySelector('.foto img'); if (f && !klid.matches) { const r = f.getBoundingClientRect(), n = STRED[id].clone().project(cam), x = (n.x + 1) / 2 * innerWidth, y = (1 - n.y) / 2 * innerHeight; f.animate([{ transform: `translate(${x - r.left - r.width / 2}px,${y - r.top - r.height / 2}px) scale(.05)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.2,.75,.25,1)' }); }
}
function skupiny(ids) { const s = []; for (const id of ids) { const g = s.find(q => q.every(i => STRED[i].distanceTo(STRED[id]) < 1.15)); g ? g.push(id) : s.push([id]); } return s; }
function spust(id) { if (okruh) obarvi(null); ukol = { p: POSTUPY.find(q => q.id === id), k: 0 }; krok(); }
function krok(hned) {
  detailId = null; const { p, k } = ukol, q = p.kroky[k], n = p.kroky.length;
  stavPred(p, k); otevri(`<div class="hlava"><h2>${esc(p.n)}</h2>${KRIZ}</div><p class="var">Dokud postup neprojdete s dědou, nic podle něj neotáčejte.</p><div class="postup" role="img" aria-label="Krok ${k + 1} z ${n}">${p.kroky.map((_, i) => `<i${i <= k ? ' class="on"' : ''}></i>`).join('')}</div><p class="kolik">Krok ${k + 1} z ${n}</p><p class="krok" id="krok" tabindex="-1">${esc(q.t)}</p><div class="sipky"><button data-krok="-1" ${k ? '' : 'disabled'}>Předchozí</button><button class="hl" ${k < n - 1 ? 'data-krok="1"' : 'data-zavri="1"'}>${k < n - 1 ? 'Další' : 'Hotovo'}</button></div>${hybe(q) ? `<button class="znovu" data-znovu="1">${q.anim || q.zas !== undefined ? 'Přehrát znovu' : q.vyp !== undefined || q.rez ? 'Přehrát přepnutí znovu' : 'Přehrát otočení znovu'}</button>` : ''}${q.od ? `<div class="od"><b>Můj odhad, potvrdí děda</b><br>${esc(q.od)}</div>` : ''}${(q.foto || []).map(([f, t]) => `<figure><button class="foto" data-foto="${f}" data-popis="${esc(t)}"><img src="img/${f}.jpg" alt="${esc(t)}" width="640" height="640"></button><figcaption>${esc(t)}</figcaption></figure>`).join('')}${q.ids.length ? `<div class="nahledy">${q.ids.map(i => `<button data-dil="${i}"><img src="img/${i}.jpg" alt="" width="640" height="640"><span><b>${i}</b> ${esc(nazev(i))}</span></button>`).join('')}</div>` : `<p class="mimo">${q.misto ?? 'Tenhle krok se netýká žádného dílu v modelu.'}</p>`}${q.pol ? `<p class="mimo">${Object.keys(q.pol).every(i => 'D6 D7 D9'.includes(i)) ? 'Obě polohy známe z fotek z kotelny.' : 'Model ukazuje, kde má páčka skončit. Na kterou stranu se opravdu točí, zatím nevíme.'} Nic neotáčejte silou.</p>` : ''}`);
  oznac(q.ids); pohled = ''; nav(); const g = skupiny(q.ids)[0]; let_(q.anim ? kamera(ZABERY[q.anim]) : g ? zaber(g) : kamera(POHLEDY.cela.slice(1)), hned, () => { if (hybe(q)) otoc(q); });
}
function seznam() { otevri(`<div class="hlava"><h2>Co chcete udělat?</h2>${KRIZ}</div><div class="cipy sloupec">${POSTUPY.map(q => `<button data-postup="${q.id}">${esc(q.n)}</button>`).join('')}</div>`); let_(kamera(TABULE)); }
$('panel').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.zavri) zavri(); else if (d.krok) { ukol.k += +d.krok; krok(); $('krok').focus({ preventScroll: true }); } else if (d.znovu) { stavPred(ukol.p, ukol.k); otoc(ukol.p.kroky[ukol.k]); } else if (d.okruh) okruhy(d.okruh); else if (d.ukaz) { const q = UKAZKY[d.ukaz][1]; uklid(); dejStav({ ...ZAKLAD, rez: stav.rez }); q.anim ? let_(kamera(ZABERY[q.anim]), false, () => otoc(q)) : otoc(q); } else if (zvolRezim(e)); else if (d.dil) detail(d.dil); else if (d.postup) spust(d.postup);
  else if (d.foto) { if (performance.now() - otevreno < 450) return; // druhé klepnutí dvojkliku
    $('velka').innerHTML = `<img src="img/${d.foto}.jpg" alt="Skutečná fotka: ${esc(d.popis || nazev(d.foto))}">`; $('velka').hidden = false; $('velka').focus(); } };
$('velka').onclick = () => { $('velka').hidden = true; $('panel').querySelector('.foto')?.focus(); };
$('cteni').innerHTML = POSTUPY.map(q => `<button data-postup="${q.id}">Postup: ${esc(q.n)}</button>`).join(''); $('cteni').onclick = e => { const b = e.target.closest('button'); if (b) spust(b.dataset.postup); };

let dole = null, prstu = 0;
// dřív než začne otáčet OrbitControls, posune se osa pod kurzor
addEventListener('pointerdown', e => { if (e.target !== canvas) return; prstu++; dole = prstu > 1 ? null : [e.clientX, e.clientY]; if (prstu === 1 && !let0) { const p = podKurzorem(e.clientX, e.clientY); if (p) osaDo(p); } }, true); canvas.addEventListener('pointercancel', () => { prstu = 0; dole = null; });
canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || let0) return; const d = dlazdice(e.clientX, e.clientY); canvas.style.cursor = d || cislo(e.clientX, e.clientY) ? 'pointer' : ''; });
const cislo = (x, y) => { const c = pilulky.filter(p => p.x != null && p.id).map(p => [Math.hypot(p.x - x, p.y - y), p.id]).sort((a, b) => a[0] - b[0])[0]; return c && c[0] < 17 ? c[1] : null; };
const namir = (x, y) => ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);
function dlazdice(x, y) { if (!levaPlus.visible) return; namir(x, y); return ray.intersectObjects(DLAZDICE, false)[0]; }
canvas.addEventListener('pointerup', e => {
  prstu = Math.max(0, prstu - 1); if (!dole || Math.hypot(e.clientX - dole[0], e.clientY - dole[1]) > 6) return;
  const c = cislo(e.clientX, e.clientY); if (c) return detail(c);
  const najdi = (dx, dy) => { namir(e.clientX + dx, e.clientY + dy); for (const h of ray.intersectObjects(scene.children.filter(o => !RAMY.includes(o)), true)) { if (!vidno(h.object)) continue; if (h.object.userData.postup) return { postup: h.object.userData.postup }; const id = patri(h.object); return id && { id }; } };
  let o = najdi(0, 0); if (!o) for (const [x, y] of [[9, 0], [-9, 0], [0, 9], [0, -9]]) if (o = najdi(x, y)) break;
  if (o?.postup) return spust(o.postup);
  const t = performance.now(), dvakrat = klepl && t - klepl.t < 380 && Math.hypot(e.clientX - klepl.x, e.clientY - klepl.y) < 20; klepl = { t, x: e.clientX, y: e.clientY };
  if (o && !/^[SN]0$/.test(o.id)) detail(o.id); else if (dvakrat) dvojklik(e.clientX, e.clientY);
});

// ---------- čísla a názvy v prostoru ----------
const NAZVY = [['Bojler', V(.31, 2.4, .62)], ['Tlaková nádoba', V(.86, 2.4, .42)], ['Kotel Rojek', V(.76, .72, .93)], ['Filtr vody', V(.15, 1.5, .5)], ['Rozdělení do pater', V(1.46, 1.32, .12)], ['Regulátor pater', V(1.5, 2.08, .1)], ['Postupy', V(.1, 2.3, 3.12)], ['Pejsci', V(1.2, 1.5, 3.12)], ['Plynový kotel', V(2.98, 2.5, .4)], ['Darling', V(-1.16, 1.12, 3.46)]];
const T = 't', S = 's', TRUBKY = [['S studna', W(338, 640), S], ['O obec', W(354, 672), S], ['T teplá', W(371, 704), T], ['Ts zpátečka', W(388, 736), T], ['do přízemí', W(1122, 965), T], ['do 1. NP', W(1080, 990), T], ['do koupelen', W(1042, 1015), T], ['do podlahy', W(980, 1005), T], ['voda do prádelny', W(1312, 905), S], ['teplá do kuchyně', W(1330, 962, .155), T], ['studená do kuchyně', W(1330, 934, .115), S], ['ze studny do kotelny', V(-.26, 1.86, 2.0), S], ['z Darlingu na zahradu', V(-.93, .3, 3.67), S]];
$('stitky').innerHTML = '<svg id="cary" aria-hidden="true"><path/></svg>';
const novy = (t, c) => { const e = document.createElement('span'); e.className = c; e.textContent = t; $('stitky').append(e); return e; };
const pilulky = [...PRVKY.map(p => ({ id: p.id, p: POPIS[p.id] ? STRED[p.id].clone().add(V(...POPIS[p.id], 0)) : STRED[p.id], e: novy(p.id, 'c'), t: p.id })), ...TRUBKY.map(([t, p, c]) => ({ p, e: novy(t, 'tr ' + c), t, trubka: 1 })), ...NAZVY.map(([t, p]) => ({ p, e: novy(t, 'n'), t, jmeno: 1 }))];
const POSUNY = [[0, 0], [0, -24], [0, 24], [30, 0], [-30, 0], [28, -22], [-28, -22], [28, 22], [-28, 22], [0, -44], [0, 44], [56, 0], [-56, 0], [50, -36], [-50, -36], [50, 36], [-50, 36]];
let zkontroluj = true;
function stitky() {
  HLAV = obdel('hlavicka'); PAD = obdel('pad'); VOL = obdel('volby'); REZ = obdel('rezim');
  const obs = [], pn = $('panel').hidden ? null : $('panel').getBoundingClientRect(); let cary = ''; const mira = cam.aspect < 1 ? 1.5 : 1, kde = V(0, 0, 0), kr = ukol && !detailId ? ukol.p.kroky[ukol.k].stit : null;
  for (const q of pilulky) { const n = kde.copy(q.p).project(cam), d = q.p.distanceTo(cam.position); q.v = vyber.includes(q.id); q.d = d; q.sx = (n.x + 1) / 2 * innerWidth; q.sy = (1 - n.y) / 2 * innerHeight; q.ok = n.z < 1 && !(q.t === 'Postupy' && !levaPlus.visible) && !(!darling.visible && (q.t === 'Darling' || q.id?.[0] === 'J' || q.t.includes('Darlingu'))) && Math.abs(n.x) < .97 && Math.abs(n.y) < .95 && (q.v || cisla && (q.jmeno ? d > 3.4 * mira : d < (q.trubka ? 2.6 : 3.5) * mira) && !(q.jmeno && pohled === 'tabule')); if (q.ok && !q.v && zkontroluj) q.zakr = zakryto(q.p, q.id); if (q.zakr && !q.v) q.ok = false; }
  for (const q of [...pilulky].sort((a, b) => b.v - a.v || !!a.trubka - !!b.trubka || a.d - b.d)) {
    let misto = null, t = q.t; if (q.v) { const s = kr?.[q.id]; if (s) t += ' ' + s; }
    if (q.ok) { const w = t.length * (q.id ? 8.6 : 7.6) + 16, h = 21; for (const [dx, dy] of q.jmeno ? POSUNY.slice(0, 3) : POSUNY) { const x = q.sx + dx + Math.sign(dx) * (w - 34) / 2, y = q.sy + dy; if (x - w / 2 < 4 || x + w / 2 > innerWidth - 4 || y < 12 || y > innerHeight - (uzky() ? 64 : 76) || (pn && x + w / 2 > pn.left && x - w / 2 < pn.right && y + 11 > pn.top && y - 11 < pn.bottom) || [HLAV, PAD, VOL, REZ].some(r => r && x + w / 2 > r.left && x - w / 2 < r.right && y + 12 > r.top && y - 12 < r.bottom) || obs.some(b => Math.abs(b[0] - x) < (b[2] + w) / 2 + 3 && Math.abs(b[1] - y) < h + 2)) continue; misto = [x, y, w, dx || dy]; break; } }
    if (misto) { obs.push(misto); if (misto[3]) cary += `M${q.sx.toFixed(1)} ${q.sy.toFixed(1)}L${misto[0].toFixed(1)} ${misto[1].toFixed(1)}`; q.x = misto[0]; q.y = misto[1]; if (q.e.textContent !== t) q.e.textContent = t; q.e.classList.toggle('v', !!q.v); q.e.style.transform = `translate(${misto[0].toFixed(1)}px,${misto[1].toFixed(1)}px) translate(-50%,-50%)`; } else q.x = null;
    q.e.style.visibility = misto ? 'visible' : 'hidden';
  }
  $('cary').firstChild.setAttribute('d', cary); zkontroluj = false;
}
let HLAV = null, PAD = null, VOL = null, REZ = null; const obdel = i => { const r = $(i).getBoundingClientRect(); return r.width ? r : null; };
function velikost() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight;  posunCilovy(); posun = [...posunCil]; nastavPosun(); cam.updateProjectionMatrix(); if (pohled === 'okruhy') let_(kamera(OKRUHY), true); else if (pohled) naPohled(pohled, true); else if (detailId) let_(zaber([detailId]), true); else if (ukol) krok(true); zkontroluj = true; zmena(); }
addEventListener('resize', velikost);

// ---------- pejsci občas zavrtí ocasem ----------
const VRT = PSI.map((o, i) => ({ o, klid: o.rotation.y, od: performance.now() + 4000 + i * 3500, T: 1800 }));
const zavrti = (i, za = 0) => { VRT[i].od = performance.now() + za; VRT[i].T = 2600; };
function vrteni(t) {
  if (klid.matches) return;
  for (const [i, v] of VRT.entries()) { const u = (t - v.od) / v.T; if (u < 0) continue;
    if (u >= 1) { v.o.rotation.y = v.klid; v.od = t + 7000 + Math.random() * 9000; v.T = 1500 + Math.random() * 1200; } else v.o.rotation.y = v.klid + Math.sin(Math.PI * u) * (i ? -.32 + .3 * Math.sin(t / 48) : .55 * Math.sin(t / 42));
    if (!i) v.o.parent.rotation.y = u >= 1 ? 0 : Math.sin(Math.PI * u) * .05 * Math.sin(t / 42 + 1); // sedící pejsek vrtí i zadkem, ocas je zepředu schovaný
    kresli = true; }
}

function snimek(t) {
  requestAnimationFrame(snimek);
  if (drzi) { const dt = Math.min(.05, (t - drzi.t) / 1000); drzi.t = t; if (dt > 0) pohni(drzi.co, dt); if (drzi.konec && t > drzi.min) drzi = null; }
  if (let0) { const u = Math.max(0, Math.min(1, (t - let0.t) / let0.T)), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; cam.position.lerpVectors(let0.p0, let0.p, e); ctl.target.lerpVectors(let0.c0, let0.c, e); posun = let0.o0.map((a, i) => a + (posunCil[i] - a) * e); nastavPosun(); if (u >= 1) { let0 = null; const f = po; po = null; f?.(); } zmena(); }
  if (toci.length) { toci = toci.filter(q => { const u = Math.max(0, Math.min(1, (t - q.t) / (q.T ?? 1300))), e = u * u * (3 - 2 * u); q.f(u < 1 ? q.a + q.r * e : q.b); return u < 1; }); renderer.shadowMap.needsUpdate = true; zmena(); }
  if (scenka?.t0) { const s = Math.min(scenka.s.D, Math.max(0, (t - scenka.t0) / 1000)); scenka.s.f(s); if (s >= scenka.s.D) scenka.t0 = 0; renderer.shadowMap.needsUpdate = true; zmena(); }
  vrteni(t);
  if (kolo && kolo.z) { const k = Math.abs(kolo.z) < .002 ? kolo.z : kolo.z * .22; kolo.z -= k; priblizK(kolo.p, Math.exp(k)); zmena(); }
  ctl.update(); { const c = MEZE.clampPoint(ctl.target, V(0, 0, 0)); if (!let0 && c.distanceTo(ctl.target) > .001) posunO(V(0, 0, 0)); } if (!let0 && cam.position.y < .1) cam.position.y = .1;
  if (!kresli && ustalit && t - ustalit > 130 && !zkontroluj) { ustalit = 0; zkontroluj = true; kresli = true; }
  if (!kresli) return; kresli = false; schovej(cam.position, ctl.target); cam.updateMatrixWorld(); stitky(); renderer.render(scene, cam);
}
$('rezim').innerHTML = volbaRezimu(); svetla(); velikost(); naPohled('cela', true); renderer.shadowMap.autoUpdate = false; prava.visible = false; renderer.shadowMap.needsUpdate = true;
await dech(.88); await Promise.race([renderer.compileAsync(scene, cam), new Promise(r => setTimeout(r, 6000))]); await dech(.97); // materiály se připraví předem, první pohyb se pak nezasekne
requestAnimationFrame(snimek);
window.K = { okruhy, RURY, scene, renderer, zavrti, VRT, SCENKY, scena: () => scenka, stav: () => stav, KNOFLIKY, naZas: zastrcka, kresli: () => zmena(), detail, spust, krok, cam, ctl, STRED, BOX, PAKY, PR, zakryto, pohled: naPohled, ukol: () => ukol, let0: () => let0, hned: (p, c) => let_([V(...p), V(...c)], true) };
window.hotovo = true; setTimeout(() => window.postup?.(1), 60);
