// Pejsci: tvar je hladké spojení koulí a zaoblených válců, z něj se vytvoří povrch.
import * as THREE from 'three';
import TVARY from './pejsci-tvary.js';
// část: [ax,ay,az, bx,by,bz, r1, r2], volitelně zploštění [sx,sy,sz] kolem prvního bodu
function pole(casti, k) {
  return (x, y, z) => {
    let d = 9;
    for (const c of casti) {
      const s = c[8]; let px = x - c[0], py = y - c[1], pz = z - c[2], m = 1; if (s) { px /= s[0]; py /= s[1]; pz /= s[2]; m = Math.min(...s); }
      const bx = c[3] - c[0], by = c[4] - c[1], bz = c[5] - c[2], l = bx * bx + by * by + bz * bz, t = l ? Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / l)) : 0;
      const e = (Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (c[6] + (c[7] - c[6]) * t)) * m, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25;
    }
    return d;
  };
}
// Výpočet povrchu trvá vteřiny, proto je výsledek uložený v pejsci-tvary.js (v pořadí volání).
// Po úpravě tvaru nebo barvy psa se v tom souboru musí nechat jen `export default [];`, pak se povrch počítá znovu.
let poradi = 0; export const NOVE = [];
function povrch(...a) {
  const h = TVARY[poradi++]; if (!h) { const g = spocitej(...a); NOVE.push(g); return g; }
  const g = new THREE.BufferGeometry(); ['position', 'normal', 'color'].forEach((k, i) => g.setAttribute(k, new THREE.BufferAttribute(h[i], 3))); g.setIndex(new THREE.BufferAttribute(h[3], 1)); return g;
}
function spocitej(f, [x0, y0, z0], [x1, y1, z1], krok, barva) { // síť „surface nets“
  const nx = Math.ceil((x1 - x0) / krok) + 1, ny = Math.ceil((y1 - y0) / krok) + 1, nz = Math.ceil((z1 - z0) / krok) + 1, D = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[I(i, j, k)] = f(x0 + i * krok, y0 + j * krok, z0 + k * krok);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], C = [], T = [], R = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], H = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new THREE.Color();
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = R.map(([a, b, e]) => D[I(i + a, j + b, k + e)]); let n = 0, s = [0, 0, 0];
    for (const [a, b] of H) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); n++; for (let q = 0; q < 3; q++) s[q] += R[a][q] + (R[b][q] - R[a][q]) * t; }
    if (!n) continue; const x = x0 + (i + s[0] / n) * krok, y = y0 + (j + s[1] / n) * krok, z = z0 + (k + s[2] / n) * krok, e = .002, g = new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
    V[I(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(g.x, g.y, g.z); c.set(barva(x, y, z)); C.push(c.r, c.g, c.b);
  }
  const q = (a, b, e, d, o) => o ? T.push(a, b, e, a, e, d) : T.push(a, e, b, a, d, e);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = D[I(i, j, k)] < 0;
    if (a !== D[I(i + 1, j, k)] < 0) q(V[I(i, j - 1, k - 1)], V[I(i, j, k - 1)], V[I(i, j, k)], V[I(i, j - 1, k)], a);
    if (a !== D[I(i, j + 1, k)] < 0) q(V[I(i - 1, j, k - 1)], V[I(i - 1, j, k)], V[I(i, j, k)], V[I(i, j, k - 1)], a);
    if (a !== D[I(i, j, k + 1)] < 0) q(V[I(i - 1, j - 1, k)], V[I(i, j - 1, k)], V[I(i, j, k)], V[I(i - 1, j, k)], a);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(T); return g;
}
const srst = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .8 }), leskle = new THREE.MeshStandardMaterial({ color: '#0b0908', roughness: .12 }), cumak = new THREE.MeshStandardMaterial({ color: '#141212', roughness: .35 }), bile = new THREE.MeshBasicMaterial({ color: '#ffffff' }), duhovka = new THREE.MeshStandardMaterial({ color: '#2c170b', roughness: .2 });
const pridej = (g, geo, m, p, s) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); if (s) o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const oko = (g, [x, y, z], r, [dx, dy, dz]) => { pridej(g, new THREE.SphereGeometry(r, 20, 14), duhovka, [x, y, z]); pridej(g, new THREE.SphereGeometry(r * .8, 18, 12), leskle, [x + dx * r * .35, y + dy * r * .35, z + dz * r * .35]); pridej(g, new THREE.SphereGeometry(r * .2, 8, 6), bile, [x + dx * r * 1, y + r * .45, z + dz * r * 1]); };
const chlupy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide, envMapIntensity: .7 }), jazykM = new THREE.MeshStandardMaterial({ color: '#d9637a', roughness: .38 });
let zrno = 11; const nah = () => (zrno = (zrno * 16807) % 2147483647) / 2147483647;
function srstNa(g, geo, delka, kolik, smer) { // smer(x,y,z) = [sx,sy,sz, násobek délky]
  const P = geo.attributes.position, N = geo.attributes.normal, C = geo.attributes.color, p = [], n = [], c = [], a = new THREE.Vector3(), m = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i); m.fromBufferAttribute(N, i); const [sx, sy, sz, k] = smer(a.x, a.y, a.z); if (k <= 0) continue;
    for (let j = 0; j < kolik; j++) {
      t.set(nah() - .5, nah() - .5, nah() - .5).cross(m).normalize(); b.copy(a).addScaledVector(t, .004 * nah()); d.set(sx + (nah() - .5) * .5, sy + (nah() - .5) * .5, sz + (nah() - .5) * .5); d.addScaledVector(m, -d.dot(m)).normalize().multiplyScalar(1).addScaledVector(m, .34).normalize(); t.crossVectors(d, m).normalize().multiplyScalar(.00075);
      const l = delka * k * (.65 + nah() * .6), v = .8 + nah() * .75; p.push(b.x - t.x, b.y - t.y, b.z - t.z, b.x + t.x, b.y + t.y, b.z + t.z, b.x + d.x * l, b.y + d.y * l, b.z + d.z * l);
      for (let q = 0; q < 3; q++) { n.push(m.x, m.y, m.z); c.push(C.getX(i) * v, C.getY(i) * v, C.getZ(i) * v); }
    } }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const o = new THREE.Mesh(h, chlupy); o.receiveShadow = true; o.raycast = () => {}; g.add(o);
}
// ocas zvlášť, aby se dal otáčet kolem kořene
function ocas(g, casti, koren, meze, barva, delka) {
  const o = new THREE.Group(), v = new THREE.Group(), s = povrch(pole(casti, .02), ...meze, .0046, barva); o.position.set(...koren); v.position.set(...koren.map(q => -q)); o.add(v); g.add(o); pridej(v, s, srst, [0, 0, 0]);
  const [a, b] = [casti[0], casti[casti.length - 1]], d = [b[3] - a[0], b[4] - a[1], b[5] - a[2]]; srstNa(v, s, delka, 2, () => [...d, 1]); g.userData.ocas = o;
}
const zrc = c => [c, [c[0], c[1], -c[2], c[3], c[4], -c[5], c[6], c[7], c[8]]];
const mez = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; // plynulý přechod barvy
const vzd = (x, y, z, a, b, c) => Math.hypot(x - a, y - b, z - c);

