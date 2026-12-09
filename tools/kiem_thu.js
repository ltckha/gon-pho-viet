// Kiểm thử Gọn Phố Việt trên khung điện thoại (iPhone 13) — đi hết các tầng, chụp màn hình, báo lỗi.
//
// Cách chạy (trong thư mục kho):
//   python3 -m http.server 8765 &        (mở trang ở máy)
//   node tools/kiem_thu.js <thư mục lưu ảnh>
// Cần Playwright (máy Claude đã có sẵn). Thoát mã 1 nếu có lỗi.
const { chromium, devices } = require('playwright');
const OUT = process.argv[2] || '.';
const URL = process.env.URL || 'http://localhost:8765/';

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ ...devices['iPhone 13'] });
  const errs = [];
  const fail = (m) => errs.push(m);
  p.on('pageerror', (e) => fail('Lỗi trang: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') fail('Lỗi console: ' + m.text()); });
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  const tapEl = async (loc) => { const x = await loc.boundingBox(); await p.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); await p.waitForTimeout(400); };
  const zoomOn = async (loc, n) => {
    for (let i = 0; i < n; i++) { const x = await loc.boundingBox(); await p.mouse.move(x.x + x.width / 2, x.y + x.height / 2); await p.mouse.wheel(0, -400); await p.waitForTimeout(120); }
  };

  // 1. Việt Nam
  await p.goto(URL); await p.waitForTimeout(1500);
  const nTinh = await p.locator('#land path.prov:not(.ngoai)').count();
  if (nTinh !== 34) fail(`Tầng Việt Nam có ${nTinh} tỉnh, phải là 34`);
  await shot('1_viet_nam');
  // kéo không được tính là bấm
  await p.mouse.move(200, 400); await p.mouse.down(); await p.mouse.move(260, 440, { steps: 5 }); await p.mouse.up();
  if (await p.isVisible('#sheet')) fail('Kéo bản đồ mà lại mở thẻ (phải là bấm mới mở)');
  await p.click('#zfit');
  await tapEl(p.locator('path.prov.open').first());
  if (!(await p.isVisible('#sheet'))) fail('Bấm Lâm Đồng không ra thẻ');
  await shot('2_the_lam_dong');

  // 2. Lâm Đồng
  await p.click('[data-go]'); await p.waitForTimeout(1500);
  const nXa = await p.locator('#land path.prov:not(.ctx):not(.ngoai)').count();
  if (nXa !== 124) fail(`Tầng Lâm Đồng có ${nXa} xã/phường, phải là 124`);
  await shot('3_lam_dong');
  await zoomOn(p.locator('path.prov.open').first(), 4);
  await tapEl(p.locator('path.prov.open').nth(1));
  await shot('4_the_phuong');

  // 3. Đường Đà Lạt
  const go = p.locator('[data-go="da-lat"]');
  if (await go.count()) { await go.click(); } else { fail('Thẻ phường không có nút xem đường'); await p.goto(URL + '#da-lat'); }
  await p.waitForTimeout(2500);
  const nPin = await p.locator('.pin-body').count();
  if (nPin < 6) fail(`Tầng đường có ${nPin} ghim phố, phải ≥ 6`);
  await shot('5_da_lat');
  await zoomOn(p.locator('.pin:not(.an)', { hasText: /Xuân Hương|Hoà Bình|Con Gà|Ga Đà Lạt|Chợ đêm/ }).first().locator('.pin-body'), 10);
  await p.waitForTimeout(300);
  await shot('6_da_lat_gan');
  const nName = await p.locator('text.road-name:not([hidden])').count();
  if (nName < 5) fail(`Phóng gần mà chỉ hiện ${nName} tên đường`);
  // 4. Trang phố
  // ghim chồng nhau thì lần bấm đầu chỉ phóng to cho tách ra; bấm lại tới khi trang phố mở (tối đa 6 lần)
  for (let k = 0; k < 6 && !(await p.isVisible('#sheet.full')); k++) await tapEl(p.locator('.pin:not(.an) .pin-body').first());
  if (!(await p.isVisible('#sheet.full'))) fail('Bấm ghim phố không ra trang phố');
  if (!/^#pho-/.test(await p.evaluate(() => location.hash))) fail('Trang phố không có địa chỉ riêng (#pho-…)');
  const phan = await p.locator('.phan > h3').allTextContents();
  for (const t of ['Địa lý', 'Lịch sử', 'Nay có gì']) if (!phan.some((x) => x.includes(t))) fail('Trang phố thiếu phần "' + t + '"');
  if ((await p.locator('.bd-list small, .quan-card .addr').filter({ hasText: /\d+\s+[A-ZĐ]/ }).count()) > 0) fail('Trang phố còn bày số nhà');
  const nPlace = phan.length;
  const imgOk = await p.evaluate(() => { const i = document.querySelector('.banner'); return i && i.complete && i.naturalWidth > 0; });
  if (!imgOk) fail('Tranh đầu phố không hiện');
  await shot('7_trang_pho');
  await p.locator('#sheet').evaluate((e) => e.scrollTo(0, e.scrollHeight)); await p.waitForTimeout(200);
  await shot('8_trang_pho_cuoi');
  const laDiem = (await p.locator('#sheetBody .o-bt span', { hasText: 'Đường tới' }).count()) > 0;   // nơi loại 'điểm' không tô đường
  await p.click('#seeMap'); await p.waitForTimeout(500);
  if (await p.isVisible('#sheet')) fail('Bấm "Xem cả phố trên bản đồ" mà trang không đóng');
  if (!laDiem && (await p.locator('#hl path').count()) < 1) fail('Không tô sáng đường của phố');
  await shot('9_pho_tren_ban_do');

  // 5. Mở thẳng link trang phố, rồi nút quay lại
  await p.goto(URL + '#pho-hoang-dieu'); await p.waitForTimeout(2500);
  if (!(await p.isVisible('#sheet.full'))) fail('Mở link #pho-hoang-dieu không ra trang phố');
  if ((await p.evaluate(() => { const s = document.querySelectorAll('#hl path'); return s.length; })) < 1) fail('Trang Ba Toa không tô sáng đường Hoàng Diệu');
  const nTen = await p.locator('.bd-list li').count();
  if ((await p.locator('#soDo').count()) && (await p.locator('.bd-cham').count()) < 1) fail('Bản đồ không có chấm mốc lâu đời nào');   // bản đồ phố đang tạm tắt (BAN_DO_PHO)
  await shot('10_ban_do_pho');
  await p.locator('.bd-list button').first().click(); await p.waitForTimeout(400);
  if (!(await p.isVisible('#quanCard'))) fail('Bấm mốc lâu đời không ra thẻ mốc');
  await p.click('#quanGo'); await p.waitForTimeout(600);
  if (await p.isVisible('#sheet')) fail('Bấm "Xem trên bản đồ thật" mà trang phố không đóng');
  await shot('11_quan_tren_ban_do');
  if (nTen < 1) fail('Trang Ba Toa không có mốc lâu đời');
  await p.goto(URL + '#lam-dong'); await p.waitForTimeout(1200);
  await p.goto(URL + '#pho-tran-phu'); await p.waitForTimeout(2500);
  await p.goBack(); await p.waitForTimeout(1200);
  if ((await p.locator('#land path.prov:not(.ctx):not(.ngoai)').count()) !== 124) fail('Nút quay lại không về tầng Lâm Đồng');

  // ---- thêm 10/12 (đánh giá tổng thể chỉ ra lỗi mà bộ kiểm thử cũ không bắt) ----
  // 1. trang nơi không được rộng hơn màn hình (chữ, ảnh bị cắt bên phải)
  for (const slug of ['quanh-ho-xuan-huong', 'khu-hoa-binh', 'tran-phu', 'lang-biang', 'ho-xuan-huong', 'hoang-dieu']) {
    await p.goto(URL + '#pho-' + slug); await p.waitForTimeout(1500);
    const rong = await p.evaluate(() => { const s = document.getElementById('sheet'); return [s.scrollWidth, s.clientWidth, document.documentElement.scrollWidth, innerWidth]; });
    if (rong[0] > rong[1] + 2 || rong[2] > rong[3] + 2) fail('Trang #pho-' + slug + ' rộng hơn màn hình (' + rong.join('/') + ')');
  }
  // 2. đóng bằng × rồi bấm lại đúng ghim đó phải mở lại; nút × còn thấy khi cuộn
  await p.goto(URL + '#da-lat'); await p.waitForTimeout(2000);
  const ghim = p.locator('g.pin:not(.an) .pin-body').first(); const gb = await ghim.boundingBox();
  const bam = async () => { await p.touchscreen.tap(gb.x + gb.width / 2, gb.y + gb.height / 3); await p.waitForTimeout(1200); };
  await bam(); await p.click('#close'); await p.waitForTimeout(800); await bam();
  if (!(await p.isVisible('#sheet'))) fail('Đóng trang nơi bằng × rồi bấm lại đúng ghim đó không mở');
  await p.evaluate(() => { document.getElementById('sheet').scrollTop = 800; }); await p.waitForTimeout(300);
  const xb = await p.locator('#close').boundingBox();
  if (!xb || xb.y < 0 || xb.y > 900) fail('Nút × trôi mất khi cuộn trang nơi');
  // 3. bản đồ 1963: mở thẻ công trình, ảnh to đóng được bằng nút quay lại
  await p.goto(URL + '#da-lat-1963'); await p.waitForTimeout(2500);
  await p.evaluate(() => { location.hash = '#da-lat-1963-ct44'; }); await p.waitForTimeout(2000);
  if (!(await p.isVisible('#sheet'))) fail('Bản đồ 1963: link #da-lat-1963-ct44 không mở thẻ công trình');
  await shot('20_ban_do_1963_the');
  if (await p.locator('.ku-xem').count()) {
    await p.locator('.ku-xem').first().click(); await p.waitForTimeout(400);
    await p.goBack(); await p.waitForTimeout(800);
    if (await p.locator('.ku-to').count()) fail('Bản đồ 1963: nút quay lại không đóng ảnh to');
  }
  // 4. mã chạy được trên iPhone đời cũ (iOS dưới 16.4 không hiểu (?<=…) / (?<!…) trong biểu thức tìm chữ)
  const ma = require('fs').readFileSync(require('path').join(__dirname, '..', 'app.js'), 'utf8');
  if (/\(\?<[=!]/.test(ma)) fail('app.js có (?<=…) hoặc (?<!…): iPhone iOS dưới 16.4 sẽ đứng ở "Đang tải bản đồ…"');
  await b.close();

  // 5. sa bàn 3D (cần vẽ 3D bằng phần mềm, chậm hơn): mở được, có hình mốc, mô hình 3D mở / đóng bằng nút quay lại
  const b3 = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p3 = await b3.newPage({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  p3.on('pageerror', (e) => fail('Sa bàn lỗi trang: ' + e.message));
  await p3.goto(URL + 'ban_do_da_lat/1963/3d/?bay=ga_da_lat');
  try { await p3.waitForFunction(() => document.body.dataset.san === '1', null, { timeout: 240000 }); } catch (e) { fail('Sa bàn 3D không mở được sau 4 phút'); }
  await p3.waitForTimeout(5000);
  const soMoc = await p3.evaluate(() => (window.__canh && window.__canh.HOP_MOC ? window.__canh.HOP_MOC.size : -1));
  await p3.screenshot({ path: `${OUT}/30_sa_ban.png` });
  if (await p3.locator('#xem3d').count()) {
    await p3.click('#xem3d'); await p3.waitForTimeout(3000);
    if (!(await p3.locator('#khung3d').count())) fail('Sa bàn: nút "Xem mô hình 3D" không mở');
    await p3.goBack(); await p3.waitForTimeout(1200);
    if (await p3.locator('#khung3d').count()) fail('Sa bàn: nút quay lại không đóng mô hình 3D');
    if (!/\/3d\//.test(p3.url())) fail('Sa bàn: nút quay lại văng khỏi sa bàn');
  } else fail('Sa bàn: thẻ Ga Đà Lạt không có nút "Xem mô hình 3D"');
  if (soMoc === 0) fail('Sa bàn: không thấy hình mốc nào trên màn hình');
  await b3.close();
  if (errs.length) { console.log('CÓ LỖI:\n- ' + errs.join('\n- ')); process.exit(1); }
  console.log('Ổn: 34 tỉnh, 124 xã/phường, ' + nPin + ' ghim, ' + nName + ' tên đường hiện khi phóng gần, trang phố đủ ' + nPlace + ' phần; trang nơi vừa màn hình, bấm lại ghim, bản đồ 1963, sa bàn 3D. Ảnh ở ' + OUT);
})();
