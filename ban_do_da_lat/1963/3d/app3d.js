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
// cho xưởng video (09/12): khi quay=1 mặc định không chữ cho khung sạch; bật thêm bằng tham số
//   &nhan=all            → tên nơi như trang thường        &nhan=cho_da_lat,ga_da_lat → chỉ tên các nơi đó
//   &tenduong=1          → tên đường 1963 chạy theo đường   &suong=0.5 → sương mỏng một nửa (0 = tắt sương)
//   window.__chon('<mã nơi>') → chọn nơi đó (tên nổi, ưu tiên) mà không bay;  window.__chon(null) bỏ chọn
const NHAN = new Set((Q.get('nhan') || '').split(',').filter(Boolean)), NHAN_HET = NHAN.has('all');
const TEN_DUONG_QUAY = Q.get('tenduong') === '1', SUONG = Q.has('suong') ? Math.max(0, +Q.get('suong') || 0) : 1;
const QUAY_SACH = QUAY && !NHAN_HET;                 // quay=1 mà không xin hiện hết tên

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let chiaCay = null, capNhatCo = null;   // capNhatCo: búi cỏ 3D quanh chỗ đang xem khi bay sát                                 // chia cây gần (đủ lá) / cây xa (tấm hình), gọi khi máy quay đi xa
let canVe = true;                                  // có gì đổi (máy quay, thẻ, hình) → tính lại chữ ở khung sau
// rớt mạng / máy không vẽ được 3D: báo rõ, có nút Thử lại và đường về bản đồ phẳng (không treo "Đang dựng núi đồi…")
function baoLoi() {
  if (document.body.dataset.san) return;
  const g = $('#goi'); g.hidden = false;
  g.innerHTML = 'Chưa mở được sa bàn: mạng yếu hoặc máy chưa vẽ được hình 3D.<div class="goi_nut"><button onclick="location.reload()">Thử lại</button> <a href="../../../#da-lat-1963">Về bản đồ 1963</a></div>';
}
addEventListener('error', baoLoi); addEventListener('unhandledrejection', baoLoi);
const lay = (u, kieu) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r[kieu](); });
// độ cao, cây gửi dạng nén gzip (09/12: máy chủ không tự nén tệp .bin) — máy cũ không giải nén được thì tải tệp .bin cũ
const GZ = typeof DecompressionStream !== 'undefined';
const layGz = async (u) => {
  let b = new Uint8Array(await lay(u, 'arrayBuffer'));
  if (b[0] === 0x3c) throw new Error(u + ' trả về trang web thay vì dữ liệu');   // tệp chưa có trên máy chủ → dùng tệp .bin cũ
  if (b[0] === 0x1f && b[1] === 0x8b) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  return b;
};
const lop16 = (b, k, n) => { const o = new Int16Array(n), a = k * 2 * n; for (let i = 0; i < n; i++) o[i] = ((b[a + n + i] << 8) | b[a + i]) << 16 >> 16; return o; };   // dãy int16 tách 2 lớp byte
const [meta, hraw, noiData] = await Promise.all([lay('meta_3d.json', 'json'), GZ ? layGz('height_1963.gz').catch(() => null) : null, lay('places_3d.json', 'json')]);
let H;
if (hraw && hraw.length === meta.nx * meta.ny * 2) {   // hiệu số theo hàng → cộng dồn
  const n = meta.nx * meta.ny, D = lop16(hraw, 0, n); H = new Uint16Array(n);
  for (let j = 0; j < meta.ny; j++) { let v = 0; for (let i = 0; i < meta.nx; i++) { v += D[j * meta.nx + i]; H[j * meta.nx + i] = v; } }
} else H = new Uint16Array(await lay('height_1963.bin', 'arrayBuffer'));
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
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: BUOC }); } catch (e) { baoLoi(); throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2));   // điện thoại 1,5: mắt gần như không thấy khác, máy đỡ ~40% việc vẽ (09/12)
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;   // nén sáng mềm: đồi kem không bệt trắng
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe0ea);
scene.fog = new THREE.Fog(0xcfe0ea, 9000, 26000);
const camera = new THREE.PerspectiveCamera(42, 1, 20, 60000);
const troi = new THREE.HemisphereLight(0xfff4e2, 0x4a3a2c, 1.05);      // đèn phòng trưng bày ấm
scene.add(troi);
const sun = new THREE.DirectionalLight(0xfff0d8, 1.6);
sun.position.set(-5000, 7000, -3500);             // đèn chiếu chếch từ Tây Bắc như bản đồ địa hình in: đồi nổi khối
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
// (mặt đất vẽ bằng 30 ô bên dưới, sau khi hạ lòng hồ — mỗi ô có ảnh nét riêng, tải khi phóng tới)
// chân đế: bốn vách quanh mép cho khối đất nhìn ra "nổi", không lơ lửng
{
  // vách đất cắt của sa bàn có tầng đất (09/12 "đẹp hơn"): viền cỏ, đất mặt sẫm, đất đỏ bazan, sét vàng, đá xám dưới đáy — tự vẽ, không tải ảnh
  const vt = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    const TANG = [[0, '#6f7f45'], [0.025, '#4a3526'], [0.09, '#8e4a2e'], [0.34, '#a65d36'], [0.55, '#c49a62'], [0.78, '#8d8679'], [1, '#77716a']];
    const gr = g.createLinearGradient(0, 0, 0, 256); TANG.forEach(([k, m]) => gr.addColorStop(k, m)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    let h = 9; const r = () => ((h = (h * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) { const y = 10 + r() * 246, x = r() * 256, w = 4 + r() * 26; g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,240,220,0.08)'; g.fillRect(x, y, w, 1 + r() * 2); }
    for (let i = 0; i < 70; i++) { const y = 150 + r() * 106, x = r() * 256, rr = 2 + r() * 5; g.fillStyle = 'rgba(70,66,60,0.35)'; g.beginPath(); g.ellipse(x, y, rr * 1.4, rr, 0, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
  })();
  const day = -160, mat = new THREE.MeshLambertMaterial({ map: vt, side: THREE.DoubleSide });
  const canh = (pts) => {
    const v = [], idx = [], uv = []; let dai = 0;
    pts.forEach(([x, y, z], i) => {
      if (i) dai += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][2]);
      v.push(x, y, z, x, day, z); uv.push(dai / 600, 1, dai / 600, 0);          // tầng đất chạy theo mặt đồi phía trên
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, mat));
  };
  const P = (i, j) => [pos.getX(j * NX + i), pos.getY(j * NX + i), pos.getZ(j * NX + i)];
  canh([...Array(NX).keys()].map((i) => P(i, 0))); canh([...Array(NX).keys()].map((i) => P(i, NY - 1)));
  canh([...Array(NY).keys()].map((j) => P(0, j))); canh([...Array(NY).keys()].map((j) => P(NX - 1, j)));
}

// ================= sa bàn: rừng thông mô hình · mặt hồ (nhà 3D đã bỏ theo anh Kha 07/12) =================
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

// ---- bóng mây trôi chầm chậm trên đồi (09/12 "đẹp hơn"): một tấm vân mây tự vẽ, lặp liền mạch, trượt theo giờ — không thêm hình nào ----
const MAY = { uMay: { value: null }, uT: { value: 0 } };
{
  const c = document.createElement('canvas'), N = 256; c.width = c.height = N; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
  let h = 5; const r = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const x = r() * N, y = r() * N, rr = 14 + r() * 34;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {   // vẽ cả bản sao quanh mép → tấm lặp không thấy đường nối
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; MAY.uMay.value = t;
}
const coMay = (m) => {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, MAY);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvXZ = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vXZ; uniform sampler2D uMay; uniform float uT;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat may = texture2D(uMay, vXZ / 3400.0 + uT * vec2(0.0045, 0.0016)).r;\ndiffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.25, 0.75, may);');
  };
  return m;
};

