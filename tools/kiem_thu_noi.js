// Kiểm trang riêng từng nơi (/noi/), /xua-nay/, thanh kéo, nút "Quanh tôi" trên bản công khai.
// Chạy: python3 tools/xuat_cf.py dist && (cd dist && python3 -m http.server 8766 &) ; node tools/kiem_thu_noi.js [địa chỉ] [thư mục ảnh]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), cp = require('child_process');
const G = (process.argv[2] || 'http://localhost:8766').replace(/\/$/, ''), ANH = process.argv[3], R = path.join(__dirname, '..');
const ds = JSON.parse(fs.readFileSync(R + '/ban_do_da_lat/hien_nay/du_lieu/places_now.json')).pho.map((p) => p.slug), hong = [];
// 1) hàm lọc giọng dẫn đoàn bên Python phải ra y hệt app.js
{
  const js = fs.readFileSync(R + '/app.js', 'utf8'), ham = (t) => { const i = js.indexOf('  function ' + t + '('); return js.slice(i, js.indexOf('\n  }\n', i) + 4); };
  const f = new Function(ham('giongWeb') + ham('thanWeb') + 'return [giongWeb, thanWeb]')();
  const k = JSON.parse(fs.readFileSync(R + '/ban_do_da_lat/chuyen_xua/stories_old_photos.json')).noi.flatMap((n) => [n.chuyen_ke, ...(n.chuyen_them || [])]).filter(Boolean);
  const vao = k.map((x) => [x.cau_mo || '', x.bai_ke]), py = JSON.parse(cp.execFileSync('python3', ['-c', 'import sys,json;sys.path.insert(0,"tools");import trang_noi as t;print(json.dumps([[t.giong_web(a),t.than_web(b)] for a,b in json.load(sys.stdin)]))'], { cwd: R, input: JSON.stringify(vao), maxBuffer: 1e8 }));
  let lech = 0; vao.forEach((v, i) => { if (f[0](v[0]) !== py[i][0] || f[1](v[1]) !== py[i][1]) { if (!lech++) hong.push('lọc giọng lệch: ' + JSON.stringify([f[0](v[0]), py[i][0]])); } });
  console.log('lọc giọng: ' + vao.length + ' chuyện, lệch ' + lech);
}
(async () => {
  const b = await chromium.launch();
  const moi = async (o = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...o }), p = await c.newPage();
    p.on('pageerror', (e) => hong.push('lỗi trang: ' + e.message)); p.on('response', (r) => { if (r.status() >= 400) hong.push(r.status() + ' ' + r.url()); }); return p; };
  const chup = (p, t) => ANH && p.screenshot({ path: ANH + '/noi_' + t + '.png' });
  const trang = async (nhom) => { const p = await moi(); for (const u of nhom) {
    await p.goto(G + u); const r = await p.evaluate(() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); const m = (q) => document.querySelector(q)?.content; return { w: document.documentElement.scrollWidth - innerWidth, og: m('meta[property="og:image"]'), t: document.title, ta: m('meta[name=description]'), h1: document.querySelectorAll('h1').length, lk: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')), im: [...document.images].map((i) => i.getAttribute('src')), bc: /bà con (mình )?ơi/i.test(document.body.textContent) }; });
    if (r.w > 1) hong.push(u + ': tràn ngang ' + r.w); if (r.h1 !== 1 || !r.t || !r.ta || r.ta.length > 160) hong.push(u + ': thiếu tiêu đề / mô tả'); if (r.bc) hong.push(u + ': còn giọng dẫn đoàn');
    for (const x of [new URL(r.og).pathname, ...r.lk.map((x) => x.split('#')[0]), ...r.im]) can.add(x);
  } };
  const can = new Set(), U = ['/noi/', '/xua-nay/', '/404.html', ...ds.map((s) => '/noi/' + s + '/')];
  const keo = async () => { const p = await moi(); await p.goto(G + '/xua-nay/'); await p.waitForTimeout(800); await chup(p, 'xua_nay'); const k = p.locator('.xn-khung').first(), h = await k.boundingBox();
    await p.mouse.move(h.x + h.width / 2, h.y + 80); await p.mouse.down(); await p.mouse.move(h.x + h.width * .85, h.y + 80, { steps: 5 }); await p.mouse.up();
    const v = parseFloat(await k.evaluate((e) => e.style.getPropertyValue('--v'))); if (!(v > 70)) hong.push('thanh kéo không chạy: ' + v); console.log('kéo tới ' + v + '%');
    await p.goto(G + '/noi/ga-da-lat/'); await p.waitForTimeout(600); await chup(p, 'ga'); await p.goto(G + '/noi/khu-hoa-binh/'); const t = p.locator('.xn'); await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); await chup(p, 'khu_hoa_binh');
    await p.locator('.chinh').click(); await p.waitForFunction(() => document.querySelector('#sheetBody .xn'), null, { timeout: 15000 }).catch(() => hong.push('trang trong bản đồ không có thanh kéo')); };
  const quanh = async (ten, o, mong) => { const p = await moi(o); await p.goto(G + '/'); await p.waitForFunction(() => !document.getElementById('quanhBtn').hidden); await p.waitForTimeout(900); if (ten === 'cho') await chup(p, 'nut_quanh');
    await p.locator('#quanhBtn').click(); await p.waitForSelector('.quanh-ds li', { timeout: 15000 }).catch(() => {}); const t = await p.evaluate(() => document.getElementById('sheetBody').textContent), ds = await p.$$eval('.quanh-ds li', (l) => l.map((x) => x.textContent)); await chup(p, 'quanh_' + ten);
    if (ds.length !== 12 || !mong.test(t)) hong.push('Quanh tôi (' + ten + '): ' + ds.length + ' · ' + t.slice(0, 160)); console.log('Quanh tôi ' + ten + ': ' + ds.slice(0, 4).join(' | '));
    const dn = p.locator('.quanh-ds [data-dn]').first(); if (await dn.count()) { await dn.click(); await p.waitForTimeout(700); await p.locator('.mini', { hasText: 'Quanh đây' }).click(); await p.waitForTimeout(300); if (await p.locator('.quanh-ds li').count() !== 12) hong.push('nút quay lại danh sách hỏng'); }
    await p.locator('#close').click(); await p.waitForTimeout(500); await chup(p, 'cham_' + ten); if (o.permissions && ten !== 'xa' && !(await p.locator('.toi-cham').count())) hong.push('không có chấm chỗ đứng'); };
  const vt = (latitude, longitude) => ({ geolocation: { latitude, longitude, accuracy: 40 }, permissions: ['geolocation'] });
  await Promise.all([...[0, 1, 2].map((k) => trang(U.filter((_, i) => i % 3 === k))), keo(), quanh('cho', vt(11.9422, 108.4554), /Quanh chỗ mình đứng[\s\S]*Ga Đà Lạt/), quanh('xa', vt(10.776, 106.7), /cách Đà Lạt khoảng/), quanh('chan', {}, /chưa được phép/)].map((x) => x.catch((e) => hong.push(String(e).slice(0, 300)))));
  const hang = [...can], doi = async () => { for (let u; (u = hang.pop());) { const g = () => fetch(G + u, { method: 'HEAD' }); const r = await g().catch(g); if (!r.ok) hong.push(r.status + ' ' + u); } };   // 6 luồng: máy chủ thử chịu không nổi mấy trăm lệnh một lúc
  await Promise.all([1, 2, 3, 4, 5, 6].map(doi));
  const sm = await (await fetch(G + '/sitemap.xml')).text(); if ((sm.match(/<loc>/g) || []).length !== ds.length + 4) hong.push('sitemap thiếu'); const h = await (await fetch(G + '/')).text(); if (!/og:image/.test(h)) hong.push('trang chủ thiếu hình xem trước');
  await b.close(); console.log(U.length + ' trang, ' + can.size + ' liên kết trong nhà'); console.log(hong.length ? 'HỎNG:\n' + [...new Set(hong)].join('\n') : 'Ổn trang nơi'); process.exit(hong.length ? 1 : 0);
})();
