// Mô hình 3D công trình cho sa bàn 1963 (anh Kha 09/12 "thử 2 cái đó đi") — dựng bằng code, không tải mô hình ngoài.
// Kích thước, hướng nhà lấy theo khung nhà OpenStreetMap (© OpenStreetMap contributors); dáng theo ảnh thật dùng tự do
// và hình mốc Spark đã duyệt. Đơn vị: mét. Trục riêng của mô hình: x dọc thân nhà, mặt tiền quay về -z.
// kieu: 'mau' = tô màu như nhà thật · 'thach_cao' = mô hình trắng ngà như sa bàn kiến trúc.
import * as THREE from 'three';

const PX = 10;                                         // điểm ảnh mỗi mét trên tường
const DO = THREE.DoubleSide;
// vật liệu có tự sáng nhẹ: mặt khuất nắng không tối sẫm, đứng cạnh hình mốc Spark (vẽ sáng) không bị lạc tông
const vl = (o) => { const m = new THREE.MeshLambertMaterial(o); if (o.map) { m.emissiveMap = o.map; m.emissive = new THREE.Color(0x4a4a4a); } else if (o.color !== undefined) m.emissive = new THREE.Color(o.color).multiplyScalar(0.28); return m; };

function bangMau(kieu, mau) {
  if (kieu !== 'thach_cao') return mau;
  return { tuong: '#ece6da', vien: '#f7f3ea', mai: '#b9ab98', kinh: '#8a8c88', go: '#cfc6b6', cot: '#f2ede2', vang: '#d9cfbd' };
}

// tường phẳng theo đa giác (u ngang, v đứng), vẽ chi tiết lên canvas bằng hàm ve(ctx, rong, cao) theo mét
function vach(pts, ve, mau) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = x1 - x0, h = y1 - y0;
  const c = document.createElement('canvas');
  c.width = Math.min(1024, Math.max(8, Math.round(w * PX))); c.height = Math.min(1024, Math.max(8, Math.round(h * PX)));
  const g = c.getContext('2d');
  g.scale(c.width / w, c.height / h); g.translate(-x0, 0);
  // canvas: y xuống dưới → lật để v = 0 ở chân tường
  g.translate(0, y1); g.scale(1, -1);
  g.fillStyle = mau.tuong; g.fillRect(x0, y0, w, h);
  if (ve) ve(g, x0, x1, y0, y1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  const geo = new THREE.ShapeGeometry(sh);
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
  return new THREE.Mesh(geo, vl({ map: t, side: DO }));
}

// cửa sổ: kính tối, khung sáng, song dọc; vom = đầu cửa cong
function cua(g, x, y, w, h, mau, vom = false, song = 1) {
  g.fillStyle = mau.vien; g.beginPath();
  const r = w / 2 + 0.25;
  g.rect(x - 0.25, y - 0.25, w + 0.5, h - (vom ? w / 2 : 0) + 0.5);
  if (vom) g.arc(x + w / 2, y + h - w / 2, r, 0, Math.PI);
  g.fill();
  g.fillStyle = mau.kinh; g.beginPath();
  g.rect(x, y, w, h - (vom ? w / 2 : 0));
  if (vom) g.arc(x + w / 2, y + h - w / 2, w / 2, 0, Math.PI);
  g.fill();
  g.strokeStyle = mau.vien; g.lineWidth = 0.12;
  for (let k = 1; k <= song; k++) { g.beginPath(); g.moveTo(x + (w * k) / (song + 1), y); g.lineTo(x + (w * k) / (song + 1), y + h - (vom ? w * 0.15 : 0)); g.stroke(); }
  g.beginPath(); g.moveTo(x, y + h * 0.55); g.lineTo(x + w, y + h * 0.55); g.stroke();
}
function dai(g, x0, x1, y, day, mau) { g.fillStyle = mau.vien; g.fillRect(x0, y, x1 - x0, day); }

// mái ngói: vân hàng ngói
function ngoiTex(mau, dai_, rong_) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = mau.mai; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, 128, 1.6);
    for (let x = (y / 8) % 2 ? 0 : 6; x < 128; x += 12) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x, y, 1, 8); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(dai_ / 6, rong_ / 4); return t;
}

// đặt một tấm tường: u chạy theo hướng (dx, dz) từ điểm (x, z)
function datVach(m, x, y, z, goc) { m.position.set(x, y, z); m.rotation.y = goc; return m; }

