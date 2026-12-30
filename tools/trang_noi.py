"""Mỗi nơi một trang riêng cho bản công khai (anh Kha 30/12): /noi/<slug>/ , danh sách /noi/ , /xua-nay/ , sitemap.xml, robots.txt, 404.html.
Dán link lên Zalo / Facebook hiện đúng hình + tên nơi đó; máy tìm kiếm đọc được từng nơi (trước đây cả 36 nơi nằm sau dấu # của một địa chỉ).
xuat_cf.py tự gọi. Chữ lấy đúng dữ liệu bản đồ đang dùng, hình mốc / món đọc bảng trong app.js — KHÔNG gõ tay chuyện ở đây. Chỉ Python chuẩn (máy Cloudflare không có Pillow).
"""
import html, json, os, re
G = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = 'https://dalat.yenleather.com'
e = lambda t: html.escape(str(t or ''), quote=True)
doc = lambda rel: json.load(open(os.path.join(G, rel), encoding='utf-8'))
hoa = lambda t: t[:1].upper() + t[1:]


# --- bảng hình trong app.js ---
def bang_js():
    js = open(os.path.join(G, 'app.js'), encoding='utf-8').read()
    def cap(ten):
        k = js.split('var ' + ten + ' = [', 1)[1].split('];', 1)[0]
        r = [(re.compile(a, re.I), b) for a, b in re.findall(r"\[/((?:\\.|[^/])+)/i, '(\w+)'\]", k)]
        if len(r) < 15: raise SystemExit('trang_noi.py: không đọc được bảng ' + ten + ' trong app.js')
        return r
    def tu(ten): return dict(re.findall(r"(\w+): '(\w+)'", js.split('var ' + ten + ' = {', 1)[1].split('};', 1)[0]))
    return cap('BT_HINH'), cap('MOC_HINH'), tu('MOC26'), tu('MOC26_63')


BT, MOC, M26, M63 = bang_js()


def hinh_mon(t):
    k = next((b for a, b in BT if a.search(t)), None)
    return '<img class="bt-hinh" loading="lazy" src="/assets/bt/bt26_%s.webp" alt="">' % k if k else ''


def hinh_moc(d):
    k = next((b for a, b in MOC if a.search(d['ten'])), None)
    if not k: return '<span class="moc-hinh bt">' + (hinh_mon(d['ten'] + ' ' + d['loai']) or '•') + '</span>'
    u = 'assets/vn/moc26_%s.webp' % M26[k] if k in M26 else 'ban_do_da_lat/1963/tranh_ai/icon_%s_1963.webp' % M63[k] if k in M63 else 'assets/vn/moc_%s.webp' % k
    if not os.path.exists(os.path.join(G, u)): raise SystemExit('trang_noi.py: thiếu hình ' + u)
    return '<img class="moc-hinh" loading="lazy" src="/%s" alt="">' % u


# --- lọc giọng dẫn đoàn: chép đúng giongWeb / thanWeb của app.js (tools/kiem_thu_noi.js so hai bên) ---
DAN = re.compile(r'^(Xe (mình|chạy)|Mình (đang|sắp|vừa)|Bà con)|hiện ra rồi|đang chạy (qua|trên|ngang)|sắp chạy|phía trước (kìa|mặt)|bên tay (trái|phải)|nhìn (sang|qua) bên|bà con (thấy|để ý|nghe|có biết|thử|sẽ thấy|đang đi|nhìn)|kể bà con|nếu mình chạy|nghen bà con', re.I)


def giong_web(t):
    if not t: return ''
    c = [x.strip() for x in re.findall(r'[^.!?…]+[.!?…]*', t)]
    def go(x):
        x = re.sub(r',?\s*(rồi\s+)?(đó|nha|nghen|nè|đấy)?\s*bà con( ơi)?(?=[.!?…,]|$)', '', x, flags=re.I)
        return re.sub(r'^bà con ơi,?\s*', '', re.sub(r'\s+([.!?…,])', r'\1', x), flags=re.I)
    return ' '.join(go(x) for x in c if x and not DAN.search(x)).strip()


def than_web(p):
    p = re.sub(r'(^|[.!?…]\s+)bà con mình ơi,?\s*(.)', lambda m: m[1] + m[2].upper(), p, flags=re.I | re.S)
    return re.sub(r',?\s+(đó|nha|nghen|nè|đấy) bà con( mình)?( ơi)?(?=[.!?…])', r' \1', p, flags=re.I)


