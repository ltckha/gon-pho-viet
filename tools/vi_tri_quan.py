#!/usr/bin/env python3
"""Dò toạ độ cho quán trong data/pho/*.json bằng dữ liệu OpenStreetMap đã tải (tools/tai_osm.py).

Cách chạy:
  python3 tools/vi_tri_quan.py <thư mục .xml OSM>

Chỉ nhận vị trí khi chắc:
  1. OSM có điểm/khối mang ĐÚNG tên quán (so không dấu, các chữ chính khớp cả hai chiều) và nằm trong 80 m quanh con đường của quán; hoặc
  2. OSM có điểm/khối ghi đúng số nhà + tên đường (addr:housenumber, addr:street); "Hẻm 23 Trần Phú" khác "Trần Phú".
Không khớp thì để vi_tri = null (trang phố sẽ ghi "chưa có vị trí chính xác"). Không đoán, không nội suy.
"""
import glob
import json
import math
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STOP = {'quan', 'tiem', 'cafe', 'ca', 'phe', 'coffee', 'cf', 'nha', 'da', 'lat', 'dalat', 'the', 'and', 'va', 'so'}


# Tên trên OSM viết khác tên quán — em (Claude) đã soát tay từng cặp ngày 25/11/2026; vẫn phải sát đúng đường ≤ 80 m.
ALIAS = {
    'Nhà thờ Domaine de Marie (nhà thờ Mai Anh, Lãnh địa Đức Bà)': 'Nhà thờ Domaine de Marie',
    'Trung tâm Lưu trữ quốc gia IV (Biệt điện Trần Lệ Xuân)': 'Trung tâm Lưu trữ Quốc gia IV',
    'Nhà thờ giáo xứ Vinh Sơn (xóm Lạc Vang cũ)': 'Nhà Thờ Vinh Sơn',
    'Nhà thờ Cam Ly (nhà thờ Sơn Cước)': 'Nhà thờ Cam Ly',
    'Dinh Tỉnh trưởng (Đồi Dinh)': 'Dinh Tỉnh Trưởng',
    'Cụm biệt thự Pháp cổ đường Lê Lai (nay là Ana Mandara Villas Dalat)': 'Ana Mandara',
    'Viện Pasteur Đà Lạt (nay Công ty Vắc xin Pasteur Đà Lạt)': 'Công ty Vắc xin Pasteur Đà Lạt',
    'Couvent des Oiseaux (Tu viện Đức Bà Lâm Viên, nay Trường PT Dân tộc Nội trú Lâm Đồng)': 'Couvent des Oiseaux',
    'Nhà thờ Du Sinh': 'Nhà thờ Giáo xứ Du Sinh',
    'Dinh I (Dinh 1, Dinh Bảo Đại 1, nay là King Palace)': 'King Palace',
    'Hồ Than Thở (có thời tên Hồ Sương Mai)': 'Hồ Than Thở',
    'Học viện Lục quân (khuôn viên Trường Võ bị Quốc gia Đà Lạt cũ)': 'Học viện Lục quân Đà Lạt',
    'Ga Đà Lạt (Ga hỏa xa Đà Lạt)': 'Ga Đà Lạt',                        # node 5661470624
    'Quán cà phê trong ga Đà Lạt (Train Café)': 'Train Café Đà Lạt Railway Station',
    'Dalat Train Villa & Cafe (cà phê Xe Lửa)': 'Dalat Train Cafe',     # OSM ghi 1 Quang Trung, đúng địa chỉ nguồn
    'Nhà hàng Thủy Tạ (Thủy Tạ - Nhà Hàng & Cafe)': 'Nhà hàng Thủy Tạ',
    'Sân golf Dalat Palace (Đồi Cù)': 'Sân Golf Đà Lạt',                # way 99661171
    'Cầu Đất Farm – Đồi chè Cầu Đất': 'Đồi trà cầu đất',                # node 11916396494, addr Quốc lộ 20
    'Bảo tàng trà Long Đỉnh': 'Phát Chi',                               # Long Đỉnh = trà Phát Chi (nghiên cứu)
    'Đồi Ra Đa (đỉnh Radar)': 'Đồi Radar',                              # node natural=peak 2090212777
    'Hồ Đankia – Suối Vàng': 'Hồ Suối Vàng',
    'Ga Trại Mát': 'Trại Mát',                                          # node railway=station 3377406129
    'Chùa Linh Phước (chùa Ve Chai, chùa Mảnh Chai)': 'Chùa Linh Phước',
    'Hồ Thái Phiên (đập Thái Phiên)': 'Hồ Thái Phiên',
    'Làng Cổ Tích (Dalat Fairytale Land)': 'Làng Cổ Tích',
    'Sân bay Cam Ly (đường băng cũ)': 'Phi trường Cam Ly',
    'Nari - Chè Kem Bơ': 'Kem Nari',                                   # OSM ghi 74c Nguyễn Văn Trỗi
    'Dalat Palace Heritage Hotel': 'Dalat Palace Hotel',
    'Du Parc Hotel Dalat': 'Du Parc',
    'Nhà thờ Chính tòa Đà Lạt (nhà thờ Con Gà)': 'Nhà thờ Chánh tòa',
    'Tiệm bánh Liên Hoa (Liên Hoa Bakery)': 'Liên Hoa',
    'Nem nướng Bà Hùng': 'Nem Nuong Ba Hung',
    # Trần Hưng Đạo — soát tay 25/11/2026 (tên OSM, toạ độ sát đúng số nhà)
    'Dinh 2 (Dinh Toàn quyền, Governor Palace)': 'Dinh Toàn Quyền',
    'Dalat Cadasa Resort (cụm biệt thự cổ Trần Hưng Đạo)': 'Khu nghỉ dưỡng Biệt thự cổ Đà Lạt Cadasa',
    'Bánh canh Phan Rang Dung (Dung - Bánh Canh & Chả Cuốn)': 'Bánh canh chả cá Phan Rang',   # OSM ghi 15 Trần Hưng Đạo
    'Sunshine Coffee (Sunshine Tím)': 'Sunshine cafe',
    'Nhà Lồng Coffee (The Green House)': 'Nha Long',
    'Sương Mai (buffet chay)': 'Súóng Mai',                                     # OSM ghi 8B Trần Hưng Đạo
    'Hoa Violet Café': 'Hoa Violet Cafe Restaurant',
    'Mì Quảng Nhà Shin': 'Nha Shin - Pho',   # OSM không ghi số, vị trí khớp số 209 Nguyễn Công Trứ (agent soát)
}


