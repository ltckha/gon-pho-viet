// Mô hình 3D chi tiết hai công trình (anh Kha 09/12: "phát triển tiếp 3D hết cỡ 2 công trình đó… nhấn vô mới hiện ra").
// Dựng hoàn toàn bằng code (không tải mô hình ngoài). Đơn vị: mét, gốc ở giữa nền nhà, mặt tiền quay về phía -z.
// Kích thước khung nhà theo OpenStreetMap (© OpenStreetMap contributors: way 452519411, way 263418648), chiều cao tháp
// nhà thờ 47 m theo vi.wikipedia; dáng, màu, chi tiết theo ảnh thật dùng tự do trên Wikimedia Commons (ảnh của Anh Khoa,
// CC BY-SA 2.0). Ảnh chỉ để tham khảo dáng, không chép vào mô hình. Phần không thấy trong ảnh (mặt sau, mái) là phỏng đoán.
import * as THREE from 'three';

// ---------- vân vật liệu tự vẽ (xám trắng, nhuộm màu bằng color của vật liệu) ----------
function veTex(w, h, ve) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ve(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
let hn = 3; const r_ = () => ((hn = (hn * 16807) % 2147483647) / 2147483647);
const TEX = {
  vua: () => veTex(256, 256, (g, w, h) => {          // tường vữa: lốm đốm rất nhẹ
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 225 + r_() * 30; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(r_() * w, r_() * h, 1 + r_() * 3, 1 + r_() * 3); }
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(120,110,100,0.05)'; g.beginPath(); g.ellipse(r_() * w, r_() * h, 20 + r_() * 50, 10 + r_() * 30, 0, 0, 7); g.fill(); }
  }),
  ngoi: () => veTex(256, 256, (g, w, h) => {         // ngói vảy: từng hàng so le, mép dưới bóng tối
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    const hang = 16, rong = 16;
    for (let y = 0; y < h; y += hang) {
      for (let x = ((y / hang) % 2) * rong / 2 - rong; x < w + rong; x += rong) {
        const v = 190 + r_() * 55;
        g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rong, y); g.lineTo(x + rong, y + hang - 3);
        g.quadraticCurveTo(x + rong / 2, y + hang + 2, x, y + hang - 3); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(40,30,25,0.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + rong, y + hang - 3); g.quadraticCurveTo(x + rong / 2, y + hang + 2, x, y + hang - 3); g.stroke();
      }
    }
  }),
  da: () => veTex(256, 256, (g, w, h) => {           // chân tường đá hộc
    g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = r_() * w, y = r_() * h, s = 10 + r_() * 18, v = 150 + r_() * 80;
      g.fillStyle = `rgb(${v},${v},${v - 6})`; g.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.28 + r_() * 0.6, rr = s * (0.6 + r_() * 0.5); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); }
      g.closePath(); g.fill();
    }
  }),
  gach: () => veTex(256, 256, (g, w, h) => {         // sân lát đá viên
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -8 : 0; x < w; x += 16) {
      const v = 175 + r_() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, 13, 13, 4); g.fill();
    }
  }),
  co: () => veTex(256, 256, (g, w, h) => {
    g.fillStyle = '#7f9e5a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { const v = r_(); g.fillStyle = v < 0.5 ? 'rgba(60,90,40,0.5)' : 'rgba(170,190,110,0.45)'; g.fillRect(r_() * w, r_() * h, 1, 2 + r_() * 3); }
  }),
  go: () => veTex(128, 256, (g, w, h) => {           // cửa gỗ ván đứng
    g.fillStyle = '#8a6a50'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 2, h); }
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h / 2 - 9); g.strokeRect(6, h / 2 + 3, w - 12, h / 2 - 9);
  }),
};

