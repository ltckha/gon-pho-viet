# Bản đồ Đà Lạt: năm 1963 và hiện nay

Mọi file bản đồ Đà Lạt của Gọn Phố Việt nằm ở đây. Mỗi năm có 2 loại:
- `du_lieu/`: dữ liệu thật, có toạ độ (đường, hồ, nhà, tên phố, công trình).
- `tranh_ai/`: tranh vẽ bằng AI (Spark, tức Gemini). Đây **không phải ảnh thật**, chỉ dùng để minh hoạ.

Tên file viết tiếng Anh, có đuôi `_1963` hoặc `_now`.

**Ghi công bắt buộc** khi dùng bất kỳ file nào có đường lấy từ OpenStreetMap (gồm cả bản 1963, vì đường 1963 được dò theo đường OpenStreetMap):
> © OpenStreetMap contributors

Hệ toạ độ: **WGS84 (giống GPS), kinh độ/vĩ độ tính bằng độ**. Mọi điểm đều ghi theo thứ tự `[kinh độ, vĩ độ]`.

## 1963/

Nguồn: bản đồ Đà Lạt tỉ lệ 1:12.500 của Army Map Service (quân đội Mỹ), loạt L909, ấn bản 1963.
- Lưu trữ Quốc gia Mỹ (NARA), mã 74797741, ghi "không hạn chế" (phạm vi công cộng): https://catalog.archives.gov/id/74797741. Ảnh quét gốc 12.006 × 8.544 điểm ảnh, không lưu trong kho.
- Bản có toạ độ: file GeoPDF `L909XDALAT_geo.pdf` của USGS: https://store.usgs.gov/assets/MOD/StoreFiles/NGA/L909XDALAT_geo.pdf

Đây là bản **vẽ lại thành nét** (dạng vector), không phải ảnh quét.
- Cách đổi toạ độ: hệ Indian 1960 → WGS84 theo chuẩn EPSG:1542, rồi dịch thêm Đông −4,8 m, Bắc +6,4 m (code ở `tools/ban_do_1963.py`).
- Sai số đã đo:
  - So 104 mắt lưới in trên bản đồ: lệch trung vị 2,4 m.
  - Sau khi dịch, so với OpenStreetMap: gần như trùng (bước đo 1,6 m).
  - Chưa ai đo ngoài thực địa. Riêng phần đổi hệ toạ độ, tài liệu chuẩn ghi sai số tới ±25 m mỗi chiều.
- Phạm vi: kinh độ 108,40608–108,48305, vĩ độ 11,92111–11,97847 (khoảng 8,4 × 6,4 km). Gồm trung tâm, chợ, hồ Xuân Hương, ga Đà Lạt, các Dinh, Võ bị, Cam Ly, hồ Than Thở. Ga Trại Mát nằm ngoài phạm vi.

