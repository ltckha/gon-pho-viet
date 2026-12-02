# Báo xưa ở Thư viện Quốc gia — chuyện Đà Lạt 1923–1951

Kiểm ngày 02/12/2026. Nguồn: **Thư viện báo chí số – Thư viện Quốc gia Việt Nam** (baochi.nlv.gov.vn).

**Kết luận trước:** kho này đọc được bằng máy, không bị chặn. Em đã tải toàn văn **975 bài** có nhắc Đà Lạt (chủ yếu 1923–1945), cho máy dò chữ quanh tên các nơi, rồi đọc kỹ khoảng 150 bài. Kết quả là **130 sự kiện** từ 104 bài trong 103 số báo: 108 sự kiện rõ ("cao"), 22 sự kiện "chưa chắc" (chữ quét hỏng hoặc chưa biết nơi đó nay là đâu). Phần lớn là chuyện **chưa có trong kho**: ngày làng hoa Hà Đông ra đời, giá xây ga Đà Lạt, sân bóng bờ hồ, tên các xóm cũ (Cầu Quẹo, Trại Hầm, Suối Cát, Đa Lợi, Lò Gạch).

## Tệp trong thư mục này

- `<báo>_<năm>.json`: 54 tệp. Mỗi tệp gom sự kiện **theo số báo** (`so_bao[]`: ngày, số báo, link cả số). Mỗi sự kiện có `noi`, `nam`, `ten_bao`, `so_bao`, `ngay`, `trang`, `tieu_de_bai`, `link` (link bài), `link_trang` (link trang báo), `trich` (≤ 40 chữ), `dien_giai`, `do_chac`.
- Tên báo viết tắt: `trang_an` (Tràng An báo, Huế), `sai_gon` (Sài Gòn), `ha_thanh_ngo_bao`, `cong_luan` (Công luận báo), `dien_tin` (Điễn tín), `luc_tinh_tan_van`, `dan_bao`, `anh_sang`, `dong_phap`, `sao_mai`, `trung_lap`, `thuc_nghiep_dan_bao`, `tan_van`, `nuoc_nam`, `phong_su`, `an_ha`, `tieng_dan`, `tia_sang`, `nhan_dan`, `lao_dong`, `tien_phong`.
- **Lời trích**: lấy từ chữ máy quét (OCR) của thư viện. Em sửa lỗi quét rõ ràng nhưng giữ chính tả xưa ("nhứt", "giồng", "bổn"). Muốn trích lên trang thì mở `link_trang` xem ảnh gốc đối chiếu.
- **Bản quyền**: báo trước 1950 là phạm vi công cộng. Báo sau 1975 (Nhân Dân, Lao Động, Tiền Phong) có chủ, nên chỉ dùng sự kiện và trích ngắn.
- **Giọng báo thời thuộc địa**: báo xưa gọi người dân tộc bằng chữ "Mọi". Lời trích giữ nguyên chữ gốc, còn phần diễn giải viết "người dân tộc". Tin về Decoux (1941–44) mang giọng tuyên truyền, chỉ nên lấy phần sự kiện (ngày, công trình).

## Cách tìm trên trang (cho người hoặc máy)

1. **Tìm đơn giản**: ô tìm ở trang chủ. Kết quả trả về **từng bài** (không phải cả số báo), có tên bài, tên báo, ngày.
   - Gõ `Đà Lạt` **không ngoặc kép** ra 873 kết quả nhưng nhiều bài không liên quan, vì máy tìm chữ "Đà" và chữ "Lạt" đứng rời nhau. Gõ có ngoặc kép (`"Đà Lạt"`) chỉ còn 234 kết quả mà trúng hơn.
   - Báo xưa viết **"Dalat"** nhiều nhất (1.590 kết quả, chủ yếu 1930–1945). Nên tìm thêm `Đalat` (119), `Langbian` (35), `"Lang bian"`, `"Cam ly"` (28), `Camly`, `Entrerays`, `Prenn`, `Ankroet`, `"Lycée Yersin"`, `Dankia`.
   - Chữ quét sai nhiều nên một chữ có nhiều kiểu: `Daỉat`, `Đa-lạt`, `Bàlạt`. Muốn chắc thì tìm thêm tên riêng đi kèm, ví dụ `Auger` (Đốc lý 1934–38) hay `Graffeuil`.