// ---------- bộ dựng ----------
function Bo() {
  const t = {}; for (const k in TEX) t[k] = TEX[k]();
  const cache = new Map();
  const mat = (mau, loai = 'vua', o = {}) => {          // loai: tên vân hoặc null (trơn); o.bong = độ bóng (Phong)
    const k = mau + loai + JSON.stringify(o);
    if (cache.has(k)) return cache.get(k);
    const p = { color: new THREE.Color(mau), map: loai ? t[loai] : null, side: o.hai ? THREE.DoubleSide : THREE.FrontSide };
    const m = o.bong ? new THREE.MeshPhongMaterial({ ...p, shininess: o.bong, specular: new THREE.Color(o.sp || 0x333333) }) : new THREE.MeshLambertMaterial(p);
    cache.set(k, m); return m;
  };
  // vật liệu có vân lặp theo kích thước (m mỗi ô vân)
  const matLap = (mau, loai, rx, ry, o = {}) => {
    const m = mat(mau, loai, o).clone(); m.map = t[loai].clone(); m.map.repeat.set(rx, ry); m.map.needsUpdate = true; return m;
  };
  const dat = (G, m, x, y, z, bong = true) => { m.position.set(x, y, z); m.castShadow = bong; m.receiveShadow = true; G.add(m); return m; };
  // hộp: (x, z) tâm, y = chân
  const hop = (G, w, h, d, m, x, y, z, rot = 0) => { const k = dat(G, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y + h / 2, z); k.rotation.y = rot; return k; };
  // hộp tường vữa: vân lặp ~4 m
  const tuong = (G, w, h, d, mau, x, y, z) => hop(G, w, h, d, matLap(mau, 'vua', Math.max(1, Math.max(w, d) / 4), Math.max(1, h / 4)), x, y, z);
  const da = (G, w, h, d, x, y, z, mau = '#8a857c') => hop(G, w, h, d, matLap(mau, 'da', Math.max(w, d) / 2.2, h / 2.2), x, y, z);
  // tấm mái nghiêng: từ mép (a, ya) lên (b, yb) theo trục ngang 'x' (nóc chạy dọc z) hoặc 'z'; dài L dọc nóc
  const tamMai = (G, truc, a, ya, b, yb, c0, c1, mau, day = 0.3) => {
    const s = Math.hypot(b - a, yb - ya), L = c1 - c0, goc = Math.atan2(yb - ya, b - a);
    const m = matLap(mau, 'ngoi', truc === 'x' ? s / 1.2 : L / 1.2, truc === 'x' ? L / 1.2 : s / 1.2);
    const geo = truc === 'x' ? new THREE.BoxGeometry(s, day, L) : new THREE.BoxGeometry(L, day, s);
    const k = dat(G, new THREE.Mesh(geo, m), (a + b) / 2, (ya + yb) / 2, (c0 + c1) / 2);
    if (truc === 'x') { k.rotation.z = goc; } else { k.position.set((c0 + c1) / 2, (ya + yb) / 2, (a + b) / 2); k.rotation.x = -goc; }
    return k;
  };
  // mái hai mái + tường hồi tam giác hai đầu (ve: thêm chi tiết lên hồi)
  const maiHai = (G, truc, x0, x1, z0, z1, y, cao, mauMai, mauTuong, chia = 0.6, hoi = true) => {
    if (truc === 'z') {                              // nóc dọc z
      const xm = (x0 + x1) / 2, k = cao / ((x1 - x0) / 2);
      tamMai(G, 'x', x0 - chia, y - chia * k, xm, y + cao, z0 - chia, z1 + chia, mauMai);
      tamMai(G, 'x', x1 + chia, y - chia * k, xm, y + cao, z0 - chia, z1 + chia, mauMai);
      hop(G, 0.45, 0.45, z1 - z0 + chia * 2, mat('#5c3a2c', null), xm, y + cao - 0.05, (z0 + z1) / 2);
      if (hoi) for (const z of [z0, z1]) {
        const sh = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(xm, cao)]);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.25);
        dat(G, new THREE.Mesh(g, mat(mauTuong)), 0, y, z);
      }
    } else {                                         // nóc dọc x
      const zm = (z0 + z1) / 2, k = cao / ((z1 - z0) / 2);
      tamMai(G, 'z', z0 - chia, y - chia * k, zm, y + cao, x0 - chia, x1 + chia, mauMai);
      tamMai(G, 'z', z1 + chia, y - chia * k, zm, y + cao, x0 - chia, x1 + chia, mauMai);
      hop(G, x1 - x0 + chia * 2, 0.45, 0.45, mat('#5c3a2c', null), (x0 + x1) / 2, y + cao - 0.05, zm);
      if (hoi) for (const x of [x0, x1]) {
        const sh = new THREE.Shape([new THREE.Vector2(z0, 0), new THREE.Vector2(z1, 0), new THREE.Vector2(zm, cao)]);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.25); g.rotateY(-Math.PI / 2);
        dat(G, new THREE.Mesh(g, mat(mauTuong)), x, y, 0);
      }
    }
  };
  // mái bốn mái (nóc dọc x), có bề dày nhìn được ở mép
  const maiBon = (G, x0, x1, z0, z1, y, cao, mau, chia = 0.9) => {
    x0 -= chia; x1 += chia; z0 -= chia; z1 += chia;
    const zm = (z0 + z1) / 2, lui = Math.min((z1 - z0) / 2, (x1 - x0) / 2 - 0.5);
    const v = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0 + lui, y + cao, zm], [x1 - lui, y + cao, zm]];
    const mat_ = matLap(mau, 'ngoi', (x1 - x0) / 1.2, ((z1 - z0) / 2) / 1.0, { hai: true });
    const mk = (a, b, c, uv) => [...v[a], ...v[b], ...v[c]];
    const p = [], uv = [];
    const tri = (a, b, c) => { p.push(...v[a], ...v[b], ...v[c]); for (const i of [a, b, c]) uv.push((v[i][0] - x0) / (x1 - x0), i >= 4 ? 1 : 0); };
    tri(0, 4, 1); tri(1, 4, 5); tri(3, 2, 5); tri(3, 5, 4); tri(0, 3, 4); tri(1, 5, 2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    dat(G, new THREE.Mesh(g, mat_), 0, 0, 0);
    // viền mép mái
    hop(G, x1 - x0, 0.35, 0.3, mat('#efe9dc', null), (x0 + x1) / 2, y - 0.3, z0); hop(G, x1 - x0, 0.35, 0.3, mat('#efe9dc', null), (x0 + x1) / 2, y - 0.3, z1);
    hop(G, 0.3, 0.35, z1 - z0, mat('#efe9dc', null), x0, y - 0.3, zm); hop(G, 0.3, 0.35, z1 - z0, mat('#efe9dc', null), x1, y - 0.3, zm);
    void mk;
  };
  // vòm: hình chữ nhật đầu tròn (mặt phẳng xy, đáy ở y = 0)
  const hinhVom = (w, h, nho = 0) => {
    const r = w / 2 - nho, x0 = -r, x1 = r, ht = h - w / 2;
    const s = new THREE.Shape(); s.moveTo(x0, nho); s.lineTo(x1, nho); s.lineTo(x1, ht); s.absarc(0, ht, r, 0, Math.PI, false); s.lineTo(x0, nho); return s;
  };
  // cửa vòm gắn lên mặt tường: (x, y, z) chân giữa cửa, quay = góc mặt tường (0: mặt +z, PI: mặt -z, ±PI/2: mặt ±x)
  const cuaVom = (G, w, h, x, y, z, quay, o = {}) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = quay;
    const vien = o.vien || '#f4e6cf', kinh = o.kinh || '#3c4a58';
    // khung nổi
    const ngoai = hinhVom(w + 0.5, h + 0.25); ngoai.holes.push(hinhVom(w, h, 0));
    const fg = new THREE.ExtrudeGeometry(ngoai, { depth: 0.22, bevelEnabled: false });
    const f = new THREE.Mesh(fg, mat(vien, null)); f.castShadow = true; g.add(f);
    // kính (lõm vào) hoặc ô tối
    const kg = new THREE.ShapeGeometry(hinhVom(w, h)); const k = new THREE.Mesh(kg, mat(kinh, null, o.toi ? {} : { bong: 60, sp: 0x556070 })); k.position.z = 0.02; g.add(k);
    if (o.song !== 0) {                              // song cửa
      const n = o.song || 1;
      for (let i = 1; i <= n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, h - w / 2, 0.06), mat(vien, null)); b.position.set(-w / 2 + (w * i) / (n + 1), (h - w / 2) / 2, 0.06); g.add(b); }
      const nn = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.06), mat(vien, null)); nn.position.set(0, (h - w / 2) * 0.62, 0.06); g.add(nn);
    }
    if (o.chop) {                                    // nan chớp (tầng chuông)
      for (let yy = 0.5; yy < h - w / 2; yy += 0.45) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.12), mat('#6b5a4c', null)); b.position.set(0, yy, 0.08); b.rotation.x = 0.5; g.add(b); }
    }
    if (o.bauCua) {                                  // bậu cửa
      const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.18, 0.4), mat(vien, null)); b.position.set(0, -0.3, 0.15); b.castShadow = true; g.add(b);
    }
    G.add(g); return g;
  };
  // ô cửa kính lưới (ga): khung trắng, song lưới, vài ô kính màu
  const cuaLuoi = (G, w, h, cot, hang, x, y, z, quay, mauKinh) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = quay;
    const c = document.createElement('canvas'); c.width = 128; c.height = Math.round(128 * h / w); const gg = c.getContext('2d');
    for (let j = 0; j < hang; j++) for (let i = 0; i < cot; i++) {
      const m = mauKinh(i, j); gg.fillStyle = m; gg.fillRect(i * c.width / cot, j * c.height / hang, c.width / cot + 1, c.height / hang + 1);
    }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhongMaterial({ map: tx, shininess: 50, specular: 0x445566 })); k.position.set(0, h / 2, 0.02); g.add(k);
    const trang = mat('#f5f2ea', null);
    for (let i = 0; i <= cot; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(i % cot === 0 ? 0.3 : 0.12, h, 0.18), trang); b.position.set(-w / 2 + (w * i) / cot, h / 2, 0.09); b.castShadow = true; g.add(b); }
    for (let j = 0; j <= hang; j++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, j % hang === 0 ? 0.3 : 0.12, 0.18), trang); b.position.set(0, (h * j) / hang, 0.09); g.add(b); }
    G.add(g); return g;
  };
  return { t, mat, matLap, dat, hop, tuong, da, tamMai, maiHai, maiBon, cuaVom, cuaLuoi, hinhVom };
}

