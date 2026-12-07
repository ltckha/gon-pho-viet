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
scene.add(new THREE.HemisphereLight(0xe3eef6, 0x6e5c40, 1.15));
const sun = new THREE.DirectionalLight(0xffe2b8, 2.1);
sun.position.set(-7000, 4200, -2500);             // nắng chiều xiên từ phía Tây, hơi Bắc: đồi nổi khối, màu ấm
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

// ================= anh Kha 07/12 "làm 1 2 3": nhà nổi khối · rừng thông · mặt hồ, trời, sương =================
const yXZ = (x, z) => (hAt(lonc + x / MX, latc - z / MY) - HMIN) * EX;     // độ cao (đã phóng) theo toạ độ cảnh
const tamThoi = new THREE.Object3D(), mau = new THREE.Color();
let rnd = 7; const ngau = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);   // ngẫu nhiên cố định → quay video lần nào cũng giống

// gộp nhiều hình nhỏ thành một, mỗi phần một màu đỉnh (để nhân với màu từng căn / từng cây)
function gop(phan) {
  const p = [], n = [], c = [];
  phan.forEach(([g, col]) => {
    g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
    p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) c.push(col[0], col[1], col[2]);
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return out;
}

// ---- 3. mặt hồ: hạ đất trong lòng hồ xuống dưới mặt nước, rồi phủ mặt nước gợn sóng ----
const HO = meta.nuoc.map((q) => {
  const muc = Math.min(...q.map(([x, z]) => yXZ(x, z))) + 0.6;   // mặt nước ngang bờ thấp nhất
  return { q, muc, bx: [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))] };
});
const trongDaGiac = (x, z, q) => { let o = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, zi] = q[i], [xj, zj] = q[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) o = !o; } return o; };
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i), z = pos.getZ(i);
  for (const h of HO) if (x >= h.bx[0] - 40 && x <= h.bx[1] + 40 && z >= h.bx[2] - 40 && z <= h.bx[3] + 40 && trongDaGiac(x, z, h.q)) { pos.setY(i, Math.min(pos.getY(i), h.muc - 3)); break; }
}
pos.needsUpdate = true; geo.computeVertexNormals();
const songTex = (() => {                          // bản đồ gợn sóng tự tạo (không tải ảnh ngoài)
  const N = 128, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = (u, v) => Math.sin(u * 2 * Math.PI * 3 / N + Math.sin(v * 2 * Math.PI / N) * 1.3) + 0.6 * Math.sin(v * 2 * Math.PI * 5 / N + u * 0.11) + 0.35 * Math.sin((u + v) * 2 * Math.PI * 7 / N);
    const dx = a(x + 1, y) - a(x - 1, y), dy = a(x, y + 1) - a(x, y - 1), k = (y * N + x) * 4;
    d[k] = 128 + dx * 40; d[k + 1] = 128 + dy * 40; d[k + 2] = 255; d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 90, 1 / 90); t.needsUpdate = true; return t;
})();
const nuocMat = new THREE.MeshPhongMaterial({ color: 0x4f8fae, specular: 0xfff2d8, shininess: 120, normalMap: songTex, normalScale: new THREE.Vector2(0.45, 0.45), transparent: true, opacity: 0.93 });
HO.forEach((h) => {
  const sh = new THREE.Shape(h.q.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, h.muc, 0);
  scene.add(new THREE.Mesh(g, nuocMat));
});