| File | Là gì |
|---|---|
| `du_lieu/map_layers_1963.json` | Các lớp bản đồ: đường (`duong`), đường đất đã mất, đường mòn, nhà, khu dân cư, hồ, rừng, vườn, đầm, đường đồng mức cách 5 m, điểm cao độ, khuôn viên. Khung bản đồ ở trường `khung`. Riêng nhà được nén, cách đọc ghi trong trường `nha_cach_ghi`. |
| `du_lieu/street_names_1963.json` | 81 đường năm 1963, kèm tên hiện nay. |
| `du_lieu/places_1963.json` | 70 công trình đánh số in trên bản đồ (số, tên năm 1963, tên nay, toạ độ, mốc lịch sử có nguồn). |
| `du_lieu/memories_1963.json` | Thẻ "Ký ức" của từng nơi: tranh, ảnh, câu chuyện, nguồn. |
| `du_lieu/nguon/*` | Bảng chép tay từ tờ bản đồ, dùng để dựng các file trên: bảng tên đường, công trình, địa danh, cao độ, vòng số, đường vẽ tay, khuôn viên. |
| `anh_that/*.webp` | 27 ảnh thật có giấy phép mở. Tác giả, giấy phép và link của từng ảnh ghi trong `memories_1963.json`. |
| `tranh_ai/memory_*_1963.webp` | 45 tranh ký ức vẽ bằng AI (Spark), rộng 900 điểm ảnh. |
| `tranh_ai/icon_*_1963.webp` | 44 hình mốc vẽ bằng AI (đợt 74 vẽ lại rạp Hòa Bình: tháp trơn góc phải; đợt 73 thêm 8: Thánh Tâm, Thư viện, Bệnh viện, Petit Lycée, Xẹc, thác Cam Ly, hồ Than Thở, Thung lũng Tình Yêu — 3 cảnh chỉ cắm trên sa bàn; trước đó thêm 11 hình đợt 71 theo lời tả + đợt 72 theo ảnh tự do: Dinh Thị trưởng, Lò nguyên tử, Couvent des Oiseaux, Trần Hưng Đạo, Bưu điện, Biệt thự Lemoine, Nhà nguyện Biển Đức, Đình Đà Lạt, Adran, Saint Paul, Sân Cù). Rạp Hoà Bình, sân vận động, Lãnh địa Đức Bà: Spark đợt 51 theo dáng 1963, 150 × 132 điểm ảnh. 22 công trình (chợ, ga, nhà thờ lớn, Dinh I/II/III, Palace, Du Parc, Thủy Tạ, chùa Linh Sơn / Linh Quang / Linh Phong, Lycée Yersin, Tòa Hành chánh, Nha Địa dư, Tin Lành, Chúa Cứu Thế, Domaine de Marie, lăng Nguyễn Hữu Hào, Bùi Thị Xuân, Đại học, Pasteur): Spark đợt 69–70 vẽ lại theo ảnh thật dùng tự do (`docs/spark/dot69_*.md`, `dot70_*.md`), 300 × 264 điểm ảnh, dùng chung cho bản đồ 1963 và sa bàn. |

## 1963/3d/ — Sa bàn Đà Lạt 1963 (anh Kha 07/12/2026)

Trang `ban_do_da_lat/1963/3d/` (trên web: dalat.yenleather.com/ban_do_da_lat/1963/3d/, nút "Sa bàn 3D" ở bản đồ 1963): bản đồ 1963 phủ lên địa hình thật như một sa bàn trưng bày (khung gỗ, bảng tên, đèn phòng), có rừng thông mô hình và mặt hồ. Vuốt xoay, bấm một nơi thì máy quay bay tới và mở chuyện xưa.
- 07/12: thử nhà dựng khối 3D, anh Kha thấy "như trong game, không ra Đà Lạt" → chọn kiểu **sa bàn**, bỏ nhà 3D (nhà vẫn in trên mặt bản đồ như tờ gốc).
- Ghim tên đặt ĐÚNG chỗ in trên bản đồ 1963: công trình số N (`the_1963.so`), tên hồ / ấp in trên bản đồ (`the_1963.nhan`), riêng thác Cam Ly, Thung lũng Tình Yêu lấy toạ độ OpenStreetMap. Chuyện không có vị trí 1963 (món ăn, nghề, chuyện chung…) không đặt ghim — trước đó ghim lấy toạ độ ước của chuyện (sai số tới 300 m) nên lệch.
- Độ cao: **Copernicus DEM GLO-30** (30 m), ô N11 E108 — © DLR e.V. 2010–2014 và © Airbus Defence and Space GmbH 2014–2018, cung cấp theo chương trình COPERNICUS của Liên minh châu Âu và ESA. Tải tự do: https://copernicus-dem-30m.s3.amazonaws.com/ (không lưu bản gốc 40 MB trong kho). Trên hình độ cao phóng ×1,6. Ghi nguồn bắt buộc khi dùng lại (kể cả trong video).
- Dựng lại: `python3 tools/dung_3d_1963.py <tệp DEM .tif>` (cần `pip install tifffile imagecodecs`).
- Phần mềm vẽ 3D: three.js r170 (MIT), chép sẵn `three.module.min.js`, `OrbitControls.js`, giấy phép `THREE_LICENSE.txt`.

