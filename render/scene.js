// A seven-floor Japanese apartment block, 53 bays wide: one bay a week, one floor a day.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const COLS = 53, ROWS = 7, BW = 1.9, FH = 3, BASE = 3.4, DEEP = 1.35, X0 = -COLS * BW / 2, GRID_Z = .7
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (a) => a[Math.floor(R() * a.length)], C = (h) => new THREE.Color(h)
const mats = new Map(), M = (color, roughness = .9, o = {}) => { const k = JSON.stringify([color, roughness, o]); if (!mats.has(k)) mats.set(k, { m: new THREE.MeshStandardMaterial({ color, roughness, ...o }), g: [] }); return mats.get(k) }
const put = (m, g, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); m.g.push(g) }
const box = (m, w, h, d, x, y, z, ry = 0, rz = 0) => put(m, new THREE.BoxGeometry(w, h, d), x, y, z, ry, 0, rz)
const cyl = (m, r, h, x, y, z, n = 10, r2 = r, rx = 0, rz = 0) => put(m, new THREE.CylinderGeometry(r2, r, h, n), x, y, z, 0, rx, rz)
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t }

/* what you can see through each window: curtains, a lamp, shelves, sometimes somebody */
function rooms() {
  const w = 76, h = 280, sx = w / 1.5, sy = h / 2.05
  return canvas(COLS * w, ROWS * h, (g) => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { g.save(); g.translate(c * w, r * h); g.beginPath(); g.rect(0, 0, w, h); g.clip()
    const warm = R(), wall = warm < .62 ? pick(['#ffb765', '#ffa651', '#ffc47e', '#ff9d45']) : warm < .9 ? pick(['#ffe2b4', '#fbeacb', '#ffdba0']) : pick(['#c3dbf5', '#aecdec'])
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, wall); v.addColorStop(1, '#' + C(wall).multiplyScalar(.45).getHexString()); g.fillStyle = v; g.fillRect(0, 0, w, h); g.scale(sx, sy)
    const kind = R()
    if (kind > .42) { // the room itself
      g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(.75 + R() * .3 - .15, .2, .2, .07, 0, 0, 7); g.fill()
      g.fillStyle = 'rgba(70,42,22,.75)'; const s = R() < .5; g.fillRect(s ? 0 : 1.12, .75, .38, 1.4); g.fillStyle = 'rgba(40,24,14,.6)'; for (let i = 0; i < 4; i++) g.fillRect(s ? 0 : 1.12, .95 + i * .28, .38, .03)
      if (R() < .4) { g.fillStyle = pick(['#8fb7e8', '#a9c8f0']); g.fillRect(.45, 1.15, .5, .3) }
      if (R() < .42) { const x = .4 + R() * .7, t = .68 + R() * .15; g.fillStyle = 'rgba(38,24,18,.92)'; g.beginPath(); g.arc(x, t, .12, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, t + .62, .22, .5, 0, 0, 7); g.fill() }
    }
    const cur = pick(['#d98238', '#c26a35', '#b8923f', '#dba049', '#9a5a3c', '#6f9068', '#c98a5a', '#5f83a6', '#e2b96c', '#a8433a', '#d9a860', '#cfae78', '#e0c090']), folds = (x, w2, a) => { for (let i = 0; i < w2 / .055; i++) { g.globalAlpha = a; g.fillStyle = '#' + C(cur).multiplyScalar(.62 + .38 * (i % 2)).getHexString(); g.fillRect(x + i * .055, 0, .056, 2.05) } g.globalAlpha = 1 }
    if (kind < .3) folds(0, 1.5, .93); else if (kind < .42) { folds(0, .95, .95); folds(1.15, .35, .95) } else { const k = .16 + R() * .3; folds(0, k, .95); folds(1.5 - k * (R() < .3 ? 2 : 1), .8, .95) }
    if (kind > .42 && R() < .35) { g.fillStyle = 'rgba(255,246,228,.5)'; g.fillRect(0, 0, 1.5, 2.05) }
    g.fillStyle = '#2b2724'; g.fillRect(.72, 0, .05, 2.05); g.fillRect(0, 0, 1.5, .035); g.fillRect(0, 2.0, 1.5, .05); g.restore() } })
}
/* painted concrete with the rain marks that run down from every slab */
const wall = () => canvas(1024, 1024, (g, w, h) => { g.fillStyle = '#cfc7b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${R() < .5 ? '90,80,68' : '235,228,214'},${R() * .05})`; g.beginPath(); g.ellipse(R() * w, R() * h, R() * 60, R() * 40, 0, 0, 7); g.fill() } for (let i = 0; i < 260; i++) { const x = R() * w, l = 60 + R() * 420, v = g.createLinearGradient(0, 0, 0, l); v.addColorStop(0, `rgba(60,52,44,${.1 + R() * .22})`); v.addColorStop(1, 'rgba(60,52,44,0)'); g.fillStyle = v; g.fillRect(x, 0, 1.5 + R() * 9, l) } })
const noise = (n) => { const a = Array.from({ length: n * n }, R), f = (t) => t * t * (3 - 2 * t); return (x, y) => { x = (x % 1 + 1) % 1 * n; y = (y % 1 + 1) % 1 * n; const i = Math.floor(x), k = Math.floor(y), u = f(x - i), v = f(y - k), g = (p, q) => a[(q % n) * n + p % n]; return (g(i, k) * (1 - u) + g(i + 1, k) * u) * (1 - v) + (g(i, k + 1) * (1 - u) + g(i + 1, k + 1) * u) * v } }
const wet = () => canvas(1024, 1024, (g, w, h) => { const a = noise(5), b = noise(13), c = noise(41), e = noise(160), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, n = a(u, v) * .55 + b(u, v) * .3 + c(u, v) * .15, p = Math.min(1, Math.max(0, (n - .6) / .035)), q = .56 + (e(u, v) - .5) * .22 + (.5 - n) * .35; d.data.set([0, 255 * (q * (1 - p) + .05 * p), 0, 255], (y * w + x) * 4) } g.putImageData(d, 0, 0) })
const tarmac = () => canvas(1024, 1024, (g, w, h) => { g.fillStyle = '#4a4845'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const k = 50 + R() * 60; g.fillStyle = `rgba(${k},${k},${k * .95},.5)`; g.fillRect(R() * w, R() * h, 2, 2) } g.strokeStyle = 'rgba(25,24,22,.7)'; for (let i = 0; i < 8; i++) { let x = R() * w, y = R() * h; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) g.lineTo(x += (R() - .5) * 90, y += (R() - .3) * 60); g.stroke() } })

