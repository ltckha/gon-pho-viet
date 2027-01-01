#!/usr/bin/env python3
"""Cắt các cặp ảnh "Xưa và nay" (anh Kha 30/12) về cùng khung 960 × 720 cho thanh kéo so ảnh.
Vào: CAP dưới đây (khung cắt theo điểm ảnh của ảnh gốc trong chuyen_xua/anh/). Tác giả, giấy phép, nguồn lấy từ stories_old_photos.json.
Ra: ban_do_da_lat/chuyen_xua/xua_nay/<id>_{xua,nay}.webp + xua_nay.json, rồi gọi tach_chuyen để gắn vào trang từng nơi.
Hai ảnh KHÔNG chụp cùng một chỗ đứng — đừng viết là cùng góc. Chạy: python3 tools/xua_nay.py (cần Pillow)"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tach_chuyen import GOC, tach
CAP = [
    ('cho_da_lat', 'Chợ cũ và rạp Hòa Bình', '1942', '2011', 'Chỗ chợ cũ, về sau là rạp Hòa Bình. Vẫn có ngọn tháp vuông bên góc phải.',
     'photo_cho_da_lat_cu_1942_humazur_29774', (0, 20, 1144, 878), 'photo_khu_hoa_binh_2011_cinema_da_lat_01', (334, 165, 995, 661)),
    ('khach_san_dalat_palace', 'Khách sạn Dalat Palace', 'khoảng 1925', '2011', 'Mặt tiền xưa nhiều hoa văn. Đợt sửa năm 1943 trát phẳng, thành dáng bây giờ.',
     'photo_khach_san_dalat_palace_1925_langbian_palace_1920s', (83, 0, 960, 658), 'photo_khach_san_dalat_palace_2011_dalat_palace_hotel', (64, 0, 1212, 861)),
    ('toa_hanh_chanh_tuyen_duc', 'Tòa nhà số 4 Trần Hưng Đạo', 'khoảng 1925', '2011', 'Biệt thự nghỉ mát của Thống đốc Nam Kỳ, sau thành trụ sở Ủy ban tỉnh.',
     'photo_toa_hanh_chanh_tuyen_duc_1925_commons_chagneau_dinh_thong_doc_nam_ky', (184, 50, 944, 620), 'photo_toa_hanh_chanh_tuyen_duc_2011_commons_dianeselwyn_02', (0, 0, 1280, 960)),
    ('ho_xuan_huong', 'Hồ Xuân Hương', 'khoảng 1925', '2009', 'Đồi quanh hồ từng trọc gần hết. Nay cây và nhà đã phủ quanh bờ.',
     'photo_ho_xuan_huong_1925_xuan_huong_lake_1920s', (124, 0, 960, 627), 'photo_ho_xuan_huong_2009_the_dalat_lake_3599592258', (0, 0, 1137, 853)),
    ('thac_cam_ly', 'Thác Cam Ly', '1917–1919', '2006', 'Trăm năm trước, thác nằm giữa rừng thông. Về sau quanh thác đã có đường đi, chòi nghỉ.',
     'photo_thac_cam_ly_1919_humazur_6290', (0, 0, 1190, 893), 'photo_thac_cam_ly_2006_thac_cam_ly', (0, 0, 960, 720)),
]

if __name__ == '__main__':
    noi = {n['id']: n for n in json.load(open(os.path.join(GOC, 'stories_old_photos.json'), encoding='utf-8'))['noi']}
    os.makedirs(os.path.join(GOC, 'xua_nay'), exist_ok=True); ra = {}
    for ma, ten, n1, n2, cau, f1, k1, f2, k2 in CAP:
        o = {'ten': ten, 'cau': cau}
        for ben, f, k, nam in (('xua', f1, k1, n1), ('nay', f2, k2, n2)):
            a = next(x for x in noi[ma]['anh'] if x['tep'].endswith('/' + f + '.webp'))
            rel = 'ban_do_da_lat/chuyen_xua/xua_nay/%s_%s.webp' % (ma, ben)
            Image.open(os.path.join(GOC, 'anh', f + '.webp')).convert('RGB').crop(k).resize((960, 720), Image.LANCZOS).save(os.path.join(GOC, 'xua_nay', '%s_%s.webp' % (ma, ben)), 'WEBP', quality=78, method=6)
            o[ben] = {'tep': rel, 'nam': nam, 'tac_gia': a.get('tac_gia', ''), 'giay_phep': a['giay_phep'].split(' (')[0].split(' — ')[0], 'trang': a['trang']}
        ra[ma] = o
    json.dump(ra, open(os.path.join(GOC, 'xua_nay.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(ra), 'cặp'); tach()