// hộp tường 4 mặt (không mái). ve4: {truoc, sau, trai, phai} mỗi cái ve(g, x0, x1, y0, y1)
function hop(G, x0, x1, z0, z1, y0, cao, mau, ve4 = {}) {
  const w = x1 - x0, d = z1 - z0;
  // mỗi tấm quay mặt phải ra ngoài (nhìn từ ngoài vào chữ, cửa không bị lật ngược)
  G.add(datVach(vach([[0, 0], [w, 0], [w, cao], [0, cao]], ve4.truoc, mau), x1, y0, z0, Math.PI));       // mặt -z
  G.add(datVach(vach([[0, 0], [w, 0], [w, cao], [0, cao]], ve4.sau, mau), x0, y0, z1, 0));              // mặt +z
  G.add(datVach(vach([[0, 0], [d, 0], [d, cao], [0, cao]], ve4.trai, mau), x0, y0, z0, -Math.PI / 2));  // mặt -x
  G.add(datVach(vach([[0, 0], [d, 0], [d, cao], [0, cao]], ve4.phai, mau), x1, y0, z1, Math.PI / 2));   // mặt +x
}

// mái dốc hai mái, nóc chạy dọc trục 'x' hoặc 'z'; đầu hồi là tường tam giác (ve đầu hồi tuỳ chọn)
function maiDoc(G, x0, x1, z0, z1, y, cao, truc, mau, veHoi = {}, chia = 0.6) {
  const tex = ngoiTex(mau, truc === 'x' ? x1 - x0 : z1 - z0, 8);
  const mat = vl({ map: tex, side: DO });
  const g = new THREE.BufferGeometry();
  let v;
  if (truc === 'x') {
    const zm = (z0 + z1) / 2;
    v = [x0 - chia, y, z0 - chia, x1 + chia, y, z0 - chia, x1 + chia, y + cao, zm, x0 - chia, y + cao, zm,
      x0 - chia, y, z1 + chia, x1 + chia, y, z1 + chia, x1 + chia, y + cao, zm, x0 - chia, y + cao, zm];
  } else {
    const xm = (x0 + x1) / 2;
    v = [x0 - chia, y, z0 - chia, x0 - chia, y, z1 + chia, xm, y + cao, z1 + chia, xm, y + cao, z0 - chia,
      x1 + chia, y, z0 - chia, x1 + chia, y, z1 + chia, xm, y + cao, z1 + chia, xm, y + cao, z0 - chia];
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]); g.computeVertexNormals();
  G.add(new THREE.Mesh(g, mat));
  // tường đầu hồi
  if (truc === 'x') {
    const d = z1 - z0;
    G.add(datVach(vach([[0, 0], [d, 0], [d / 2, cao]], veHoi.trai, mau), x0, y, z0, -Math.PI / 2));
    G.add(datVach(vach([[0, 0], [d, 0], [d / 2, cao]], veHoi.phai, mau), x1, y, z1, Math.PI / 2));
  } else {
    const w = x1 - x0;
    G.add(datVach(vach([[0, 0], [w, 0], [w / 2, cao]], veHoi.truoc, mau), x1, y, z0, Math.PI));
    G.add(datVach(vach([[0, 0], [w, 0], [w / 2, cao]], veHoi.sau, mau), x0, y, z1, 0));
  }
}

// mái bốn mái (nóc dọc trục x)
function maiBon(G, x0, x1, z0, z1, y, cao, mau, chia = 0.8) {
  x0 -= chia; x1 += chia; z0 -= chia; z1 += chia;
  const zm = (z0 + z1) / 2, lui = Math.min((z1 - z0) / 2, (x1 - x0) / 2 - 0.5);
  const v = [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1, x0 + lui, y + cao, zm, x1 - lui, y + cao, zm];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0.2, 1, 0.8, 1], 2));
  g.setIndex([0, 4, 1, 1, 4, 5, 3, 2, 5, 3, 5, 4, 0, 3, 4, 1, 5, 2]);
  g.computeVertexNormals();
  G.add(new THREE.Mesh(g, vl({ map: ngoiTex(mau, x1 - x0, 8), side: DO })));
}

function khoi(G, geo, mauHex, x, y, z) {
  const m = new THREE.Mesh(geo, vl({ color: mauHex })); m.position.set(x, y, z); G.add(m); return m;
}

