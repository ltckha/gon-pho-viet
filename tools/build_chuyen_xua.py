"""Chuyện kể + ảnh xưa Đà Lạt (phiên Nghiên cứu ngoài viết ở Ecosystem-Hub/docs/research/, 02/12/2026) → bản đồ.

Chạy:  python3 tools/build_chuyen_xua.py [<Ecosystem-Hub>/docs/research]
  - có đường dẫn: chép 3 file 2026-12-02_dalat_* mới nhất về docs/research/chuyen_xua/ (bản gốc trong kho này)
  - đọc docs/research/chuyen_xua/, tải ảnh (chỉ ảnh phạm vi công cộng / CC, rộng tối đa 1280 điểm ảnh) về ban_do_da_lat/chuyen_xua/anh/
  - ra ban_do_da_lat/chuyen_xua/stories_old_photos.json: mỗi nơi có toạ độ, câu ngắn có nguồn, chuyện kể, ảnh
Sau đó chạy tools/build_ky_uc.py để gắn chuyện + ảnh lên thẻ Ký ức bản đồ 1963.
"""
import json, os, re, shutil, sys, time, unicodedata, urllib.parse, urllib.request
from io import BytesIO
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'docs', 'research', 'chuyen_xua')
OUT = os.path.join(ROOT, 'ban_do_da_lat', 'chuyen_xua')
FILES = ['2026-12-02_dalat_stories_old_photos.md', '2026-12-02_dalat_stories_old_photos.json', '2026-12-02_dalat_history_facts.json']
UA = {'User-Agent': 'GonPhoVietMap/1.1 (https://dalat.yenleather.com; static history map, low volume) python-urllib'}

# nơi trong file chuyện kể → nơi trong file câu ngắn (cùng chỗ)
GHEP = {'Hồ Xuân Hương': 'Hồ Xuân Hương', 'Chợ Đà Lạt': 'Chợ Đà Lạt', 'Ga Đà Lạt': 'Ga Đà Lạt', 'Khách sạn Dalat Palace': 'Khách sạn Dalat Palace',
        'Nhà thờ Chính tòa Đà Lạt': 'Nhà thờ Chính tòa Đà Lạt (Nhà thờ Con Gà)', 'Đường Trần Hưng Đạo': 'Đường Trần Hưng Đạo'}
# tên chuyện dựng từ ảnh (bảng "Phần 2" của file .md); Trần Hưng Đạo dùng chuyện mục 6 phần 1
TIEU_DE = {'Hồ Xuân Hương': 'Đồi trọc thành đồi thông', 'Chợ Đà Lạt': 'Đà Lạt nhà gỗ, đường đất, rồi Chợ Cây', 'Ga Đà Lạt': 'Buổi sáng rau lên tàu',
           'Khách sạn Dalat Palace': 'Một toà nhà, hai dáng mặt tiền', 'Nhà thờ Chính tòa Đà Lạt': 'Tìm con gà trên tháp', 'Đường Trần Hưng Đạo': 'Con đường nhớ quê'}
# nơi trên bản đồ 1963 (số công trình in trên bản đồ, hoặc tên nhãn) để hiện chuyện trong thẻ Ký ức
THE_1963 = {'Hồ Xuân Hương': {'nhan': 'Hồ Xuân Hương'}, 'Chợ Đà Lạt': {'so': '6'}, 'Rạp Hòa Bình (khu Hòa Bình)': {'so': '53'},
            'Ga Đà Lạt': {'so': '105'}, 'Nhà thờ Chính tòa Đà Lạt (Nhà thờ Con Gà)': {'so': '44'}, 'Khách sạn Dalat Palace': {'so': '3'},
            'Khách sạn Du Parc': {'so': '2'}, 'Dinh I': {'so': '24'}, 'Dinh II': {'so': '25'}, 'Dinh III (Dinh Bảo Đại)': {'so': '26'},
            'Trường Cao đẳng Đà Lạt': {'so': '102'}, 'Viện Pasteur Đà Lạt': {'so': '87'}, 'Nhà thờ Domaine de Marie': {'so': '71'},
            'Đồi Cù (sân golf Dalat Palace)': {'so': '52'}, 'Thác Cam Ly': {'nhan': 'Thác Cam Ly'}, 'Hồ Than Thở': {'nhan': 'Hồ Than Thở'},
            'Thung lũng Tình Yêu': {'nhan': 'Thung lũng Tình Yêu'}}


