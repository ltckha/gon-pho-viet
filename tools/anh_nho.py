"""Bản ảnh nhỏ cho trang (đánh giá 09/12: ảnh chuyện trung bình 212 KB cho khung ~300 điểm).
Từ ban_do_da_lat/chuyen_xua/anh/*.webp → ban_do_da_lat/chuyen_xua/anh_nho/ (cạnh dài 720 điểm, chất lượng 74).
Ảnh gốc giữ nguyên (xưởng video, xem ảnh to). Chạy lại khi thêm ảnh: python3 tools/anh_nho.py
"""
import os
from PIL import Image
GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ban_do_da_lat', 'chuyen_xua')
vao, ra = os.path.join(GOC, 'anh'), os.path.join(GOC, 'anh_nho')
os.makedirs(ra, exist_ok=True)
t0 = t1 = n = 0
for f in sorted(os.listdir(vao)):
    if not f.endswith('.webp'): continue
    a, b = os.path.join(vao, f), os.path.join(ra, f)
    if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(a):
        im = Image.open(a); im.thumbnail((720, 720), Image.LANCZOS)
        im.save(b, 'WEBP', quality=74, method=6)
    t0 += os.path.getsize(a); t1 += os.path.getsize(b); n += 1
print('ảnh nhỏ: %d ảnh · %.1f MB → %.1f MB' % (n, t0 / 1e6, t1 / 1e6))