// đế mô hình: đĩa gỗ, mặt cỏ, sân lát
function de(G, B, r, sanW, sanD, sanZ) {
  const go = B.matLap('#6b4a33', 'gach', 1, 1); go.map = null; go.color = new THREE.Color('#5e4330');
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 1.2, 2.4, 96), go); d.position.y = -1.25; d.receiveShadow = true; G.add(d);
  const co = new THREE.Mesh(new THREE.CircleGeometry(r, 96), B.matLap('#ffffff', 'co', r / 6, r / 6)); co.rotation.x = -Math.PI / 2; co.position.y = -0.04; co.receiveShadow = true; G.add(co);
  if (sanW) { const s = new THREE.Mesh(new THREE.PlaneGeometry(sanW, sanD), B.matLap('#d6cfc2', 'gach', sanW / 3, sanD / 3)); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.01, sanZ); s.receiveShadow = true; G.add(s); }
}
// cây thông nhỏ trang trí trên đế
function thong(G, B, x, z, cao) {
  const than = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, cao * 0.45, 6), B.mat('#6b4429', null)); than.position.set(x, cao * 0.22, z); than.castShadow = true; G.add(than);
  for (let i = 0; i < 4; i++) {
    const r = cao * (0.24 - i * 0.045), y = cao * (0.38 + i * 0.16);
    const n = new THREE.Mesh(new THREE.ConeGeometry(r, cao * 0.28, 9), B.mat(i % 2 ? '#3f6b3a' : '#355f33', null)); n.position.set(x, y, z); n.rotation.y = i; n.castShadow = true; G.add(n);
  }
}