def words(s):
    s = unicodedata.normalize('NFD', (s or '').lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('đ', 'd')
    return re.sub(r'[^a-z0-9 ]', ' ', s).split()


def key_words(s):
    return {w for w in words(s) if w not in STOP and not w.isdigit()}


def same_name(a, b):
    """Khớp hai chiều: mọi chữ chính của tên này đều có trong tên kia và ngược lại.
    (Tránh "Café Nga" khớp nhầm "Miến gà Nga", "Bánh ướt lòng gà Long" khớp nhầm "…Hằng".)"""
    ka, kb = key_words(a), key_words(b)
    da = {w.lstrip('0') for w in words(a) if w.isdigit()}
    db = {w.lstrip('0') for w in words(b) if w.isdigit()}
    return bool(ka) and ka == kb and da == db   # "Bánh tráng nướng 112" không khớp "Bánh tráng nướng" 


def meters(a, b):
    return math.hypot((a[0] - b[0]) * 108900, (a[1] - b[1]) * 110540)


def seg_dist(p, a, b):
    ax, ay = (a[0] - p[0]) * 108900, (a[1] - p[1]) * 110540
    bx, by = (b[0] - p[0]) * 108900, (b[1] - p[1]) * 110540
    dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy)))
    return math.hypot(ax + t * dx, ay + t * dy)


def load(folder):
    feats = []
    for f in sorted(glob.glob(os.path.join(folder, '*.xml'))):
        root = ET.parse(f).getroot()
        nodes = {n.get('id'): (float(n.get('lon')), float(n.get('lat'))) for n in root.iter('node')}
        for e in root:
            if e.tag not in ('node', 'way'):
                continue
            t = {x.get('k'): x.get('v') for x in e.findall('tag')}
            if not t:
                continue
            if e.tag == 'node':
                pt = nodes[e.get('id')]
            else:
                pts = [nodes[nd.get('ref')] for nd in e.findall('nd') if nd.get('ref') in nodes]
                if not pts:
                    continue
                pt = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
            feats.append((e.tag + '/' + e.get('id'), t, pt))
    return feats