# --- mảnh trang ---
trang_cua = lambda u: re.sub(r'^https?://(www\.)?', '', u).split('/')[0]
CANH = {'wiki': 'Chỉ có Wikipedia và trang du lịch, chưa có báo hay văn bản', 'blog': 'Chỉ dựa trang du lịch, blog — chưa chắc'}
HOI = ' <i class="chua-chac" title="chưa chắc">?</i>'
hoi = lambda x: HOI if x.get('muc') == 'blog' or x.get('mot_nguon') or x.get('chua_chac') else ''
lk = lambda u, t: '<a href="%s" rel="noopener nofollow" target="_blank">%s</a>' % (e(u), e(t))


def nguon(x):
    return '<span class="src">%s%s</span>' % ('Mới có 1 nguồn: ' if x.get('mot_nguon') else 'Nguồn: ', ' · '.join(lk(n['link'], n['trang']) for n in x['nguon'])) + \
        ('<span class="src warn">%s</span>' % CANH[x['muc']] if x.get('muc') in CANH else '')


def lich_su(c):
    if not c: return ''
    h = '<section class="chuyen phan"><h2>🕰️ Lịch sử</h2>'
    if c['ten_cu']:
        h += '<div class="ten-xua"><span class="nhan">Tên xưa · chạm để xem năm</span>' + '<span class="mui">→</span>'.join('<button type="button" class="chip-ten" data-tc="%d">%s%s</button>' % (i, e(re.sub(r'\s*\(.*$', '', t['ten']).split(' / ')[0]), hoi(t)) for i, t in enumerate(c['ten_cu'])) + '</div>'
        h += ''.join('<div class="ten-ct" data-tc="%d" hidden><b>%s</b>%s%s%s</div>' % (i, e(t['ten']), '<span>%s</span>' % e(hoa(t['thoi_gian'])) if t.get('thoi_gian') else '', '<span class="src warn">Chưa chắc</span>' if t.get('chua_chac') else '', nguon(t)) for i, t in enumerate(c['ten_cu']))
    if c['moc']:
        h += '<ol class="dong-tg">' + ''.join('<li><details><summary><b class="nam">%s</b>%s</summary><p>%s</p>%s</details></li>' % (e(m['nam']), hoi(m), e(m['su_kien']), nguon(m)) for m in c['moc']) + '</ol>'
    if c['chuyen']:
        h += '<div class="chuyen-the">' + ''.join('<details class="mau-chuyen"><summary>📖 %s%s</summary><p>%s</p>%s</details>' % (e(t['tieu_de']), hoi(t), e(t['noi_dung']), nguon(t)) for t in c['chuyen']) + '</div>'
    return h + '</section>'


def ke(k):
    if not k: return ''
    mo = giong_web(k.get('cau_mo'))
    return '<details class="ku-ke"><summary>📖 Nghe kể: %s%s</summary>' % (e(k['tieu_de']), HOI if k.get('chua_chac') else '') + ('<p class="ku-mo">%s</p>' % e(mo) if mo else '') + \
        ''.join('<p>%s</p>' % e(than_web(p)) for p in re.split(r'\n\n+', k['bai_ke'])) + '<span class="src">Nguồn: %s%s</span></details>' % (' · '.join(lk(u, trang_cua(u)) for u in k['nguon']), ' · kiểm ' + e('/'.join(reversed(k['ngay_kiem'].split('-')))) if k.get('ngay_kiem') else '')


def xua_nay(x, tag='h2'):
    if not x: return ''
    n = lambda a: e(' · '.join(filter(None, (a['nam'], a['tac_gia'], a['giay_phep'])))) + ' · ' + lk(a['trang'], 'Nguồn')
    return ('<figure class="xn"><%s>↔️ %s</%s><div class="xn-khung"><img loading="lazy" src="/%s" alt="%s"><img class="xn-xua" loading="lazy" src="/%s" alt="%s"><span class="xn-nam trai">%s</span><span class="xn-nam phai">%s</span>'
            '<input type="range" min="0" max="100" value="50" aria-label="Kéo để so ảnh xưa và nay"></div><figcaption>%s<br><span>Hai ảnh không chụp cùng một chỗ đứng, đã cắt khung. %s — %s</span></figcaption></figure>') % (
        tag, e(x['ten'] if tag == 'h2' else 'Xưa và nay · kéo để so'), tag, e(x['nay']['tep']), e(x['ten'] + ', ' + x['nay']['nam']), e(x['xua']['tep']), e(x['ten'] + ', ' + x['xua']['nam']), e(x['xua']['nam']), e(x['nay']['nam']), e(x['cau']), n(x['xua']), n(x['nay']))