// ---- 1. nhà nổi khối (làm lại 07/12, anh Kha "nhà nhìn chưa đã"): nằm đúng chỗ, đúng hướng in trên bản đồ 1963 ----
// nhà nhỏ mái dốc · biệt thự 1–2 tầng mái dốc có ống khói · nhà lớn (trường, công sở) 2–3 tầng mái bốn chái · nhà gỗ mái tôn;
// tường có cửa sổ, chân tường tối dần, bóng đổ mềm dưới nền; mái ngói đỏ / ngói nâu / đá đen, nhà gỗ mái tôn. Màu là minh hoạ, không phải màu thật từng căn.
{
  const A = new Int16Array(await fetch(meta.nha.tep).then((r) => r.arrayBuffer()));
  const so = A.length / 6, HS = 1.25;               // nhà phóng cao ít hơn đồi để không thành tháp
  // tường: hộp 1×1×1, đáy tối dần (giả bóng chân tường)
  const tuongGeo = (() => {
    const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); g.translate(0, 0.5, 0);
    const c = [], p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 0.6 + 0.4 * Math.min(1, p.getY(i) / 0.45); c.push(k, k, k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g;
  })();
  // mái: r = nửa dài nóc (0,56 = hai mái có đầu hồi; nhỏ hơn = bốn chái); có thể kèm ống khói
  function maiGeo(r, ongKhoi) {
    const v = [-0.57, 0, -0.6, 0.57, 0, -0.6, r, 1, 0, -0.57, 0, -0.6, r, 1, 0, -r, 1, 0,
      0.57, 0, 0.6, -0.57, 0, 0.6, -r, 1, 0, 0.57, 0, 0.6, -r, 1, 0, r, 1, 0,
      -0.57, 0, 0.6, -0.57, 0, -0.6, -r, 1, 0, 0.57, 0, -0.6, 0.57, 0, 0.6, r, 1, 0];
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    const phan = [[g, [1, 1, 1]]];
    if (ongKhoi) { const o = new THREE.BoxGeometry(0.08, 0.8, 0.12); o.translate(0.27, 0.62, 0.24); phan.push([o, [0.62, 0.55, 0.5]]); }
    return gop(phan);
  }
  // mặt tường: cửa sổ khung trắng, lá sách xanh rêu, cửa ra vào; nhà gỗ: ván dọc
  function matTuong(tang, oCua, go) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256);
    if (go) { g.strokeStyle = 'rgba(70,45,25,.35)'; g.lineWidth = 2; for (let x = 6; x < 256; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } }
    g.fillStyle = 'rgba(90,70,55,.35)'; g.fillRect(0, 238, 256, 18);             // chân tường
    const fh = 238 / tang;
    for (let t = 0; t < tang; t++) {
      const y0 = t * fh;
      for (let k = 0; k < oCua; k++) {
        const w = 150 / oCua * 0.42, x = (k + 0.5) * 256 / oCua - w / 2, y = y0 + fh * 0.3, h = fh * 0.38;
        const cua = !go && t === tang - 1 && k === Math.floor(oCua / 2) && oCua > 1;
        g.fillStyle = go ? '#6b4a2e' : '#f8f5ee'; g.fillRect(x - 4, y - 4, w + 8, (cua ? fh * 0.72 : h) + 8);
        g.fillStyle = cua ? '#5a3a24' : '#46525c'; g.fillRect(x, y, w, cua ? fh * 0.72 : h);
        if (!go && !cua) { g.fillStyle = '#5d7a5c'; g.fillRect(x - w * 0.42, y, w * 0.36, h); g.fillRect(x + w * 1.06, y, w * 0.36, h); }
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const LOAI = {                                      // tường: tầng, ô cửa, gỗ · mái: r, ống khói, độ dốc (cao mái / bề rộng)
    go:  { tex: matTuong(1, 2, true),  mai: 'thap' },
    nho: { tex: matTuong(1, 2, false), mai: 'doc' },
    vua1: { tex: matTuong(1, 3, false), mai: 'ong' },
    vua2: { tex: matTuong(2, 3, false), mai: 'ong' },
    lon: { tex: matTuong(3, 6, false), mai: 'chai' },
  };
  const MAI = { thap: maiGeo(0.57, false), doc: maiGeo(0.57, false), ong: maiGeo(0.57, true), chai: maiGeo(0.26, false) };
  const DOC = { thap: 0.32, doc: 0.62, ong: 0.68, chai: 0.42 };
  const TUONG_GACH = [0xf4ecdc, 0xf8f6f0, 0xf0deb2, 0xeed2c4, 0xe6e9df].map((c) => new THREE.Color(c));
  const TUONG_GO = [0xb48a5c, 0x9e7850, 0xc09a6c].map((c) => new THREE.Color(c));
  const MAI_GACH = [0xa8472c, 0xa8472c, 0x9c3f27, 0x7a3c26, 0x4c525a, 0x5a5f66].map((c) => new THREE.Color(c));
  const MAI_GO = [0x868c92, 0x8d5c3c, 0x7b8086].map((c) => new THREE.Color(c));
  const nhom = {}, them = (k, v) => (nhom[k] = nhom[k] || []).push(v);
  const BONG = [];
  for (let i = 0; i < so; i++) {
    const x = A[i * 6], z = A[i * 6 + 1], l = Math.max(4.5, A[i * 6 + 2] / 10), w = Math.max(4.5, A[i * 6 + 3] / 10), goc = A[i * 6 + 4] / 10 * Math.PI / 180, go = A[i * 6 + 5];
    const dt = l * w, r = ngau();
    const k = go ? 'go' : dt > 260 ? 'lon' : dt > 70 ? (r < 0.45 ? 'vua2' : 'vua1') : 'nho';
    const tang = { go: 1, nho: 1, vua1: 1, vua2: 2, lon: 2 + (ngau() < 0.4 ? 1 : 0) }[k];
    const hT = (3.4 * tang + 0.4) * HS, y0 = yXZ(x, z) - 1.2;
    const mk = LOAI[k].mai, hM = Math.min(w, 14) * DOC[mk] * HS;
    them(k, { x, y0, z, goc, l, w, h: hT, c: mau.copy((go ? TUONG_GO : TUONG_GACH)[Math.floor(ngau() * (go ? 3 : 5))]).multiplyScalar(0.94 + ngau() * 0.08).clone() });
    them('mai_' + mk, { x, y0: y0 + hT, z, goc, l, w, h: hM, c: mau.copy((go ? MAI_GO : MAI_GACH)[Math.floor(ngau() * (go ? 3 : 6))]).multiplyScalar(0.9 + ngau() * 0.15).clone() });
    BONG.push([x, y0 + 1.3, z, goc, l, w]);
  }
  for (const [k, ds] of Object.entries(nhom)) {
    const laMai = k.startsWith('mai_');
    const geo2 = laMai ? MAI[k.slice(4)] : tuongGeo;
    const mat = laMai ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: LOAI[k].tex, vertexColors: true });
    const m = new THREE.InstancedMesh(geo2, mat, ds.length);
    ds.forEach((d, i) => {
      tamThoi.position.set(d.x, d.y0, d.z); tamThoi.rotation.set(0, d.goc, 0); tamThoi.scale.set(d.l, d.h, d.w); tamThoi.updateMatrix();
      m.setMatrixAt(i, tamThoi.matrix); m.setColorAt(i, d.c);
    });
    scene.add(m);
  }
  // bóng đổ mềm dưới mỗi nhà (vệt tối loang, nghiêng theo nắng chiều)
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 6, 32, 32, 31); gr.addColorStop(0, 'rgba(40,30,20,.55)'); gr.addColorStop(1, 'rgba(40,30,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
  const bm = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), BONG.length);
  BONG.forEach(([x, y, z, goc, l, w], i) => {
    tamThoi.position.set(x + 3, y, z + 1.5); tamThoi.rotation.set(0, goc, 0); tamThoi.scale.set(l * 1.7, 1, w * 1.9); tamThoi.updateMatrix(); bm.setMatrixAt(i, tamThoi.matrix);
  });
  scene.add(bm);
}

