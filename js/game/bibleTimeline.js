(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  // Ảnh dự phòng theo thời kỳ khi người dùng chưa bỏ ảnh tlXX.png riêng vào content/timeline/images/
  const ERA_FALLBACKS = {
    'Khởi Nguyên': 'assets/illustrations/faith.jpg',
    'Các Tổ Phụ': 'assets/illustrations/wisdom.jpg',
    'Xuất Hành': 'assets/illustrations/courage.jpg',
    'Chinh Phục & Quan Xét': 'assets/illustrations/courage.jpg',
    'Vương Quốc Thống Nhất': 'assets/illustrations/gratitude.jpg',
    'Các Vua & Tiên Tri': 'assets/illustrations/wisdom.jpg',
    'Lưu Đày & Hồi Hương': 'assets/illustrations/peace.jpg',
    'Phúc Âm & Chức Vụ Chúa': 'assets/illustrations/love.jpg',
    'Thương Khó & Phục Sinh': 'assets/illustrations/faith.jpg',
    'Hội Thánh Đầu Tiên': 'assets/illustrations/peace.jpg'
  };

  // 60 sự kiện Kinh Thánh chuẩn Bản Truyền Thống 1925 (order 1..60 tăng dần nghiêm ngặt)
  const EVENTS = [
    // ======================== CỰU ƯỚC (38 sự kiện) ========================
    {
      id: 'tl01', order: 1, testament: 'Cựu Ước', era: 'Khởi Nguyên',
      yearLabel: 'Ban Đầu',
      shortTitle: 'SÁNG TẠO TRỜI ĐẤT',
      summary: 'Đức Chúa Trời dựng nên trời, đất, ánh sáng và con người trong sáu ngày.',
      ref: 'Sáng-thế Ký 1–2',
      image: '/content/timeline/images/tl01.png'
    },
    {
      id: 'tl02', order: 2, testament: 'Cựu Ước', era: 'Khởi Nguyên',
      yearLabel: 'Vườn Ê-đen',
      shortTitle: 'CÂY THIỆN ÁC',
      summary: 'A-đam và Ê-va bị con rắn cám dỗ ăn trái cây biết điều thiện và điều ác.',
      ref: 'Sáng-thế Ký 3:1–6',
      image: '/content/timeline/images/tl02.png'
    },
    {
      id: 'tl03', order: 3, testament: 'Cựu Ước', era: 'Khởi Nguyên',
      yearLabel: 'Đại Hồng Thủy',
      shortTitle: 'TÀU NÔ-Ê',
      summary: 'Nô-ê đóng tàu gỗ gô-phe cứu gia đình và các loài vật qua trận nước lụt toàn cầu.',
      ref: 'Sáng-thế Ký 6–8',
      image: '/content/timeline/images/tl03.png'
    },
    {
      id: 'tl04', order: 4, testament: 'Cựu Ước', era: 'Khởi Nguyên',
      yearLabel: 'Đồng Bằng Si-nê-a',
      shortTitle: 'THÁP BA-BÊN',
      summary: 'Loài người xây tháp cao chạm trời và bị Đức Chúa Trời làm lộn xộn tiếng nói.',
      ref: 'Sáng-thế Ký 11:1–9',
      image: '/content/timeline/images/tl04.png'
    },
    {
      id: 'tl05', order: 5, testament: 'Cựu Ước', era: 'Các Tổ Phụ',
      yearLabel: 'Khoảng 2091 TCN',
      shortTitle: 'ÁP-RA-HAM RỜI U-RƠ',
      summary: 'Áp-ram vâng lời Chúa rời quê hương đi đến đất Ca-na-an theo lời hứa.',
      ref: 'Sáng-thế Ký 12:1–5',
      image: '/content/timeline/images/tl05.png'
    },
    {
      id: 'tl06', order: 6, testament: 'Cựu Ước', era: 'Các Tổ Phụ',
      yearLabel: 'Khoảng 2054 TCN',
      shortTitle: 'DÂNG Y-SÁC TRÊN NÚI',
      summary: 'Áp-ra-ham vâng lời dâng Y-sác trên núi Mô-ri-a và Chúa sắm sẵn chiên đực thay thế.',
      ref: 'Sáng-thế Ký 22:1–14',
      image: '/content/timeline/images/tl06.png'
    },
    {
      id: 'tl07', order: 7, testament: 'Cựu Ước', era: 'Các Tổ Phụ',
      yearLabel: 'Khoảng 1929 TCN',
      shortTitle: 'CHIẾC THANG GIA-CỐP',
      summary: 'Gia-cốp gối đầu trên đá tại Bê-tên, chiêm bao thấy thang bắc từ đất tới trời.',
      ref: 'Sáng-thế Ký 28:10–19',
      image: '/content/timeline/images/tl07.png'
    },
    {
      id: 'tl08', order: 8, testament: 'Cựu Ước', era: 'Các Tổ Phụ',
      yearLabel: 'Khoảng 1898 TCN',
      shortTitle: 'GIÔ-SÉP BỊ BÁN',
      summary: 'Các anh ganh ghét chiếc áo nhiều màu nên bán Giô-sép sang Ai Cập với giá 20 miếng bạc.',
      ref: 'Sáng-thế Ký 37:23–28',
      image: '/content/timeline/images/tl08.png'
    },
    {
      id: 'tl09', order: 9, testament: 'Cựu Ước', era: 'Các Tổ Phụ',
      yearLabel: 'Khoảng 1885 TCN',
      shortTitle: 'GIÔ-SÉP LÀM TỂ TƯỚNG',
      summary: 'Giô-sép giải mộng bảy năm được mùa, bảy năm đói kém và được Pha-ra-ôn lập làm Tể tướng.',
      ref: 'Sáng-thế Ký 41:38–44',
      image: '/content/timeline/images/tl09.png'
    },
    {
      id: 'tl10', order: 10, testament: 'Cựu Ước', era: 'Xuất Hành',
      yearLabel: 'Khoảng 1526 TCN',
      shortTitle: 'MÔI-SE TRÊN SÔNG NIN',
      summary: 'Bé trai Môi-se nằm trong rương sậy trôi sông Nin và được công chúa Ai Cập vớt lên.',
      ref: 'Xuất Ê-díp-tô Ký 2:1–10',
      image: '/content/timeline/images/tl10.png'
    },
    {
      id: 'tl11', order: 11, testament: 'Cựu Ước', era: 'Xuất Hành',
      yearLabel: 'Khoảng 1447 TCN',
      shortTitle: 'BỤI GAI CHÁY',
      summary: 'Đức Chúa Trời hiện ra trong bụi gai cháy không tàn tại núi Hô-rếp kêu gọi Môi-se.',
      ref: 'Xuất Ê-díp-tô Ký 3:1–14',
      image: '/content/timeline/images/tl11.png'
    },
    {
      id: 'tl12', order: 12, testament: 'Cựu Ước', era: 'Xuất Hành',
      yearLabel: 'Khoảng 1446 TCN',
      shortTitle: 'RẼ BIỂN ĐỎ',
      summary: 'Môi-se giơ gậy rẽ nước Biển Đỏ mở con đường khô cho dân Y-sơ-ra-ên thoát khỏi Pha-ra-ôn.',
      ref: 'Xuất Ê-díp-tô Ký 14:21–29',
      image: '/content/timeline/images/tl12.png'
    },
    {
      id: 'tl13', order: 13, testament: 'Cựu Ước', era: 'Xuất Hành',
      yearLabel: 'Khoảng 1446 TCN',
      shortTitle: 'MƯỜI ĐIỀU RĂN',
      summary: 'Đức Giê-hô-va ban hai bảng đá khắc Mười Điều Răn trên đỉnh núi Si-na-i.',
      ref: 'Xuất Ê-díp-tô Ký 20:1–17',
      image: '/content/timeline/images/tl13.png'
    },
    {
      id: 'tl14', order: 14, testament: 'Cựu Ước', era: 'Xuất Hành',
      yearLabel: 'Khoảng 1445 TCN',
      shortTitle: 'DỰNG ĐỀN TẠM',
      summary: 'Dân Y-sơ-ra-ên hoàn thành Đền tạm cùng Hòm Giao Ước và vinh quang Chúa đầy dẫy nơi ấy.',
      ref: 'Xuất Ê-díp-tô Ký 40:17–34',
      image: '/content/timeline/images/tl14.png'
    },
    {
      id: 'tl15', order: 15, testament: 'Cựu Ước', era: 'Xuất Hành',
      yearLabel: 'Khoảng 1444 TCN',
      shortTitle: 'MƯỜI HAI THÁM TỬ',
      summary: 'Mười hai thám tử vào Ca-na-an mang về chùm nho lớn, chỉ Giô-suê và Ca-lép vững đức tin.',
      ref: 'Dân-số Ký 13:23–30',
      image: '/content/timeline/images/tl15.png'
    },
    {
      id: 'tl16', order: 16, testament: 'Cựu Ước', era: 'Chinh Phục & Quan Xét',
      yearLabel: 'Khoảng 1406 TCN',
      shortTitle: 'TƯỜNG GIÊ-RI-CÔ',
      summary: 'Dân sự đi quanh thành bảy ngày, thổi kèn sừng chiên khiến tường thành Giê-ri-cô sụp đổ.',
      ref: 'Giô-suê 6:12–20',
      image: '/content/timeline/images/tl16.png'
    },
    {
      id: 'tl17', order: 17, testament: 'Cựu Ước', era: 'Chinh Phục & Quan Xét',
      yearLabel: 'Khoảng 1209 TCN',
      shortTitle: 'NỮ QUAN XÉT ĐÊ-BÔ-RA',
      summary: 'Đê-bô-ra cùng tướng Ba-rác dẫn dân đánh tan 900 cỗ xe sắt của Si-sê-ra.',
      ref: 'Các Quan Xét 4:4–16',
      image: '/content/timeline/images/tl17.png'
    },
    {
      id: 'tl18', order: 18, testament: 'Cựu Ước', era: 'Chinh Phục & Quan Xét',
      yearLabel: 'Khoảng 1162 TCN',
      shortTitle: '300 QUÂN GHÊ-ĐÊ-ÔN',
      summary: 'Ghê-đê-ôn cùng 300 người cầm kèn và bình đuốc đánh tan đạo quân Ma-đi-an trong đêm.',
      ref: 'Các Quan Xét 7:16–22',
      image: '/content/timeline/images/tl18.png'
    },
    {
      id: 'tl19', order: 19, testament: 'Cựu Ước', era: 'Chinh Phục & Quan Xét',
      yearLabel: 'Khoảng 1100 TCN',
      shortTitle: 'RU-TƠ & BÔ-Ô',
      summary: 'Ru-tơ đi mót lúa trên đồng của Bô-ô tại Bết-lê-hem để phụng dưỡng mẹ chồng Na-ô-mi.',
      ref: 'Ru-tơ 2:1–12',
      image: '/content/timeline/images/tl19.png'
    },
    {
      id: 'tl20', order: 20, testament: 'Cựu Ước', era: 'Chinh Phục & Quan Xét',
      yearLabel: 'Khoảng 1075 TCN',
      shortTitle: 'SỨC MẠNH SAM-SÔN',
      summary: 'Sam-sôn xô ngã hai cây cột cái ngôi đền Phi-li-tin sau khi tóc mọc lại và cầu nguyện Chúa.',
      ref: 'Các Quan Xét 16:28–30',
      image: '/content/timeline/images/tl20.png'
    },
    {
      id: 'tl21', order: 21, testament: 'Cựu Ước', era: 'Vương Quốc Thống Nhất',
      yearLabel: 'Khoảng 1070 TCN',
      shortTitle: 'SA-MU-ÊN NGHE CHÚA GỌI',
      summary: 'Cậu bé Sa-mu-ên đang ngủ trong đền Si-lô đáp tiếng Chúa: “Xin phán, kẻ tôi tớ Ngài nghe”.',
      ref: '1 Sa-mu-ên 3:1–10',
      image: '/content/timeline/images/tl21.png'
    },
    {
      id: 'tl22', order: 22, testament: 'Cựu Ước', era: 'Vương Quốc Thống Nhất',
      yearLabel: 'Khoảng 1050 TCN',
      shortTitle: 'VUA SAU-LƠ ĐĂNG QUANG',
      summary: 'Sa-mu-ên xức dầu cho Sau-lơ lập ông làm vị vua đầu tiên của Y-sơ-ra-ên.',
      ref: '1 Sa-mu-ên 10:1, 24',
      image: '/content/timeline/images/tl22.png'
    },
    {
      id: 'tl23', order: 23, testament: 'Cựu Ước', era: 'Vương Quốc Thống Nhất',
      yearLabel: 'Khoảng 1024 TCN',
      shortTitle: 'ĐA-VÍT & GÔ-LI-ÁT',
      summary: 'Chàng chăn chiên Đa-vít dùng dây trành ném hòn đá cuội đánh hạ khổng lồ Gô-li-át.',
      ref: '1 Sa-mu-ên 17:45–50',
      image: '/content/timeline/images/tl23.png'
    },
    {
      id: 'tl24', order: 24, testament: 'Cựu Ước', era: 'Vương Quốc Thống Nhất',
      yearLabel: 'Khoảng 1000 TCN',
      shortTitle: 'RƯỚC HÒM GIAO ƯỚC',
      summary: 'Vua Đa-vít vui mừng rước Hòm Giao Ước của Đức Chúa Trời về kinh đô Giê-ru-sa-lem.',
      ref: '2 Sa-mu-ên 6:12–15',
      image: '/content/timeline/images/tl24.png'
    },
    {
      id: 'tl25', order: 25, testament: 'Cựu Ước', era: 'Vương Quốc Thống Nhất',
      yearLabel: 'Khoảng 960 TCN',
      shortTitle: 'ĐỀN THỜ SA-LÔ-MÔN',
      summary: 'Vua Sa-lô-môn hoàn thành Đền thờ nguy nga tại Giê-ru-sa-lem dâng lên Đức Giê-hô-va.',
      ref: '1 Các Vua 6:1; 8:10–11',
      image: '/content/timeline/images/tl25.png'
    },
    {
      id: 'tl26', order: 26, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 931 TCN',
      shortTitle: 'CHIA ĐÔI VƯƠNG QUỐC',
      summary: 'Sau thời Sa-lô-môn, nước chia hai: 10 chi phái Bắc (Y-sơ-ra-ên) và 2 chi phái Nam (Giu-đa).',
      ref: '1 Các Vua 12:16–20',
      image: '/content/timeline/images/tl26.png'
    },
    {
      id: 'tl27', order: 27, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 870 TCN',
      shortTitle: 'Ê-LI TRÊN NÚI CẠT-MÊN',
      summary: 'Lửa từ trời giáng xuống thiêu của lễ ướt đẫm trước mặt 450 tiên tri Ba-anh.',
      ref: '1 Các Vua 18:30–39',
      image: '/content/timeline/images/tl27.png'
    },
    {
      id: 'tl28', order: 28, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 850 TCN',
      shortTitle: 'XE LỬA CẤT Ê-LI',
      summary: 'Tiên tri Ê-li được cất thẳng lên trời trong cơn gió lốc cùng xe lửa và ngựa lửa.',
      ref: '2 Các Vua 2:11–12',
      image: '/content/timeline/images/tl28.png'
    },
    {
      id: 'tl29', order: 29, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 845 TCN',
      shortTitle: 'NA-A-MAN TẮM SÔNG',
      summary: 'Quan tổng binh Sy-ri nhúng mình bảy lần dưới sông Giô-đanh và sạch bệnh phung.',
      ref: '2 Các Vua 5:10–14',
      image: '/content/timeline/images/tl29.png'
    },
    {
      id: 'tl30', order: 30, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 760 TCN',
      shortTitle: 'GIÔ-NA TRONG BỤNG CÁ',
      summary: 'Tiên tri Giô-na ở trong bụng con cá lớn ba ngày ba đêm trước khi đến giảng tại Ni-ni-ve.',
      ref: 'Giô-na 1:17 – 2:10',
      image: '/content/timeline/images/tl30.png'
    },
    {
      id: 'tl31', order: 31, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 740 TCN',
      shortTitle: 'Ê-SAI ĐƯỢC KÊU GỌI',
      summary: 'Thiên sứ chạm than lửa hồng vào môi Ê-sai và ông đáp: “Có tôi đây; xin hãy sai tôi!”.',
      ref: 'Ê-sai 6:1–8',
      image: '/content/timeline/images/tl31.png'
    },
    {
      id: 'tl32', order: 32, testament: 'Cựu Ước', era: 'Các Vua & Tiên Tri',
      yearLabel: 'Khoảng 622 TCN',
      shortTitle: 'VUA GIÔ-SI-A CẢI CÁCH',
      summary: 'Tìm lại được sách Luật pháp trong Đền thờ, vua thiếu niên Giô-si-a lãnh đạo dân sự ăn năn.',
      ref: '2 Các Vua 22:8–13',
      image: '/content/timeline/images/tl32.png'
    },
    {
      id: 'tl33', order: 33, testament: 'Cựu Ước', era: 'Lưu Đày & Hồi Hương',
      yearLabel: '586 TCN',
      shortTitle: 'LƯU ĐÀY BA-BY-LÔN',
      summary: 'Quân Ba-by-lôn phá hủy Giê-ru-sa-lem và Đền thờ, dẫn dân Giu-đa đi lưu đày 70 năm.',
      ref: '2 Các Vua 25:8–11',
      image: '/content/timeline/images/tl33.png'
    },
    {
      id: 'tl34', order: 34, testament: 'Cựu Ước', era: 'Lưu Đày & Hồi Hương',
      yearLabel: 'Khoảng 580 TCN',
      shortTitle: 'LÒ LỬA HỰC',
      summary: 'Ba thanh niên Do Thái bị quăng vào lò lửa hừng bảy lần nhưng không một sợi tóc bị cháy.',
      ref: 'Đa-ni-ên 3:19–27',
      image: '/content/timeline/images/tl34.png'
    },
    {
      id: 'tl35', order: 35, testament: 'Cựu Ước', era: 'Lưu Đày & Hồi Hương',
      yearLabel: 'Khoảng 539 TCN',
      shortTitle: 'HANG SƯ TỬ ĐA-NI-ÊN',
      summary: 'Đa-ni-ên vẫn quỳ cầu nguyện ba lần mỗi ngày, bị ném vào hang sư tử nhưng được thiên sứ bảo vệ.',
      ref: 'Đa-ni-ên 6:10–22',
      image: '/content/timeline/images/tl35.png'
    },
    {
      id: 'tl36', order: 36, testament: 'Cựu Ước', era: 'Lưu Đày & Hồi Hương',
      yearLabel: 'Khoảng 478 TCN',
      shortTitle: 'HOÀNG HẬU Ê-XƠ-TÊ',
      summary: 'Hoàng hậu Ê-xơ-tê can đảm vào yết kiến vua Ba Tư, vạch trần mưu Ha-man cứu cả dân Do Thái.',
      ref: 'Ê-xơ-tê 4:14 – 7:6',
      image: '/content/timeline/images/tl36.png'
    },
    {
      id: 'tl37', order: 37, testament: 'Cựu Ước', era: 'Lưu Đày & Hồi Hương',
      yearLabel: '516 TCN',
      shortTitle: 'XÂY LẠI ĐỀN THỜ',
      summary: 'Đoàn người hồi hương xây dựng lại Đền thờ Giê-ru-sa-lem và giữ Lễ Vượt Qua vui mừng.',
      ref: 'E-xơ-ra 6:14–16',
      image: '/content/timeline/images/tl37.png'
    },
    {
      id: 'tl38', order: 38, testament: 'Cựu Ước', era: 'Lưu Đày & Hồi Hương',
      yearLabel: '445 TCN',
      shortTitle: 'TƯỜNG THÀNH NÊ-HÊ-MI',
      summary: 'Nê-hê-mi cùng dân sự đồng lòng xây lại trọn vẹn tường thành Giê-ru-sa-lem trong 52 ngày.',
      ref: 'Nê-hê-mi 6:15–16',
      image: '/content/timeline/images/tl38.png'
    },

    // ======================== TÂN ƯỚC (22 sự kiện) ========================
    {
      id: 'tl39', order: 39, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 5 TCN',
      shortTitle: 'THIÊN SỨ BÁO TIN MA-RI',
      summary: 'Thiên sứ Gáp-ri-ên hiện ra báo tin cho Ma-ri tại Na-xa-rét về sự giáng sinh của Chúa Giê-xu.',
      ref: 'Lu-ca 1:26–38',
      image: '/content/timeline/images/tl39.png'
    },
    {
      id: 'tl40', order: 40, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 4 TCN',
      shortTitle: 'GIÁNG SINH BẾT-LÊ-HEM',
      summary: 'Con Trẻ Giê-xu sanh tại Bết-lê-hem, nằm trong máng cỏ dưới ánh sao dẫn đường các bác sĩ.',
      ref: 'Lu-ca 2:1–16',
      image: '/content/timeline/images/tl40.png'
    },
    {
      id: 'tl41', order: 41, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 27 SCN',
      shortTitle: 'BÁP-TÊM SÔNG GIÔ-ĐANH',
      summary: 'Giăng Báp-tít làm phép báp-têm cho Chúa Giê-xu, Đức Thánh Linh giáng xuống như chim bồ câu.',
      ref: 'Ma-thi-ơ 3:13–17',
      image: '/content/timeline/images/tl41.png'
    },
    {
      id: 'tl42', order: 42, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 27 SCN',
      shortTitle: 'CÁM DỖ NƠI ĐỒNG VẮNG',
      summary: 'Sau 40 ngày kiêng ăn, Chúa Giê-xu đắc thắng mọi cám dỗ của ma quỷ bằng Lời Kinh Thánh.',
      ref: 'Ma-thi-ơ 4:1–11',
      image: '/content/timeline/images/tl42.png'
    },
    {
      id: 'tl43', order: 43, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 27 SCN',
      shortTitle: 'TIỆC CƯỚI CA-NA',
      summary: 'Chúa Giê-xu thực hiện phép lạ đầu tiên: hóa sáu ché nước bằng đá thành rượu ngon tại Ca-na.',
      ref: 'Giăng 2:1–11',
      image: '/content/timeline/images/tl43.png'
    },
    {
      id: 'tl44', order: 44, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 28 SCN',
      shortTitle: 'BÀI GIẢNG TRÊN NÚI',
      summary: 'Chúa Giê-xu dạy Tám Phước Lành và bài cầu nguyện Lạy Cha trước đoàn dân trên sườn núi.',
      ref: 'Ma-thi-ơ 5–7',
      image: '/content/timeline/images/tl44.png'
    },
    {
      id: 'tl45', order: 45, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 28 SCN',
      shortTitle: 'DẸP YÊN BÃO TỐ',
      summary: 'Giữa biển Ga-li-lê sóng dữ, Chúa Giê-xu quở gió và phán với biển: “Hãy êm đi, lặng đi!”.',
      ref: 'Mác 4:35–41',
      image: '/content/timeline/images/tl45.png'
    },
    {
      id: 'tl46', order: 46, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 29 SCN',
      shortTitle: 'NĂM BÁNH HAI CÁ',
      summary: 'Từ năm cái bánh và hai con cá của một cậu bé, Chúa nuôi no năm ngàn người đàn ông.',
      ref: 'Giăng 6:5–13',
      image: '/content/timeline/images/tl46.png'
    },
    {
      id: 'tl47', order: 47, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 29 SCN',
      shortTitle: 'HÓA HÌNH TRÊN NÚI',
      summary: 'Mặt Chúa sáng như mặt trời, áo trắng như ánh sáng, Môi-se và Ê-li hiện đến đàm đạo cùng Ngài.',
      ref: 'Ma-thi-ơ 17:1–8',
      image: '/content/timeline/images/tl47.png'
    },
    {
      id: 'tl48', order: 48, testament: 'Tân Ước', era: 'Phúc Âm & Chức Vụ Chúa',
      yearLabel: 'Khoảng 30 SCN',
      shortTitle: 'LA-XA-RƠ SỐNG LẠI',
      summary: 'Chúa Giê-xu kêu lớn trước cửa mộ đá bốn ngày: “La-xa-rơ, hãy ra!” và bạn Ngài bước ra sống lại.',
      ref: 'Giăng 11:38–44',
      image: '/content/timeline/images/tl48.png'
    },
    {
      id: 'tl49', order: 49, testament: 'Tân Ước', era: 'Thương Khó & Phục Sinh',
      yearLabel: 'Tuần Thương Khó',
      shortTitle: 'VÀO THÀNH GIÊ-RU-SA-LEM',
      summary: 'Chúa Giê-xu cỡi lừa con tiến vào Giê-ru-sa-lem giữa tiếng tung hô “Hô-sa-na!” và lá chà là.',
      ref: 'Ma-thi-ơ 21:6–11',
      image: '/content/timeline/images/tl49.png'
    },
    {
      id: 'tl50', order: 50, testament: 'Tân Ước', era: 'Thương Khó & Phục Sinh',
      yearLabel: 'Đêm Tiệc Ly',
      shortTitle: 'BỮA TIỆC LY & CHÉN MỚI',
      summary: 'Trong phòng cao, Chúa bẻ bánh, trao chén Giao ước mới và rửa chân cho mười hai môn đồ.',
      ref: 'Lu-ca 22:14–20',
      image: '/content/timeline/images/tl50.png'
    },
    {
      id: 'tl51', order: 51, testament: 'Tân Ước', era: 'Thương Khó & Phục Sinh',
      yearLabel: 'Năm 30 SCN',
      shortTitle: 'THẬP TỰ GIÁ GÔ-GÔ-THA',
      summary: 'Chúa Giê-xu chịu đóng đinh tại đồi Gô-gô-tha, phán “Mọi việc đã được trọn” và bức màn Đền thờ xé đôi.',
      ref: 'Giăng 19:17–30',
      image: '/content/timeline/images/tl51.png'
    },
    {
      id: 'tl52', order: 52, testament: 'Tân Ước', era: 'Thương Khó & Phục Sinh',
      yearLabel: 'Ngày Thứ Ba',
      shortTitle: 'PHỤC SINH MỘ TRỐNG',
      summary: 'Hòn đá lấp mộ đã lăn ra, thiên sứ báo tin: “Ngài không ở đây đâu; Ngài đã sống lại rồi!”.',
      ref: 'Ma-thi-ơ 28:1–8',
      image: '/content/timeline/images/tl52.png'
    },
    {
      id: 'tl53', order: 53, testament: 'Tân Ước', era: 'Thương Khó & Phục Sinh',
      yearLabel: 'Sau Phục Sinh 40 ngày',
      shortTitle: 'CHÚA THĂNG THIÊN',
      summary: 'Sau khi ban Đại Mạng Lệnh tại núi Ô-li-ve, Chúa Giê-xu được cất lên trời trước mắt các môn đồ.',
      ref: 'Công-vụ 1:8–11',
      image: '/content/timeline/images/tl53.png'
    },
    {
      id: 'tl54', order: 54, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Năm 30 SCN',
      shortTitle: 'LỄ NGŨ TUẦN',
      summary: 'Đức Thánh Linh giáng lâm như lưỡi lửa đậu trên mỗi người, 3.000 người tin nhận Chúa trong một ngày.',
      ref: 'Công-vụ 2:1–4, 41',
      image: '/content/timeline/images/tl54.png'
    },
    {
      id: 'tl55', order: 55, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Khoảng 33 SCN',
      shortTitle: 'Ê-TIÊN TUẪN ĐẠO',
      summary: 'Chấp sự Ê-tiên thấy trời mở ra khi bị ném đá và cầu nguyện tha thứ cho kẻ giết mình.',
      ref: 'Công-vụ 7:55–60',
      image: '/content/timeline/images/tl55.png'
    },
    {
      id: 'tl56', order: 56, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Khoảng 34 SCN',
      shortTitle: 'ÁNH SÁNG ĐƯỜNG ĐA-MÁCH',
      summary: 'Ánh sáng từ trời chiếu xuống làm Sau-lơ ngã xuống đất và cuộc đời ông biến đổi thành sứ đồ Phao-lô.',
      ref: 'Công-vụ 9:1–18',
      image: '/content/timeline/images/tl56.png'
    },
    {
      id: 'tl57', order: 57, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Khoảng 40 SCN',
      shortTitle: 'TIN LÀNH CHO DÂN NGOẠI',
      summary: 'Sứ đồ Phi-e-rơ đến nhà đội trưởng Cọt-nây tại Sê-sa-rê, mở cánh cửa cứu rỗi cho dân ngoại.',
      ref: 'Công-vụ 10:34–48',
      image: '/content/timeline/images/tl57.png'
    },
    {
      id: 'tl58', order: 58, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Khoảng 44 SCN',
      shortTitle: 'PHI-E-RƠ RA KHỎI TÙ',
      summary: 'Thiên sứ đánh thức Phi-e-rơ giữa hai lính canh, xiềng xích tự rớt ra và cổng sắt tự mở.',
      ref: 'Công-vụ 12:6–11',
      image: '/content/timeline/images/tl58.png'
    },
    {
      id: 'tl59', order: 59, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Khoảng 50 SCN',
      shortTitle: 'CA NGỢI GIỮA NGỤC PHI-LÍP',
      summary: 'Phao-lô và Si-la hát ngợi khen lúc nửa đêm, động đất mở cửa ngục và cả nhà cai ngục tin Chúa.',
      ref: 'Công-vụ 16:25–34',
      image: '/content/timeline/images/tl59.png'
    },
    {
      id: 'tl60', order: 60, testament: 'Tân Ước', era: 'Hội Thánh Đầu Tiên',
      yearLabel: 'Khoảng 95 SCN',
      shortTitle: 'KHẢI-HUYỀN ĐẢO BÁT-MÔ',
      summary: 'Tại đảo Bát-mô, sứ đồ Giăng nhận khải tượng về Trời Mới Đất Mới và sự tái lâm vinh hiển.',
      ref: 'Khải-huyền 1:9–11; 21',
      image: '/content/timeline/images/tl60.png'
    }
  ];

  LGK.bibleTimeline = {
    EVENTS,
    ERA_FALLBACKS
  };
})(window);