const white = M('#c9c1b2'), trim = M('#8d8a83'), steel = M('#9aa0a0', .45, { metalness: .8 }), dark = M('#2a2725'), rail = M('#7f9a94', .5, { metalness: .2 })
const paint = { m: new THREE.MeshStandardMaterial({ map: wall(), roughness: .92 }), g: [] }; mats.set('paint', paint)
const uvBox = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z; u.setXY(i, (Math.abs(n.getX(i)) > .5 ? Z : X) / 12, (Math.abs(n.getY(i)) > .5 ? Z : Y) / 12) } g.translate(x, y, z); paint.g.push(g) }

function building() {
  const W = COLS * BW, top = BASE + ROWS * FH
  uvBox(W + 1.2, BASE, 9, 0, BASE / 2, -4.6)
  for (let r = 0; r < ROWS; r++) { const y = BASE + r * FH
    uvBox(W + .5, .2, DEEP + .3, 0, y - .02, DEEP / 2 - .1); uvBox(W + .3, .55, .3, 0, y + FH - .37, -.15)
    uvBox(W + .5, .36, .1, 0, y + .2, DEEP); box(rail, W + .4, .05, .06, 0, y + 1.12, DEEP)
    for (let i = 0; i <= COLS * 13; i++) box(rail, .022, .76, .022, X0 + i * BW / 13, y + .74, DEEP)
    for (let c = 0; c < COLS; c++) { const x = X0 + (c + .5) * BW
      uvBox(BW - 1.5, FH, .3, x - BW / 2, y + FH / 2, -.15)
      if (c % 2 === 0) uvBox(.12, FH - .1, DEEP, x - BW / 2, y + FH / 2, DEEP / 2); else box(steel, .035, 1.1, .035, x - BW / 2, y + .7, DEEP)
      if (R() < .55) { const s = R() < .5 ? -1 : 1; box(M('#c8c5ba', .6), .72, .56, .28, x + s * .52, y + .4, .3); put(dark, new THREE.CylinderGeometry(.2, .2, .02, 18), x + s * .52 - .1, y + .4, .45, 0, Math.PI / 2) }
      if (R() < .3) { box(steel, BW - .2, .025, .025, x, y + 2.35, .85); if (R() < .6) for (let k = 0, n = 2 + Math.floor(R() * 4); k < n; k++) { const l = .4 + R() * .5; box(M(pick(['#d8d4c8', '#7d93a8', '#b56a5a', '#e6e0d2', '#5c6a5e', '#c9a45e', '#93788f'])), .3 + R() * .12, l, .03, x - .65 + k * .34, y + 2.3 - l / 2, .85, R() * .3) } }
      if (R() < .07) box(M(pick(['#b9c4cf', '#d9b8b0', '#c7cdb0', '#e2dccb'])), 1.15, .85, .1, x, y + .82, DEEP + .07)
      if (R() < .22) for (let k = 0; k < 3; k++) { const px = x - .6 + k * .3; cyl(M('#8a4b34'), .09, .2, px, y + .2, 1.05, 8, .12); put(M('#4a6a3c'), new THREE.IcosahedronGeometry(.13 + R() * .1, 1), px, y + .42 + R() * .1, 1.05) } } }
  uvBox(W + .8, .9, 9.2, 0, top + .35, -4.4); uvBox(W + 1, .16, 9.4, 0, top + .85, -4.4)
  for (const s of [-1, 1]) uvBox(.35, ROWS * FH, 10.2, s * (W / 2 + .32), BASE + ROWS * FH / 2, -4.1)
  for (const x of [-26, 9, 33]) { uvBox(4.6, 2.5, 3.6, x, top + 2, -5); box(M('#5b7468', .6), .9, 1.9, .06, x - 1, top + 1.85, -3.18) }
  for (const [x, r] of [[-37, 1.6], [19, 1.35]]) { cyl(M('#a9b2b0', .55), r, 2.6, x, top + 3.4, -4, 28); put(M('#a9b2b0', .55), new THREE.SphereGeometry(r, 28, 10, 0, 7, 0, Math.PI / 2).scale(1, .3, 1), x, top + 4.7, -4); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(steel, .06, 1.4, x + a * r * .65, top + 1.5, -4 + b * r * .65, 6) }
  for (const x of [-45, -31, -12, 2, 14, 27, 44]) { const h = 2.6 + R() * 1.4; cyl(steel, .035, h, x, top + .9 + h / 2, -2, 6); for (let k = 0; k < 5; k++) box(steel, .75 - k * .09, .02, .02, x, top + h + .7 - k * .19, -2, .5) }
  // ground floor: stair doors, letter boxes, lamps
  for (let c = 4; c < COLS; c += 9) { const x = X0 + (c + .5) * BW; box(dark, 2.5, 2.5, .1, x, 1.25, -.08); uvBox(4, .18, 1.9, x, 2.85, .8); box(M('#5b7468', .5), 1.1, 2.1, .06, x - .5, 1.05, 0); box(M('#a9aaa2', .4, { metalness: .5 }), .9, .8, .16, x + .75, 1.45, .05); lamps.push([x, 2.68, .9]) }
  for (let c = 0; c < COLS; c++) if ((c + 5) % 9 > 1 && (c + 4) % 9 > 1) box(M('#3b3f42', .3), 1.1, .6, .06, X0 + (c + .5) * BW, 2.15, -.08)
}
const lamps = []
function bike(x, z, ry, col) { const m = M(col, .4, { metalness: .4 }), g = []; const add = (geo, X, Y, rz = 0) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.rotateZ(rz); geo.translate(X, Y, 0); g.push(geo) }
  for (const s of [-.52, .52]) add(new THREE.TorusGeometry(.32, .022, 6, 22), s, .34); add(new THREE.CylinderGeometry(.018, .018, .75), -.05, .56, 1.15); add(new THREE.CylinderGeometry(.018, .018, .6), -.2, .6, -.25); add(new THREE.CylinderGeometry(.018, .018, .75), .42, .64, .3); add(new THREE.CylinderGeometry(.018, .018, .62), .05, .84, 1.5); add(new THREE.BoxGeometry(.24, .05, .12), -.27, .92); add(new THREE.BoxGeometry(.05, .03, .5), .3, 1.02); add(new THREE.BoxGeometry(.3, .22, .28), .55, .85); const q = mergeGeometries(g); put(m, q, x, 0, z, ry) }
