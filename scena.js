import * as THREE from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { buldocek, cerny } from './pejsci.js';

// ---------- základ ----------
// Metry. Osa X vede doprava podél stěny s trubkami, Y nahoru, Z od stěny do místnosti.
// Rozměry jsou odhadnuté z fotek, nikdo je neměřil.
const SIRKA = 2.12, HLOUBKA = 4.2, STROP = 3.46;
const $ = i => document.getElementById(i), V = (x, y, z) => new THREE.Vector3(x, y, z);
// bod na fotce stěny (1500 px, výřez od y = 450) -> metry, d = vzdálenost od stěny
const W = (x, y, d = .07) => V((x - 320) / 520, 1.1 + (1010 - y) / 520, d);

// Po každé části se na okamžik pustí ke slovu prohlížeč, aby se úvodní obrazovka hýbala.
const dech = async (podil) => { window.postup?.(podil); await new Promise(r => { let h = 0; const f = () => h++ || setTimeout(r, 0); requestAnimationFrame(f); setTimeout(f, 60); }); };
await Promise.race([Promise.all(['700 58px Barlow', '500 38px Barlow'].map(f => document.fonts.load(f, 'Příšera žluťoučká'))), new Promise(r => setTimeout(r, 800))]).catch(() => {}); // písmo pro dlaždice
await dech(.4);
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch (e) { $('cekej').textContent = window.potiz = 'Tento prohlížeč neumí zobrazit 3D. Zkuste prosím jiný.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = .8;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#2a3136');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .3;

// ---------- materiály ----------
const platno = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let semeno = 7; const nahoda = () => (semeno = (semeno * 16807) % 2147483647) / 2147483647;
const omitka = (barva, skvrna, n = 900) => platno(1024, 1024, (g, w, h) => {
  g.fillStyle = barva; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const r = 8 + nahoda() * 70, x = nahoda() * w, y = nahoda() * h, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, skvrna + '20'); s.addColorStop(1, skvrna + '00'); g.fillStyle = s; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = nahoda() > .5 ? '#ffffff12' : '#00000014'; g.fillRect(nahoda() * w, nahoda() * h, 1 + nahoda() * 3, 1 + nahoda() * 2); }
});
const mat = (color, roughness = .7, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const smap = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: .92, ...o });
const M = {
  zed: smap(omitka('#dcd9d2', '#918a80')), zedL: smap(omitka('#d8d0c4', '#a88870')), sokl: smap(omitka('#6f7377', '#33373b')), podlaha: smap(omitka('#77787a', '#2e3032')),
  izolace: mat('#777d83', .85), cerna: mat('#1e2022', .8), plast: mat('#c9c1a4', .5), med: mat('#b8683c', .38, .85), mosaz: mat('#b9924c', .35, .85), ocel: mat('#b9bec3', .35, .85), litina: mat('#33373a', .6, .4),
  paka: mat('#b90f1a', .4), cervena: mat('#a8121c', .28), bojler: mat('#e6c768', .35, 0, { flatShading: true }), bojlerDno: mat('#b99a45', .4), kotel: mat('#8996a3', .45, .25), bila: mat('#f4f2ec', .45), krem: mat('#ddd8bd', .6), oranz: mat('#d95a0c', .5),
  zelena: mat('#1c5a34', .35), zelenaF: mat('#1f4a35', .25, 0, { transparent: true, opacity: .92 }), drevo: mat('#a86f3c', .7), drevoT: mat('#6b4a33', .8), modra: mat('#1f5fb4', .5), krabF: mat('#d6cfae', .6), sedy: mat('#5d6266', .6)
};

// ---------- stavební díly ----------
const klik = [], PAKY = {};
let cil = scene;                       // kam se právě přidává
// Ke kterému okruhu trubka patří: t = topení, b = topná voda k bojleru, k = z Rojeku do obou, s = studená, h = teplá z bojleru, n = nevíme. Otazník = odhad.
let druh = null; const RURY = [], okr = (d, f) => { const z = druh; druh = d; const o = f(); druh = z; return o; };
const dej = (geo, m, p, r) => { const o = new THREE.Mesh(geo, m); if (druh) RURY.push({ o, m, d: druh }); if (p) o.position.copy(p); if (r) o.rotation.set(...r); o.castShadow = o.receiveShadow = true; cil.add(o); return o; };
const kvadr = (w, h, d, m, p, r) => dej(new THREE.BoxGeometry(w, h, d), m, p, r);
const valec = (r1, r2, h, m, p, r, s = 28) => dej(new THREE.CylinderGeometry(r1, r2, h, s), m, p, r);
const skupina = (f, kam = cil) => { const g = new THREE.Group(), z = cil; kam.add(g); cil = g; f(g); cil = z; return g; };
const dil = (id, f, k = 1, c = V(0, 0, 0)) => { const g = skupina(f); g.userData.id = id; klik.push(g); g.scale.setScalar(k); g.position.add(c.clone().multiplyScalar(1 - k)); return g; }; // k, c = zmenšení kolem bodu
const PRUHL = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const citlive = (id, w, h, d, p) => dil(id, () => { kvadr(w, h, d, PRUHL, p).castShadow = false; });
function trubka(m, r, body, oblouk = r * 2.2) { // trubka se zaoblenými koleny
  const k = new THREE.CurvePath(); let a = body[0];
  for (let i = 1; i < body.length - 1; i++) {
    const b = body[i], c = body[i + 1], l = Math.min(oblouk, a.distanceTo(b) * .49, b.distanceTo(c) * .49);
    const p = b.clone().add(a.clone().sub(b).setLength(l)), q = b.clone().add(c.clone().sub(b).setLength(l));
    k.add(new THREE.LineCurve3(a, p)); k.add(new THREE.QuadraticBezierCurve3(p, b, q)); a = q;
  }
  k.add(new THREE.LineCurve3(a, body[body.length - 1]));
  const g = new THREE.TubeGeometry(k, Math.max(8, body.length * 14), r, 14, false);
  for (const e of [body[0], body[body.length - 1]]) dej(new THREE.SphereGeometry(r * .995, 14, 8), m, e);
  return dej(g, m);
}
// Trubky jsou schválně tenčí než ve skutečnosti, aby se v nich dalo vyznat.
const R = { iz: .0165, pl: .0098, me: .0065, ce: .02 };
const seda = (...b) => trubka(M.izolace, R.iz, b), plast = (...b) => trubka(M.plast, R.pl, b), med = (...b) => trubka(M.med, R.me, b), cerna = (...b) => trubka(M.cerna, R.ce, b);
const spona = (p, os = 'x', r = R.iz + .004) => valec(r, r, .016, M.ocel, p, os === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0]);
// kulový ventil: osa trubky, úhel páčky jako na fotce (0 doprava, 90 dolů, 270 nahoru), L = délka páčky v metrech
function ventil(id, p, os, uhel, L = .088, m = M.paka, normala = 'z', t = .72) { // t = tloušťka těla
  return dil(id, g => {
    g.position.copy(p); if (normala !== 'z') g.rotation.y = normala === 'x' ? Math.PI / 2 : -Math.PI / 2;
    const r = os === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0];
    dej(new THREE.SphereGeometry(.029 * t, 24, 16), M.mosaz); valec(.0265 * t, .0265 * t, .058, M.mosaz, V(0, 0, 0), r, 24); for (const k of [-1, 1]) valec(.0285 * t, .0285 * t, .012, M.ocel, os === 'x' ? V(k * .029, 0, 0) : V(0, k * .029, 0), r, 6);
    valec(.0055, .0055, .036, M.ocel, V(0, 0, .024 * t + .006), [Math.PI / 2, 0, 0], 12);
    PAKY[id] = skupina(q => { q.userData.uhel = uhel; q.position.z = .024 * t + .021; q.rotation.z = -uhel * Math.PI / 180; // plochá páčka s ohybem a zaobleným koncem
      kvadr(.022, .0125, .003, m, V(.006, 0, 0)); kvadr(.018, .0125, .003, m, V(.0225, 0, .0045), [0, -.55, 0]); kvadr(L - .038, .0135, .0045, m, V(.03 + (L - .038) / 2, 0, .0092)); valec(.00675, .00675, .0045, m, V(L - .008, 0, .0092), [Math.PI / 2, 0, 0], 16); valec(.0065, .0065, .006, M.ocel, V(0, 0, .003), [Math.PI / 2, 0, 0], 6); });
  });
}
const cifernik = (jed, max, uhel, podklad = '#f6f3e8') => platno(256, 256, (g) => {
  g.fillStyle = podklad; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i <= 24; i++) { const a = (135 + i * 11.25) * Math.PI / 180, v = i % 6 === 0; g.lineWidth = v ? 5 : 2; g.beginPath(); g.moveTo(Math.cos(a) * 108, Math.sin(a) * 108); g.lineTo(Math.cos(a) * (v ? 86 : 96), Math.sin(a) * (v ? 86 : 96)); g.stroke(); if (v) { g.font = '700 24px sans-serif'; g.fillText(Math.round(max * i / 24), Math.cos(a) * 66, Math.sin(a) * 66); } }
  g.font = '20px sans-serif'; g.fillText(jed, 0, 60); const a = uhel * Math.PI / 180; g.lineWidth = 7; g.beginPath(); g.moveTo(-Math.cos(a) * 22, -Math.sin(a) * 22); g.lineTo(Math.cos(a) * 84, Math.sin(a) * 84); g.stroke(); g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill();
});
function budik(r, tex, p, lem = M.ocel, rot = [0, 0, 0]) { // kulatý ukazatel
  return skupina(g => { g.position.copy(p); g.rotation.set(...rot); valec(r, r, .04, lem, V(0, 0, 0), [Math.PI / 2, 0, 0], 40); const c = dej(new THREE.CircleGeometry(r * .9, 40), smap(tex, { roughness: .3 }), V(0, 0, .0215)); c.castShadow = false; });
}
const cedule = (w, h, px, f, p, r) => { const o = dej(new THREE.PlaneGeometry(w, h), smap(platno(px, Math.round(px * h / w), f), { roughness: .5 }), p, r); o.castShadow = false; return o; };