// ---- ô nét (anh Kha 08/12 "zoom vô còn chưa nét"): mặt đất chia 6 × 5 ô; xa dùng tấm toàn cảnh, gần tải ảnh ô ~0,9 m/điểm ----
const O_NET = [];
{
  const nrm = geo.attributes.normal, MAXO = touch ? 8 : 16;
  meta.o_net.ds.forEach((o) => {
    const w = o.i1 - o.i0 + 1, h = o.j1 - o.j0 + 1, p = [], n = [], uv = [], idx = [];
    for (let j = o.j0; j <= o.j1; j++) for (let i = o.i0; i <= o.i1; i++) {
      const k = j * NX + i;
      p.push(pos.getX(k), pos.getY(k), pos.getZ(k)); n.push(nrm.getX(k), nrm.getY(k), nrm.getZ(k));
      uv.push((i - o.i0) / (o.i1 - o.i0), 1 - (j - o.j0) / (o.j1 - o.j0));
    }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
    const thap = tex.clone();
    thap.repeat.set((o.i1 - o.i0) / (NX - 1), (o.j1 - o.j0) / (NY - 1)); thap.offset.set(o.i0 / (NX - 1), 1 - o.j1 / (NY - 1)); thap.needsUpdate = true;
    const m = new THREE.Mesh(g, coMay(new THREE.MeshLambertMaterial({ map: thap })));
    scene.add(m);
    O_NET.push({ o, m, thap, net: null, dang: null });
  });
  O_NET.max = MAXO;
}
// ---- sương sớm trong thung lũng (anh Kha 09/12 "làm"): tấm sương mỏng lơ lửng ~20 m trên chỗ trũng hơn vùng quanh ~300 m,
// dày ở lòng hồ, khe suối, mỏng dần lên đồi; trôi chậm theo vân mây. Chiều thì ngả vàng, mỏng hơn. ----
const SUONG_TL = { uMau: { value: new THREE.Color(0xe6ebeb) }, uDay: { value: 1 } };
{
  const B2 = 2, nx2 = Math.floor((NX - 1) / B2) + 1, ny2 = Math.floor((NY - 1) / B2) + 1, R_ = 10;
  // độ cao trung bình quanh mỗi điểm (hộp ±10 ô ≈ ±300 m), làm bằng bảng cộng dồn cho nhanh
  const S = new Float64Array((NX + 1) * (NY + 1));
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) S[(j + 1) * (NX + 1) + i + 1] = H[j * NX + i] / 10 + S[j * (NX + 1) + i + 1] + S[(j + 1) * (NX + 1) + i] - S[j * (NX + 1) + i];
  const tb = (i, j) => { const i0 = Math.max(0, i - R_), i1 = Math.min(NX - 1, i + R_), j0 = Math.max(0, j - R_), j1 = Math.min(NY - 1, j + R_);
    const s_ = S[(j1 + 1) * (NX + 1) + i1 + 1] - S[j0 * (NX + 1) + i1 + 1] - S[(j1 + 1) * (NX + 1) + i0] + S[j0 * (NX + 1) + i0]; return s_ / ((i1 - i0 + 1) * (j1 - j0 + 1)); };
  const p = [], a = [], idx = [];
  for (let j2 = 0; j2 < ny2; j2++) for (let i2 = 0; i2 < nx2; i2++) {
    const i = Math.min(NX - 1, i2 * B2), j = Math.min(NY - 1, j2 * B2), k = j * NX + i;
    const trung = tb(i, j) - H[k] / 10;                   // dương = thấp hơn xung quanh
    const bien = Math.min(i, j, NX - 1 - i, NY - 1 - j) < 4 ? 0 : 1;   // sát mép sa bàn thì không có sương
    p.push(pos.getX(k), Math.max(pos.getY(k), (H[k] / 10 - HMIN) * EX - 2) + 22, pos.getZ(k));
    const x_ = pos.getX(k), z_ = pos.getZ(k);
    const tren_ho = HO.some((h) => x_ >= h.bx[0] - 60 && x_ <= h.bx[1] + 60 && z_ >= h.bx[2] - 60 && z_ <= h.bx[3] + 60 && trongDaGiac(x_, z_, h.q));
    a.push(bien * Math.max(tren_ho ? 0.85 : 0, Math.min(1, Math.max(0, (trung - 1) / 16))));   // mặt hồ luôn có sương sớm
  }
  for (let j = 0; j < ny2 - 1; j++) for (let i = 0; i < nx2 - 1; i++) { const q = j * nx2 + i; idx.push(q, q + nx2, q + 1, q + 1, q + nx2, q + nx2 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 1)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...SUONG_TL, uMay: MAY.uMay, uT: MAY.uT }, transparent: true, depthWrite: false,
    // nhìn từ xa thì sương mỏng đi (tránh trông như tuyết phủ rừng), lại gần mới rõ lớp sương lơ lửng
    vertexShader: 'attribute float a; varying float vA; varying vec2 vXZ; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = a * (1.0 - 0.75 * smoothstep(3500.0, 11000.0, -mv.z)); vXZ = position.xz; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uMau; uniform float uDay; uniform sampler2D uMay; uniform float uT; varying float vA; varying vec2 vXZ;' +
      'void main(){ float n = texture2D(uMay, vXZ / 2400.0 + uT * vec2(-0.006, 0.003)).r;' +
      ' float al = vA * uDay * (0.24 + 0.6 * n); gl_FragColor = vec4(uMau, clamp(al, 0.0, 0.55)); }',
  });
  const suong = new THREE.Mesh(g, m); suong.renderOrder = 3; suong.frustumCulled = false; scene.add(suong);
}
const khung = new THREE.Frustum(), mt = new THREE.Matrix4();
// chọn ô cần ảnh nét: trong khung nhìn và gần máy quay; trả về các lần tải đang chờ (quay từng khung thì đợi tải xong mới vẽ)
function capNhatO() {
  camera.updateMatrixWorld(); mt.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); khung.setFromProjectionMatrix(mt);
  const xs = O_NET.map((t) => ({ t, d: camera.position.distanceTo(t.m.geometry.boundingSphere.center), thay: khung.intersectsSphere(t.m.geometry.boundingSphere) }));
  // nạp dưới 4,2 km (điện thoại 2,5 km: xa hơn thì ảnh toàn cảnh đã đủ nét cho màn hình nhỏ — 09/12), giữ thêm 1 km cho khỏi nhấp nháy
  const NAP = touch ? 2500 : 4200;
  const can = xs.filter((x) => x.thay && (x.d < NAP || (x.t.net && x.d < NAP + 1000)))
   .sort((a, b) => a.d - b.d).slice(0, O_NET.max).map((x) => x.t);
  const cho = [];
  O_NET.forEach((t) => {
    if (can.includes(t)) {
      if (!t.net && !t.dang) {
        t.dang = new THREE.TextureLoader().loadAsync(!touch && t.o.tep2 ? t.o.tep2 : t.o.tep).then((x) => {   // máy tính: ô nét gấp đôi
          x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = renderer.capabilities.getMaxAnisotropy();
          t.dang = null;
          if (!t.bo) { t.net = x; t.m.material.map = x; t.m.material.needsUpdate = true; } else x.dispose();
          t.bo = false;
        }).catch(() => { t.dang = null; });
      }
      t.bo = false;
      if (t.dang) cho.push(t.dang);
    } else if (t.net) { t.m.material.map = t.thap; t.m.material.needsUpdate = true; t.net.dispose(); t.net = null; }
    else if (t.dang) t.bo = true;
  });
  return cho;
}
const songTex = (() => {                          // bản đồ gợn sóng tự tạo (không tải ảnh ngoài)
  const N = 128, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = (u, v) => Math.sin(u * 2 * Math.PI * 3 / N + Math.sin(v * 2 * Math.PI / N) * 1.3) + 0.6 * Math.sin(v * 2 * Math.PI * 5 / N + u * 0.11) + 0.35 * Math.sin((u + v) * 2 * Math.PI * 7 / N);
    const dx = a(x + 1, y) - a(x - 1, y), dy = a(x, y + 1) - a(x, y - 1), k = (y * N + x) * 4;
    d[k] = 128 + dx * 40; d[k + 1] = 128 + dy * 40; d[k + 2] = 255; d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 90, 1 / 90); t.needsUpdate = true; return t;
})();
const nuocMat = new THREE.MeshPhongMaterial({ color: 0x6fa6bf, specular: 0x8a8272, shininess: 110, normalMap: songTex, normalScale: new THREE.Vector2(0.18, 0.18), transparent: true, opacity: 0.62, depthWrite: false });   // trong hơn: thấy lòng hồ đậm dần ra giữa
HO.forEach((h) => {
  const sh = new THREE.Shape(h.q.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, h.muc, 0);
  scene.add(new THREE.Mesh(g, nuocMat));
});

// ---- 2. rừng thông: hai tầng tán nón + thân, trồng trong vùng rừng của bản đồ 1963 ----
{
  let A;
  const cz = GZ && meta.cay.tep_gz ? await layGz(meta.cay.tep_gz).catch(() => null) : null;
  if (cz && cz.length % 6 === 0) {                    // 3 dãy (hiệu z, hiệu x, cỡ) → x, z, cỡ xen kẽ như tệp cũ
    const n = cz.length / 6, dz = lop16(cz, 0, n), dx = lop16(cz, 1, n), sc = lop16(cz, 2, n); A = new Int16Array(n * 3);
    let x = 0, z = 0; for (let i = 0; i < n; i++) { z += dz[i]; x += dx[i]; A[i * 3] = x; A[i * 3 + 1] = z; A[i * 3 + 2] = sc[i]; }
  } else A = new Int16Array(await fetch(meta.cay.tep).then((r) => r.arrayBuffer()));
  // 09/12 (anh Kha "làm 1 2 3"): điện thoại cũng trồng đủ cây như máy tính. Cây gần vẽ đủ tầng lá;
  // cây xa (mắt không phân biệt nổi) thay bằng một tấm hình chụp chính cây thông đó, luôn quay về phía người xem.
  const tong = A.length / 3, so = tong;
  const GAN_MAX = touch ? 5000 : 12000, GAN_R = touch ? 650 : 900;   // tối đa bao nhiêu cây vẽ đủ, trong bán kính (m)
  // thông ba lá Đà Lạt (anh Kha 08/12 "cây thật hơn", "thử hết"): thân nâu đỏ cao mảnh (khối riêng để giữ màu nâu),
  // tán dồn lên nửa trên, ba tầng so le, phủ vân lá kim tự vẽ; mép dưới mỗi tầng răng cưa như chùm lá thật
  // 09/12 "đẹp hơn": dáng thông ba lá Đà Lạt — thân cao thẳng, tán gom ở phần ngọn thành 3 cụm dẹt lệch nhau (như cây trong mô hình 3D)
  // mỗi cụm là khối 8 mặt (cùng số mặt với tán nón cũ, máy không nặng thêm)
  const than = new THREE.CylinderGeometry(0.03, 0.055, 0.84, 4, 1, true); than.translate(0, 0.42, 0);
  const cum = (r, h, x, y, z, q) => { const g = new THREE.OctahedronGeometry(1, 0); g.scale(r, h, r * 0.9); g.rotateY(q); g.translate(x, y, z); return g; };
  const tan1 = cum(0.5, 0.1, 0.06, 0.64, 0.04, 0.3);
  const tan2 = cum(0.42, 0.1, -0.08, 0.78, -0.05, 1.1);
  const tan3 = cum(0.27, 0.09, 0.03, 0.91, 0.02, 0.7);
  const gopUV = (phan) => {                          // như gop() nhưng giữ cả toạ độ ảnh (uv) cho vân lá
    const p = [], n = [], c = [], uv = [];
    phan.forEach(([g, col]) => {
      g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
      p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array);
      for (let i = 0; i < g.attributes.position.count; i++) c.push(col[0], col[1], col[2]);
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return out;
  };
  const gTan = gopUV([[tan1, [0.82, 0.84, 0.82]], [tan2, [1, 1, 0.98]], [tan3, [1.16, 1.15, 1.08]]]);
  // vân lá kim: nét ngắn xiên sáng tối trên nền xanh, đáy ảnh (mép dưới tầng tán) cắt răng cưa trong suốt
  const lv = document.createElement('canvas'); lv.width = lv.height = 128;
  const lc = lv.getContext('2d');
  lc.fillStyle = '#7f8f78'; lc.fillRect(0, 0, 128, 112);
  let hn = 7;
  const r_ = () => { hn = (hn * 16807) % 2147483647; return hn / 2147483647; };
  for (let k = 0; k < 900; k++) {
    const x = r_() * 128, y = r_() * 112, d = 5 + r_() * 7, g = 1.2 + r_() * 0.7;
    lc.strokeStyle = r_() < 0.5 ? 'rgba(40,55,35,0.55)' : 'rgba(190,205,170,0.45)'; lc.lineWidth = 1;
    lc.beginPath(); lc.moveTo(x, y); lc.lineTo(x + Math.cos(g) * d * (r_() < 0.5 ? 1 : -1), y + Math.sin(g) * d); lc.stroke();
  }
  lc.fillStyle = '#7f8f78';
  lc.beginPath(); lc.moveTo(0, 112);
  for (let x = 0; x <= 128; x += 8) { lc.lineTo(x + 4, 112 + 8 + r_() * 8); lc.lineTo(x + 8, 112); }
  lc.closePath(); lc.fill();
  const laKim = new THREE.CanvasTexture(lv); laKim.colorSpace = THREE.SRGBColorSpace; laKim.wrapS = THREE.RepeatWrapping;
  laKim.repeat.set(2, 112 / 128); laKim.offset.set(0, 16 / 128);      // chỉ dùng phần vân kín (bỏ dải răng cưa của tán nón cũ)
  const matTan = new THREE.MeshLambertMaterial({ vertexColors: true, map: laKim, flatShading: true });
  const matThan = new THREE.MeshLambertMaterial({ vertexColors: true });
  const gThan = gop([[than, [1, 1, 1]]]);
  const m = new THREE.InstancedMesh(gTan, matTan, GAN_MAX);
  const mThan = new THREE.InstancedMesh(gThan, matThan, GAN_MAX);
  const xanh = [new THREE.Color(0x3d6a3a), new THREE.Color(0x47753f), new THREE.Color(0x527c45), new THREE.Color(0x386036), new THREE.Color(0x5a8549)];
  const nau = [new THREE.Color(0x6b4429), new THREE.Color(0x7a4e2e), new THREE.Color(0x5d3a24)];
  const XANH_TB = new THREE.Color(0x47703f);                                // màu trung bình, dùng khi chụp hình cây xa
  const MT = new Float32Array(so * 16), MC = new Float32Array(so * 3), TC = new Float32Array(so * 3), MX = new Float32Array(so * 16), VT = new Float32Array(so * 3);
  for (let i = 0; i < so; i++) {
    const x = A[i * 3], z = A[i * 3 + 1], s = A[i * 3 + 2] / 100, y = yXZ(x, z) - 1;
    tamThoi.position.set(x, y, z); tamThoi.rotation.set((ngau() - 0.5) * 0.08, ngau() * 6.28, (ngau() - 0.5) * 0.08);   // nghiêng nhẹ cho khỏi đều tăm tắp
    tamThoi.scale.set(11 * s, 22 * s * EX * 0.85, 11 * s); tamThoi.updateMatrix();
    tamThoi.matrix.toArray(MT, i * 16);
    mau.copy(xanh[i % 5]).multiplyScalar(0.82 + ngau() * 0.32); mau.toArray(MC, i * 3);
    mau.copy(nau[i % 3]).toArray(TC, i * 3);
    tamThoi.rotation.set(0, 0, 0); tamThoi.updateMatrix(); tamThoi.matrix.toArray(MX, i * 16);   // hình cây xa: chỉ chỗ đứng + cỡ
    VT[i * 3] = x; VT[i * 3 + 1] = y + 15 * s; VT[i * 3 + 2] = z;
  }
  // chụp một cây thông thật (cùng hình, cùng đèn) thành tấm hình 128×128 cho cây xa
  const rt = new THREE.WebGLRenderTarget(128, 128, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  {
    const sc = new THREE.Scene(), c1 = new THREE.Mesh(gTan, matTan), c2 = new THREE.Mesh(gThan, matThan);
    // một cây lẻ không có màu từng cây → gắn màu trung bình vào màu đỉnh tạm thời
    const t1 = gTan.clone(), t2 = gThan.clone();
    const cc = t1.attributes.color.array; for (let k = 0; k < cc.length; k += 3) { cc[k] *= XANH_TB.r; cc[k + 1] *= XANH_TB.g; cc[k + 2] *= XANH_TB.b; }
    const c3 = t2.attributes.color.array, NAU = new THREE.Color(0x6b4429); for (let k = 0; k < c3.length; k += 3) { c3[k] = NAU.r; c3[k + 1] = NAU.g; c3[k + 2] = NAU.b; }
    c1.geometry = t1; c2.geometry = t2; sc.add(c1, c2);
    sc.add(new THREE.HemisphereLight(0xfff4e2, 0x4a3a2c, 1.05));
    const den = new THREE.DirectionalLight(0xfff0d8, 1.6); den.position.set(-0.5, 0.8, -0.6);   // nắng chếch sau lưng như lúc xem sa bàn từ phía Nam sc.add(den);
    const cam = new THREE.OrthographicCamera(-0.56, 0.56, 1.12, 0, 0.1, 10); cam.position.set(0, 0, 3); cam.lookAt(0, 0, 0);
    const cu = renderer.getRenderTarget(), mauNen = renderer.getClearColor(new THREE.Color()), anNen = renderer.getClearAlpha();
    renderer.setRenderTarget(rt); renderer.setClearColor(0x2c4a2a, 0); renderer.clear(); renderer.render(sc, cam);
    renderer.setRenderTarget(cu); renderer.setClearColor(mauNen, anNen);
    t1.dispose(); t2.dispose();
  }
  const gXa = new THREE.PlaneGeometry(1.12, 1.12); gXa.translate(0, 0.56, 0);
  const matXa = new THREE.MeshBasicMaterial({ map: rt.texture, alphaTest: 0.5, alphaToCoverage: true });
  // tấm hình luôn quay mặt về máy quay, gốc cây giữ đúng chỗ trên mặt đất
  matXa.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float sx = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
      float f = length((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xy);   // nhìn từ trên xuống thì cây thấp lại, tán bè ra như cây thật
      mvPosition.xy += vec2(position.x * sx * (1.0 + 0.45 * (1.0 - f)), position.y * sy * max(f, 0.3));
      gl_Position = projectionMatrix * mvPosition;`);
    // cây càng nhỏ trên màn hình thì độ đặc càng được bù lên, kẻo cây xa tí hon mờ thành vệt nhạt
    sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `
      float lodC = log2(max(length(fwidth(vMapUv * vec2(128.0, 128.0))), 1.0));
      diffuseColor.a = min(1.0, diffuseColor.a * (1.0 + lodC * 0.7));
      #include <alphatest_fragment>`);
  };
  const xa = new THREE.InstancedMesh(gXa, matXa, so);
  xa.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(so * 3), 3);
  [m, mThan, xa].forEach((k) => { k.frustumCulled = false; if (!k.instanceColor) k.setColorAt(0, mau); });
  const d2 = new Float32Array(so), camChia = new THREE.Vector3(1e9, 0, 0);
  chiaCay = (ep) => {                                 // chia lại cây gần / cây xa khi máy quay đã đi xa chỗ chia lần trước
    const p = camera.position;
    if (!ep && p.distanceToSquared(camChia) < 60 * 60) return;
    camChia.copy(p);
    let r2 = GAN_R * GAN_R, dem = 0;
    for (let i = 0; i < so; i++) { const dx = VT[i * 3] - p.x, dy = VT[i * 3 + 1] - p.y, dz = VT[i * 3 + 2] - p.z; d2[i] = dx * dx + dy * dy + dz * dz; if (d2[i] < r2) dem++; }
    if (dem > GAN_MAX) { const sx = d2.slice().sort(); r2 = sx[GAN_MAX - 1]; }
    const aM = m.instanceMatrix.array, aT = mThan.instanceMatrix.array, cM = m.instanceColor.array, cT = mThan.instanceColor.array;
    const aX = xa.instanceMatrix.array, cX = xa.instanceColor.array;
    let g = 0, k = 0;
    for (let i = 0; i < so; i++) {
      if (d2[i] <= r2 && g < GAN_MAX) {
        aM.set(MT.subarray(i * 16, i * 16 + 16), g * 16); aT.set(MT.subarray(i * 16, i * 16 + 16), g * 16);
        cM.set(MC.subarray(i * 3, i * 3 + 3), g * 3); cT.set(TC.subarray(i * 3, i * 3 + 3), g * 3); g++;
      } else {
        aX.set(MX.subarray(i * 16, i * 16 + 16), k * 16);
        cX[k * 3] = MC[i * 3] / XANH_TB.r; cX[k * 3 + 1] = MC[i * 3 + 1] / XANH_TB.g; cX[k * 3 + 2] = MC[i * 3 + 2] / XANH_TB.b; k++;
      }
    }
    m.count = mThan.count = g; xa.count = k;
    [m, mThan, xa].forEach((q) => { q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; });
  };
  chiaCay(true);
  scene.add(m); scene.add(mThan); scene.add(xa);
  // bóng mờ dưới gốc mỗi cây (anh Kha 08/12 "cây đẹp hơn"): vệt tròn tối, lệch nhẹ về Đông Nam theo nắng
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const gc = cv.getContext('2d'), gr = gc.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(30,38,20,0.55)'); gr.addColorStop(1, 'rgba(30,38,20,0)');
  gc.fillStyle = gr; gc.fillRect(0, 0, 64, 64);
  const bg = new THREE.PlaneGeometry(1, 1); bg.rotateX(-Math.PI / 2);
  const phap = new THREE.Vector3(), len0 = new THREE.Vector3(0, 1, 0);
  const bong = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), so);
  for (let i = 0; i < so; i++) {
    const x = A[i * 3] + 3, z = A[i * 3 + 1] + 3, s = A[i * 3 + 2] / 100;
    // nằm sát theo sườn đồi (góp ý 08/12: bóng nằm ngang trên dốc bị hở / chìm): nghiêng theo pháp tuyến mặt đất
    const dx = (yXZ(x + 6, z) - yXZ(x - 6, z)) / 12, dz = (yXZ(x, z + 6) - yXZ(x, z - 6)) / 12;
    phap.set(-dx, 1, -dz).normalize();
    tamThoi.position.set(x, yXZ(x, z) + 0.9, z); tamThoi.quaternion.setFromUnitVectors(len0, phap); tamThoi.scale.set(16 * s, 1, 16 * s); tamThoi.updateMatrix();
    bong.setMatrixAt(i, tamThoi.matrix);
  }
  bong.renderOrder = 1;
  scene.add(bong);
}

