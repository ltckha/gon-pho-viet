#!/usr/bin/env python3
"""Dựng dữ liệu cho bản đồ Đà Lạt 1963 nổi 3D (anh Kha 07/12/2026, qua Điều phối: "Cho làm").

Ra thư mục ban_do_da_lat/1963/3d/:
  map_1963_2048.webp, map_1963_4096.webp  — mặt bản đồ 1963 vẽ lại từ du_lieu/map_layers_1963.json (cùng màu tầng 1963 trên web),
                                            KHÔNG chữ (chữ hiện bằng ghim trong trang 3D)
  height_1963.bin                          — độ cao (uint16, đơn vị 0,1 m), lưới đúng khung bản đồ 1963
  meta_3d.json                             — khung, cỡ lưới, độ cao thấp/cao nhất, nguồn dữ liệu độ cao
  places_3d.json                           — các nơi có chuyện xưa nằm trong khung (mã nơi, tên, toạ độ, chuyện, 1–3 ảnh)

Dữ liệu độ cao: Copernicus DEM GLO-30 (30 m), ô N11 E108, tải tự do từ
  https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N11_00_E108_00_DEM/Copernicus_DSM_COG_10_N11_00_E108_00_DEM.tif
Cách chạy:
  curl -o /tmp/dem.tif <link trên>     (40 MB, không lưu trong kho)
  pip install tifffile imagecodecs     (đọc GeoTIFF nén)
  python3 tools/dung_3d_1963.py /tmp/dem.tif
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'ban_do_da_lat', '1963', '3d')
NGUON_DEM = ('Copernicus DEM GLO-30, © DLR e.V. 2010–2014 và © Airbus Defence and Space GmbH 2014–2018, '
             'cung cấp theo chương trình COPERNICUS của Liên minh châu Âu và ESA')
LINK_DEM = 'https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model'


def main(dem_path):
    os.makedirs(OUT, exist_ok=True)
    L = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/1963/du_lieu/map_layers_1963.json'), encoding='utf-8'))
    lon0, lat0, lon1, lat1 = L['khung']
    kx = math.cos(math.radians((lat0 + lat1) / 2))
    rong_m = (lon1 - lon0) * 111320 * kx
    cao_m = (lat1 - lat0) * 110574

    # ---------- độ cao ----------
    import tifffile
    t = tifffile.TiffFile(dem_path)
    p = t.pages[0]
    sx, sy = p.tags['ModelPixelScaleTag'].value[:2]
    tie = p.tags['ModelTiepointTag'].value
    gx, gy = tie[3], tie[4]
    a = p.asarray().astype('float32')
    c0, c1 = int(math.floor((lon0 - gx) / sx)), int(math.ceil((lon1 - gx) / sx))
    r0, r1 = int(math.floor((gy - lat1) / sy)), int(math.ceil((gy - lat0) / sy))
    h = a[r0:r1 + 1, c0:c1 + 1]
    # lấy mẫu lại đúng khung (song tuyến), mỗi ô ~30 m
    nx, ny = int(round(rong_m / 30)) + 1, int(round(cao_m / 30)) + 1
    xs = (np.linspace(lon0, lon1, nx) - (gx + c0 * sx)) / sx
    ys = ((gy - r0 * sy) - np.linspace(lat1, lat0, ny)) / sy        # hàng 0 = phía Bắc
    X, Y = np.meshgrid(xs, ys)
    x0, y0 = np.floor(X).astype(int), np.floor(Y).astype(int)
    fx, fy = X - x0, Y - y0
    x0 = np.clip(x0, 0, h.shape[1] - 2); y0 = np.clip(y0, 0, h.shape[0] - 2)
    g = (h[y0, x0] * (1 - fx) * (1 - fy) + h[y0, x0 + 1] * fx * (1 - fy) + h[y0 + 1, x0] * (1 - fx) * fy + h[y0 + 1, x0 + 1] * fx * fy)
    (np.round(g * 10).astype('<u2')).tofile(os.path.join(OUT, 'height_1963.bin'))
    meta = {'khung': L['khung'], 'rong_m': round(rong_m, 1), 'cao_m': round(cao_m, 1), 'nx': nx, 'ny': ny,
            'h_min': round(float(g.min()), 1), 'h_max': round(float(g.max()), 1), 'don_vi': '0,1 m, uint16 little-endian, hàng 0 = phía Bắc',
            'nguon_do_cao': NGUON_DEM, 'link_do_cao': LINK_DEM,
            'nguon_ban_do': 'Bản đồ Đà Lạt 1:12.500, Army Map Service, loạt L909, ấn bản 1963 (NARA 74797741, phạm vi công cộng), vẽ lại thành nét; đường dò theo © OpenStreetMap contributors'}

    # ---------- mặt bản đồ 1963 ----------
    W = 4096
    H = int(round(W * cao_m / rong_m))
    S = 2                                              # vẽ gấp đôi rồi thu nhỏ cho nét mịn
    im = Image.new('RGB', (W * S, H * S), '#f4efe2')
    d = ImageDraw.Draw(im, 'RGBA')
    mpp = rong_m / (W * S)                             # mét mỗi điểm ảnh khi vẽ

    def P(lon, lat):
        return ((lon - lon0) / (lon1 - lon0) * W * S, (lat1 - lat) / (lat1 - lat0) * H * S)

    def polys(lst, fill, outline=None, w=1):
        for q in lst:
            if len(q) >= 3:
                d.polygon([P(*c) for c in q], fill=fill, outline=outline, width=w)

    def line(pts, color, wm, dash=None):
        q = [P(*c) for c in pts]
        wp = max(1, int(round(wm / mpp)))
        if not dash:
            d.line(q, fill=color, width=wp, joint='curve')
            return
        on, off = dash[0] / mpp, dash[1] / mpp
        for (xa, ya), (xb, yb) in zip(q, q[1:]):
            dl = math.hypot(xb - xa, yb - ya)
            s = 0
            while s < dl:
                e = min(dl, s + on)
                d.line([(xa + (xb - xa) * s / dl, ya + (yb - ya) * s / dl), (xa + (xb - xa) * e / dl, ya + (yb - ya) * e / dl)], fill=color, width=wp)
                s = e + off

    polys(L.get('khu', []), '#e7d9bf')
    polys(L.get('vuon', []), '#ece6c8')
    polys(L.get('dam', []), '#dceae8')
    polys(L.get('rung', []), '#cfe3b5')
    polys(L.get('rung_ram', []), '#b9d69c')
    for kv in L.get('khuon_vien', []):
        q = [P(*c) for c in kv['pts']]
        d.line(q + q[:1], fill=(156, 112, 70, 110), width=max(1, int(2 / mpp)))
    for q in L.get('dong_muc', []):
        d.line([P(*c) for c in q], fill=(185, 138, 82, 120), width=max(1, int(1.6 / mpp)))
    polys(L.get('nuoc', []), '#a9d3e3', '#6fa9c0', max(1, int(2 / mpp)))

    KX, KY = 111320 * math.cos(math.radians(11.94)), 110574

    def nha(lst, color):
        for f in lst:
            x, y = f[0], f[1]
            q = [P(lon0 + x / 1e5, lat0 + y / 1e5)]
            for i in range(2, len(f) - 1, 2):
                x += f[i]; y += f[i + 1]
                q.append(P(lon0 + x / 1e5, lat0 + y / 1e5))
            if len(q) >= 3:
                d.polygon(q, fill=color)

    def hcn(lst, color):
        for r in lst:
            cx, cy = lon0 + r[0] / 1e6, lat0 + r[1] / 1e6
            w, hh, gg = r[2] / 20, r[3] / 20, math.radians(r[4] / 10)
            ux, uy = math.cos(gg), math.sin(gg)
            q = []
            for ex0, ny0 in ((-w, -hh), (w, -hh), (w, hh), (-w, hh)):
                ex, ny = ex0 * ux - ny0 * uy, ex0 * uy + ny0 * ux
                q.append(P(cx + ex / KX, cy + ny / KY))
            d.polygon(q, fill=color)

    nha(L.get('nha', []), '#9b7a58'); hcn(L.get('nha_hcn', []), '#9b7a58')
    nha(L.get('nha_go', []), '#c4ae8e'); hcn(L.get('nha_go_hcn', []), '#c4ae8e')

    for r in L.get('duong_mat', []):
        line(r['pts'], (156, 112, 70, 170), 3, (10, 7))
    for r in L.get('duong_mon', []):
        line(r['pts'], (156, 112, 70, 150), 2, (6, 6))
    # đường: bề rộng thật (m) theo loại — viền rồi lòng
    vien = {1: ('#b89b74', 16), 2: ('#b89b74', 13), 3: ('#c8b79b', 10), 4: ('#c8b79b', 7)}
    long_ = {1: ('#f0c975', 11), 2: ('#f8e4b4', 9), 3: ('#fffdf7', 6.5), 4: ('#f3ead6', 4)}
    roads = sorted(L['duong'], key=lambda r: -r['loai'])
    for r in roads:
        c, wm = vien.get(r['loai'], vien[4]); line(r['pts'], c, wm)
    for r in roads:
        c, wm = long_.get(r['loai'], long_[4]); line(r['pts'], c, wm)

    big = im.resize((W, H), Image.LANCZOS)
    big.save(os.path.join(OUT, 'map_1963_4096.webp'), 'WEBP', quality=80)
    big.resize((2048, int(round(2048 * H / W))), Image.LANCZOS).save(os.path.join(OUT, 'map_1963_2048.webp'), 'WEBP', quality=82)
    meta['anh'] = {'2048': 'map_1963_2048.webp', '4096': 'map_1963_4096.webp', 'W': W, 'H': H}
    json.dump(meta, open(os.path.join(OUT, 'meta_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    # ---------- nơi có chuyện trong khung ----------
    st = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/chuyen_xua/stories_old_photos.json'), encoding='utf-8'))
    ra = []
    for n in st['noi']:
        if n.get('lat') is None or not n.get('chuyen_ke'):
            continue
        if not (lon0 <= n['lon'] <= lon1 and lat0 <= n['lat'] <= lat1):
            continue
        ck = n['chuyen_ke']
        anh = [{'tep': '../../' + a['tep'].split('ban_do_da_lat/', 1)[1] if a['tep'].startswith('ban_do_da_lat/') else a['tep'],
                'nam': a.get('nam', ''), 'thay_gi': a.get('thay_gi', ''), 'tac_gia': a.get('tac_gia', ''), 'giay_phep': a.get('giay_phep', ''),
                'trang': a.get('trang', '')} for a in (n.get('anh') or [])[:3]]
        ra.append({'id': n['id'], 'ten': n['ten_nay'], 'ten_cu': n.get('ten_cu'), 'lon': n['lon'], 'lat': n['lat'],
                   'tieu_de': ck.get('tieu_de', ''), 'cau_mo': ck.get('cau_mo', ''), 'bai_ke': ck.get('bai_ke', ''),
                   'nguon': (ck.get('nguon') or [])[:6], 'anh': anh})
    json.dump({'nguon': 'ban_do_da_lat/chuyen_xua/stories_old_photos.json', 'noi': ra},
              open(os.path.join(OUT, 'places_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('lưới %dx%d, cao %.0f–%.0f m · ảnh %dx%d · %d nơi có chuyện trong khung' % (nx, ny, g.min(), g.max(), W, H, len(ra)))


if __name__ == '__main__':
    main(sys.argv[1])