// ======================= NHÀ THỜ CHÍNH TÒA ĐÀ LẠT =======================
export function nhaTho() {
  const B = Bo(), G = new THREE.Group();
  const TUONG = '#e2a46f', VIEN = '#f4e4cc', MAI = '#8d4a35', CHOP = '#8c939e', VANG = '#d9ab45';
  const SP = 0, ST = Math.PI, PX = Math.PI / 2, NX = -Math.PI / 2;   // góc mặt tường: +z, -z, +x, -x
  // --- thân giữa (gian chính) ---
  B.tuong(G, 11, 13, 24, TUONG, 0, 0, -9);
  B.hop(G, 11.6, 0.5, 24.4, B.mat(VIEN, null), 0, 12.6, -9);                       // gờ chân mái
  B.maiHai(G, 'z', -5.5, 5.5, -21, 3, 13, 5.6, MAI, TUONG);
  // --- hai gian bên thấp, mái một dốc ---
  for (const s of [-1, 1]) {
    B.tuong(G, 4, 6.5, 24, TUONG, s * 7.5, 0, -9);
    B.da(G, 4.3, 1.6, 24.3, s * 7.5, 0, -9);
    B.tamMai(G, 'x', s * 9.9, 6.3, s * 5.5, 8.7, -21.4, 3.4, MAI);
    for (let z = -19; z <= 1; z += 4) {
      B.cuaVom(G, 1.4, 3.3, s * 9.52, 2.3, z, s > 0 ? PX : NX, { bauCua: true });
      B.hop(G, 0.5, 4.9, 0.7, B.matLap(TUONG, 'vua', 1, 1), s * 9.55, 1.6, z + 2);   // trụ áp tường giữa hai cửa
      // cửa sổ cao (gian giữa) đôi một
      for (const dz of [-0.75, 0.75]) B.cuaVom(G, 0.9, 2.6, s * 5.52, 9.4, z + dz, s > 0 ? PX : NX, { song: 0 });
    }
  }
  // --- cánh ngang ---
  B.tuong(G, 30, 12, 9, TUONG, 0, 0, 7.5);
  B.da(G, 30.3, 1.6, 9.3, 0, 0, 7.5);
  B.hop(G, 30.6, 0.5, 9.6, B.mat(VIEN, null), 0, 11.6, 7.5);
  B.maiHai(G, 'x', -15, 15, 3, 12, 12, 4.8, MAI, TUONG);
  for (const s of [-1, 1]) {
    B.cuaVom(G, 2.8, 6, s * 15.02, 3.2, 7.5, s > 0 ? PX : NX, { song: 2, bauCua: true });
    // cửa tròn trên hồi
    const tron = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.18, 8, 24), B.mat(VIEN, null)); tron.position.set(s * 15.1, 13.8, 7.5); tron.rotation.y = PX; G.add(tron);
    const kt = new THREE.Mesh(new THREE.CircleGeometry(1.05, 24), B.mat('#3c4a58', null, { bong: 60 })); kt.position.set(s * 15.05, 13.8, 7.5); kt.rotation.y = s > 0 ? PX : NX; G.add(kt);
    for (const z of [3, 12]) B.cuaVom(G, 1.6, 4.2, s * 12.3, 3, z + (z === 3 ? -0.02 : 0.02), z === 3 ? ST : SP, { bauCua: true });
  }
  // --- gian cung thánh + đầu hồi tròn ---
  B.tuong(G, 12, 11, 8, TUONG, 0, 0, 16);
  B.da(G, 12.3, 1.6, 8.3, 0, 0, 16);
  B.maiHai(G, 'z', -6, 6, 12, 20, 11, 4.6, MAI, TUONG, 0.5, false);
  {
    const tg = new THREE.CylinderGeometry(6, 6, 11, 24, 1, false, -PX, Math.PI);
    B.dat(G, new THREE.Mesh(tg, B.matLap(TUONG, 'vua', 4, 3)), 0, 5.5, 20);
    const dg = new THREE.CylinderGeometry(6.15, 6.15, 1.6, 24, 1, false, -PX, Math.PI);
    B.dat(G, new THREE.Mesh(dg, B.matLap('#8a857c', 'da', 8, 1)), 0, 0.8, 20);
    const mg = new THREE.ConeGeometry(6.7, 4.6, 24, 1, false, -PX, Math.PI);
    B.dat(G, new THREE.Mesh(mg, B.matLap(MAI, 'ngoi', 10, 3)), 0, 11 + 2.3, 20);
    for (let k = 0; k < 5; k++) { const a = -PX + (k + 0.5) * Math.PI / 5; B.cuaVom(G, 1.2, 3.6, Math.sin(a) * 6.02, 3.4, 20 + Math.cos(a) * 6.02, a, {}); }
  }
  // --- tháp chuông ---
  const TZ = -25, H1 = 36;
  B.tuong(G, 8, H1, 8, TUONG, 0, 0, TZ);
  // trụ góc nổi, chân đá
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.tuong(G, 1.5, 21, 1.5, TUONG, sx * 3.9, 0, TZ + sz * 3.9);
    B.tuong(G, 1.25, H1 - 21 + 0.4, 1.25, TUONG, sx * 3.85, 21, TZ + sz * 3.85);
    B.da(G, 1.8, 2.4, 1.8, sx * 3.9, 0, TZ + sz * 3.9);
    B.hop(G, 0.9, 1.6, 0.9, B.mat(VIEN, null), sx * 3.85, H1 + 0.8, TZ + sz * 3.85);                       // chóp nhỏ đầu trụ
    const ch = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.6, 4), B.mat(CHOP, null, { bong: 30 })); ch.position.set(sx * 3.85, H1 + 3.2, TZ + sz * 3.85); ch.rotation.y = Math.PI / 4; ch.castShadow = true; G.add(ch);
  }
  // cổng vòm ba mặt dưới chân tháp (trước, trái, phải), viền hoa văn sáng
  for (const [x, z, q] of [[0, TZ - 4.02, ST], [-4.02, TZ, NX], [4.02, TZ, PX]]) {
    B.cuaVom(G, 3.6, 7.2, x, 0.3, z, q, { vien: VIEN, kinh: '#3a2c24', song: 0, toi: true });
    const vom = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.22, 8, 24, Math.PI), B.mat(VIEN, null)); vom.position.set(x, 0.3 + 7.2 - 1.8, z); vom.rotation.y = q; vom.castShadow = true; G.add(vom);
  }
  B.hop(G, 2.6, 4.2, 0.15, B.matLap('#ffffff', 'go', 1, 1), 0, 0.3, TZ - 3.6);                             // cửa gỗ trong cổng
  // gờ ngang
  for (const y of [9.4, 20.8, 28.2]) B.hop(G, 8.6, 0.55, 8.6, B.mat(VIEN, null), 0, y, TZ);
  B.hop(G, 9.4, 0.9, 9.4, B.mat(VIEN, null), 0, H1, TZ);
  // cửa sổ hẹp dài trên thân tháp (3 khe mỗi mặt), chữ thập nổi ở mặt trước
  for (const [x, z, q, ux, uz] of [[0, TZ - 4.02, ST, 1, 0], [-4.02, TZ, NX, 0, 1], [4.02, TZ, PX, 0, 1], [0, TZ + 4.02, SP, 1, 0]]) {
    for (const d of (q === ST ? [-1.9, 1.9] : [-1.3, 0, 1.3])) B.cuaVom(G, 0.5, 8, x + ux * d, 11.2, z + uz * d, q, { song: 0, vien: VIEN });
    for (const d of [-1.5, 0, 1.5]) B.cuaVom(G, 0.9, 5.2, x + ux * d, 29.3, z + uz * d, q, { chop: true, song: 0, vien: VIEN, kinh: '#2b2622', toi: true });   // tầng chuông
    for (const d of [-1.3, 0, 1.3]) B.cuaVom(G, 0.42, 4.2, x + ux * d, 22.5, z + uz * d, q, { song: 0, vien: VIEN });
  }
  // chữ thập nổi màu sáng giữa mặt trước tháp (như ảnh), hai khe cửa hẹp hai bên
  B.hop(G, 0.9, 7.4, 0.35, B.mat(VIEN, null), 0, 12.2, TZ - 4.15);
  B.hop(G, 3.6, 0.9, 0.35, B.mat(VIEN, null), 0, 17.2, TZ - 4.15);
  // chóp tháp 4 mặt lợp xám + 4 đĩa vàng trang trí + trục, con gà
  const chop = new THREE.Mesh(new THREE.ConeGeometry(4.6, 11.2, 4, 6), B.matLap(CHOP, 'ngoi', 6, 7)); chop.position.set(0, H1 + 0.9 + 5.6, TZ); chop.rotation.y = Math.PI / 4; chop.castShadow = true; G.add(chop);
  for (const [x, z] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const dv = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20), B.mat(VANG, null, { bong: 80, sp: 0x998855 })); dv.position.set(x * 2.68, H1 + 3.4, TZ + z * 2.68);
    dv.rotation.x = z ? Math.PI / 2 - 0.42 * z : 0; dv.rotation.z = x ? -(Math.PI / 2 - 0.42) * x : 0; G.add(dv);
  }
  const truc = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 2.6, 6), B.mat('#3a3a3a', null)); truc.position.set(0, H1 + 0.9 + 11.2 + 1.2, TZ); G.add(truc);
  {
    // con gà nhìn nghiêng: đuôi cong vồng, mào, mỏ, yếm
    const ga = new THREE.Shape([[-0.8, 0.3], [-0.95, 0.9], [-0.75, 1.45], [-0.6, 1.0], [-0.45, 1.35], [-0.32, 0.85], [-0.15, 0.62], [0.2, 0.66], [0.33, 0.95], [0.38, 1.2],
      [0.42, 1.38], [0.52, 1.3], [0.58, 1.42], [0.65, 1.3], [0.72, 1.22], [0.92, 1.12], [0.72, 1.06], [0.66, 0.9], [0.56, 0.78], [0.5, 0.45], [0.3, 0.22], [0.1, 0.16],
      [0.12, 0], [0.02, 0], [-0.04, 0.16], [-0.42, 0.2]].map((p) => new THREE.Vector2(p[0] * 1.3, p[1] * 1.3)));
    const gg = new THREE.ExtrudeGeometry(ga, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }); gg.translate(0, 0, -0.07);
    const m = new THREE.Mesh(gg, B.mat(VANG, null, { bong: 90, sp: 0xaa9955 })); m.position.set(0, H1 + 0.9 + 11.2 + 2.4, TZ); m.castShadow = true; G.add(m);
  }
  // --- tháp cầu thang bát giác cạnh tháp chuông, mái xám có chữ thập ---
  {
    const x = 6.4, z = -22.2;
    B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 20, 8), B.matLap(TUONG, 'vua', 2, 4)), x, 10, z);
    B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 1.8, 8), B.matLap('#8a857c', 'da', 3, 1)), x, 0.9, z);
    for (const y of [12, 18.2]) B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.45, 8), B.mat(VIEN, null)), x, y, z);
    for (let k = 0; k < 4; k++) { const a = ST + (k - 1.5) * 0.8; B.cuaVom(G, 0.5, 1.6, x + Math.sin(a) * 1.92, 18.6, z + Math.cos(a) * 1.92, a, { song: 0 }); }
    B.cuaVom(G, 0.45, 6.5, x + Math.sin(ST - 0.4) * 1.92, 4, z + Math.cos(ST - 0.4) * 1.92, ST - 0.4, { song: 0 });
    const mt = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.2, 8), B.mat(CHOP, null, { bong: 40 })); mt.position.set(x, 20 + 1.6, z); mt.castShadow = true; G.add(mt);
    B.hop(G, 0.12, 1.2, 0.12, B.mat('#3a3a3a', null), x, 23.1, z); B.hop(G, 0.6, 0.12, 0.12, B.mat('#3a3a3a', null), x, 23.8, z);
  }
  // --- bậc thềm đá + tường lượn hai bên lối lên ---
  for (let i = 0; i < 5; i++) B.da(G, 11 - i * 0.6, 0.32 * (i + 1), 1.1, 0, 0, TZ - 6.6 + i * 1.0, '#9a958c');
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.absarc(0, 0, 6.4, 0, Math.PI / 2, false); sh.absarc(0, 0, 5.8, Math.PI / 2, 0, true);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false, curveSegments: 16 }); g.rotateX(-Math.PI / 2);
    const m = B.dat(G, new THREE.Mesh(g, B.matLap('#8a857c', 'da', 0.4, 0.4)), s * 5.6, 0, TZ - 2.2);
    m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI; m.scale.set(1, 1, 1);
  }
  de(G, B, 44, 12, 12, TZ - 12);
  for (const [x, z, c] of [[-22, -30, 16], [24, -26, 13], [-30, 6, 15], [28, 18, 17], [-18, 30, 12], [12, 34, 14]]) thong(G, B, x, z, c);
  G.userData = { ten: 'Nhà thờ Chính tòa Đà Lạt', tam: new THREE.Vector3(0, 16, -6), xa: 115,
    ghi: 'Mô hình dựng lại, tỉ lệ gần đúng: khung nhà theo OpenStreetMap, tháp cao 47 m theo vi.wikipedia, dáng và màu theo ảnh thật của Anh Khoa (CC BY-SA 2.0, Wikimedia Commons). Mặt sau và mái là phỏng đoán.' };
  return G;
}