// ---- 2. rừng thông: hai tầng tán nón + thân, trồng trong vùng rừng của bản đồ 1963 ----
{
  const A = new Int16Array(await fetch(meta.cay.tep).then((r) => r.arrayBuffer()));
  const tong = A.length / 3, so = touch ? Math.min(tong, 26000) : tong;   // điện thoại vẽ ít cây hơn cho mượt (danh sách đã xáo nên vẫn đều)
  const than = new THREE.CylinderGeometry(0.045, 0.06, 0.32, 4, 1, true); than.translate(0, 0.16, 0);   // ~22 mặt mỗi cây cho điện thoại nhẹ
  const tan1 = new THREE.ConeGeometry(0.42, 0.55, 7, 1, true); tan1.translate(0, 0.5, 0);
  const tan2 = new THREE.ConeGeometry(0.3, 0.45, 7, 1, true); tan2.translate(0, 0.8, 0);
  const g = gop([[than, [0.42, 0.3, 0.2]], [tan1, [1, 1, 1]], [tan2, [1.08, 1.08, 1.05]]]);
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), so);
  const xanh = [new THREE.Color(0x2f5a33), new THREE.Color(0x3b6a3a), new THREE.Color(0x2a5030), new THREE.Color(0x46743f)];
  for (let i = 0; i < so; i++) {
    const x = A[i * 3], z = A[i * 3 + 1], s = A[i * 3 + 2] / 100;
    tamThoi.position.set(x, yXZ(x, z) - 1, z); tamThoi.rotation.set(0, ngau() * 6.28, 0);
    tamThoi.scale.set(11 * s, 22 * s * EX * 0.85, 11 * s); tamThoi.updateMatrix();
    m.setMatrixAt(i, tamThoi.matrix);
    m.setColorAt(i, mau.copy(xanh[i % 4]).multiplyScalar(0.85 + ngau() * 0.3));
  }
  scene.add(m);
}