// žíhaný buldoček, sedí a dívá se před sebe (osa x)
export function buldocek() {
  const g = new THREE.Group();
  const telo = [
    [-.09, .1, 0, .04, .2, 0, .092, .1], [.05, .2, 0, .075, .23, 0, .098, .085], [.08, .27, 0, .115, .345, 0, .072, .07],
    ...zrc([.095, .185, .058, .118, .03, .064, .04, .027]), ...zrc([.12, .022, .064, .145, .02, .066, .026, .023]),
    ...zrc([-.065, .095, .075, -.02, .085, .1, .066, .05]), ...zrc([-.02, .03, .102, .06, .022, .108, .027, .022])
  ];
  const hlava = [[.116, .388, 0, .116, .388, 0, .082, .082, [1, .88, 1.2]], [.148, .356, 0, .167, .354, 0, .052, .045, [1, .84, 1.42]], ...zrc([.128, .345, .054, .13, .34, .05, .038, .036]),
    ...zrc([.18, .352, .024, .172, .331, .052, .03, .025]), [.135, .306, 0, .177, .292, 0, .033, .026, [1, .72, 1.65]], ...zrc([.158, .424, .036, .148, .43, .054, .022, .022])];
  const usi = zrc([.106, .432, .066, .096, .478, .086, .04, .026, [.36, 1, 1]]);
  // otevřená tlama do úsměvu: výřez, který jde ke koutkům nahoru
  const tlama = (x, y, z) => (Math.hypot((x - .19) / .062, (y - .3125 - z * z * 8) / .012, z / .068) - 1) * .0125;
  const f1 = pole(telo, .035), f2 = pole(usi, .01), f3 = pole(hlava, .013), sp = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, f = (x, y, z) => { const h = sp(f3(x, y, z), f2(x, y, z), .016), t = -tlama(x, y, z); return sp(f1(x, y, z), t > h - .004 ? -sp(-h, -t, .004) : h, .024); };
  const barva = (x, y, z) => {
    const sum = Math.sin(x * 311 + y * 170) * Math.sin(z * 290 + y * 133), v = Math.sin((x * .8 + y * .5) * 150 + Math.sin(y * 71 + z * 43) * 2.4 + Math.sin(z * 97 + x * 39) * 2.1), w = Math.sin(x * 23 + 1) * Math.sin(y * 19 + z * 26);
    let c = new THREE.Color('#171311').lerp(new THREE.Color('#5a4230'), Math.max(0, v - .35) * (.42 + .3 * w + .3 * sum));
    if (x > .13 && y < .352 && y > .26) c.lerp(new THREE.Color('#a39a92'), mez(x, .135, .19) * mez(-y, -.352, -.322) * .8);          // šedivá bradička
    if (x > .12 && tlama(x, y, z) < .0016) c = new THREE.Color('#5a1f26');
    c.lerp(new THREE.Color('#d9d2c8'), .8 * mez(vzd(x, y * .72, z * 1.25, .15, .139, 0), .046, .034)); if (Math.abs(z) > .05 && y > .44 && x > .104) c.lerp(new THREE.Color('#8a5f58'), .9 * mez(y, .445, .46) * mez(-y, -.49, -.475) * mez(vzd(x, 0, Math.abs(z), .108, 0, .076), .026, .014));  // náprsenka, vnitřek uší
    return c;
  };
  const kuze = povrch(f, [-.23, -.012, -.16], [.25, .54, .16], .0056, barva); pridej(g, kuze, srst, [0, 0, 0]);
  srstNa(g, kuze, .0055, 2, (x, y, z) => [x > .13 && y > .3 ? -1 : -.35, y > .3 && x > .05 ? -.1 : -1, z * 3, vzd(x, y, Math.abs(z), .176, .398, .053) < .024 || (x > .19 && y > .355) || (x > .12 && tlama(x, y, z) < .005) ? 0 : y > .28 && x > .1 ? .55 : 1]);
  const n = pridej(g, new THREE.SphereGeometry(.0165, 20, 14), cumak, [.2085, .377, 0], [.62, .8, 1.4]); n.receiveShadow = false;
  for (const s of [-1, 1]) { oko(g, [.174, .4, s * .053], .0168, [.86, .08, s * .5]); for (const d of [-.011, 0, .011]) pridej(g, new THREE.SphereGeometry(.0095, 10, 8), srst0('#191412'), [.163, .014, s * .066 + d]); }
  const jazyk = pole([[.145, .304, 0, .193, .303, 0, .017, .018, [1, .36, 1.35]], [.193, .303, 0, .211, .293, 0, .0075, .0075, [1, 1, 2.6]], [.211, .293, 0, .215, .275, 0, .0075, .006, [1, 1, 2.6]]], .01);
  pridej(g, povrch(jazyk, [.12, .25, -.04], [.255, .325, .04], .003, (x, y, z) => '#ffffff'), jazykM, [0, 0, 0]);
  // černobílý obojek
  const c = document.createElement('canvas'); c.width = 256; c.height = 16; const q = c.getContext('2d'); for (let i = 0; i < 64; i++) for (let j = 0; j < 4; j++) { q.fillStyle = (i + j) % 2 ? '#f4f4f2' : '#111'; q.fillRect(i * 4, j * 4, 4, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  const o = pridej(g, new THREE.CylinderGeometry(.0815, .0865, .02, 48, 1, true), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .6 }), [.09, .291, 0]); o.rotation.z = -.44;
  ocas(g, [[-.13, .085, 0, -.19, .1, 0, .026, .02], [-.19, .1, 0, -.225, .135, 0, .02, .012]], [-.14, .085, 0], [[-.26, .04, -.05], [-.09, .17, .05]], () => '#1d1714', .0055);
  return g;
}
const srst0 = b => new THREE.MeshStandardMaterial({ color: b, roughness: .7 });

