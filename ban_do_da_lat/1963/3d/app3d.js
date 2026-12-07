// Đà Lạt 1963 nổi 3D (anh Kha 07/12/2026 "Cho làm"): bản đồ AMS L909 1963 vẽ lại, phủ lên độ cao thật Copernicus DEM GLO-30.
// Vuốt xoay / chụm phóng; bấm một nơi → máy quay bay tới, mở chuyện xưa của nơi đó.
// Địa chỉ cho xưởng video:  ?bay=<mã nơi>&quay=1   (ẩn nút, tự bay; xong thì document.body.dataset.xong = "1")
//                            thêm &buoc=1 để máy quay theo từng khung: window.__ve(giây) vẽ đúng thời điểm đó (tools/quay_3d.js dùng)
// Dữ liệu dựng bằng tools/dung_3d_1963.py. three.js r170 (giấy phép MIT) chép sẵn cạnh trang, không tải từ trang khác.
import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';

const Q = new URLSearchParams(location.search);
const QUAY = Q.get('quay') === '1', BUOC = Q.get('buoc') === '1', BAY = Q.get('bay');
const EX = 1.6;                                   // phóng độ cao cho dễ thấy đồi (ghi ở dòng nguồn)
if (QUAY) document.body.classList.add('quay');

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const [meta, hbuf, noiData] = await Promise.all([
  fetch('meta_3d.json').then((r) => r.json()),
  fetch('height_1963.bin').then((r) => r.arrayBuffer()),
  fetch('places_3d.json').then((r) => r.json()),
]);
const H = new Uint16Array(hbuf);
const [lon0, lat0, lon1, lat1] = meta.khung;
const NX = meta.nx, NY = meta.ny, RONG = meta.rong_m, CAO = meta.cao_m, HMIN = meta.h_min;
const lonc = (lon0 + lon1) / 2, latc = (lat0 + lat1) / 2;
const MX = RONG / (lon1 - lon0), MY = CAO / (lat1 - lat0);
const toX = (lon) => (lon - lonc) * MX, toZ = (lat) => -(lat - latc) * MY;
function hAt(lon, lat) {                          // độ cao (m) nội suy song tuyến
  const fx = Math.min(NX - 1.001, Math.max(0, (lon - lon0) / (lon1 - lon0) * (NX - 1)));
  const fy = Math.min(NY - 1.001, Math.max(0, (lat1 - lat) / (lat1 - lat0) * (NY - 1)));
  const x = Math.floor(fx), y = Math.floor(fy), u = fx - x, v = fy - y, g = (i, j) => H[j * NX + i] / 10;
  return g(x, y) * (1 - u) * (1 - v) + g(x + 1, y) * u * (1 - v) + g(x, y + 1) * (1 - u) * v + g(x + 1, y + 1) * u * v;
}
const toY = (lon, lat) => (hAt(lon, lat) - HMIN) * EX;

// ---------- cảnh ----------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: BUOC });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe0ea);
scene.fog = new THREE.Fog(0xcfe0ea, 9000, 26000);
const camera = new THREE.PerspectiveCamera(42, 1, 20, 60000);
scene.add(new THREE.HemisphereLight(0xfffdf5, 0x8a7a5a, 1.35));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(-6000, 7000, -3000);             // nắng chiếu từ Tây Bắc như bản đồ địa hình in
scene.add(sun);

const geo = new THREE.PlaneGeometry(RONG, CAO, NX - 1, NY - 1);
geo.rotateX(-Math.PI / 2);
const pos = geo.attributes.position;
for (let i = 0; i < pos.count; i++) pos.setY(i, (H[i] / 10 - HMIN) * EX);
geo.computeVertexNormals();
const touch = matchMedia('(pointer: coarse)').matches;
const big = Q.get('hd') === '1' || (!touch && renderer.capabilities.maxTextureSize >= 4096);
const tex = await new THREE.TextureLoader().loadAsync(big ? meta.anh['4096'] : meta.anh['2048']);
tex.colorSpace = THREE.SRGBColorSpace;
tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
const dat = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
scene.add(dat);
// chân đế: bốn vách quanh mép cho khối đất nhìn ra "nổi", không lơ lửng
{
  const day = -60, mat = new THREE.MeshBasicMaterial({ color: 0xc2a57c, side: THREE.DoubleSide });
  const canh = (pts) => {
    const v = [], idx = [];
    pts.forEach(([x, y, z], i) => { v.push(x, y, z, x, day, z); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, mat));
  };
  const P = (i, j) => [pos.getX(j * NX + i), pos.getY(j * NX + i), pos.getZ(j * NX + i)];
  canh([...Array(NX).keys()].map((i) => P(i, 0))); canh([...Array(NX).keys()].map((i) => P(i, NY - 1)));
  canh([...Array(NY).keys()].map((j) => P(0, j))); canh([...Array(NY).keys()].map((j) => P(NX - 1, j)));
}

