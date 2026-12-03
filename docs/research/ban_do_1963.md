# Bản đồ Đà Lạt 1963 (chặng 1 lộ trình bản đồ xưa)

Anh Kha chốt 26/11: vẽ lại kiểu "cách 2" (phẳng, gọn), mọi nét chỉ lấy từ bản đồ cũ, không ghép gì của hiện tại; trang riêng `#da-lat-1963`, nút "Xem Đà Lạt 1963" trên tầng đường Đà Lạt.

- Nguồn: AMS L909 Đà Lạt 1:12.500, ấn bản 1963 — NARA NAID 74797741 (Unrestricted, bản quét 12.006×8.544), GeoPDF USGS `L909XDALAT_geo.pdf` (có toạ độ, hệ Indian 1960 → `tools/ban_do_1963.py` đổi sang WGS84 bằng 3 tham số ING-A 198/881/317. Phép tính khép kín sai < 1 m, nhưng SAI SỐ DATUM thật chưa kiểm thực địa: EPSG:1542 ghi ±25 m mỗi trục, tính cho 14–18°B (Antigravity 27/11). Đo trên dữ liệu: tâm đường dò từ bản 1963 so với OpenStreetMap lệch đều ~1 m (Đông −0,7, Bắc +0,7), trung vị 2 m — nhưng phép đo thiên vì máy tìm đường quanh OSM ±15 m, nên chỉ cho biết không có lệch lớn kiểu 20 m).
- Tên đường: `ban_do_da_lat/1963/du_lieu/nguon/street_index_1963.tsv` (103 tên in ở lề, dò từng số) → `tools/build_1963.py` → `ban_do_da_lat/1963/du_lieu/street_names_1963.json`.
- Tên ấp, khu, hồ, rừng: `ban_do_da_lat/1963/du_lieu/nguon/place_names_1963.tsv` (chép tay, đúng chữ in).
- Dựng: `python3 -I tools/dung_1963.py <L909XDALAT_geo.pdf> [thư mục ảnh soát]` → `ban_do_da_lat/1963/du_lieu/map_layers_1963.json` (cần scikit-image).
  - Đường (so 6 cách 26/11, xem Artifact "So sánh cách vẽ 1963"):
    - Còn tới nay — cách E "đo mặt cắt": dọc mỗi đường OpenStreetMap, ở mỗi điểm cắt ngang tìm hai nét in song song (liền hoặc đứt, ≥2/5 vị trí mỗi bên), giữa sáng, tâm lệch ≤ 15 m; cả con đường là một đơn vị (theo Uhl và cs. 2022), nối khoảng thiếu ≤ 200 m. Cấp 1 = lòng tô đỏ; còn lại theo bề rộng in.
    - Đường đất đã mất — "dò theo vết": hạt = cặp gạch xám song song (cách 4–11 điểm ảnh); từ hạt bước 5 điểm dọc hướng, rẽ ≤ 14°/bước, hai bên còn gạch, dừng khi chạm đường đã có (`duong_mat`, `dat: 1`). 290 vết, soát mẫu phần lớn đúng; còn vài vết nhầm ở khu chia lô nét đứt. (Cách "nối cặp gạch thành chuỗi" chỉ được 24 đoạn — bỏ.)
    - Bỏ: dò thuần khung xương ảnh (vụn), lấp nét rồi dò khe (vụn), đòi hai mép liền (sót đường đất).
  - Khu dân cư: gom nhà cách ≤ ~16 m thành mảng (`khu`); nhà riêng chỉ hiện khi phóng gần. Nét đường đổi theo mức phóng (`data-zm`).
  - Hồ, rừng: tách màu in. Nhà: khối đen đặc, nén số nguyên.
- Công trình: `ban_do_da_lat/1963/du_lieu/nguon/buildings_index_1963.tsv` — 109 công trình đánh số in ở lề trái (tên Anh + tên Việt in trên bản đồ, ô lưới 100 m); số 52 Sân Cù bảng in trùng ô với số 76 nên neo theo vị trí số 52 trên bản đồ. Tìm kiếm trên trang tìm cả tên đường (1963 hoặc nay) và công trình; khớp từ đầu chữ, gõ có dấu thì so có dấu.
- Đường đất đã mất: lọc vết ranh lô (≥ 2 vết song song sát bên) — soát mẫu khu sân cù, Lâm Sơn: phần lớn vết bám đúng nét đôi.
- Còn thiếu (đã báo anh): đường còn đứt ở vài ngã ba và khu chợ đã xây lại; đường đất nét đứt bắt được một phần; đường quanh khu chợ cũ còn đứt (khu này nay xây khác, máy dò theo đường nay nên hụt).

