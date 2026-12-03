# Tư liệu xưa đọc được bằng máy — dữ kiện về các nơi ở Đà Lạt

Kiểm ngày 02/12/2026. Mỗi file `.json` là một tài liệu đã đọc thật (tải bản chữ OCR từ Internet Archive, đọc đúng trang).
Mỗi dữ kiện có: nơi (tên nay nếu xác định được), năm, câu trích nguyên văn ngắn (≤40 chữ), diễn giải tiếng Việt, số trang, độ chắc.

Quy ước:
- `trang` = số trang in trong sách. Chỗ số trang in không đọc được thì ghi "tờ quét N" (số thứ tự ảnh quét trên Internet Archive, đếm từ 0).
- Chữ OCR lỗi thì ghi rõ trong `do_chac`. Câu trích đã sửa lại dấu tiếng Pháp bị OCR làm mất, giữ nguyên chữ.
- "chưa chắc" = lời sách chưa đối chiếu được nguồn thứ hai, hoặc chỗ đặt nơi ấy ngày nay là suy ra.
- Bỏ các đoạn về quân sự, chính trị, tai nạn (theo yêu cầu).
- Sách thời thuộc địa gọi người Thượng là "Moï", "savages" — từ miệt thị; diễn giải dùng "người Thượng", "người Lạch, Cơ Ho, Chil…".

## 33 tài liệu đã đọc (447 dữ kiện)

Đợt 03/12/2026 thêm 17 tệp (136 dữ kiện): 14 tập trích báo xưa của entreprises-coloniales.fr (`ec_*`) và 3 bài Persée (`persee_*`). Ở tệp `ec_*`, `trang` ghi "PDF tr. N · <tên báo, ngày gốc>" và có thêm `link_trang` (mở PDF đúng trang).