// černý pejsek s pálením, stočený na dece (dívá se ve směru z)
export function cerny() {
  const g = new THREE.Group();
  const casti = [
    [-.15, .088, 0, -.05, .1, -.03, .084, .092], [-.05, .1, -.03, .08, .104, -.01, .092, .086], [.08, .108, -.01, .135, .125, .04, .084, .072],
    [-.13, .08, .06, -.05, .065, .1, .062, .045], [-.06, .035, .125, .06, .028, .14, .025, .018], [.13, .08, .08, .09, .035, .13, .036, .023], [.09, .03, .13, .02, .026, .155, .021, .018],
    [.17, .07, .06, .19, .028, .13, .036, .022], [.19, .026, .13, .19, .024, .18, .021, .019],
    [.14, .15, .04, .165, .235, .075, .056, .046]
  ];
  const hlava = [[.17, .262, .085, .17, .262, .1, .053, .05, [1.04, .95, 1]], [.17, .25, .12, .17, .236, .19, .034, .0185], [.151, .243, .125, .156, .232, .172, .022, .013], [.189, .243, .125, .184, .232, .172, .022, .013], [.17, .218, .1, .17, .198, .166, .021, .0125]];
  const usi = [];
  for (const q of [-1, 1]) usi.push([.17 + q * .034, .3, .08, .17 + q * .062, .309, .086, .02, .019, [1, .55, 1]], [.17 + q * .062, .309, .086, .17 + q * .078, .262, .112, .017, .011, [.55, 1, 1]]);
  const tlama = (x, y, z) => { const dx = x - .17; return (Math.hypot(dx / .034, (y - .2165 - dx * dx * 14 - (.18 - z) * .16) / .0075, (z - .165) / .05) - 1) * .0075; };
  const sp = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const f1 = pole(casti, .026), f2 = pole(usi, .009), f3 = pole(hlava, .014), f = (x, y, z) => { const h = sp(f3(x, y, z), f2(x, y, z), .009), t = -tlama(x, y, z); return sp(f1(x, y, z), t > h - .003 ? -sp(-h, -t, .003) : h, .022); };
  const CE = new THREE.Color('#12100f'), PA = new THREE.Color('#b07842'), SV = new THREE.Color('#e2cda8');
  const barva = (x, y, z) => {
    const dx = Math.abs(x - .17), c = CE.clone(), n = .004 * Math.sin(x * 420 + y * 260) * Math.sin(z * 380);
    c.lerp(PA, mez(-y + n, -.068, -.046) * mez(z, .08, .105)); c.lerp(PA, mez(vzd(x, y * .8, z, .15, .1, .1) + n, .05, .034) * mez(-y, -.17, -.15));       // nohy a hruď
    c.lerp(SV, mez(-y, -.05, -.034) * mez(z + n, .15, .175) * mez(x, -.03, 0)); c.lerp(SV, .9 * mez(-Math.abs(z - .115 + (x + .03) * .5 + n), -.018, -.008) * mez(x, -.1, -.05) * mez(-x, -.01, .02) * mez(y, .03, .05)); // tlapky, pruh na stehně
    c.lerp(SV, mez(-y - n, -.026, -.014) * mez(z, .12, .15) * mez(-x, -.02, .02));                                                                      // spodek ocasu
    if (y > .185 && z > .07) {
      const h = y - (z - .12) * -.2; c.lerp(PA, mez(dx + n * .4, .0125, .02) * mez(-h, -.262, -.246) * mez(z, .088, .11)); c.lerp(SV, mez(dx + n * .4, .011, .018) * mez(-h, -.254, -.238) * mez(z, .11, .135)); if (y < .222) c.lerp(SV, mez(z, .105, .13));
      c.lerp(SV, mez(-Math.hypot((dx - .019) * 1.15, y - .2885), -.0115, -.007) * mez(z, .1, .12));
      if (tlama(x, y, z) < .0012 && z > .115) return new THREE.Color('#5a1f26');
    }
    return c;
  };
  const kuze = povrch(f, [-.26, -.01, -.15], [.29, .345, .23], .0048, barva); pridej(g, kuze, srst, [0, 0, 0]);
  srstNa(g, kuze, .0135, 2, (x, y, z) => { const hl = y > .18 && z > .03 && x > .08; return [hl ? (x - .17) * 5 : -1, hl ? -.4 : -.75, hl ? -1 : z * 3, hl && (vzd(Math.abs(x - .17), y, z, .024, .268, .142) < .014 || z > .185 || tlama(x, y, z) < .004) ? 0 : hl ? (z > .12 ? .3 : .55) : 1]; });
  pridej(g, new THREE.SphereGeometry(.0112, 18, 12), cumak, [.17, .243, .2065], [1.2, .85, .8]);
  for (const s of [-1, 1]) oko(g, [.17 + s * .024, .268, .1385], .0092, [s * .32, .05, .94]);
  const jazyk = pole([[.17, .211, .13, .17, .211, .178, .011, .0115, [1.1, .36, 1]], [.17, .211, .178, .17, .202, .1905, .0052, .0052, [2, 1, 1]], [.17, .202, .1905, .17, .185, .1935, .0052, .0042, [2, 1, 1]]], .007);
  pridej(g, povrch(jazyk, [.145, .17, .11], [.195, .222, .205], .0024, () => '#ffffff'), jazykM, [0, 0, 0]);
  ocas(g, [[-.2, .062, .02, -.215, .045, .11, .028, .021], [-.215, .045, .11, -.15, .034, .185, .021, .017], [-.15, .034, .185, -.06, .036, .215, .017, .009]], [-.2, .062, .03], [[-.27, -.005, -.02], [-.03, .11, .25]], (x, y, z) => CE.clone().lerp(SV, mez(-y, -.03, -.018) * mez(z, .12, .16)), .0135);
  return g;
}