// ---- búi cỏ 3D (anh Kha 09/12 "làm 4"): chỉ mọc trong vài trăm mét quanh chỗ đang xem khi bay sát; chỗ mọc theo mặt nạ
// co_mask_1963.png (đồi cỏ, đầm, rừng thưa — không mọc trên đường, nhà, hồ, vườn). Phóng to như sa bàn (búi ~4 m) cho thấy được. ----
if (meta.co_mask) {
  const MAXB = touch ? 3000 : 6000, BUOC_C = touch ? 9 : 7, BAN_KINH = touch ? 330 : 430, GAN = 1500;
  // một búi = 4 lá mảnh xoè ra, gốc sẫm, ngọn sáng
  const p = [], c = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 4 + 0.3, ca = Math.cos(a), sa = Math.sin(a), ng = 0.35;
    const x0 = -ca * 0.18, z0 = -sa * 0.18, x1 = ca * 0.18, z1 = sa * 0.18, tx = Math.sin(a + 1.2) * ng, tz = Math.cos(a + 1.2) * ng;
    p.push(x0, 0, z0, x1, 0, z1, tx, 1, tz); c.push(0.85, 0.88, 0.8, 0.85, 0.88, 0.8, 1.25, 1.22, 1.05);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const bui = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), MAXB);
  bui.count = 0; bui.frustumCulled = false; bui.setColorAt(0, mau); scene.add(bui);
  let MK = null, MW = 0, MH = 0, daNap = false;
  const napMk = () => { daNap = true; new THREE.ImageLoader().load(meta.co_mask.tep, (img) => {
    const cv = document.createElement('canvas'); cv.width = MW = img.width; cv.height = MH = img.height;
    const g2 = cv.getContext('2d', { willReadFrequently: true }); g2.drawImage(img, 0, 0); MK = g2.getImageData(0, 0, MW, MH).data; canVe = true;
  }); };                                              // chỉ tải mặt nạ (~95 KB) lần đầu bay sát, lúc mở sa bàn không tải
  const bam = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const XANH_CO = [new THREE.Color(0x9cb46a), new THREE.Color(0xadb874), new THREE.Color(0xc2bd80), new THREE.Color(0x8fab62)];   // gần màu nền cỏ: thêm vân, không thành chấm đen
  const tamCo = new THREE.Vector3(1e9, 0, 0);
  capNhatCo = () => {
    const kc = camera.position.distanceTo(controls.target);
    if (kc < GAN && !daNap) napMk();
    bui.visible = camera.position.y - yXZ(camera.position.x, camera.position.z) > 45;   // máy quay sát đất (lúc xem ảnh xưa) thì ẩn búi cỏ kẻo thành gai to
    if (!MK || kc > GAN) { if (bui.count) { bui.count = 0; tamCo.set(1e9, 0, 0); } return; }
    const t = controls.target; if (t.distanceToSquared(tamCo) < 50 * 50) return; tamCo.copy(t);
    let n = 0;
    const i0 = Math.floor((t.x - BAN_KINH) / BUOC_C), i1 = Math.ceil((t.x + BAN_KINH) / BUOC_C), j0 = Math.floor((t.z - BAN_KINH) / BUOC_C), j1 = Math.ceil((t.z + BAN_KINH) / BUOC_C);
    for (let j = j0; j <= j1 && n < MAXB; j++) for (let i = i0; i <= i1 && n < MAXB; i++) {
      const r = bam(i, j), x = (i + bam(j, i) - 0.5) * BUOC_C, z = (j + r - 0.5) * BUOC_C;
      if ((x - t.x) ** 2 + (z - t.z) ** 2 > BAN_KINH * BAN_KINH) continue;
      const mx = Math.floor((x + RONG / 2) / RONG * MW), mz = Math.floor((z + CAO / 2) / CAO * MH);
      if (mx < 0 || mz < 0 || mx >= MW || mz >= MH) continue;
      const v = MK[(mz * MW + mx) * 4]; if (!v) continue;
      const co_ = v > 230 ? 0.5 : v > 180 ? 0.85 : 0.3;       // đầm dày búi hơn, rừng thưa ít hơn
      if (bam(i + 7, j - 3) > co_) continue;
      const s_ = 3.0 + bam(i - 5, j + 9) * 2.2;   // nhìn gần lúc đi dạo: búi nhỏ lại cho khỏi thành gai
      tamThoi.position.set(x, yXZ(x, z) - 0.2, z); tamThoi.rotation.set(0, r * 6.28, 0); tamThoi.scale.set(s_ * 1.3, s_ * (v > 180 && v < 230 ? 1.0 : 0.75), s_ * 1.3); tamThoi.updateMatrix();
      bui.setMatrixAt(n, tamThoi.matrix);
      mau.copy(XANH_CO[Math.floor(bam(j + 3, i + 11) * 4)]); if (v > 180 && v < 230) mau.multiplyScalar(0.85); bui.setColorAt(n, mau); n++;
    }
    bui.count = n; bui.instanceMatrix.needsUpdate = true; if (bui.instanceColor) bui.instanceColor.needsUpdate = true;
  };
}