| File | Là gì |
|---|---|
| `map_1963_2048.webp`, `map_1963_4096.webp` | Mặt bản đồ 1963 vẽ lại từ `du_lieu/map_layers_1963.json`, không chữ. Điện thoại dùng bản 2048. |
| `o/o_<hàng>_<cột>.webp` | 30 ô nét, không in chữ (lưới 6 × 5, hàng 0 phía Bắc), mỗi ô ~1400 × 1280 m, rộng 1536 điểm (~0,9 m/điểm). Trang chỉ tải ô đang nhìn gần (điện thoại tối đa 8 ô, máy tính 16), ra xa thì bỏ (anh Kha 08/12 "zoom vô còn chưa nét"). |
| `height_1963.bin` | Độ cao lưới 280 × 212 (~30 m/ô) đúng khung bản đồ 1963, uint16 đơn vị 0,1 m, hàng đầu là phía Bắc. |
| `pines_1963.bin` | ~61.000 cây thông mô hình trồng trong vùng rừng thưa / rừng rậm của bản đồ 1963, tránh đường, nhà, hồ. **Minh hoạ**, không phải đếm cây thật. Điện thoại vẽ 26.000 cây. |
| `meta_3d.json` | Tên đường 1963 chạy cong (`ten_duong_noi`: 112 đường, chuỗi điểm cách 25 m + chỗ đặt tâm chữ ~160 m; trang tự cho chữ chạy theo đường, anh Kha 08/12). Khung, cỡ lưới, độ cao thấp/cao nhất (1257–1663 m), mặt hồ, nguồn, ô nét, **44 hình mốc** (`moc`: hình Spark đã có trong `places_1963.json` trường `hinh`, cắm đúng công trình số N trên bản đồ 1963; bỏ trường Võ Bị vì luật không kể chuyện quân sự, bỏ Lãnh địa Đức Bà số 72 — `BO_HINH` trong `build_1963_dia_diem.py`). |
| `places_3d.json` | 51 nơi có chuyện xưa và có vị trí trên bản đồ 1963 (mã, tên, toạ độ đúng chỗ 1963, `vi_tri` ghi căn cứ, chuyện, tối đa 3 ảnh). Chạy lại công cụ sau khi sửa chuyện. |

**Cho xưởng video:** `?bay=<mã nơi>&quay=1` tự bay 10 giây (lượn 2,5 s → bay 5,5 s → dừng 2 s), ẩn nút, giữ dòng nguồn. Quay ra mp4 theo từng khung: `node tools/quay_3d.js <mã nơi> <ra.mp4> [rộng] [cao] [khung/giây]` (mặc định 1080 × 1920, 30 khung/giây; cần Playwright + ffmpeg, mở `python3 -m http.server 8765` trước). Mã nơi phải có trong `places_3d.json`.

## hien_nay/

Nguồn: OpenStreetMap, tải ngày 25/11/2026, giấy phép ODbL. Ranh giới phường lấy từ vietnamese-provinces-database (giấy phép MIT).
- Sai số: toạ độ gốc của OpenStreetMap, thường vài mét. Em không tự đo.
- Phạm vi dữ liệu đường: kinh độ 108,295–108,582, vĩ độ 11,846–12,179 (cả Trại Mát, Lang Biang, Cầu Đất).