// ---- 3. trời: vòm trời xanh nhạt dần về chân trời ấm, sương mỏng vắt ngang các thung lũng ----
const CHAN_TROI = new THREE.Color(0xd5e3ec);
scene.background = CHAN_TROI;
scene.fog = new THREE.Fog(CHAN_TROI, 7000, 30000);
{
  const vom = new THREE.Mesh(new THREE.SphereGeometry(45000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { tren: { value: new THREE.Color(0x6aa6d8) }, duoi: { value: CHAN_TROI } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 tren; uniform vec3 duoi; varying vec3 vP; void main(){ float k = smoothstep(-0.03, 0.28, vP.y); gl_FragColor = vec4(mix(duoi, tren, k), 1.0);\n#include <colorspace_fragment>\n}',
  }));
  scene.add(vom);
}
const SUONG = [];
{
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tx = new THREE.CanvasTexture(c);
  // chỗ trũng: thấp hơn trung bình vùng quanh ~600 m
  const cand = [];
  for (let j = 10; j < NY - 10; j += 6) for (let i = 10; i < NX - 10; i += 6) {
    let s = 0, k = 0; for (let b = -20; b <= 20; b += 5) for (let a = -20; a <= 20; a += 5) { const jj = Math.min(NY - 1, Math.max(0, j + b)), ii = Math.min(NX - 1, Math.max(0, i + a)); s += H[jj * NX + ii]; k++; }
    cand.push([H[j * NX + i] - s / k, i, j]);
  }
  cand.sort((a, b) => a[0] - b[0]);
  const chon = [];
  for (const [, i, j] of cand) { if (chon.length >= 26) break; if (chon.every(([a, b]) => Math.hypot(a - i, b - j) > 14)) chon.push([i, j]); }
  chon.forEach(([i, j]) => {
    const x = -RONG / 2 + i / (NX - 1) * RONG, z = -CAO / 2 + j / (NY - 1) * CAO;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, opacity: 0.3 + ngau() * 0.15, depthWrite: false, fog: true }));
    const r = 700 + ngau() * 900;
    sp.scale.set(r * 1.8, r * 0.55, 1);
    sp.position.set(x, yXZ(x, z) + 30 * EX, z);
    sp.userData = { x, z, pha: ngau() * 6.28 };
    scene.add(sp); SUONG.push(sp);
  });
}
function songVaSuong(t) {                         // nước gợn trôi, sương trôi chậm
  songTex.offset.set(t * 0.012, t * 0.007);
  SUONG.forEach((s) => { const u = s.userData; s.position.x = u.x + Math.sin(t * 0.05 + u.pha) * 120; s.position.z = u.z + Math.cos(t * 0.04 + u.pha) * 60; });
}

// ---------- các nơi có chuyện ----------
const NOI = noiData.noi.map((n) => ({ ...n, v: new THREE.Vector3(toX(n.lon), toY(n.lon, n.lat) + 18, toZ(n.lat)) }));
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
  const rong = !$('#the').hidden && w >= 900;       // máy tính: thẻ là cột bên phải 420 điểm → dời tâm sang trái
  if (mo) camera.setViewOffset(w, h, 0, h * 0.27, w, h); else if (rong) camera.setViewOffset(w, h, 210, 0, w, h); else camera.clearViewOffset();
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
  songVaSuong(t);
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
window.__canh = { camera, controls, BY };            // để kiểm thử chụp gần
window.__ve = (t) => { tAo = t; buoc(t); return new Promise((r) => requestAnimationFrame(() => r(true))); };
$('#goi').hidden = true;
document.body.dataset.san = '1';
controls.addEventListener('start', () => { if (!QUAY) bay = null; });   // khách tự vuốt thì thôi bay
if (!BUOC) {
  renderer.setAnimationLoop(() => buoc(now()));
  if (!QUAY && BAY && BY[BAY]) { bayToi(BY[BAY]); moThe(BY[BAY]); }
}