// ---- hình mốc dựng đứng (anh Kha 08/12 "làm 1 2"): hình Spark đã có, cắm đúng công trình số N trên bản đồ 1963 ----
const MOC = [];
const BONG_TEX = (() => {                          // vệt bóng tròn mờ dùng chung cho cây và hình mốc
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const gc = cv.getContext('2d'), gr = gc.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(30,38,20,0.55)'); gr.addColorStop(1, 'rgba(30,38,20,0)');
  gc.fillStyle = gr; gc.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
})();
const BONG_G = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const BONG_M = new THREE.MeshBasicMaterial({ map: BONG_TEX, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
{
  const nap = new THREE.TextureLoader();
  // 44 hình mốc nằm chung MỘT tấm ghép (09/12: 44 lần tải → 1, 1,1 MB → ~0,43 MB); mỗi hình chỉ là một khung cắt trên tấm đó
  const tam = meta.moc_atlas ? await nap.loadAsync(meta.moc_atlas).catch(() => null) : null;
  if (tam) tam.colorSpace = THREE.SRGBColorSpace;
  meta.moc.forEach((m) => {
    const x = toX(m.lon), z = toZ(m.lat);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.08, depthWrite: true }));
    sp.center.set(0.5, 0.08);                         // chân hình chạm đất
    sp.position.set(x, yXZ(x, z) + 2, z);
    sp.visible = false;
    if (tam && m.o) {
      const t = tam.clone(); t.offset.set(m.o[0], m.o[1]); t.repeat.set(m.o[2] - m.o[0], m.o[3] - m.o[1]);
      sp.material.map = t; sp.material.needsUpdate = true; sp.userData.tl = m.o[4]; sp.visible = true;
    } else nap.load(m.hinh, (t) => { t.colorSpace = THREE.SRGBColorSpace; sp.material.map = t; sp.material.needsUpdate = true; sp.userData.tl = t.image.height / t.image.width; sp.visible = true; canVe = true; });
    // bóng mềm dưới chân hình (góp ý 08/12: hình như miếng dán lơ lửng) — vệt bầu dục lệch về Đông Nam theo nắng
    const bo = new THREE.Mesh(BONG_G, BONG_M); bo.position.set(x + 8, yXZ(x + 8, z + 8) + 3, z + 8); bo.renderOrder = 1;
    sp.userData.bong = bo; if (!QUAY || true) scene.add(bo);
    scene.add(sp); MOC.push(sp);
  });
}
// cỡ mốc theo khoảng cách: xa thì to đủ nhận ra, gần thì nhỏ lại cho khỏi che đường
function coMoc() {
  MOC.forEach((sp) => {
    const d = camera.position.distanceTo(sp.position), w = Math.max(diDao ? 80 : 55, Math.min(190, d * 0.04));   // đi dạo đứng gần: hình mốc to hơn chút cho rõ
    sp.scale.set(w, w * (sp.userData.tl || 0.88), 1);
    if (sp.userData.bong) { sp.userData.bong.scale.set(w * 0.95, 1, w * 0.42); sp.userData.bong.visible = sp.visible; }
  });
}

// ---- sa bàn (anh Kha 07/12 "Sa bàn đi"): phòng trưng bày ấm, khung gỗ quanh mép, bảng tên trước mặt ----
const NEN = new THREE.Color(0x3a332c);
scene.background = NEN;
scene.fog = new THREE.Fog(0xb9c3bd, 9000, 40000);   // sương mỏng: chỉnh theo khoảng cách máy quay trong vòng vẽ (đồi xa mờ dịu, gần vẫn rõ)
{
  // mặt bàn gỗ dưới sa bàn
  // vân gỗ tự vẽ (góp ý 08/12: khung, bàn trơn một màu) — không tải ảnh ngoài
  const vanGo = (nen, toi, sang, n) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.fillStyle = nen; g.fillRect(0, 0, 256, 256);
    let h = 11; const r = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
    for (let i = 0; i < n; i++) {
      const y = r() * 256, a = 0.5 + r() * 2.5, f = 0.01 + r() * 0.03;
      g.strokeStyle = r() < 0.6 ? toi : sang; g.lineWidth = 0.6 + r() * 1.6; g.globalAlpha = 0.25 + r() * 0.35;
      g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * f + i) * a * 3); g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  };
  const tBan = vanGo('#4a3c30', '#2e241b', '#5e4c3c', 90); tBan.repeat.set(6, 3);
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(RONG * 1.5, CAO * 1.7), new THREE.MeshLambertMaterial({ map: tBan }));
  ban.rotation.x = -Math.PI / 2; ban.position.y = -160; scene.add(ban);
  // khung gỗ: bốn thanh viền quanh mép, cao hơn mặt đất thấp nhất một chút
  const tGo = vanGo('#8a5e3a', '#5a3a22', '#a8784e', 70); tGo.repeat.set(8, 1);
  const go = new THREE.MeshLambertMaterial({ map: tGo }), d = 90, cao = 150 + 40, y = -160 + cao / 2;
  [[RONG + 2 * d, d, 0, -CAO / 2 - d / 2], [RONG + 2 * d, d, 0, CAO / 2 + d / 2], [d, CAO, -RONG / 2 - d / 2, 0], [d, CAO, RONG / 2 + d / 2, 0]].forEach(([w, l, x, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, cao, l), go); m.position.set(x, y, z); scene.add(m);
    // nẹp vát sáng trên mặt khung như bàn gỗ thủ công
    const nep = new THREE.Mesh(new THREE.BoxGeometry(w + 6, 10, l + 6), new THREE.MeshLambertMaterial({ map: tGo, color: 0xd8c0a0 })); nep.position.set(x, y + cao / 2 + 4, z); scene.add(nep);
  });
  // bảng tên đồng trên thanh khung phía Nam
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#b08d4f'; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#6b522a'; g.lineWidth = 8; g.strokeRect(8, 8, 1008, 144);
  g.fillStyle = '#3b2a12'; g.textAlign = 'center'; g.font = 'bold 64px Georgia, serif'; g.fillText('ĐÀ LẠT 1963', 512, 82);
  g.font = '28px Georgia, serif'; g.fillText('Bản đồ AMS L909 · 1:12.500 · địa hình Copernicus DEM', 512, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const bang = new THREE.Mesh(new THREE.PlaneGeometry(1500, 234), new THREE.MeshLambertMaterial({ map: t }));
  bang.position.set(0, y + 6, CAO / 2 + d + 1); scene.add(bang);
}
function songVaSuong(t) { songTex.offset.set(t * 0.006, t * 0.004); MAY.uT.value = t; }   // mặt hồ gợn rất nhẹ như nhựa trong của sa bàn


// ---------- các nơi có chuyện ----------
// công trình đánh số trên bản đồ 1963 chưa có chuyện riêng: thẻ ngắn (tên 1963, nay là gì, mốc năm) — anh Kha 08/12 "làm 3"
const CHUNG = /^(Miếu|Chùa|Nhà Thờ|Trường Học|Sân Vận Động|Thư Viện)$/;          // tên 1963 quá chung → nhãn lấy tên nay
const CT = (noiData.cong_trinh || []).map((c) => {
  const nayNgan = (c.nay || '').split(/[,(]/)[0].trim();
  return { id: 'ct' + c.so, ct: true, lon: c.lon, lat: c.lat, anh: [], nguon: c.nguon || [],
    ten: CHUNG.test(c.ten_1963) && nayNgan ? nayNgan : c.ten_1963, tieu_de: c.ten_1963, ten_cu: '', ten_1963: c.ten_1963, nay: c.nay,
    cau_mo: c.mo_ta || '',
    bai_ke: (c.moc || []).map((m) => (m.nam ? m.nam + ' — ' : '') + m.su_kien).join('\n'),
    vi_tri: 'công trình số ' + c.so + ' trên bản đồ 1963 (' + c.ten_1963 + ')' };
});
const NOI = noiData.noi.concat(CT).map((n) => ({ ...n, v: new THREE.Vector3(toX(n.lon), toY(n.lon, n.lat) + 18, toZ(n.lat)) }));
const BY = Object.fromEntries(NOI.map((n) => [n.id, n]));
// tên ngắn trên bản đồ (anh Kha 08/12: 'nhà thờ chánh toà thôi, cần gì ghi dài'); thẻ chuyện vẫn ghi tên đầy đủ
const NGAN = {
"Tu viện Dòng Chúa Cứu Thế (Viện sinh học Đà Lạt)": "Tu viện Chúa Cứu Thế",
"Nhà nguyện Biển Đức (tu viện Franciscaines)": "Nhà nguyện Biển Đức",
"Nhà thờ Chính tòa Đà Lạt (Nhà thờ Con Gà)": "Nhà thờ Chính tòa",
"Sân vận động Đà Lạt (bên hồ Xuân Hương)": "Sân vận động",
"Biệt thự Lemoine (Dưỡng đường Sohier)": "Biệt thự Lemoine",
"Trường Nazareth (Tu viện Saint Paul)": "Trường Nazareth",
"Petit Lycée (Trường Tiểu học Yersin)": "Petit Lycée",
"Câu lạc bộ thể thao Đà Lạt (Xẹc)": "Câu lạc bộ thể thao",
"Đồi Cù (sân golf Dalat Palace)": "Đồi Cù",
"Trường Trung học Trần Hưng Đạo": "Trường Trần Hưng Đạo",
"Nhà thương Đà Lạt (Dân Y Viện)": "Dân Y Viện",
"Tòa Hành chánh tỉnh Tuyên Đức": "Tòa Hành chánh",
"Trường Tiểu học Đoàn Thị Điểm": "Trường Đoàn Thị Điểm",
"Rạp Hòa Bình (khu Hòa Bình)": "Rạp Hòa Bình",
"Lò phản ứng hạt nhân Đà Lạt": "Lò nguyên tử",
"Trường Couvent des Oiseaux": "Couvent des Oiseaux",
"Đình Đà Lạt (Đình Đa Lạc)": "Đình Đà Lạt",
"Nhà thờ Tin Lành Đà Lạt": "Nhà thờ Tin Lành",
"Dinh III (Dinh Bảo Đại)": "Dinh III",
"Trường Trí Đức (có lẽ)": "Trường Trí Đức (?)",
"Trường Tiểu học Tây Hồ": "Trường Tây Hồ",
"Trường Cao đẳng Đà Lạt": "Trường Cao đẳng",
"Viện Pasteur Đà Lạt": "Viện Pasteur",
"Nha Địa dư Quốc gia": "Nha Địa dư",
"Ty Bưu điện Đà Lạt": "Bưu điện"
};
const tenNgan = (t) => NGAN[t] || t;
// nơi nằm ngay chỗ hình mốc (≤90 m, lấy hình gần nhất; xa hơn thì dễ gắn nhầm tên nơi bên cạnh lên hình) → tên nơi bám theo đầu hình
NOI.forEach((n) => {
  let tot = null, dm = 90;
  MOC.forEach((sp) => { const d = Math.hypot(sp.position.x - n.v.x, sp.position.z - n.v.z); if (d < dm) { dm = d; tot = sp; } });
  n.moc = tot;
});
let CHAM_CT = null;
const NOI_CUA_MOC = new Map();                     // hình mốc → nơi (nơi có chuyện ưu tiên hơn thẻ ngắn)
NOI.filter((n) => !n.ct).concat(NOI.filter((n) => n.ct)).forEach((n) => { if (n.moc && !NOI_CUA_MOC.has(n.moc)) NOI_CUA_MOC.set(n.moc, n); });
const HOP_MOC = new Map();                         // hình mốc → hộp trên màn hình (tính trong veNhan)
{
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#7a5230'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(32, 32, 12, 0, 7); g.fill();
  const coMocGan = (n) => meta.moc.some((m) => Math.hypot(toX(m.lon) - n.v.x, toZ(m.lat) - n.v.z) < 90);   // đã có hình mốc thì không chấm đè lên hình
  const gp = new THREE.BufferGeometry().setFromPoints(NOI.filter((n) => !coMocGan(n) && !n.ct).map((n) => n.v));
  const pts = new THREE.Points(gp, new THREE.PointsMaterial({ size: 14, sizeAttenuation: false, map: new THREE.CanvasTexture(c), transparent: true, alphaTest: 0.4 }));
  if (!QUAY) scene.add(pts);
  // công trình 1963 chỉ có thẻ ngắn: chấm nhỏ, nhạt, chỉ hiện khi phóng gần (góp ý 08/12: đừng để khách bấm nhầm chấm sơ sài)
  const c2 = document.createElement('canvas'); c2.width = c2.height = 64;
  const g2 = c2.getContext('2d');
  g2.fillStyle = 'rgba(122,82,48,0.75)'; g2.beginPath(); g2.arc(32, 32, 22, 0, 7); g2.fill();
  g2.fillStyle = '#fffaf0'; g2.beginPath(); g2.arc(32, 32, 9, 0, 7); g2.fill();
  const gp2 = new THREE.BufferGeometry().setFromPoints(NOI.filter((n) => !coMocGan(n) && n.ct).map((n) => n.v));
  CHAM_CT = new THREE.Points(gp2, new THREE.PointsMaterial({ size: 9, sizeAttenuation: false, map: new THREE.CanvasTexture(c2), transparent: true, alphaTest: 0.3 }));
  if (!QUAY) scene.add(CHAM_CT);
}

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 250; controls.maxDistance = 17000;
controls.maxPolarAngle = 1.32; controls.screenSpacePanning = false;
controls.target.set(0, toY(lonc, latc), 0);
if (innerWidth < innerHeight) camera.position.set(400, 7600, 9600); else camera.position.set(1200, 6000, 7600);
controls.update();

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 55 : 42;                    // điện thoại dựng đứng: góc rộng hơn
  lech();
}
// thẻ chuyện che nửa dưới màn hình điện thoại → dời tâm hình lên, nơi đang chọn nằm ở phần trên, không bị che
function lech() {
  canVe = true;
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
  const sv = new THREE.Vector3(), len = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  NOI.forEach((n) => {
    // có hình mốc: tên đặt trên đầu hình (hình đứng theo màn hình nên nâng theo chiều 'lên' của máy quay, không theo mặt đất)
    if (n.moc) sv.copy(n.moc.position).addScaledVector(len, n.moc.scale.y * 0.62); else sv.copy(n.v);
    sv.project(camera);
    if (sv.z > 1 || sv.x < -1 || sv.x > 1 || sv.y < -1 || sv.y > 1) { n.sx = null; return; }
    n.sx = (sv.x + 1) / 2 * w; n.sy = (1 - sv.y) / 2 * h; n.d = camera.position.distanceTo(n.v);
    if ((!QUAY_SACH || n === chon || NHAN.has(n.id)) && (!n.ct || n === chon || n.d < 3500)) uu.push(n);
  });
  // hộp các hình mốc trên màn hình: tên nơi và tên đường đều né, chỉ tên của chính nơi đó được nằm sát đầu hình
  const hopMoc = HOP_MOC; hopMoc.clear();
  if (!QUAY_SACH || NHAN.size || TEN_DUONG_QUAY) MOC.forEach((sp) => {
    if (!sp.visible) return;
    sv.copy(sp.position).project(camera); if (sv.z > 1) return;
    const x = (sv.x + 1) / 2 * w, y = (1 - sv.y) / 2 * h;
    sv.copy(sp.position).addScaledVector(len, sp.scale.y * 0.92).project(camera);
    const yt = (1 - sv.y) / 2 * h, r = Math.max(8, (y - yt) * 0.55);
    const b = [x - r, yt, x + r, y + 4];
    hopMoc.set(sp, b); boxes.push(b);
  });
  uu.sort((a, b) => (b === chon) - (a === chon) || (!b.ct) - (!a.ct) || (b.anh.length > 0) - (a.anh.length > 0) || a.d - b.d);
  const MAX = QUAY_SACH ? 1 + NHAN.size : diDao ? 3 : w < 600 ? 7 : 18;          // đang đi dạo: bớt chữ cho thoáng
  let k = 0;
  for (const n of uu) {
    if (k >= MAX) break;
    const bw = tenNgan(n.ten).length * 7.2 + 16, bh = 24, x0 = n.sx - bw / 2, y0 = n.sy - bh - 10;
    if (n !== chon && (y0 < 64 || y0 + bh > h - 40)) continue;
    const cuaMinh = n.moc ? hopMoc.get(n.moc) : null;
    if (n !== chon && boxes.some((b) => b !== cuaMinh && x0 < b[2] && x0 + bw > b[0] && y0 < b[3] && y0 + bh > b[1])) continue;
    boxes.push([x0 - 4, y0 - 4, x0 + bw + 4, y0 + bh + 4]);
    let e = pool[k]; if (!e) { e = document.createElement('div'); e.className = 'ten'; nhan.appendChild(e); pool.push(e); }
    e.textContent = tenNgan(n.ten); e.style.left = n.sx + 'px'; e.style.top = n.sy + 'px'; e.hidden = false;
    e.classList.toggle('chon', n === chon); e.dataset.id = n.id; k++;
  }
  for (; k < pool.length; k++) pool[k].hidden = true;
  veTenDuong(w, h, boxes, sv, len);
}

