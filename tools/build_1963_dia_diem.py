"""Gom nghiên cứu "năm 1963 là gì → nay là gì → qua các năm" của các công trình đánh số trên bản đồ Đà Lạt 1963
thành ban_do_da_lat/1963/du_lieu/places_1963.json, gắn hình Spark có sẵn (assets/vn/moc_*.webp).

Đầu vào: các file JSON kết quả nghiên cứu (mảng; mỗi phần tử: so, ten_1963, nay{ten, mo_ta, nguon}, cung_cho,
cung_cho_ghi_chu, moc[{nam, su_kien, nguon, chua_chac}], trang). Kết quả gốc lưu ở docs/research/1963_dia_diem/.

Chạy: python3 -I tools/build_1963_dia_diem.py docs/research/1963_dia_diem/nhom_*.json docs/research/1963_dia_diem/bo_sung_*.json
"""
import json, os, re, sys
from urllib.parse import urlparse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

# hình Spark có sẵn: số trên bản đồ → tên hình (chỉ những nơi chắc là cùng công trình)
HINH = {
    3: 'khach_san_palace', 6: 'cho_da_lat', 44: 'nha_tho_con_ga', 52: 'san_golf', 53: 'rap_hoa_binh',
    56: 'chua_linh_quang', 57: 'chua_linh_son', 66: 'thuy_ta', 71: 'domaine_de_marie',
    78: 'lang_nguyen_huu_hao', 81: 'dai_hoc_da_lat', 84: 'hoc_vien_luc_quan', 86: 'couvent_des_oiseaux',
    87: 'vien_pasteur', 102: 'lycee_yersin', 104: 'san_bay_cam_ly', 105: 'ga_da_lat',
    # Spark đợt 50 (docs/spark/dot50_moc_1963.md)
    18: 'dinh_tinh_truong', 20: 'nha_dia_du', 37: 'toa_hanh_chanh', 39: 'vien_hat_nhan', 41: 'benh_vien',
    69: 'nha_tho_tin_lanh', 70: 'tu_vien_cuu_the', 73: 'tu_vien_saint_paul', 80: 'truong_bui_thi_xuan', 101: 'dai_hoc_yersin',
    # Spark đợt 51 (docs/spark/dot51_moc_1963_bo_sung.md): dáng năm 1963, thay hình dáng nay
    6: 'cho_da_lat_1963', 44: 'nha_tho_lon_1963', 53: 'rap_hoa_binh_1963', 105: 'ga_da_lat_1963', 76: 'san_van_dong_1963', 72: 'lanh_dia_duc_ba_1963',
    # Spark đợt 69 (docs/spark/dot69_moc_1963_theo_anh.md): vẽ lại theo ảnh thật dùng tự do
    3: 'khach_san_palace_1963', 26: 'dinh_3_1963', 57: 'chua_linh_son_1963', 66: 'thuy_ta_1963', 102: 'lycee_yersin_1963',
    # Spark đợt 70 (docs/spark/dot70_moc_1963_theo_anh_2.md)
    2: 'khach_san_du_parc_1963', 24: 'dinh_1_1963', 25: 'dinh_2_1963', 37: 'toa_hanh_chanh_1963', 20: 'nha_dia_du_1963', 56: 'chua_linh_quang_1963', 67: 'chua_linh_phong_1963', 69: 'nha_tho_tin_lanh_1963', 70: 'tu_vien_cuu_the_1963', 71: 'domaine_de_marie_1963', 78: 'lang_nguyen_huu_hao_1963', 80: 'truong_bui_thi_xuan_1963', 81: 'dai_hoc_da_lat_1963', 87: 'vien_pasteur_1963',
    # Spark đợt 71 (lời tả, docs/spark/dot71_moc_1963_theo_loi_ta.md) và đợt 72 (ảnh tự do, docs/spark/dot72_moc_1963_bo_sung.md)
    18: 'dinh_thi_truong_1963', 39: 'lo_nguyen_tu_1963', 86: 'couvent_des_oiseaux_1963', 101: 'truong_tran_hung_dao_1963', 23: 'buu_dien_1963', 42: 'biet_thu_lemoine_1963', 45: 'nha_nguyen_bien_duc_1963', 63: 'dinh_da_lat_1963', 79: 'truong_adran_1963', 73: 'tu_vien_saint_paul_1963', 52: 'san_cu_1963',
    # Spark đợt 73 (docs/spark/dot73_moc_1963_canh.md)
    49: 'nha_tho_thanh_tam_1963', 54: 'thu_vien_1963', 41: 'benh_vien_1963', 103: 'petit_lycee_1963', 75: 'cau_lac_bo_xec_1963',
}
# không cắm hình: Lãnh địa Đức Bà (72) sát nhà thờ Domaine de Marie (71), hai hình nhà thờ hồng trông như lặp (anh Kha 08/12 "bỏ 72")
BO_HINH = {72}
# hình chọn theo tên nay mà nghiên cứu xác định được (dinh I/II/III, khách sạn Du Parc, chùa Linh Phong, Lưu trữ IV…)
THEO_TEN = [
    (r'Dinh I\b(?!I)', 'dinh_1'), (r'Dinh II\b(?!I)', 'dinh_2'), (r'Dinh III', 'dinh_3'),
    (r'Du Parc', 'khach_san_du_parc'), (r'Linh Phong', 'chua_linh_phong'), (r'Lưu trữ [Qq]uốc gia IV', 'luu_tru_iv'),
    (r'Bảo tàng Lâm Đồng', 'bao_tang_lam_dong'), (r'Nhà thờ Cam Ly', 'nha_tho_cam_ly'),
]
TRANG = {'nha-tho-con-ga', 'vien-pasteur', 'dai-hoc-da-lat', 'domaine-de-marie', 'ga-da-lat', 'dinh-1', 'khu-hoa-binh',
         'ho-xuan-huong', 'yersin', 'tran-phu', 'truc-lam', 'chua-linh-phuoc'}


