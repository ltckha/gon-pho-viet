#!/usr/bin/env python3
"""Hình xem trước khi dán link lên Zalo / Facebook: assets/chia_se/<slug>.jpg, 1200 × 630, cắt từ tranh đầu trang nơi (dùng jpg vì có nơi không nhận webp).
Chạy lại khi đổi tranh đầu trang hoặc thêm nơi: python3 tools/anh_chia_se.py (cần Pillow). trang_chu.jpg, sa_ban.jpg, xua_nay.jpg làm riêng, không đụng."""
import json, os
from PIL import Image
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def cat(vao, ra):
    im = Image.open(vao).convert('RGB'); w, h = im.size; cao = round(w * 630 / 1200)
    if cao > h: r = round(h * 1200 / 630); x = (w - r) // 2; im = im.crop((x, 0, x + r, h))
    else: y = (h - cao) // 2; im = im.crop((0, y, w, y + cao))
    im.resize((1200, 630), Image.LANCZOS).save(ra, 'JPEG', quality=80, optimize=True, progressive=True)
if __name__ == '__main__':
    for p in json.load(open(os.path.join(G, 'ban_do_da_lat/hien_nay/du_lieu/places_now.json'), encoding='utf-8'))['pho']:
        cat(os.path.join(G, p['anh']), os.path.join(G, 'assets/chia_se', p['slug'] + '.jpg'))
