#!/usr/bin/env python3
"""Xuất bản công khai cho Cloudflare Pages — CHỈ phần Đà Lạt đã hoàn thiện (anh Kha 03/12/2026).

Cách chạy (Cloudflare tự chạy mỗi lần có bản mới trên main; chạy tay để thử cũng được):
  python3 tools/xuat_cf.py dist
Cloudflare: Build command = python3 tools/xuat_cf.py dist · Build output directory = dist

Gồm: bản đồ Đà Lạt hôm nay (36 nơi + chấm tham quan / ăn uống / chuyện), bản đồ Đà Lạt 1963 (Ký ức), chuyện + ảnh.
Không gồm: tầng Việt Nam, Lâm Đồng (vẫn nạp phuong.json làm nền viền phường), Sài Gòn 1961, tranh bản đồ minh hoạ
(đang tắt, BAN_DO_PHO = false), bảng chép tay nguon/, docs/, tools/. Mở trang là vào thẳng #da-lat (CONG_KHAI = true).
Không thư viện ngoài, chỉ Python chuẩn.
"""
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TEP = ['style.css', 'data/lam-dong/phuong.json', 'data/viet-nam.json', 'data/lang-gieng.json']
THU_MUC = ['assets/font', 'assets/vn', 'assets/bt', 'assets/dau_pho', 'ban_do_da_lat']
BO = ('/nguon/', '/hien_nay/tranh_ai/', '/kho_hinh/')          # bảng chép tay; tranh bản đồ minh hoạ (đang tắt)


def main(out):
    out = os.path.abspath(out)
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)
    n = 0

    def chep(rel):
        nonlocal n
        os.makedirs(os.path.dirname(os.path.join(out, rel)) or out, exist_ok=True)
        shutil.copy(os.path.join(ROOT, rel), os.path.join(out, rel))
        n += 1

    for rel in TEP:
        chep(rel)
    for d in THU_MUC:
        for goc, _, files in os.walk(os.path.join(ROOT, d)):
            for f in files:
                rel = os.path.relpath(os.path.join(goc, f), ROOT).replace(os.sep, '/')
                if f.endswith('.md') or any(b in '/' + rel for b in BO):
                    continue
                chep(rel)

    js = open(os.path.join(ROOT, 'app.js'), encoding='utf-8').read()
    if js.count('var CONG_KHAI = false;') != 1:
        sys.exit('Không tìm thấy công tắc CONG_KHAI trong app.js — dừng, không xuất bản dở.')
    open(os.path.join(out, 'app.js'), 'w', encoding='utf-8').write(js.replace('var CONG_KHAI = false;', 'var CONG_KHAI = true;'))
    n += 1

    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    html = html.replace('<title>Gọn Phố Việt</title>', '<title>Đà Lạt xưa và nay · Gọn Phố Việt</title>')
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)
    n += 1

    # bộ nhớ đệm: ảnh giữ lâu, dữ liệu / code hỏi lại mỗi lần để bản mới hiện ngay
    open(os.path.join(out, '_headers'), 'w', encoding='utf-8').write(
        '/*.webp\n  Cache-Control: public, max-age=604800\n'
        '/*.woff2\n  Cache-Control: public, max-age=31536000\n'
        '/*.json\n  Cache-Control: public, max-age=0, must-revalidate\n'
        '/*.js\n  Cache-Control: public, max-age=0, must-revalidate\n')
    n += 1
    co = sum(os.path.getsize(os.path.join(g, f)) for g, _, fs in os.walk(out) for f in fs)
    print('Đã xuất %d tệp, %.1f MB vào %s' % (n, co / 1e6, out))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'dist')
