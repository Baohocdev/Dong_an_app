(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  const STAGES = [
    {
      level: 1,
      minPoints: 0,
      nextPoints: 20,
      image: 'assets/trees/stage1.png',
      title: 'Gieo Hạt Xuống Đất',
      message: 'Hạt giống Lời Chúa đã được gieo xuống và tưới những giọt nước đầu tiên.',
      nextHint: 'để hạt nảy mầm đâm rễ (Cấp 2)'
    },
    {
      level: 2,
      minPoints: 20,
      nextPoints: 50,
      image: 'assets/trees/stage2.png',
      title: 'Nảy Mầm Đâm Rễ',
      message: 'Hạt giống đã tách vỏ, đâm rễ xuống đất và nhú mầm xanh đầu tiên.',
      nextHint: 'để chồi non vươn lên khỏi mặt đất (Cấp 3)'
    },
    {
      level: 3,
      minPoints: 50,
      nextPoints: 100,
      image: 'assets/trees/stage3.png',
      title: 'Chồi Non Vươn Lên',
      message: 'Hai chiếc lá non đã vươn lên đón ánh nắng — cứ giữ nhịp mỗi ngày nhé!',
      nextHint: 'để cây non đâm cành (Cấp 4)'
    },
    {
      level: 4,
      minPoints: 100,
      nextPoints: 180,
      image: 'assets/trees/stage4.png',
      title: 'Cây Non Đâm Chồi',
      message: 'Thân cây đã cứng cáp hơn với nhiều nhánh lá xanh tươi.',
      nextHint: 'để tán lá sum suê (Cấp 5)'
    },
    {
      level: 5,
      minPoints: 180,
      nextPoints: 300,
      image: 'assets/trees/stage5.png',
      title: 'Tán Xanh Bén Rễ',
      message: 'Tán cây bắt đầu tròn đầy, rễ bám sâu vào nền Lời Chúa.',
      nextHint: 'để thành cây trưởng thành (Cấp 6)'
    },
    {
      level: 6,
      minPoints: 300,
      nextPoints: 450,
      image: 'assets/trees/stage6.png',
      title: 'Cây Trưởng Thành',
      message: 'Thân gỗ vững chãi, tán cây rộng rợp bóng — bạn đang làm rất tuyệt!',
      nextHint: 'để đến mùa hoa nở rộ (Cấp 7)'
    },
    {
      level: 7,
      minPoints: 450,
      nextPoints: 650,
      image: 'assets/trees/stage7.png',
      title: 'Mùa Hoa Nở Rộ',
      message: 'Những đóa hoa trắng tinh khôi đã nở khắp tán cây, báo hiệu mùa kết trái!',
      nextHint: 'để kết trái táo xanh đầu mùa (Cấp 8)'
    },
    {
      level: 8,
      minPoints: 650,
      nextPoints: 900,
      image: 'assets/trees/stage8.png',
      title: 'Kết Trái Táo Xanh',
      message: 'Hoa đã đậu thành những trái táo xanh non đầy hứa hẹn trên cành.',
      nextHint: 'để táo chín đỏ trĩu cành (Cấp 9)'
    },
    {
      level: 9,
      minPoints: 900,
      nextPoints: 1300,
      image: 'assets/trees/stage9.png',
      title: 'Táo Đỏ Trĩu Cành',
      message: 'Cây táo đã chín đỏ rực rỡ, rễ bạnh vững chắc — thành quả của sự bền bỉ!',
      nextHint: 'để đạt đỉnh cao Cấp 10'
    },
    {
      level: 10,
      minPoints: 1300,
      nextPoints: null,
      image: 'assets/trees/stage10.png',
      title: 'Cây Cổ Thụ Rực Rỡ',
      message: '“Người ấy sẽ như cây trồng gần dòng nước, sanh bông trái theo thì tiết.” — Thi Thiên 1:3',
      nextHint: ''
    }
  ];

  function computeMetrics(state) {
    const totalReviews = Object.values(state.activityLog || {}).reduce((a, b) => a + b, 0);
    const masteredCount = (state.verses || []).filter((v) => v.stage === 'mastered').length;
    const chaptersRead = Array.isArray(state.bibleReader && state.bibleReader.chaptersRead)
      ? state.bibleReader.chaptersRead.length
      : 0;
    const pagesFlipped = Number(state.stats && state.stats.pagesFlipped) || 0;
    const unlockedCount = Object.keys((state.stats && state.stats.unlockedTitles) || {}).length;

    const points =
      totalReviews * 2 +
      masteredCount * 10 +
      chaptersRead * 5 +
      Math.floor(pagesFlipped / 10) +
      unlockedCount * 15;

    let stage = STAGES[0];
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (points >= STAGES[i].minPoints) {
        stage = STAGES[i];
        break;
      }
    }

    // Đếm số quả táo thu hoạch (từ Cấp 8 — mốc 650 điểm, mỗi 50 điểm thêm 1 quả)
    const appleCount = points >= 650 ? 1 + Math.floor((points - 650) / 50) : 0;

    let progressPct = 100;
    let remaining = 0;
    if (stage.nextPoints !== null) {
      const span = stage.nextPoints - stage.minPoints;
      progressPct = Math.min(100, Math.round(((points - stage.minPoints) / span) * 100));
      remaining = Math.max(0, stage.nextPoints - points);
    }

    return {
      points,
      totalReviews,
      masteredCount,
      chaptersRead,
      pagesFlipped,
      unlockedCount,
      appleCount,
      stage,
      progressPct,
      remaining
    };
  }

  function renderCardHtml(state) {
    const m = computeMetrics(state);
    const totalTitles = (LGK.titles && Array.isArray(LGK.titles.TITLES)) ? LGK.titles.TITLES.length : 60;
    const nextText = m.stage.nextPoints !== null
      ? `Còn <strong>${m.remaining} điểm</strong> ${m.stage.nextHint}`
      : `Đã đạt Cấp tối đa 10/10 · Thu hoạch <strong>${m.appleCount} Quả Táo</strong>!`;

    const stageDots = STAGES.map((st) => `
      <span class="stage-step-dot ${st.level <= m.stage.level ? 'reached' : ''} ${st.level === m.stage.level ? 'current' : ''}" title="Cấp ${st.level}: ${st.title} (${st.minPoints}đ)"></span>
    `).join('');

    return `
      <div class="growth-card">
        <div class="growth-art-frame">
          <img src="${m.stage.image}" alt="Cây thành tựu cấp ${m.stage.level}: ${m.stage.title}" class="growth-tree-img" />
          <div class="growth-level-pill">Cấp ${m.stage.level} / 10</div>
        </div>
        <div class="growth-info">
          <h3 class="growth-title">Khu Vườn Thành Tích · ${m.stage.title}</h3>
          <p class="growth-msg">${m.stage.message}</p>

          <div class="growth-progress-row">
            <span>${nextText}</span>
            <strong>${m.points} điểm</strong>
          </div>
          <div class="study-progress-track" style="height:8px; margin-bottom:8px;">
            <div class="study-progress-fill" style="width:${m.progressPct}%"></div>
          </div>

          <div class="stage-steps-bar" role="img" aria-label="Tiến độ cây thành tựu: đang ở cấp ${m.stage.level} trên 10 (${m.stage.title}), tổng ${m.points} điểm">
            ${stageDots}
          </div>

          <div class="growth-footer-row">
            <span class="growth-formula-hint">Cách tích điểm: +2đ/lượt ôn · +5đ/chương đọc · +10đ/câu thuộc</span>
            <div class="growth-pills">
              <span class="growth-pill"><strong>${m.chaptersRead}</strong> chương đọc</span>
              <span class="growth-pill"><strong>${m.unlockedCount}/${totalTitles}</strong> danh hiệu</span>
              ${m.appleCount > 0 ? `<span class="growth-pill apple-pill"><strong>${m.appleCount}</strong> Quả Táo</span>` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  LGK.growthTree = {
    STAGES,
    computeMetrics,
    renderCardHtml
  };
})(window);