## Sửa theo góp ý Antigravity (27/11/2026)
- Mép đường chỉ tính mực đen (trước gộp cả đỏ); đo màu đỏ trên mọi điểm trước khi rút gọn. Kiểm lại: trên tờ Đà Lạt các đại lộ KHÔNG tô đỏ đặc (lòng trắng), nên cấp đường chủ yếu theo bề rộng nét in.
- Làm mượt 2D tâm đường: đoạn gập ngược > 120° từ 142 xuống 5.
- Đánh dấu "đã có đường" bằng cả nét (không chỉ quanh đỉnh).
- Tên 1963 phủ cả con đường (theo số gần nhất cùng tên nay); 6 tên trống được gỡ vì trùng y tên đường nay cách ô lưới < 100 m (Hoàng Diệu, Lê Đại Hành, Lê Quý Đôn, Lý Thường Kiệt, Nguyễn Biểu — Thanh Niên 22/11/2026 xác nhận đổi tên 1953, Tăng Bạt Hổ). 8 đường có tên chắc mà máy không dò ra nét → vẽ theo hình đường nay, `theo_nay: 1`.
- Trả lại "© OpenStreetMap" trên tầng 1963 (đường dò theo mốc OSM — ODbL).
- Chưa làm theo được: 3 trang Địa chí trên lamdong.gov.vn Antigravity dẫn (hoang-van-thu, hoang-dieu, ba-huyen-thanh-quan) đều báo 404 ngày 27/11 → chưa dùng; chuyện "Hùng Vương 1963 = Hoàng Văn Thụ nay" chưa có nguồn mở được, giữ nguyên (số 5 trên bản đồ nằm đúng trên khúc Trần Phú nay, cạnh đầu Hoàng Văn Thụ).
- Đường mòn một nét: thêm `duong_mon` (chuỗi gạch đơn thẳng hàng; ít nhầm, chưa bắt hết).

## Tên đường theo vòng số in trên bản đồ (27/11/2026, anh Kha: "chỗ nào có số là phải kiếm để đưa tên đường vô")
- `ban_do_da_lat/1963/du_lieu/nguon/number_circles_1963.tsv`: 152 vòng số trên cả tờ — máy tìm vòng tròn, em đọc từng số bằng mắt; 18 số máy không thấy thì tìm tay quanh ô lưới; 1 điểm đầu mũi tên (vòng 11 chỉ vào đường đỏ).
- `tools/gan_ten_1963.py` (chạy sau `dung_1963.py`): vòng bám khúc đường 1963 gần nhất (≤ 45 m); khúc có nhiều số thì cắt giữa hai vòng; kéo tên sang khúc nối thẳng (≤ 35°, ≤ 500 m), không qua ngã ba rẽ. KHÔNG dùng tên đường nay để đặt chỗ nữa (bỏ cách cũ "kéo theo tên đường nay").
- Thêm nét: đường tô ĐỎ trong khu phố (bản AMS không viền đen) — vd. Đại lộ Phan Đình Phùng, Minh Mạng; 4 đường vẽ tay theo nét in quanh vòng 39, 45, 76, 92 (`ban_do_da_lat/1963/du_lieu/nguon/handdrawn_roads_1963.json`).
- Kết quả: 99/99 tên đường có trên bản đồ (4 số còn lại là quảng trường, khu — điểm).
- Còn nghi: vòng có mũi tên chỉ đường nhỏ trong khu chợ (46, 38, 61, 84) — bám khúc gần nhất, có thể lệch sang đường bên.