# trang phố / điểm trên bản đồ nay (slug) → nơi trong file câu ngắn
PHO_NOI = {'ho-xuan-huong': 'Hồ Xuân Hương', 'khu-hoa-binh': 'Chợ Đà Lạt', 'ga-da-lat': 'Ga Đà Lạt', 'nha-tho-con-ga': 'Nhà thờ Chính tòa Đà Lạt (Nhà thờ Con Gà)',
           'tran-hung-dao': 'Đường Trần Hưng Đạo', 'tran-phu': 'Đường Trần Phú', 'phan-dinh-phung': 'Đường Phan Đình Phùng', 'pho-ca-phe': 'Đường Nguyễn Chí Thanh',
           'bui-thi-xuan': 'Đường Bùi Thị Xuân', 'nguyen-thi-minh-khai': 'Đường Nguyễn Thị Minh Khai', 'yersin': 'Đường Yersin', 'dinh-1': 'Dinh I',
           'trieu-viet-vuong': 'Dinh III (Dinh Bảo Đại)', 'vien-pasteur': 'Viện Pasteur Đà Lạt', 'domaine-de-marie': 'Nhà thờ Domaine de Marie',
           'chua-linh-phuoc': 'Chùa Linh Phước', 'cau-dat': 'Đồi chè Cầu Đất', 'prenn': 'Thác Prenn', 'datanla': 'Thác Datanla', 'ho-than-tho': 'Hồ Than Thở',
           'thung-lung-tinh-yeu': 'Thung lũng Tình Yêu', 'lang-biang': 'Núi Langbiang (Lạc Dương)', 'trai-mat': 'Ga Trại Mát', 'truc-lam': 'Thiền viện Trúc Lâm',
           'van-thanh': 'Làng hoa Vạn Thành và Thái Phiên'}


# sửa toạ độ sai trong file câu ngắn (soát 02/12 bằng OpenStreetMap / Nominatim): (lat, lon, ghi chú)
SUA_TOA_DO = {'Đường Nguyễn Viết Xuân': (11.93453, 108.42872, 'file gốc ghi 11.944, 108.449 (sai chỗ); OSM: đường gần Viện Pasteur'),
              'Dốc Nhà Bò': (11.93430, 108.43391, 'file gốc ghi giữa trung tâm; dốc nằm trên đường Đào Duy Từ (OSM), điểm chính xác của con dốc chưa đo'),
              'Ấp Hà Đông (làng hoa Hà Đông)': (11.96913, 108.44120, 'file gốc ghi 11.944, 108.42 (khu Ngoạn Mục, lệch ~3,6 km); OSM place Hà Đông, Phường Lâm Viên (soát 04/12/2026)'),
              'Đồi Robin – cáp treo Đà Lạt': (11.92304, 108.44343, 'file gốc ghi 11.928, 108.438 (lệch ~800 m); OSM ga cáp treo Đà Lạt, đèo Prenn (soát 04/12/2026)'),
              'Dinh II': (11.93539, 108.44801, 'file gốc ghi 11.9395, 108.447 (lệch ~470 m, rơi gần bờ hồ); bản đồ 1963 số 25 (OSM way 777438901 "Dinh Toàn Quyền" cách ~30 m) và bản đồ Dalat 1:10.000, SGI 1947, Gallica Ge B 7259 ("Résidence du Haut-Commissaire") cùng chỗ (soát 04/12/2026)')}