await dech(0.46);
// ---------- místnost ----------
const zdi = new THREE.Group(); scene.add(zdi); cil = zdi;
kvadr(SIRKA + .12, STROP, .12, M.zed, V(SIRKA / 2 - .06, STROP / 2, -.06));                 // stěna s trubkami
{ // levá stěna s otvorem pro dveře
  const d0 = 1.12, d1 = 1.92, dv = 2.05;
  kvadr(.12, STROP, d0, M.zedL, V(-.06, STROP / 2, d0 / 2)); kvadr(.12, STROP, HLOUBKA - d1, M.zedL, V(-.06, STROP / 2, (HLOUBKA + d1) / 2)); kvadr(.12, STROP - dv, d1 - d0, M.zedL, V(-.06, (STROP + dv) / 2, (d0 + d1) / 2));
  kvadr(.04, dv, d1 - d0, smap(omitka('#7d8486', '#4c5355', 1500), { roughness: .6 }), V(-.05, dv / 2, (d0 + d1) / 2));
  kvadr(.02, .2, .04, M.cerna, V(-.02, 1.02, d1 - .09)); kvadr(.025, .02, .12, M.cerna, V(.01, 1.06, d1 - .13));
}
kvadr(SIRKA + .12, .1, HLOUBKA + .12, M.podlaha, V(SIRKA / 2 - .06, -.05, HLOUBKA / 2 - .06));
kvadr(SIRKA - 1.12, 1.05, .4, M.sokl, V((SIRKA + 1.12) / 2, .525, .2));                    // sokl pod rozvody
kvadr(.95, .025, .2, M.drevoT, V(1.6, 1.063, .3), [0, .03, 0]);
// omítka v měřítku místnosti, ať se na úzkých plochách neroztahuje
const srovnej = g => g.traverse(o => { if (!o.isMesh || !o.material.map || o.geometry.type !== 'BoxGeometry') return; const a = o.geometry.attributes; for (let i = 0; i < a.uv.count; i++) { const x = a.position.getX(i) + o.position.x, y = a.position.getY(i) + o.position.y, z = a.position.getZ(i) + o.position.z, n = [0, 1, 2].map(k => Math.abs(a.normal.getComponent(i, k))); a.uv.setXY(i, (n[0] > .5 ? z : x) / 2.6, (n[1] > .5 ? z : y) / 2.6); } o.material.map.wrapS = o.material.map.wrapT = THREE.MirroredRepeatWrapping; });
const PZ = 1.78, PX = .92, PY = .8, D0 = 3.12, D1 = 3.92, DV = 2.78; // podesta: přední hrana, levá hrana, výška; dveře do domu
const prava = skupina(() => { // pravá stěna s policí, věšákem a dveřmi do domu, při pohledu zvenku se schová
  const st = (w, y0, y1, z0, z1, m, x = 0) => kvadr(w, y1 - y0, z1 - z0, m, V(SIRKA + x, (y0 + y1) / 2, (z0 + z1) / 2));
  st(.02, 0, STROP, 0, D0, M.zed, .01); st(.02, 0, STROP, D1, HLOUBKA, M.zed, .01); st(.02, DV, STROP, D0, D1, M.zed, .01); st(.02, 0, PY, D0, D1, M.zed, .01);
  st(.02, 0, 1.4, 0, D0 - .06, M.sokl, .002); st(.02, 0, 1.4, D1 + .06, HLOUBKA, M.sokl, .002);
  for (const z of [D0 - .03, D1 + .03]) st(.05, PY, DV + .06, z - .03, z + .03, M.bila, -.01); st(.05, DV, DV + .06, D0, D1, M.bila, -.01); st(.09, PY - .03, PY + .012, D0, D1, M.drevo, .045);
  const chodba = kvadr(.01, DV - PY, D1 - D0, new THREE.MeshBasicMaterial({ color: '#d9b98a' }), V(SIRKA + .5, (DV + PY) / 2, (D0 + D1) / 2)); chodba.castShadow = false;
  for (const z of [D0 - .005, D1 + .005]) kvadr(.5, DV - PY, .01, M.zedL, V(SIRKA + .26, (DV + PY) / 2, z)); kvadr(.42, .01, D1 - D0, M.sedy, V(SIRKA + .3, PY - .005, (D0 + D1) / 2));
  for (const y of [1.62, 1.86]) kvadr(.24, .022, .8, M.drevoT, V(SIRKA - .12, y, .95)); kvadr(.24, .5, .022, M.drevoT, V(SIRKA - .12, 1.72, 1.36));
  kvadr(.18, .2, .26, M.modra, V(SIRKA - .12, 1.73, 1.0)); valec(.045, .045, .15, M.bila, V(SIRKA - .12, 1.95, .75)); valec(.05, .05, .03, M.modra, V(SIRKA - .12, 2.04, .75)); kvadr(.16, .14, .3, M.bila, V(SIRKA - .11, 1.95, 1.08));
  // věšák s pracovním oblečením
  kvadr(.02, .07, .92, M.drevo, V(SIRKA - .012, 2.42, 2.55));
  [['#6e1420', .62], ['#1c4a34', .56], ['#27408f', .7], ['#3a55a6', .62]].forEach(([b, h], i) => { const z = 2.2 + i * .23, m = mat(b, .85); valec(.006, .006, .06, M.ocel, V(SIRKA - .04, 2.41, z), [0, 0, Math.PI / 2], 8);
    const t = []; for (let j = 0; j <= 14; j++) { const v = j / 14; t.push(new THREE.Vector2(.02 + .075 * Math.sqrt(v) + .008 * Math.sin(v * 9 + i), -h * v)); } const o = dej(new THREE.LatheGeometry(t, 26), m, V(SIRKA - .075, 2.42, z)); o.material.side = THREE.DoubleSide; o.scale.set(.62, 1, 1.15); const P = o.geometry.attributes.position; for (let q = 0; q < P.count; q++) { const a = Math.atan2(P.getZ(q), P.getX(q)), v = -P.getY(q) / h, k = 1 + .13 * v * Math.sin(a * 5 + i); P.setX(q, P.getX(q) * k); P.setZ(q, P.getZ(q) * k); } o.geometry.computeVertexNormals(); });
}, scene);
srovnej(zdi); srovnej(prava);

await dech(0.52);
// ---------- schody a podesta ----------
const prkno = platno(512, 256, (g, w, h) => { g.fillStyle = '#54463c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = nahoda() > .5 ? '#7a685a22' : '#1d161026'; g.fillRect(nahoda() * w, nahoda() * h, 60 + nahoda() * 240, 1 + nahoda() * 2); } for (let i = 0; i < 4; i++) { const x = nahoda() * w, y = nahoda() * h; g.strokeStyle = '#2a201955'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(x, y, k * 7, k * 3, 0, 0, 7); g.stroke(); } } });
const odstin = ['#ffffff', '#e2dad2', '#f0e8e0', '#d2c8be'].map(c => smap(prkno, { color: c, roughness: .85 }));
const fosna = (x0, x1, z0, z1, y, i) => { const podel = x1 - x0 > z1 - z0, o = kvadr(podel ? x1 - x0 : z1 - z0, .035, podel ? z1 - z0 : x1 - x0, odstin[i % 4], V((x0 + x1) / 2, y - .0175, (z0 + z1) / 2)); if (!podel) o.rotation.y = Math.PI / 2; return o; };
cil = scene;
dil('S0', () => {
  const n = 9, sz = (HLOUBKA - PZ) / n; for (let i = 0; i < n; i++) fosna(PX, SIRKA - .01, PZ + i * sz + .003, PZ + (i + 1) * sz - .003, PY, i);           // podesta
  kvadr(SIRKA - PX - .03, PY - .04, .03, M.drevoT, V((SIRKA + PX) / 2, PY / 2 - .02, PZ + .03)); kvadr(.03, PY - .04, HLOUBKA - PZ - .04, M.drevoT, V(PX + .025, PY / 2 - .02, (HLOUBKA + PZ) / 2)); kvadr(.03, PY - .04, HLOUBKA - PZ - .04, M.drevoT, V(SIRKA - .03, PY / 2 - .02, (HLOUBKA + PZ) / 2)); kvadr(SIRKA, PY - .04, .03, M.drevoT, V(SIRKA / 2, PY / 2 - .02, HLOUBKA - .02));
  const S = 3, H = PY / (S + 1), DZ = .32, Z0 = 2.02;
  for (let i = 0; i < S; i++) { const y = H * (i + 1), z = Z0 + i * DZ; for (let k = 0; k < 2; k++) fosna(.02, PX, z + k * DZ / 2 + .002, z + (k + 1) * DZ / 2 - .002, y, i + k); kvadr(PX - .04, H - .035, .02, M.drevoT, V(PX / 2, y - .035 - (H - .035) / 2, z + .025)); }
  const zh = Z0 + S * DZ, m = 6, d = (HLOUBKA - zh) / m; for (let i = 0; i < m; i++) fosna(.02, PX, zh + i * d + .003, zh + (i + 1) * d - .003, PY, i + 2); kvadr(PX - .04, H - .035, .02, M.drevoT, V(PX / 2, PY - .035 - (H - .035) / 2, zh + .025));
});
// koberečky, tráva u dveří, lavička
const chlup = (a, b) => smap(platno(256, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.strokeStyle = nahoda() > .5 ? b : '#0000002e'; g.beginPath(); const x = nahoda() * w, y = nahoda() * h; g.moveTo(x, y); g.lineTo(x + nahoda() * 8 - 4, y + nahoda() * 8 - 4); g.stroke(); } }), { roughness: 1 });
kvadr(.85, .018, .82, chlup('#4e1f36', '#7d3f5c88'), V(1.6, PY + .009, 2.42), [0, .04, 0]); kvadr(.5, .012, .74, chlup('#6b6459', '#8d857788'), V(1.76, PY + .024, 2.45), [0, -.05, 0]);
kvadr(.62, .012, 1.0, chlup('#4a4240', '#6b606088'), V(1.78, PY + .006, 3.52)); kvadr(.42, .02, .68, chlup('#2f5210', '#5f8c2688'), V(1.82, PY + .02, 3.52));
{ const z0 = 2.02, z1 = 2.92, y = PY + .43, x0 = 1.68, x1 = 2.07; for (const x of [x0 + .02, x1 - .02]) trubka(M.ocel, .011, [V(x, PY + .01, z0 + .05), V(x, y - .02, z0 + .05), V(x, y - .02, z1 - .05), V(x, PY + .01, z1 - .05)], .09); kvadr(x1 - x0, .025, z1 - z0, M.drevoT, V((x0 + x1) / 2, y, (z0 + z1) / 2)); kvadr(x1 - x0 - .05, .012, z1 - z0 - .1, chlup('#8a7c6a', '#b5a78f88'), V((x0 + x1) / 2, y + .017, (z0 + z1) / 2)); }
{ const o = dej(new THREE.SphereGeometry(.16, 28, 16), mat('#a3161f', .9), V(1.64, PY + .03, 2.72)); o.scale.set(.75, .22, 1); }
const PSI = []; dil('P1', g => { const p = buldocek(); PSI.push(p.userData.ocas); g.add(p); g.position.set(1.2, PY, 3.12); g.rotation.y = -1.85; g.scale.setScalar(1.08); });
dil('P2', g => { const p = cerny(); PSI.push(p.userData.ocas); g.add(p); g.position.set(1.83, PY + .03, 2.48); g.rotation.y = -Math.PI / 2 - .12; g.scale.setScalar(1.12); });