// ---------- tên đường 1963 chạy cong theo đường (anh Kha 08/12 "chữ chạy cong theo tên đường") ----------
// Mỗi đường là chuỗi điểm cách ~25 m (meta.ten_duong_noi). Mỗi khung hình: chiếu các tâm chữ lên màn hình, tâm nào
// gần giữa màn hình xét trước; lấy đoạn đường quanh tâm đủ dài cho chữ, đoạn cong gắt thì bỏ, rồi cho chữ chạy theo
// đoạn đó (SVG textPath). Không đè tên nơi, hình mốc, không đè nhau; cùng một đường cách xa mới lặp.
const SVGNS = 'http://www.w3.org/2000/svg';
const DUONG = (meta.ten_duong_noi ? meta.ten_duong_noi.ds : []).map((t) => {
  const v = [];
  for (let i = 0; i < t.pts.length; i += 2) { const x = toX(t.pts[i]), z = toZ(t.pts[i + 1]); v.push(new THREE.Vector3(x, yXZ(x, z) + 6, z)); }
  return { ten: t.ten, v, tam: t.tam };
});
const lopD = document.createElementNS(SVGNS, 'svg');
lopD.setAttribute('class', 'lop-duong'); nhan.appendChild(lopD);
const doChu = document.createElement('canvas').getContext('2d');
doChu.font = "italic 700 12px Georgia, 'DejaVu Serif', serif";
DUONG.forEach((d) => { d.rong = doChu.measureText(d.ten).width + 4; });
const poolD = [];
let DEM = {};                                              // đếm lý do bỏ chữ (để kiểm thử)
const QUA = 36;                                            // số điểm mỗi phía tâm được chiếu (~900 m) — phóng vừa thì chữ cần đoạn đường dài
function veTenDuong(w, h, boxes, sv, len) {
  let k = 0;
  if (!QUAY || TEN_DUONG_QUAY) {
    const MAXD = diDao ? 4 : w < 600 ? 10 : 24, cx = w / 2, cy = h / 2, ung = [];
    DUONG.forEach((d, di) => d.tam.forEach((ti) => {
      sv.copy(d.v[ti]).project(camera);
      if (sv.z > 1) return;
      const x = (sv.x + 1) / 2 * w, y = (1 - sv.y) / 2 * h;
      if (x < 10 || x > w - 10 || y < 70 || y > h - 40) return;
      ung.push({ d, di, ti, x, y, uu: Math.hypot(x - cx, y - cy) - di * 0.4 });
    }));
    ung.sort((a, b) => a.uu - b.uu);
    const daDat = []; DEM = { ung: ung.length, hong: 0, ngan: 0, cong: 0, ra: 0, de: 0 }; window.__dem = DEM;
    for (const u of ung) {
      if (k >= MAXD) break;
      if (daDat.some((q) => q.di === u.di && Math.hypot(q.x - u.x, q.y - u.y) < Math.max(w, h) * 0.45)) continue;
      const d = u.d, i0 = Math.max(0, u.ti - QUA), i1 = Math.min(d.v.length - 1, u.ti + QUA);
      const P = [];
      let hong = false;
      for (let i = i0; i <= i1; i++) {
        sv.copy(d.v[i]).project(camera);
        if (sv.z > 1) { hong = true; break; }
        P.push([(sv.x + 1) / 2 * w, (1 - sv.y) / 2 * h]);
      }
      if (hong || P.length < 2) { DEM.hong++; continue; }
      // độ dài dồn trên màn hình, vị trí tâm
      const S = [0];
      for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const sc = S[u.ti - i0], can = d.rong * 1.08;
      let a = sc - can / 2, b = sc + can / 2;
      if (a < 0) { b -= a; a = 0; }
      if (b > S[S.length - 1]) { a -= b - S[S.length - 1]; b = S[S.length - 1]; }
      if (a < 0) { DEM.ngan++; continue; }                  // đoạn đường trên màn hình ngắn hơn chữ
      const diem = (s) => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / ((S[i] - S[i - 1]) || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; };
      // lấy điểm cách đều ~12 điểm ảnh rồi làm mượt (Chaikin 2 lần): bỏ những chỗ lượn nhỏ của nét đường dò lại
      let Q = [];
      const nQ = Math.max(2, Math.round((b - a) / 12));
      for (let i = 0; i <= nQ; i++) Q.push(diem(a + (b - a) * i / nQ));
      for (let lan = 0; lan < 2; lan++) {
        const R = [Q[0]];
        for (let i = 0; i < Q.length - 1; i++) {
          R.push([Q[i][0] * 0.75 + Q[i + 1][0] * 0.25, Q[i][1] * 0.75 + Q[i + 1][1] * 0.25]);
          R.push([Q[i][0] * 0.25 + Q[i + 1][0] * 0.75, Q[i][1] * 0.25 + Q[i + 1][1] * 0.75]);
        }
        R.push(Q[Q.length - 1]); Q = R;
      }
      // bỏ đoạn cong gắt: đo hướng mỗi ~24 điểm ảnh, chỗ đổi hướng < 45°, tổng < 100°
      let tong = 0, gat = false;
      const M = [Q[0]];
      for (const q of Q) if (Math.hypot(q[0] - M[M.length - 1][0], q[1] - M[M.length - 1][1]) >= 24) M.push(q);
      if (M.length > 1 && M[M.length - 1] !== Q[Q.length - 1]) M[M.length - 1] = Q[Q.length - 1];
      for (let i = 1; i < M.length - 1; i++) {
        const g1 = Math.atan2(M[i][1] - M[i - 1][1], M[i][0] - M[i - 1][0]), g2 = Math.atan2(M[i + 1][1] - M[i][1], M[i + 1][0] - M[i][0]);
        let dg = Math.abs(g2 - g1); if (dg > Math.PI) dg = 2 * Math.PI - dg;
        if (dg > 0.79) gat = true; tong += dg;
      }
      if (gat || tong > 1.75) { DEM.cong++; continue; }
      if (Q[Q.length - 1][0] < Q[0][0]) Q.reverse();       // chữ luôn đọc từ trái sang phải
      // hộp nhỏ dọc theo chữ (mỗi ~10 điểm ảnh một hộp) — chữ chạy chéo không chiếm cả hình chữ nhật lớn
      const hop = [];
      let ra = false;
      for (let i = 0; i < Q.length - 1 && !ra; i++) {
        const dx = Q[i + 1][0] - Q[i][0], dy = Q[i + 1][1] - Q[i][1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 10));
        for (let j = 0; j <= n; j++) {
          const x = Q[i][0] + dx * j / n, y = Q[i][1] + dy * j / n;
          if (x < 4 || x > w - 4 || y < 64 || y > h - 36) { ra = true; break; }
          hop.push([x - 7, y - 8, x + 7, y + 8]);
        }
      }
      if (ra) { DEM.ra++; continue; }                       // chữ thò ra ngoài màn hình
      if (hop.some((p_) => boxes.some((bb) => p_[0] < bb[2] && p_[2] > bb[0] && p_[1] < bb[3] && p_[3] > bb[1]))) { DEM.de++; continue; }
      hop.forEach((p_) => boxes.push(p_)); daDat.push(u);
      let e = poolD[k];
      if (!e) {
        const pa = document.createElementNS(SVGNS, 'path'); pa.id = 'td' + k;
        const tx = document.createElementNS(SVGNS, 'text'); tx.setAttribute('class', 'duong'); tx.setAttribute('dy', '4');
        const tp = document.createElementNS(SVGNS, 'textPath'); tp.setAttribute('href', '#td' + k); tp.setAttribute('startOffset', '50%'); tp.setAttribute('text-anchor', 'middle');
        tx.appendChild(tp); lopD.appendChild(pa); lopD.appendChild(tx);
        e = poolD[k] = { pa, tx, tp };
      }
      e.pa.setAttribute('d', 'M' + Q.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'));
      e.tp.textContent = d.ten; e.tx.style.display = ''; k++;
    }
  }
  for (; k < poolD.length; k++) poolD[k].tx.style.display = 'none';
}