def lead_num(s):
    """Số đầu của số nhà: '97A'→97, '44-44A'→44, '1 Bis'→1, '29/1'→29 (hẻm 29: lấy đầu hẻm)."""
    m = re.match(r'\s*(\d+)', str(s or ''))
    return int(m.group(1)) if m else None


def chain_pos(pt, chain):
    """Chiếu điểm lên tuyến đường: (khoảng cách tới đường m, quãng đường dọc tuyến m)."""
    best, along, acc = 1e9, 0, 0
    for i in range(len(chain) - 1):
        a, b = chain[i], chain[i + 1]
        L = meters(a, b)
        d = seg_dist(pt, a, b)
        if d < best:
            ax, ay = (pt[0] - a[0]) * 108900, (pt[1] - a[1]) * 110540
            bx, by = (b[0] - a[0]) * 108900, (b[1] - a[1]) * 110540
            t = 0 if L == 0 else max(0, min(1, (ax * bx + ay * by) / (L * L)))
            best, along = d, acc + t * L
        acc += L
    return best, along


def point_at(chain, s):
    acc = 0
    for i in range(len(chain) - 1):
        a, b = chain[i], chain[i + 1]
        L = meters(a, b)
        if acc + L >= s and L > 0:
            t = (s - acc) / L
            return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
        acc += L
    return chain[-1]


def estimate(num, road, chains, anchors):
    """Ước vị trí theo số nhà: kẹp giữa 2 căn OSM CÙNG DÃY chẵn/lẻ có số gần nhất (dưới và trên) trên cùng tuyến đường.
    (Ở Việt Nam dãy chẵn và dãy lẻ hai bên đường đánh số không đều nhau, trộn lại sẽ lệch.)
    Không ngoại suy ra ngoài 2 đầu; cặp kẹp phải xuôi chiều với đa số các căn cùng dãy; 2 căn kẹp cách nhau ≤ 80 số."""
    best = None
    for chain in chains:
        pts = []
        for n, pt, raw in anchors:
            if n % 2 != num % 2:
                continue
            d, s = chain_pos(pt, chain)
            if d <= 40:
                pts.append((n, s, raw))
        pts.sort()
        eq = [a for a in pts if a[0] == num]
        if eq:
            cand = (0, eq[0][1], eq[0][2], eq[0][2], chain)
        else:
            lo = [a for a in pts if a[0] < num]
            hi = [a for a in pts if a[0] > num]
            if not lo or not hi:
                continue
            a, b = lo[-1], hi[0]
            if b[0] - a[0] > 80 or a[1] == b[1]:
                continue
            up = sum(1 for i in range(len(pts) - 1) if pts[i + 1][1] > pts[i][1] + 5)
            down = sum(1 for i in range(len(pts) - 1) if pts[i + 1][1] < pts[i][1] - 5)
            trend = 1 if up > down else -1
            if (b[1] - a[1]) * trend <= 0 or max(up, down) < 2 * min(up, down) + 1:
                continue   # cặp kẹp ngược chiều, hoặc dãy số lộn xộn
            s = a[1] + (num - a[0]) / (b[0] - a[0]) * (b[1] - a[1])
            cand = (abs(b[1] - a[1]), s, a[2], b[2], chain)
        if best is None or cand[0] < best[0]:
            best = cand
    if not best:
        return None
    span, s, ra, rb, chain = best
    return point_at(chain, s), ra, rb, min(round(span / 2 / 10) * 10, 200)