def slug(s):
    s = unicodedata.normalize('NFD', s.replace('đ', 'd').replace('Đ', 'D'))
    return re.sub(r'[^a-z0-9]+', '_', ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower()).strip('_')


# Ảnh trong file gốc (Ecosystem-Hub, chỉ đọc) mà soát lại thấy giấy phép chưa chắc → không hiện, chỉ để link trong CSV ảnh có chủ
BO_ANH = {
    'Annam._Dalat._Le_lac_artificiel_(PP0210079).jpg': '06/12: Commons ghi PD-Vietnam nhưng chép từ trang bảo tàng quai Branly, không bằng chứng đã in trước 1951; tác giả mất sau 1974',
}

# Tác giả ảnh mà file gốc bỏ trống (tra trang Commons / Hum@zur 09/12) — khoá: đoạn cuối link trang ảnh
TAC_GIA = {
    'Xuan_Huong_Lake_1920s.jpg': 'Raymond Chagneau', 'Le_Grand_Lac_and_LangBiang.jpg': 'Raymond Chagneau',
    'A_street_of_Da_Lat_ca._1925_(3).jpg': 'Raymond Chagneau', 'A_street_of_Da_Lat_ca._1925.jpg': 'Raymond Chagneau',
    'A_chinese_shop_in_Da_Lat_ca._1925.jpg': 'Raymond Chagneau', 'Langbian_Palace_1920s.jpg': 'Raymond Chagneau',
    'The_Dalat_Lake_(3599592258).jpg': 'Caitlin Childs', 'Dalat_-_Blick_von_der_grossen_Treppe_auf_den_Kreisel_beim_Markt.jpg': 'Srml',
    'Chợ_Đà_Lạt.jpg': 'DHN', 'Vegetable_vendors_bring_their_goods_to_Dalat_train_station_for_loading_and_shipment_to_Phan_Rang_Air_Base.jpg': 'SP5 Allan K. Holm (Lục quân Mỹ)',
    '474_Vietnam_Bahnhof_Dalat.jpg': 'Alice Stoecklin', 'Dalat_Bf_1.jpg': 'MPW57', 'Cathedral_of_Da_Lat.jpg': 'qiv',
    'Dalat._Le_Palace_Hôtel.jpg': 'Không rõ tác giả (Hum@zur)', 'Dalat_Palace_Hotel.jpg': 'Diane Selwyn',
    'Tran_Hung_Dao_Street,_Da_Lat_01.jpg': 'Diane Selwyn', 'Dinh_2.jpg': 'Diane Selwyn',
}


def dung_duoc(a):
    """Chỉ ảnh có giấy phép rõ: phạm vi công cộng / CC; bỏ ảnh thiếu nhãn PD-US, bỏ link trang nhóm (không phải 1 ảnh)."""
    g = a.get('giay_phep', '')
    if any(k in urllib.parse.unquote(a['link']) for k in BO_ANH): return False
    return '/File:' in a['link'] and 'THIẾU' not in g.upper() and 'thiếu' not in g and re.search(r'PD|Public domain|CC BY', g)


def tai(link, tep):
    if os.path.exists(tep): return True
    ten = urllib.parse.unquote(link.split('/File:')[1])
    api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size&titles=' + urllib.parse.quote('File:' + ten)
    for lan in range(4):
        try:
            info = next(iter(json.load(urllib.request.urlopen(urllib.request.Request(api, headers=UA), timeout=60))['query']['pages'].values()))['imageinfo'][0]
            # ảnh gốc hay bị chặn (429) → lấy bản thu nhỏ cỡ chuẩn của Commons (cỡ lạ như 800 bị từ chối)
            m = re.match(r'(https://upload\.wikimedia\.org/wikipedia/commons/)(\w/\w\w/)(.+)$', info['url'].split('?')[0])
            url = '%sthumb/%s%s/%dpx-%s' % (m.group(1), m.group(2), m.group(3), 1280 if info['width'] > 1280 else 960, m.group(3))
            im = Image.open(BytesIO(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read())).convert('RGB')
            im.thumbnail((1280, 1280), Image.LANCZOS)
            im.save(tep, 'WEBP', quality=82)
            time.sleep(2)
            return True
        except Exception as e:
            print('  thử lại', lan + 1, ten, str(e)[:80]); time.sleep(10 * (lan + 1))
    return False