2. **Lọc**: ở trang kết quả lọc được theo báo và theo thập kỷ, chỉnh được số kết quả mỗi trang (10/20/50).
3. **Đọc bài**: bấm tên bài mở ảnh trang báo, có khung chữ quét bên cạnh. Mỗi số báo có nút tải PDF (10 MB trở lên).
4. **Cho máy đọc** (em đã dùng, không cần đăng nhập):
   - Danh sách kết quả: `https://baochi.nlv.gov.vn/baochi/cgi-bin/baochi?a=q&hs=1&r=1&results=1&txq=<từ khoá>&e=-------vi-50--1--img-txIN-<từ khoá>-----` (r = kết quả bắt đầu, 50 = số mỗi trang).
   - Toàn văn một bài: `...baochi?a=d&d=<mã bài>&f=XML`. Thẻ `LogicalSectionText` là chữ, `LogicalSectionFirstPageID` là trang.
   - Mã có dạng `WJMY19381018.2.6`: `WJMY` là báo, `19381018` là ngày, `.1.N` là trang N, `.2.N` là bài thứ N. Link số báo: `a=d&d=WJMY19381018`. Số báo nằm ở dòng tiêu đề của trang đó ("Tràng An báo, Số …").
   - Trang không có chống máy. Em đi chậm, khoảng một yêu cầu mỗi 2–3 giây, không gặp lỗi lần nào.

## Báo và năm nào nhiều chuyện nhất

| Báo | Sự kiện lấy được | Năm đáng đào | Mạnh về |
|---|---|---|---|
| **Tràng An báo** (Huế) | 39 | 1935–1938 | Mục "Việc trong nước – Dalat" có phóng viên riêng: chợ, trường, Cercle Annamite, làng Hà Đông, lễ lạt, nhà ga |
| **Sài Gòn** | 26 | 1932, 1938–1942 | Mục "Việc nước nhà – Trung Kỳ – Dalat", tin Decoux 1942 (đường Prenn, Ankroët, trường thể dục nữ), tàu Sài Gòn – Đà Lạt |
| **Hà Thành ngọ báo** | 20 | 1929–1935 | Hội đồng thành phố, điện thoại 1930, bão 1932, vua Bảo Đại ở Đà Lạt 1933–35 |
| **Công luận báo** | 9 | 1932, 1937–38 | Bão 1932, cầu Đa Nhim, Cercle Annamite, quảng cáo khách sạn |
| Điễn tín, Lục Tỉnh Tân Văn, Dân báo, Ánh sáng | 3–5 mỗi báo | 1935–1942 | Chợ Đà Lạt 1935, Hôtel du Parc, Decoux 1942 |

- **Năm giàu nhất: 1935–1938**, thời Đốc lý Auger. Thành phố xây chợ, ga, mở đường, người Việt lập hội. Tràng An báo năm 1937–38 có gần như mỗi tuần một tin Đà Lạt.
- **1941–1944**: nhiều tin công trình (đường Prenn mới, Ankroët, Cité Decoux, trường thể dục nữ) nhưng giọng tuyên truyền.
- **1946–1954** (Cứu Quốc, Tia Sáng…): gần như toàn chính trị (Hội nghị Đà Lạt, Quốc trưởng), ít chuyện về nơi chốn.
- **Sau 1975**: ít bài, có tin nối lại đường sắt Đà Lạt – Krông Pha (6/6/1975) và vài số liệu năm 2000.

## Những nơi có chuyện mới (xếp theo độ giàu)