// ---------- các nơi có chuyện ----------
const NOI = noiData.noi.map((n) => ({ ...n, v: new THREE.Vector3(toX(n.lon), toY(n.lon, n.lat) + 6, toZ(n.lat)) }));
const BY = Object.fromEntries(NOI.map((n) => [n.id, n]));
{
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#7a5230'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(32, 32, 12, 0, 7); g.fill();
  const gp = new THREE.BufferGeometry().setFromPoints(NOI.map((n) => n.v));
  const pts = new THREE.Points(gp, new THREE.PointsMaterial({ size: 14, sizeAttenuation: false, map: new THREE.CanvasTexture(c), transparent: true, alphaTest: 0.4 }));
  if (!QUAY) scene.add(pts);
}

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 250; controls.maxDistance = 17000;
controls.maxPolarAngle = 1.32; controls.screenSpacePanning = false;
controls.target.set(0, toY(lonc, latc), 0);
if (innerWidth < innerHeight) camera.position.set(700, 4300, 5600); else camera.position.set(1500, 6500, 7800);
controls.update();

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 55 : 42;                    // điện thoại dựng đứng: góc rộng hơn
  lech();
}
// thẻ chuyện che nửa dưới màn hình điện thoại → dời tâm hình lên, nơi đang chọn nằm ở phần trên, không bị che
function lech() {
  const w = innerWidth, h = innerHeight, mo = !$('#the').hidden && w < 900;
  if (mo) camera.setViewOffset(w, h, 0, h * 0.27, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ---------- chữ tên nơi (không đè nhau) ----------
const nhan = $('#nhan'), pool = [];
let chon = null;
function veNhan() {
  const w = innerWidth, h = innerHeight, boxes = [], uu = [];
  const sv = new THREE.Vector3();
  NOI.forEach((n) => {
    sv.copy(n.v).project(camera);
    if (sv.z > 1 || sv.x < -1 || sv.x > 1 || sv.y < -1 || sv.y > 1) { n.sx = null; return; }
    n.sx = (sv.x + 1) / 2 * w; n.sy = (1 - sv.y) / 2 * h; n.d = camera.position.distanceTo(n.v);
    if (!QUAY || n === chon) uu.push(n);
  });
  uu.sort((a, b) => (b === chon) - (a === chon) || (b.anh.length > 0) - (a.anh.length > 0) || a.d - b.d);
  const MAX = QUAY ? 1 : w < 600 ? 10 : 18;
  let k = 0;
  for (const n of uu) {
    if (k >= MAX) break;
    const bw = n.ten.length * 7.2 + 16, bh = 24, x0 = n.sx - bw / 2, y0 = n.sy - bh - 10;
    if (n !== chon && (y0 < 64 || y0 + bh > h - 40)) continue;
    if (n !== chon && boxes.some((b) => x0 < b[2] && x0 + bw > b[0] && y0 < b[3] && y0 + bh > b[1])) continue;
    boxes.push([x0 - 4, y0 - 4, x0 + bw + 4, y0 + bh + 4]);
    let e = pool[k]; if (!e) { e = document.createElement('div'); e.className = 'ten'; nhan.appendChild(e); pool.push(e); }
    e.textContent = n.ten; e.style.left = n.sx + 'px'; e.style.top = n.sy + 'px'; e.hidden = false;
    e.classList.toggle('chon', n === chon); e.dataset.id = n.id; k++;
  }
  for (; k < pool.length; k++) pool[k].hidden = true;
}

// ---------- bay tới một nơi ----------
let bay = null;                                    // {t0, dur, p0, q0, p1, q1}
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
function bayToi(n, dur = 3.2, t0 = now()) {
  const tg = n.v.clone();
  const huong = new THREE.Vector3().subVectors(camera.position, controls.target).setY(0);
  if (huong.lengthSq() < 1) huong.set(0, 0, 1);
  huong.normalize();
  const xa = 1100, cao = 760;                      // dừng cách nơi ~1,3 km, nhìn chếch xuống
  const p1 = tg.clone().addScaledVector(huong, xa); p1.y = tg.y + cao;
  bay = { t0, dur, p0: camera.position.clone(), q0: controls.target.clone(), p1, q1: tg };
  chon = n;
}
function moThe(n) {
  if (QUAY) return;
  const a = n.anh[0];
  $('#the_nd').innerHTML =
    '<h2>' + esc(n.tieu_de || n.ten) + '</h2><p class="cu">' + esc(n.ten) + (n.ten_cu ? ' · xưa: ' + esc(n.ten_cu) : '') + '</p>' +
    (a ? '<img src="' + esc(a.tep) + '" alt="' + esc(a.thay_gi) + '" loading="lazy"><p class="ghi">' + esc(a.nam) + (a.thay_gi ? ' · ' + esc(a.thay_gi) : '') +
      '<br>Ảnh: ' + esc(a.tac_gia) + ' · ' + esc(a.giay_phep) + (a.trang ? ' · <a href="' + esc(a.trang) + '" target="_blank" rel="noopener">nguồn</a>' : '') + '</p>' : '') +
    (n.cau_mo ? '<p class="mo">' + esc(n.cau_mo) + '</p>' : '') +
    '<details open><summary>Nghe kể</summary><div class="bai">' + esc(n.bai_ke) + '</div></details>' +
    (n.nguon.length ? '<details class="nguon"><summary>Nguồn</summary>' + n.nguon.map((u) => '<div><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + '</a></div>').join('') + '</details>' : '');
  $('#the').hidden = false; $('#the').scrollTop = 0; lech();
}
$('#dong').onclick = () => { $('#the').hidden = true; chon = null; lech(); };

// bấm (không phải kéo): chọn nơi gần ngón tay nhất trong 30 điểm ảnh, kể cả bấm vào chữ tên
let xuong = null;
canvas.addEventListener('pointerdown', (e) => { xuong = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 8) return;
  let best = null, bd = 30;
  NOI.forEach((n) => { if (n.sx == null) return; const dd = Math.hypot(n.sx - e.clientX, n.sy - e.clientY); if (dd < bd) { bd = dd; best = n; } });
  pool.forEach((el) => {
    if (el.hidden) return; const r = el.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) best = BY[el.dataset.id];
  });
  if (best) { bayToi(best); moThe(best); }
});

// ---------- vòng vẽ ----------
let tAo = 0;                                       // giờ ảo khi quay từng khung
const T0 = performance.now() / 1000;
const now = () => (BUOC ? tAo : performance.now() / 1000 - T0);
let kichBan = null;                                // xưởng video: 0–2,5 s lượn toàn cảnh → bay 5,5 s → dừng 2 s
if (QUAY && BAY && BY[BAY]) {
  const n = BY[BAY], goc0 = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  const r0 = Math.hypot(camera.position.x - controls.target.x, camera.position.z - controls.target.z), y0 = camera.position.y;
  kichBan = { tong: 10, cb: (t) => {
    if (t < 2.5) {
      const g = goc0 - 0.12 * t;
      camera.position.set(controls.target.x + r0 * Math.sin(g), y0, controls.target.z + r0 * Math.cos(g));
    } else if (!bay && chon !== n) bayToi(n, 5.5, 2.5);
  } };
}
window.__tong = kichBan ? kichBan.tong : 0;

function buoc(t) {
  if (kichBan) kichBan.cb(t);
  if (bay) {
    const u = Math.min(1, (t - bay.t0) / bay.dur), k = ease(u);
    camera.position.lerpVectors(bay.p0, bay.p1, k).y += Math.sin(Math.PI * k) * 700;   // vồng lên giữa đường như máy bay
    controls.target.lerpVectors(bay.q0, bay.q1, k);
    camera.lookAt(controls.target);
    if (u >= 1) bay = null;
  } else if (!kichBan) controls.update();
  else camera.lookAt(controls.target);
  // giữ tâm nhìn trong khung bản đồ
  controls.target.x = Math.max(-RONG / 2, Math.min(RONG / 2, controls.target.x));
  controls.target.z = Math.max(-CAO / 2, Math.min(CAO / 2, controls.target.z));
  renderer.render(scene, camera);
  veNhan();
  if (kichBan && t >= kichBan.tong) document.body.dataset.xong = '1';
}
window.__ve = (t) => { tAo = t; buoc(t); return new Promise((r) => requestAnimationFrame(() => r(true))); };
$('#goi').hidden = true;
document.body.dataset.san = '1';
controls.addEventListener('start', () => { if (!QUAY) bay = null; });   // khách tự vuốt thì thôi bay
if (!BUOC) {
  renderer.setAnimationLoop(() => buoc(now()));
  if (!QUAY && BAY && BY[BAY]) { bayToi(BY[BAY]); moThe(BY[BAY]); }
}