function tree(x, z, h) { const bark = M('#4b3d32'), go = (p, d, l, r, n) => { const e = p.clone().addScaledVector(d, l), g = new THREE.CylinderGeometry(r * .68, r, l, n > 2 ? 8 : 5).toNonIndexed(); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); g.translate(p.x, p.y, p.z); bark.g.push(g); if (n) for (let i = 0, k = n > 3 ? 3 : 2 + (R() < .5); i < k; i++) go(e, d.clone().add(new THREE.Vector3(R() - .5, R() * .35, R() - .5).multiplyScalar(1.35)).normalize(), l * (.62 + R() * .2), r * .62, n - 1) }; go(new THREE.Vector3(x, 0, z), new THREE.Vector3(.04, 1, 0).normalize(), h * .3, h * .022, 5) }
function hedge(x0, x1, z) { for (let x = x0; x < x1; x += .33) for (let k = 0; k < 2; k++) put(M(pick(['#48663c', '#557544', '#3c5630']), 1), new THREE.IcosahedronGeometry(.36 + R() * .16, 1), x + R() * .2, .35 + k * .34 + R() * .1, z + R() * .3) }
function ground() {
  const g = new THREE.PlaneGeometry(260, 130).toNonIndexed(); g.rotateX(-Math.PI / 2); g.translate(0, 0, 45); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 34, p.getZ(i) / 34)
  const t = wet(); t.colorSpace = THREE.NoColorSpace; mats.set('road', { m: new THREE.MeshStandardMaterial({ map: tarmac(), roughness: 1, roughnessMap: t }), g: [g] })
  box(M('#8f8b82', 1), 200, .16, 2.2, 0, .08, 6.5); box(M('#44513a', 1), 200, .1, 3.2, 0, .05, 3.6)
  for (const [a, b] of [[-49, -43.5], [-39, -26], [-22, -9], [-5, 8], [12, 25], [29, 42], [46, 50]]) hedge(a, b, 4.4)
  for (const [x, z, h] of [[-52.3, 5, 10.5], [-24, 5, 6.6], [10.4, 5, 7.2], [52.6, 6, 11.5], [27, 5, 6]]) tree(x, z, h)
  // painted bays and a kerb, and the rest of the town behind
  for (let x = -8; x <= 25; x += 3) box(M('#b9b6ab', .7), .12, .012, 4.6, x, .008, 11.6); box(M('#b9b6ab', .7), 33.1, .012, .12, 8.5, .008, 9.3); box(M('#a7a49a', .7), 200, .012, .14, 0, .008, 24)
  for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1, x = s * (46 + R() * 70), h = 4 + R() * R() * 17, w = 5 + R() * 9, z = -45 - R() * 70; box(M('#4a4a50'), w, h, 6, x, h / 2, z); for (let k = 0; k < 7; k++) if (R() < .6) glow(pick(['#ffbf78', '#ffd9a8', '#cfe0f5']), 1.2, .9, .9, x + (R() - .5) * w * .8, 1 + R() * (h - 1.6), z + 3.04) }
  for (let i = 0; i < 26; i++) put(M('#1c2426', 1), new THREE.SphereGeometry(22 + R() * 16, 20, 10).scale(1.7, .5, .3), -170 + i * 13.6, -2, -150)
  // bicycle shed
  for (let i = 0; i < 4; i++) cyl(steel, .05, 2.1, -20 + i * 3.4, 1.05, 9.2, 8); put(M('#6d8a86', .5, { side: 2 }), new THREE.BoxGeometry(11.4, .07, 2.6), -14.9, 2.2, 9.6, 0, .08); for (let i = 0; i < 15; i++) if (R() < .85) bike(-19.6 + i * .68, 9.8, 1.35 + R() * .25, pick(['#7b3a33', '#c8c4b8', '#3f5d74', '#33393c', '#8a8f5c', '#b9893c']))
  // playground: slide, swings, sandpit
  const red = M('#b5472f', .5), blue = M('#3d6d85', .5), yel = M('#c99a35', .5); for (const s of [-.4, .4]) { cyl(blue, .05, 2.5, 31, 1.25, 14 + s, 8); cyl(blue, .05, 2.5, 32.2, 1.25, 14 + s, 8) } box(yel, 1.4, .08, .95, 31.6, 1.95, 14); put(red, new THREE.BoxGeometry(4, .07, .75), 34, 1.1, 14, 0, 0, -.48); for (const s of [-.4, .4]) put(red, new THREE.BoxGeometry(4, .25, .05), 34, 1.2, 14 + s, 0, 0, -.48); for (let i = 0; i < 5; i++) box(blue, .05, .05, .8, 30.75 + i * .06, .35 + i * .38, 14)
  for (const x of [38.6, 43.4]) for (const s of [-1, 1]) cyl(yel, .05, 2.7, x, 1.25, 14.5 + s * .55, 8, .05, s * -.4); cyl(yel, .05, 4.9, 41, 2.45, 14.5, 8, .05, 0, Math.PI / 2); for (const x of [39.9, 42.1]) { for (const s of [-.22, .22]) cyl(dark, .015, 1.9, x + s, 1.5, 14.5, 5); box(blue, .5, .05, .2, x, .55, 14.5) }
  for (const [x, z] of [[-41, 13], [3, 13], [22, 13]]) { cyl(M('#75807f', .5, { metalness: .5 }), .075, 5.4, x, 2.7, z, 10, .05); box(M('#75807f', .5), 1.3, .1, .2, x + .5, 5.4, z); lamps.push([x + .85, 5.33, z, 1]) }
  // drink machines
  for (const [x, col] of [[-33.3, '#b23327'], [-32.1, '#d8d6cf']]) { box(M(col, .4), 1.05, 1.9, .75, x, .97, 8.6); glow('#e8f3ff', 5, .82, .8, x, 1.35, 8.985); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) cyl(M(pick(['#c0392b', '#2f6db0', '#e0b13a', '#3f8a4f', '#e9e6da']), .4), .036, .16, x - .33 + k * .11, 1.08 + r * .25, 9.02, 8) }
  // a small parked van and a car
  for (const [x, z, col, h] of [[-3, 11.6, '#c9ccc9', 1.15], [14.5, 11.6, '#54707f', .62]]) { const m = M(col, .3, { metalness: .2 }), gl = M('#101417', .08); box(m, 3.4, .75, 1.5, x, .72, z); box(m, h > 1 ? 2.9 : 1.9, h, 1.38, x - (h > 1 ? .2 : .1), 1.05 + h / 2, z); box(gl, h > 1 ? 2.5 : 1.6, h * .48, 1.42, x - .15, 1.12 + h * .6, z); for (const s of [-1.1, 1.1]) put(dark, new THREE.CylinderGeometry(.3, .3, .2, 20), x + s, .3, z + .68, 0, Math.PI / 2); box(M('#a8301f', .3), .04, .16, .3, x - 1.71, .8, z + .5) }
}
const extra = []; function glow(color, k, w, h, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0, emissive: color, emissiveIntensity: k, side: 2 })); m.position.set(x, y, z); extra.push(m); return m }