1. **Ga Đà Lạt**: thầu 21/11/1936 giá dự tính 99.000 đồng. Xây xong cuối 11/1938, kiến trúc sư **Revéron**, báo gọi là "nhà ga đẹp nhứt Đông Dương". Khâm sứ Graffeuil khánh thành hạ tuần 11/1938. Từ 1/12/1932 tàu đã chạy thẳng lên Đà Lạt. Tàu đêm Sài Gòn – Đà Lạt có giường nằm (1932: 15$ khứ hồi). Đoạn Đà Lạt – Krông Pha nối lại ngày 6/6/1975, bỏ từ 1968.
2. **Làng hoa Hà Đông**: tháng 10/1938 Nam Phương hoàng hậu đến thăm nhóm dân **làng Nghi Tàm (Hà Đông)** mới lên "được ít tháng" trồng hoa, trồng rau. Họ ở nhà tranh vách đất, do **Hoàng Trọng Phu** cấp tiền. Năm 1942 Decoux thăm khu vườn rau của người Bắc, báo viết họ đã khá giả. Hoa Đà Lạt bán ở Huế từ 1938 và ở đại lộ Charner (Sài Gòn) năm 1942.
3. **Hồ Xuân Hương**: lũ 5/1932 vỡ đê giữa "hồ mới và hồ cũ". Có "chuồng cọp" ở Cam Ly. Lễ Phục sinh có đua thuyền, thả vịt, và lời đồn "hồ hai năm bắt một người" (1929–1940). Đua xe đạp 10 vòng hồ (1942). Thắp đèn ở **Grenouillère** (nay Thuỷ Tạ) năm 1938. Sân bóng của hội người Việt ở bờ hồ (1937–38).
4. **Chợ Đà Lạt cũ (Khu Hoà Bình)**: dãy nhà gỗ cất 1927–28 bị lệnh phá năm 1935. Có đường Cinéma, lò bánh mì. Bạn hàng bãi thị 7/6/1939 phản đối viên coi vệ sinh chợ, năm 1937 kêu thuế chợ tăng. Rạp hát mới ở đường Cầu Quẹo (1941).
5. **Thác và suối Cam Ly**: Léon Garnier đóng trại đầu tiên ở đây (1898). Lũ 1932 cuốn xóm dưới thác. Có trại chăn nuôi Cam Ly – Đankia làm phô mai cho khách xem (đóng cửa 1938). Người ở đây ăn nấm ngo. Lăng Nguyễn Hữu Hào nằm "trên hòn núi phía trên Camly" (9/1937).
6. **Lycée Yersin**: nghị định 10/5/1935 đặt tên. Lễ đón Yersin ngày 28/6/1935 (Viện Pasteur, Langbian Palace). Học sinh từ khoảng 150 lên 270 em (1935).
7. **Đồi chè Cầu Đất**: Bảo Đại thăm đồn điền chè có máy mới (1933). 1.600 phu (1938). Rạp hát của sở chè khánh thành 23/4/1939. Giám đốc Lortholary.
8. **Đèo Prenn**: đường Prenn mới dài 8 km thay đường cũ 12 km, xem tuyến 25/6/1942, còn thi công năm 1944. Dự định nối với sân bay "Liên-khanh" (báo ghi vậy; nay Liên Khương).
9. **Dinh III, Dinh I, Dinh II**: Bảo Đại chưa có biệt thự riêng nên định xây (7/1935), rồi tạm dừng (8/1935). Tiệc trà ở đồn điền Bourgery (1935, nơi nay là Dinh I). Đắp phù điêu thạch cao ở biệt thự Toàn quyền (1938, nơi nay là Dinh II).
10. **Tên đường, tên xóm cũ** (rất có ích cho bản đồ 1963): lộ trình chạy bộ ngày 8/5/1938 đi qua bờ hồ, Kho bạc, phố Yersin, phố Champoudry, Suối Cát Nam Thiên sau Petit Lycée, xóm Lò Gạch, Nhà thương, đường Cầu Quẹo, dốc nhà giảng Tin Lành, phố chợ, cầu Ông Đạo. Các xóm năm 1936: Cầu Quẹo, Trại Hầm, Suối Cát. Ấp Đa Lợi (1938). Đường Docteur Yersin có Hôtel du Parc (1935). Rue des Roses (1939).

Nơi khác có 1–2 chuyện: Langbian Palace, Hôtel du Parc, Hôtel d'Annam (khách sạn người Nam Kỳ), rạp Eden-Cinéma, sân golf (1942), Couvent des Oiseaux, Institution Nazareth, trường Sơ học Pháp – Việt (1 trường cho người Việt, gần 400 trò, 1936), trường thầy dòng Sacré-Cœur (1942), Bellevue (đèo Ngoạn Mục, ranh giới tỉnh 1937), Ankroët, Dran (Đơn Dương: "rau Dalat" ở Sài Gòn thật ra phần lớn trồng ở Dran, 1932), quốc lộ 20 (khánh thành 1932), cầu Đa Nhim (cầu thu phí đầu tiên, 1937–38), nhà máy điện (1928), điện thoại Sài Gòn – Đà Lạt (28/2/1930).

## 10 ý chuyện mới (kèm sự kiện làm nền)