## Soát lại góp ý Antigravity (27/11/2026, lần 2)
- a.2 Kiểm phép nắn PDF: đo 104 chỗ lưới UTM 1 km in trên bản đồ so với vị trí phép CTM dự đoán — lệch trung vị 2,4 m (10% chỗ chạm biên cửa sổ tìm 12,7 m, nhiều khả năng bắt nhầm nét khác, chưa soát từng chỗ). Phép nắn trang khớp lưới in.
- a.1 Đối chiếu phần mềm (cài pyproj 3.8 / PROJ 9.8, anh Kha đồng ý 27/11): phép đổi tự viết trùng 0,0 m với PROJ EPSG:1542 (Indian 1960 → WGS 84 (2)); đường khác của PROJ (qua WGS72BE, EPSG:1543-kiểu) lệch +7,9 E / −7,9 N.
- a.3 Kiểm thực tế không thiên vị: dịch lưới đường lớn OSM (cấp 1–3) trên toàn bộ khe đường dò thuần từ ảnh 1963, tìm chỗ khớp nhất → bản 1963 lệch ĐỀU Đông +4,8 m, Bắc −6,4 m (~8 m; đỉnh rõ: lệch 3 m còn 97%, 16 m còn 78%). Đường qua WGS72BE lệch thêm cùng hướng (~19 m) → giữ EPSG:1542 + HIỆU CHỈNH CỤC BỘ (−4,8 E, +6,4 N) trong `tools/ban_do_1963.py` (HIEU_CHINH); toạ độ lưu sẵn (vòng số, đường vẽ tay) đã chuyển theo. Đo lại sau chỉnh: lệch 0,0 m (bước đo 1,6 m). Lưu ý: so với OSM nên mang cả sai số của OSM (thường vài m).
- d. Đống Đa / Tô Hiến Thành: tên nay gắn theo vòng số in trên bản đồ 1963 (31 và 96); vị trí ngược với tên hiện nay là đúng như bản in — chưa có nguồn nói là đổi tên cho nhau hay lỗi in.
- f.5 Nhà: bỏ khối < ~30 m² và chữ số trong vòng số (11.669 → 11.510 khối). Bỏ dòng thừa.
- f.6 Hai công trình trùng ô lưới (#2, #93): biểu tượng đang tạm ẩn — sửa khi bật lại.
- e. Mở rộng cả nước: `o_luoi()` đang gắn cứng ô 100 km của tờ Đà Lạt (200000/1300000, múi 49N) — PHẢI sửa trước khi làm tờ khác; tờ photomap (Cần Thơ) không dùng được cách tách màu.
- b. Học sâu (U-Net/SegFormer) cho đường đất: chưa làm (cần máy có GPU, công cài đặt) — để sau.

## Ký hiệu trên tờ bản đồ và lớp địa hình (27/11/2026)

Đọc theo bảng chú thích in ở góc phải dưới tờ AMS L909 (anh Kha hỏi "chỗ vẽ địa hình hay chia lô là gì"):

| Trên bản đồ | Nghĩa (chú thích in) | Trên trang | Cách lấy |
|---|---|---|---|
| Vòng nâu uốn lượn | Đường đồng mức, cách đều 5 m (mực biển trung bình Hà Tiên) | `dong_muc` — nét nâu mờ | màu nâu → khung xương → làm mềm (tools/dia_hinh_1963.py) |
| Số lẻ "1508,4" cạnh chấm đen | Điểm cao độ (mét) | `do_cao` — "• 1508,4", hiện khi phóng gần | máy khoanh chữ số, em đọc bằng mắt 42 điểm (lượt 2: dò chấm đen + chữ số bên phải, thêm 7, có 1488,2 là điểm đo đạc ở Nhà thờ lớn): ban_do_da_lat/1963/du_lieu/nguon/spot_heights_1963.tsv (chưa đủ hết, số bị nét khác đè thì máy bỏ sót) |
| Ô kẻ nét đứt, có chấm giữa | Vườn / vườn cây trái (Jardin, Verger) | `vuon` — nền vàng nhạt có chấm | chấm đen tròn đứng riêng mọc thành cụm, bỏ trong rừng, khu phố xám |
| Nền xanh in đặc / chấm xanh lấm tấm | Rừng rậm / rừng thưa | `rung_ram` — xanh đậm hơn trên nền rừng | ô ≥ 60% điểm xanh là rậm (đo: rậm ~83%, thưa ~35%) |
| Khối xám nhạt | Nhà gỗ hay nhà lá (nhà xây in đen) | `nha_go` — khối nâu nhạt, phóng gần thấy | khối xám gọn, bỏ trong nền xám khu phố (xám ≥ 30% ô 65 m) — 982 khối; khối mảnh < 3 điểm ảnh bị bỏ |
| Thập đỏ, mộ đỏ | Nghĩa địa / nghĩa địa công giáo | không có | dò cả tờ không thấy cụm nào (24 cụm máy tìm đều là số lưới, nét đỏ) |
| Búi cỏ xanh dương | Đầm lầy, đất ngập ven suối | `dam` — búi cỏ xanh | búi xanh nhỏ mọc thành cụm, bỏ trên mặt hồ |
| Khung viền đỏ mảnh quanh số đỏ | Khuôn viên công trình đánh số | CHƯA làm | thử 3 cách đều hỏng: nét đỏ bị nhà, mép đường in đè mất đoạn dài 50–80 điểm ảnh; vẽ tay khi bật lại biểu tượng |
| Nét nâu có răng cưa | (chú thích không ghi) — có lẽ bờ đất đào đắp, taluy | không vẽ | chưa chắc nghĩa |
| Khác | Nhà xây đen / nhà gỗ xám; nghĩa địa (thập đỏ); cầu xây/sắt/gỗ; dây điện cao thế; tường chắn đất; sân quần vợt; bể nước; rừng rậm/thưa/thông; vườn cam, vườn cà phê | nhà, rừng đã có | |

Chạy lại: `python3 -I tools/dung_1963.py <pdf>` → `python3 -I tools/gan_ten_1963.py` → `python3 -I tools/dia_hinh_1963.py <pdf>`.

## Khuôn viên và biểu tượng bật lại (27/11/2026)
- Khung khuôn viên: tự động hỏng (nét đỏ đứt). Cách dùng: em chọn bằng mắt vùng có nét đỏ của 13 nơi lớn (chợ, Palace, Saint Paul, Dinh I, Dinh II, ga, Võ Bị, Đại học, 2 sân vận động, Bùi Thị Xuân, Yersin, Couvent des Oiseaux); máy bao nét đỏ trong vùng (lấp chỗ đứt tăng dần 14→45 điểm ảnh, không được thì bao lồi). Kết quả `ban_do_da_lat/1963/du_lieu/nguon/compounds_1963.json`. Nhà thờ lớn, Dinh III, Viện Pasteur không có khung đỏ rõ → không vẽ.
- Biểu tượng bật lại (`BIEU_TUONG_63 = true`), ghép Spark đợt 51 (6 hình dáng năm 1963).

## Soát tên cũ đường (03/12/2026, `docs/research/tu_lieu_xua/duong_pho_da_lat_lamdong.json`)
- Số 5 "Đại lộ Hùng Vương": cột `nay` = tên OpenStreetMap của khúc đường quanh số 5 (nay thuộc Trần Phú) — đúng cho khúc đó. Nhưng cả đại lộ Hùng Vương 1953–1976 nay là **Hoàng Văn Thụ** (Wikipedia Đà Lạt, Báo Lâm Đồng 2013, bảng tên đường xưa – nay, trang đường phố của tỉnh). Khi kể chuyện đừng nói "Hùng Vương nay là Trần Phú".
- Số 83 "Phố Ngô Đình Khôi" → Nguyễn Viết Xuân: **đã soát bản gốc 03/12** (GeoPDF USGS L909, 300 dpi). Bảng chỉ dẫn in "83 — 203202 — PHỐ NGÔ ĐÌNH KHÔI" và "76 — 205203 — PHỐ HUỲNH THÚC KHÁNG"; trên mặt bản đồ vòng số 83 nằm ngay trên đường Nguyễn Viết Xuân nay, vòng 76 trên Huỳnh Thúc Kháng nay. Vậy năm 1963 Nguyễn Viết Xuân nay tên Ngô Đình Khôi, Huỳnh Thúc Kháng đã mang tên Huỳnh Thúc Kháng. Trang đường phố của tỉnh (qua bản chép) ghi khác (Nguyễn Viết Xuân = Ngô Đình Huân; Ngô Đình Khôi → Nguyễn Tường Tam → Huỳnh Thúc Kháng) — lệch với bản đồ in năm 1963, bản đồ là chứng cứ gốc của chính năm đó.
