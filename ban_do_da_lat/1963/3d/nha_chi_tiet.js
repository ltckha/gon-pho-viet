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
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h);
    const hang = 16, rong = 16;
    for (let y = 0; y < h; y += hang) {
      for (let x = ((y / hang) % 2) * rong / 2 - rong; x < w + rong; x += rong) {
        const v = 190 + r_() * 55;
        g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rong, y); g.lineTo(x + rong, y + hang - 3);
        g.quadraticCurveTo(x + rong / 2, y + hang + 2, x, y + hang - 3); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,22,18,0.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + rong, y + hang - 3); g.quadraticCurveTo(x + rong / 2, y + hang + 2, x, y + hang - 3); g.stroke();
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
    for (let i = 0; i < 10; i++) {                   // vết loang ẩm
      const x = r_() * w, y = r_() * h, rr = 25 + r_() * 50, gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, 'rgba(70,75,60,0.28)'); gr.addColorStop(1, 'rgba(70,75,60,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
  }),
  vom: () => veTex(256, 32, (g, w, h) => {          // dải vòm nhỏ dưới gờ (nét Roman): nền sáng, vòm lõm tối
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(90,70,60,0.45)'; g.beginPath(); g.moveTo(x + 5, h); g.lineTo(x + 5, 16); g.arc(x + 16, 16, 11, Math.PI, 0); g.lineTo(x + 27, h); g.closePath(); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 0, w, 4);
  }),
  co: () => veTex(256, 256, (g, w, h) => {
    g.fillStyle = '#7b8656'; g.fillRect(0, 0, w, h);                         // xanh ô-liu trầm, có mảng loang
    for (let i = 0; i < 18; i++) { const x = r_() * w, y = r_() * h, rr = 30 + r_() * 60, gr = g.createRadialGradient(x, y, 0, x, y, rr); const t = r_() < 0.5;
      gr.addColorStop(0, t ? 'rgba(150,150,95,0.35)' : 'rgba(60,75,45,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 5000; i++) { const v = r_(); g.fillStyle = v < 0.5 ? 'rgba(55,70,40,0.45)' : 'rgba(165,170,115,0.4)'; g.fillRect(r_() * w, r_() * h, 1, 2 + r_() * 3); }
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
    const m = mat(mau, loai, o).clone(); m.map = t[loai].clone(); m.map.repeat.set(rx, ry); m.map.needsUpdate = true;
    if (loai === 'ngoi' || loai === 'da' || loai === 'gach') { m.bumpMap = m.map; m.bumpScale = loai === 'ngoi' ? 2.2 : 1.2; }
    return m;
  };
  const dat = (G, m, x, y, z, bong = true) => { m.position.set(x, y, z); m.castShadow = bong; m.receiveShadow = true; G.add(m); return m; };
  // hộp: (x, z) tâm, y = chân
  const hop = (G, w, h, d, m, x, y, z, rot = 0) => { const k = dat(G, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y + h / 2, z); k.rotation.y = rot; return k; };
  // hộp tường vữa: vân lặp ~4 m
  // bóng kẽ vẽ sẵn (không tốn máy): chân tường tối dần, sát gầm mái tối nhẹ — nhà "ngồi" xuống đế, không như dán nổi
  const tuong = (G, w, h, d, mau, x, y, z) => {
    const geo = new THREE.BoxGeometry(w, h, d, 1, 4, 1), p = geo.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h + 0.5; const k = v < 0.01 ? 0.62 : v < 0.3 ? 0.9 : v > 0.99 ? 0.86 : 1; c.push(k, k, k); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = matLap(mau, 'vua', Math.max(1, Math.max(w, d) / 4), Math.max(1, h / 4)); m.vertexColors = true;
    if (y < 0.5) bongChan(G, w, d, x, z);
    return dat(G, new THREE.Mesh(geo, m), x, y + h / 2, z);
  };
  // vệt tối mềm trên nền quanh chân nhà
  const bongChan = (G, w, d, x, z) => {
    const c = document.createElement('canvas'), S = 64; c.width = c.height = S; const g = c.getContext('2d');
    const kx = S / (w + 4), kz = S / (d + 4);
    g.filter = 'blur(' + Math.max(2, Math.min(kx, kz) * 0.9) + 'px)'; g.fillStyle = 'rgba(20,18,12,0.55)'; g.fillRect(2 * kx, 2 * kz, w * kx, d * kz);
    const tx = new THREE.CanvasTexture(c);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w + 4, d + 4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
    pl.rotation.x = -Math.PI / 2; pl.position.set(x, 0.04, z); pl.renderOrder = 1; G.add(pl);
  };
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
      // hai tấm dừng trước nóc một chút (thanh nóc che khe) để mép tấm không chọc lên thành cục nhọn ở đỉnh hồi
      const lui = 0.18;
      tamMai(G, 'x', x0 - chia, y - chia * k, xm - lui, y + cao - lui * k, z0 - chia, z1 + chia, mauMai);
      tamMai(G, 'x', x1 + chia, y - chia * k, xm + lui, y + cao - lui * k, z0 - chia, z1 + chia, mauMai);
      hop(G, 0.5, 0.4, z1 - z0 + chia * 0.6, mat('#5c3a2c', null), xm, y + cao - 0.3, (z0 + z1) / 2);
      if (hoi) for (const z of [z0, z1]) {
        const sh = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(xm, cao)]);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.25);
        dat(G, new THREE.Mesh(g, mat(mauTuong)), 0, y, z);
      }
    } else {                                         // nóc dọc x
      const zm = (z0 + z1) / 2, k = cao / ((z1 - z0) / 2);
      const lui = 0.18;
      tamMai(G, 'z', z0 - chia, y - chia * k, zm - lui, y + cao - lui * k, x0 - chia, x1 + chia, mauMai);
      tamMai(G, 'z', z1 + chia, y - chia * k, zm + lui, y + cao - lui * k, x0 - chia, x1 + chia, mauMai);
      hop(G, x1 - x0 + chia * 2, 0.4, 0.5, mat('#5c3a2c', null), (x0 + x1) / 2, y + cao - 0.3, zm);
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
  // kính màu chia ô (lam, đỏ rượu, vàng hổ phách) — buổi chiều phát sáng ấm nhẹ (xem_nha.js bật emissive)
  const KM = [];
  const kinhMau = (w, h) => {
    const c = document.createElement('canvas'); c.width = 64; c.height = Math.max(64, Math.round(64 * h / w)); const g = c.getContext('2d');
    const MAU = ['#2f4f7a', '#6b2430', '#b8862e', '#3c6a6e', '#2f4f7a', '#5a3a6a'];
    const o = 8; for (let y = 0; y < c.height; y += o) for (let x = 0; x < c.width; x += o) { g.fillStyle = MAU[Math.floor(r_() * MAU.length)]; g.fillRect(x, y, o, o); }
    g.strokeStyle = '#1e1a18'; g.lineWidth = 1.5; for (let y = 0; y <= c.height; y += o) { g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke(); } for (let x = 0; x <= c.width; x += o) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, c.height); g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = THREE.NearestFilter;
    const m = new THREE.MeshPhongMaterial({ map: tx, shininess: 70, specular: 0x444444, emissive: 0xffb060, emissiveMap: tx, emissiveIntensity: 0 });
    KM.push(m); return m;
  };
  // dải vòm nhỏ chạy ngang dưới gờ, bọc quanh hộp w × d
  const daiVom = (G, w, d, y, x, z, mau) => {
    const m = matLap(mau, 'vom', 1, 1); const geo = new THREE.BoxGeometry(w, 0.7, d);
    const uv = geo.attributes.uv; const nx = geo.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const dai = Math.abs(nx.getX(i)) > 0.5 ? d : w; uv.setX(i, uv.getX(i) * dai / 1.3); }
    return dat(G, new THREE.Mesh(geo, m), x, y + 0.35, z);
  };
  // cửa vòm gắn lên mặt tường: (x, y, z) chân giữa cửa, quay = góc mặt tường (0: mặt +z, PI: mặt -z, ±PI/2: mặt ±x)
  const cuaVom = (G, w, h, x, y, z, quay, o = {}) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = quay;
    const vien = o.vien || '#f4e6cf', kinh = o.kinh || '#3c4a58';
    // khung nổi
    // khung nổi dày (~0,4 m) → mặt kính như thụt sâu vào hốc cửa, xoay thấy bóng trong lòng cửa
    const sau = o.sau || 0.4;
    const ngoai = hinhVom(w + 0.5, h + 0.25); ngoai.holes.push(hinhVom(w, h, 0));
    const fg = new THREE.ExtrudeGeometry(ngoai, { depth: sau, bevelEnabled: false });
    const f = new THREE.Mesh(fg, mat(vien, null)); f.castShadow = true; f.receiveShadow = true; g.add(f);
    // lòng hốc tối (bóng kẽ) + kính
    const lg = new THREE.ExtrudeGeometry((() => { const a = hinhVom(w, h); a.holes.push(hinhVom(w - 0.12, h - 0.06, 0.03)); return a; })(), { depth: sau * 0.9, bevelEnabled: false });
    g.add(new THREE.Mesh(lg, mat('#4a3f38', null)));
    const kmat = o.mau ? kinhMau(w, h) : mat(kinh, null, o.toi ? {} : { bong: 60, sp: 0x556070 });
    const kg = new THREE.ShapeGeometry(hinhVom(w, h));
    if (o.mau) { const uv = kg.attributes.uv, ps = kg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / w + 0.5, ps.getY(i) / h); }
    const k = new THREE.Mesh(kg, kmat); k.position.z = 0.02; g.add(k);
    if (o.song !== 0) {                              // song cửa
      const n = o.song || 1;
      for (let i = 1; i <= n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, h - w / 2, 0.06), mat(vien, null)); b.position.set(-w / 2 + (w * i) / (n + 1), (h - w / 2) / 2, 0.06); g.add(b); }
      const nn = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.06), mat(vien, null)); nn.position.set(0, (h - w / 2) * 0.62, 0.06); g.add(nn);
      void 0;
    }
    if (o.chop) {                                    // nan chớp (tầng chuông)
      for (let yy = 0.5; yy < h - w / 2; yy += 0.45) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.12), mat('#6b5a4c', null)); b.position.set(0, yy, 0.08); b.rotation.x = 0.5; g.add(b); }
    }
    if (o.bauCua !== false && h > 1.5 && !o.toi) {   // bậu cửa (mặc định có)
      const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.18, 0.4), mat(vien, null)); b.position.set(0, -0.1, sau * 0.6); b.castShadow = true; g.add(b);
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
  return { t, mat, matLap, dat, hop, tuong, da, tamMai, maiHai, maiBon, cuaVom, cuaLuoi, hinhVom, bongChan, kinhMau, daiVom, KM };
}

