// Quay sẵn cảnh "Đà Lạt 1963 nổi 3D" bay tới một nơi — cho xưởng video làm mở đầu video kể (anh Kha 07/12/2026).
// Kịch bản 10 giây: 0–2,5 s lượn chậm toàn cảnh → 2,5–8 s máy quay bay tới nơi → 8–10 s dừng ở nơi đó (chỉ hiện tên nơi + dòng nguồn).
// Quay TỪNG KHUNG (không phụ thuộc máy nhanh hay chậm), rồi ghép bằng ffmpeg thành mp4.
//
// Cách chạy (trong thư mục kho, máy có Playwright + ffmpeg):
//   python3 -m http.server 8765 &
//   node tools/quay_3d.js <mã nơi> [tệp ra.mp4] [rộng] [cao] [khung/giây]
//   vd: node tools/quay_3d.js ho_xuan_huong /tmp/ho_xuan_huong_3d.mp4 1080 1920 30
// Mã nơi = trường "id" trong ban_do_da_lat/1963/3d/places_3d.json (127 nơi trong khung bản đồ 1963).
// Xem thử trên trình duyệt: <trang>/ban_do_da_lat/1963/3d/?bay=<mã nơi>&quay=1
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const [id, out0, w0, h0, fps0] = process.argv.slice(2);
if (!id) { console.error('Thiếu mã nơi. Vd: node tools/quay_3d.js ho_xuan_huong'); process.exit(1); }
const OUT = out0 || `${id}_3d_1963.mp4`, W = +w0 || 1080, H = +h0 || 1920, FPS = +fps0 || 30;
const URL = (process.env.URL || 'http://localhost:8765/') + `ban_do_da_lat/1963/3d/?bay=${encodeURIComponent(id)}&quay=1&buoc=1&hd=1`;

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quay3d-'));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const loi = [];
  p.on('pageerror', (e) => loi.push(e.message));
  await p.goto(URL);
  await p.waitForSelector('body[data-san="1"]', { timeout: 120000 });
  const tong = await p.evaluate(() => window.__tong);
  if (!tong) { console.error('Không có nơi mã "' + id + '" trong bản đồ 1963 nổi.'); await b.close(); process.exit(1); }
  const n = Math.round(tong * FPS);
  for (let i = 0; i <= n; i++) {
    await p.evaluate((t) => window.__ve(t), i / FPS);
    await p.screenshot({ path: path.join(dir, String(i).padStart(5, '0') + '.png') });
    if (i % FPS === 0) process.stdout.write(`\r${Math.round(i / n * 100)}%`);
  }
  await b.close();
  if (loi.length) console.error('\nLỗi trang:', loi.join('; '));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', OUT]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`\nXong: ${OUT} (${W}×${H}, ${FPS} khung/giây, ${tong} giây)`);
})();
