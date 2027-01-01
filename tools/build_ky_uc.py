"""Gom nghiên cứu "ký ức" Đà Lạt (docs/research/ky_uc/nhom_*.json) thành ban_do_da_lat/1963/du_lieu/memories_1963.json cho thẻ bản đồ 1963.
Ảnh có giấy phép mở (dung=nhung): lưu bản thu nhỏ ở ban_do_da_lat/1963/anh_that/<md5 12 ký tự của link thu nhỏ>.webp (anh Kha 28/11 chọn lưu vì
trang xem thử chặn ảnh lấy từ trang khác), luôn kèm tác giả + giấy phép + link trang. Ảnh không có file trong ban_do_da_lat/1963/anh_that thì không hiện. Ảnh có chủ (chi_link) chỉ là link.
Bỏ ảnh đánh dấu chưa chắc đúng nơi. Ghép: so_1963 (+ so_khac) → thẻ công trình; nơi không số → tên nhãn trên bản đồ 1963 (NHAN).
Chạy: python3 tools/build_ky_uc.py"""
import json, glob, re, os, hashlib, urllib.parse
# nơi không có tên in trên bản đồ 1963: điểm chạm riêng, toạ độ OpenStreetMap (Nominatim, 29/11/2026)
DIEM = {'Thác Cam Ly': (108.4204763, 11.9418516), 'Thung lũng Tình Yêu': (108.4499229, 11.9781853),
        # 04/12/2026: hai nơi có chuyện kể mà bản đồ 1963 không in tên; toạ độ lấy từ file chuyện (OSM way 949889159, way 521598340)
        'Dốc Nhà Làng': (108.4343502, 11.9437421), 'Cư xá Decoux': (108.4358928, 11.9649075)}
NHAN = {'Hồ Xuân Hương': 'Hồ Xuân Hương', 'Hồ Than Thở': 'Hồ Than Thở', 'Hồ Chiến Thắng': 'Hồ Mê Linh', 'Ấp Ánh Sáng': 'Ấp Ánh Sáng',
        'Trại Hầm': 'Ấp Đa Lợi (Trại Hầm)', 'Khu Hòa Bình': 'Khu Hòa Bình'}
def thu_nho(u):
    if not u or not re.search(r'\.(jpe?g|png)$', u, re.I): return None
    m = re.match(r'https://upload\.wikimedia\.org/wikipedia/commons/(\w)/(\w\w)/(.+)$', u)
    if m: return 'https://upload.wikimedia.org/wikipedia/commons/thumb/%s/%s/%s/500px-%s' % (m.group(1), m.group(2), m.group(3), m.group(3))
    if 'staticflickr.com' in u: return re.sub(r'_[bhko]\.jpg$', '_z.jpg', u)
    return u
so, nhan, bo = {}, {}, 0
for f in sorted(glob.glob('docs/research/ky_uc/nhom_*.json')):
    for p in json.load(open(f, encoding='utf-8')):
        anh, link = [], []
        for a in p.get('anh', []):
            if a.get('dung') == 'nhung' and not a.get('chua_chac') and thu_nho(a.get('anh')):
                h = hashlib.md5((thu_nho(a['anh']) + '\n').encode()).hexdigest()[:12]
                if not os.path.exists('ban_do_da_lat/1963/anh_that/%s.webp' % h): continue      # chưa lưu / đã loại (bản đồ, sơ đồ không phải ảnh ký ức)
                anh.append({'src': 'ban_do_da_lat/1963/anh_that/%s.webp' % h, 'goc': '', 'trang': a['trang'], 'nam': a.get('nam', ''), 'tac_gia': a.get('tac_gia', ''),
                            'giay_phep': a.get('giay_phep', ''), 'mo_ta': a.get('mo_ta', '')})
            elif a.get('trang'):
                if a.get('dung') == 'nhung': bo += 1
                link.append({'trang': a['trang'], 'mo_ta': a.get('mo_ta', ''), 'tac_gia': a.get('tac_gia', ''), 'nam': a.get('nam', '')})
        e = {'ten': p['ten'], 'anh': anh, 'link': link,
             'dong': [{'d': k['dong'], 'nguon': k.get('nguon', ''), 'cc': bool(k.get('chua_chac'))} for k in p.get('ky_uc', [])],
             'tu_lieu': [{'loai': t.get('loai', ''), 'ten': t.get('ten', ''), 'link': t.get('link', '')} for t in p.get('tu_lieu', [])]}
        if p.get('so_1963'):
            for s in [p['so_1963']] + (p.get('so_khac') or []): so[str(s)] = e
        else:
            for k, v in NHAN.items():
                if p['ten'].startswith(k) or k in p['ten'][:len(k) + 2]: nhan[v] = e; break
            else:
                for k, (lo, la) in DIEM.items():
                    if p['ten'].startswith(k): e['lon'], e['lat'] = lo, la; nhan[k] = e