await dech(0.6);
// ---------- levá stěna u schodů ----------
const levaPlus = skupina(() => {
  const s = smap(M.sokl.map, { color: '#a9b4c8' }); kvadr(.012, 1.95, HLOUBKA - 1.98, s, V(.004, .975, (HLOUBKA + 1.98) / 2)); 
  for (const z of [1.09, 1.95]) kvadr(.03, 2.08, .06, M.drevo, V(.005, 1.04, z)); kvadr(.03, .06, .92, M.drevo, V(.005, 2.08, 1.52));
  cedule(.4, .52, 460, (g, w, h) => { g.fillStyle = '#1d4c86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = ['#2f6fae55', '#163a6b66', '#3f8f7a44'][i % 3]; g.fillRect(nahoda() * w, nahoda() * h, 60, 12); } g.fillStyle = '#16323f'; g.fillRect(0, h * .84, w, h); for (const [x, c] of [[95, '#b5672f'], [230, '#a8803c'], [365, '#8f5a2c']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 350, 46, 175, 0, 0, 7); g.fill(); g.fillStyle = '#8fc9d8'; g.beginPath(); g.moveTo(x - 34, 190); g.lineTo(x, 90); g.lineTo(x + 34, 190); g.fill(); } }, V(.014, 2.68, 3.5), [0, Math.PI / 2, 0]);
}, scene);
// ---------- tabule s postupy: jedna dlaždice = jeden postup ----------
const DLAZDICE = [];
{ const o = cil; cil = levaPlus; const S = 4, w = .449, h = .41, m = .02, x0 = 2.17, yT = 2.2, poradi = POSTUPY.map(q => q.id), BARVY = { tuha: '#c23b22', plyn: '#c23b22', np2: '#c23b22', solar: '#1f62b5', zahrada: '#1f62b5', horko: '#f2cf4a', proud: '#f2cf4a', studna: '#f2cf4a' };
  kvadr(.02, h * 2 + m * 3, S * (w + m) + m, mat('#1b2226', .6), V(.022, yT - h - m / 2, x0 + (S * (w + m) - m) / 2));
  poradi.forEach((id, i) => { const p = POSTUPY.find(q => q.id === id), c = BARVY[id], ink = c === '#f2cf4a' ? '#1b2226' : '#ffffff';
    const t = platno(539, 492, (g, W0, H0) => { g.fillStyle = c; g.fillRect(0, 0, W0, H0); g.fillStyle = ink; g.font = '700 58px Barlow, system-ui, sans-serif'; const r = []; let l = ''; for (const s of p.n.replace('2. NP', '2.\u00a0NP').split(' ')) { if (l && g.measureText(l + ' ' + s).width > W0 - 64) { r.push(l); l = s; } else l = l ? l + ' ' + s : s; } r.push(l); r.forEach((q, k) => g.fillText(q, 32, 84 + k * 64)); g.font = '500 38px Barlow, system-ui, sans-serif'; const n = p.kroky.length; g.fillText(n + (n < 5 ? ' kroky' : ' kroků'), 32, H0 - 36); g.beginPath(); g.moveTo(W0 - 74, H0 - 66); g.lineTo(W0 - 34, H0 - 47); g.lineTo(W0 - 74, H0 - 28); g.fill(); });
    const mm = [mat(c, .55), new THREE.MeshStandardMaterial({ map: t, roughness: .55, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .22 })], q = dej(new THREE.BoxGeometry(w, h, .022), [mm[0], mm[0], mm[0], mm[0], mm[1], mm[0]], V(.044, yT - h / 2 - Math.floor(i / S) * (h + m), x0 + w / 2 + (S - 1 - i % S) * (w + m)), [0, Math.PI / 2, 0]); q.userData.postup = id; DLAZDICE.push(q); });
  cil = o; }
const svitidlo = new THREE.MeshStandardMaterial({ color: '#fffdf4', emissive: '#fff3d6', emissiveIntensity: 1.3 });
{ const o = cil; cil = levaPlus; const l = dej(new THREE.CapsuleGeometry(.075, .15, 10, 24), svitidlo, V(.1, 2.78, 2.3), [Math.PI / 2, 0, 0]); l.castShadow = false; valec(.05, .05, .04, M.bila, V(.02, 2.78, 2.3), [0, 0, Math.PI / 2]); cil = o; }

const KX = .55, KW = .46, KZ = .42, KD = .5, KH = 1.13; // kotel Rojek: levý okraj, šířka, vzdálenost od stěny, hloubka, výška
await dech(0.65);
// ---------- bojler ----------
cil = scene;
const BX = .285, BY = 2.315, BZ = .36, BR = .275, BS = BR * Math.cos(Math.PI / 8);
dil('B0', g => {
  g.position.set(BX, BY, BZ); const o = Math.PI / 8;
  valec(BR, BR, .79, M.bojler, V(0, 0, 0), [0, o, 0], 8); for (const y of [.24, -.25]) valec(BR + .0012, BR + .0012, .005, M.bojlerDno, V(0, y, 0), [0, o, 0], 8);
  valec(BR * .7, BR, .045, M.bojler, V(0, .417, 0), [0, o, 0], 8); valec(BR, BR * .55, .07, M.bojler, V(0, -.43, 0), [0, o, 0], 8); valec(.012, .012, .03, M.ocel, V(0, .45, 0));
  for (const y of [.26, -.22]) kvadr(.3, .04, .1, M.bila, V(-.12, y, -.29));
});
dil('B5', () => { for (const [y, m] of [[.33, M.cervena], [-.28, M.modra]]) { valec(.028, .028, .012, m, V(BX - .01, BY + y, BZ + BS + .004), [Math.PI / 2, 0, 0]); valec(.015, .015, .022, M.ocel, V(BX - .01, BY + y, BZ + BS + .008), [Math.PI / 2, 0, 0], 8); } });
dil('B1', () => { cedule(.15, .075, 400, (g, w, h) => { g.fillStyle = '#e8960f'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a2410'; g.font = '700 44px sans-serif'; g.fillText('HČ', 22, 56); g.fillRect(22, 165, 350, 7); g.fillStyle = '#3ddc5a'; g.beginPath(); g.arc(300, 110, 12, 0, 7); g.fill(); }, V(BX + BS + .001, BY - .33, BZ), [0, Math.PI / 2, 0]); valec(.017, .02, .022, M.bila, V(BX + BS + .012, BY - .335, BZ + .005), [0, 0, -Math.PI / 2]); });
dil('B6', () => { kvadr(.008, .03, .062, M.bila, V(BX + BS + .003, BY + .05, BZ)); cedule(.056, .024, 180, (g, w, h) => { g.fillStyle = '#f7f0e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b3121d'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w * .68, 14); g.stroke(); }, V(BX + BS + .0078, BY + .05, BZ), [0, Math.PI / 2, 0]); });
// vývody pod bojlerem: červený s motýlkem, dva modré
const DNO = BY - .465, limec = (x, z, m) => valec(.022, .022, .014, m, V(x, DNO + .005, z));
limec(.25, .43, M.cervena); limec(.34, .37, M.modra); limec(.42, .33, M.modra);
okr('h?', () => plast(V(.25, DNO - .09, .43), V(.25, 1.6, .43), V(.07, 1.6, .3), V(.07, 1.6, .06))); okr('s?', () => plast(V(.34, DNO - .07, .37), V(.34, 1.68, .37), V(.09, 1.68, .22), V(.09, 1.68, .05)));
const motylek = (p, r = [0, 0, 0]) => { const g = skupina(() => { kvadr(.009, .042, .004, M.paka); valec(.007, .007, .008, M.paka, V(0, 0, 0), [Math.PI / 2, 0, 0], 12); }); g.position.copy(p); g.rotation.set(...r); };
dil('B2', () => { valec(.014, .014, .095, M.mosaz, V(.25, DNO - .045, .43), undefined, 8); motylek(V(.25, DNO - .045, .452)); });
dil('B3', () => { valec(.013, .013, .08, M.ocel, V(.34, DNO - .035, .37), undefined, 8); valec(.008, .008, .035, M.ocel, V(.362, DNO - .03, .37), [0, 0, Math.PI / 2], 8); });
dil('B4', () => { valec(.013, .013, .07, M.mosaz, V(.42, DNO - .03, .33), undefined, 8); valec(.018, .015, .03, M.mosaz, V(.395, DNO - .055, .335), [0, 0, Math.PI / 2]); valec(.015, .013, .034, M.paka, V(.42, DNO - .082, .33), undefined, 10); });

// ---------- tlaková nádoba ----------
dil('D10', g => {
  g.position.copy(W(767, 335, .23));
  const e = dej(new THREE.SphereGeometry(.24, 48, 32), M.cervena); e.scale.z = .72; valec(.24, .236, .13, M.cervena, V(0, 0, -.065), [Math.PI / 2, 0, 0], 48); valec(.2435, .2435, .012, M.ocel, V(0, 0, -.13), [Math.PI / 2, 0, 0], 48); valec(.042, .042, .005, M.bila, V(0, 0, .172), [Math.PI / 2, 0, 0]);
});
kvadr(.06, .3, .1, M.sedy, W(767, 335, .05));
okr('t', () => med(W(762, 440, .2), W(762, 492, .16), W(603, 492, .14), W(603, 780, .09)));

// ---------- trubky na stěně ----------
okr('n', () => cerna(V(.04, 3.14, HLOUBKA - .05), V(.04, 3.14, .06), W(607, -50, .06), W(607, 428, .09), W(630, 450, .13), W(630, 868, .13), W(662, 885, .08)));
okr('n', () => cerna(V(.04, 3.21, HLOUBKA - .05), V(.04, 3.21, .06), W(645, -92, .06), W(652, 470, .09), W(690, 505, .09), W(985, 498, .08), W(988, 665, .08)));
seda(V(.035, 3.275, HLOUBKA - .05), V(.035, 3.275, .05), V(.035, 2.35, .05)); seda(V(.035, 3.335, HLOUBKA - .05), V(.035, 3.335, .1), V(.035, 2.35, .1));
for (const [x, y, os] of [[607, 300, 'y'], [607, 428, 'y'], [645, 150, 'y'], [800, 502, 'x'], [930, 499, 'x'], [987, 580, 'y'], [630, 620, 'y']]) spona(W(x, y, os === 'x' ? .085 : x === 630 ? .13 : .075), os, R.ce + .003);
okr('n', () => seda(W(470, 535, .06), W(875, 535), W(877, 625), W(877, 640, -.02)));
okr('n', () => seda(W(470, 592, .06), W(816, 592), W(816, 708, .07)));
okr('t?', () => seda(W(560, 575, .045), W(965, 575, .045), W(965, 700, .05)));
okr('t?', () => seda(W(565, 560, .04), W(570, 850, .04))); okr('b', () => seda(W(405, 420, .1), W(407, 734, .1))); okr('k', () => seda(W(407, 734, .1), W(408, 850, .1))); okr('b', () => seda(W(455, 420, .1), W(455, 734, .1))); okr('k?', () => seda(W(455, 734, .1), W(455, 905, .1))); okr('k?', () => med(W(455, 900, .1), W(455, 1010, .1)));
okr('t', () => seda(W(455, 778), W(850, 772))); okr('t', () => seda(W(455, 838), W(780, 838))); okr('t?', () => seda(W(570, 806, .045), W(735, 806, .045), W(735, 838, .05))); okr('n', () => seda(W(650, 872), W(780, 872))); okr('n', () => seda(W(640, 872, .045), W(640, 940, .045)));
okr('t', () => seda(W(908, 600, -.02), W(908, 618), W(912, 775))); okr('t', () => seda(W(912, 709), W(1125, 709))); okr('t', () => seda(W(1000, 685, .08), W(1125, 685, .08), W(1127, 780, .07), W(1116, 900, .07), W(1125, 1012, .07)));
okr('t', () => seda(W(1035, 709), W(1035, 900), W(1050, 1012))); okr('t', () => seda(W(1080, 709), W(1080, 1012)));
okr('n', () => med(W(781, 610, -.02), W(781, 625, .08), W(781, 660, .08))); okr('t?', () => seda(W(781, 770, .08), W(781, 905, .08), W(805, 920, .08), W(1028, 920, .08), W(1028, 1012, .08)));
for (const [x, y] of [[510, 777], [510, 838], [735, 777], [840, 535], [990, 709], [900, 920], [1000, 920]]) spona(W(x, y));
okr('k?', () => seda(V(.36, 1.1 + 40 / 520, .1), V(.3, 1.02, .12), V(.27, .8, .12), V(.27, .32, .17), V(.29, .19, .24)));
// výstup z kotle nahoře, H2, H3, C5
okr('k', () => seda(V(.74, 1.12, .5), V(.74, 1.215, .5), V(.74, 1.215, .33), W(500, 972, .2), W(420, 950, .12), W(405, 890, .1), W(406, 840, .1)));
// plastové trubky S, O, T, Ts v rohu a po soklu
okr('s', () => plast(V(.02, 1.76, .3), V(.03, 1.74, .16), W(338, 700, .13), W(338, 1002, .13), W(560, 1002, .11)));
okr('s', () => plast(V(.03, 1.62, .3), V(.03, 1.62, .1), W(354, 730, .1), W(354, 980, .1), W(1000, 980, .11), W(1000, 1012, .11))); okr('h', () => plast(W(371, 650, .07), W(371, 958, .08), W(960, 958, .09), W(960, 1012, .09))); okr('h', () => plast(W(388, 650, .05), W(388, 936, .06), W(980, 936, .07), W(980, 1012, .07)));
okr('h?', () => plast(V(.1, 1.62, .05), W(371, 740, .07)));
// pravý roh: voda do prádelny (G1, odbočka G2), studená a teplá do kuchyně, G3 do stropu
okr('s', () => plast(W(1132, 1012, .08), W(1132, 916, .08), W(1352, 916, .07), W(1352, 700, .06), W(1342, 420, .05), V(2.05, 2.25, .05))); okr('s', () => plast(W(1248, 916, .08), W(1248, 855, .07), W(1352, 855, .06)));
dil('G5', () => okr('s', () => plast(W(1150, 1012, .115), W(1150, 934, .115), V(2.05, 1.246, .115), V(2.05, 1.5, .115)))); dil('G4', () => okr('h', () => plast(W(1168, 1012, .155), W(1168, 952, .155), V(2.05, 1.21, .16), V(2.05, 1.5, .16))));
dil('G3', () => { okr('s', () => plast(V(2.05, 1.5, .115), V(2.05, STROP, .115))); okr('h', () => plast(V(2.05, 1.5, .16), V(2.05, STROP, .16))); });
for (const y of [2.62, 2.12]) kvadr(.03, .016, .16, M.litina, V(2.075, y, .12));
// na soklu vodorovné trubky dole
for (const [y, z] of [[.98, .425], [.93, .43]]) trubka(M.izolace, .0135, [V(1.4, y, z), V(2.1, y, z)]);

// ---------- ventily ----------
ventil('C2', W(411, 734, .11), 'y', 0, .092); ventil('C3', W(456, 734, .11), 'y', 0, .088);
ventil('D1', W(765, 535, .075), 'x', 0, .075); ventil('D2', W(745, 592, .075), 'x', 180, .05); ventil('D3', W(787, 592, .075), 'x', 0, .05);
ventil('D6', W(683, 775, .075), 'x', 90); ventil('D7', W(684, 838, .075), 'x', 63, .092); ventil('D9', W(910, 672, .075), 'y', 270, .092);
ventil('E1', W(1082, 686, .085), 'x', 90); ventil('E3', W(1035, 783, .075), 'y', 270); ventil('E4', W(1080, 783, .075), 'y', 270); ventil('E5', W(1126, 783, .075), 'y', 270);
ventil('H5', W(720, 936, .07), 'x', 0, .082, mat('#d9b81c', .5), 'z', .52); ventil('G1', W(1212, 916, .08), 'x', 90, .05, M.paka, 'z', .52);
dil('D8', () => { valec(.02, .02, .05, M.mosaz, W(700, 872, .07), [0, 0, Math.PI / 2], 8); valec(.007, .007, .03, M.ocel, W(700, 872, .105), [Math.PI / 2, 0, 0], 8); valec(.021, .021, .02, M.ocel, W(664, 872, .07), [0, 0, Math.PI / 2], 6); motylek(W(664, 866, .105)); });
dil('D4', () => { valec(.011, .011, .05, M.mosaz, W(816, 722, .07), undefined, 8); valec(.008, .006, .04, M.mosaz, W(816, 746, .07), undefined, 10); kvadr(.024, .01, .008, M.cerna, W(812, 720, .086)); });
dil('D5', () => { valec(.045, .045, .1, M.cerna, W(780, 690, .1)); valec(.045, .018, .13, M.cerna, W(780, 748, .1)); valec(.052, .052, .02, M.litina, W(780, 663, .1)); cedule(.07, .03, 200, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d21d'; g.font = '700 60px sans-serif'; g.textAlign = 'center'; g.fillText('TF1', w / 2, 64); }, W(780, 692, .1465)); });
dil('E2', () => { valec(.03, .03, .1, M.mosaz, W(1010, 685, .1), [0, 0, Math.PI / 2], 8); valec(.022, .022, .05, M.ocel, W(1010, 685, .14), [Math.PI / 2, 0, 0]); valec(.03, .03, .05, M.bila, W(1052, 676, .15), [Math.PI / 2, 0, .4]); }, .62, W(1010, 685, .085));
for (const [id, x] of [['E6', 1084], ['E7', 1122]]) dil(id, () => { valec(.024, .024, .06, M.ocel, W(x, 865, .08)); valec(.03, .026, .055, M.bila, W(x, 865, .135), [Math.PI / 2, 0, 0], 16); }, .78, W(x, 865, .07));
dil('E8', () => { valec(.011, .011, .05, M.mosaz, V(1.36, .885, .42), [Math.PI / 2, 0, 0], 8); valec(.008, .008, .04, M.mosaz, V(1.36, .868, .44)); for (const x of [1.43, 1.49, 1.55]) valec(.011, .011, .02, M.sedy, V(x, .905, .405), [Math.PI / 2, 0, 0], 8); });
dil('C4', () => { trubka(M.izolace, .0125, [W(455, 662, .1), W(486, 662, .1)]); valec(.0135, .0135, .028, M.cerna, W(496, 662, .1), [0, 0, Math.PI / 2]); });
dil('C1', () => { valec(.014, .014, .06, M.mosaz, V(.03, 1.62, .2), [Math.PI / 2, 0, 0], 8); kvadr(.004, .06, .012, M.paka, V(.052, 1.6, .2)); cedule(.055, .075, 220, (g, w, h) => { g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#333'; g.font = '700 25px sans-serif'; ['Otevření', 'státní', 'vody'].forEach((t, i) => g.fillText(t, 20, 90 + i * 40)); }, V(.058, 1.54, .17), [0, Math.PI / 2, 0]); });
dil('C5', () => budik(.048, cifernik('kPa', 160, 325), W(402, 833, .17)));
dil('C6', () => { const q = W(413, 985, .15); valec(.011, .011, .05, M.mosaz, q, undefined, 8); valec(.014, .017, .032, M.oranz, q.clone().add(V(0, -.034, 0)), undefined, 12); kvadr(.04, .009, .012, M.paka, q.clone().add(V(-.008, .012, .016))); });
dil('C7', () => { valec(.0155, .0155, .06, M.mosaz, W(455, 918, .1), undefined, 8); motylek(W(455, 916, .124)); });
dil('C8', () => { valec(.0165, .0165, .06, M.mosaz, W(455, 955, .1), undefined, 8); valec(.013, .013, .045, M.mosaz, W(446, 954, .118), [.75, 0, .35], 8); valec(.0165, .0165, .012, M.mosaz, W(441, 962, .137), [.75, 0, .35], 6); valec(.021, .021, .03, M.litina, W(455, 984, .1), undefined, 6); trubka(M.bila, .003, [W(455, 984, .12), W(500, 940, .14), W(530, 925, .2), V(.45, 1.2, .3)]); });
dil('H6', () => { okr('k?', () => seda(V(.27, .8, .12), V(.27, .32, .17), V(.29, .19, .24))); okr('k?', () => med(V(.29, .19, .24), V(.31, .13, .33), V(.4, .12, .52), V(KX, .12, .56))); valec(.028, .028, .05, M.litina, V(KX - .02, .12, .56), [0, 0, Math.PI / 2], 10); });
dil('H2', () => { kvadr(.075, .055, .075, M.oranz, V(.52, 1.19, .275)); valec(.02, .02, .035, M.cerna, V(.468, 1.185, .275), [0, 0, Math.PI / 2]); });
dil('H3', () => budik(.041, cifernik('°C', 120, 150, '#f3dfae'), V(.74, 1.22, .54)));
dil('H4', () => { valec(.036, .036, .05, M.cervena, W(562, 936, .1), [Math.PI / 2, 0, 0]); valec(.037, .037, .035, M.cerna, W(562, 936, .142), [Math.PI / 2, 0, 0]); });
dil('G2', () => { valec(.018, .018, .035, M.bila, W(1248, 888, .08), [Math.PI / 2, 0, 0]); valec(.009, .009, .04, M.modra, W(1248, 888, .082), [Math.PI / 2, 0, 0]); });
// větrací mřížka
valec(.075, .075, .012, M.litina, W(713, 700, .005), [Math.PI / 2, 0, 0], 36); for (let i = -4; i <= 4; i++) kvadr(2 * Math.sqrt(.0045 - (i * .014) ** 2), .005, .008, M.sedy, W(713, 700 + i * 7.3, .012));

await dech(0.7);
// ---------- elektrika ----------
dil('F1', () => { kvadr(.24, .175, .09, M.bila, W(1096, 598, .045)); cedule(.225, .16, 720, (g, w, h) => {
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3c4145'; g.fillRect(18, 60, w - 36, 230); g.fillStyle = '#595f64'; g.fillRect(150, 110, 420, 130); ['#ff4637', '#ff4637', '#4b2a2a', '#4b2a2a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(200 + i * 60, 145, 10, 0, 7); g.fill(); });
  g.fillStyle = '#26292c'; g.font = '30px sans-serif'; ['1 přízemí', '2 1. NP', '3 2. NP', '4 koupelny'].forEach((t, i) => g.fillText(t, 40, 335 + i * 38)); }, W(1096, 598, .0915)); });
dil('F2', () => { const p = W(920, 840, .06); kvadr(.29, .21, .12, M.krabF, p); cedule(.285, .205, 720, (g, w, h) => { g.fillStyle = '#e2dcc2'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1d425'; g.fillRect(110, 45, 560, 42); g.fillStyle = '#222'; g.font = '700 26px sans-serif'; g.textAlign = 'center';[['Kotel tuhé', 180, 78], ['Provoz', 390, 78], ['Alarm', 580, 78], ['Termostat', 180, 436], ['podkroví', 180, 466]].forEach(t => g.fillText(...t)); for (const [x, y] of [[28, 28], [692, 28], [28, 490], [692, 490]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } }, W(920, 840, .1215)); });
const KNOFLIKY = {}, KOLEBKY = {};
for (const [id, x, y] of [['F2', 883, 818], ['F4', 921, 817], ['F5', 961, 816], ['F3', 878, 862]]) dil(id, () => { valec(.016, .018, .03, M.cerna, W(x, y, .136), [Math.PI / 2, 0, 0]); if (id !== 'F4' && id !== 'F5') KNOFLIKY[id] = skupina(q => { q.position.copy(W(x, y, .153)); kvadr(.006, .026, .008, M.bila, V(0, 0, 0)); }); });
dil('F6', () => { kvadr(.1, .055, .06, M.bila, W(872, 778, .05)); for (const x of [860, 885]) valec(.02, .02, .01, M.sedy, W(x, 778, .084), [Math.PI / 2, 0, 0]); });
trubka(M.cerna, .006, [W(1010, 640, .05), W(1020, 570, .03), W(1040, 560, .03)]); trubka(M.izolace, .008, [W(1040, 640, .04), W(1060, 672, .05), W(1085, 672, .06)]);

// ---------- levá stěna: filtr ----------
dil('A4', () => { for (const [y, z] of [[2.25, 1.17], [2.195, 1.22]]) { seda(V(.04, y + .05, z + .03), V(.04, y, z - .02), V(.04, y + .03, y > 2.2 ? .035 : .09), V(.04, 1.95, y > 2.2 ? .035 : .09)); valec(.013, .013, .03, M.mosaz, V(.04, y + .075, z + .042), [.45, 0, 0], 8); } });
okr('s', () => plast(V(.03, 2.36, .84), V(.05, 2.34, .84), V(.05, 1.72, .84), V(.07, 1.72, .3), V(.05, 1.72, .2)));
ventil('A1', V(.055, 1.72, .68), 'x', 270, .095, M.paka, 'x', .52);
dil('A2', () => { valec(.062, .055, .07, M.oranz, V(.13, 1.72, .5), undefined, 24); valec(.066, .066, .02, M.oranz, V(.13, 1.685, .5), undefined, 12); valec(.052, .042, .28, M.zelenaF, V(.13, 1.54, .5)); }, .83, V(.08, 1.72, .5));
dil('A3', () => { valec(.075, .075, .05, M.med, V(.07, 1.7, .22), [0, 0, Math.PI / 2], 40); valec(.035, .035, .054, M.ocel, V(.07, 1.7, .22), [0, 0, Math.PI / 2], 9); }, .85, V(.05, 1.72, .22));
dil('A5', () => kvadr(.035, .07, .07, M.litina, V(.017, 1.25, .5)));
kvadr(.04, .1, .1, M.bila, V(.02, 1.42, .86)); kvadr(.06, .14, .08, M.bila, V(.03, 1.22, .88)); kvadr(.03, .08, .09, M.litina, V(.015, 1.25, .34));
kvadr(.02, .03, .42, M.drevoT, V(.01, .95, .72)); for (const z of [.58, .72, .86]) { const o = dej(new THREE.TorusGeometry(.045, .006, 8, 20), M.drevoT, V(.04, .92, z), [0, Math.PI / 2, 0]); trubka(M.drevoT, .006, [V(.04, .87, z), V(.05, .3, z)]); }
trubka(M.drevo, .0115, [V(.09, 2.3, .98), V(.3, .02, 1.02)]);

// ---------- kotel Rojek ----------
let celoT; dil('H1', g => {
  g.position.set(KX + KW / 2, 0, KZ + KD / 2);
  const celo = platno(620, 1240, (c, w, h) => {
    c.fillStyle = '#26282a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c92a1c'; c.fillRect(0, 0, w, 420); c.fillStyle = '#1c1d1f'; c.fillRect(0, 420, w, 26);
    c.fillStyle = '#111'; c.fillRect(56, 70, 160, 100); c.fillStyle = '#f3e7c0'; c.fillRect(68, 82, 66, 76); c.fillRect(140, 82, 66, 76); c.strokeStyle = '#222'; c.lineWidth = 5; c.beginPath(); c.moveTo(100, 150); c.lineTo(86, 100); c.moveTo(172, 150); c.lineTo(192, 104); c.stroke();
    c.fillStyle = '#f0c419'; c.beginPath(); c.roundRect(200, 220, 330, 120, 26); c.fill(); c.fillStyle = '#1c1d1f'; c.beginPath(); c.roundRect(212, 232, 306, 96, 18); c.fill(); c.fillStyle = '#f0c419'; c.font = '900 74px sans-serif'; c.textAlign = 'center'; c.fillText('ROJEK', 365, 306);
  });
  celoT = celo; const mk = [smap(celo, { roughness: .45, metalness: .1 }), M.kotel, M.litina, M.litina, M.kotel, M.kotel]; dej(new THREE.BoxGeometry(KW, KH - .06, KD), mk, V(0, KH / 2 + .02, 0));
  kvadr(KW + .05, .025, KD + .05, M.litina, V(0, KH - .0, 0)); kvadr(KW - .06, .05, KD - .06, M.cerna, V(0, .025, 0));
});
const F = KX + KW, FZ = KZ + KD / 2;
dil('H12', () => { kvadr(.035, .29, .4, M.litina, V(F + .015, .56, FZ)); valec(.075, .075, .02, M.cerna, V(F + .04, .58, FZ), [0, 0, Math.PI / 2], 36); for (let i = 0; i < 4; i++) { const s = dej(new THREE.CircleGeometry(.062, 12, i * Math.PI / 2, Math.PI / 4), M.sedy, V(F + .0512, .58, FZ), [0, Math.PI / 2, 0]); s.castShadow = false; } trubka(M.ocel, .008, [V(F + .05, .63, FZ + .15), V(F + .07, .5, FZ + .17)]); });
// dvířka se závěsem vpravo při pohledu zepředu: uvnitř skupiny je závěs v nule a dvířka vedou ve směru z
const HZ = FZ - .2, zaves = (x, y, f) => skupina(g => { g.position.set(x, y, HZ); f(g); });
const saze = smap(platno(256, 128, (g, w, h) => { g.fillStyle = '#0b0a09'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = ['#2a2522', '#171412', '#3a332d'][i % 3]; g.fillRect(nahoda() * w, h * (1 - nahoda() ** 2 * .7), 2 + nahoda() * 7, 2); } }), { roughness: 1 });
const otvor = (y, h) => { const o = dej(new THREE.PlaneGeometry(.37, h), saze, V(F + .0015, y, FZ), [0, Math.PI / 2, 0]); o.castShadow = false; };
let dvirkaH13, dvirkaH15; otvor(.255, .19); otvor(.86, .15);
dil('H13', () => { dvirkaH13 = zaves(F - .002, .255, () => { kvadr(.035, .22, .4, M.litina, V(.017, 0, .2)); trubka(M.ocel, .008, [V(.052, .065, .35), V(.072, -.055, .37)]); }); });
{ const t = celoT.clone(); t.repeat.set(.8, .18 / 1.07); t.offset.set(.1, .72 / 1.07); t.needsUpdate = true; const c = M.cervena; dvirkaH15 = zaves(F + .002, .86, () => kvadr(.008, .18, .4, [smap(t, { roughness: .45, metalness: .1 }), M.cerna, c, c, c, c], V(.004, 0, .2))); }
citlive('H15', .02, .17, .4, V(F + .02, .86, FZ));
// ---------- krátké scénky: čištění palivových cest a vyhrabání popela ----------
const plynule = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const nastroj = (hlava, L) => skupina(g => { valec(.0055, .0055, L, M.ocel, V(L / 2, 0, 0), [0, 0, Math.PI / 2], 10); valec(.014, .012, .13, M.drevo, V(L + .05, 0, 0), [0, 0, Math.PI / 2], 14); hlava(); g.visible = false; });
const popelM = mat('#8d8780', 1), sazeM = mat('#161412', 1);
const drobky = (n, m, r) => Array.from({ length: n }, () => { const o = dej(new THREE.IcosahedronGeometry(r * (.6 + nahoda() * .8), 0), m, V(0, 0, 0), [nahoda() * 3, nahoda() * 3, 0]); o.visible = false; o.raycast = () => {}; o.userData.n = [nahoda(), nahoda(), nahoda()]; return o; });
const stetka = nastroj(() => { const m = mat('#c4161f', .8); valec(.024, .024, .13, m, V(0, 0, 0), [0, 0, Math.PI / 2], 16); for (let i = 0; i < 9; i++) valec(.031, .031, .005, m, V(-.06 + i * .015, 0, 0), [0, 0, Math.PI / 2], 14); }, .5);
const hrablo = nastroj(() => kvadr(.006, .07, .17, M.litina, V(0, -.01, 0)), .55);
const sazky = drobky(16, sazeM, .007), hrudky = drobky(27, popelM, .015);
const TX = F + .21, vana = skupina(g => { const h = .1, w = .27, d = .42, p = mat('#9aa0a5', .4, .8); kvadr(w, .006, d, p, V(TX, .004, FZ)); for (const q of [-1, 1]) { kvadr(w, h, .006, p, V(TX, h / 2, FZ + q * d / 2)); kvadr(.006, h, d, p, V(TX + q * w / 2, h / 2, FZ)); } g.visible = false; });
const kupa = dej(new THREE.SphereGeometry(1, 28, 12, 0, 7, 0, Math.PI / 2), popelM, V(TX, .008, FZ)); { const P = kupa.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + .1 * Math.sin(x * 9 + z * 5) * Math.sin(z * 11 - y * 7) + .05 * Math.sin(x * 23 + z * 19); P.setXYZ(i, x * k, y * k * (y > .02 ? 1 : 0), z * k); } kupa.geometry.computeVertexNormals(); } kupa.visible = false; kupa.raycast = () => {};
const SCENKY = {
  // t v sekundách, null = uklidit
  cisteni: { D: 7.5, klid: 2.7, f(t) {
    const je = t !== null; t ??= 0; dvirkaH15.rotation.y = je ? 1.95 * (plynule(t, .1, 1) - plynule(t, 6.5, 7.4)) : 0; stetka.visible = je && t > .7 && t < 6.6;
    // čtyři tahy, pokaždé v jiném místě otvoru
    const q = (t - 1.6) / 1.1, i = Math.max(0, Math.min(3, Math.floor(q))), ven = plynule(t, .7, 1.6) - plynule(t, 6, 6.6), z = [.1, -.06, .04, -.11], k = plynule(q, i, i + .3), zz = i ? z[i - 1] + (z[i] - z[i - 1]) * k : z[0];
    stetka.position.set(F + .1 + (1 - ven) * .35 - (q > 0 && q < 4 ? .27 * (1 - Math.cos((q % 1) * 2 * Math.PI)) / 2 : 0), .865, FZ + zz);
    sazky.forEach((o, n) => { const [a, b, c] = o.userData.n, u = (t - 2.3 - (n % 4) * 1.1 - a * .3) / .75; o.visible = je && u > 0; const w = Math.min(1, u); o.position.set(F + .05 + b * .12 * (.4 + w), Math.max(.006, .8 - .8 * w * w), FZ + z[n % 4] + (c - .5) * .16); });
  } },
  popel: { D: 9, klid: 5.2, f(t) {
    const je = t !== null; t ??= 0; dvirkaH13.rotation.y = je ? 1.95 * (plynule(t, .1, 1) - plynule(t, 7.9, 8.8)) : 0; hrablo.visible = je && t > .8 && t < 7.9; vana.visible = je;
    const q = (t - 1.7) / 1.8, i = Math.max(0, Math.min(2, Math.floor(q))), u = q - i, z = [.07, -.08, 0], ven = plynule(t, .8, 1.7) - plynule(t, 7.1, 7.8);
    const tah = q > 0 && q < 3 ? plynule(u, 0, .35) - plynule(u, .42, .85) : 0, x = F + .13 + (1 - ven) * .4 - .33 * tah, zz = i ? z[i - 1] + (z[i] - z[i - 1]) * plynule(u, 0, .3) : z[0];
    hrablo.position.set(x, .215, FZ + zz); hrablo.rotation.z = .16;
    hrudky.forEach((o, n) => { const [a, b, c] = o.userData.n, j = n % 3, s = q - j; o.visible = je && s > .42 && s < 1.02; const pad = Math.max(0, (s - .6 - a * .2) / .2); o.position.set(Math.min(TX + .07, x + .02 + b * .09), Math.max(.03, .175 + c * .025 - .15 * pad * pad), FZ + z[j] + (c - .5) * .17); });
    const v = [0, 1, 2].reduce((w, j) => w + plynule(q, j + .7, j + 1), 0) / 3; kupa.visible = je && v > .01; kupa.scale.set(.125 * (.6 + .4 * v), .1 * v, .2 * (.6 + .4 * v));
  } }
};
dil('H11', () => { const o = kvadr(.012, .095, .15, M.litina, V(F + .001, 1.012, FZ + .135)); o.material = PRUHL; o.castShadow = false; });
dil('H14', () => { valec(.014, .014, .07, M.mosaz, V(F - .03, KH + .04, KZ + .06)); trubka(M.ocel, .006, [V(F - .03, KH + .08, KZ + .06), V(F + .07, KH + .06, KZ + .06)]); for (let y = .2; y < KH + .05; y += .022) dej(new THREE.TorusGeometry(.0065, .0018, 5, 8), M.ocel, V(F + .07, y, KZ + .06), [0, (y / .022 | 0) % 2 * Math.PI / 2, 0]); });
dil('H8', () => { valec(.014, .014, .07, M.mosaz, V(KX - .03, .3, .5), [0, 0, Math.PI / 2], 8); valec(.017, .017, .02, M.litina, V(KX - .065, .3, .5), [0, 0, Math.PI / 2], 12); kvadr(.004, .045, .011, M.paka, V(KX - .035, .33, .515)); });
// bedničky s nářadím na kotli
for (const [x, z] of [[.665, .8], [.885, .76]]) skupina(g => { g.position.set(x, KH + .015, z); g.scale.setScalar(.8); g.rotation.y = x > .8 ? -.1 : .06; const [w, d, h] = [.26, .22, .07]; kvadr(w, .008, d, M.cerna, V(0, .004, 0)); for (const s of [-1, 1]) { kvadr(w, h, .008, M.cerna, V(0, h / 2, s * d / 2)); kvadr(.008, h, d, M.cerna, V(s * w / 2, h / 2, 0)); }
  [[M.modra, .5], [M.oranz, -.3], [M.ocel, 1.1], [M.paka, .1]].forEach(([m, a], i) => valec(.011, .013, .17, m, V(-.06 + i * .04, .03 + i * .008, -.02), [Math.PI / 2, 0, a], 10)); });
// vlevo od kotle: komíny, přetlakový ventil, kbelík
for (const [id, x] of [['H9', .12], ['H10', .37]]) dil(id, () => { kvadr(.17, .24, .02, M.litina, V(x, .72, .008)); kvadr(.15, .22, .02, M.krem, V(x, .72, .016)); });
kvadr(.44, .035, .012, M.ocel, V(.25, .74, .04)); 
dil('H7', () => { trubka(M.ocel, .015, [V(.27, .34, .19), V(.16, .34, .28)]); valec(.026, .026, .045, M.cervena, V(.14, .34, .3), [Math.PI / 2, 0, -.9]); }); dej(new THREE.CylinderGeometry(.11, .085, .22, 28, 1, true), mat('#17181a', .6, 0, { side: THREE.DoubleSide }), V(.15, .11, .3)); valec(.086, .086, .01, M.cerna, V(.15, .006, .3));

// ---------- drobnosti ----------
skupina(g => { g.position.set(1.15, 1.076, .3); g.scale.setScalar(.92); valec(.035, .038, .15, M.cervena, V(0, .075, 0)); valec(.014, .03, .05, M.cervena, V(0, .17, 0)); kvadr(.075, .028, .026, M.bila, V(-.012, .21, 0)); cedule(.05, .06, 100, (c, w, h) => { c.fillStyle = '#eee'; c.fillRect(0, 0, w, h); c.fillStyle = '#c5202a'; c.fillRect(0, 30, w, 30); }, V(0, .075, .0385)); });
skupina(g => { g.position.set(1.99, 1.7, .16); g.scale.setScalar(.85); valec(.05, .05, .3, M.cervena, V(0, .15, 0)); dej(new THREE.SphereGeometry(.05, 20, 10), M.cervena, V(0, .3, 0)); valec(.02, .02, .06, M.litina, V(0, .37, 0)); kvadr(.1, .02, .02, M.litina, V(-.03, .4, 0), [0, 0, .2]); });
kvadr(.04, .04, .3, M.litina, V(1.99, 1.68, .13));
skupina(g => { g.position.set(1.8, 0, .72); valec(.13, .14, .36, M.drevoT, V(0, .18, 0)); valec(.122, .125, .01, M.drevo, V(0, .362, 0)); dej(new THREE.CylinderGeometry(.125, .09, .23, 32, 1, true), mat('#8d9296', .45, .8, { side: THREE.DoubleSide }), V(0, .485, 0)); valec(.112, .1, .02, M.cerna, V(0, .53, 0)); const u = dej(new THREE.TorusGeometry(.125, .003, 6, 30, Math.PI), M.ocel, V(0, .6, 0), [1.25, 0, 0]); });

await dech(0.75);
// ---------- plynový kotel ----------
// Ve skutečnosti je hned za stěnou s trubkami. V modelu stojí vedle, aby byl vidět, trubky k němu vedou za zdí.
const zaobleny = (w, h, d, r, m, p) => { const t = new THREE.Shape(), x = -w / 2, y = -h / 2; t.moveTo(x + r, y); t.lineTo(x + w - r, y); t.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); t.lineTo(x + w, y + h - r); t.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); t.lineTo(x + r, y + h); t.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); t.lineTo(x, y + r); t.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); const b = Math.min(.008, d / 4), g = new THREE.ExtrudeGeometry(t, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -d / 2 + b); return dej(g, m, p); };
const vlnovec = (m, r, body, n = 34) => { const k = new THREE.CatmullRomCurve3(body); dej(new THREE.TubeGeometry(k, 44, r, 12), m); for (let i = 0; i <= n; i++) { const o = dej(new THREE.TorusGeometry(r * 1.04, r * .17, 6, 16), m, k.getPoint(i / n)); o.lookAt(k.getPoint(i / n).add(k.getTangent(i / n))); } };
// tři režimy kotle, stejný obrázek je na displeji i na tlačítkách
const REZIMY = {
  off: ['Vypnuto', 'Kotel nehřeje vodu ani netopí. Tak má být, když se topí pevnými palivy.', 'M12 3v9M7 6.4a7.5 7.5 0 1 0 10 0'],
  zima: ['Sněhulák', 'Topení i ohřev vody. Vždy se nejdřív ohřeje voda a teprve potom se topí.', 'M12 11.2a5 5 0 1 0 .01 0M12 5a3.1 3.1 0 1 0 .01 0M8.6 5h6.8M10 4.8V2h4v2.8M7.2 14L3 11M16.8 14l4.2-3'],
  leto: ['Deštník', 'Letní režim, kotel jen ohřívá vodu.', 'M3 12a9 8.5 0 0 1 18 0zM12 3.5V2M12 12v7a2.2 2.2 0 0 0 4.4 0']
};
const displejT = platno(200, 120, () => {}); let rezimTed = '';
function rezim(k) { if (k === rezimTed) return; rezimTed = k; const g = displejT.image.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = k === 'off' ? '#0d1a26' : '#1f4a74'; g.fillRect(0, 0, 200, 120); g.translate(46, 6); g.scale(4.5, 4.5); g.strokeStyle = '#ffffff'; g.lineWidth = 1.9; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(REZIMY[k][2])); displejT.needsUpdate = true; }
rezim('zima');
const displej = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: displejT, emissiveIntensity: .75, roughness: .2 });
const PLX = 2.98, PLY = 1.5;
const plyn = skupina(g => {
  g.position.set(PLX, 0, 0); const B = PLY, dr = smap(platno(256, 512, (q, w, h) => { q.fillStyle = '#c99a63'; q.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { q.fillStyle = nahoda() > .5 ? '#e0b98444' : '#94683a33'; q.fillRect(nahoda() * w, nahoda() * h, 1 + nahoda() * 2, 60 + nahoda() * 260); } }), { roughness: .5 });
  kvadr(1.16, 3.1, .1, M.zed, V(0, 1.55, -.06)); kvadr(1.16, .1, .75, M.podlaha, V(0, -.05, .27));
  for (const x of [-.4, .4]) kvadr(.022, 2.62, .46, dr, V(x, 1.31, .225)); kvadr(.822, .022, .46, dr, V(0, 2.62, .225));
  kvadr(.78, .022, .1, dr, V(0, 1.42, .405)); for (const x of [-.31, .31]) kvadr(.16, .022, .36, dr, V(x, 1.42, .18)); // police s výřezem pro trubky
  kvadr(.78, .022, .44, dr, V(0, .9, .22)); kvadr(.78, .86, .02, dr, V(0, .455, .43)); kvadr(.004, .8, .004, M.drevoT, V(0, .455, .442)); for (const x of [-.03, .03]) valec(.006, .006, .1, M.ocel, V(x, .72, .452));
  dil('I0', () => {
    zaobleny(.44, .78, .27, .018, M.bila, V(0, B + .43, .16)); zaobleny(.432, .5, .03, .014, M.bila, V(0, B + .56, .303)); zaobleny(.432, .256, .034, .014, M.bila, V(0, B + .174, .303));
    valec(.006, .006, .44, M.bila, V(.0, B + .565, .3175)); kvadr(.0015, .49, .002, M.sedy, V(.1, B + .56, .3185)); valec(.05, .05, .16, M.bila, V(0, B + .9, .16)); valec(.056, .056, .03, M.bila, V(0, B + .85, .16)); valec(.05, .05, .5, M.bila, V(0, B + 1.2, .16));
    for (const x of [-.19, .19]) valec(.006, .006, .004, M.sedy, V(x, B + .27, .321), [Math.PI / 2, 0, 0], 14);
    cedule(.07, .012, 280, (q, w, h) => { q.fillStyle = '#f4f2ec'; q.fillRect(0, 0, w, h); q.fillStyle = '#77736a'; q.font = '600 34px sans-serif'; q.fillText('VICTRIX TERA', 4, 38); }, V(-.13, B + .21, .3208));
  });
  dil('I2', () => { zaobleny(.145, .1, .012, .012, mat('#e4dfd2', .5), V(0, B + .175, .324)); const d = dej(new THREE.BoxGeometry(.05, .03, .004), displej, V(0, B + .194, .331)); d.castShadow = false;
    for (const [x, y] of [[-.052, .205], [-.052, .178], [.052, .205], [.052, .178], [-.037, .147], [0, .147], [.037, .147]]) { valec(.0088, .0088, .005, M.sedy, V(x, B + y, .3315), [Math.PI / 2, 0, 0], 20); valec(.0072, .0078, .004, M.cerna, V(x, B + y, .3345), [Math.PI / 2, 0, 0], 20); }
    cedule(.07, .014, 280, (q, w, h) => { q.fillStyle = '#e4dfd2'; q.fillRect(0, 0, w, h); q.fillStyle = '#b3121d'; q.font = '800 40px sans-serif'; q.textAlign = 'center'; q.fillText('IMMERGAS', w / 2, 42); }, V(0, B + .1325, .3305)); });
  dil('I3', () => budik(.02, cifernik('bar', 6, 175), V(.155, B + .19, .312), M.litina));
  for (const [id, x, z] of [['I4', .035, -1], ['I5', .09, 1]]) dil(id, () => { kvadr(.026, .018, .006, M.cerna, V(x, B + .07, .323)); KOLEBKY[id] = kvadr(.018, .012, .006, M.litina, V(x, B + .07, .327), [0, .22 * z, 0]); cedule(.013, .017, 100, (q, w, h) => { q.fillStyle = '#f4f2ec'; q.fillRect(0, 0, w, h); q.strokeStyle = '#1b1414'; q.lineWidth = 17; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(20, 24); q.lineTo(78, 20); q.lineTo(24, 106); q.lineTo(82, 104); q.stroke(); }, V(x + z * .021, B + .07, .3212)); cedule(.026, .008, 90, (q, w, h) => { q.fillStyle = '#f4f2ec'; q.fillRect(0, 0, w, h); q.fillStyle = '#333'; q.font = '700 26px sans-serif'; q.fillText('0', 4, 24); q.fillText('1', w - 18, 24); }, V(x, B + .086, .3212)); });
  [-.11, -.05, .035, .09].forEach((x, i) => okr(i < 2 ? 't' : 'b', () => dil('I6', () => { trubka(M.med, .0095, [V(x, B + .05, .2), V(x, B - .03, .2), V(x + (i === 1 ? .025 : 0), B - .07, .1), V(x + (i === 1 ? .025 : 0), B - .42, .1), V(x + (i === 1 ? .025 : 0), B - .45, -.02)]); valec(.013, .013, .02, M.med, V(x + (i === 1 ? .025 : 0), B - .1, .1)); valec(.013, .013, .02, M.med, V(x + (i === 1 ? .025 : 0), B - .37, .1)); })));
  plast(V(-.33, 2.6, .12), V(-.33, 1.2, .12), V(-.33, 1.18, -.02)); ventil('I1', V(-.33, B + .1, .12), 'y', 90, .06, mat('#e9c51f', .4), 'z', .56);
  dil('I9', () => vlnovec(M.sedy, .015, [V(-.08, B + .05, .24), V(-.1, B - .06, .24), V(-.2, B - .16, .16), V(-.28, B - .17, .1), V(-.33, B - .12, -.01)]));
  dil('I10', () => { for (const [d, m] of [[0, M.bila], [.01, M.cerna], [.019, M.bila], [.028, M.sedy]]) trubka(m, .0045, [V(.15 + d, B + .05, .22), V(.16 + d, B - .1, .14), V(.15 + d, B - .3, .1), V(.12 + d, B - .45, .04)]); kvadr(.045, .05, .03, M.cerna, V(.18, B - .13, .135)); kvadr(.024, .03, .003, M.bila, V(.18, B - .125, .152)); });
  dil('I11', () => kvadr(.016, .035, .016, M.paka, V(.125, B + .02, .24)));
  dil('I7', () => { zaobleny(.13, .17, .06, .008, M.krem, V(.3, B - .2, .02)); kvadr(.05, .05, .02, M.bila, V(.3, B - .18, .055)); kvadr(.01, .016, .012, M.cerna, V(.305, B - .18, .068)); });
  dil('I8', () => { zaobleny(.075, .11, .03, .012, M.bila, V(.33, B - .01, .4)); for (let i = 0; i < 4; i++) kvadr(.04, .003, .002, M.sedy, V(.33, B + .015 + i * .008, .416)); valec(.005, .005, .003, M.paka, V(.33, B - .025, .416), [Math.PI / 2, 0, 0], 12); });
}, scene);
// trubky od kotle za zdí k prostupům do kotelny
const zaZdi = skupina(() => { [[908, 604], [877, 640], [816, 700], [781, 612]].forEach(([x, y], i) => { const k = W(x, y, 0), z = -.17 - i * .035, X = PLX - .11 + [0, .085, .145, .2][i], Y = PLY - .45; okr(i ? 'n' : 't', () => med(V(X, Y, -.02), V(X, Y, z), V(X, k.y - i * .05 + .06, z), V(k.x, k.y - i * .05 + .06, z), V(k.x, k.y, z), V(k.x, k.y, -.02))); }); }, scene);

// ---------- Darling, samostatná místnost ----------
// Přesná poloha místnosti vůči kotelně není známá, v modelu stojí vlevo od schodů.
const zelenaL = new THREE.MeshPhysicalMaterial({ color: '#12502a', roughness: .3, clearcoat: .7, clearcoatRoughness: .2 });
// zástrčka: 0 = leží na zemi, 1 = je v zásuvce; kabel se pokaždé natáhne za ní
let zastr = null, kabel = null; const NA_ZEMI = new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), V(.7, 0, .7).normalize()), ROVNE = new THREE.Quaternion();
function zastrcka(u) {
  if (!zastr) { zastr = skupina(() => { valec(.026, .02, .075, M.bila, V(0, 0, .02), [-Math.PI / 2, 0, 0]); valec(.029, .029, .028, M.paka, V(0, 0, -.03), [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) valec(.0035, .0035, .03, M.mosaz, V(.013 * Math.cos(i * 1.57 + .8), .013 * Math.sin(i * 1.57 + .8), -.05), [Math.PI / 2, 0, 0], 8); }); kabel = dej(new THREE.BufferGeometry(), M.cerna); }
  const e = plynule(u, 0, .75), z = plynule(u, .78, 1), P = V(.28, .035, 1.06).lerp(V(.12, 1.27, .2), e); P.y += Math.sin(e * Math.PI) * .12; P.z += Math.sin(e * Math.PI) * .12 - z * .088; zastr.position.copy(P); zastr.quaternion.slerpQuaternions(NA_ZEMI, ROVNE, plynule(u, 0, .6));
  const T = V(0, 0, .055).applyQuaternion(zastr.quaternion).add(P), T2 = V(0, 0, .13).applyQuaternion(zastr.quaternion).add(P); T2.y = Math.max(.02, T2.y - .03 * e); const m = (a, b) => a.clone().lerp(b, e);
  const k = new THREE.CatmullRomCurve3([V(.4, .43, .62), m(V(.22, .28, .7), V(.3, .3, .68)), m(V(.14, .03, .74), V(.2, .3, .62)), m(V(.14, .022, .9), V(.14, .75, .42)), T2, T]); kabel.geometry.dispose(); kabel.geometry = new THREE.TubeGeometry(k, 56, .0065, 10);
}
const darling = skupina(g => {
  g.position.set(-1.62, 0, 3.1);
  const dl = smap(platno(512, 512, (q, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { q.fillStyle = ['#a58f80', '#9b8474', '#ad9a8b'][(i * 3 + j * 5) % 3]; q.fillRect(i * 64, j * 64, 64, 64); q.strokeStyle = '#6d5c50'; q.lineWidth = 3; q.strokeRect(i * 64, j * 64, 64, 64); } }), { roughness: .6 });
  kvadr(1.06, .08, 1.62, dl, V(.53, -.04, .78)); kvadr(1.12, 1.95, .06, M.zed, V(.5, .975, -.03)); kvadr(.06, 1.95, 1.62, M.zed, V(-.03, .975, .78)); kvadr(.14, .42, 1.62, M.zed, V(1.0, .21, .78)); kvadr(.145, .03, 1.62, M.modra, V(1.0, .42, .78));
  dil('J1', () => { // ležatý buben s vypouklými čely
    const t = [[0, -.235], [.12, -.232], [.21, -.215], [.262, -.182], [.283, -.15], [.285, -.05], [.285, .05], [.283, .15], [.262, .182], [.21, .215], [.12, .232], [0, .235]].map(q => new THREE.Vector2(...q)); const k = new THREE.SplineCurve(t).getPoints(60).map(q => new THREE.Vector2(Math.max(0, q.x), q.y));
    dej(new THREE.LatheGeometry(k, 56), zelenaL, V(.46, .72, .36), [0, 0, Math.PI / 2]); for (const x of [-.14, 0, .14]) dej(new THREE.TorusGeometry(.285, .004, 8, 60), zelenaL, V(.46 + x, .72, .36), [0, Math.PI / 2, 0]);
    for (const x of [.33, .59]) { for (const z of [.2, .52]) kvadr(.03, .5, .03, zelenaL, V(x, .25, z), [z > .3 ? -.1 : .1, 0, 0]); kvadr(.03, .03, .36, zelenaL, V(x, .06, .36)); } kvadr(.3, .012, .17, zelenaL, V(.46, .3, .5)); valec(.02, .02, .03, M.mosaz, V(.46, 1.01, .36), undefined, 6);
  });
  dil('J2', () => { const m = mat('#2f6e5b', .42); valec(.062, .062, .2, m, V(.46, .37, .6), [Math.PI / 2, 0, 0]); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * Math.PI; kvadr(.004, .012, .17, m, V(.46 + Math.cos(a) * .065, .37 + Math.sin(a) * .065, .6), [0, 0, a + Math.PI / 2]); } valec(.066, .06, .03, m, V(.46, .37, .71), [Math.PI / 2, 0, 0]); valec(.035, .035, .004, M.cerna, V(.46, .37, .727), [Math.PI / 2, 0, 0]); kvadr(.06, .04, .07, M.cerna, V(.46, .45, .6)); valec(.075, .075, .07, M.litina, V(.46, .37, .47), [Math.PI / 2, 0, 0]); });
  trubka(M.bila, .006, [V(.49, .45, .62), V(.6, .42, .74), V(.7, .5, .7), V(.77, .86, .5)], .07);
  trubka(M.ocel, .014, [V(.7, .72, .36), V(.8, .72, .36), V(.8, 1.12, .36)]); trubka(M.plast, .018, [V(.8, .72, .36), V(.8, .6, .4), V(.8, .6, .56)]);
  dil('J3', () => budik(.052, cifernik('bar', 10, 262), V(.8, 1.17, .38), M.litina)); dil('J4', () => { zaobleny(.07, .1, .055, .006, M.cerna, V(.8, .9, .385)); });
  dil('J5', () => { valec(.036, .036, .13, M.ocel, V(.8, .6, .66), [Math.PI / 2, 0, 0]); valec(.043, .043, .018, M.mosaz, V(.8, .6, .6), [Math.PI / 2, 0, 0], 8); valec(.043, .043, .018, M.mosaz, V(.8, .6, .73), [Math.PI / 2, 0, 0], 8); valec(.018, .018, .05, M.mosaz, V(.8, .56, .68), undefined, 8); });
  ventil('J6', V(.8, .6, .86), 'x', 0, .15, M.paka, '-x', .95); trubka(M.plast, .02, [V(.8, .6, .56), V(.8, .6, 1.02), V(1.36, .6, 1.02), V(1.36, 1.86, 1.02), V(1.36, 1.86, -2.35), V(1.36, 1.72, -2.35), V(1.68, 1.72, -2.35)], .07);
  trubka(M.ocel, .009, [V(.8, .6, .5), V(.69, .6, .5), V(.69, .36, .56)]); ventil('J7', V(.69, .47, .528), 'y', 180, .06, M.paka, 'z', .52);
  dil('J9', () => { trubka(M.modra, .0115, [V(.69, .35, .56), V(.69, .16, .6), V(.72, .03, .8), V(.62, .02, 1.0)], .09); for (let i = 0; i < 4; i++) dej(new THREE.TorusGeometry(.15 - (i % 2) * .014, .0115, 10, 48), M.modra, V(.56, .015 + i * .021, 1.16), [Math.PI / 2, 0, i]); valec(.015, .013, .05, M.oranz, V(.7, .09, 1.2), [.4, 0, .6]); });
  dil('J8', () => { zaobleny(.09, .13, .05, .01, M.bila, V(.12, 1.28, .025)); valec(.031, .031, .03, M.paka, V(.12, 1.27, .06), [Math.PI / 2, 0, 0]); valec(.034, .034, .008, M.bila, V(.12, 1.31, .07), [1.0, 0, 0]); zastrcka(0); });
}, scene);

await dech(0.8);
// ---------- neon ----------
const neon = skupina(g => {
  const ob = (cx, cy, r, a, b, ry = r) => { const o = []; for (let i = 0; i <= 18; i++) { const t = (a + (b - a) * i / 18) * Math.PI / 180; o.push([cx + r * Math.cos(t), cy + ry * Math.sin(t)]); } return o; };
  const P = { // písmena jako tahy trubičkou: [šířka, ...tahy]
    K: [1.05, [[0, 1.65], [0, 0]], [[.95, 1.65], [0, .72]], [[.34, 1.04], [1.02, 0]]], o: [1, ob(.5, .5, .5, 90, 450)], t: [.66, [[.24, 1.5], [.24, .3], ...ob(.52, .28, .28, 180, 280)], [[0, 1], [.62, 1]]],
    e: [1, [[.03, .52], [.97, .52], ...ob(.5, .5, .48, 12, 318)]], l: [.12, [[.06, 1.7], [.06, 0]]], n: [.8, [[0, 1], [0, 0]], [[0, .55], ...ob(.4, .58, .4, 180, 0, .42), [.8, 0]]], a: [.98, ob(.48, .5, .48, 0, 360), [[.98, 1], [.98, 0]]],
    U: [1.1, [[0, 1.65], [0, .55], ...ob(.55, .55, .55, 180, 360), [1.1, 1.65]]], B: [.95, [[0, .86], [.5, .86], ...ob(.5, 1.255, .395, -80, 90), [0, 1.65], [0, 0], [.52, 0], ...ob(.52, .43, .43, -80, 90), [.5, .86]]],
    'č': [.88, ob(.5, .5, .5, 45, 315), [[.24, 1.6], [.5, 1.32], [.76, 1.6]]], k: [.76, [[0, 1.7], [0, 0]], [[.7, 1], [0, .4]], [[.25, .62], [.74, 0]]], 'ů': [.8, [[0, 1], [0, .42], ...ob(.4, .42, .4, 180, 360, .42), [.8, 1]], [[.8, 1], [.8, 0]], ob(.4, 1.42, .17, 0, 360)], ' ': [.35]
  };
  const E = .096, tahy = [];
  const napis = (t, y, barva) => { const w = [...t].reduce((q, c) => q + P[c][0] + .27, -.27); let x = -w / 2; for (const c of t) { for (const q of P[c].slice(1)) tahy.push([q.map(([a, b]) => [(x + a) * E, y + b * E]), barva]); x += P[c][0] + .27; } };
  const RU = '#ff2d62', TY = '#17d9ff', OR = '#ff8a1f';
  napis('Kotelna', .085, RU); napis('U Bočků', -.17, TY);
  tahy.push([[[-.02, .3], [-.058, .335], [-.056, .38], [-.03, .415], [-.02, .465], [.02, .42], [.034, .385], [.05, .4], [.06, .355], [.045, .315], [.02, .3], [-.02, .3]], OR]);
  g.position.set(1.555, 2.68, .045);
  const deska = kvadr(.88, .84, .014, new THREE.MeshStandardMaterial({ color: '#15161c', roughness: .35 }), V(0, .13, -.03)); for (const x of [-.39, .39]) for (const y of [-.24, .5]) valec(.009, .009, .012, M.ocel, V(x, y, -.02), [Math.PI / 2, 0, 0], 12);
  for (const [b, c] of tahy) {
    const v = b.map(([x, y]) => V(x, y, 0)), k = new THREE.CurvePath(); for (let i = 1; i < v.length; i++) if (v[i].distanceTo(v[i - 1]) > 1e-4) k.add(new THREE.LineCurve3(v[i - 1], v[i]));
    const jadro = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#fff'), .5), toneMapped: false }), o = dej(new THREE.TubeGeometry(k, Math.max(4, v.length * 3), .0048, 10), jadro); o.castShadow = o.receiveShadow = false;
    for (const e of [v[0], v[v.length - 1]]) dej(new THREE.SphereGeometry(.0048, 10, 8), jadro, e).castShadow = false;
  }
  const W0 = 1.15, H0 = 1.0, sv = platno(1150, 1000, (q, w, h) => { q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.lineCap = q.lineJoin = 'round'; q.globalCompositeOperation = 'lighter';
    for (const [sir, jas, roz] of [[13, .95, 5], [30, .55, 22], [60, .4, 70]]) { q.filter = `blur(${roz}px)`; q.globalAlpha = jas; q.lineWidth = sir; for (const [b, c] of tahy) { q.strokeStyle = c; q.beginPath(); b.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo']((x / W0 + .5) * w, (.5 - (y - .13) / H0) * h)); q.stroke(); } } });
  const zar = dej(new THREE.PlaneGeometry(W0, H0), new THREE.MeshBasicMaterial({ map: sv, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), V(0, .13, -.0215)); zar.castShadow = zar.receiveShadow = false; g.userData.zar = zar;
}, scene);
neon.userData.id = 'N0'; klik.push(neon);
const neonSvit = [new THREE.PointLight('#ff3d70', .35, 2.6, 1.8), new THREE.PointLight('#21d4ff', .3, 2.4, 1.8)]; neonSvit[0].position.set(1.5, 2.85, .3); neonSvit[1].position.set(1.55, 2.5, .3); scene.add(...neonSvit);

// ---------- světlo ----------
const obloha = new THREE.HemisphereLight('#f3f6ff', '#5a4c40', .6); scene.add(obloha);
const lampa = new THREE.SpotLight('#fff1dc', 52, 0, .92, .7, 1.7); lampa.position.set(1.7, 5.0, 4.2); lampa.target.position.set(.95, 1.0, 1.0); lampa.castShadow = true; lampa.shadow.mapSize.set(2048, 2048); lampa.shadow.bias = -.0004; lampa.shadow.normalBias = .012; lampa.shadow.radius = 5; scene.add(lampa, lampa.target);
const zadni = new THREE.DirectionalLight('#dfe9ff', 1.5); zadni.position.set(.4, 3.4, -4); scene.add(zadni);
const bocni = new THREE.DirectionalLight('#ffe9d2', .8); bocni.position.set(-3, 3, 2.5); scene.add(bocni);


export { THREE, OrbitControls, renderer, scene, canvas, V, W, $, klik, PAKY, KNOFLIKY, KOLEBKY, DLAZDICE, SIRKA, HLOUBKA, zdi, prava, plyn, zaZdi, darling, levaPlus, neon, neonSvit, lampa, obloha, zadni, bocni, svitidlo, displej, dej, mat, SCENKY, REZIMY, rezim, zastrcka, PSI, dech, RURY };