// đế mô hình kiểu bảo tàng: gỗ sẫm dày, viền vát, mặt cỏ ô-liu, sân lát
function de(G, B, r, sanW, sanD, sanZ) {
  const go = new THREE.MeshLambertMaterial({ color: 0x4a3426 });
  const than = new THREE.Mesh(new THREE.CylinderGeometry(r + 1.0, r + 1.6, 3.6, 96), go); than.position.y = -2.3; than.receiveShadow = true; G.add(than);
  const vat = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 1.0, 0.5, 96), new THREE.MeshLambertMaterial({ color: 0x5c4230 })); vat.position.y = -0.32; G.add(vat);   // mặt trên thấp hơn mặt cỏ (tránh hai mặt trùng nhau nhấp nháy sọc)
  const vien = new THREE.Mesh(new THREE.TorusGeometry(r + 1.3, 0.12, 6, 96), new THREE.MeshLambertMaterial({ color: 0xb08a55 })); vien.rotation.x = Math.PI / 2; vien.position.y = -1.2; G.add(vien);
  const co = new THREE.Mesh(new THREE.CircleGeometry(r, 96), B.matLap('#ffffff', 'co', r / 7, r / 7)); co.rotation.x = -Math.PI / 2; co.position.y = -0.02; co.receiveShadow = true; G.add(co);
  if (sanW) { const s = new THREE.Mesh(new THREE.PlaneGeometry(sanW, sanD), B.matLap('#cfc8ba', 'gach', sanW / 3, sanD / 3)); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.01, sanZ); s.receiveShadow = true; G.add(s); }
}
// thông ba lá Đà Lạt: thân cao hơi nghiêng, cành trơ phía dưới, tán gom ở ngọn thành vài khối dẹt lệch nhau, xanh trầm ngả xám
let hc = 11; const rc = () => ((hc = (hc * 16807) % 2147483647) / 2147483647);
function thong(G, B, x, z, cao) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const ng = (rc() - 0.5) * 0.12, ng2 = (rc() - 0.5) * 0.12;
  const than = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, cao * 0.82, 7), B.mat('#5f3f2a', null)); than.position.y = cao * 0.41; than.castShadow = true; g.add(than);
  const MAU = ['#465c46', '#4e6650', '#3f5640'];
  const so = 3 + Math.floor(rc() * 2);
  for (let i = 0; i < so; i++) {
    const r = cao * (0.17 + rc() * 0.08), y = cao * (0.62 + i * 0.11 + rc() * 0.04);
    const k = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), B.mat(MAU[i % 3], null));
    k.scale.set(1.15, 0.42, 1); k.position.set((rc() - 0.5) * cao * 0.16, y, (rc() - 0.5) * cao * 0.16); k.rotation.y = rc() * 6; k.castShadow = true; g.add(k);
    const canh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, r * 1.1, 4), B.mat('#5f3f2a', null)); canh.position.set(k.position.x / 2, y - 0.3, k.position.z / 2); canh.rotation.z = (rc() - 0.5) * 1.6; g.add(canh);
  }
  g.rotation.set(ng, rc() * 6, ng2); G.add(g);
}
// cụm 2–3 cây
function cumThong(G, B, x, z, cao) { const n = 2 + Math.floor(rc() * 2); for (let i = 0; i < n; i++) thong(G, B, x + (rc() - 0.5) * 7, z + (rc() - 0.5) * 7, cao * (0.8 + rc() * 0.35)); }
// bụi hoa cẩm tú cầu nhỏ
function buiHoa(G, B, x, z, mau) {
  const la = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), B.mat('#4d6a44', null)); la.scale.set(1.3, 0.7, 1.1); la.position.set(x, 0.5, z); la.castShadow = true; G.add(la);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), B.mat(mau[i % mau.length], null)); b.position.set(x + (rc() - 0.5) * 1.6, 0.85 + rc() * 0.3, z + (rc() - 0.5) * 1.3); G.add(b); }
}

