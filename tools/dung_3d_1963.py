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

    # ---------- tên đường 1963 in dọc theo đường (anh Kha 08/12 "làm 1 2") ----------
    # Xếp chữ một lần theo mét (cùng một chỗ cho tấm toàn cảnh và 30 ô nét, nên chữ không đứt ở mép ô).
    # Chọn khúc đủ thẳng (góc đổi < 30° trên bề dài chữ), mỗi ~900 m một lần, chữ luôn đọc từ trái sang phải.
    from PIL import ImageFont
    FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
    IN_TEN_O = False                                     # 08/12: tên đường nổi trên màn hình (ten_duong_noi) thay cho chữ in cứng trong ô — tránh trùng hai lần
    CHU_M = 15.0                                         # chữ cao ~15 m ngoài thực địa
    ref = ImageFont.truetype(FONT, 100)
    def m_xy(lon, lat):
        return ((lon - lon0) * 111320 * kx, (lat - lat0) * 110574)
    def xy_ll(x, y):
        return (lon0 + x / (111320 * kx), lat0 + y / 110574)
    NHAN = []                                            # (lon, lat, chữ, lon_hướng, lat_hướng)
    for td in L.get('ten_duong', []):
        ten = td['ten']
        pts = [m_xy(*c) for c in td['pts']]
        if len(pts) < 2:
            continue
        seg = [math.hypot(b[0] - a_[0], b[1] - a_[1]) for a_, b in zip(pts, pts[1:])]
        cum = [0]
        for d_ in seg: cum.append(cum[-1] + d_)
        tong = cum[-1]
        rong = ref.getlength(ten) / 100 * CHU_M
        if tong < rong * 1.15:
            continue
        def diem(sv):
            sv = max(0, min(tong, sv))
            k = max(0, min(len(seg) - 1, next((i for i in range(len(seg)) if cum[i + 1] >= sv), len(seg) - 1)))
            u = (sv - cum[k]) / seg[k] if seg[k] else 0
            return (pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, k)
        def thang(s0):
            ks = {diem(s0 + t * rong)[2] for t in (0, 0.25, 0.5, 0.75, 1)}
            gocs = [math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0]) for k in range(min(ks), max(ks) + 1) if seg[k] > 0.5]
            if not gocs: return 99
            return max(abs((g - gocs[0] + math.pi) % (2 * math.pi) - math.pi) for g in gocs)
        so_lan = max(1, min(3, int(tong // 900)))
        for n_ in range(so_lan):
            tam = tong * (n_ + 0.5) / so_lan
            tot = None
            for dlt in range(0, int(tong / 2), 20):
                for s0 in (tam - rong / 2 + dlt, tam - rong / 2 - dlt):
                    if 0 <= s0 <= tong - rong and thang(s0) < math.radians(30):
                        tot = s0; break
                if tot is not None: break
            if tot is None:
                continue
            a0, b0 = diem(tot), diem(tot + rong)
            nguoc = b0[0] < a0[0]                         # đi về phía Tây thì đảo chiều cho chữ đọc xuôi
            x = 0.0
            for ch in ten:
                w_ = ref.getlength(ch) / 100 * CHU_M
                sv = tot + (rong - x - w_ / 2 if nguoc else x + w_ / 2)
                p0, p1 = diem(sv), diem(sv + (-3 if nguoc else 3))
                NHAN.append((*xy_ll(p0[0], p0[1]), ch, *xy_ll(p1[0], p1[1])))
                x += w_
    meta['ten_duong'] = {'so_cho': sum(1 for _ in NHAN), 'nguon': 'ten_duong trong du_lieu/map_layers_1963.json (121 tên in trên bản đồ 1963)'}
    # Tên đường NỔI, CHẠY CONG theo đường (anh Kha 08/12 "sa bàn chưa gắn tên đường" · "chữ chạy cong theo đường"):
    # mỗi đường lưu chuỗi điểm cách đều ~25 m; trang tự chiếu chuỗi điểm lên màn hình và cho chữ chạy theo (textPath).
    # "tam" = chỉ số các điểm làm tâm chữ, cách nhau ~160 m (bỏ 60 m hai đầu).
    TD3 = []
    BUOC = 25.0
    for td in L.get('ten_duong', []):
        pts = [m_xy(*c) for c in td['pts']]
        if len(pts) < 2:
            continue
        seg = [math.hypot(b[0] - a_[0], b[1] - a_[1]) for a_, b in zip(pts, pts[1:])]
        tong = sum(seg)
        if tong < 80:
            continue
        ra, k, du = [pts[0]], 0, 0.0
        sv = BUOC
        cum = 0.0
        for k in range(len(seg)):
            while seg[k] > 0 and sv <= cum + seg[k]:
                u = (sv - cum) / seg[k]
                ra.append((pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u))
                sv += BUOC
            cum += seg[k]
        if math.hypot(ra[-1][0] - pts[-1][0], ra[-1][1] - pts[-1][1]) > 5:
            ra.append(pts[-1])
        n = len(ra)
        tam = []
        bien = max(1, int(round(60 / BUOC)))
        if n - 2 * bien <= 0:
            tam = [n // 2]
        else:
            so = max(1, int(round((n - 2 * bien) * BUOC / 160)))
            tam = sorted({bien + int(round((n - 1 - 2 * bien) * (i + 0.5) / so)) for i in range(so)})
        phang = []
        for x, y in ra:
            lo, la = xy_ll(x, y)
            phang += [round(lo, 5), round(la, 5)]
        TD3.append({'ten': td['ten'], 'dai': round(tong), 'pts': phang, 'tam': tam})
    TD3.sort(key=lambda t: -t['dai'])
    meta['ten_duong_noi'] = {'ds': TD3, 'buoc_m': BUOC, 'cach_dung': 'pts = [kinh độ, vĩ độ, …] cách đều ~25 m dọc đường; tam = chỉ số điểm làm tâm chữ; dài = chiều dài cả đường (m), đường dài ưu tiên'}

    # ---------- bóng đồi in sẵn (anh Kha 09/12 "làm 1 2 3": đồi nổi khối, khe trũng tối như sa bàn thạch cao tô bóng) ----------
    # Tính từ chính lưới độ cao 30 m: (1) sườn hướng nắng Tây Bắc sáng, sườn khuất tối; (2) khe, thung lũng tối nhẹ, đỉnh gò sáng nhẹ.
    # Không tốn thêm gì khi xem vì bóng nằm sẵn trong hình nền.
    from scipy.ndimage import gaussian_filter
    from scipy.interpolate import RectBivariateSpline
    EX_ = 1.6
    gz = gaussian_filter(g.astype(np.float64) * EX_, 0.6)
    dxm, dym = rong_m / (nx - 1), cao_m / (ny - 1)
    d_hang, d_cot = np.gradient(gz, dym, dxm)                  # hàng tăng về phía Nam
    nE, nN, nU = -d_cot, d_hang, np.ones_like(gz)
    nl = np.sqrt(nE ** 2 + nN ** 2 + 1)
    alt, az = math.radians(40), math.radians(315)
    LE, LN, LU = math.sin(az) * math.cos(alt), math.cos(az) * math.cos(alt), math.sin(alt)
    hs = np.clip((nE * LE + nN * LN + nU * LU) / nl, 0, 1) / LU
    rel = gz - gaussian_filter(gz, 4)                            # cao hơn / thấp hơn vùng ~120 m quanh đó
    BONG = np.clip(1 + 0.24 * (hs - 1) + 0.07 * np.clip(rel / 25, -1, 1), 0.7, 1.14)
    BONG_F = RectBivariateSpline(np.arange(ny), np.arange(nx), BONG, kx=3, ky=3)

    def to_bong(im, la0, fa0, la1, fa1):
        Wt, Ht = im.size
        xq = (np.linspace(la0, la1, Wt) - lon0) / (lon1 - lon0) * (nx - 1)
        yq = (lat1 - np.linspace(fa1, fa0, Ht)) / (lat1 - lat0) * (ny - 1)
        k = BONG_F(yq, xq).astype(np.float32)
        a = np.asarray(im).astype(np.float32) * k[..., None]
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

    # ---------- đồi cỏ có màu theo địa hình (anh Kha 09/12 "làm 1 2 3 4") ----------
    # sườn đón nắng ngả vàng cỏ tranh, khe ẩm / chân suối xanh đậm, đỉnh cao hơi bạc — tính từ chính lưới độ cao
    am = np.clip(-rel / 14.0, 0, 1)                              # thấp hơn vùng quanh → ẩm
    nang = np.clip((hs - 1.0) * 2.2, 0, 1)                       # sườn hướng nắng Tây Bắc
    cao_ = np.clip((gaussian_filter(g.astype(np.float64), 2) - 1560.0) / 70.0, 0, 1)
    GOC_ = np.array([216, 214, 176], np.float64); XANH_ = np.array([168, 186, 126], np.float64)
    VANG_ = np.array([222, 206, 150], np.float64); BAC_ = np.array([206, 208, 188], np.float64)
    CO = GOC_[None, None, :] * np.ones((ny, nx, 1))
    CO = CO * (1 - (am * 0.85)[..., None]) + XANH_ * (am * 0.85)[..., None]
    CO = CO * (1 - (nang * 0.55)[..., None]) + VANG_ * (nang * 0.55)[..., None]
    CO = CO * (1 - (cao_ * 0.35)[..., None]) + BAC_ * (cao_ * 0.35)[..., None]
    CO_F = [RectBivariateSpline(np.arange(ny), np.arange(nx), gaussian_filter(CO[..., c], 0.8), kx=3, ky=3) for c in range(3)]

    def nen_co(la0, fa0, la1, fa1, Wt, Ht, S):
        xq = (np.linspace(la0, la1, Wt) - lon0) / (lon1 - lon0) * (nx - 1)
        yq = (lat1 - np.linspace(fa1, fa0, Ht)) / (lat1 - lat0) * (ny - 1)
        a = np.stack([np.clip(f(yq, xq), 0, 255) for f in CO_F], -1).astype(np.uint8)
        return Image.fromarray(a).resize((Wt * S, Ht * S), Image.BILINEAR)

    # điểm trong đa giác (tia ngang, chạy theo mảng)
    def trong(xs, ys, poly):
        px = np.array([c[0] for c in poly]); py = np.array([c[1] for c in poly]); o = np.zeros(len(xs), bool)
        j = len(poly) - 1
        for i in range(len(poly)):
            c = ((py[i] > ys) != (py[j] > ys)) & (xs < (px[j] - px[i]) * (ys - py[i]) / (py[j] - py[i] + 1e-12) + px[i])
            o ^= c; j = i
        return o
    MLON, MLAT = 111320 * kx, 110574
    rng_ct = np.random.default_rng(91963)
    # đầm lầy: vũng nước nhỏ + búi cỏ nước (toạ độ thật, sinh một lần)
    DAM_VUNG, DAM_BUI = [], []
    for q in L.get('dam', []):
        if len(q) < 3: continue
        xs0, xs1 = min(c[0] for c in q), max(c[0] for c in q); ys0, ys1 = min(c[1] for c in q), max(c[1] for c in q)
        dien = (xs1 - xs0) * MLON * (ys1 - ys0) * MLAT
        for loai, mat_do, ds in ((0, 1 / 900.0, DAM_VUNG), (1, 1 / 70.0, DAM_BUI)):
            n_ = int(dien * mat_do) + 1
            X_ = rng_ct.uniform(xs0, xs1, n_); Y_ = rng_ct.uniform(ys0, ys1, n_); ok = trong(X_, Y_, q)
            for x_, y_ in zip(X_[ok], Y_[ok]):
                ds.append((x_, y_, rng_ct.uniform(0.6, 1.4), rng_ct.uniform(0, 3.14)))
    # vườn: dốc gắt → vườn cây trái (hàng cây chấm tròn), còn lại luống rau. Bản đồ 1963 gộp "vườn rau, vườn cây trái" (Jardin, Verger) — chia theo dốc là MINH HOẠ.
    VUON_CT = {}
    for vi, q in enumerate(L.get('vuon', [])):
        if len(q) < 3: continue
        clo, cla = sum(c[0] for c in q) / len(q), sum(c[1] for c in q) / len(q)
        gi = min(nx - 1, max(0, int(round((clo - lon0) / (lon1 - lon0) * (nx - 1))))); gj = min(ny - 1, max(0, int(round((lat1 - cla) / (lat1 - lat0) * (ny - 1)))))
        doc = math.hypot(d_cot[gj, gi], d_hang[gj, gi]) / EX_
        if doc < 0.13: continue                                 # dưới ~7,5° → luống rau
        gE, gN = d_cot[gj, gi], -d_hang[gj, gi]; dl = math.hypot(gE, gN) or 1
        ux, uy = -gN / dl, gE / dl                               # hướng hàng cây (theo đường đồng mức), mét Đông / Bắc
        vx, vy = -uy, ux
        xs0, xs1 = min(c[0] for c in q), max(c[0] for c in q); ys0, ys1 = min(c[1] for c in q), max(c[1] for c in q)
        cx_m, cy_m = (clo - lon0) * MLON, (cla - lat0) * MLAT; R_ = math.hypot((xs1 - xs0) * MLON, (ys1 - ys0) * MLAT)
        pts_ = []
        for a_ in np.arange(-R_, R_, 6.0):
            for b_ in np.arange(-R_, R_, 5.0):
                pts_.append((cx_m + ux * b_ + vx * a_ + rng_ct.uniform(-0.6, 0.6), cy_m + uy * b_ + vy * a_ + rng_ct.uniform(-0.6, 0.6)))
        if not pts_: continue
        A_ = np.array(pts_); LO = lon0 + A_[:, 0] / MLON; LA = lat0 + A_[:, 1] / MLAT; ok = trong(LO, LA, q)
        VUON_CT[vi] = list(zip(LO[ok], LA[ok], rng_ct.uniform(0.8, 1.2, ok.sum())))
    meta['vuon_minh_hoa'] = {'cay_trai': len(VUON_CT), 'luong_rau': len(L.get('vuon', [])) - len(VUON_CT),
                             'ghi': 'Chú giải AMS 1963 gộp "vườn rau, vườn cây trái"; vườn dốc ≥ ~7,5° vẽ cây trái, còn lại luống rau — minh hoạ'}

    # ---------- mặt bản đồ 1963 ----------
    # ve(): vẽ một vùng [kinh độ a→b, vĩ độ a→b] ra ảnh Wt × Ht (vẽ gấp đôi rồi thu nhỏ cho nét mịn).
    # Dùng cho tấm toàn cảnh (2048 / 4096) và 30 ô nét (anh Kha 08/12 "zoom vô còn chưa nét").
    def ve(la0, fa0, la1, fa1, Wt, Ht):
        S = 2
        im = nen_co(la0, fa0, la1, fa1, Wt, Ht, S)                   # nền đồi cỏ màu theo địa hình (09/12; trước một màu #dcdcb8)
        d = ImageDraw.Draw(im, 'RGBA')
        mpp = (la1 - la0) * 111320 * kx / (Wt * S)

        def P(lon, lat):
            return ((lon - la0) / (la1 - la0) * Wt * S, (fa1 - lat) / (fa1 - fa0) * Ht * S)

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

        polys(L.get('khu', []), '#e6d8bc')
        polys(L.get('vuon', []), '#b5c287')
        # vườn rau có luống (anh Kha 09/12 "làm"): luống chạy theo đường đồng mức (ngang sườn đồi), rãnh đất nâu cách ~3 m,
        # luống rau xanh đậm nhạt xen nhau. Hướng luống lấy theo độ dốc tại giữa vườn. (Không vẽ nhà kính: năm 1963 chưa có.)
        for vi, q in enumerate(L.get('vuon', [])):
            if len(q) < 3:
                continue
            pq = [P(*c) for c in q]
            if vi in VUON_CT:                                # vườn cây trái: hàng cây tròn tán xanh đậm có đốm sáng
                d.polygon(pq, fill=(176, 186, 128, 255))
                r_ = max(1.0, 1.7 / mpp)
                for lo_, la_, k_ in VUON_CT[vi]:
                    x_, y_ = P(lo_, la_)
                    if -6 < x_ < Wt * S + 6 and -6 < y_ < Ht * S + 6:
                        rr = r_ * k_
                        d.ellipse((x_ - rr + rr * 0.3, y_ - rr + rr * 0.3, x_ + rr + rr * 0.3, y_ + rr + rr * 0.3), fill=(60, 70, 40, 90))
                        d.ellipse((x_ - rr, y_ - rr, x_ + rr, y_ + rr), fill=(84, 118, 62, 255))
                        if rr > 2.5: d.ellipse((x_ - rr * 0.55, y_ - rr * 0.6, x_ + rr * 0.05, y_), fill=(128, 160, 92, 255))
                d.line(pq + pq[:1], fill=(70, 96, 52, 230), width=max(1, int(round(1.6 / mpp))), joint='curve')   # hàng rào cây
                continue
            xs_, ys_ = [a_[0] for a_ in pq], [a_[1] for a_ in pq]
            bx0, by0, bx1, by1 = int(min(xs_)) - 2, int(min(ys_)) - 2, int(max(xs_)) + 3, int(max(ys_)) + 3
            if bx1 < 0 or by1 < 0 or bx0 > Wt * S or by0 > Ht * S or bx1 - bx0 < 3 or by1 - by0 < 3:
                continue
            clo, cla = sum(c[0] for c in q) / len(q), sum(c[1] for c in q) / len(q)
            gi = int(round((clo - lon0) / (lon1 - lon0) * (nx - 1))); gj = int(round((lat1 - cla) / (lat1 - lat0) * (ny - 1)))
            gi = min(nx - 1, max(0, gi)); gj = min(ny - 1, max(0, gj))
            gE, gN = d_cot[gj, gi], -d_hang[gj, gi]
            if abs(gE) + abs(gN) < 1e-6:
                gE, gN = 1.0, 0.0
            dx_, dy_ = -gN, -gE                              # hướng luống trên ảnh (x Đông, y xuống = Nam)
            dl = math.hypot(dx_, dy_); dx_, dy_ = dx_ / dl, dy_ / dl
            nx_, ny_ = -dy_, dx_
            w_, h_ = bx1 - bx0, by1 - by0
            lop = Image.new('RGBA', (w_, h_), (0, 0, 0, 0)); ld = ImageDraw.Draw(lop)
            sp = 3.0 / mpp; Ld = math.hypot(w_, h_)
            cx_, cy_ = w_ / 2, h_ / 2
            if sp >= 2.2:
                k_ = 0; t_ = -Ld
                while t_ < Ld:
                    ox, oy = cx_ + nx_ * t_, cy_ + ny_ * t_
                    mau_ = (169, 189, 120, 255) if k_ % 2 else (150, 175, 104, 255)
                    ld.line([(ox - dx_ * Ld, oy - dy_ * Ld), (ox + dx_ * Ld, oy + dy_ * Ld)], fill=mau_, width=max(1, int(round(sp * 0.7))))
                    ld.line([(ox + nx_ * sp * 0.5 - dx_ * Ld, oy + ny_ * sp * 0.5 - dy_ * Ld), (ox + nx_ * sp * 0.5 + dx_ * Ld, oy + ny_ * sp * 0.5 + dy_ * Ld)], fill=(150, 118, 82, 255), width=max(1, int(round(sp * 0.3))))
                    t_ += sp; k_ += 1
            else:                                            # ảnh xa thô quá: chỉ lốm đốm sọc nhạt
                t_ = -Ld
                while t_ < Ld:
                    ox, oy = cx_ + nx_ * t_, cy_ + ny_ * t_
                    ld.line([(ox - dx_ * Ld, oy - dy_ * Ld), (ox + dx_ * Ld, oy + dy_ * Ld)], fill=(150, 125, 88, 110), width=1)
                    t_ += max(3, sp * 2)
            mk = Image.new('L', (w_, h_), 0); ImageDraw.Draw(mk).polygon([(a_[0] - bx0, a_[1] - by0) for a_ in pq], fill=255)
            im.paste(lop, (bx0, by0), Image.composite(lop.getchannel('A'), Image.new('L', (w_, h_), 0), mk))
            d.line(pq + pq[:1], fill=(70, 96, 52, 230), width=max(1, int(round(1.6 / mpp))), joint='curve')   # hàng rào cây quanh vườn
        polys(L.get('dam', []), '#b4c99f')            # đầm cỏ ẩm (trước màu trắng xanh, nhìn như vết loang)
        # đầm lầy ven suối (chú giải: "búi cỏ, đất ngập"): vũng nước nhỏ ánh trời + búi cỏ nước
        for lo_, la_, k_, g_ in DAM_VUNG:
            x_, y_ = P(lo_, la_)
            if -20 < x_ < Wt * S + 20 and -20 < y_ < Ht * S + 20:
                a_, b_ = 6.0 * k_ / mpp, 3.4 * k_ / mpp
                d.ellipse((x_ - a_, y_ - b_, x_ + a_, y_ + b_), fill=(110, 150, 165, 255))
                d.ellipse((x_ - a_ * 0.7, y_ - b_ * 0.75, x_ + a_ * 0.35, y_ - b_ * 0.05), fill=(160, 196, 206, 200))
        if mpp < 1.6:
            for lo_, la_, k_, g_ in DAM_BUI:
                x_, y_ = P(lo_, la_)
                if -6 < x_ < Wt * S + 6 and -6 < y_ < Ht * S + 6:
                    L_ = 1.8 * k_ / mpp
                    for t_ in (-0.5, 0, 0.5):
                        d.line([(x_, y_), (x_ + math.sin(g_ + t_) * L_ * 0.5, y_ - L_)], fill=(78, 112, 70, 220), width=max(1, int(0.35 / mpp)))
        polys(L.get('rung', []), '#cfe3b5')
        polys(L.get('rung_ram', []), '#b9d69c')
        for kv in L.get('khuon_vien', []):
            q = [P(*c) for c in kv['pts']]
            d.line(q + q[:1], fill=(156, 112, 70, 110), width=max(1, int(2 / mpp)))
        for q in L.get('dong_muc', []):
            d.line([P(*c) for c in q], fill=(185, 138, 82, 120), width=max(1, int(1.6 / mpp)))
        # lòng hồ: giữa đậm, sát bờ nhạt (mặt nước trong suốt một phần nên thấy độ sâu)
        polys(L.get('nuoc', []), '#5f93ab')
        for q in L.get('nuoc', []):
            if len(q) >= 3:
                pq = [P(*c) for c in q]
                for wb, col in ((30, (104, 152, 176, 255)), (20, (126, 174, 195, 255)), (11, (152, 196, 212, 255)), (4, (180, 214, 222, 255))):
                    d.line(pq + pq[:1], fill=col, width=max(1, int(wb / mpp)), joint='curve')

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
        # anh Kha 08/12 "làm đường thật hơn": đường lớn (loại 1–3, rộng ≥5 m trên bản đồ) như mặt nhựa xám, loại 1 đậm nhất;
        # đường nhỏ / đường rừng (loại 4) như đường đất đỏ Đà Lạt. Bản đồ 1963 KHÔNG ghi rõ nhựa hay đất — chia theo bề rộng.
        vien = {1: ('#57524b', 16), 2: ('#625d55', 13), 3: ('#7c766b', 10), 4: ('#8f6243', 7)}
        long_ = {1: ('#77726a', 12), 2: ('#837d73', 9.5), 3: ('#9b9588', 7), 4: ('#bd875a', 4.6)}
        roads = sorted(L['duong'], key=lambda r: -r['loai'])
        # bóng mép đường (nắng từ hướng Tây Bắc): một vệt tối mờ lệch ~2,5 m về Đông Nam → mặt đường như có gờ nổi
        dlo, dla = 1.6 / (111320 * kx), -1.6 / 110574
        for r in roads:
            c, wm = vien.get(r['loai'], vien[4])
            line([[x_ + dlo, y_ + dla] for x_, y_ in r['pts']], (60, 52, 40, 34), wm + 1.5)
        for r in roads:
            c, wm = vien.get(r['loai'], vien[4]); line(r['pts'], c, wm)
        for r in roads:
            c, wm = long_.get(r['loai'], long_[4]); line(r['pts'], c, wm)
        # tên đường: từng chữ xoay theo đường, viền sáng cho dễ đọc trên nền
        cs = max(6, int(round(CHU_M / mpp)))
        if IN_TEN_O and cs >= 20:                       # chỉ in trên 30 ô nét; tấm toàn cảnh quá thô, chữ nhoè thì bỏ
            ft = ImageFont.truetype(FONT, cs)
            for lo, la, ch, lo2, la2 in NHAN:
                x0_, y0_ = P(lo, la)
                if not (-cs * 2 < x0_ < Wt * S + cs * 2 and -cs * 2 < y0_ < Ht * S + cs * 2) or ch == ' ':
                    continue
                x1_, y1_ = P(lo2, la2)
                goc_ = -math.degrees(math.atan2(y1_ - y0_, x1_ - x0_))
                g_ = Image.new('RGBA', (cs * 3, cs * 3), (0, 0, 0, 0))
                gd = ImageDraw.Draw(g_)
                gd.text((cs * 1.5, cs * 1.5), ch, font=ft, fill=(74, 46, 22, 255), anchor='mm', stroke_width=max(2, cs // 7), stroke_fill=(250, 244, 230, 230))
                g_ = g_.rotate(goc_, resample=Image.BICUBIC)
                im.paste(g_, (int(x0_ - cs * 1.5), int(y0_ - cs * 1.5)), g_)
        # vân mặt đất / mặt đường: nhiễu thấp tần (mảng loang) + hạt mịn, cố định theo toạ độ để ô cạnh nhau khớp nhau
        a = np.asarray(im).astype(np.float32)
        H_, W_ = a.shape[:2]
        # toạ độ mét tính từ góc khung lớn (số nhỏ → float32 đủ chính xác, đỡ tốn bộ nhớ khi ô 3072 điểm)
        X = ((np.linspace(la0, la1, W_) - lon0) * 111320 * kx).astype(np.float32)[None, :]
        Y = ((np.linspace(fa1, fa0, H_) - lat0) * 110574).astype(np.float32)[:, None]
        # nhiễu "giá trị" (value noise) nhiều tầng theo toạ độ mét: loang tự nhiên, không lặp thành sọc chéo như bản sin cũ
        def tang(c, seed):
            gx, gy = X / c, Y / c
            ix, iy = np.floor(gx), np.floor(gy)
            fx, fy = gx - ix, gy - iy
            fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
            def h(a, b):
                v = np.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453
                return v - np.floor(v)
            return ((h(ix, iy) * (1 - fx) + h(ix + 1, iy) * fx) * (1 - fy) + (h(ix, iy + 1) * (1 - fx) + h(ix + 1, iy + 1) * fx) * fy) * 2 - 1
        k = 1.0 + 0.045 * tang(140.0, 1) + 0.03 * tang(47.0, 2) + 0.02 * tang(17.0, 3)
        if mpp < 1.5:
            k += 0.025 * tang(3.1, 4)
        a *= k[..., None]
        np.clip(a, 0, 255, out=a)
        a = a.astype(np.uint8)
        return to_bong(Image.fromarray(a).resize((Wt, Ht), Image.LANCZOS), la0, fa0, la1, fa1)

    W = 4096
    H = int(round(W * cao_m / rong_m))
    big = ve(lon0, lat0, lon1, lat1, W, H)
    big.save(os.path.join(OUT, 'map_1963_4096.webp'), 'WEBP', quality=80)
    big.resize((2048, int(round(2048 * H / W))), Image.LANCZOS).save(os.path.join(OUT, 'map_1963_2048.webp'), 'WEBP', quality=82)
    meta['anh'] = {'2048': 'map_1963_2048.webp', '4096': 'map_1963_4096.webp', 'W': W, 'H': H}
    # mặt nạ "chỗ mọc cỏ" cho búi cỏ 3D khi bay sát (09/12 "làm 4"): 6 m mỗi điểm, 255 = đồi cỏ, 210 = đầm, 120 = rừng thưa,
    # 0 = đường, nhà, khu dân cư, hồ, vườn, rừng rậm (không mọc búi cỏ)
    MW, MH = int(round(rong_m / 6)), int(round(cao_m / 6))
    mk = Image.new('L', (MW, MH), 255); md_ = ImageDraw.Draw(mk)
    def MPt(lon, lat): return ((lon - lon0) / (lon1 - lon0) * MW, (lat1 - lat) / (lat1 - lat0) * MH)
    for ten_, v_ in (('rung', 120), ('dam', 210), ('khu', 0), ('vuon', 0), ('rung_ram', 0), ('nuoc', 0)):
        for q in L.get(ten_, []):
            if len(q) >= 3: md_.polygon([MPt(*c) for c in q], fill=v_)
    for r in L['duong']:
        md_.line([MPt(*c) for c in r['pts']], fill=0, width=3)
    mk.save(os.path.join(OUT, 'co_mask_1963.png'), optimize=True)
    meta['co_mask'] = {'tep': 'co_mask_1963.png', 'm_moi_diem': 6, 'cach_dung': 'xám: 255 đồi cỏ, 210 đầm, 120 rừng thưa, 0 không mọc cỏ; hàng 0 = phía Bắc'}
    # 30 ô nét: lưới 6 × 5 theo đúng ranh lưới độ cao (ô cạnh nhau chung mép), mỗi ô ~1400 × 1280 m, ~0,9 m mỗi điểm ảnh
    OC, OR, TW = 6, 5, 1536
    os.makedirs(os.path.join(OUT, 'o'), exist_ok=True); os.makedirs(os.path.join(OUT, 'o2'), exist_ok=True)
    o_ds = []
    for r in range(OR):
        for c in range(OC):
            i0, i1 = round(c * (nx - 1) / OC), round((c + 1) * (nx - 1) / OC)
            j0, j1 = round(r * (ny - 1) / OR), round((r + 1) * (ny - 1) / OR)
            la0, la1 = lon0 + i0 / (nx - 1) * (lon1 - lon0), lon0 + i1 / (nx - 1) * (lon1 - lon0)
            fa1, fa0 = lat1 - j0 / (ny - 1) * (lat1 - lat0), lat1 - j1 / (ny - 1) * (lat1 - lat0)
            th = int(round(TW * ((fa1 - fa0) * 110574) / ((la1 - la0) * 111320 * kx)))
            ten = 'o/o_%d_%d.webp' % (r, c)
            ve(la0, fa0, la1, fa1, TW, th).save(os.path.join(OUT, ten), 'WEBP', quality=80)
            # bản nét gấp đôi (~0,45 m/điểm) chỉ cho máy tính — điện thoại tốn bộ nhớ gấp 4 dễ treo (anh Kha 08/12 "thử hết")
            ten2 = 'o2/o_%d_%d.webp' % (r, c)
            ve(la0, fa0, la1, fa1, TW * 2, th * 2).save(os.path.join(OUT, ten2), 'WEBP', quality=78)
            o_ds.append({'tep': ten, 'tep2': ten2, 'i0': i0, 'i1': i1, 'j0': j0, 'j1': j1})
    meta['o_net'] = {'cot': OC, 'hang': OR, 'rong_px': TW, 'ds': o_ds, 'cach_dung': 'ô (i0..i1, j0..j1) theo chỉ số lưới độ cao; hàng 0 = phía Bắc'}
    json.dump(meta, open(os.path.join(OUT, 'meta_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))   # ghi gọn (09/12: nhẹ hơn khi tải)

    # ---------- vị trí nhà (để cây tránh) ----------
    # mỗi nhà = một hình chữ nhật xoay: tâm (m, gốc ở giữa khung, x Đông, z Nam), dài, rộng (dm), góc (0,1°), loại (0 gạch, 1 gỗ/lá)
    lonc, latc = (lon0 + lon1) / 2, (lat0 + lat1) / 2
    MX, MY = rong_m / (lon1 - lon0), cao_m / (lat1 - lat0)

    def xz(lon, lat):
        return (lon - lonc) * MX, -(lat - latc) * MY

    nha_ra = []

    def tu_da_giac(lst, loai):
        for f in lst:
            x, y = f[0], f[1]
            pts = [xz(lon0 + x / 1e5, lat0 + y / 1e5)]
            for i in range(2, len(f) - 1, 2):
                x += f[i]; y += f[i + 1]
                pts.append(xz(lon0 + x / 1e5, lat0 + y / 1e5))
            a = np.array(pts)
            if len(a) < 3:
                continue
            c = a.mean(0)
            u, s, vt = np.linalg.svd(a - c, full_matrices=False)
            ax = vt[0]
            pr = (a - c) @ vt.T
            l, w = np.ptp(pr[:, 0]), np.ptp(pr[:, 1])
            mid = c + vt[0] * (pr[:, 0].max() + pr[:, 0].min()) / 2 + vt[1] * (pr[:, 1].max() + pr[:, 1].min()) / 2
            goc = math.degrees(math.atan2(-ax[1], ax[0]))      # góc so với hướng Đông, ngược chiều kim đồng hồ khi nhìn từ trên
            nha_ra.append((mid[0], mid[1], max(l, 3), max(w, 3), goc, loai))

    def tu_hcn(lst, loai):
        for r in lst:
            x, z = xz(lon0 + r[0] / 1e6, lat0 + r[1] / 1e6)
            nha_ra.append((x, z, r[2] / 10, r[3] / 10, r[4] / 10, loai))

    tu_da_giac(L.get('nha', []), 0); tu_hcn(L.get('nha_hcn', []), 0)
    tu_da_giac(L.get('nha_go', []), 1); tu_hcn(L.get('nha_go_hcn', []), 1)
    # bỏ khối "nhà" có tâm nằm giữa mặt hồ (nét chữ / ký hiệu in trên mặt nước bị dò nhầm thành nhà)
    hm = Image.new('L', (int(rong_m / 5), int(cao_m / 5)), 0); hd = ImageDraw.Draw(hm)
    for q in L.get('nuoc', []):
        if len(q) >= 3: hd.polygon([((c[0] - lon0) / (lon1 - lon0) * hm.width, (lat1 - c[1]) / (lat1 - lat0) * hm.height) for c in q], fill=1)
    HM = np.array(hm)
    truoc = len(nha_ra)
    nha_ra[:] = [h for h in nha_ra if not HM[min(HM.shape[0] - 1, max(0, int((h[1] + cao_m / 2) / 5))), min(HM.shape[1] - 1, max(0, int((h[0] + rong_m / 2) / 5)))]]
    print('bỏ', truoc - len(nha_ra), 'khối nằm giữa mặt hồ')
    # (sa bàn, anh Kha 07/12: bỏ nhà 3D — danh sách nhà chỉ dùng để rừng thông tránh chỗ có nhà)

    # ---------- rừng thông: điểm trồng cây trong vùng rừng của bản đồ, tránh đường, nhà, hồ ----------
    R = 5.0                                            # mét mỗi ô mặt nạ
    mw, mh = int(rong_m / R), int(cao_m / R)
    mask = Image.new('L', (mw, mh), 0)
    md = ImageDraw.Draw(mask)

    def MP(lon, lat):
        return ((lon - lon0) / (lon1 - lon0) * mw, (lat1 - lat) / (lat1 - lat0) * mh)
    for q in L.get('rung', []):
        if len(q) >= 3: md.polygon([MP(*c) for c in q], fill=1)
    for q in L.get('rung_ram', []):
        if len(q) >= 3: md.polygon([MP(*c) for c in q], fill=2)
    for key in ('nuoc', 'khu', 'vuon'):
        for q in L.get(key, []):
            if len(q) >= 3: md.polygon([MP(*c) for c in q], fill=0)
    for r in L['duong'] + L.get('duong_mat', []):
        md.line([MP(*c) for c in r['pts']], fill=0, width=4)
    for x, z, l, w, g_, t in nha_ra:
        cx, cy = (x + rong_m / 2) / R, (z + cao_m / 2) / R
        rr = max(l, w) / R / 2 + 2
        md.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=0)
    M = np.array(mask)
    rng = np.random.default_rng(1963)
    cay = []
    for loai, buoc in ((1, 26.0), (2, 15.0)):          # rừng thưa: ~1 cây / 26 m; rừng rậm: ~1 cây / 15 m
        gx_ = np.arange(-rong_m / 2, rong_m / 2, buoc); gz_ = np.arange(-cao_m / 2, cao_m / 2, buoc)
        X, Z = np.meshgrid(gx_, gz_)
        X = X + rng.uniform(-0.45, 0.45, X.shape) * buoc; Z = Z + rng.uniform(-0.45, 0.45, Z.shape) * buoc
        ix = np.clip(((X + rong_m / 2) / R).astype(int), 0, mw - 1); iz = np.clip(((Z + cao_m / 2) / R).astype(int), 0, mh - 1)
        ok = M[iz, ix] == loai
        for x, z in zip(X[ok], Z[ok]):
            cay.append((round(x), round(z), int(rng.integers(70, 130))))
    rng.shuffle(cay)                                   # xáo để điện thoại chỉ vẽ một phần đầu danh sách mà vẫn đều khắp
    C = np.array(cay, dtype='<i2')
    C.tofile(os.path.join(OUT, 'pines_1963.bin'))
    meta['cay'] = {'tep': 'pines_1963.bin', 'so': len(C), 'cach_ghi': 'int16 x3: x, z (m), cỡ (% so với cây chuẩn ~22 m); đã xáo thứ tự',
                   'cach_dung': 'trồng trong vùng "rừng" (thưa ~26 m/cây) và "rừng rậm" (~15 m/cây) của bản đồ 1963, tránh đường, nhà, hồ — minh hoạ, không phải đếm cây thật'}

    # ---------- hình mốc dựng đứng (anh Kha 08/12 "làm 1 2"): hình Spark đã có, đặt đúng công trình số N trên bản đồ 1963 ----------
    P63 = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/1963/du_lieu/places_1963.json'), encoding='utf-8'))['dia_diem']
    CT_ = {c['so']: c for c in L.get('cong_trinh', [])}
    moc = []
    for q in P63:
        h = q.get('hinh')
        if not h or q.get('so') not in CT_ or 'Võ Bị' in (q.get('ten_1963') or ''):   # không đưa trường quân sự lên làm mốc
            continue
        tep = ('../tranh_ai/icon_%s.webp' % h) if h.endswith('_1963') else ('../../../assets/vn/moc_%s.webp' % h)
        if not os.path.exists(os.path.normpath(os.path.join(OUT, tep))):
            continue
        c = CT_[q['so']]
        moc.append({'so': q['so'], 'ten': q.get('ten_1963'), 'lon': c['lon'], 'lat': c['lat'], 'hinh': tep})
    meta['moc'] = moc
    # ---------- mặt hồ ----------
    meta['nuoc'] = [[[round(a, 1) for a in xz(*c)] for c in q] for q in L.get('nuoc', []) if len(q) >= 3]
    json.dump(meta, open(os.path.join(OUT, 'meta_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))   # ghi gọn (09/12: nhẹ hơn khi tải)

    # ---------- nơi có chuyện trong khung ----------
    st = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/chuyen_xua/stories_old_photos.json'), encoding='utf-8'))
    # Ghim đặt ĐÚNG chỗ in trên bản đồ 1963 (anh Kha 07/12 "vị trí tùm lum"): chỉ lấy nơi có liên kết bản đồ 1963
    # (the_1963.so = công trình số N; the_1963.nhan = tên hồ, ấp in trên bản đồ, hoặc điểm ký ức toạ độ OSM).
    # Toạ độ ước trong file chuyện (sai số tới 300 m) và chuyện chung (món ăn, nghề…) KHÔNG đặt ghim trên sa bàn.
    CT = {str(c['so']): c for c in L.get('cong_trinh', [])}
    DD = {d['ten']: d for d in L.get('dia_danh', [])}
    KU = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/1963/du_lieu/memories_1963.json'), encoding='utf-8')).get('nhan', {})
    ra, bo_ghim = [], 0
    for n in st['noi']:
        t = n.get('the_1963') or {}
        if not n.get('chuyen_ke') or not t:
            bo_ghim += 1
            continue
        if 'so' in t and str(t['so']) in CT:
            c = CT[str(t['so'])]; vt = 'công trình số %s trên bản đồ 1963 (%s)' % (c['so'], c['ten'])
        elif 'nhan' in t and t['nhan'] in DD:
            c = DD[t['nhan']]; vt = 'tên "%s" in trên bản đồ 1963' % t['nhan']
        elif 'nhan' in t and KU.get(t['nhan'], {}).get('lon') is not None:
            c = KU[t['nhan']]; vt = 'bản đồ 1963 không in tên; toạ độ OpenStreetMap'
        else:
            bo_ghim += 1
            continue
        if not (lon0 <= c['lon'] <= lon1 and lat0 <= c['lat'] <= lat1):
            continue
        n = dict(n, lon=c['lon'], lat=c['lat'], vi_tri=vt)
        ck = n['chuyen_ke']
        anh = [{'tep': '../../' + a['tep'].split('ban_do_da_lat/', 1)[1] if a['tep'].startswith('ban_do_da_lat/') else a['tep'],
                'nam': a.get('nam', ''), 'thay_gi': a.get('thay_gi', ''), 'tac_gia': a.get('tac_gia', ''), 'giay_phep': a.get('giay_phep', ''),
                'trang': a.get('trang', '')} for a in (n.get('anh') or [])[:3]]
        ra.append({'id': n['id'], 'ten': n['ten_nay'], 'ten_cu': n.get('ten_cu'), 'lon': n['lon'], 'lat': n['lat'],
                   'tieu_de': ck.get('tieu_de', ''), 'cau_mo': ck.get('cau_mo', ''), 'bai_ke': ck.get('bai_ke', ''),
                   'nguon': (ck.get('nguon') or [])[:6], 'anh': anh, 'vi_tri': n['vi_tri']})
    # công trình đánh số trên bản đồ 1963 có dữ liệu (places_1963.json) mà chưa có chuyện riêng → ghim + thẻ ngắn
    # (tên 1963, nay là gì, mốc năm, nguồn) — anh Kha 08/12 "làm 3": đủ công trình + tìm được trên sa bàn
    da_co = {str((n.get('the_1963') or {}).get('so')) for n in st['noi'] if (n.get('the_1963') or {}).get('so') is not None and n.get('chuyen_ke')}
    P63 = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/1963/du_lieu/places_1963.json'), encoding='utf-8'))['dia_diem']
    ct_ra = []
    for q in P63:
        k = str(q['so'])
        if k in da_co or k not in CT or k in ('77', '82', '83', '84') or 'Võ Bị' in (q.get('ten_1963') or ''):   # không kể chuyện quân sự: không thẻ ngắn cho Võ Bị (84), sân tập (77), Hiến binh (82), ĐH Quân sự (83)
            continue
        c = CT[k]
        if not (lon0 <= c['lon'] <= lon1 and lat0 <= c['lat'] <= lat1):
            continue
        nay = q.get('nay') or {}
        ct_ra.append({'so': q['so'], 'ten_1963': q.get('ten_1963') or c.get('ten'), 'nay': nay.get('ten', ''), 'mo_ta': nay.get('mo_ta', ''),
                      # mốc một nguồn ghi "(chưa chắc)"; nguồn = nguồn phần "nay" + nguồn các mốc (soát 09/12: thẻ 9, 34, 55 có mốc mà không hiện nguồn)
                      'moc': [{'nam': m.get('nam', ''), 'su_kien': m.get('su_kien', '') + (' (một nguồn, chưa chắc)' if m.get('mot_nguon') else '')} for m in (q.get('moc') or [])][:8],
                      'nguon': list(dict.fromkeys([u.get('link') if isinstance(u, dict) else u for u in (nay.get('nguon') or [])][:4]
                                                  + [u.get('link') if isinstance(u, dict) else u for m in (q.get('moc') or [])[:8] for u in (m.get('nguon') or [])]))[:6],
                      'lon': c['lon'], 'lat': c['lat']})
    # ---- ghim / hình mốc không nằm chắn giữa đường (anh Kha 08/12): điểm nào cách mép đường < 22 m thì dời ra chỗ trống gần nhất (≤ 70 m) ----
    HO_M = 22.0
    NUA = {1: 8.0, 2: 6.5, 3: 5.0, 4: 3.5}
    SA, SB, SW = [], [], []
    for r in L['duong']:
        q = [m_xy(*c) for c in r['pts']]
        for a_, b_ in zip(q, q[1:]):
            SA.append(a_); SB.append(b_); SW.append(NUA.get(r['loai'], 3.5))
    SA, SB, SW = np.array(SA), np.array(SB), np.array(SW)
    def ho_duong(x, y, chon):                          # khoảng trống tới mép đường gần nhất (m)
        A_, B_, W_ = SA[chon], SB[chon], SW[chon]
        d_ = B_ - A_; L2 = (d_ ** 2).sum(1); L2[L2 == 0] = 1
        t_ = np.clip(((x - A_[:, 0]) * d_[:, 0] + (y - A_[:, 1]) * d_[:, 1]) / L2, 0, 1)
        px_ = A_[:, 0] + t_ * d_[:, 0]; py_ = A_[:, 1] + t_ * d_[:, 1]
        return (np.hypot(px_ - x, py_ - y) - W_).min() if len(W_) else 1e9
    da_doi = []
    def ne_duong(o, ten):
        x, y = m_xy(o['lon'], o['lat'])
        gan = (np.minimum(SA[:, 0], SB[:, 0]) < x + 120) & (np.maximum(SA[:, 0], SB[:, 0]) > x - 120) & (np.minimum(SA[:, 1], SB[:, 1]) < y + 120) & (np.maximum(SA[:, 1], SB[:, 1]) > y - 120)
        if ho_duong(x, y, gan) >= HO_M:
            return
        for r_ in range(5, 75, 5):
            tot = None
            for k_ in range(24):
                g_ = k_ * math.pi / 12
                h_ = ho_duong(x + r_ * math.cos(g_), y + r_ * math.sin(g_), gan)
                if h_ >= HO_M and (tot is None or h_ < tot[0]):
                    tot = (h_, x + r_ * math.cos(g_), y + r_ * math.sin(g_))
            if tot:
                o['lon'], o['lat'] = [round(v, 6) for v in xy_ll(tot[1], tot[2])]
                da_doi.append('%s (%d m)' % (ten, r_))
                return
    # hình mốc cho CẢNH (thác, hồ, thung lũng — không phải công trình đánh số): cắm đúng chỗ ghim của nơi đó (Spark đợt 73)
    MOC_CANH = {'thac_cam_ly': 'thac_cam_ly_1963', 'ho_than_tho': 'ho_than_tho_1963', 'thung_lung_tinh_yeu': 'thung_lung_tinh_yeu_1963'}
    for r in ra:
        h = MOC_CANH.get(r['id'])
        if h and os.path.exists(os.path.join(ROOT, 'ban_do_da_lat/1963/tranh_ai/icon_%s.webp' % h)):
            meta['moc'].append({'so': None, 'id': r['id'], 'ten': r['ten'], 'lon': r['lon'], 'lat': r['lat'], 'hinh': '../tranh_ai/icon_%s.webp' % h})
    # hình mốc to (bề ngang ~55–190 m tuỳ khoảng nhìn) nên cần chỗ trống rộng hơn ghim (anh Kha 09/12 "biểu tượng bị đè ra đường"):
    # cách mép đường ≥ 40 m, tìm trong 80 m quanh chỗ in trên bản đồ 1963, không rơi xuống hồ; ghi khoảng trống còn lại (ho) để trang thu nhỏ hình nếu chật
    HO_MOC = 40.0
    NUOC_XY = [[m_xy(*c) for c in q] for q in L.get('nuoc', []) if len(q) >= 3]
    def tren_nuoc(x, y):
        return any(trong(np.array([x]), np.array([y]), q)[0] for q in NUOC_XY)
    def ne_moc(o, ten):
        x, y = m_xy(o['lon'], o['lat'])
        gan = (np.minimum(SA[:, 0], SB[:, 0]) < x + 220) & (np.maximum(SA[:, 0], SB[:, 0]) > x - 220) & (np.minimum(SA[:, 1], SB[:, 1]) < y + 220) & (np.maximum(SA[:, 1], SB[:, 1]) > y - 220)
        h0 = ho_duong(x, y, gan)
        if h0 >= HO_MOC:
            o['ho'] = round(float(min(h0, 200)), 1); return
        tot = (h0, x, y, 0)
        for r_ in range(5, 85, 5):                       # dời tối đa 80 m; vẫn chật thì trang thu nhỏ hình (ho)
            for k_ in range(24):
                g_ = k_ * math.pi / 12; xx, yy = x + r_ * math.cos(g_), y + r_ * math.sin(g_)
                h_ = ho_duong(xx, yy, gan)
                if h_ > tot[0] + 0.5 and not tren_nuoc(xx, yy):
                    tot = (h_, xx, yy, r_)
            if tot[0] >= HO_MOC:
                break
        if tot[3]:
            o['lon'], o['lat'] = [round(v, 6) for v in xy_ll(tot[1], tot[2])]
            da_doi.append('%s (%d m, trống %d m)' % (ten, tot[3], tot[0]))
        o['ho'] = round(float(min(tot[0], 200)), 1)
    for o in meta['moc']:
        ne_moc(o, o.get('ten') or o.get('id') or '')
    for o in ra + ct_ra:
        ne_duong(o, o.get('ten') or o.get('ten_1963') or '')
    # nơi có hình mốc thì ghim theo đúng chỗ hình (đã dời) cho tên bám đầu hình
    for o in ra + ct_ra:
        for m_ in meta['moc']:
            if m_.get('so') is not None and str(m_['so']) in (o.get('vi_tri') or '') and ('số %s ' % m_['so']) in (o.get('vi_tri') or ''):
                o['lon'], o['lat'] = m_['lon'], m_['lat']
    for m_ in meta['moc']:                                # cảnh (thác, hồ…): ghim theo hình đã dời
        if m_.get('so') is None and m_.get('id'):
            for o in ra:
                if o['id'] == m_['id']:
                    o['lon'], o['lat'] = m_['lon'], m_['lat']
    json.dump(meta, open(os.path.join(OUT, 'meta_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))   # ghi gọn (09/12: nhẹ hơn khi tải)
    print('dời khỏi mặt đường:', len(da_doi), '·', ', '.join(da_doi[:40]))
    json.dump({'nguon': 'ban_do_da_lat/chuyen_xua/stories_old_photos.json + ban_do_da_lat/1963/du_lieu/places_1963.json', 'noi': ra, 'cong_trinh': ct_ra},
              open(os.path.join(OUT, 'places_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from goi_3d_1963 import goi                      # tấm ghép hình mốc + độ cao, cây nén gzip (09/12: nhẹ hơn khi tải)
    goi(OUT, meta)
    json.dump(meta, open(os.path.join(OUT, 'meta_3d.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))   # ghi gọn (09/12: nhẹ hơn khi tải)
    print('lưới %dx%d, cao %.0f–%.0f m · ảnh %dx%d · %d nơi có ghim đúng chỗ 1963 (%d chuyện không có vị trí 1963, không ghim) · %d công trình 1963 thẻ ngắn · %d cây · %d hồ' % (nx, ny, g.min(), g.max(), W, H, len(ra), bo_ghim, len(ct_ra), meta['cay']['so'], len(meta['nuoc'])))


if __name__ == '__main__':
    main(sys.argv[1])
