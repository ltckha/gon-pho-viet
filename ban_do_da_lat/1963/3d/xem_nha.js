// Trang xem mô hình 3D chi tiết một công trình (mở từ thẻ trên sa bàn 1963). ?nha=nha_tho | ga
import * as THREE from 'three';
import { OrbitControls } from './OrbitControls.js';
import { nhaTho, gaDaLat } from './nha_chi_tiet.js';

const NHA = { nha_tho: nhaTho, ga: gaDaLat };
const q = new URLSearchParams(location.search), ma = q.get('nha') in NHA ? q.get('nha') : 'nha_tho', BUOC = q.has('buoc');
const canvas = document.getElementById('c');
const touch = matchMedia('(pointer: coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: BUOC });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, touch ? 1.75 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
// trời: dải màu dọc vẽ sẵn
const troiTex = (tren, duoi) => { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, tren); gr.addColorStop(1, duoi); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// nền sương Đà Lạt trung tính (góp ý 09/12), chiều ngả hổ phách dịu
const TROI = { sang: troiTex('#cfd6d6', '#eeefea'), chieu: troiTex('#d8b48c', '#f1e3cb') };
scene.background = TROI.sang;

const G = NHA[ma]();
scene.add(G);
const u = G.userData;
document.getElementById('ten').textContent = u.ten;
document.getElementById('ghi').textContent = u.ghi;
document.getElementById('phu').textContent = u.phu || '';
document.title = u.ten + ' · mô hình 3D';

// trời sáng nhiều hơn, nắng xiên dịu hơn: mặt khuất nắng không đen kịt (góp ý 09/12)
const hemi = new THREE.HemisphereLight(0xe2e8ee, 0x8a7a64, 1.65); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0dc, 1.75); sun.position.set(-55, 55, -60); sun.castShadow = true;
sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 240 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
scene.add(sun);

const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 1000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.target.copy(u.tam); controls.maxPolarAngle = Math.PI * 0.48; controls.minDistance = 12; controls.maxDistance = 220;
controls.autoRotate = !BUOC; controls.autoRotateSpeed = 0.6;
// góc mở đầu thấp (~16°), chếch 3/4 trước–trái: thấy rõ độ vươn của tháp, ba hồi nhọn
const matTien = () => { const d = u.xa * (innerWidth < innerHeight ? 1.12 : 1); camera.position.set(u.tam.x - d * 0.45, u.tam.y + d * 0.27, u.tam.z - d * 0.85); controls.target.copy(u.tam); controls.update(); };
matTien();

function coKhung() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 44 : 36; camera.updateProjectionMatrix(); }
addEventListener('resize', coKhung); coKhung();

const nutXoay = document.getElementById('xoay');
const capNhatXoay = () => { nutXoay.textContent = controls.autoRotate ? '⏸' : '▶'; nutXoay.title = nutXoay.ariaLabel = controls.autoRotate ? 'Dừng xoay' : 'Tự xoay'; };
nutXoay.onclick = () => { controls.autoRotate = !controls.autoRotate; capNhatXoay(); };
controls.addEventListener('start', () => { controls.autoRotate = false; capNhatXoay(); });
document.getElementById('truoc').onclick = matTien;
let chieu = false;
document.getElementById('sang').onclick = (e) => {
  chieu = !chieu; e.target.textContent = chieu ? '☀️' : '🌅'; e.target.title = chieu ? 'Nắng sáng' : 'Nắng chiều';
  (u.kinhMau || []).forEach((m) => { m.emissiveIntensity = chieu ? 0.55 : 0; });   // kính màu ửng sáng ấm buổi chiều
  scene.background = chieu ? TROI.chieu : TROI.sang;
  sun.color.set(chieu ? 0xffc28a : 0xfff0dc); sun.intensity = chieu ? 1.6 : 1.75; sun.position.set(chieu ? 65 : -55, chieu ? 30 : 55, chieu ? -45 : -60);
  hemi.color.set(chieu ? 0xf0d4b8 : 0xe2e8ee); hemi.intensity = chieu ? 1.35 : 1.65;
};
document.getElementById('nguon').onclick = () => { const g = document.getElementById('ghi'); g.hidden = !g.hidden; };
document.getElementById('dong').onclick = () => {
  if (window.parent !== window) window.parent.postMessage('dong3d', '*'); else history.length > 1 ? history.back() : (location.href = './');
};

document.getElementById('cho').remove();
let t0 = performance.now();
function ve(t) { controls.update((t - t0) / 1000); t0 = t; renderer.render(scene, camera); }
if (BUOC) { window.__ve = (goc, cao = 0.27, k = 1, ty = 0) => { const d = u.xa * k, a = goc; controls.target.copy(u.tam); controls.target.y += ty; camera.position.set(u.tam.x + Math.sin(a) * d * 0.96, u.tam.y + ty + d * cao, u.tam.z + Math.cos(a) * d * 0.96); controls.update(); renderer.render(scene, camera); }; window.__ve(Math.PI + 0.45); }
else renderer.setAnimationLoop(ve);
