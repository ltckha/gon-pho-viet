"""Chấm "nay có gì" trên bản đồ Đà Lạt hôm nay (anh Kha 03/12 "làm"): điểm tham quan + quán / món lâu năm + chuyện kể chưa có trang riêng.
Đọc: ban_do_da_lat/hien_nay/du_lieu/attractions_now.json, food_drink_now.json, ban_do_da_lat/chuyen_xua/stories_old_photos.json
Ghi: ban_do_da_lat/hien_nay/du_lieu/points_now.json (gọn, chỉ những gì thẻ cần). Toạ độ chỉ từ OpenStreetMap / file chuyện (không Google Maps).
Bỏ: nơi đã có ghim trang riêng (slug_pho), mục chưa có toạ độ, quán ghi đã đóng (con_hoat_dong = false)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HN = os.path.join(ROOT, 'ban_do_da_lat', 'hien_nay', 'du_lieu')
out = []
for f, t in (('attractions_now.json', 'tq'), ('food_drink_now.json', 'an')):
    for m in json.load(open(os.path.join(HN, f), encoding='utf-8'))['muc']:
        td = m.get('toa_do')
        if m.get('slug_pho') or not td or td.get('lat') is None or m.get('con_hoat_dong') is False: continue
        out.append({'t': t, 'ten': m['ten'], 'lat': round(td['lat'], 5), 'lon': round(td['lon'], 5), 'dac_trung': m.get('mon_hoac_dac_trung') or '',
                    'khu': m.get('khu_vuc') or '', 'nam': m.get('nam_bat_dau') or '', 'nguon': m.get('nguon') or [], 'ngay': m.get('ngay_kiem') or '',
                    'chac': m.get('do_chac') or '', 'mo': m.get('con_hoat_dong')})
# tiệm mua sắm (anh Kha 03/12, qua Điều phối): 2 tiệm của nhà, mỗi tiệm một liên kết sang web của tiệm; không tên, SĐT người nhà
for m in json.load(open(os.path.join(HN, 'shops_now.json'), encoding='utf-8'))['muc']:
    out.append({'t': 'mua', 'ten': m['ten'], 'lat': m['lat'], 'lon': m['lon'], 'dac_trung': m['dac_trung'], 'khu': m['dia_chi'],
                'web': m['web'], 'nguon': m['nguon'], 'ngay': m['ngay_kiem'], 'chac': 'cao', 'mo': True})
# chuyện cùng một toạ độ (vd. chuyện chung về cả Đà Lạt ghim ở tâm thành phố) gộp thành MỘT chấm, chạm mở đủ các chuyện
cho = {}
for n in json.load(open(os.path.join(ROOT, 'ban_do_da_lat', 'chuyen_xua', 'stories_old_photos.json'), encoding='utf-8'))['noi']:
    if n.get('slug_pho') or not n.get('chuyen_ke') or n.get('lat') is None: continue
    k = (round(n['lat'], 4), round(n['lon'], 4))
    if k in cho: cho[k]['ids'].append(n['id']); cho[k]['ten'] = '%d chuyện quanh đây' % len(cho[k]['ids']); continue
    cho[k] = {'t': 'ke', 'ten': n['ten_nay'], 'lat': round(n['lat'], 5), 'lon': round(n['lon'], 5), 'ids': [n['id']]}
    out.append(cho[k])
json.dump({'nguon': 'tools/build_diem_nay.py — toạ độ © OpenStreetMap contributors', 'diem': out},
          open(os.path.join(HN, 'points_now.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('chấm:', len(out), {k: sum(1 for x in out if x['t'] == k) for k in ('tq', 'an', 'ke', 'mua')})
