# Soát năm tháng vênh — theo bản đánh giá tổng thể mục 4 (09/12/2026)

Người soát: agent `soat-chuyen`. Không commit. Nguyên tắc: báo xưa / văn bản đương thời đứng trên bài viết sau; nguồn đáng tin vênh thật thì ghi cả hai, không chọn bên (đã thêm mục vào `soat_nam_lech.md`).

Lưu ý dựng: `docs/research/chuyen_xua/2026-12-02_dalat_*` là bản gốc trong kho. Lần này chạy `python3 tools/build_chuyen_xua.py` **không kèm đường dẫn Ecosystem-Hub** — nếu chạy kèm đường dẫn, bản cũ ở `/home/user/ecosystem-hub/docs/research/` sẽ chép đè và mất các sửa dưới đây.

## 8 chỗ năm tháng vênh

| # | Chuyện | Sửa gì | Tệp | Nguồn |
|---|---|---|---|---|
| 1 | Bão vỡ đập hồ Xuân Hương | Câu ngắn "Tháng 3 năm 1932 … vỡ cả hai con đập" → "Đầu tháng 5 năm 1932 … vỡ đê của cả hai hồ cũ". Trang nơi giữ "đêm 3 rạng 4/5/1932" (báo Sài Gòn đã xem ảnh trang); báo cáo chính thức ghi 2/5 — lệch một ngày, đã ghi trong `data/chuyen/ho-xuan-huong.json` | `chuyen_xua/2026-12-02_dalat_history_facts.json` | Sài Gòn số 55 (7/5/1932); L'Impartial 7/5/1932, La Tribune indochinoise 9/5/1932 (entreprises-coloniales `Dalat_Station_d_altitude.pdf#page=107`); Rapport Annam 1932–33 |
| 2 | Diện tích hồ Xuân Hương | **Nguồn vênh**: 25 ha (Wikipedia, dẫn VnExpress 2022) / 33 ha (mia.vn) / 38 ha (báo về đạp vịt). Câu ngắn và điểm tham quan ghi "nguồn ghi khác nhau"; bỏ "~38 ha" viết như chắc | `history_facts.json`, `diem_hien_nay/diem_tham_quan.json`, `ban_do_da_lat/hien_nay/du_lieu/attractions_now.json` | vi.wikipedia Hồ Xuân Hương (mở 09/12); `pho_ho-xuan-huong.md` |
| 3 | Ga Đà Lạt xây năm nào | Hai câu ngắn "xây 1932–1938" → "1932 tàu lên tới; nhà ga mở thầu cuối 1936, khánh thành cuối 11/1938". Mô hình 3D: chuỗi "Xây 1932–1938" → "Xây 1936–1938"; ghi chú nguồn "năm xây theo vi.wikipedia" → "năm xây theo báo xưa (mở thầu 11/1936, khánh thành 11/1938)" | `history_facts.json` (Ga Đà Lạt, Đường Yersin); `ban_do_da_lat/1963/3d/nha_chi_tiet.js` (chỉ chuỗi chữ + chú thích code) | Tràng An báo 14/11/1936; L'Avenir du Tonkin 2/12/1938 (`Ch._fer_Langbiang.pdf#page=55`); `soat_nam_lech.md` (đã chốt 04/12) |
| 4 | Tàu ngừng chạy 1968 hay 1972 | **Nguồn vênh**. places_1963 số 105 mốc "1972" → "1968 hoặc 1972 (nguồn vênh)", đoạn kể dài viết lại (bỏ luôn chữ "chiến tranh ác liệt" — luật không kể quân sự); thẻ ký ức ghi rõ là Wikipedia tiếng Anh + các năm khác | `1963_dia_diem/nhom_B.json`, `chi_tiet_3.json`, `ky_uc/nhom_a.json` | Nhân Dân 07/06/1975 (baochi.nlv `Qik19750607.2.8`); en.wikipedia Da Lat–Thap Cham railway (mở 09/12: "regular operations coming to an end in 1968", "completely stopped operating since 1972") |
| 5 | Dalat Palace mở năm nào | Câu ngắn "khởi công 1916, mở cửa 1922" → "bản vẽ đầu 1916; khánh thành cuối mùa nghỉ 1921, sửa lớn 1922, mở lại 1/2/1923". Câu ngắn Trần Phú "lúc mới mở chỉ có 38 phòng" → "năm 1922 mới có 32 phòng (sách 1938 ghi 38)". Chuyện ảnh "Khoảng năm 1925, khách sạn vừa xây xong" → "Ảnh xưa chụp khoảng năm 1925, vài năm sau khi khách sạn khánh thành" (1925 là năm chụp ước của ảnh Commons "1920s", không phải năm xây); câu mở "gần trăm năm trước" → "hồi thập niên 1920" | `history_facts.json`, `chuyen_xua/2026-12-02_dalat_stories_old_photos.json` | L'Éveil économique 9/7/1922 & 19/11/1922, Les Annales coloniales 23/3/1923 (`Dalat-Langbiang_Palace.pdf#page=6`); `soat_nam_lech.md` |
| 6 | Domaine de Marie 11/1942 | Câu ngắn "Nhà thờ khởi công 1940, khánh thành 11/1942" → "Khu tu viện khởi công khoảng 1940; Wikipedia tiếng Anh ghi tu viện khánh thành 11/1942, còn viên đá đầu tiên nhà nguyện mới đặt 23/8/1942". Năm xong nhà nguyện (1943/1944) còn mở | `history_facts.json` | en.wikipedia Domaine de Marie; L'Écho annamite 24/8/1942 (`Dalat_Station_d_altitude.pdf#page=159`) |
| 7 | Viện Pasteur | Hai câu ngắn "Yersin lập và đứng đầu" / "Yersin lập năm 1936" → "mở cửa 1/1/1936, lập theo đề xuất của Yersin; giám đốc đầu tiên Souchard". Điểm tham quan "Viện do Yersin lập" → "lập theo đề xuất của bác sĩ Yersin (mở cửa 1/1/1936)". Năm xây **nguồn vênh**: places_1963 số 87 "1932–1935" → "1932/1933 – 1935" kèm hai bản | `history_facts.json`, `diem_tham_quan.json`, `attractions_now.json`, `1963_dia_diem/nhom_D.json` | L'Avenir du Tonkin 21/9/1936 (`Institut_Pasteur_Dalat.pdf#page=2`); DAVAC; `data/chuyen/vien-pasteur.json` |
| 8 | Dinh III: Nam Phương sang Pháp | **Nguồn vênh**: 1949 (Wikipedia Dinh III, Pháp Luật) / 1950–1953 (VietNamNet) — ba chỗ ghi cả hai | `data/chuyen/trieu-viet-vuong.json`, `1963_dia_diem/nhom_B.json`, `chi_tiet_1.json`, `ky_uc/nhom_c.json` | Ba bài mở 09/12, câu trích ghi trong `ghi_chu` |