// ======================= NHÀ THỜ CHÍNH TÒA ĐÀ LẠT =======================
export function nhaTho() {
  const B = Bo(), G = new THREE.Group();
  const TUONG = '#d8a283', VIEN = '#efe3d2', MAI = '#83503f', CHOP = '#8a9099', VANG = '#8f6c3c';   // màu dịu ~15% (góp ý 09/12): hồng đất, mái nâu trầm, gà đồng xỉn
  const SP = 0, ST = Math.PI, PX = Math.PI / 2, NX = -Math.PI / 2;   // góc mặt tường: +z, -z, +x, -x
  // --- thân giữa (gian chính) ---
  B.tuong(G, 11, 13, 24, TUONG, 0, 0, -9);
  B.hop(G, 11.6, 0.5, 24.4, B.mat(VIEN, null), 0, 12.6, -9);                       // gờ chân mái
  B.daiVom(G, 11.2, 24.2, 11.9, 0, -9, VIEN);
  B.maiHai(G, 'z', -5.5, 5.5, -21, 3, 13, 5.6, MAI, TUONG);
  // --- hai gian bên thấp, mái một dốc ---
  for (const s of [-1, 1]) {
    B.tuong(G, 4, 6.5, 24, TUONG, s * 7.5, 0, -9);
    B.da(G, 4.3, 1.6, 24.3, s * 7.5, 0, -9);
    B.tamMai(G, 'x', s * 9.9, 6.3, s * 5.5, 8.7, -21.4, 3.4, MAI);
    for (let z = -19; z <= 1; z += 4) {
      B.cuaVom(G, 1.4, 3.3, s * 9.52, 2.3, z, s > 0 ? PX : NX, { mau: true });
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
    B.cuaVom(G, 2.8, 6, s * 15.02, 3.2, 7.5, s > 0 ? PX : NX, { song: 2, mau: true });
    // cửa tròn trên hồi
    const tron = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.18, 8, 24), B.mat(VIEN, null)); tron.position.set(s * 15.1, 13.8, 7.5); tron.rotation.y = PX; G.add(tron);
    const kt = new THREE.Mesh(new THREE.CircleGeometry(1.05, 24), B.mat('#3c4a58', null, { bong: 60 })); kt.position.set(s * 15.05, 13.8, 7.5); kt.rotation.y = s > 0 ? PX : NX; G.add(kt);
    for (const z of [3, 12]) B.cuaVom(G, 1.6, 4.2, s * 12.3, 3, z + (z === 3 ? -0.02 : 0.02), z === 3 ? ST : SP, { mau: true });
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
    for (let k = 0; k < 5; k++) { const a = -PX + (k + 0.5) * Math.PI / 5; B.cuaVom(G, 1.2, 3.6, Math.sin(a) * 6.02, 3.4, 20 + Math.cos(a) * 6.02, a, { mau: true }); }
  }
  // --- tháp chuông (thon lại ~10% theo góp ý 09/12) ---
  const TZ = -25, H1 = 36, HW = 3.6;                  // HW: nửa bề ngang thân tháp
  B.tuong(G, HW * 2, H1, HW * 2, TUONG, 0, 0, TZ);
  // trụ góc nổi, chân đá
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.tuong(G, 1.35, 21, 1.35, TUONG, sx * (HW - 0.05), 0, TZ + sz * (HW - 0.05));
    B.tuong(G, 1.1, H1 - 21 + 0.4, 1.1, TUONG, sx * (HW - 0.1), 21, TZ + sz * (HW - 0.1));
    B.da(G, 1.6, 2.4, 1.6, sx * (HW - 0.05), 0, TZ + sz * (HW - 0.05));
    B.hop(G, 0.8, 1.4, 0.8, B.mat(VIEN, null), sx * (HW - 0.1), H1 + 0.8, TZ + sz * (HW - 0.1));
    const ch = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 4), B.mat(CHOP, null)); ch.position.set(sx * (HW - 0.1), H1 + 2.9, TZ + sz * (HW - 0.1)); ch.rotation.y = Math.PI / 4; ch.castShadow = true; G.add(ch);
  }
  // cổng vòm Roman ba mặt dưới chân tháp: lòng cổng sâu, 3 lớp vòm lùi dần (archivolt), cột nhỏ hai bên
  for (const [x, z, q] of [[0, TZ - HW - 0.02, ST], [-HW - 0.02, TZ, NX], [HW + 0.02, TZ, PX]]) {
    const gc = new THREE.Group(); gc.position.set(x, 0.3, z); gc.rotation.y = q; G.add(gc);
    const long = new THREE.Mesh(new THREE.ShapeGeometry(B.hinhVom(3.2, 7.0)), B.mat('#2e2520', null)); long.position.z = 0.03; gc.add(long);
    for (let l = 0; l < 3; l++) {
      const w = 3.2 + l * 0.7, d = 0.3 + l * 0.32;      // lớp ngoài nổi nhiều nhất, lùi dần vào lòng cổng
      const sh = B.hinhVom(w + 0.7, 7.0 + l * 0.35 + 0.35); sh.holes.push(B.hinhVom(w, 7.0 + l * 0.35));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 18 }), B.mat(l === 1 ? VIEN : TUONG, l === 1 ? null : 'vua'));
      m.position.z = 0; m.castShadow = true; m.receiveShadow = true; gc.add(m);
    }
    for (const sx of [-1, 1]) {
      const cot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 5.0, 10), B.mat(VIEN, null)); cot.position.set(sx * 1.9, 2.5, 0.35); cot.castShadow = true; gc.add(cot);
      const dau = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.6), B.mat(VIEN, null)); dau.position.set(sx * 1.9, 5.15, 0.35); gc.add(dau);
    }
  }
  B.hop(G, 2.4, 4.0, 0.12, B.matLap('#ffffff', 'go', 1, 1), 0, 0.3, TZ - HW - 0.1);                             // cửa gỗ trong lòng cổng
  // gờ ngang + dải vòm nhỏ dưới gờ
  for (const y of [9.4, 20.8, 28.2]) { B.hop(G, HW * 2 + 0.6, 0.55, HW * 2 + 0.6, B.mat(VIEN, null), 0, y, TZ); B.daiVom(G, HW * 2 + 0.2, HW * 2 + 0.2, y - 0.7, 0, TZ, VIEN); }
  B.hop(G, HW * 2 + 1.4, 0.9, HW * 2 + 1.4, B.mat(VIEN, null), 0, H1, TZ);
  B.daiVom(G, HW * 2 + 0.3, HW * 2 + 0.3, H1 - 0.7, 0, TZ, VIEN);
  // khe cửa hẹp dài, tầng chuông có nan chớp
  for (const [x, z, q, ux, uz] of [[0, TZ - HW - 0.02, ST, 1, 0], [-HW - 0.02, TZ, NX, 0, 1], [HW + 0.02, TZ, PX, 0, 1], [0, TZ + HW + 0.02, SP, 1, 0]]) {
    for (const d of (q === ST ? [-1.7, 1.7] : [-1.2, 0, 1.2])) B.cuaVom(G, 0.45, 7.6, x + ux * d, 11.4, z + uz * d, q, { song: 0, vien: VIEN, sau: 0.3 });
    for (const d of [-1.35, 0, 1.35]) B.cuaVom(G, 0.85, 5.2, x + ux * d, 29.4, z + uz * d, q, { chop: true, song: 0, vien: VIEN, kinh: '#2b2622', toi: true, sau: 0.35 });
    for (const d of [-1.2, 0, 1.2]) B.cuaVom(G, 0.4, 4.0, x + ux * d, 22.6, z + uz * d, q, { song: 0, vien: VIEN, sau: 0.3 });
  }
  // chữ thập nổi mặt trước, gọn hơn (góp ý 09/12)
  B.hop(G, 0.7, 5.6, 0.32, B.mat(VIEN, null), 0, 12.8, TZ - HW - 0.12);
  B.hop(G, 2.6, 0.7, 0.32, B.mat(VIEN, null), 0, 16.6, TZ - HW - 0.12);
  // chóp tháp 4 mặt lợp xám + 4 đĩa trang trí (có trong ảnh thật) + trục, thanh chỉ hướng gió, con gà đồng
  const chop = new THREE.Mesh(new THREE.ConeGeometry(4.2, 11.6, 4, 6), B.matLap(CHOP, 'ngoi', 6, 7)); chop.position.set(0, H1 + 0.9 + 5.8, TZ); chop.rotation.y = Math.PI / 4; chop.castShadow = true; G.add(chop);
  for (const [x, z] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const dv = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 20), B.mat('#c9a24a', null, { bong: 60, sp: 0x776644 })); dv.position.set(x * 2.42, H1 + 3.4, TZ + z * 2.42);
    dv.rotation.x = z ? Math.PI / 2 - 0.36 * z : 0; dv.rotation.z = x ? -(Math.PI / 2 - 0.36) * x : 0; G.add(dv);
  }
  const DINH = H1 + 0.9 + 11.6;
  const truc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.8, 6), B.mat('#3a3a3a', null)); truc.position.set(0, DINH + 1.3, TZ); G.add(truc);
  B.hop(G, 2.0, 0.08, 0.08, B.mat('#3a3a3a', null), 0, DINH + 1.6, TZ); B.hop(G, 0.08, 0.08, 2.0, B.mat('#3a3a3a', null), 0, DINH + 1.6, TZ);   // thanh chỉ hướng gió
  {
    // con gà nhìn nghiêng: đuôi cong vồng, mào, mỏ, yếm — mỏng như lá đồng
    const ga = new THREE.Shape([[-0.8, 0.3], [-0.95, 0.9], [-0.75, 1.45], [-0.6, 1.0], [-0.45, 1.35], [-0.32, 0.85], [-0.15, 0.62], [0.2, 0.66], [0.33, 0.95], [0.38, 1.2],
      [0.42, 1.38], [0.52, 1.3], [0.58, 1.42], [0.65, 1.3], [0.72, 1.22], [0.92, 1.12], [0.72, 1.06], [0.66, 0.9], [0.56, 0.78], [0.5, 0.45], [0.3, 0.22], [0.1, 0.16],
      [0.12, 0], [0.02, 0], [-0.04, 0.16], [-0.42, 0.2]].map((p) => new THREE.Vector2(p[0] * 1.2, p[1] * 1.2)));
    const gg = new THREE.ExtrudeGeometry(ga, { depth: 0.06, bevelEnabled: false }); gg.translate(0, 0, -0.03);
    const m = new THREE.Mesh(gg, B.mat(VANG, null, { bong: 40, sp: 0x554433 })); m.position.set(0, DINH + 2.6, TZ); m.castShadow = true; G.add(m);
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
  // bậc tam cấp đá xám xanh, mở rộng hai bên (góp ý 09/12)
  for (let i = 0; i < 5; i++) B.da(G, 15 - i * 0.9, 0.3 * (i + 1), 1.2, 0, 0, TZ - HW - 4.2 + i * 0.85, '#8e948f');
  for (const s of [-1, 1]) {
    // tường đá thấp lượn dọc lối lên (có trong ảnh thật), dày hơn, mặt trên lát đá sáng
    const sh = new THREE.Shape(); sh.absarc(0, 0, 7.2, 0, Math.PI / 2, false); sh.absarc(0, 0, 6.4, Math.PI / 2, 0, true);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 1, curveSegments: 20 }); g.rotateX(-Math.PI / 2);
    const m = B.dat(G, new THREE.Mesh(g, B.matLap('#8a857c', 'da', 0.45, 0.45)), s * 7.4, 0, TZ - 2.0);
    m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI; m.scale.set(1, 1, 1);
  }
  de(G, B, 44, 15, 12, TZ - 12.5);
  for (const [x, z, c] of [[-24, -27, 17], [27, -22, 15], [-31, 10, 16], [24, 26, 18], [-14, 33, 14]]) cumThong(G, B, x, z, c);
  for (const [x, z, m] of [[-9.5, -31, ['#7d86c4', '#9aa3d8']], [9.5, -31, ['#d9a3b8', '#c58aa6']], [-11, -24, ['#8f9bd0', '#b5a2d6']], [11, -24, ['#e0b3c4', '#b78fb0']]]) buiHoa(G, B, x, z, m);
  G.userData.kinhMau = B.KM;
  G.userData = { ...G.userData, ten: 'Nhà thờ Chính tòa Đà Lạt', tam: new THREE.Vector3(0, 17, -6), xa: 128, phu: 'Khánh thành 1942 · tháp cao 47 m',
    ghi: 'Mô hình dựng lại, tỉ lệ gần đúng: khung nhà theo OpenStreetMap, tháp cao 47 m theo vi.wikipedia, dáng và màu theo ảnh thật của Anh Khoa (CC BY-SA 2.0, Wikimedia Commons). Mặt sau và mái là phỏng đoán.' };
  return G;
}

