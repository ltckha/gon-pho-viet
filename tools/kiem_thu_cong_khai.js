// Kiểm bản công khai (dist): mở đủ các trang nơi trên khung điện thoại, đo tràn ngang, không gọi trang ngoài, sa bàn chịu được rớt mạng / chụm ngón / chạm sớm.
// Chạy: python3 tools/xuat_cf.py dist && (cd dist && python3 -m http.server 8766 &) ; node tools/kiem_thu_cong_khai.js [địa chỉ]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const G = (process.argv[2] || 'http://localhost:8766').replace(/\/$/, ''), nha = new URL(G).host;
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../ban_do_da_lat/hien_nay/du_lieu/places_now.json')));
const ds = (D.pho || D.noi || Object.values(D).find((v) => Array.isArray(v) && v[0] && v[0].slug)).map((x) => x.slug);
(async () => {
  const hong = [], ngoai = new Set(), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const moi = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage();
    p.on('pageerror', (e) => hong.push('lỗi trang: ' + e.message));
    p.on('request', (r) => { const u = new URL(r.url()); if (/^http/.test(u.protocol) && u.host !== nha && u.host !== 'static.cloudflareinsights.com') ngoai.add(u.host); });
    p.on('response', (r) => { if (r.status() >= 400) hong.push(r.status() + ' ' + r.url()); });
    return p;
  };
  const trangNoi = async (nhom) => {
    const p = await moi();
    for (const s of nhom) {
      await p.goto(G + '/#pho-' + s); await p.waitForFunction(() => !document.getElementById('sheet').hidden && document.getElementById('sheetBody').textContent.length > 50, null, { timeout: 15000 }).catch(() => hong.push(s + ': không mở'));
      await p.waitForTimeout(350);
      const w = await p.evaluate(() => { const e = document.getElementById('sheet'); return e.scrollWidth - e.clientWidth; });
      if (w > 1) hong.push(s + ': tràn ngang ' + w);
    }
    if (!(await p.evaluate(() => [...document.fonts].some((f) => f.status === 'loaded')))) hong.push('phông chưa nạp');
  };
  const banPhim = async () => {
    const p = await moi(); await p.goto(G + '/#da-lat-1963'); await p.waitForTimeout(4000);
    const kh = () => p.evaluate(() => [...document.querySelectorAll('#svg g[transform]')].map((g) => g.getAttribute('transform')).find((t) => /^translate.*scale/.test(t)));
    const goc = await kh(); await p.evaluate(() => document.getElementById('zin').click()); await p.waitForTimeout(500);
    const t0 = await kh(); if (!t0 || t0 === goc) hong.push('nút + không phóng');
    await p.setViewportSize({ width: 390, height: 480 }); await p.waitForTimeout(500);
    if (t0 !== await kh()) hong.push('bàn phím bật lên làm bản đồ nhảy');
    await p.setViewportSize({ width: 844, height: 390 }); for (let i = 0; i < 30 && t0 === await kh(); i++) await p.waitForTimeout(100);   // thường 0,2 giây; máy thử nặng thì lâu hơn
    if (t0 === await kh()) hong.push('xoay ngang mà bản đồ không căn lại');
  };
  const san = (p) => p.waitForFunction(() => document.body.dataset.san === '1', null, { timeout: 60000 });
  const saBan = async () => {
    const p = await moi(); await p.goto(G + '/ban_do_da_lat/1963/3d/'); await san(p);
    await p.evaluate(() => { const c = document.querySelector('canvas'); c.setPointerCapture = c.releasePointerCapture = () => {}; window.__f = (t, id, pr, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, isPrimary: pr, pointerType: 'touch', clientX: x, clientY: y, bubbles: true })); __f('pointerdown', 1, true, 200, 400); __f('pointerup', 1, true, 200, 400); });
    await p.waitForTimeout(3500);
    const cao = await p.evaluate(() => window.__canh.camera.position.y); if (cao > 12000) hong.push('chạm sớm: kẹt trên cao ' + Math.round(cao));
    const n = await p.evaluate(() => { document.querySelector('#the').hidden = true; const n = Object.values(window.__canh.BY).find((n) => n.sx > 40 && n.sx < 280 && n.sy > 150 && n.sy < 750); if (!n) return null; __f('pointerdown', 1, true, n.sx, n.sy); __f('pointerdown', 2, false, n.sx + 60, n.sy); __f('pointerup', 2, false, n.sx + 60, n.sy); __f('pointerup', 1, true, n.sx, n.sy); const chum = !document.querySelector('#the').hidden; __f('pointerdown', 1, true, n.sx, n.sy); __f('pointerup', 1, true, n.sx, n.sy); return { chum, bam: !document.querySelector('#the').hidden }; });
    if (!n) hong.push('không thấy nơi nào để thử bấm'); else { if (n.chum) hong.push('chụm hai ngón bị tính là bấm'); if (!n.bam) hong.push('bấm một ngón không mở thẻ'); }
    console.log('chạm sớm: máy quay về cao ' + Math.round(cao) + ' · chụm / bấm ' + JSON.stringify(n));
  };
  const rotMang = async () => {
    const p = await moi(), dem = {}; await p.route(/\/3d\/o2?\//, (r) => { const u = r.request().url(); dem[u] = (dem[u] || 0) + 1; r.abort(); });
    await p.goto(G + '/ban_do_da_lat/1963/3d/?bay=ho_xuan_huong'); await san(p); await p.waitForTimeout(12000);
    const m = Math.max(0, ...Object.values(dem)); console.log('rớt mạng: ' + Object.keys(dem).length + ' ô, mỗi ô gọi nhiều nhất ' + m + ' lần trong ~12 giây');
    if (!m) hong.push('phép thử rớt mạng không gọi ô nào'); if (m > 3) hong.push('ô nét thử lại dồn dập');
    if (!Object.keys(dem).every((u) => /\?v=/.test(u))) hong.push('ảnh sa bàn thiếu số bản');
  };
  const g = [0, 1, 2].map((k) => ds.filter((_, i) => i % 3 === k));
  await Promise.all([...g.map(trangNoi), banPhim(), (async () => { await saBan(); await rotMang(); })()].map((x) => x.catch((e) => hong.push(String(e).slice(0, 300)))));
  console.log(ds.length + ' trang nơi');
  if (ngoai.size) hong.push('gọi trang ngoài: ' + [...ngoai]);
  await b.close(); console.log(hong.length ? 'HỎNG:\n' + [...new Set(hong)].join('\n') : 'Ổn bản công khai'); process.exit(hong.length ? 1 : 0);
})();