def nguon(lst):
    out = []
    for u in lst or []:
        if not isinstance(u, str) or not u.startswith('http'):
            continue
        h = urlparse(u).netloc.replace('www.', '')
        out.append({'link': u, 'trang': h})
    return out


def main(files):
    t63 = json.load(open(os.path.join(ROOT, 'ban_do_da_lat/1963/du_lieu/map_layers_1963.json'), encoding='utf-8'))
    ct = {c['so']: c for c in t63['cong_trinh']}
    have = set(os.listdir(os.path.join(ROOT, 'assets/vn')))
    have |= {'moc_' + n[5:] for n in os.listdir(os.path.join(ROOT, 'ban_do_da_lat/1963/tranh_ai')) if n.startswith('icon_')}   # mốc dáng 1963
    out, bo = [], []
    # file bổ sung (phần tử có "moc_them"): gộp vào bản gốc cùng số — thêm mốc, thay "nay" nếu có "nay_moi"
    goc, them = [], {}
    for f in files:
        for r in json.load(open(f, encoding='utf-8')):
            if 'moc_them' in r:
                t = them.setdefault(int(r['so']), {'moc': [], 'nay': None})
                t['moc'] += r.get('moc_them') or []
                if r.get('nay_moi'):
                    t['nay'] = r['nay_moi']
            else:
                goc.append(r)
    # cùng một số có ở nhiều đợt nghiên cứu: giữ bản nhiều nội dung hơn (có "nay", nhiều mốc hơn)
    tot = {}
    for r in goc:
        k = int(r['so']); diem = (1 if r.get('nay') else 0, len(r.get('moc') or []))
        if k not in tot or diem >= tot[k][0]:
            tot[k] = (diem, r)
    goc = [v[1] for v in tot.values()]
    for r in goc:
        t = them.get(int(r['so']))
        if t:
            r['moc'] = (r.get('moc') or []) + t['moc']
            if t['nay']:
                r['nay'] = t['nay']
                if r.get('cung_cho') == 'không rõ':
                    r['cung_cho'] = 'chưa chắc'
    for _ in [0]:
        for r in goc:
            so = int(r['so'])
            if so not in ct:
                bo.append((so, 'không có trong bảng')); continue
            nay = r.get('nay') or None
            moc = []
            for m in r.get('moc') or []:
                ng = nguon(m.get('nguon'))
                if not ng or not m.get('nam') or not m.get('su_kien'):
                    continue
                moc.append({'nam': str(m['nam']), 'su_kien': m['su_kien'].strip(), 'nguon': ng,
                            'mot_nguon': len({n['trang'] for n in ng}) < 2 or bool(m.get('chua_chac'))})
                if m.get('chi_tiet'):
                    moc[-1]['chi_tiet'] = m['chi_tiet'].strip()
            # Dòng thời gian gọn (anh Kha 27/11: "đặt năm tùm lum"): cột năm chỉ là MỘT năm 4 số, xếp đúng thứ tự;
            # ngày tháng, khoảng năm, "khoảng/trước/sau" chuyển vào đầu câu; mốc không có năm thì bỏ (mốc "nay" nhập vào dòng Nay);
            # các mốc cùng năm gộp một dòng.
            gon, nay_txt = [], []
            for m in moc:
                g = m['nam'].strip()
                ys = re.findall(r'(1[89]\d\d|20\d\d)', g)
                if not ys:
                    if g.lower() == 'nay':
                        nay_txt.append(m)
                    continue
                y = ys[0]
                ghi = '' if g == y else g[0].upper() + g[1:]
                gon.append({'nam': y, 'su_kien': (ghi + ': ' if ghi else '') + m['su_kien'], 'nguon': m['nguon'], 'mot_nguon': m['mot_nguon']})
                if m.get('chi_tiet'):
                    gon[-1]['chi_tiet'] = m['chi_tiet']
            gon.sort(key=lambda m: m['nam'])
            moc = []
            for m in gon:
                if moc and moc[-1]['nam'] == m['nam']:
                    t = moc[-1]
                    if m['su_kien'] in t['su_kien']:
                        continue
                    t['su_kien'] += ' ' + m['su_kien'] if t['su_kien'].endswith('.') else '. ' + m['su_kien']
                    t['nguon'] += [n for n in m['nguon'] if n['link'] not in {k['link'] for k in t['nguon']}]
                    t['mot_nguon'] = t['mot_nguon'] and m['mot_nguon']
                    if m.get('chi_tiet'):
                        t['chi_tiet'] = (t.get('chi_tiet', t['su_kien'].split('. ')[0]) + '\n' + m['chi_tiet']).strip()
                else:
                    moc.append(m)
            if nay_txt and nay:
                nay = dict(nay)
                nay['mo_ta'] = (nay.get('mo_ta') or '').rstrip('. ') + ('. ' if nay.get('mo_ta') else '') + ' '.join(t['su_kien'] for t in nay_txt)
            if not nay and not moc:
                bo.append((so, 'chưa rõ nay là gì, không có mốc')); continue
            hinh = None if so in BO_HINH else HINH.get(so)
            if not hinh and so not in BO_HINH and nay and r.get('cung_cho') == 'chắc':
                for pat, h in THEO_TEN:
                    if re.search(pat, nay.get('ten', '')):
                        hinh = h; break
            if hinh and 'moc_%s.webp' % hinh not in have:
                hinh = None
            trang = r.get('trang') if r.get('trang') in TRANG else None
            out.append({
                'so': so, 'ten_1963': ct[so]['ten'], 'nhom': ct[so]['nhom'],
                'hinh': hinh, 'trang': trang,
                'cung_cho': r.get('cung_cho') or 'không rõ', 'cung_cho_ghi_chu': r.get('cung_cho_ghi_chu') or '',
                'nay': ({'ten': nay.get('ten', ''), 'mo_ta': nay.get('mo_ta', ''), 'nguon': nguon(nay.get('nguon'))} if nay else None),
                'moc': moc,
            })
    # đoạn kể dài cho từng mốc (anh Kha 27/11 "nội dung cần dài hơn"): docs/research/1963_dia_diem/chi_tiet_*.json
    #   [{so, nam, chi_tiet, nguon[], chua_chac, khong_them}] — khớp theo (số, năm)
    import glob
    ct_dai = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'docs/research/1963_dia_diem/chi_tiet_*.json'))):
        for r in json.load(open(f, encoding='utf-8')):
            if r.get('chi_tiet') and not r.get('khong_them'):
                ct_dai[(int(r['so']), str(r['nam']))] = r
    gan = 0
    for x in out:
        for m in x['moc']:
            r = ct_dai.get((x['so'], m['nam']))
            if not r:
                continue
            m['chi_tiet'] = r['chi_tiet'].strip(); gan += 1
            have_l = {n['link'] for n in m['nguon']}
            m['nguon'] += [n for n in nguon(r.get('nguon')) if n['link'] not in have_l]
            m['mot_nguon'] = len({n['trang'] for n in m['nguon']}) < 2 or bool(r.get('chua_chac')) or (m['mot_nguon'] and bool(r.get('chua_chac')))
    print('mốc có đoạn kể dài:', gan)
    # mốc là chuyện của nơi KHÁC (luật "lịch sử chỉ của chính nơi đó"): gỡ khỏi trang này
    BO_MOC = {(102, '1927'): 'Petit Lycée 1927 học ở khu nhà số 103 (01 Hoàng Văn Thụ), không phải toà 109 Yersin — mốc đã có ở số 103'}
    for x in out:
        x['moc'] = [m for m in x['moc'] if (x['so'], m['nam']) not in BO_MOC]
    out.sort(key=lambda x: x['so'])
    p = os.path.join(ROOT, 'ban_do_da_lat/1963/du_lieu/places_1963.json')
    json.dump({'nguon': 'Nghiên cứu 27/11/2026 (mỗi mốc ≥ 2 nguồn ở 2 trang khác nhau; 1 nguồn thì ghi chưa chắc). Kết quả gốc: docs/research/1963_dia_diem/',
               'dia_diem': out}, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('%d nơi (%d có hình Spark, %d có trang, %d chắc cùng chỗ), %d mốc; bỏ %d' % (
        len(out), sum(1 for x in out if x['hinh']), sum(1 for x in out if x['trang']),
        sum(1 for x in out if x['cung_cho'] == 'chắc'), sum(len(x['moc']) for x in out), len(bo)))
    for b in bo:
        print('  bỏ', *b)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
