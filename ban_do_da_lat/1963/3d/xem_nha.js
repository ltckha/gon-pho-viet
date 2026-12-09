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
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
// trời: dải màu dọc vẽ sẵn
const troiTex = (tren, duoi) => { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, tren); gr.addColorStop(1, duoi); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const TROI = { sang: troiTex('#8fb8de', '#e8eef0'), chieu: troiTex('#d9a77c', '#f3e2c6') };
scene.background = TROI.sang;

const G = NHA[ma]();
scene.add(G);
const u = G.userData;
document.getElementById('ten').textContent = u.ten;
document.getElementById('ghi').textContent = u.ghi;
document.title = u.ten + ' · mô hình 3D';

const hemi = new THREE.HemisphereLight(0xdde8f5, 0x7a6a55, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.position.set(-45, 70, -55); sun.castShadow = true;
sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 220 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun);

const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 1000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.target.copy(u.tam); controls.maxPolarAngle = Math.PI * 0.48; controls.minDistance = 12; controls.maxDistance = 220;
controls.autoRotate = !BUOC; controls.autoRotateSpeed = 0.7;
const matTien = () => { const d = u.xa; camera.position.set(u.tam.x - d * 0.42, u.tam.y + d * 0.32, u.tam.z - d * 0.85); controls.target.copy(u.tam); controls.update(); };
matTien();

function coKhung() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 50 : 38; camera.updateProjectionMatrix(); }
addEventListener('resize', coKhung); coKhung();

const nutXoay = document.getElementById('xoay');
const capNhatXoay = () => { nutXoay.textContent = controls.autoRotate ? '⏸ Dừng xoay' : '↻ Tự xoay'; };
nutXoay.onclick = () => { controls.autoRotate = !controls.autoRotate; capNhatXoay(); };
controls.addEventListener('start', () => { controls.autoRotate = false; capNhatXoay(); });
document.getElementById('truoc').onclick = matTien;
let chieu = false;
document.getElementById('sang').onclick = (e) => {
  chieu = !chieu; e.target.textContent = chieu ? '☀️ Sáng' : '🌇 Chiều';
  scene.background = chieu ? TROI.chieu : TROI.sang;
  sun.color.set(chieu ? 0xffc890 : 0xfff1dc); sun.intensity = chieu ? 2.1 : 2.4; sun.position.set(chieu ? 60 : -45, chieu ? 35 : 70, chieu ? -40 : -55);
  hemi.color.set(chieu ? 0xf2d2b6 : 0xdde8f5);
};
document.getElementById('dong').onclick = () => {
  if (window.parent !== window) window.parent.postMessage('dong3d', '*'); else history.length > 1 ? history.back() : (location.href = './');
};

document.getElementById('cho').remove();
let t0 = performance.now();
function ve(t) { controls.update((t - t0) / 1000); t0 = t; renderer.render(scene, camera); }
if (BUOC) { window.__ve = (goc) => { const d = u.xa, a = goc; camera.position.set(u.tam.x + Math.sin(a) * d * 0.92, u.tam.y + d * 0.34, u.tam.z + Math.cos(a) * d * 0.92); controls.target.copy(u.tam); controls.update(); renderer.render(scene, camera); }; window.__ve(Math.PI + 0.45); }
else renderer.setAnimationLoop(ve);