// ======================= GA ĐÀ LẠT =======================
export function gaDaLat() {
  const B = Bo(), G = new THREE.Group();
  const VANG = '#e3b83c', DO = '#8a2e2a', TRANG = '#f3efe6', MAI = '#7e4c3c', COT = '#8b2d28';
  const ST = Math.PI;
  // --- khối giữa: ba hồi nhọn ---
  B.tuong(G, 21, 10.3, 16, VANG, 0, 0, 1);
  B.hop(G, 21.1, 1.1, 16.1, B.mat(DO, null), 0, 0, 1);                                             // chân tường đỏ sẫm
  for (let k = -1; k <= 1; k++) {
    const x = k * 7;
    B.maiHai(G, 'z', x - 3.5, x + 3.5, -7, 9, 10.3, 6.2, MAI, VANG, 0.35);
    // viền đỏ sẫm chạy theo hai cạnh hồi và hai mép đứng
    const goc = Math.atan2(6.2, 3.5), dai = Math.hypot(3.5, 6.2);
    for (const s of [-1, 1]) {
      const v = B.hop(G, dai + 0.3, 0.38, 0.3, B.mat(DO, null), x + s * 1.75, 10.3 + 3.1 - 0.2, -7.2); v.rotation.z = -s * goc;
      B.hop(G, 0.36, 5.8, 0.3, B.mat(DO, null), x + s * 3.4, 4.5, -7.12);
    }
    B.hop(G, 7.3, 0.45, 0.8, B.mat(TRANG, null), x, 10.2, -7.2);                                 // gờ trắng chân hồi
    // khung kính lưới lớn
    const giua = k === 0;
    B.cuaLuoi(G, giua ? 3.9 : 3.6, giua ? 4.4 : 4.4, giua ? 4 : 4, giua ? 5 : 5, x, 5.2, -7.06, ST, (i, j) => {
      // như ảnh: phần lớn kính xanh xám, hàng dưới cùng ô giữa có kính màu vàng, đỏ, xanh
      if (j === 0 && (i === 1 || i === 2)) return giua ? (i === 1 ? '#d8b23a' : '#b5443a') : '#d8b23a';
      if (giua && j === 1 && (i === 1 || i === 2)) return '#3d6f9a';
      return (i + j + k) % 3 ? '#6d8494' : '#5f7686';
    });
    if (giua) {                                                                                   // biển chữ DALAT + đồng hồ
      const c = document.createElement('canvas'); c.width = 256; c.height = 48; const g = c.getContext('2d');
      g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, 256, 48); g.fillStyle = DO; g.font = 'bold 38px Georgia, serif'; g.textAlign = 'center'; g.fillText('DALAT', 128, 38);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const bien = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.75), new THREE.MeshLambertMaterial({ map: t })); bien.position.set(x, 9.95, -7.2); bien.rotation.y = ST; G.add(bien);
      const dc = document.createElement('canvas'); dc.width = dc.height = 128; const d = dc.getContext('2d');
      d.fillStyle = '#fbf8ee'; d.beginPath(); d.arc(64, 64, 62, 0, 7); d.fill(); d.strokeStyle = '#222'; d.lineWidth = 5; d.stroke();
      d.lineWidth = 4; for (let h = 0; h < 12; h++) { const a = h * Math.PI / 6; d.beginPath(); d.moveTo(64 + Math.sin(a) * 46, 64 - Math.cos(a) * 46); d.lineTo(64 + Math.sin(a) * 56, 64 - Math.cos(a) * 56); d.stroke(); }
      d.lineWidth = 6; d.beginPath(); d.moveTo(64, 64); d.lineTo(64 + 26, 64 - 14); d.moveTo(64, 64); d.lineTo(64 - 4, 64 - 40); d.stroke();
      const dt = new THREE.CanvasTexture(dc); dt.colorSpace = THREE.SRGBColorSpace;
      const dh = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.25, 32), [B.mat(TRANG, null), new THREE.MeshLambertMaterial({ map: dt }), B.mat(TRANG, null)]);
      dh.rotation.x = -Math.PI / 2; dh.rotation.y = 0; dh.position.set(x, 12.7, -7.35); G.add(dh);
      dh.rotation.set(Math.PI / 2, 0, Math.PI);
    } else {
      // đèn treo tường hai bên cửa giữa
      const d = B.hop(G, 1.5, 0.3, 0.6, B.mat(TRANG, null), x - k * 4.2 + k * 0.6, 7.6, -7.4);
      d.castShadow = true;
    }
  }
  // mặt sau khối giữa: cửa kính lưới ra sân ga
  for (let k = -1; k <= 1; k++) B.cuaLuoi(G, 3.6, 4.2, 4, 4, k * 7, 4.8, 9.06, 0, () => '#5d7686');
  // --- hai cánh dài, mái bốn mái nâu, dải cửa kính nhỏ dưới mái ---
  for (const s of [-1, 1]) {
    const cx = s * 19.5;
    B.tuong(G, 18, 5.8, 14, VANG, cx, 0, 1);
    B.hop(G, 18.05, 1.1, 14.05, B.mat(DO, null), cx, 0, 1);
    // dải cửa sổ dưới mái (lùi vào)
    B.tuong(G, 17.2, 1.7, 13.2, TRANG, cx, 5.8, 1);
    for (let i = 0; i < 12; i++) for (const [z, q] of [[1 - 6.62, ST], [1 + 6.62, 0]]) {
      const x = cx - 7.6 + i * 1.38;
      const w = B.hop(G, 1.0, 0.95, 0.06, B.mat('#46596a', null, { bong: 50 }), x, 6.15, z); w.rotation.y = q;
    }
    B.maiBon(G, cx - 9, cx + 9, -6, 8, 7.5, 4.6, MAI, 1.0);
    // cửa gỗ lớn + cửa sổ tầng trệt mặt trước, trụ áp tường
    for (let i = 0; i < 4; i++) {
      const x = cx - 6.75 + i * 4.5;
      if ((i + (s > 0 ? 1 : 0)) % 2 === 0) B.hop(G, 2.6, 3.3, 0.15, B.matLap('#ffffff', 'go', 1, 1), x, 0.2, -6.04);
      else { B.hop(G, 2.4, 1.9, 0.12, B.mat('#46596a', null, { bong: 50 }), x, 1.5, -6.04); B.hop(G, 2.7, 0.2, 0.35, B.mat(TRANG, null), x, 1.35, -6.1); }
      B.hop(G, 0.55, 4.6, 0.35, B.matLap(VANG, 'vua', 1, 1), x + 2.25, 1.1, -6.12);
    }
    // cửa phía sân ga
    for (let i = 0; i < 4; i++) B.hop(G, 2.4, 3.2, 0.15, B.matLap('#ffffff', 'go', 1, 1), cx - 6.75 + i * 4.5, 0.2, 8.04);
  }
  // cửa chính giữa tầng trệt
  for (const x of [-7, 0, 7]) B.hop(G, 3.2, 3.6, 0.15, B.matLap('#ffffff', 'go', 1, 1), x, 0.3, -7.04);
  // --- mái hiên phẳng chạy dọc mặt tiền ---
  B.hop(G, 57, 0.45, 3.4, B.mat(TRANG, null), 0, 4.35, -7.7);
  B.hop(G, 57, 0.95, 0.3, B.mat(TRANG, null), 0, 3.95, -9.4);
  B.hop(G, 57, 0.18, 3.4, B.matLap(MAI, 'ngoi', 30, 2), 0, 4.8, -7.7);
  // --- hai hiên cong trên cột đỏ, mái ngói nâu hình nón thấp ---
  for (const s of [-1, 1]) {
    const cx = s * 7.4, cz = -9.3;
    B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.9, 0.95, 40, 1, false, Math.PI / 2, Math.PI), B.mat(TRANG, null)), cx, 4.5, cz);
    const mai = new THREE.Mesh(new THREE.ConeGeometry(5.15, 1.5, 40, 1, false, Math.PI / 2, Math.PI), B.matLap(MAI, 'ngoi', 12, 2)); B.dat(G, mai, cx, 4.95 + 0.75, cz);
    B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.25, 40, 1, false, Math.PI / 2, Math.PI), B.mat(TRANG, null)), cx, 5.05, cz);
    for (const dx of [-2.7, 2.7]) {
      B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 4.1, 16), B.mat(COT, null)), cx + dx, 2.05, cz - 3.2);
      B.da(G, 1.6, 0.7, 1.6, cx + dx, 0, cz - 3.2, '#a8a298');
    }
  }
  // --- sân lát đá trước ga, đường ray phía sau ---
  de(G, B, 46, 52, 18, -19);
  for (const z of [14.5, 16.0]) B.hop(G, 88, 0.2, 0.14, B.mat('#5a5552', null, { bong: 60, sp: 0x888888 }), 0, 0.15, z);
  for (let x = -40; x <= 40; x += 1.4) B.hop(G, 0.3, 0.12, 2.6, B.mat('#5b4230', null), x, 0.02, 15.25);
  // đường ray cắt theo đĩa đế
  G.children.slice(-60).forEach((m) => { if (Math.hypot(m.position.x, m.position.z) > 45.5) m.visible = false; });
  for (const [x, z, c] of [[-38, -14, 15], [36, -18, 13], [-30, 22, 14], [26, 26, 16], [-12, 32, 12]]) thong(G, B, x, z, c);
  G.userData = { ten: 'Ga Đà Lạt', tam: new THREE.Vector3(0, 7, -2), xa: 95,
    ghi: 'Mô hình dựng lại, tỉ lệ gần đúng: khung nhà theo OpenStreetMap (hai cánh kéo dài theo ảnh), dáng và màu theo ảnh thật của Anh Khoa (CC BY-SA 2.0, Wikimedia Commons). Mặt sau và mái là phỏng đoán.' };
  return G;
}