def chuyen_tran_hung_dao(md):
    """Lấy toàn văn chuyện "Con đường nhớ quê" (mục 6, phần 1 file .md) — file .json chỉ ghi chỗ dẫn tới."""
    m = re.search(r'## 6\. Đường Trần Hưng Đạo.*?\*\*Chuyện kể[^\n]*\n\n(.*?)\n\n<details>', md, re.S)
    return ' '.join(p.strip() for p in m.group(1).split('\n\n')) if m else ''


def main():
    if len(sys.argv) > 1:
        os.makedirs(SRC, exist_ok=True)
        for f in FILES: shutil.copy(os.path.join(sys.argv[1], f), os.path.join(SRC, f))
    ke = json.load(open(os.path.join(SRC, FILES[1]), encoding='utf-8'))
    facts = json.load(open(os.path.join(SRC, FILES[2]), encoding='utf-8'))
    md = open(os.path.join(SRC, FILES[0]), encoding='utf-8').read()
    os.makedirs(os.path.join(OUT, 'anh'), exist_ok=True)

    noi = []
    for d in facts['dia_danh']:
        n = {'id': slug(d['ten_nay'].split('(')[0]), 'ten_nay': d['ten_nay'], 'ten_cu': d.get('ten_cu'), 'lat': d['lat'], 'lon': d['lon'],
             'sai_so_m': 300, 'sua_toa_do': SUA_TOA_DO.get(d['ten_nay'], (0, 0, None))[2], 'the_1963': THE_1963.get(d['ten_nay']), 'cau_ngan': d['chuyen'], 'chuyen_ke': None, 'anh': []}
        if d['ten_nay'] in SUA_TOA_DO: n['lat'], n['lon'] = SUA_TOA_DO[d['ten_nay']][:2]
        noi.append(n)
    theo_ten = {n['ten_nay']: n for n in noi}
    bo = []
    for m in ke['muc']:
        k = next(k for k in GHEP if m['noi']['ten_nay'].startswith(k))
        n = theo_ten[GHEP[k]]
        c = m['chuyen']
        bai = chuyen_tran_hung_dao(md) if c['bai_ke'].startswith('(Dùng chuyện') else c['bai_ke']
        if bai and (not n['chuyen_ke'] or n['chuyen_ke']['bai_ke'].startswith('(')):
            n['chuyen_ke'] = {'tieu_de': TIEU_DE[k], 'cau_mo': c['cau_mo_khi_toi_gan'], 'bai_ke': bai, 'nguon': c['nguon'], **({'ngay_kiem': c['ngay_kiem']} if c.get('ngay_kiem') else {})}
        n['ten_cu'] = n['ten_cu'] or m['noi'].get('ten_cu')
        n['do_chac'] = m.get('do_chac')
        for a in m['anh']:
            if not dung_duoc(a): bo.append(a['link']); continue
            nam = re.search(r'\d{4}', a['nam']).group(0)
            # tên file theo đúng ảnh gốc trên Commons (không theo thứ tự: tải hỏng một ảnh thì thứ tự lệch, ảnh nhận nhầm chú thích)
            goc = slug(re.sub(r'\.\w+$', '', urllib.parse.unquote(a['link'].split('/File:')[1])))[:40].strip('_')
            tep = 'ban_do_da_lat/chuyen_xua/anh/photo_%s_%s_%s.webp' % (n['id'], nam, goc)
            if not tai(a['link'], os.path.join(ROOT, tep)): bo.append(a['link']); continue
            w, h = Image.open(os.path.join(ROOT, tep)).size
            n['anh'].append({'tep': tep, 'nam': a['nam'], 'nam_so': nam, 'thay_gi': a.get('thay_gi', ''), 'goc_chup': a.get('goc_chup', ''),
                             'giay_phep': a['giay_phep'], 'trang': a['link'], 'do_phan_giai_goc': a.get('do_phan_giai', ''), 'co': '%d×%d' % (w, h),
                             'khong_ro_cho': 'không ghi chỗ' in (a.get('thay_gi', '') + a.get('goc_chup', '')).lower() or 'Không suy được' in a.get('goc_chup', '') or 'đừng nói là ảnh chợ' in a.get('goc_chup', '').lower()})
    for n in noi:
        n['anh'].sort(key=lambda x: x['nam_so'])
    # chuyện kể từng phố / điểm (docs/research/chuyen_pho/<slug>.json, viết 02/12 theo HUONG_DAN.md); slug_pho = trang nơi trên bản đồ nay
    for sl, ten in PHO_NOI.items():
        if ten in theo_ten: theo_ten[ten]['slug_pho'] = sl
    pho = {p['slug']: p for p in json.load(open(os.path.join(ROOT, 'ban_do_da_lat', 'hien_nay', 'du_lieu', 'places_now.json'), encoding='utf-8'))['pho']}
    # chuyện theo thời kỳ (thoi-, thoi2000-) xếp sau: chuyện chính của nơi là chuyện riêng của nơi đó
    for f in sorted(os.listdir(os.path.join(ROOT, 'docs', 'research', 'chuyen_pho')), key=lambda f: (f.startswith('thoi'), f)):
        if not f.endswith('.json'): continue
        c = json.load(open(os.path.join(ROOT, 'docs', 'research', 'chuyen_pho', f), encoding='utf-8'))
        n = theo_ten.get(PHO_NOI.get(c['slug'], '')) or theo_ten.get(c.get('ten_noi', ''))   # ten_noi: nơi không có trang riêng, chỉ có trong file câu ngắn
        if not n:
            p = pho.get(c['slug']) or {'lat': c.get('lat'), 'lon': c.get('lon')}   # phố theo món / chủ đề: không có trang riêng, toạ độ OSM ghi trong file chuyện
            n = {'id': c['slug'].replace('-', '_'), 'ten_nay': c['ten'], 'ten_cu': c.get('ten_cu'), 'lat': p['lat'], 'lon': p['lon'], 'sai_so_m': 300,
                 'the_1963': None, 'cau_ngan': [], 'chuyen_ke': None, 'anh': [], 'loai': c.get('loai'), 'chu_de': c.get('chu_de'), 'duong': c.get('duong')}
            noi.append(n); theo_ten[c['ten']] = n
        if c['slug'] in pho: n['slug_pho'] = c['slug']
        if c.get('the_1963') and not n.get('the_1963'): n['the_1963'] = {'so': str(c['the_1963'])}   # chuyện viết cho thẻ công trình bản đồ 1963
        dich = 'chuyen_ke'
        if n['chuyen_ke']: dich = 'chuyen_them'          # nơi đã có chuyện chính: chuyện thứ hai trở đi xếp vào chuyen_them
        url = []
        for d in c['nguon_du_kien']:
            for u in d['nguon']:
                if u not in url: url.append(u)
        ck = {'tieu_de': c['tieu_de'], 'cau_mo': c['cau_mo'], 'bai_ke': c['bai_ke'], 'nguon': url, 'nguon_du_kien': c['nguon_du_kien'],
                          'ngay_kiem': c.get('ngay_kiem', ''), 'chua_chac': bool(c.get('chua_chac'))}
        if dich == 'chuyen_ke': n['chuyen_ke'] = ck
        else: n.setdefault('chuyen_them', []).append(ck)
    for n in noi:
        if n['chuyen_ke']: n['chuyen_ke'].setdefault('ngay_kiem', ke['ngay'])
    # ảnh xưa đã cắt từ kho khác (Hum@zur… — docs/research/*/anh_da_cat.json): gắn theo trang nơi (slug_pho) hoặc số thẻ 1963
    for f in sorted(__import__('glob').glob(os.path.join(ROOT, 'docs', 'research', '*', 'anh_da_cat.json'))):
        for x in json.load(open(f, encoding='utf-8')):
            # ảnh "không rõ chỗ": bỏ — trừ ảnh gắn cho chuyện chủ đề chung (nghề, món, mùa…, có noi_id) vì chuyện ấy không gắn một toà nhà
            chung = x.get('noi_id', '').startswith(('nghe_', 'nay_', 'mon_', 'xua_duong_'))
            if (x.get('khong_ro_cho') and not chung) or not os.path.exists(os.path.join(ROOT, x['tep'])): continue
            n = next((m for m in noi if x.get('noi_id') and m['id'] == x['noi_id']), None) or \
                next((m for m in noi if x.get('slug_pho') and m.get('slug_pho') == x['slug_pho']), None) or \
                next((m for m in noi if x.get('the_1963') and (m.get('the_1963') or {}).get('so') == str(x['the_1963'])), None)
            if not n: print('  ảnh chưa có nơi để gắn:', x['tep']); continue
            if any(a['tep'] == x['tep'] for a in n['anh']): continue
            w, h = Image.open(os.path.join(ROOT, x['tep'])).size
            n['anh'].append({'tep': x['tep'], 'nam': str(x.get('nam', '')), 'nam_so': (re.search(r'\d{4}', str(x.get('nam', ''))) or re.search('', '')).group(0) or '0000',
                             'thay_gi': x.get('thay_gi', ''), 'goc_chup': '', 'giay_phep': x.get('giay_phep', ''), 'trang': x.get('trang', ''),
                             'tac_gia': x.get('tac_gia', ''), 'co': '%d×%d' % (w, h), 'loai': x.get('loai', 'anh'), 'khong_ro_cho': False, **({'chi_video': True} if x.get('chi_video') else {})})   # chi_video: bản cắt chỉ cho xưởng video, trang web không hiện
        for n in noi: n['anh'].sort(key=lambda a: a['nam_so'])
    out = {'ngay': ke['ngay'], 'nguon': 'Ecosystem-Hub/docs/research/2026-12-02_dalat_* (phiên Nghiên cứu ngoài), bản chép: docs/research/chuyen_xua/',
           'cach_dung': facts['cach_dung'] + ke['cach_dung'] + ["anh[].khong_ro_cho = true: ảnh phố Đà Lạt xưa, KHÔNG nói là ảnh của nơi này"],
           'he_toa_do': 'WGS84 (GPS), lat/lon độ', 'ban_do_1947': ke.get('ban_do_nen'), 'noi': noi, 'anh_khong_dung': bo}
    def _dien(o):
        if isinstance(o, dict):
            if 'tep' in o and 'trang' in o and not str(o.get('tac_gia') or '').strip():
                k = urllib.parse.unquote(o['trang'].rsplit('/File:', 1)[-1])
                if k in TAC_GIA: o['tac_gia'] = TAC_GIA[k]
                elif 'humazur' in o['trang']: o['tac_gia'] = 'Không rõ tác giả (Hum@zur)'
            for v in o.values(): _dien(v)
        elif isinstance(o, list):
            for v in o: _dien(v)
    _dien(out)
    json.dump(out, open(os.path.join(OUT, 'stories_old_photos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    import sys as _s; _s.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from tach_chuyen import tach; tach()                  # từng nơi một tệp nhỏ cho trang (09/12)
    print('nơi:', len(noi), '· có chuyện kể:', sum(1 for n in noi if n['chuyen_ke']), '· ảnh:', sum(len(n['anh']) for n in noi), '· bỏ:', len(bo))


if __name__ == '__main__':
    main()