def anh(ds):
    return '<div class="ku-anh">' + ''.join('<figure><a href="/%s"><img class="ku-xem" loading="lazy" src="/%s" alt="%s"></a><figcaption>%s%s<br><span>%s · %s</span></figcaption></figure>' % (
        e(a['tep']), e(a['tep'].replace('chuyen_xua/anh/', 'chuyen_xua/anh_nho/')), e(a['thay_gi']), 'Phố Đà Lạt xưa, không rõ chỗ. ' if a.get('khong_ro_cho') else '', e(a['thay_gi']),
        e(' · '.join(filter(None, (a.get('nam'), a.get('tac_gia'), a.get('giay_phep'))))), lk(a['trang'], 'Nguồn')) for a in ds) + '</div>' if ds else ''


def cat_chu(t, n=155):
    t = re.sub(r'\s+', ' ', t).strip()
    return t if len(t) <= n else t[:t.rfind(' ', 0, n - 1)].rstrip(' ,;:–-') + '…'


def dau(ten, ta, duong, hinh):
    """Thẻ khai báo cho Zalo / Facebook / Google, dùng chung mọi trang"""
    return ('<meta name="description" content="{ta}">\n<link rel="canonical" href="{u}">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="vi_VN">\n<meta property="og:site_name" content="Đà Lạt xưa và nay">\n'
            '<meta property="og:title" content="{ten}">\n<meta property="og:description" content="{ta}">\n<meta property="og:url" content="{u}">\n<meta property="og:image" content="{h}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            '<meta name="twitter:card" content="summary_large_image">').format(ta=e(ta), ten=e(ten), u=e(WEB + duong), h=e(WEB + '/assets/chia_se/' + hinh))


def khung(ten, ta, duong, hinh, than, nhanh='<a href="/noi/">Các nơi</a>', them=''):
    if not os.path.exists(os.path.join(G, 'assets/chia_se', hinh)): raise SystemExit('trang_noi.py: thiếu hình xem trước assets/chia_se/%s — chạy tools/anh_chia_se.py' % hinh)
    return ('<!doctype html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>%s</title>\n%s\n<meta name="theme-color" content="#fffaf0">\n'
            '<link rel="stylesheet" href="/style.css">\n<link rel="stylesheet" href="/trang_noi/noi.css">\n%s</head>\n<body>\n<header class="bar"><a class="brand" href="/">Đà Lạt xưa và nay</a><nav class="crumb">%s</nav></header>\n<main class="bai">\n%s\n</main>\n<script src="/trang_noi/noi.js"></script>\n</body>\n</html>\n') % (e(ten), dau(ten, ta, duong, hinh), them, nhanh, than)


def trang_mot_noi(p, ds, muc):
    ten = p.get('ten_hien') or p['ten_pho']; ma = muc.get(p['slug']); n = doc('ban_do_da_lat/chuyen_xua/noi/%s.json' % ma) if ma else {}
    gt = hoa(re.sub(r'^[^:]{0,60}:\s*', '', p['gioi_thieu']))
    h = '<img class="banner" src="/%s" width="768" height="384" alt="Tranh vẽ %s">\n<h1>%s</h1>' % (e(p['anh']), e(ten), e(ten))
    if p.get('dac_trung'): h += '<p class="dac-trung">%s</p>' % e(p['dac_trung'])
    h += '<div class="nut-hang"><a class="go chinh" href="/#pho-%s">🗺️ Mở trên bản đồ</a><button class="go" type="button" data-gui>🔗 Gửi link nơi này</button></div><p>%s</p>' % (e(p['slug']), e(gt))
    if n.get('chuyen_ke'):
        h += '<section class="phan ky-uc">' + xua_nay(n.get('xua_nay'), 'h3') + ('<h2>🖼️ Ảnh xưa và nay</h2>' if n['anh'] else '') + anh(n['anh']) + ke(n['chuyen_ke']) + ''.join(ke(k) for k in n['chuyen_them']) + '</section>'
    h += lich_su(p.get('chuyen'))
    moc = [d for t in p.get('moc_lau_doi') or [] for d in p['dia_diem'] if d['ten'] == t]
    if moc: h += '<section class="phan nay"><h2>🧺 Mốc lâu đời</h2><ol class="bd-list">' + ''.join('<li>%s<b>%s</b></li>' % (hinh_moc(d), e(re.sub(r'\s*\(.*\)$', '', d['ten']))) for d in moc) + '</ol></section>'
    gan = sorted((q for q in ds if q is not p), key=lambda q: ((q['lon'] - p['lon']) * 108900) ** 2 + ((q['lat'] - p['lat']) * 110540) ** 2)[:4]
    h += '<section class="phan"><h2>🚶 Gần đây còn có</h2>' + danh_sach(gan) + '</section>'
    h += '<p class="note">Mỗi ý ghi nguồn bấm được; dấu ? là chưa chắc. Tranh đầu trang và hình nhỏ vẽ bằng AI. Vị trí: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>.</p>'
    ta = cat_chu((p.get('dac_trung') or '').rstrip('.') + '. ' + gt if p.get('dac_trung') else gt)
    ld = {'@context': 'https://schema.org', '@type': 'Place', 'name': ten, 'description': ta, 'url': WEB + '/noi/%s/' % p['slug'], 'image': WEB + '/assets/chia_se/%s.jpg' % p['slug'],
          'geo': {'@type': 'GeoCoordinates', 'latitude': p['lat'], 'longitude': p['lon']}, 'containedInPlace': {'@type': 'City', 'name': 'Đà Lạt'}}
    if p.get('loai_noi') != 'diem': ld.pop('geo')
    tieu = ten if 'Đà Lạt' in ten else ten + ', Đà Lạt'
    return khung(tieu + ' — chuyện và ảnh xưa nay', ta, '/noi/%s/' % p['slug'], p['slug'] + '.jpg', h, them='<script type="application/ld+json">%s</script>\n' % json.dumps(ld, ensure_ascii=False).replace('<', '\\u003c'))


def danh_sach(ds):
    return '<ul class="ds-noi">' + ''.join('<li><a href="/noi/%s/"><img loading="lazy" src="/%s" alt="">%s</a></li>' % (e(p['slug']), e(p['anh']), e(p.get('ten_hien') or p['ten_pho'])) for p in ds) + '</ul>'


TEN_CHU = 'Đà Lạt xưa và nay — bản đồ, chuyện và ảnh'
TA_CHU = 'Bản đồ Đà Lạt hôm nay và năm 1963: tên đường cũ, chuyện từng nơi, ảnh xưa có nguồn, sa bàn 3D và lối đi bộ theo phố.'


def xuat(out):
    def ghi(rel, chu):
        f = os.path.join(out, rel); os.makedirs(os.path.dirname(f) or out, exist_ok=True); open(f, 'w', encoding='utf-8').write(chu)
    d = doc('ban_do_da_lat/hien_nay/du_lieu/places_now.json'); ds = d['pho']; muc = doc('ban_do_da_lat/chuyen_xua/noi/muc_luc.json'); cap = doc('ban_do_da_lat/chuyen_xua/xua_nay.json')
    for p in ds: ghi('noi/%s/index.html' % p['slug'], trang_mot_noi(p, ds, muc))
    ghi('noi/index.html', khung('%d nơi đáng biết ở Đà Lạt' % len(ds), 'Danh sách %d con đường, hồ, dinh, ga, chùa, nhà thờ ở Đà Lạt, mỗi nơi một trang chuyện và ảnh xưa nay có nguồn.' % len(ds), '/noi/', 'trang_chu.jpg',
        '<h1>%d nơi đáng biết ở Đà Lạt</h1><div class="nut-hang"><a class="go chinh" href="/">🗺️ Mở bản đồ</a><a class="go" href="/xua-nay/">↔️ Ảnh xưa và nay</a></div>' % len(ds) + danh_sach(ds), '<a href="/">Bản đồ</a>'))
    ghi('xua-nay/index.html', khung('Đà Lạt xưa và nay: kéo để so ảnh', 'Kéo qua kéo lại %d cặp ảnh Đà Lạt: chợ cũ và rạp Hòa Bình, Dalat Palace, hồ Xuân Hương, thác Cam Ly…' % len(cap), '/xua-nay/', 'xua_nay.jpg',
        '<h1>Đà Lạt xưa và nay</h1><p class="dac-trung">Kéo vạch giữa ảnh qua trái, qua phải để so.</p>' + ''.join(xua_nay(x) for x in cap.values()) + '<div class="nut-hang"><a class="go chinh" href="/">🗺️ Mở bản đồ</a><button class="go" type="button" data-gui>🔗 Gửi trang này</button></div>'))
    ghi('404.html', khung('Không có trang này', 'Trang không có.', '/', 'trang_chu.jpg', '<h1>Không có trang này</h1><p>Địa chỉ có thể gõ thiếu hoặc đã đổi.</p><div class="nut-hang"><a class="go chinh" href="/">🗺️ Mở bản đồ Đà Lạt</a><a class="go" href="/noi/">Xem các nơi</a></div>').replace('<link rel="canonical" href="%s/">' % WEB, '<meta name="robots" content="noindex">'))
    url = ['/', '/noi/', '/xua-nay/', '/ban_do_da_lat/1963/3d/'] + ['/noi/%s/' % p['slug'] for p in ds]
    ghi('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join('<url><loc>%s%s</loc></url>\n' % (WEB, u) for u in url) + '</urlset>\n')
    ghi('robots.txt', 'User-agent: *\nAllow: /\nSitemap: %s/sitemap.xml\n' % WEB)
    return len(ds) + 5