| File | Là gì |
|---|---|
| `du_lieu/map_layers_now.json` | 2.600 đoạn đường (`duong`: loại, tên, `pts` = [kinh độ, vĩ độ]), tên đường, mặt nước, mốc, phường. |
| `du_lieu/places_now.json` | 36 nơi đáng biết (đường hoặc điểm tham quan): toạ độ, lịch sử, "nay có gì". |
| `du_lieu/walking_routes_now.json` | Lịch trình đi bộ theo phố, đi theo đường OpenStreetMap. |
| `du_lieu/illustrated_map_frames_now.json` | Toạ độ của từng tranh bản đồ minh hoạ, đổi được ra điểm ảnh: x = (kinh độ − lon0) × kx × M × px_per_m, y = (lat1 − vĩ độ) × M × px_per_m. |
| `du_lieu/attractions_now.json` | 67 điểm tham quan đang mở (rà 02/12/2026): tên thật, loại, khu vực, toạ độ OpenStreetMap (null nếu OSM không có), nguồn đã mở, `do_chac`, `con_hoat_dong`, `ngay_kiem`, `slug_pho`. Rà lại khoảng 1 lần / tháng. |
| `du_lieu/shops_now.json` | 2 tiệm của nhà (Hiệu giày Hải Nancy 15E, Yen Handmade Leather 3C Tăng Bạt Hổ): địa chỉ theo web của tiệm, liên kết web, toạ độ gần đúng trên đường (OSM chưa có số nhà). Hiện thành chấm 🛍 (anh Kha 03/12 qua Điều phối). |
| `du_lieu/points_now.json` | Chấm "nay có gì" trên bản đồ hôm nay: điểm tham quan, quán / món lâu năm (chưa có trang riêng) và chuyện kể có toạ độ. Dựng bằng `python3 tools/build_diem_nay.py` (chạy lại sau khi sửa 2 file dưới hoặc file chuyện). |
| `du_lieu/food_drink_now.json` | 66 quán / món ăn uống lâu năm hoặc được nhiều báo nhắc, cùng cách ghi như trên. Không có giá, giờ mở, nhận xét. |
| `tranh_ai/illustrated_map_*_now.webp` | 8 tranh bản đồ minh hoạ, tỉ lệ khoảng 0,4 điểm ảnh/mét (bảng dưới). Code vẽ từ đường OpenStreetMap, thêm hình mốc Spark. Đường trong tranh vẫn cần ghi "© OpenStreetMap contributors". |

| Tranh | Điểm ảnh | Kinh độ | Vĩ độ |
|---|---|---|---|
| dalat (trung tâm) | 3495 × 2921 | 108,4036–108,4838 | 11,9165–11,9821 |
| trai_mat | 2200 × 1516 | 108,4655–108,5201 | 11,9356–11,9724 |
| hoang_hoa_tham | 1741 × 2200 | 108,4541–108,4954 | 11,9181–11,9691 |
| truc_lam | 2200 × 1588 | 108,4101–108,4655 | 11,8865–11,9256 |
| lang_biang | 2200 × 1739 | 108,3468–108,4360 | 11,9809–12,0498 |
| cau_dat | 1647 × 2046 | 108,5368–108,5746 | 11,8514–11,8973 |
| thai_phien | 959 × 1271 | 108,4711–108,4932 | 11,9646–11,9932 |
| van_thanh | 1688 × 976 | 108,3948–108,4335 | 11,9344–11,9564 |

## chuyen_xua/ (chuyện kể + ảnh mọi thời kỳ)

| File | Là gì |
|---|---|
| `stories_old_photos.json` | Mỗi nơi (`noi[]`): tên nay / tên cũ, `lat`, `lon` (WGS84, sai số ước `sai_so_m`, chưa đo tại chỗ), `cau_ngan[]` (câu ngắn có nguồn, `do_chac`), `chuyen_ke` (tiêu đề, câu mở khi xe tới gần, bài kể ~250 chữ, nguồn, `ngay_kiem`, `chua_chac`), `anh[]` (ảnh), `slug_pho` (trang nơi trên bản đồ nay), `the_1963` (thẻ trên bản đồ 1963). |
| `anh/photo_<nơi>_<năm>_<tên file gốc>.webp` | Ảnh thật, chỉ phạm vi công cộng / CC (Wikimedia Commons), rộng tối đa 1280 điểm ảnh. Năm, giấy phép, link gốc, "trong ảnh thấy gì", góc chụp ghi trong JSON. `khong_ro_cho: true` = ảnh phố Đà Lạt xưa, không được nói là ảnh của nơi đó. |
| `anh_nho/` | Bản nhỏ của từng ảnh trong `anh/` (cạnh dài 720, `tools/anh_nho.py`), trang dùng bản này; chạm xem to mới tải ảnh gốc. |
| `noi/<id>.json` + `noi/muc_luc.json` | Chuyện, ảnh của từng nơi tách riêng (~8 KB / nơi, `tools/tach_chuyen.py`, `build_chuyen_xua.py` tự gọi) để trang không phải tải cả tệp 1,65 MB. `muc_luc.json`: trang nơi → id. |