| File | Tài liệu | Năm | Bản quyền | Dùng tốt cho |
|---|---|---|---|---|
| `doumer_1902.json` (11) | Paul Doumer, *Situation de l'Indo-Chine (1897–1901)* | 1902 | Công cộng | Gốc gác: trạm thí nghiệm 10/1897, đường mòn 1898, đường Phan Rang 1899, luật đường sắt 1898, cầu "Pont de Dalat" trên sông Phan Rang |
| `vassal_1910.json` (27) | Gabrielle Vassal, *On & Off Duty in Annam* | 1910 | Công cộng | Chuyện kể tận mắt ~1906: Đà Lạt chỉ vài chalet trên đồi; Trạm nông nghiệp Đankia (dâu tây, bò Bretagne, vườn hoa Âu); làng Đankia |
| `eberhardt_1914.json` (25) | Philippe Eberhardt, *Guide de l'Annam* | 1914 | Công cộng | Sách du lịch đầu tiên tả Đà Lạt từng nhà: bờ trái suối Cam Ly (nhà trạm thành khách sạn, bưu điện, cầu gỗ), xóm Việt bờ phải, đồi nhà Toàn quyền; thác Cam Ly, Ankroët; đường mòn suối Prenn; giá thuê cáng, ngựa |
| `rondet_saint_1916.json` (6) | Maurice Rondet-Saint, *Choses de l'Indochine contemporaine* | 1916 | Công cộng ở Mỹ; ở Pháp chưa chắc | Đà Lạt ~1911 còn chưa có khách sạn; làm đường Di Linh – Đà Lạt bằng ray Decauville |
| `sarraut_1923.json` (8) | Albert Sarraut, *La mise en valeur des colonies françaises* | 1923 | Công cộng ở Mỹ; ở Pháp tới 2033 | Hai khách sạn 60 phòng mở 1922; kế hoạch đường sắt răng cưa (đèo Cascade, Đa Nhim) |
| `mieville_1923_cay_an_trai.json` (10) | R. Miéville, *La culture des arbres fruitiers d'Europe sur les Hauts-Plateaux* (Revue de botanique appliquée) | 1923 | Công cộng ở Mỹ; Persée đọc tự do | Gốc cây ăn trái Đà Lạt: 1.028 cây gửi lên Đankia 1920; đào, mận, lê, hồng Nhật từ Trấn Ninh; táo dại Malus doumeri |
| `directory_1924.json` (10) | *Directory and Chronicle for China… 1924* | 1924 | Công cộng ở Mỹ | Bộ máy Đà Lạt 1924: Thị trưởng Garnier, kiến trúc sư Léo Craste, trạm vô tuyến, trạm y tế, kiểm lâm, Trạm Đankia |
| `le_van_kim_1926.json` (9) | Lê Văn Kim, *Les Travaux Publics en Indochine* (luận án) | 1926 | Công cộng ở Mỹ | Khu công chánh Lang Biang 1923–1925; nước máy; đường sắt Krông Pha – Đà Lạt 45,5 km, một đoạn chạy 1926; Lang-Bian Palace |
| `borel_1927_sot_ret.json` (16) | M. Borel, *Résultats d'une enquête malariologique à Dalat* (Bull. Soc. Path. Exot.) | 1927 | Công cộng ở Mỹ | Đời sống Đà Lạt 1926 "thành phố đang xây": lò gạch, nhà máy điện bên suối, hồ mới của ông O'Neil, dẹp nhà lá dưới Palace, 350 người Công giáo, trường 60 em, xe khách |
| `nguyen_van_nguyen_1932.json` (19) | François Nguyen-Van Nguyen, *Stations climatiques… de l'Indochine du Sud* (luận án) | 1932 | Đọc tự do; bản quyền chưa chắc | Khí hậu đo 1898–1911 (Đankia); Phòng vệ sinh thành phố 1924; Petit Lycée; bệnh viện đang xây; atisô, dâu tây đã trồng |
| `glimpses_1938.json` (23) | *Glimpses of a great tourist country: French Indochina* | 1938 | Columbia ghi "no restrictions" | Đà Lạt 1938: 4 khách sạn kèm số phòng, tàu đêm có giường Tháp Chàm – Đà Lạt, hội du lịch 1936, vòng xe "99 điểm ngắm cảnh", ảnh Lycée |
| `smith_1943_blood_hunters.json` (7) | Gordon H. Smith, *The Blood Hunters* | 1943 | Công cộng (theo HathiTrust) | Trường con em giáo sĩ Tin Lành ở Đà Lạt; ruộng nước của người Thượng trên cao nguyên |
| `visit_vietnam_1961.json` (16) | Vietnam Tourist Association, *Visit Fascinating Vietnam* | 1961 | **Chưa rõ** — chỉ trích ngắn | Sát thời bản đồ 1963: chợ mới, nhà hàng Chic Shanghai gần chợ, quán trọ La Savoisienne, vườn thú ở thác Prenn, Phòng du lịch số 12 đường Yersin, hộp đêm duy nhất, giá phòng Dalat Palace |
| `ec_langbian_palace_1917_1943.json` (21) | entreprises-coloniales.fr, *Dalat – Langbiang Palace* (trích báo) | 1917–1943 | Báo xưa; phần biên soạn của trang | Palace: quyết xây 1915, bản vẽ 1916, đổi mặt tiền 6/1920, khánh thành 1921, mở lại 1/2/1923; 32–38 phòng; Potinière, dạ hội; mặt tiền rococo bỏ năm 1943 |
| `ec_hotel_du_parc_1929_1942.json` (9) | entreprises-coloniales.fr, *Dalat – Hôtel du Parc* | 1929–1942 | như trên | Du Parc 70 phòng, xây 1929–31, mở từng tầng 1934–36; 4 khách sạn năm 1933; triển lãm tranh Phạm Khánh 1940 |
| `ec_grand_hotel_desanti_1920_1939.json` (10) | entreprises-coloniales.fr, *Grand Hôtel (Marc Desanti)* | 1920–1939 | như trên | Khách sạn gỗ đầu tiên (~1905), dỡ 6/1925 vì che Palace; 'khách sạn An Nam' 1928; Tết 1933: hồ bơi, golf, rạp có tiếng |
| `ec_duong_sat_langbiang_1904_1938.json` (20) | entreprises-coloniales.fr, *Chemin de fer du Langbiang* | 1904–1938 | như trên | Đường sắt răng cưa từng đoạn: chọn hướng Phan Rang 1904, đoạn đầu xong 7/1914, Krongpha–Bellevue 1/1927, Dran–Arbre-Broyé 8/1928, tới Đà Lạt 1/12/1932; ga Kabeu; ga Đà Lạt khánh thành 11/1938 |
| `ec_tourisme_langbian_1927.json` (3) | entreprises-coloniales.fr, *Société de tourisme au Langbian* | 1927 | như trên | Công ty du lịch Lang Biang 1927; cánh Palace thành phòng chơi bài |
| `ec_quy_hoach_dong_duong_1943.json` (2) | entreprises-coloniales.fr, *Urbanisme Indochine 1943* | 1943 | như trên | Quy hoạch 'Đà Lạt mở rộng' của Moncet, Lagisquet |
| `ec_trai_camly_oneill_1924_1942.json` (13) | entreprises-coloniales.fr, *O'Neill – Dalat* | 1924–1942 | như trên | Trại kiểu mẫu Cam Ly: đập Cam Ly 1924–25, bò Úc, máy đá, nhà máy thuỷ lực; trạm Đankia 1927 (hoa, dâu, búa nước, bò Bretagne); cà phê Cam Ly 1938 |
| `ec_lycee_yersin_1923_1941.json` (12) | entreprises-coloniales.fr, *Lycée Yersin* | 1923–1941 | như trên | Nhà Courrèges → Petit Lycée 1927; Grand Lycée 1931; tên Lycée Yersin 10/5/1935; hai khu nội trú; mốc 1898–1900 theo diễn văn 1935 |
| `ec_couvent_des_oiseaux_1935_1942.json` (8) | entreprises-coloniales.fr, *Couvent des Oiseaux* | 1935–1942 | như trên | 12 nữ tu tới 10/1935; 100 nữ sinh (30 người Việt) năm 1937; mạch nước; 240 nữ sinh 1942 |
| `ec_sacre_coeur_adran_1941_1946.json` (6) | entreprises-coloniales.fr, *Sacré-Cœur Dalat* | 1941–1946 | như trên | Trường Adran mở 9/1941 tên **Sacré-Cœur**; 13 ha, nhìn xuống suối Cát; chuyện đặt tên |
| `ec_truong_kien_truc_1947_1948.json` (4) | entreprises-coloniales.fr, *École d'architecture de Dalat* | 1947–1948 | như trên | Trường Kiến trúc Đà Lạt (lập 1930), 1948 cấp bằng như Paris |
| `ec_vien_pasteur_1936_1952.json` (6) | entreprises-coloniales.fr, *Institut Pasteur Dalat* | 1936–1952 | như trên | Xây 1933–34, mở 1/1/1936; 3.018.060 liều năm 1936; kiểm tra nước máy |
| `ec_dinh_1_bourgery_1928_1942.json` (8) | entreprises-coloniales.fr, *Domaine Bourgery Dalat* | 1928–1942 | như trên | Dinh I: đất cũ của trại O'Neill; avenue Bourgery 1931 (nay Trần Quang Diệu); bãi đáp máy bay 1933; biệt thự có lẽ 1933–37 |
| `ec_dap_ankroet_1922_1953.json` (9) | entreprises-coloniales.fr, *Barrage d'Ankroët* | 1922–1953 | như trên | Điện Đà Lạt 1925; đập Ankroët 1942–44 (150 m, đá đẽo); hồ Đankia 1948 |
| `persee_sanatorium_lang_bian_1899.json` (3) | *Le sanatorium du Lang-Bian*, Annales de géographie | 1899 | Persée đọc tự do | Trạm khí tượng Đankia chạy từ ~đầu 1898; so với Simla, Darjeeling |
| `persee_tixier_da_nhim_1965.json` (1) | P. Tixier, *La vallée moyenne du Dha Nhim* (JATBA) | 1965 | Còn bản quyền — trích 1 câu | Đà Lạt có ~450 bò sữa năm 1945 |
| `persee_guerin_pierre_dru_2009.json` (1) | Guérin & Seveau, *Mémoires de Pierre Dru* (Outre-mers) | 2009 | Còn bản quyền | Đồn Dran 1904 qua hồi ký giám binh |
| `madrolle_1902.json` (9) | Claudius Madrolle, *Guide du voyageur : Indo-Chine…* | 1902 | Công cộng | Một trong những lần đầu tên "Dalat" in trong sách du lịch: đường Phan Rang → 50 km xe + 22 km đường mòn → 28 km tới Đankia "nơi đặt các cơ quan khai khẩn"; sanatorium Lang Biang 1.500 m còn đang chờ lập; đường sắt dự tính qua Tánh Linh |
| `bavh_1916_1941.json` (64) | *Bulletin des Amis du Vieux Huế* — dò toàn văn cả bộ 1914–1944 | 1916–1941 | Công cộng | Không có bài riêng về Đà Lạt; dữ kiện rải rác: ai sống ở Đà Lạt 1916–1940 (Công sứ Cunhac, nhà thầu, kiểm lâm Millet, "Chalet du Cam-Ly" của O'Neil, giám đốc Grands Hôtels 1937); số "L'Annam" 1931: đường 11 (107 km, dốc Bellevue, Arbre-Broyé), đường 12 (177 km), nước máy, điện, Đà Lạt là thị xã, 6°C ngày 15/1/1918; rừng thông, khu bảo tồn thông đầu 1914, chống cháy đồi; kênh Chăm Phi Yang |
| `duong_pho_da_lat_lamdong.json` (51) | Cổng tỉnh Lâm Đồng, *Đường phố Đà Lạt* (nguồn chính quyền) | — | Có chủ | Tên thời Pháp + tên 1953 + tên 1976 của ~29 đường trung tâm. **Trang gốc nay 404, Wayback bị chặn** → chỉ đọc được đoạn trích máy tìm kiếm còn giữ; tất cả "chưa chắc", cần mở bản lưu Wayback 11/2022 bằng trình duyệt để soát. Lệch bảng 1963: Hùng Vương (số 5), Nguyễn Viết Xuân (số 83), Lê Hồng Phong / Pasteur |

## Nơi có nhiều dữ kiện mới nhất

1. **Trạm nông nghiệp & làng Đankia** (~30 dữ kiện, 6 tài liệu) — từ trạm thí nghiệm 1897 tới trạm cây giống 1920s: dâu tây, bò Bretagne, vườn hoa Âu, cây ăn trái từ Trấn Ninh, trạm khí tượng đo mưa 1898–1911. Kho chuyện chưa có ai khai thác.
2. **Đường lên Đà Lạt** (đường mòn 1898 → cáng, ngựa, trạm đổi người → ô tô 1920s → tàu răng cưa) (~38 dữ kiện tính cả đường sắt). Hợp cho trang Ga Đà Lạt, Đèo Prenn.
3. **Đà Lạt thuở đầu bên suối Cam Ly** (Eberhardt 1914): nhà trạm thành khách sạn, bưu điện, cầu gỗ, xóm Việt mới bờ phải, đồi nhà Toàn quyền.
4. **Đà Lạt 1926 đang xây** (Borel): lò gạch, nhà máy điện, hồ O'Neil, nhà lá dưới Palace bị dẹp.
5. **Khách sạn**: khách sạn đầu tiên (~1911–1914), hai khách sạn 60 phòng 1922, danh sách 1938 (Langbian Palace 38 phòng, Hôtel du Parc 70, Grand Hôtel 30, Hôtel d'Annam 12), Dalat Palace 5 đô/ngày 1961, La Savoisienne.
6. **Đà Lạt 1961** (gần bản đồ 1963): chợ mới, nhà hàng Chic Shanghai, vườn thú Prenn, Phòng du lịch 12 Yersin, hộp đêm.

## Điểm cần cẩn thận
- Vassal (1910) ghi Yersin tìm ra cao nguyên năm **1898**, luận án 1932 in "vers 1807" — đều sai; năm đúng 1893. Sarraut ghi "1898 quyết định lập sanatorium". Không dùng các năm này làm mốc.
- Độ cao Đà Lạt mỗi sách một khác: 1.350 m (Eberhardt 1914), 1.500 m (phần lớn sách), "4.000 feet" (Directory 1924), "5.000 feet" (1938, 1961).
- Diện tích cao nguyên: "20 × 15 km" (Vassal), "~20 km²" lòng chảo (Eberhardt), "~300 km²" (Doumer), "400 km²" (luận án 1932) — đo phạm vi khác nhau.
- "Pont de Dalat" (Doumer 1902) là cầu trên **sông Phan Rang**, không ở Đà Lạt.
- `visit_vietnam_1961.json`: bản quyền chưa rõ — dùng làm căn cứ, trích ngắn, không chép dài, không lấy ảnh.

## Đã thử mà không đọc được
- **Persée** (bản PDF): trang tải bị chặn bằng kiểm tra chống máy (altcha) → không vượt. 03/12: trang web mỗi bài có in sẵn chữ OCR của **trang đầu** — đọc trọn được tin 1 trang 1899; Robequain 1952 (tr. 106) trang đầu chỉ nói chung về người Thượng, không có dữ kiện nơi chốn; Zimmermann 1905 trang đầu chưa tới đoạn Lang Biang; Tixier 1965, Guérin 2009 mỗi bài lấy được 1 dữ kiện. Bài Miéville 1923 lấy được nhờ bản trùng trên Internet Archive. Các bài đáng đọc nếu anh mở tay: Miéville 1930 "Notes sur le Théier Phou Sang cultivé à Dalat" (chè ở Đà Lạt), Guérin 2009 "Les mémoires de Pierre Dru, garde principal sur la route du Lang Bian en 1904" (Outre-mers), Robequain 1952, Tixier 1965 (thung lũng Đa Nhim), Annales de géographie 1899 (dự án sanatorium Lang-bian).
- **HathiTrust** và **Gallica**: bị chặn (403 / Cloudflare) qua mạng của máy.
- **Tạp chí Khoa học Đại học Đà Lạt** (tckh.dlu.edu.vn): máy không kết nối được.
- **Tập san Sử Địa số 23–24 "Đặc khảo Đà Lạt"** (1971) có trên Internet Archive nhưng là sách còn bản quyền, tải lên không rõ phép → chưa đọc, cần anh quyết.
- **P. Bouvard, *Le Lang-Bian… sanatorium et chasses* (1917)**: chỉ có trên Gallica (403) — không có bản trên Internet Archive (03/12).
- **Cổng tỉnh Lâm Đồng "Đường phố Đà Lạt" / "Địa chí Đà Lạt"**: 03/12 mọi trang `/sites/duongpho/` và `/sites/book/diachidalat/` trả 404 (cổng đổi sang VNPT Portal); web.archive.org, archive.ph bị chặn. Đã lấy tạm qua đoạn trích máy tìm kiếm (xem `duong_pho_da_lat_lamdong.json`).
- Ứng viên còn lại trên Internet Archive (công cộng, chưa đọc): *Bulletin économique de l'Indochine* 1898, các bản *Directory and Chronicle* 1917–1923, Robinson 1919 (chim Nam Trung Kỳ, chuyến khảo sát Lang Biang).