// ---------- Nhà thờ Chính tòa (Nhà thờ Con Gà) ----------
// OSM 452519411: dài ~57 m Bắc–Nam, ngang ~32 m ở cánh ngang; tháp chuông giữa mặt tiền phía Bắc (ra đường Trần Phú), cao 47 m (vi.wikipedia).
function nhaTho(kieu) {
  const mau = bangMau(kieu, { tuong: '#d9917f', vien: '#f0d2c4', mai: '#98503a', kinh: '#4b5560', go: '#7a4a32', cot: '#e8b9a8', vang: '#c9a24a' });
  const G = new THREE.Group();
  const H = 12;                                        // tường thân nhà
  const cuaThan = (g, x0, x1, y0, y1) => {
    dai(g, x0, x1, 0, 0.6, mau); dai(g, x0, x1, y1 - 0.7, 0.7, mau);
    for (let x = x0 + 2.2; x < x1 - 2; x += 4.2) { cua(g, x, 2.5, 1.6, 6.5, mau, true, 1); g.fillStyle = mau.vien; g.fillRect(x - 0.95, 0.6, 0.5, y1 - 1.3); }
  };
  // thân nhà (mặt tiền ở z = -21)
  hop(G, -9, 9, -21, 3, 0, H, mau, { trai: cuaThan, phai: cuaThan, truoc: (g, x0, x1) => { dai(g, x0, x1, 0, 0.6, mau); cua(g, 2.2, 5.5, 2.2, 6, mau, true); cua(g, 13.6, 5.5, 2.2, 6, mau, true); } });
  maiDoc(G, -9, 9, -21, 3, H, 7, 'z', mau, { truoc: (g, x0, x1) => { g.strokeStyle = mau.vien; g.lineWidth = 0.4; g.beginPath(); g.arc(9, 2.6, 1.6, 0, 7); g.stroke(); } });
  // cánh ngang
  hop(G, -16, 16, 3, 13, 0, H, mau, { truoc: cuaThan, sau: cuaThan, trai: cuaThan, phai: cuaThan });
  maiDoc(G, -16, 16, 3, 13, H, 7, 'x', mau, { trai: (g) => { g.strokeStyle = mau.vien; g.lineWidth = 0.4; g.beginPath(); g.arc(5, 2.4, 1.5, 0, 7); g.stroke(); }, phai: (g) => { g.strokeStyle = mau.vien; g.lineWidth = 0.4; g.beginPath(); g.arc(5, 2.4, 1.5, 0, 7); g.stroke(); } });
  // gian cung thánh + đầu tròn phía Nam
  hop(G, -8, 8, 13, 21, 0, H - 1, mau, { trai: cuaThan, phai: cuaThan });
  maiDoc(G, -8, 8, 13, 21, H - 1, 6, 'z', mau);
  {
    const vt = new THREE.CylinderGeometry(8, 8, H - 1, 12, 1, true, Math.PI / 2, Math.PI); vt.translate(0, (H - 1) / 2, 21);
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = mau.tuong; g.fillRect(0, 0, 512, 128);
    for (let k = 0; k < 5; k++) { const x = 40 + k * 100; g.fillStyle = mau.vien; g.fillRect(x - 3, 36, 26, 66); g.fillStyle = mau.kinh; g.fillRect(x, 40, 20, 58); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    G.add(new THREE.Mesh(vt, vl({ map: t, side: DO })));
    const mt = new THREE.ConeGeometry(8.6, 6, 12, 1, true, Math.PI / 2, Math.PI); mt.translate(0, H - 1 + 3, 21);
    G.add(new THREE.Mesh(mt, vl({ map: ngoiTex(mau, 20, 8), side: DO })));
  }
  // tháp chuông vuông giữa mặt tiền
  const T0 = -29, T1 = -21, TX = 4;
  const thanThap = (g, x0, x1, y0, y1) => {
    dai(g, x0, x1, 0, 0.8, mau);
    for (const y of [11, 21, 30]) dai(g, x0, x1, y, 0.6, mau);
    cua(g, (x0 + x1) / 2 - 1.6, 1, 3.2, 7.5, { ...mau, kinh: mau.go }, true, 0);       // cửa chính
    cua(g, (x0 + x1) / 2 - 0.9, 13, 1.8, 6, mau, true, 1);
    cua(g, (x0 + x1) / 2 - 0.8, 23, 1.6, 5.5, mau, true, 0);
    g.strokeStyle = mau.vien; g.lineWidth = 0.35; g.strokeRect(x0 + 0.3, 0.8, 0.6, y1 - 1); g.strokeRect(x1 - 0.9, 0.8, 0.6, y1 - 1);
  };
  hop(G, -TX, TX, T0, T1, 0, 31, mau, { truoc: thanThap, trai: thanThap, phai: thanThap, sau: thanThap });
  // tầng chuông: ô cửa trống bốn phía
  const tangChuong = (g, x0, x1, y0, y1) => { dai(g, x0, x1, 0, 0.5, mau); for (const dx of [-2.1, 0.5]) cua(g, (x0 + x1) / 2 + dx, 1, 1.6, 4.2, { ...mau, kinh: '#2c2a2a' }, true, 0); dai(g, x0, x1, y1 - 0.6, 0.6, mau); };
  hop(G, -TX + 0.4, TX - 0.4, T0 + 0.4, T1 - 0.4, 31, 6.5, mau, { truoc: tangChuong, sau: tangChuong, trai: tangChuong, phai: tangChuong });
  // chóp nhọn 4 mặt + con gà
  const chop = new THREE.ConeGeometry(5.3, 10, 4, 1); chop.rotateY(Math.PI / 4); chop.translate(0, 37.5 + 5, (T0 + T1) / 2);
  G.add(new THREE.Mesh(chop, vl({ color: kieu === 'thach_cao' ? 0xb9ab98 : 0x6d7078 })));
  khoi(G, new THREE.CylinderGeometry(0.08, 0.08, 2.4, 4), 0x333333, 0, 48.6, (T0 + T1) / 2);
  {
    const ga = new THREE.Shape([[0, 0], [0.9, 0.2], [1.3, 0.9], [0.9, 1.6], [0.5, 1.2], [-0.2, 1.4], [-0.8, 0.6], [-0.5, 0]].map((p) => new THREE.Vector2(p[0], p[1])));
    const gg = new THREE.ExtrudeGeometry(ga, { depth: 0.15, bevelEnabled: false }); gg.translate(-0.2, 49.6, (T0 + T1) / 2);
    G.add(new THREE.Mesh(gg, vl({ color: kieu === 'thach_cao' ? 0xcfc6b6 : 0xc9a24a })));
  }
  // tháp nhỏ mái nhọn như cây bút chì ở góc mặt tiền (bậc thang lên gác)
  const bc = document.createElement('canvas'); bc.width = 64; bc.height = 128; const bg = bc.getContext('2d');
  bg.fillStyle = mau.tuong; bg.fillRect(0, 0, 64, 128); bg.fillStyle = mau.kinh; bg.fillRect(28, 30, 6, 18); bg.fillRect(28, 70, 6, 18);
  const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
  const tru = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 17, 8), vl({ map: btex })); tru.position.set(9.3, 8.5, -21.2); G.add(tru);
  const nb = new THREE.ConeGeometry(2.1, 6, 8); nb.translate(9.3, 17 + 3, -21.2);
  G.add(new THREE.Mesh(nb, vl({ map: ngoiTex(mau, 4, 4) })));
  // bậc thềm đá trước tháp
  khoi(G, new THREE.BoxGeometry(12, 1.2, 5), kieu === 'thach_cao' ? 0xd9d2c4 : 0x9d9a94, 0, 0.6, T0 - 2.5);
  return G;
}