Nguồn: phiên Nghiên cứu ngoài (Ecosystem-Hub `docs/research/2026-12-02_dalat_*`, chép ở `docs/research/chuyen_xua/`) và chuyện từng phố `docs/research/chuyen_pho/<slug>.json` (viết theo `HUONG_DAN.md`). Dựng lại: `python3 tools/build_chuyen_xua.py` (KHÔNG kèm đường dẫn Ecosystem-Hub — sẽ đè mất bản soát 09/12), ảnh mới thì `python3 tools/anh_nho.py`, rồi `python3 tools/build_ky_uc.py`.

## Không nằm ở đây
- Hình mốc dùng chung cho cả bản đồ Việt Nam và Lâm Đồng (hồ, dinh, chợ hiện nay…): `assets/vn/moc_*.webp`. Cũng là tranh AI.
- Tranh đầu phố, hình món ăn của trang phố: `assets/dau_pho/`, `assets/bt/`.
- Code vẽ các bản đồ: `app.js`.
- Công cụ dựng dữ liệu: `tools/dung_1963.py`, `gan_ten_1963.py`, `dia_hinh_1963.py`, `build_streets.py`, `ve_ban_do_dalat.py`.
- Ghi chép chi tiết cách dựng bản 1963: `docs/research/ban_do_1963.md`.

## chuyen_xua/photo_stories.json (chuyện kể từ ảnh, cho phiên Xưởng video)

Mỗi mục một video 46–50 giây: `mo`, `bai`, `hoi`, `phan` (câu → ảnh + vùng phóng), `cach_doc`, `nguon`, `dang`, `anh` (năm, tác giả, giấy phép — phải ghi). Dựng bằng `tools/build_photo_stories.py`, không sửa tay. Không lên web.

## chuyen_xua/xua_nay/ (cặp ảnh kéo để so)

5 cặp ảnh cùng một nơi, cắt về khung 960 × 720 (`tools/xua_nay.py`, danh sách trong `xua_nay.json`). Hai ảnh KHÔNG chụp cùng một chỗ đứng. Tác giả, giấy phép, nguồn ghi trong tệp json; ảnh gốc ở `chuyen_xua/anh/`.

## kho_hinh/ (hình Spark lưu kho, cỡ gốc 1024, nền trong)

Vẽ bằng AI (Spark), KHÔNG phải ảnh thật. `muc_luc.json`: tên hình → tệp, số đợt, tả, ảnh thật làm mẫu, `luu_y`. Đợt 75–96 (211 hình, 30/12/2026; đợt 90–96 thêm `moc_nay_4`, `moc_nay_5`, `moc_nay_6`, `mon_nay_1`, `mon_nay_2`, `nguoi_kho`, `ve_bu`): `moc_nay_1`, `_2`, `_3` (hình mốc hôm nay theo ảnh thật), `hoa_cay`, `do_vat_1960`, `mon_qua`, `nguoi_1960`, `nha_goc_nho`, `mua_thoi_tiet`, `giay_dep`, `do_da_nghe`, `nen_doc` (nền video 1080×1920), `trang_tri_ban_do`, `hoa_thu_2`. Hình có `luu_y` thì đọc trước khi dùng. Cất đợt mới: `python3 -I tools/lay_spark.py N <tạm>/dN` rồi `python3 tools/cat_kho_hinh.py <tạm> N` (tự gỡ dấu ✦; cần numpy, scipy, Pillow). Không đưa lên trang công khai (`BO` trong `xuat_cf.py`); dùng hình nào thì chép bản nhỏ sang chỗ dùng.