// ======================= GA ĐÀ LẠT =======================
// Kích thước theo vi.wikipedia (Ga Đà Lạt): dài 66,5 m, ngang 11,4 m, cao 11 m; nhà ga mở thầu 11/1936, khánh thành 11/1938 (báo xưa, soat_nam_lech.md). Hướng theo OSM way 263418648.
export function gaDaLat() {
  const B = Bo(), G = new THREE.Group();
  const VANG = '#d9b966', DO = '#7a3631', TRANG = '#f1ede3', MAI = '#74503f', COT = '#7e322d';   // dịu ~15% (góp ý 09/12)
  const ST = Math.PI;
  const D0 = -5.7, D1 = 5.7;                          // sâu 11,4 m
  const HG = 7.0, CAO = 4.2;                          // tường khối giữa tới 7 m, hồi nhọn thêm 4,2 m → đỉnh ~11,2 m
  // --- khối giữa ---
  B.tuong(G, 21, HG, D1 - D0, VANG, 0, 0, 0);
  B.hop(G, 21.1, 0.9, D1 - D0 + 0.1, B.mat(DO, null), 0, 0, 0);                                     // chân tường đỏ sẫm
  B.maiBon(G, -10.5, 10.5, D0, D1, HG, 4.3, MAI, 0.6);                                              // mái chính phía sau ba hồi (nóc ngang đỉnh hồi)
  for (let k = -1; k <= 1; k++) {
    const x = k * 7, W2 = 3.3;
    // mái hồi: chạy từ mặt tiền vào nhập với mái chính
    B.maiHai(G, 'z', x - W2, x + W2, D0, -0.4, HG, CAO, MAI, VANG, 0.35);
    // viền đỏ sẫm theo hai cạnh hồi + diềm gỗ sẫm dưới mép mái + hai mép đứng
    const goc = Math.atan2(CAO, W2), dai = Math.hypot(W2, CAO);
    for (const sd of [-1, 1]) {
      const v = B.hop(G, dai - 0.5, 0.34, 0.28, B.mat(DO, null), x + sd * W2 / 2, HG + CAO / 2 - 0.45, D0 - 0.18); v.rotation.z = -sd * goc;
      const dg = B.hop(G, dai - 0.3, 0.22, 0.4, B.mat('#4e3426', null), x + sd * W2 / 2, HG + CAO / 2 - 0.2, D0 - 0.45); dg.rotation.z = -sd * goc;
      B.hop(G, 0.32, HG - 3.9, 0.28, B.mat(DO, null), x + sd * (W2 - 0.1), 3.9, D0 - 0.12);
    }
    B.hop(G, W2 * 2 + 0.3, 0.38, 0.7, B.mat(TRANG, null), x, HG - 0.15, D0 - 0.2);                 // gờ trắng chân hồi
    // khung kính lưới lớn: phần lớn kính trắng xám, hàng dưới ô giữa có kính màu (như ảnh)
    const giua = k === 0;
    B.cuaLuoi(G, giua ? 3.7 : 3.4, 2.7, 4, 4, x, 4.15, D0 - 0.06, ST, (i, j) => {
      if (j === 0 && (i === 1 || i === 2)) return giua ? (i === 1 ? '#d2ad45' : '#a8473d') : '#d2ad45';
      if (giua && j === 1 && (i === 1 || i === 2)) return '#3d6a92';
      return (i + j + k) % 3 ? '#9aa8ae' : '#8494a0';
    });
    if (giua) {
      // biển chữ DALAT trên khung kính giữa
      const c = document.createElement('canvas'); c.width = 256; c.height = 48; const g = c.getContext('2d');
      g.fillStyle = '#f3efe4'; g.fillRect(0, 0, 256, 48); g.fillStyle = DO; g.font = 'bold 36px Georgia, serif'; g.textAlign = 'center'; g.fillText('DALAT', 128, 37);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const bien = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.62), new THREE.MeshLambertMaterial({ map: t })); bien.position.set(x, 6.3, D0 - 0.34); bien.rotation.y = ST; G.add(bien);
      // đồng hồ lớn: viền sẫm, số La Mã, hai kim
      const dc = document.createElement('canvas'); dc.width = dc.height = 256; const d = dc.getContext('2d');
      d.fillStyle = '#fbf7ea'; d.beginPath(); d.arc(128, 128, 124, 0, 7); d.fill(); d.strokeStyle = '#2a2420'; d.lineWidth = 10; d.stroke();
      d.fillStyle = '#2a2420'; d.font = 'bold 30px Georgia, serif'; d.textAlign = 'center'; d.textBaseline = 'middle';
      const SO = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      for (let h = 0; h < 12; h++) { const a = h * Math.PI / 6; d.save(); d.translate(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); d.fillText(SO[h], 0, 0); d.restore(); }
      d.lineCap = 'round'; d.lineWidth = 9; d.beginPath(); d.moveTo(128, 128); d.lineTo(128 + 50, 128 - 22); d.stroke();
      d.lineWidth = 6; d.beginPath(); d.moveTo(128, 128); d.lineTo(128 - 8, 128 - 82); d.stroke(); d.beginPath(); d.arc(128, 128, 9, 0, 7); d.fill();
      const dt = new THREE.CanvasTexture(dc); dt.colorSpace = THREE.SRGBColorSpace;
      const dh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.25, 40), [B.mat('#2a2420', null), new THREE.MeshLambertMaterial({ map: dt }), B.mat('#2a2420', null)]);
      dh.rotation.set(Math.PI / 2, 0, Math.PI); dh.position.set(x, HG + 1.55, D0 - 0.32); G.add(dh);
    } else {
      const den = B.hop(G, 1.2, 0.26, 0.5, B.mat(TRANG, null), x - k * 2.6, 5.3, D0 - 0.3); den.castShadow = true;   // đèn tường
    }
  }
  // mặt sau khối giữa: cửa kính lưới ra sân ga
  for (let k = -1; k <= 1; k++) B.cuaLuoi(G, 3.4, 2.6, 4, 3, k * 7, 3.9, D1 + 0.06, 0, () => '#8494a0');
  // --- hai cánh: mỗi bên 22,75 m, tường thấp, dải cửa kính nhỏ dưới mái, mái bốn mái nâu ---
  const CW = 22.75;
  for (const sd of [-1, 1]) {
    const cx = sd * (10.5 + CW / 2);
    B.tuong(G, CW, 3.9, D1 - D0, VANG, cx, 0, 0);
    B.hop(G, CW + 0.05, 0.9, D1 - D0 + 0.05, B.mat(DO, null), cx, 0, 0);
    B.tuong(G, CW - 0.8, 1.3, D1 - D0 - 0.8, TRANG, cx, 3.9, 0);                                   // dải cửa sổ dưới mái (lùi vào)
    for (let i = 0; i < 15; i++) for (const z of [D0 + 0.38, D1 - 0.38]) B.hop(G, 0.95, 0.8, 0.06, B.mat('#4f6070', null, { bong: 50 }), cx - CW / 2 + 1.3 + i * 1.45, 4.15, z + (z < 0 ? -0.03 : 0.03));
    B.maiBon(G, cx - CW / 2, cx + CW / 2, D0, D1, 5.2, 3.4, MAI, 0.9);
    for (let i = 0; i < 5; i++) {
      const x = cx - CW / 2 + 2.3 + i * 4.5;
      if ((i + (sd > 0 ? 1 : 0)) % 2 === 0) B.hop(G, 2.4, 2.9, 0.14, B.matLap('#ffffff', 'go', 1, 1), x, 0.15, D0 - 0.05);
      else { B.hop(G, 2.3, 1.6, 0.12, B.mat('#4f6070', null, { bong: 50 }), x, 1.3, D0 - 0.05); B.hop(G, 2.6, 0.18, 0.35, B.mat(TRANG, null), x, 1.15, D0 - 0.12); }
      B.hop(G, 0.5, 3.0, 0.3, B.matLap(VANG, 'vua', 1, 1), x + 2.25, 0.9, D0 - 0.12);
      B.hop(G, 2.3, 2.8, 0.14, B.matLap('#ffffff', 'go', 1, 1), x, 0.15, D1 + 0.05);
    }
  }
  for (const x of [-7, 0, 7]) B.hop(G, 3.0, 3.0, 0.14, B.matLap('#ffffff', 'go', 1, 1), x, 0.2, D0 - 0.05);
  // --- ô văng trắng dọc mặt tiền (nối liền với hai hiên cong) ---
  const LV = 10.5 * 2 + CW * 2;
  B.hop(G, LV, 0.35, 2.8, B.mat(TRANG, null), 0, 3.55, D0 - 1.4);
  B.hop(G, LV, 0.7, 0.22, B.mat(TRANG, null), 0, 3.3, D0 - 2.8);
  B.hop(G, LV, 0.12, 2.8, B.matLap(MAI, 'ngoi', 35, 2), 0, 3.9, D0 - 1.4);
  // --- hai hiên cong mảnh hơn, mái ngói thấp, trên cột đỏ ---
  for (const sd of [-1, 1]) {
    const cx = sd * 7.2, cz = D0 - 2.8, R = 4.0;
    B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.55, 40, 1, false, Math.PI / 2, Math.PI), B.mat(TRANG, null)), cx, 3.6, cz);
    B.dat(G, new THREE.Mesh(new THREE.ConeGeometry(R + 0.2, 0.75, 40, 1, false, Math.PI / 2, Math.PI), B.matLap(MAI, 'ngoi', 10, 2)), cx, 3.9 + 0.37, cz);
    B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(R + 0.25, R + 0.25, 0.16, 40, 1, false, Math.PI / 2, Math.PI), B.mat(TRANG, null)), cx, 3.92, cz);
    for (const dx of [-2.3, 2.3]) {
      B.dat(G, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 3.35, 16), B.mat(COT, null)), cx + dx, 1.67, cz - 2.6);
      B.da(G, 1.3, 0.55, 1.3, cx + dx, 0, cz - 2.6, '#a8a298');
    }
  }
  // --- sân ke ga lát gạch dọc đường ray phía sau + bảng tên ga ---
  B.hop(G, 62, 0.55, 4.2, B.matLap('#cfc8ba', 'gach', 20, 1.4), 0, 0, D1 + 2.1);
  B.hop(G, 62, 0.06, 0.3, B.mat('#f1ede3', null), 0, 0.55, D1 + 4.05);
  for (const x of [-9, 9]) {
    for (const dx of [-1.1, 1.1]) B.hop(G, 0.12, 2.4, 0.12, B.mat('#4a4a4a', null), x + dx, 0.55, D1 + 3.2);
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#f3efe4'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#2a2420'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 58);
    g.fillStyle = '#2a2420'; g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('ĐÀ LẠT', 128, 45);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.08), [B.mat('#2a2420', null), B.mat('#2a2420', null), B.mat('#2a2420', null), B.mat('#2a2420', null), new THREE.MeshLambertMaterial({ map: t }), new THREE.MeshLambertMaterial({ map: t })]);
    b.position.set(x, 2.75, D1 + 3.2); b.castShadow = true; G.add(b);
  }
  // đường ray (cắt theo đĩa đế)
  const ray = new THREE.Group(); G.add(ray);
  for (const z of [D1 + 6.2, D1 + 7.7]) B.hop(ray, 92, 0.2, 0.14, B.mat('#5a5552', null, { bong: 60, sp: 0x888888 }), 0, 0.15, z);
  for (let x = -44; x <= 44; x += 1.3) B.hop(ray, 0.3, 0.12, 2.6, B.mat('#5b4230', null), x, 0.02, D1 + 6.95);
  ray.children.forEach((m) => { if (Math.hypot(m.position.x, m.position.z) > 45.5 && m.geometry.parameters.width < 1) m.visible = false; });
  ray.children.slice(0, 2).forEach((m) => { const L = 2 * Math.sqrt(45.5 ** 2 - m.position.z ** 2); m.scale.x = L / 92; });
  // --- sân lát đá trước ga, cây ---
  de(G, B, 46, 56, 16, -15);
  for (const [x, z, c] of [[-39, -12, 15], [38, -16, 14], [-32, 24, 15], [30, 25, 17], [-6, 34, 13]]) cumThong(G, B, x, z, c);
  for (const [x, z, m] of [[-12, -9.5, ['#d9a3b8', '#c58aa6']], [12, -9.5, ['#7d86c4', '#9aa3d8']]]) buiHoa(G, B, x, z, m);
  G.userData = { ten: 'Ga Đà Lạt', tam: new THREE.Vector3(0, 5, -1), xa: 98, phu: 'Xây 1936–1938 · ba mái nhọn như núi Lang Biang',
    ghi: 'Mô hình dựng lại, tỉ lệ gần đúng. Kích thước (dài 66,5 m, ngang 11,4 m, cao 11 m) theo vi.wikipedia; năm xây theo báo xưa (mở thầu 11/1936, khánh thành 11/1938); hướng nhà theo OpenStreetMap; dáng và màu theo ảnh thật của Anh Khoa (CC BY-SA 2.0, Wikimedia Commons). Mặt sau và mái là phỏng đoán.' };
  return G;
}