export function make({ lit = 1, sky = 'night' } = {}) {
  const scene = new THREE.Scene(); building(); ground()
  for (const { m, g } of mats.values()) { if (!g.length) continue; for (const x of g) for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k); scene.add(new THREE.Mesh(mergeGeometries(g), m)) }
  const win = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const g = new THREE.PlaneGeometry(1.5, 2.05), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (c + u.getX(i)) / COLS, 1 - (r + 1 - u.getY(i)) / ROWS); g.translate(X0 + (c + .5) * BW, BASE + (ROWS - 1 - r) * FH + .1 + 1.03, -.06); win.push(g) }
  const map = rooms(); scene.add(new THREE.Mesh(mergeGeometries(win), new THREE.MeshPhysicalMaterial({ color: '#232a30', roughness: .12, map: lit ? null : map, emissive: '#fff', emissiveMap: map, emissiveIntensity: lit ? 2.1 * lit : 0 })))
  for (const [x, y, z, tall] of lamps) { const m = glow(tall ? '#ffe3b8' : '#fff0d2', tall ? 60 : 26, tall ? .5 : .6, .12, x, y - .04, z); m.rotation.x = Math.PI / 2; const s = new THREE.SpotLight(tall ? '#ffdcae' : '#ffe9c8', tall ? 260 : 36, 0, tall ? 1.1 : 1.25, .8, 2); s.position.set(x, y - .06, z); s.target.position.set(x, 0, z + .001); scene.add(s, s.target) }
  scene.add(...extra)
  const S = { night: [['#05070d', 0], ['#0a0f1b', .35], ['#1a2233', .46], ['#4a4350', .497], ['#54474c', .5]], dusk: [['#152447', 0], ['#3a4a7c', .3], ['#9b7a96', .43], ['#e8a47c', .485], ['#f3bd86', .5]] }[sky], W = 64, H = 256, d = new Float32Array(W * H * 4), k = sky === 'night' ? 1 : 1
  for (let y = 0; y < H; y++) { const e = 1 - y / (H - 1); let c = C('#0a0a0c'); if (e <= .5) { let i = 0; while (i < S.length - 2 && e > S[i + 1][1]) i++; c = C(S[i][0]).lerp(C(S[i + 1][0]), (e - S[i][1]) / (S[i + 1][1] - S[i][1])) } for (let x = 0; x < W; x++) d.set([c.r * k, c.g * k, c.b * k, 1], (y * W + x) * 4) }
  const env = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); env.mapping = THREE.EquirectangularReflectionMapping; env.minFilter = env.magFilter = THREE.LinearFilter; env.wrapS = THREE.RepeatWrapping; env.needsUpdate = true; scene.background = scene.environment = env; scene.environmentIntensity = sky === 'night' ? 1.6 : 1
  return scene
}
/* the picture plane is parallel to the wall, so every bay is the same rectangle in the picture */
export function camera(w, h, D = 150, eye = 11, x = -9) { const wide = 108, scale = wide / w, cam = new THREE.PerspectiveCamera(1, w / h, 1, 600); cam.position.set(x, eye, D); cam.lookAt(x, eye, 0); cam.updateMatrixWorld(); const n = 1, k = n / D, cy = 12.1, hh = h * scale / 2; cam.projectionMatrix.makePerspective((-wide / 2 - x) * k, (wide / 2 - x) * k, (cy + hh - eye) * k, (cy - hh - eye) * k, 1, 600); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateProjectionMatrix = () => {}
  const px = (X, Y, Z) => { const f = D / (D - Z); return [((x + (X - x) * f) + wide / 2) / scale, (cy + hh - (eye + (Y - eye) * f)) / scale] }; return { cam, px } }