## 3 câu nghi sai

| Câu | Sửa | Tệp | Nguồn |
|---|---|---|---|
| Lycée Yersin 1935 "để tưởng nhớ" Yersin | → "vinh danh … (khi ấy ông còn sống)"; đoạn kể dài thêm "tháng 6/1935 chính ông dự lễ phát thưởng" | `data/chuyen/yersin.json`, `1963_dia_diem/nhom_D.json`, `chi_tiet_3.json`, `chuyen_pho/yersin.json` (dòng dữ kiện) | en.wikipedia "in honor of"; diễn văn Toàn quyền Robin 28/6/1935 "[S'adressant à Alexandre Yersin :]" (`Lycee_Yersin-Dalat.pdf#page=9`, tải và đọc 09/12) |
| Câu ngắn gộp Petit Lycée (103) với Grand Lycée (102) | → "Petit Lycée lập 1927, học ở khu nhà nay số 1 Hoàng Văn Thụ; khu Grand Lycée trên đồi này giao thầu đầu 1931, toà nhà mới của Moncet làm tiếp tới khoảng 1941; năm 1935 trường mang tên Lycée Yersin" | `history_facts.json` | `Lycee_Yersin-Dalat.pdf#page=3`, `#page=8`; places_1963 số 102, 103 |
| "1.000 công trình … Hiệp hội Kiến trúc sư quốc tế" độ chắc "cao" | → "vừa" (chưa thấy danh sách gốc UIA) | `history_facts.json` | — |

## Thẻ ngắn sa bàn số 9, 34, 55

Mốc năm CÓ nguồn trong `1963_dia_diem/nhom_F2.json`, `nhom_G2.json` (mỗi mốc một nguồn, đã ghi chưa chắc) nhưng `tools/dung_3d_1963.py` chỉ lấy nguồn phần "nay" (ba thẻ này không có phần "nay") nên thẻ hiện trống nguồn. Đã mở lại nguồn 09/12:
- Số 34 (1961, 1964, 1966) và số 55 (1960): vi.wikipedia "Biên niên sử Đà Lạt" ghi đúng từng dòng ("Tòa thị chính Đà Lạt tách khỏi Tòa hành chính Tuyên Đức", "Thành lập Nha Văn khố"…). Nguồn chỉ nói cơ quan, không nói trụ sở ở toà nhà nào.
- Số 9 (1967, 1968): trang giaophandalat.com (WebFetch bị 403, tải bằng curl đọc được): "Vào năm 1967 … mượn tạm hội trường của khu Tạo Tác"; "Năm 1968 … 26 hộ … khu đất trống ở đầu đường Nguyễn Đình Chiểu, đối diện với khu Tạo Tác".

Sửa `tools/dung_3d_1963.py`: thẻ ngắn lấy thêm nguồn của các mốc (tối đa 6 link), mốc một nguồn thêm chữ "(một nguồn, chưa chắc)". Áp cho cả 22 thẻ ngắn (cùng luật), không riêng 3 thẻ; sau dựng: thẻ 9, 34, 55 mỗi thẻ 1 nguồn, 10 thẻ khác thêm nguồn / chữ "chưa chắc". (Thẻ 84 Võ Bị vắng do commit 0ded25f của phiên khác.) Thẻ 77, 82, 83 còn kể trường Võ bị, Hiến binh — chưa đụng, cần phiên chính xem theo luật không kể quân sự.

## Thêm ngoài danh sách

- Đoạn kể dài số 102 (1935) ghi "Bảo Đại và Norodom Sihanouk từng học ở đây" — chỉ Wikipedia tiếng Anh; Bảo Đại sinh 1913, trường mở 1927 → hạ thành "Wikipedia tiếng Anh còn ghi … (một nguồn, chưa chắc)".
- `tools/build_chuyen_xua.py`: chuyện từ tệp 02/12 nhận `ngay_kiem` riêng nếu có (để chuyện Palace mang ngày soát 09/12).

## Dựng lại

`build_chuyen_xua.py` (không đường dẫn), `build_1963_dia_diem.py`, `build_ky_uc.py`, `build_pho.py`, `build_diem_nay.py`, `dung_3d_1963.py` (~7 phút); `node tools/kiem_thu.js` ra "Ổn". So bản trước/sau: chỉ các chỗ trên đổi; không tiêu đề chuyện nào đổi. (`memories_1963.json` còn đổi chữ tác giả tranh Spark → "Tranh minh hoạ do máy vẽ…" — do thay đổi `build_ky_uc.py` của phiên khác, có sẵn trước khi soát.)