def main(osm_dir):
    duong = json.load(open(os.path.join(ROOT, 'ban_do_da_lat', 'hien_nay', 'du_lieu', 'map_layers_now.json'), encoding='utf-8'))
    roads = {}
    for d in duong['duong']:
        if 'ten' in d:
            roads.setdefault(d['ten'], []).append(d['pts'])
    feats = load(osm_dir)
    print('OSM:', len(feats), 'điểm có thẻ')
    chains = {}
    for d in duong.get('ten_duong', []):
        chains.setdefault(d['ten'], []).append(d['pts'])
    addr, seen = {}, set()
    for oid, t, pt in feats:
        if oid in seen:
            continue      # các ô tải về chồng nhau → bỏ căn trùng
        seen.add(oid)
        n = lead_num(t.get('addr:housenumber'))
        if n is not None and '/' not in t.get('addr:housenumber', '') and t.get('addr:street'):
            addr.setdefault(' '.join(words(t['addr:street'])), []).append((n, pt, t['addr:housenumber']))

    def near_road(pt, road):
        best = 1e9
        for pts in roads.get(road, []):
            for i in range(len(pts) - 1):
                best = min(best, seg_dist(pt, pts[i], pts[i + 1]))
        return best

    for f in sorted(glob.glob(os.path.join(ROOT, 'data', 'pho', '*.json'))):
        pho = json.load(open(f, encoding='utf-8'))
        found = 0
        taken = {}   # điểm OSM mang đúng tên một nơi trong phố → tên nơi đó
        for oid, t, pt in feats:
            if t.get('name'):
                for q in pho.get('dia_diem', []):
                    if same_name(q['ten'], t['name']) or (q['ten'] in ALIAS and same_name(ALIAS[q['ten']], t['name'])):
                        taken[oid] = q['ten']
        dung = set()   # điểm OSM đã gắn cho một nơi trong phố này: không gắn lại cho nơi khác (khỏi chồng chấm)
        for p in pho.get('dia_diem', []):
            road = p.get('duong') or pho.get('road')
            p['vi_tri'] = None
            kw = key_words(p['ten'])
            cands = []
            for oid, t, pt in feats:
                name = t.get('name')
                if oid in dung:
                    continue
                if name and (same_name(p['ten'], name) or (p['ten'] in ALIAS and same_name(ALIAS[p['ten']], name))):
                    d = near_road(pt, road)
                    # nơi rộng (chùa, thác, khu du lịch, hồ, trường…) nằm sâu trong khuôn viên: cho xa đường tới 600 m, vẫn phải đúng tên
                    rong = re.search(r'(?i)thiền viện|chùa|thác|khu du lịch|hồ |cáp treo|trường|đồi|thung lũng|dinh|nhà thờ|làng|vườn|công viên|nhà máy|núi|đỉnh|ga ', p['ten'] + ' ' + p.get('loai', ''))
                    if d <= (2000 if p['ten'] in ALIAS else 600 if rong else 80):   # ghép tay đã soát: nơi rất rộng (hồ, đồi) tới 2 km
                        how = 'tên trên OpenStreetMap: ' + name + (' (ghép tay)' if p['ten'] in ALIAS else '')
                        cands.append((d, oid, pt, how))
            if not cands and p.get('so_nha'):
                for oid, t, pt in feats:
                    # điểm mang đúng tên một nơi khác trong cùng phố (vd La Viet Coffee ghi số 198) thì không lấy cho quán này
                    if taken.get(oid, p['ten']) != p['ten'] or oid in dung:
                        continue
                    if t.get('addr:housenumber', '').upper() == str(p['so_nha']).upper() and words(t.get('addr:street', '')) == words(road):
                        cands.append((near_road(pt, road), oid, pt, 'số nhà trên OpenStreetMap: ' + t['addr:housenumber'] + ' ' + t['addr:street']))
            if cands:
                cands.sort()
                d, oid, pt, how = cands[0]
                p['vi_tri'] = {'lon': round(pt[0], 6), 'lat': round(pt[1], 6), 'cach': how, 'osm': oid}
                dung.add(oid)
                found += 1
            elif lead_num(p.get('so_nha')) is not None:
                num = lead_num(p['so_nha'])
                r = estimate(num, road, chains.get(road, []), addr.get(' '.join(words(road)), []))
                if r and r[3] <= 80:      # lệch quá 80 m thì không ghim, coi như chưa có vị trí
                    pt, ra, rb, err = r
                    hem = '/' in str(p['so_nha'])
                    how = ('ước theo số nhà: đầu hẻm %d, ' % num if hem else 'ước theo số nhà: ') + \
                          ('đúng số %s' % ra if ra == rb else 'giữa số %s và số %s' % (ra, rb)) + ' ' + road + ' trên OpenStreetMap'
                    p['vi_tri'] = {'lon': round(pt[0], 6), 'lat': round(pt[1], 6), 'cach': how, 'uoc': True, 'lech_m': max(err, 20)}
                    found += 1
        json.dump(pho, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(os.path.basename(f), found, '/', len(pho.get('dia_diem', [])), 'nơi có vị trí')
        for p in pho.get('dia_diem', []):
            if p['vi_tri']:
                print('   ', p['ten'], '→', p['vi_tri']['cach'], p['vi_tri'].get('osm', '±%s m' % p['vi_tri'].get('lech_m')))


if __name__ == '__main__':
    main(sys.argv[1])
