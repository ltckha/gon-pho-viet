#!/usr/bin/env python3
"""Cắt ảnh xưa bản lớn cho chuyện kể từ ảnh (kênh "Ờ Đà Lạt vậy thôi", anh Kha 01/01/2027 "Làm, viết nhiều luôn đi").
Xưởng video cần ảnh ngang ≥ 1.600 điểm (dưới 1.080 thì mờ); ảnh trong chuyen_xua/anh/ chỉ tới 1.280 nên lấy lại từ bản quét gốc Hum@zur (phạm vi công cộng).
Vào: thư mục trang quét gốc (tên <8 chữ đầu mã tệp>[_<trang>].jpg, tách từ PDF bằng pdfimages -j). Ra: ban_do_da_lat/chuyen_xua/anh/<tên>.webp (đè bản nhỏ cũ cùng tấm) + anh_nho/. Khung: docs/research/chuyen_anh/khung_cat.json; ảnh mới khai trong docs/research/chuyen_anh/anh_da_cat.json.
Khung: (trái, trên, phải, dưới) theo tỉ lệ 0–1; 4 góc [(x,y)…] trên-trái, trên-phải, dưới-phải, dưới-trái khi ảnh dán nghiêng.
Tránh: trẻ em / người không mặc áo (ảnh 1917–1919) → cắt bỏ phần đó.
Chạy: python3 tools/cat_anh_lon.py <thư mục trang quét>   (cần Pillow)"""
import json, os, sys
from PIL import Image
G = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ban_do_da_lat/chuyen_xua')
CAT = json.load(open(os.path.join(G, '../../docs/research/chuyen_anh/khung_cat.json'), encoding='utf-8'))


def main(vao):
    for t, v in CAT.items():
        f = os.path.join(vao, v['quet'] + '.jpg')
        if not os.path.exists(f): print('THIẾU', f); continue
        im = Image.open(f).convert('RGB'); w, h = im.size; k = v['khung']
        if isinstance(k[0], list):
            q = [(x * w, y * h) for x, y in k]; d = lambda a, b: ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** .5
            co = (round(max(d(q[0], q[1]), d(q[3], q[2]))), round(max(d(q[0], q[3]), d(q[1], q[2]))))
            im = im.transform(co, Image.QUAD, [c for p in (q[0], q[3], q[2], q[1]) for c in p], Image.BICUBIC)
        else: im = im.crop((round(k[0] * w), round(k[1] * h), round(k[2] * w), round(k[3] * h)))
        im.thumbnail((2400, 2400)); im.save(os.path.join(G, 'anh', t + '.webp'), 'WEBP', quality=80, method=5)
        nho = im.copy(); nho.thumbnail((720, 720)); nho.save(os.path.join(G, 'anh_nho', t + '.webp'), 'WEBP', quality=74, method=5)
        print(t, im.size)


if __name__ == '__main__': main(sys.argv[1])
