# Bản đồ xưa từ Gallica (BnF) — tư liệu nghiên cứu, KHÔNG đăng

Anh Kha tải từ Gallica ngày 04/12/2026. Để ở `docs/research/` (không ở `ban_do_da_lat/`) nên không lên trang công khai.

**Điều kiện dùng (Gallica):** dùng **không thương mại** thì tự do, miễn ghi nguồn đúng câu: « Source gallica.bnf.fr / Bibliothèque nationale de France » (hoặc « Source gallica.bnf.fr / BnF »). Dùng thương mại (sách bán, triển lãm, phim, dịch vụ hay sản phẩm thu tiền, quảng bá…) phải xin giấy phép và trả phí cho BnF. → Trước khi đưa ảnh bản đồ vào trang, video hay sản phẩm nào, phải hỏi anh Kha xem có tính là thương mại không.

PDF tải về không ghi mã ark Gallica. Khi trích dẫn thì ghi: "Gallica, bản anh Kha tải 04/12/2026, tr. PDF N".

| Tệp | Bản đồ | Năm | Tỉ lệ | Ghi chú |
|---|---|---|---|---|
| `dalat_1947_sgi_10000.jpg` (1328×1054, ảnh gốc trong PDF, trích bằng `pdfimages -all`, tr. PDF 3 của `22746348-f1n1.pdf`) | **DALAT**, Service géographique de l'Indochine, *édition provisoire* | đo thực địa 1946 (Section topographique, Groupe géographique autonome), vẽ và in 1947, "Tirage de Juillet 1947" | 1:10.000 | Ký hiệu BnF Ge B 7259. Có chú giải (rừng, vườn, rau, chè…) và bảng **GUIDE DES RUES** 62 dòng → `duong_1947.json`. Ảnh nhỏ (93 ppi): đọc được tên, số thứ tự nhiều chỗ mờ |
| `itineraires_touristiques_dalat_1942.jpg` (1024×1310, tr. PDF 3 của `69a0d669-f1n1_1.pdf`) | **Itinéraires touristiques autour de Dalat** | 1942 | 1:34.000 | Ký hiệu BnF Ge C 17294 (đọc mờ). Đường đi chơi tô màu, ranh khu vực xanh lá |

- `dalat_1947_phong_01…07_*.jpg` — 7 ảnh anh Kha chụp phóng to trên Gallica (2000×868, 04/12/2026): đọc rõ bảng GUIDE DES RUES (02 trên, 05 giữa, 07 dưới) và số in trên đường.
- `duong_1947.json` — 62/62 tên đường 1947 có số và chỗ trên bản đồ (`vi_tri_tren_ban_do`, dò từ ảnh phóng to, chồng lên OpenStreetMap và bản đồ 1963); tên nay: 39 "cao" (nguồn tên trong kho + vị trí), 23 "vừa" (chỉ vị trí). Soát 04/12/2026, xem `docs/research/soat_nam_lech.md` lần 6.
- `dia_danh_1942_1947.json` — địa danh ghi trên hai bản đồ, chỗ trên bản đồ và nơi tương ứng hôm nay. Mục `ban_do_A.dia_danh_phong_to` (71 mục) đọc từ ảnh phóng to, kèm `toa_do_uoc` (sai số ~30–60 m, chỉ để đối chiếu, không đưa lên trang).

## Điểm đáng chú ý
- **"Château Bourgery"** ghi trên đồi ~1.543 m ngay phía đông "Monastère des Bénédictins" (nay khu Đại học Kiến trúc, giữa Trần Quang Diệu và Hùng Vương), phía nam đường đi Trại Mát → đúng chỗ **Dinh I**. Bảng tên đường có "Avenue Bourgery" (nay Trần Quang Diệu). Bản đồ chỉ cho biết năm 1946 dinh đã có ở đó, không cho biết năm xây.
- **"La Grenouillère"** là vòng tròn nhỏ sát bờ nam hồ, ngay trên chữ "Hôtel du Lang Bian" → đúng chỗ đảo **Thủy Tạ**.
- **"Camp Robert — École des Enfants de Troupe"** ở phía bắc đầu hồ → tên Camp Robert đã có từ thời Pháp (đồi Đại học Đà Lạt).
- 1947: Lac des Soupirs có đập và "Usine des Eaux" ngay dưới; Lac Saint-Benoît (hồ Mê Linh, nay đã lấp) giữa Cité Saint-Benoît.
- 1942: Lac des Soupirs đã có; thác Ankroët còn ghi "chutes et réseau de sentiers touristiques", chưa có hồ đập; "Villa impériale" (Dinh III) nằm cạnh "Bois d'amour"; "Ferme Grillet" trên đường Prenn cũ; "Tombeau impérial" trên đồi trên thác Cam Ly.
- Trên bản đồ có chữ "moï" (chữ miệt thị người Thượng thời đó) — không dùng khi kể.

Hai sách cùng đợt tải (André Bon 1930, Madrolle 1926) chép dữ kiện ở `docs/research/tu_lieu_xua/bon_1930_petit_guide.json` và `madrolle_1926_saigon_tourane.json`.