// ---------- bay tới một nơi ----------
let bay = null;                                    // {t0, dur, p0, q0, p1, q1}
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// góc dạo đẹp nhất cho từng nơi (anh Kha 09/12 "đi dạo còn ở xa quá… kiếm góc nào dạo đẹp nhất"):
// thử 16 hướng quanh nơi đó, cách ~430 m, cao ~170 m trên nơi đó; chấm điểm: không bị đồi che (nặng nhất), nắng sau lưng
// (thấy sườn đồi sáng), phía sau nơi đó có mặt hồ làm nền, máy quay không sát đất. Tính một lần rồi nhớ.
const GOC_DEP = new Map();
function gocDep(n) {
  if (GOC_DEP.has(n.id)) return GOC_DEP.get(n.id);
  const tg = n.v, R0 = 430, H0 = 170, nang = new THREE.Vector2(sun.position.x, sun.position.z).normalize();
  let tot = null, diemTot = -1e9;
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, dx = Math.sin(a), dz = Math.cos(a);
    const cx = tg.x + dx * R0, cz = tg.z + dz * R0, dat = yXZ(cx, cz);
    const cy = Math.max(tg.y + H0, dat + 110);
    let diem = 0;
    for (let i = 1; i < 24; i++) {                    // đồi che giữa máy quay và nơi đó
      const u = i / 24, x = cx + (tg.x - cx) * u, z = cz + (tg.z - cz) * u, y = cy + (tg.y - cy) * u;
      const hoi = yXZ(x, z) + 12 - y; if (hoi > 0) diem -= 40 + hoi;
    }
    diem += 18 * (dx * nang.x + dz * nang.y);         // máy quay đứng phía nắng → nhìn thấy mặt đồi được chiếu
    let ho = 0;
    for (let i = 1; i <= 12; i++) {                   // nền phía sau: mặt hồ
      const x = tg.x - dx * i * 110, z = tg.z - dz * i * 110;
      if (HO.some((h) => x >= h.bx[0] && x <= h.bx[1] && z >= h.bx[2] && z <= h.bx[3] && trongDaGiac(x, z, h.q))) ho++;
    }
    diem += Math.min(ho, 6) * 3;
    diem -= Math.max(0, cy - tg.y - H0) * 0.08;       // phải nâng cao vì đất dốc thì kém đẹp hơn chút
    if (diem > diemTot) { diemTot = diem; tot = new THREE.Vector3(cx, cy, cz); }
  }
  GOC_DEP.set(n.id, tot); return tot;
}
// ---- "Đứng đúng chỗ người chụp năm xưa" (anh Kha 09/12 "làm đợt 1") ----
// Mỗi ảnh xưa (dùng tự do) gắn một chỗ đứng ước theo các mốc thấy trong ảnh: lệch so với ghim của nơi đó (m, Đông / Bắc),
// cao (m trên mặt đất), hướng nhìn (độ, 0 = Bắc, theo chiều kim đồng hồ), cúi / ngửa (m lên xuống ở điểm nhìn cách 320 m).
// Đây là góc GẦN ĐÚNG để dẫn người xem tới cảnh xưa, không phải đo đạc.
const ANH_XUA = {
  ho_xuan_huong: { tep: 'photo_ho_xuan_huong_1925_xuan_huong_lake_1920s.webp', dong: -250, bac: -620, cao: 45, huong: 15, cui: -55,
    chu: 'Khoảng 1925 · từ đồi phía Nam nhìn qua Hồ Lớn, xa xa là hai đỉnh Lang Biang' },
  khach_san_dalat_palace: { tep: 'photo_khach_san_dalat_palace_1925_langbian_palace_1920s.webp', dong: 10, bac: 95, cao: 6, huong: 190, cui: 25,
    chu: 'Khoảng 1925 · đứng trên bãi cỏ trước khách sạn Langbian Palace, cây thông non mới trồng' },
  ga_da_lat: { tep: 'photo_ga_da_lat_1966_vegetable_vendors_bring_their_goods_to_d.webp', dong: 70, bac: -95, cao: 14, huong: 320, cui: -30,
    chu: 'Ngày 3/10/1966 · sân ga đầy sọt rau chờ lên toa hàng, mái nhà ga ló ở góc trên' },
  thac_cam_ly: { tep: 'photo_thac_cam_ly_1919_humazur_6290.webp', dong: 20, bac: -75, cao: 4, huong: 350, cui: 10,
    chu: 'Khoảng 1917–1919 · đứng dưới chân thác Cam Ly, bên trái là thân thông lớn, bên phải một chòi lá' },
};
let HT = null;                                     // đang "hồi tưởng": { n, x, pha, tHet, cu: {p, q}, phimCu }
function choXua(n) {
  const x = ANH_XUA[n.id]; if (!x) return null;
  const a = (n.anh || []).find((k) => (k.tep || '').endsWith(x.tep)); if (!a) return null;
  const cx = n.v.x + x.dong, cz = n.v.z - x.bac, cy = yXZ(cx, cz) + Math.max(4, x.cao * EX);
  const h = x.huong * Math.PI / 180, dx = Math.sin(h), dz = -Math.cos(h);
  return { a, p: new THREE.Vector3(cx, cy, cz), q: new THREE.Vector3(cx + dx * 320, cy + x.cui, cz + dz * 320) };
}
function hoiTuong(n) {
  const c = choXua(n); if (!c) return false;
  HT = { n, c, pha: 'xuong', cu: { p: camera.position.clone(), q: controls.target.clone() }, phimCu: document.body.classList.contains('phim') };
  document.body.classList.add('phim');             // hạ xuống thì cảnh ngả màu phim xưa
  bay = { t0: now(), dur: 2.8, p0: camera.position.clone(), q0: controls.target.clone(), p1: c.p, q1: c.q, cung: 120 };
  $('#phude').hidden = true;
  return true;
}
function hetHoiTuong() {
  if (!HT) return;
  $('#xua').classList.remove('hien'); setTimeout(() => { if (!HT || HT.pha !== 'anh') $('#xua').hidden = true; }, 1400);
  if (!HT.phimCu) document.body.classList.remove('phim');
  bay = { t0: now(), dur: 2.2, p0: camera.position.clone(), q0: controls.target.clone(), p1: HT.cu.p, q1: HT.cu.q, cung: 150 };
  const n = HT.n; HT = null;
  if (diDao) { diDao.tiep = now() + 2.2 + 1.5; phuDe(n); }
}
function buocHoiTuong(t) {
  if (!HT) return;
  if (HT.pha === 'xuong' && (!bay || (t - bay.t0) / bay.dur > 0.6)) {   // sắp tới chỗ đứng: ảnh xưa hiện dần phủ lên cảnh (cảnh sát đất không bị lộ lâu)
    HT.pha = 'anh'; HT.tHet = t + 6.5;
    const a = HT.c.a, el = $('#xua');
    el.querySelector('img').src = a.tep; el.querySelector('figcaption').textContent = ANH_XUA[HT.n.id].chu;
    const gp = (a.giay_phep || '').split('(')[0].split(';')[0].trim();
    el.querySelector('.xua_nguon').textContent = 'Ảnh: ' + (a.tac_gia ? a.tac_gia.split('(')[0].trim() : 'không rõ tác giả') + (gp ? ' · ' + gp : '') + ' · góc đứng ước gần đúng · chạm để đóng';
    el.hidden = false; requestAnimationFrame(() => el.classList.add('hien'));
  } else if (HT.pha === 'anh' && t > HT.tHet) hetHoiTuong();
}
$('#xua').onclick = () => { if (HT && HT.pha === 'anh') hetHoiTuong(); };
// nút màu phim xưa + hạt phim tự vẽ (tấm nhiễu nhỏ lặp lại)
{
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 200; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); $('#hat').style.backgroundImage = 'url(' + c.toDataURL() + ')';
  $('#phim').onclick = () => { document.body.classList.toggle('phim'); if (HT) HT.phimCu = document.body.classList.contains('phim'); };
}
function bayToi(n, dur = 3.2, t0 = now(), gan = false) {
  const tg = n.v.clone();
  if (gan) {                                         // đi dạo: bay sát, đúng góc đẹp
    bay = { t0, dur, p0: camera.position.clone(), q0: controls.target.clone(), p1: gocDep(n).clone(), q1: tg, cung: 350 };
    chon = n.id ? n : null; canVe = true; return;
  }
  const huong = new THREE.Vector3().subVectors(camera.position, controls.target).setY(0);
  if (huong.lengthSq() < 1) huong.set(0, 0, 1);
  huong.normalize();
  const xa = 1100, cao = 760;                      // dừng cách nơi ~1,3 km, nhìn chếch xuống
  const p1 = tg.clone().addScaledVector(huong, xa); p1.y = tg.y + cao;
  bay = { t0, dur, p0: camera.position.clone(), q0: controls.target.clone(), p1, q1: tg };
  chon = n.id ? n : null; canVe = true;
}
function moThe(n) {
  if (QUAY) return;
  const anh = (n.anh || []).map((a) => '<figure><img src="' + esc(a.tep) + '" alt="' + esc(a.thay_gi) + '" loading="lazy"><figcaption class="ghi">' + esc(a.nam) + (a.thay_gi ? ' · ' + esc(a.thay_gi) : '') +
      '<br>Ảnh: ' + esc(a.tac_gia) + ' · ' + esc(a.giay_phep) + (a.trang ? ' · <a href="' + esc(a.trang) + '" target="_blank" rel="noopener">nguồn</a>' : '') + '</figcaption></figure>').join('');
  const so = (n.vi_tri || '').match(/công trình số (\d+)/);
  $('#the_nd').innerHTML =
    '<h2>' + esc(n.tieu_de || n.ten) + '</h2><p class="cu">' + (n.ct ? (n.nay ? 'Nay: ' + esc(n.nay) : 'Năm 1963') : esc(n.ten) + (n.ten_cu ? ' · xưa: ' + esc(n.ten_cu) : '')) + '</p>' + (n.vi_tri ? '<p class="ghi">📍 Ghim đặt theo ' + esc(n.vi_tri) + '</p>' : '') +
    (anh ? '<div class="anh_ds' + (n.anh.length > 1 ? ' nhieu' : '') + '">' + anh + '</div>' + (n.anh.length > 1 ? '<p class="ghi">← vuốt ngang xem ' + n.anh.length + ' ảnh →</p>' : '') : '') +
    (n.cau_mo ? '<p class="mo">' + esc(n.cau_mo) + '</p>' : '') +
    (n.bai_ke ? '<details open><summary>' + (n.ct ? 'Mốc năm' : 'Nghe kể') + '</summary><div class="bai">' + esc(n.bai_ke) + '</div></details>' : '') +
    ganDay(n) +
    '<p class="hang_nut">' + (ANH_XUA[n.id] ? '<button class="gui" id="dungxua">📷 Đứng chỗ chụp ảnh xưa</button>' : '') + (XEM3D[n.id] ? '<button class="gui" id="xem3d">🏛 Xem mô hình 3D</button>' : '') + (diDaoTiep > 0 ? '<button class="gui" id="ditiep">▶ Đi dạo tiếp (' + (diDaoTiep + 1) + '/' + DI_DAO.length + ')</button>' : '') +
    '<button class="gui" id="gui">🔗 Gửi link nơi này</button><a class="gui" href="../../../#da-lat-1963' + (so ? '-ct' + so[1] : '') + '">🗺 Xem trên bản đồ phẳng</a></p><p id="gui_bao" class="ghi"></p>' +
    (n.nguon.length ? '<details class="nguon"><summary>Nguồn</summary>' + n.nguon.map((u) => '<div><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + '</a></div>').join('') + '</details>' : '');
  $('#the').hidden = false; $('#the').scrollTop = 0; lech();
  if (!BUOC) history.replaceState(null, '', '?bay=' + encodeURIComponent(n.id));   // copy địa chỉ trình duyệt gửi bạn cũng bay đúng chỗ
  // gửi link: người nhận mở là sa bàn bay thẳng tới nơi này (?bay=mã nơi)
  $('#gui').onclick = async () => {
    const url = location.origin + location.pathname + '?bay=' + encodeURIComponent(n.id);
    try {
      if (navigator.share) { await navigator.share({ title: (n.tieu_de || n.ten) + ' — Sa bàn Đà Lạt 1963', url }); return; }
      await navigator.clipboard.writeText(url); $('#gui_bao').textContent = 'Đã chép link, dán vào Zalo / Facebook là được';
    } catch (e) { if (e && e.name === 'AbortError') return; $('#gui_bao').textContent = url; }
  };
  if ($('#ditiep')) $('#ditiep').onclick = () => batDauDiDao();
  if ($('#xem3d')) $('#xem3d').onclick = () => moXem3D(XEM3D[n.id]);
  if ($('#dungxua')) $('#dungxua').onclick = () => { $('#the').hidden = true; lech(); hoiTuong(n); };
  $('#the_nd').querySelectorAll('[data-gan]').forEach((b) => { b.onclick = () => { const m = BY[b.dataset.gan]; bayToi(m); moThe(m); }; });
}
// mô hình 3D chi tiết (anh Kha 09/12: "nhấn vô mới hiện ra"): mở trang xem_nha.html phủ kín màn hình, sa bàn giữ nguyên phía sau
const XEM3D = { nha_tho_chinh_toa_da_lat: 'nha_tho', ga_da_lat: 'ga' };
function moXem3D(ma) {
  dungDiDao();
  const k = document.createElement('div'); k.id = 'khung3d';
  k.innerHTML = '<iframe title="Mô hình 3D" src="xem_nha.html?nha=' + ma + '"></iframe>';
  document.body.appendChild(k);
}
addEventListener('message', (e) => { if (e.data === 'dong3d' && $('#khung3d')) $('#khung3d').remove(); });
// "Gần đây còn có…" (góp ý 08/12: đọc xong một nơi, bấm một cái sang nơi kề bên): 3 nơi có chuyện gần nhất trong 1,2 km
function ganDay(n) {
  const ds = NOI.filter((m) => m !== n && !m.ct && m.v.distanceTo(n.v) < 1200).sort((a, b) => a.v.distanceTo(n.v) - b.v.distanceTo(n.v)).slice(0, 3);
  if (!ds.length) return '';
  return '<div class="gan"><b>Gần đây còn có</b>' + ds.map((m) => '<button data-gan="' + esc(m.id) + '">' + esc(tenNgan(m.ten)) + '<small> · ' + Math.round(m.v.distanceTo(n.v) / 50) * 50 + ' m</small></button>').join('') + '</div>';
}
// thẻ tên đường: năm 1963 tên gì → nay tên gì (bảng tên đường đối chiếu trên bản đồ 1963)
function moTheDuong(d) {
  $('#the_nd').innerHTML = '<h2>' + esc(d.ten) + '</h2><p class="cu">Tên đường năm 1963</p>' +
    (d.nay ? '<p class="mo">Nay là đường <b>' + esc(d.nay) + '</b>.</p>' : '<p class="mo">Chưa rõ nay là đường nào.</p>') +
    '<p class="ghi">Theo bảng đối chiếu tên đường trên bản đồ Đà Lạt 1963 (AMS L909) với bản đồ nay' + (TEN_DOI.nguon ? ': ' + esc(TEN_DOI.nguon) : '') + '.</p>';
  $('#the').hidden = false; $('#the').scrollTop = 0; lech();
}
$('#dong').onclick = () => { $('#the').hidden = true; chon = null; lech(); if (!BUOC) history.replaceState(null, '', location.pathname); };

// bấm (không phải kéo): chọn nơi gần ngón tay nhất trong 30 điểm ảnh, kể cả bấm vào chữ tên
let xuong = null;
canvas.addEventListener('pointerdown', (e) => { xuong = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!xuong || Math.hypot(e.clientX - xuong[0], e.clientY - xuong[1]) > 8) return;
  let best = null, bd = 30;
  NOI.forEach((n) => { if (n.sx == null || (n.ct && CHAM_CT && !CHAM_CT.visible)) return; const dd = Math.hypot(n.sx - e.clientX, n.sy - e.clientY); if (dd < bd) { bd = dd; best = n; } });
  // bấm trúng thân hình mốc (anh Kha 08/12, góp ý: bấm giữa ngôi nhà không ăn) — tên chữ vẫn ưu tiên nhất
  for (const [sp, b] of HOP_MOC) {
    if (e.clientX >= b[0] && e.clientX <= b[2] && e.clientY >= b[1] && e.clientY <= b[3] && NOI_CUA_MOC.get(sp)) { best = NOI_CUA_MOC.get(sp); break; }
  }
  pool.forEach((el) => {
    if (el.hidden) return; const r = el.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) best = BY[el.dataset.id];
  });
  if (best) { dungDiDao(); bayToi(best); moThe(best); }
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

let demO = 0, demTinh = 0;
const camCu = new THREE.Matrix4(), pjCu = new THREE.Matrix4();
function buoc(t) {
  songVaSuong(t);
  coMoc();
  if (!BUOC && ++demO % 15 === 0) capNhatO();          // khoảng 4 lần mỗi giây
  if (kichBan) kichBan.cb(t);
  buocHoiTuong(t);
  buocDiDao(t);
  if (bay) {
    const u = Math.max(0, Math.min(1, (t - bay.t0) / bay.dur)), k = ease(u);
    camera.position.lerpVectors(bay.p0, bay.p1, k).y += Math.sin(Math.PI * k) * (bay.cung ?? 700);   // vồng lên giữa đường như máy bay
    controls.target.lerpVectors(bay.q0, bay.q1, k);
    camera.lookAt(controls.target);
    if (u >= 1) bay = null;
  } else if (!kichBan && !(diDao && diDao.n)) controls.update();
  else camera.lookAt(controls.target);
  // giữ tâm nhìn trong khung bản đồ
  controls.target.x = Math.max(-RONG / 2, Math.min(RONG / 2, controls.target.x));
  controls.target.z = Math.max(-CAO / 2, Math.min(CAO / 2, controls.target.z));
  if (kichBan && t >= kichBan.tong) document.body.dataset.xong = '1';
  // góp ý 08/12 (nóng máy): chữ, tên đường chỉ tính lại khi máy quay đổi; đứng yên thì vẽ ~15 hình/giây cho mặt hồ còn gợn
  camera.updateMatrixWorld();
  const doi = canVe || !camCu.equals(camera.matrixWorld) || !pjCu.equals(camera.projectionMatrix);
  if (!doi && !BUOC && (++demTinh % 4)) return;
  if ((doi || BUOC) && chiaCay) chiaCay();
  if ((doi || BUOC) && capNhatCo) capNhatCo();
  renderer.render(scene, camera);
  if (doi || BUOC) {
    veNhan(); camCu.copy(camera.matrixWorld); pjCu.copy(camera.projectionMatrix); canVe = false;
    const kc = camera.position.distanceTo(controls.target);
    if (CHAM_CT) CHAM_CT.visible = kc < 4500;
    scene.fog.near = SUONG ? kc * 1.15 / SUONG : 1e9; scene.fog.far = SUONG ? kc * 4.2 / SUONG : 2e9;   // sau tâm nhìn mới mờ dần: đồi xa có không khí, chỗ đang xem vẫn rõ
    const az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
    if ($('#kim')) $('#kim').style.transform = 'rotate(' + az.toFixed(3) + 'rad)';
  }
}
window.__canh = { camera, controls, BY, capNhatO, HOP_MOC, NOI_CUA_MOC, renderer };            // để kiểm thử chụp gần
window.__hoiTuong = (id) => (BY[id] ? hoiTuong(BY[id]) : false);   // kiểm thử / xưởng video: chạy cảnh ảnh xưa của một nơi
window.__chon = (id) => { chon = id ? BY[id] || null : null; canVe = true; return !!chon || !id; };   // xưởng video: chọn nơi mà không bay            // để kiểm thử chụp gần
window.__ve = async (t) => { tAo = t; buoc(t); const cho = capNhatO(); if (cho.length) { await Promise.all(cho); buoc(t); } return new Promise((r) => requestAnimationFrame(() => r(true))); };
$('#goi').hidden = true;
document.body.dataset.san = '1';
if (!QUAY && !BAY) {                                // câu gợi ý cho người mới, tự tắt khi chạm lần đầu
  $('#goiy').hidden = false;
  const tat = () => { $('#goiy').hidden = true; canvas.removeEventListener('pointerdown', tat); };
  canvas.addEventListener('pointerdown', tat); setTimeout(tat, 9000);
}
controls.addEventListener('start', () => { if (!QUAY) { if (HT) { hetHoiTuong(); return; } bay = null; dungDiDao(); } });   // khách tự vuốt thì thôi bay, thôi đi dạo

// ---------- đi dạo tự động (anh Kha 08/12 "làm 1"; "bảng chữ bung ra không thú vị") ----------
// Như xem phim ngắn: bay tới từng nơi, máy quay lượn chậm quanh nơi đó, dưới màn hình chỉ có dải phụ đề nhỏ
// (tên + một câu + ảnh xưa nhỏ). Muốn đọc thì bấm "Đọc chuyện" — lúc đó mới mở thẻ và tạm dừng đi dạo.
// các vòng đi dạo theo chủ đề (góp ý 08/12) — chỉ dùng nơi đã có chuyện
const VONG = {
  noi_tieng: { ten: 'Nơi nổi tiếng nhất', ds: ['cho_da_lat', 'nha_tho_chinh_toa_da_lat', 'ho_xuan_huong', 'khach_san_dalat_palace', 'ga_da_lat', 'dinh_iii', 'truong_cao_dang_da_lat', 'thac_cam_ly'] },
  quanh_ho: { ten: 'Quanh hồ Xuân Hương', ds: ['cho_da_lat', 'rap_hoa_binh', 'thuy_ta', 'khach_san_dalat_palace', 'khach_san_du_parc', 'doi_cu', 'ho_xuan_huong'] },
  truong_dinh: { ten: 'Trường xưa và dinh thự', ds: ['dinh_iii', 'truong_cao_dang_da_lat', 'petit_lycee', 'dinh_ii', 'dinh_i', 'couvent_des_oiseaux', 'truong_nazareth', 'truong_adran'] },
  chua_nha_tho: { ten: 'Chùa và nhà thờ', ds: ['nha_tho_chinh_toa_da_lat', 'nha_tho_thanh_tam', 'chua_linh_son', 'the1963_chua_linh_quang', 'chua_linh_phong', 'nha_nguyen_bien_duc', 'nha_tho_domaine_de_marie'] },
};
Object.values(VONG).forEach((v) => { v.ds = v.ds.filter((id) => BY[id]); });
let DI_DAO = VONG.noi_tieng.ds;
const BAY_S = 4, DUNG_S = 5, LUON = 0.07;              // bay 4 giây, dừng 5 giây, lượn 0,07 rad mỗi giây (đứng gần nên lượn chậm lại)
let diDao = null, diDaoTiep = 0;                     // diDaoTiep: nơi sẽ đi tiếp khi bấm lại (góp ý 08/12: đừng quay về từ đầu)
const motCau = (x) => { const m = String(x || '').match(/^[^.!?]+[.!?]/); return (m ? m[0] : String(x || '')).slice(0, 140); };
function nutDiDao() { $('#didao').textContent = diDao ? '■ Dừng (' + diDao.i + '/' + DI_DAO.length + ')' : diDaoTiep > 0 ? '▶ Đi tiếp (' + (diDaoTiep + 1) + '/' + DI_DAO.length + ')' : '▶ Đi dạo'; }
function dungDiDao() { boNetNoi(); if (!diDao) return; diDaoTiep = diDao.i < DI_DAO.length ? diDao.i : 0; diDao = null; $('#phude').hidden = true; nutDiDao(); canVe = true; }
function batDauDiDao() { $('#vong').hidden = true; $('#tim_hop').hidden = true; $('#the').hidden = true; chon = null; lech(); diDao = { i: diDaoTiep, tiep: 0, n: null }; diDaoTiep = 0; nutDiDao(); }
function phuDe(n) {
  const a = n.anh[0];
  $('#phude').innerHTML = (a ? '<img src="' + esc(a.tep) + '" alt="">' : '') +
    '<div><b>' + esc(n.tieu_de || n.ten) + '</b><span>' + esc(motCau(n.cau_mo)) + '</span>' +
    '<p class="pd_nut"><button id="lui" aria-label="Nơi trước">‹</button><button id="doc">Đọc chuyện</button><button id="toi" aria-label="Nơi sau">›</button></p></div>';
  $('#phude').hidden = false;
  $('#doc').onclick = () => { const m = diDao && diDao.n; dungDiDao(); if (m) moThe(m); };
  $('#lui').onclick = () => { if (!diDao) return; diDao.i = Math.max(0, diDao.i - 2); diDao.tiep = 0; bay = null; };
  $('#toi').onclick = () => { if (!diDao) return; diDao.tiep = 0; bay = null; };
}
function buocDiDao(t) {
  if (!diDao) return;
  if (bay) return;
  if (HT) return;                                      // đang xem ảnh xưa: đứng yên chờ
  if (diDao.n && !diDao.daXua && ANH_XUA[diDao.n.id] && t > diDao.tiep - DUNG_S + 1.2) { diDao.daXua = true; if (hoiTuong(diDao.n)) { diDao.tiep = Infinity; return; } }
  if (diDao.n && t < diDao.tiep) {                     // đang dừng ở một nơi: lượn chậm quanh nơi đó
    const dt = Math.min(0.1, t - (diDao.tc || t)); diDao.tc = t;
    const o = new THREE.Vector3().subVectors(camera.position, controls.target);
    o.applyAxisAngle(new THREE.Vector3(0, 1, 0), LUON * dt).multiplyScalar(1 - 0.03 * dt);   // lượn chậm và tiến lại gần một chút
    const day = yXZ(controls.target.x + o.x, controls.target.z + o.z) + 60 - controls.target.y; if (o.y < day) o.y = day;   // không chui vào đồi
    camera.position.copy(controls.target).add(o); camera.lookAt(controls.target);
    return;
  }
  if (diDao.i >= DI_DAO.length) { dungDiDao(); diDaoTiep = 0; nutDiDao(); return; }
  const n = BY[DI_DAO[diDao.i]];
  $('#the').hidden = true; lech();
  veNetNoi(diDao.n, n); bayToi(n, BAY_S, t, true); phuDe(n);
  diDao.n = n; diDao.i++; diDao.tc = 0; diDao.tiep = t + BAY_S + DUNG_S; diDao.daXua = false;
  nutDiDao();
}
$('#didao').onclick = () => {
  if (diDao) { dungDiDao(); return; }
  if (diDaoTiep > 0) { batDauDiDao(); return; }
  $('#tim_hop').hidden = true; $('#vong').hidden = !$('#vong').hidden;      // chưa đi: chọn vòng
};
$('#vong').innerHTML = Object.entries(VONG).map(([k, v]) => '<button data-vong="' + k + '">' + esc(v.ten) + '<small> · ' + v.ds.length + ' nơi</small></button>').join('');
$('#vong').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; DI_DAO = VONG[b.dataset.vong].ds; diDaoTiep = 0; batDauDiDao(); };
// nét đứt mảnh màu đồng nối nơi vừa rời với nơi sắp tới, bám theo mặt đồi
let netNoi = null;
const netMat = new THREE.LineDashedMaterial({ color: 0xa8742c, dashSize: 45, gapSize: 30, transparent: true, opacity: 0.9, depthTest: false });
function veNetNoi(a, b) {
  boNetNoi(); if (!a || !b) return;
  const P = [];
  for (let i = 0; i <= 60; i++) { const x = a.v.x + (b.v.x - a.v.x) * i / 60, z = a.v.z + (b.v.z - a.v.z) * i / 60; P.push(new THREE.Vector3(x, yXZ(x, z) + 14, z)); }
  netNoi = new THREE.Line(new THREE.BufferGeometry().setFromPoints(P), netMat); netNoi.computeLineDistances(); netNoi.renderOrder = 2; scene.add(netNoi);
}
function boNetNoi() { if (netNoi) { scene.remove(netNoi); netNoi.geometry.dispose(); netNoi = null; } }

// ---------- la bàn, toàn cảnh (góp ý 08/12: xoay vài vòng là lạc hướng) ----------
const GOC0 = { p: camera.position.clone(), q: controls.target.clone() };
// đổi ánh sáng "Sáng sớm / Chiều vàng" (góp ý 08/12) — chỉ đổi màu, hướng hai đèn sẵn có
let chieu = false;
$('#den').onclick = () => {
  chieu = !chieu;
  // mặt hồ: sáng thì lấp lánh trắng, chiều thì vệt nắng vàng trên mặt nước (09/12)
  SUONG_TL.uMau.value.set(chieu ? 0xf3dcb4 : 0xe6ebeb); SUONG_TL.uDay.value = chieu ? 0.6 : 1;   // sương chiều ngả vàng, mỏng hơn
  nuocMat.specular.set(chieu ? 0xffc46a : 0x8a8272); nuocMat.shininess = chieu ? 60 : 110; nuocMat.normalScale.setScalar(chieu ? 0.26 : 0.18);
  if (chieu) { sun.position.set(-7500, 2600, 1800); sun.color.set(0xffc27e); sun.intensity = 1.75; troi.color.set(0xffdcb0); troi.groundColor.set(0x56392a); troi.intensity = 0.85; renderer.toneMappingExposure = 1.06; }
  else { sun.position.set(-5000, 7000, -3500); sun.color.set(0xfff0d8); sun.intensity = 1.6; troi.color.set(0xfff4e2); troi.groundColor.set(0x4a3a2c); troi.intensity = 1.05; renderer.toneMappingExposure = 1.12; }
  $('#den').textContent = chieu ? '☀' : '🌇'; $('#den').title = chieu ? 'Sáng sớm' : 'Chiều vàng'; canVe = true;
};
$('#labam').onclick = () => {
  const o = new THREE.Vector3().subVectors(camera.position, controls.target), r = Math.hypot(o.x, o.z);
  bay = { t0: now(), dur: 0.9, p0: camera.position.clone(), q0: controls.target.clone(), p1: new THREE.Vector3(controls.target.x, camera.position.y, controls.target.z + r), q1: controls.target.clone(), cung: 0 };
};
$('#toan').onclick = () => {
  dungDiDao(); $('#the').hidden = true; chon = null; lech(); if (!BUOC) history.replaceState(null, '', location.pathname);
  bay = { t0: now(), dur: 2, p0: camera.position.clone(), q0: controls.target.clone(), p1: GOC0.p.clone(), q1: GOC0.q.clone(), cung: 300 };
};

// ---------- tên đường 1963 → nay (bấm tên đường, tìm tên đường) ----------
const TEN_DOI = { ds: [], nguon: '' };
lay('../du_lieu/street_names_1963.json', 'json').then((d) => {
  TEN_DOI.nguon = typeof d.nguon === 'string' ? d.nguon : '';
  TEN_DOI.ds = (d.duong || []).filter((x) => x.pts && x.pts.length).map((x) => {
    const c = x.pts[Math.floor(x.pts.length / 2)];
    return { duong: true, id: 'duong' + x.so, ten: x.ten, nay: x.nay || '', lon: c[0], lat: c[1], khoa: boDau(x.ten + ' ' + (x.nay || '')) };
  });
}).catch(() => {});
lopD.style.pointerEvents = 'none';
lopD.addEventListener('click', (e) => {
  const tx = e.target.closest('text'); if (!tx) return;
  const ten = tx.textContent, d = TEN_DOI.ds.find((x) => x.ten === ten) || { ten, nay: '' };
  dungDiDao(); moTheDuong(d);
});

// ---------- tìm nơi (anh Kha 08/12 "làm 3") ----------
const boDau = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
NOI.forEach((n) => { n.khoa = boDau([n.ten, n.tieu_de, n.ten_cu, n.ten_1963, n.nay].join(' ')); });
$('#tim').onclick = () => { const h = $('#tim_hop'); h.hidden = !h.hidden; if (!h.hidden) { dungDiDao(); $('#tim_o').value = ''; veKetQua(); $('#tim_o').focus(); } };
function veKetQua() {
  const q = boDau($('#tim_o').value.trim());
  const ds = NOI.filter((n) => !q || n.khoa.includes(q)).sort((a, b) => (!!a.ct) - (!!b.ct) || a.ten.localeCompare(b.ten, 'vi')).concat(q ? TEN_DOI.ds.filter((d) => d.khoa.includes(q)) : []).slice(0, 50);
  $('#tim_ds').innerHTML = ds.length ? ds.map((n) => '<button data-id="' + esc(n.id) + '">' + (n.duong ? '🛣 ' : '') + esc(n.ten) + (n.duong ? '<small> · nay: ' + esc(n.nay || 'chưa rõ') + '</small>' : n.ct ? '<small> · số ' + esc(n.id.slice(2)) + ' năm 1963</small>' : (n.ten_cu ? '<small> · xưa: ' + esc(n.ten_cu) + '</small>' : '')) + '</button>').join('') : '<p class="ghi">Không thấy nơi nào.</p>';
}
$('#tim_o').oninput = veKetQua;
$('#tim_ds').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return; $('#tim_hop').hidden = true;
  const d = TEN_DOI.ds.find((x) => x.id === b.dataset.id);
  if (d) { bayToi({ v: new THREE.Vector3(toX(d.lon), toY(d.lon, d.lat) + 18, toZ(d.lat)) }); chon = null; moTheDuong(d); return; }
  const n = BY[b.dataset.id]; bayToi(n); moThe(n);
};
if (!BUOC) {
  renderer.setAnimationLoop(() => buoc(now()));
  if (!QUAY && BAY && BY[BAY]) { bayToi(BY[BAY]); moThe(BY[BAY]); }
  // mở sa bàn bằng một cú bay (09/12): từ trên mây hạ xuống, lướt qua hồ Xuân Hương rồi dừng ở toàn cảnh; chạm vào là dừng ngay
  else if (!QUAY && !BAY && BY.ho_xuan_huong) {
    const ho = BY.ho_xuan_huong.v;
    camera.position.set(ho.x - 300, ho.y + 15000, ho.z + 600); controls.target.copy(ho); camera.lookAt(ho);
    bay = { t0: now() + 0.3, dur: 4.6, p0: camera.position.clone(), q0: ho.clone(), p1: GOC0.p.clone(), q1: GOC0.q.clone(), cung: -6500 };
  }
}