# ảnh tự do tìm thêm khi soát ảnh báo (docs/research/ky_uc/soat_anh_bao.json; cắt từ tuần báo Indochine 1941–43, ảnh 1919, INHA 1929)
for x in json.load(open('docs/research/ky_uc/soat_anh_bao.json', encoding='utf-8')) + [dict(y, ket_luan='dung_duoc') for y in json.load(open('docs/research/ky_uc/anh_sau_1963.json', encoding='utf-8')) if y.get('tep') and not y.get('chua_chac')]:
    if x.get('ket_luan') != 'dung_duoc' or not x.get('tep') or not os.path.exists(x['tep']): continue
    e = so.get(str(x['so_1963'])) if x.get('so_1963') else next((nhan[v] for k, v in list(NHAN.items()) + [(q, q) for q in DIEM] if x['noi'].startswith(k) and v in nhan), None)
    if not e: print('chưa có chỗ hiện:', x['noi']); continue
    a = {'src': x['tep'], 'goc': '', 'trang': x['trang'], 'nam': x.get('nam', ''), 'tac_gia': x.get('tac_gia', ''), 'giay_phep': x.get('giay_phep', ''), 'mo_ta': x.get('mo_ta', '')}
    if any(b['src'] == a['src'] for b in e['anh']): continue
    if str(x.get('nam', ''))[:4] > '1963': e['anh'].append(a)      # ảnh sau 1963 xếp sau
    else: e['anh'].insert(0, a)                                    # ảnh xưa hơn xếp trước
# tranh ký ức Spark đợt 68 (vẽ từ mô tả bằng lời, không theo ảnh của ai) — ảnh đầu thẻ, ghi rõ là tranh vẽ lại
for t in json.load(open('docs/research/ky_uc/tranh_spark.json', encoding='utf-8')):
    if t.get('an'): continue   # tranh vẽ sai dáng, anh Kha cho ẩn (tệp vẫn giữ)
    e = so.get(t['noi']) or nhan.get(t['noi'])
    if e and os.path.exists(t['tep']) and all(b['src'] != t['tep'] for b in e['anh']):
        e['anh'].insert(0, {'src': t['tep'], 'goc': '', 'trang': '', 'nam': 'thập niên 1960', 'tac_gia': 'Tranh minh hoạ do máy vẽ theo tư liệu (không phải ảnh chụp)', 'giay_phep': '', 'mo_ta': t['mo_ta'], 've': 1})
# chuyện kể + ảnh xưa của phiên Nghiên cứu ngoài (tools/build_chuyen_xua.py → ban_do_da_lat/chuyen_xua/stories_old_photos.json, 02/12/2026)
def _ten_file(u):
    t = urllib.parse.unquote(u.split('/File:')[-1]).replace(' ', '_')
    return {'Xuan_Huong_Lake_1920s.jpg': 'Le_Grand_Lac_ca._1925.jpg'}.get(t, t)       # cùng một ảnh, hai tên trên Commons
_cx = 'ban_do_da_lat/chuyen_xua/stories_old_photos.json'
for n in (json.load(open(_cx, encoding='utf-8'))['noi'] if os.path.exists(_cx) else []):
    t = n.get('the_1963') or {}
    if t.get('so') and t['so'] not in so and n['chuyen_ke']:   # thẻ chưa có ký ức, nay có chuyện kể (viết 02/12) → tạo thẻ chỉ có chuyện + ảnh
        so[t['so']] = {'ten': n['ten_nay'], 'anh': [], 'link': [], 'dong': [], 'tu_lieu': []}
    e = so.get(t['so']) if t.get('so') else nhan.get(t.get('nhan'))
    if not t: e = next((nhan[k] for k in DIEM if n['ten_nay'].startswith(k) and k in nhan), None)   # chuyện không gắn thẻ 1963 → điểm chạm riêng cùng tên
    if not e or not (n['chuyen_ke'] or n['anh']): continue
    if n['chuyen_ke']: e['ke'] = n['chuyen_ke']
    co = {_ten_file(b['trang']) for b in e['anh'] if b.get('trang')}
    for x in n['anh']:
        if x.get('chi_video') or _ten_file(x['trang']) in co: continue   # ảnh chỉ dành cho video (đoạn báo…), hoặc thẻ đã có
        a = {'src': x['tep'], 'goc': '', 'trang': x['trang'], 'nam': x['nam'], 'tac_gia': x.get('tac_gia', ''), 'giay_phep': x['giay_phep'],
             'mo_ta': ('Phố Đà Lạt xưa (không rõ chỗ). ' if x.get('khong_ro_cho') else '') + x['thay_gi']}
        if x['nam_so'] > '1963': e['anh'].append(a)
        else:
            i = sum(1 for b in e['anh'] if b.get('ve') or str(b.get('nam', ''))[:4] < x['nam_so'])   # sau tranh vẽ + ảnh xưa hơn
            e['anh'].insert(i, a)
# không kể chuyện quân sự (luật chung): ẩn thẻ ký ức của Trường Võ Bị Quốc Gia (công trình số 84) — anh Kha 10/12 "làm toàn bộ" (ẩn theo đề xuất)
KHONG_HIEN = {'77', '82', '83', '84'}
so = {k: v for k, v in so.items() if str(k) not in KHONG_HIEN}
json.dump({'nguon': 'docs/research/ky_uc (nghiên cứu 28/11/2026)', 'so': so, 'nhan': nhan},
          open('ban_do_da_lat/1963/du_lieu/memories_1963.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('thẻ số:', len(so), '· nhãn:', sorted(nhan), '· ảnh hiện:', sum(len(e['anh']) for e in list(so.values()) + list(nhan.values())), '· bỏ ảnh chưa chắc:', bo)
