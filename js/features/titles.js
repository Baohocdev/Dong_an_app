(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  const TIER_META = {
    bronze: { label: 'Đồng', cls: 'tier-bronze' },
    silver: { label: 'Bạc', cls: 'tier-silver' },
    gold: { label: 'Vàng Kim', cls: 'tier-gold' },
    legend: { label: 'Huyền Thoại', cls: 'tier-legend' }
  };

  function getStatsSnapshot(state) {
    const s = (state && state.stats) || {};
    const verses = (state && state.verses) || [];
    const activityLog = (state && state.activityLog) || {};
    const br = (state && state.bibleReader) || {};
    const chaptersRead = Array.isArray(br.chaptersRead) ? br.chaptersRead : [];
    const highlights = br.highlights || {};

    let otChapters = 0;
    let ntChapters = 0;
    let psalmsChapters = 0;
    let proverbsChapters = 0;
    let pentateuchChapters = 0;
    let gospelsChapters = 0;
    let revelationChapters = 0;
    const uniqueBooks = new Set();

    chaptersRead.forEach((key) => {
      const [bStr] = String(key).split(':');
      const bId = Number(bStr);
      if (Number.isNaN(bId)) return;
      uniqueBooks.add(bId);
      if (bId < 39) otChapters++;
      else ntChapters++;
      if (bId === 18) psalmsChapters++;
      if (bId === 19) proverbsChapters++;
      if (bId <= 4) pentateuchChapters++;
      if (bId >= 39 && bId <= 42) gospelsChapters++;
      if (bId === 65) revelationChapters++;
    });

    const totalReviews = Object.values(activityLog).reduce((a, b) => a + b, 0);
    const activeDays = Object.values(activityLog).filter((c) => c > 0).length;
    const streak = LGK.srs ? LGK.srs.calculateStreak(activityLog) : 0;
    const masteredCount = verses.filter((v) => v.stage === 'mastered').length;
    const growth = LGK.growthTree ? LGK.growthTree.computeMetrics(state) : { points: 0, appleCount: 0 };

    return {
      totalReviews,
      activeDays,
      streak,
      masteredCount,
      totalVerses: verses.length,
      customVersesAdded: Number(s.customVersesAdded) || 0,
      perfectTypingCount: Number(s.perfectTypingCount) || 0,
      scramblePerfectCount: Number(s.scramblePerfectCount) || 0,
      pagesFlipped: Number(s.pagesFlipped) || 0,
      chaptersReadCount: chaptersRead.length,
      otChapters,
      ntChapters,
      uniqueBooksCount: uniqueBooks.size,
      psalmsChapters,
      proverbsChapters,
      pentateuchChapters,
      gospelsChapters,
      revelationChapters,
      highlightsCount: Object.keys(highlights).length,
      earlyMorningSessions: Number(s.earlyMorningSessions) || 0,
      lateNightSessions: Number(s.lateNightSessions) || 0,
      midnightSessions: Number(s.midnightSessions) || 0,
      cardsExported: Number(s.cardsExported) || 0,
      audioPlayedCount: Number(s.audioPlayedCount) || 0,
      searchesCount: Number(s.searchesCount) || 0,
      growthPoints: growth.points,
      appleCount: growth.appleCount,
      unlockedCount: Object.keys(s.unlockedTitles || {}).length
    };
  }

  // ==========================================================================
  // 50 UNIQUE, CHALLENGING ACHIEVEMENT TITLES (Không đụng hàng & khó đạt!)
  // ==========================================================================
  const TITLES = [
    // --- NHÓM 1: BẬC THẦY GHI NHỚ (12 danh hiệu) ---
    { id: 't01', name: 'Người Gieo Hạt Khởi Đầu', desc: 'Hoàn thành 15 lượt ôn tập câu gốc.', category: 'Ghi nhớ', tier: 'bronze', target: 15, val: (m) => m.totalReviews },
    { id: 't02', name: 'Kẻ Đánh Bại Trí Quên', desc: 'Hoàn thành 75 lượt ôn tập câu gốc.', category: 'Ghi nhớ', tier: 'silver', target: 75, val: (m) => m.totalReviews },
    { id: 't03', name: 'Cỗ Máy Lặp Lại Vĩnh Cửu', desc: 'Hoàn thành 250 lượt ôn tập câu gốc.', category: 'Ghi nhớ', tier: 'gold', target: 250, val: (m) => m.totalReviews },
    { id: 't04', name: 'Bộ Não Đĩa Cứng 1TB', desc: 'Hoàn thành 700 lượt ôn tập câu gốc.', category: 'Ghi nhớ', tier: 'legend', target: 700, val: (m) => m.totalReviews },
    { id: 't05', name: 'Người Giấu Lời Trong Tim', desc: 'Thuộc vững (Mastered) 5 câu gốc.', category: 'Ghi nhớ', tier: 'bronze', target: 5, val: (m) => m.masteredCount },
    { id: 't06', name: 'Học Bá Thuộc Lòng', desc: 'Thuộc vững (Mastered) 15 câu gốc.', category: 'Ghi nhớ', tier: 'silver', target: 15, val: (m) => m.masteredCount },
    { id: 't07', name: 'Tủ Sách Có Mạch Đập', desc: 'Thuộc vững (Mastered) 35 câu gốc.', category: 'Ghi nhớ', tier: 'gold', target: 35, val: (m) => m.masteredCount },
    { id: 't08', name: 'Kinh Thánh Biết Đi', desc: 'Thuộc vững (Mastered) 60 câu gốc Kinh Thánh.', category: 'Ghi nhớ', tier: 'legend', target: 60, val: (m) => m.masteredCount },
    { id: 't09', name: 'Ngón Tay Nhảy Múa', desc: 'Gõ chữ cái đầu đạt 100% chính xác 5 lần (không dùng gợi ý).', category: 'Ghi nhớ', tier: 'bronze', target: 5, val: (m) => m.perfectTypingCount },
    { id: 't10', name: 'Bàn Phím Bốc Khói', desc: 'Gõ chữ cái đầu đạt 100% chính xác 25 lần (không dùng gợi ý).', category: 'Ghi nhớ', tier: 'gold', target: 25, val: (m) => m.perfectTypingCount },
    { id: 't11', name: 'Kẻ Nói Không Với Gợi Ý', desc: 'Gõ chữ cái đầu đạt 100% chính xác 60 lần.', category: 'Ghi nhớ', tier: 'legend', target: 60, val: (m) => m.perfectTypingCount },
    { id: 't12', name: 'Bậc Thầy Ghép Hình Lời Chúa', desc: 'Hoàn thành chế độ Ghép cụm không sai nhịp nào 20 lần.', category: 'Ghi nhớ', tier: 'silver', target: 20, val: (m) => m.scramblePerfectCount },

    // --- NHÓM 2: TÍN ĐỒ ĐỌC KINH THÁNH 1925 (14 danh hiệu) ---
    { id: 't13', name: 'Người Khai Mở Trang Giấy', desc: 'Lật tổng cộng 100 trang trong sách Kinh Thánh 1925.', category: 'Đọc sách', tier: 'bronze', target: 100, val: (m) => m.pagesFlipped },
    { id: 't14', name: 'Ông Hoàng Lật Sách', desc: 'Lật tổng cộng 600 trang trong sách Kinh Thánh 1925.', category: 'Đọc sách', tier: 'gold', target: 600, val: (m) => m.pagesFlipped },
    { id: 't15', name: 'Kẻ Mòn Mép Giấy 1925', desc: 'Lật tổng cộng 2.500 trang trong sách Kinh Thánh 1925.', category: 'Đọc sách', tier: 'legend', target: 2500, val: (m) => m.pagesFlipped },
    { id: 't16', name: 'Mọt Sách Tập Sự', desc: 'Đọc trọn vẹn 10 chương Kinh Thánh.', category: 'Đọc sách', tier: 'bronze', target: 10, val: (m) => m.chaptersReadCount },
    { id: 't17', name: 'Thánh Cày Kinh Sách', desc: 'Đọc trọn vẹn 100 chương Kinh Thánh.', category: 'Đọc sách', tier: 'gold', target: 100, val: (m) => m.chaptersReadCount },
    { id: 't18', name: 'Bách Khoa Toàn Thư 1925', desc: 'Đọc trọn vẹn 350 chương Kinh Thánh.', category: 'Đọc sách', tier: 'legend', target: 350, val: (m) => m.chaptersReadCount },
    { id: 't19', name: 'Nhà Thám Hiểm Cựu Ước', desc: 'Đọc trọn vẹn 20 chương thuộc Cựu Ước.', category: 'Đọc sách', tier: 'silver', target: 20, val: (m) => m.otChapters },
    { id: 't20', name: 'Người Sống Trong Thời Cựu Ước', desc: 'Đọc trọn vẹn 80 chương thuộc Cựu Ước.', category: 'Đọc sách', tier: 'gold', target: 80, val: (m) => m.otChapters },
    { id: 't21', name: 'Công Dân Tân Ước', desc: 'Đọc trọn vẹn 40 chương thuộc Tân Ước.', category: 'Đọc sách', tier: 'silver', target: 40, val: (m) => m.ntChapters },
    { id: 't22', name: 'Đồng Hành Cùng Các Sứ Đồ', desc: 'Đọc trọn vẹn 120 chương thuộc Tân Ước.', category: 'Đọc sách', tier: 'gold', target: 120, val: (m) => m.ntChapters },
    { id: 't23', name: 'Thi Sĩ Của Sách Thi Thiên', desc: 'Đọc trọn vẹn 30 chương sách Thi Thiên.', category: 'Đọc sách', tier: 'silver', target: 30, val: (m) => m.psalmsChapters },
    { id: 't24', name: 'Hiền Triết Đọc Châm Ngôn', desc: 'Đọc trọn vẹn đủ 31 chương sách Châm Ngôn.', category: 'Đọc sách', tier: 'gold', target: 31, val: (m) => m.proverbsChapters },
    { id: 't25', name: 'Bậc Thầy Ngũ Kinh Môi-se', desc: 'Đọc trọn vẹn 50 chương trong 5 sách Ngũ Kinh.', category: 'Đọc sách', tier: 'gold', target: 50, val: (m) => m.pentateuchChapters },
    { id: 't26', name: 'Sứ Giả 66 Cuốn Sách', desc: 'Đọc ít nhất 1 chương ở đủ cả 66 sách Kinh Thánh.', category: 'Đọc sách', tier: 'legend', target: 66, val: (m) => m.uniqueBooksCount },

    // --- NHÓM 3: CHUYÊN SÂU SÁCH & KỶ LUẬT (12 danh hiệu) ---
    { id: 't27', name: 'Chứng Nhân Bốn Sách Phúc Âm', desc: 'Đọc trọn vẹn 40 chương trong Ma-thi-ơ, Mác, Lu-ca, Giăng.', category: 'Kỷ luật', tier: 'silver', target: 40, val: (m) => m.gospelsChapters },
    { id: 't28', name: 'Người Đi Xuyên Khải Huyền', desc: 'Đọc trọn vẹn đủ 22 chương sách Khải-huyền.', category: 'Kỷ luật', tier: 'gold', target: 22, val: (m) => m.revelationChapters },
    { id: 't29', name: 'Giữ Nhịp Một Tuần', desc: 'Duy trì chuỗi học liên tiếp 7 ngày.', category: 'Kỷ luật', tier: 'bronze', target: 7, val: (m) => m.streak },
    { id: 't30', name: 'Chiến Thần Chuỗi Ngày', desc: 'Duy trì chuỗi học liên tiếp 30 ngày.', category: 'Kỷ luật', tier: 'gold', target: 30, val: (m) => m.streak },
    { id: 't31', name: 'Kẻ Bất Bại Trước Lười Biếng', desc: 'Duy trì chuỗi học liên tiếp 100 ngày.', category: 'Kỷ luật', tier: 'legend', target: 100, val: (m) => m.streak },
    { id: 't32', name: 'Lão Làng 365 Ngày', desc: 'Duy trì chuỗi học liên tiếp trọn 1 năm (365 ngày).', category: 'Kỷ luật', tier: 'legend', target: 365, val: (m) => m.streak },
    { id: 't33', name: 'Kẻ Gõ Cửa Bình Minh', desc: 'Học hoặc ôn tập vào khung 4:00–6:30 sáng đủ 10 lần.', category: 'Kỷ luật', tier: 'silver', target: 10, val: (m) => m.earlyMorningSessions },
    { id: 't34', name: 'Người Đón Nắng Sớm Tinh Mơ', desc: 'Học hoặc ôn tập vào khung 4:00–6:30 sáng đủ 40 lần.', category: 'Kỷ luật', tier: 'gold', target: 40, val: (m) => m.earlyMorningSessions },
    { id: 't35', name: 'Cú Đêm Suy Ngẫm', desc: 'Học hoặc ôn tập sau 22:30 đêm đủ 15 lần.', category: 'Kỷ luật', tier: 'silver', target: 15, val: (m) => m.lateNightSessions },
    { id: 't36', name: 'Ngọn Đèn Canh Khuya', desc: 'Học vào khung 00:00–03:00 sáng đủ 10 lần.', category: 'Kỷ luật', tier: 'gold', target: 10, val: (m) => m.midnightSessions },
    { id: 't37', name: 'Kỷ Luật Thép', desc: 'Có hoạt động học tập trong 60 ngày khác nhau.', category: 'Kỷ luật', tier: 'gold', target: 60, val: (m) => m.activeDays },
    { id: 't38', name: 'Người Giữ Lửa Bốn Mùa', desc: 'Có hoạt động học tập trong 180 ngày khác nhau.', category: 'Kỷ luật', tier: 'legend', target: 180, val: (m) => m.activeDays },

    // --- NHÓM 4: SƯU TẦM, SÁNG TẠO & TƯƠNG TÁC (8 danh hiệu) ---
    { id: 't39', name: 'Bút Dạ Quang Tập Sự', desc: 'Tô sáng vàng 15 câu Kinh Thánh yêu thích.', category: 'Sưu tầm', tier: 'bronze', target: 15, val: (m) => m.highlightsCount },
    { id: 't40', name: 'Họa Sĩ Dạ Quang', desc: 'Tô sáng vàng 100 câu Kinh Thánh yêu thích.', category: 'Sưu tầm', tier: 'gold', target: 100, val: (m) => m.highlightsCount },
    { id: 't41', name: 'Nhà Sưu Tầm Câu Vàng', desc: 'Tự thêm 15 câu gốc mới vào thư viện cá nhân.', category: 'Sưu tầm', tier: 'silver', target: 15, val: (m) => m.customVersesAdded },
    { id: 't42', name: 'Kiến Trúc Sư Kho Lời Chúa', desc: 'Sở hữu tổng cộng 70 câu gốc trong thư viện.', category: 'Sưu tầm', tier: 'gold', target: 70, val: (m) => m.totalVerses },
    { id: 't43', name: 'Nghệ Sĩ Tạo Thẻ Trích Dẫn', desc: 'Tạo và tải xuống 10 ảnh trích dẫn câu gốc PNG.', category: 'Sưu tầm', tier: 'silver', target: 10, val: (m) => m.cardsExported },
    { id: 't44', name: 'Đôi Tai Khao Khát Lời Chúa', desc: 'Bấm nghe đọc giọng tiếng Việt đủ 50 lần.', category: 'Sưu tầm', tier: 'silver', target: 50, val: (m) => m.audioPlayedCount },
    { id: 't45', name: 'Thợ Săn Từ Khóa 1925', desc: 'Thực hiện 30 lần tìm kiếm trong bộ Kinh Thánh 1925.', category: 'Sưu tầm', tier: 'silver', target: 30, val: (m) => m.searchesCount },
    { id: 't46', name: 'Thủ Thư Tận Tụy', desc: 'Đọc ít nhất 1 chương ở 20 sách Kinh Thánh khác nhau.', category: 'Sưu tầm', tier: 'silver', target: 20, val: (m) => m.uniqueBooksCount },

    // --- NHÓM 5: HUYỀN THOẠI VƯỜN CÂY & ĐỈNH CAO (4 danh hiệu siêu khó) ---
    { id: 't47', name: 'Người Trồng Cây Nở Hoa', desc: 'Đạt 150 điểm trưởng thành trong Khu Vườn Thành Tích.', category: 'Huyền thoại', tier: 'silver', target: 150, val: (m) => m.growthPoints },
    { id: 't48', name: 'Chủ Vườn Táo Vàng', desc: 'Thu hoạch được 10 Quả Táo Vàng (đạt 800 điểm trưởng thành).', category: 'Huyền thoại', tier: 'gold', target: 10, val: (m) => m.appleCount },
    { id: 't49', name: 'Cây Sự Sống Đời Thực', desc: 'Đạt 1.500 điểm trưởng thành trong Khu Vườn Thành Tích.', category: 'Huyền thoại', tier: 'legend', target: 1500, val: (m) => m.growthPoints },
    { id: 't50', name: 'Đỉnh Cao Đóng Ấn', desc: 'Mở khóa thành công ít nhất 35/50 danh hiệu cao quý.', category: 'Huyền thoại', tier: 'legend', target: 35, val: (m) => m.unlockedCount },

    // --- NHÓM 6: 10 DANH HIỆU ĐỘC QUYỀN CỬA HÀNG GAME (CHỈ MUA BẰNG XU TRONG GAME) ---
    { id: 'g01', name: 'Lữ Khách Cánh Đồng', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 120 Xu.', category: 'Cửa hàng Game', tier: 'bronze', shopOnly: true, price: 120, target: 1, val: () => 0 },
    { id: 'g02', name: 'Người Góp Nhặt Sương Mai', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 200 Xu.', category: 'Cửa hàng Game', tier: 'bronze', shopOnly: true, price: 200, target: 1, val: () => 0 },
    { id: 'g03', name: 'Kẻ Săn Combo Mùa Hạ', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 350 Xu.', category: 'Cửa hàng Game', tier: 'silver', shopOnly: true, price: 350, target: 1, val: () => 0 },
    { id: 'g04', name: 'Nghệ Nhân Nối Chữ', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 500 Xu.', category: 'Cửa hàng Game', tier: 'silver', shopOnly: true, price: 500, target: 1, val: () => 0 },
    { id: 'g05', name: 'Người Gác Cổng Bình Minh', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 680 Xu.', category: 'Cửa hàng Game', tier: 'silver', shopOnly: true, price: 680, target: 1, val: () => 0 },
    { id: 'g06', name: 'Triệu Phú Ấn Vàng', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 950 Xu.', category: 'Cửa hàng Game', tier: 'gold', shopOnly: true, price: 950, target: 1, val: () => 0 },
    { id: 'g07', name: 'Bậc Thầy Thử Thách 60s', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 1.300 Xu.', category: 'Cửa hàng Game', tier: 'gold', shopOnly: true, price: 1300, target: 1, val: () => 0 },
    { id: 'g08', name: 'Chủ Nhân Khu Vườn Ghibli', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 1.800 Xu.', category: 'Cửa hàng Game', tier: 'gold', shopOnly: true, price: 1800, target: 1, val: () => 0 },
    { id: 'g09', name: 'Đấng Chinh Phục Tối Thượng', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 2.600 Xu.', category: 'Cửa hàng Game', tier: 'legend', shopOnly: true, price: 2600, target: 1, val: () => 0 },
    { id: 'g10', name: 'Huyền Thoại Vườn Lời Chúa', desc: 'Danh hiệu cửa hàng Trò chơi — mua bằng 3.800 Xu.', category: 'Cửa hàng Game', tier: 'legend', shopOnly: true, price: 3800, target: 1, val: () => 0 }
  ];

  function ensureStats(state) {
    if (!state.stats || typeof state.stats !== 'object') {
      state.stats = {};
    }
    if (!state.stats.unlockedTitles || typeof state.stats.unlockedTitles !== 'object') {
      state.stats.unlockedTitles = {};
    }
    return state.stats;
  }

  function recordTimeOfDay(state) {
    const s = ensureStats(state);
    const h = new Date().getHours();
    const m = new Date().getMinutes();
    const hm = h + m / 60;
    if (hm >= 4.0 && hm <= 6.5) s.earlyMorningSessions = (s.earlyMorningSessions || 0) + 1;
    if (hm >= 22.5 || hm < 3.0) s.lateNightSessions = (s.lateNightSessions || 0) + 1;
    if (hm >= 0.0 && hm < 3.0) s.midnightSessions = (s.midnightSessions || 0) + 1;
  }

  function evaluateUnlocks(state) {
    const s = ensureStats(state);
    const snap = getStatsSnapshot(state);
    const newlyUnlocked = [];

    TITLES.forEach((t) => {
      if (t.shopOnly || s.unlockedTitles[t.id]) return;
      const current = t.val(snap);
      if (current >= t.target) {
        s.unlockedTitles[t.id] = new Date().toISOString();
        newlyUnlocked.push(t);
      }
    });

    // Chạy vòng 2 cho danh hiệu t50 (phụ thuộc số danh hiệu đã mở)
    if (newlyUnlocked.length > 0 && !s.unlockedTitles['t50']) {
      const snap2 = getStatsSnapshot(state);
      const t50 = TITLES.find((x) => x.id === 't50');
      if (t50 && t50.val(snap2) >= t50.target) {
        s.unlockedTitles['t50'] = new Date().toISOString();
        newlyUnlocked.push(t50);
      }
    }

    return newlyUnlocked;
  }

  function getEquippedTitle(state) {
    const s = ensureStats(state);
    if (!s.equippedTitleId || !s.unlockedTitles[s.equippedTitleId]) return null;
    return TITLES.find((t) => t.id === s.equippedTitleId) || null;
  }

  LGK.titles = {
    TIER_META,
    TITLES,
    ensureStats,
    getStatsSnapshot,
    recordTimeOfDay,
    evaluateUnlocks,
    getEquippedTitle
  };
})(window);