// ---------- Ga Đà Lạt ----------
// OSM 263418648: dài ~40 m, sâu ~15 m, thân nhà chạy hướng Đông Đông Bắc (23°), mặt tiền quay Tây Bắc ra đường Quang Trung.
// Ba mái nhọn ở giữa (tượng trưng ba đỉnh Lang Biang), cửa kính màu lớn, đồng hồ ở hồi giữa; hai cánh thấp mái bốn mái.
function gaDaLat(kieu) {
  const mau = bangMau(kieu, { tuong: '#e3bb63', vien: '#f6ecd2', mai: '#9c4e38', kinh: '#5d7686', go: '#7d4b2c', cot: '#9a4a30', vang: '#f3e6c2' });
  const G = new THREE.Group();
  // hai cánh
  const canh = (g, x0, x1, y0, y1) => {
    dai(g, x0, x1, 0, 0.7, { ...mau, vien: mau.cot }); dai(g, x0, x1, y1 - 0.6, 0.6, mau);
    for (let x = x0 + 1; x < x1 - 1.6; x += 2.6) cua(g, x, 1.8, 1.9, 3, mau, false, 2);
  };
  hop(G, -21, -9, -6, 7, 0, 6.5, mau, { truoc: canh, sau: canh, trai: canh });
  hop(G, 9, 21, -6, 7, 0, 6.5, mau, { truoc: canh, sau: canh, phai: canh });
  maiBon(G, -21, -9, -6, 7, 6.5, 5.5, mau, 0.5); maiBon(G, 9, 21, -6, 7, 6.5, 5.5, mau, 0.5);
  // khối giữa
  hop(G, -9, 9, -8, 8, 0, 9.5, mau, {
    truoc: (g, x0, x1) => { dai(g, x0, x1, 0, 0.7, { ...mau, vien: mau.cot }); for (let k = 0; k < 3; k++) cua(g, x0 + 1 + k * 6, 1.2, 4, 4.2, { ...mau, kinh: mau.go }, false, 1); },
    sau: (g, x0, x1) => { for (let k = 0; k < 3; k++) cua(g, x0 + 1 + k * 6, 1.2, 4, 6.5, mau, false, 2); },
  });
  // ba hồi nhọn cao, nóc chạy trước–sau; mặt hồi có ô kính màu cao và khung gỗ chéo
  for (let k = 0; k < 3; k++) {
    const a = -9 + k * 6, b = a + 6;
    const hoi = (g, x0, x1, y0, y1) => {
      const m = (x0 + x1) / 2;
      g.fillStyle = mau.vien; g.beginPath(); g.moveTo(x0 + 0.5, 0.3); g.lineTo(m, y1 - 0.6); g.lineTo(x1 - 0.5, 0.3); g.closePath(); g.fill();
      g.fillStyle = mau.tuong; g.beginPath(); g.moveTo(x0 + 1.0, 0.6); g.lineTo(m, y1 - 1.4); g.lineTo(x1 - 1.0, 0.6); g.closePath(); g.fill();
      g.fillStyle = '#6f8fa0'; g.fillRect(m - 1.4, 0.6, 2.8, 4.6);
      g.strokeStyle = mau.vien; g.lineWidth = 0.15; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(m - 1.4 + i * 0.7, 0.6); g.lineTo(m - 1.4 + i * 0.7, 5.2); g.stroke(); }
      if (k === 1) { g.fillStyle = '#fbf7ea'; g.beginPath(); g.arc(m, 6.6, 0.95, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 0.12; g.stroke();
        g.beginPath(); g.moveTo(m, 6.6); g.lineTo(m, 7.3); g.moveTo(m, 6.6); g.lineTo(m + 0.5, 6.6); g.stroke(); }
    };
    maiDoc(G, a, b, -8, 8, 9.5, 8.5, 'z', mau, { truoc: hoi, sau: hoi }, 0.4);
  }
  // hai mái hiên cong trước sảnh, cột đỏ
  for (const s of [-1, 1]) {
    const cx = s * 9;
    const hien = new THREE.CylinderGeometry(4.5, 4.5, 0.8, 16, 1, false, Math.PI / 2, Math.PI); hien.rotateY(Math.PI); hien.translate(cx, 4.4, -8);
    G.add(new THREE.Mesh(hien, vl({ color: kieu === 'thach_cao' ? 0xf2ede2 : 0xf3e6c2 })));
    const mh = new THREE.CylinderGeometry(4.2, 4.7, 0.6, 16, 1, false, Math.PI / 2, Math.PI); mh.rotateY(Math.PI); mh.translate(cx, 5.1, -8);
    G.add(new THREE.Mesh(mh, vl({ color: kieu === 'thach_cao' ? 0xb9ab98 : 0xb0533a })));
    for (const dx of [-3, 3]) khoi(G, new THREE.CylinderGeometry(0.3, 0.3, 4.2, 8), kieu === 'thach_cao' ? 0xe5ded0 : 0x9a4a30, cx + dx, 2.1, -11.3);
  }
  // sân lát đá trước ga
  khoi(G, new THREE.BoxGeometry(44, 0.4, 10), kieu === 'thach_cao' ? 0xd9d2c4 : 0xb3aca0, 0, 0.2, -14);
  return G;
}

export const NHA3D = {
  44: { dung: nhaTho, lon: 108.437697, lat: 11.936145, goc: 6, osm: 'way/452519411' },     // goc: độ xoay quanh trục đứng (theo khung nhà OSM)
  105: { dung: gaDaLat, lon: 108.455952, lat: 11.942878, goc: 23, osm: 'way/263418648' },
};