1. **"Mùa thu 1938, hoàng hậu lội bùn thăm làng hoa"**: dân làng Nghi Tàm lên Đà Lạt, Hoàng Trọng Phu cấp tiền, Nam Phương đến thăm đêm Trung thu. Chuyện của làng hoa Hà Đông. Nguồn: `trang_an_1938.json` (14/10 và 18/10/1938), `luc_tinh_tan_van_1942.json` (13/6/1942), `dan_bao_1942.json` (hoa ở đại lộ Charner).
2. **"Ga đẹp nhất Đông Dương giá 99.000 đồng"**: thầu 1936, kiến trúc sư Revéron, khánh thành 1938, tàu đêm có giường nằm, chạy lại năm 1975. Nguồn: `trang_an_1936.json`, `trang_an_1938.json`, `cong_luan_1932.json`, `an_ha_1932.json`, `sai_gon_1936.json`, `nhan_dan_1975.json`.
3. **"Đêm bão tháng Năm 1932"**: đê giữa hồ mới và hồ cũ bị vỡ, xóm dưới thác Cam Ly trôi mất, chuồng cọp tan, làng Dran tan nát, cầu Đa Nhim trôi, gạo phải chia từng nhà. Nguồn: `sai_gon_1932.json`, `cong_luan_1932.json`, `ha_thanh_ngo_bao_1932.json`, `cong_luan_1937.json` (cầu thu phí).
4. **"Hồ hai năm bắt một người"**: Phục sinh có đua thuyền, thả vịt, leo cột; người giữ cống chết năm 1929; dân đồn hồ "bắt người". Thêm đèn ngũ sắc ở Grenouillère năm 1938. Chuyện cho Hồ Xuân Hương / Thuỷ Tạ. Nguồn: `sai_gon_1940.json`, `trang_an_1938.json`, `sai_gon_1942.json`.
5. **"Phố chợ gỗ bị đuổi"**: dãy nhà gỗ cất 1927–28, lệnh phá năm 1935, biệt thự Faraut cháy năm 1935, bạn hàng bãi thị năm 1939, thuế chợ tăng năm 1937. Chuyện cho Khu Hoà Bình. Nguồn: `dien_tin_1935.json`, `ha_thanh_ngo_bao_1935.json`, `sao_mai_1939.json`, `trang_an_1937.json`.
6. **"Chạy một vòng Đà Lạt năm 1938"**: dựng lại bản đồ tên xóm, tên đường theo lộ trình chạy bộ 8/5/1938, ghép với các xóm năm 1936 và ấp Đa Lợi. Hợp làm lớp "tên xưa" cho bản đồ. Nguồn: `trang_an_1938.json`, `trang_an_1936.json`.
7. **"Hội người Việt giữa thành phố Tây"**: Cercle Annamite có sân bóng ở bờ hồ, giải bóng bàn, bán vé số xây hội quán, hội quán xong năm 1940. Nguồn: `cong_luan_1938.json`, `dien_tin_1938.json`, `sao_mai_1939.json`, `nuoc_nam_1940.json`, `trang_an_1936.json`.
8. **"Rau Dalat mà trồng ở Dran"**: sạp "Rau Dalat" ở chợ Bến Thành (1933), cửa hàng "Produits de Dalat" ở 144 rue d'Espagne bán rau và hoa tươi Đà Lạt (1933; ảnh trang ghi "Produits", OCR đọc nhầm "Comptoirs"), báo 1932 nói rau phần lớn trồng ở Dran, thêm trại bò Đankia làm phô mai. Nguồn: `trung_lap_1933.json`, `sai_gon_1933.json`, `ha_thanh_ngo_bao_1932.json`, `sai_gon_1938.json`.
9. **"Lăng trên đồi Cam Ly"**: Nguyễn Hữu Hào được phong Long Mỹ hầu tại Đà Lạt năm 1935, mất năm 1937, khoảng 5.000 người xem đám tang, lễ ở "nhà thờ mới", chôn trên đồi phía trên Cam Ly. Nguồn: `trang_an_1935.json`, `trang_an_1937.json`.
10. **"Đường Prenn thẳng hơn 4 cây số"**: Decoux xem tuyến năm 1942, đường làm cùng lúc với đập Ankroët và đường Ankroët mới, dự định nối sân bay "Liên-khanh" (nay Liên Khương). Nguồn: `sai_gon_1942.json`, `trang_an_1942.json`, `sai_gon_1944.json`.

Thêm (ngắn): **"Ngày đầu tiên gọi điện về Sài Gòn"** (28/2/1930). **"Bốn độ, không kém gì bên Pháp"** (lạnh 1932, băng mỏng 1934). **"Vua Bảo Đại lái Lincoln, săn nai cho nhà thương"** (1935).

## Còn chưa chắc / cần dò tiếp

- **Ấp Đa Lợi**, **xóm Cầu Quẹo**, **Trại Hầm**, **rue des Roses**, **đường Cinéma**, **Cité Decoux**, **trại Saint-Vincent** nay là đâu: cần đối chiếu bản đồ 1937/1963.
- Rạp hát "đường Cây Quẹo, chợ Dalat" (1941): chữ quét hỏng, cần xem ảnh trang.
- "Nhà thờ mới" năm 1937 có phải Nhà thờ Con Gà không: rất có thể, nhưng báo không ghi tên.
- Dinh II: báo chỉ ghi "biệt thự quan Toàn quyền", chưa chắc là toà nhà nay gọi Dinh II.
- Việc nên làm tiếp: tìm theo tên người (`Auger`, `Hoàng Trọng Phu`, `Cunhac`, `Revéron`), theo mục "Dalat" của Tràng An báo 1939–1941 (em mới quét kỹ 1935–38), và đọc ảnh PDF các số có chữ quét hỏng.
