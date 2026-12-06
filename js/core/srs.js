(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  /**
   * Trả về chuỗi ngày cục bộ dạng YYYY-MM-DD
   */
  function getLocalDateKey(dateInput) {
    const d = dateInput ? new Date(dateInput) : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDaysToDateKey(dateKey, days) {
    const parts = dateKey.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    return getLocalDateKey(d);
  }

  function formatIntervalLabel(days) {
    if (days <= 0) return 'Hôm nay';
    if (days === 1) return '1 ngày';
    if (days < 14) return `${days} ngày`;
    if (days < 30) {
      const weeks = Math.round(days / 7);
      return `${weeks} tuần`;
    }
    const months = Math.round(days / 30);
    return `${months} tháng`;
  }

  /**
   * Tính toán trạng thái SM-2 mới cho 1 câu gốc theo mức đánh giá:
   * rating: 'again' (1) | 'hard' (3) | 'good' (4) | 'easy' (5)
   */
  function calculateNextSRS(verse, rating) {
    const today = getLocalDateKey();
    let ease = typeof verse.easeFactor === 'number' ? verse.easeFactor : 2.5;
    let reps = typeof verse.repetitions === 'number' ? verse.repetitions : 0;
    let interval = typeof verse.intervalDays === 'number' ? verse.intervalDays : 0;

    if (rating === 'again') {
      reps = 0;
      interval = 1;
      ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
    } else if (rating === 'hard') {
      if (reps === 0) {
        interval = 1;
      } else if (reps === 1) {
        interval = 3;
      } else {
        interval = Math.max(2, Math.round(interval * 1.2));
      }
      reps = Math.max(1, reps + 1);
      ease = Math.max(1.3, +(ease - 0.15).toFixed(2));
    } else if (rating === 'good') {
      if (reps === 0) {
        interval = 1;
      } else if (reps === 1) {
        interval = 4;
      } else {
        interval = Math.round(interval * ease);
      }
      reps += 1;
    } else if (rating === 'easy') {
      if (reps === 0) {
        interval = 3;
      } else if (reps === 1) {
        interval = 7;
      } else {
        interval = Math.round(interval * ease * 1.3);
      }
      reps += 1;
      ease = Math.min(3.2, +(ease + 0.15).toFixed(2));
    }

    let stage = 'learning';
    if (reps >= 3 && interval >= 14) {
      stage = 'mastered';
    } else if (reps === 0 && rating === 'again') {
      stage = 'learning';
    }

    return {
      easeFactor: ease,
      repetitions: reps,
      intervalDays: interval,
      stage,
      nextReviewDate: addDaysToDateKey(today, interval),
      lastReviewedAt: new Date().toISOString()
    };
  }

  /**
   * Kiểm tra câu gốc có đến hạn ôn trong hôm nay hay chưa.
   * Những câu mới trong kho chưa đưa vào lịch (nextReviewDate === null) không tính là quá hạn.
   */
  function isDue(verse, todayKey) {
    const today = todayKey || getLocalDateKey();
    if (!verse.nextReviewDate) return false;
    return verse.nextReviewDate <= today;
  }

  /**
   * Tính chuỗi ngày học liên tiếp (Daily Streak) từ activityLog { 'YYYY-MM-DD': count }
   */
  function calculateStreak(activityLog) {
    const log = activityLog || {};
    const today = getLocalDateKey();
    const yesterday = addDaysToDateKey(today, -1);

    let cursor = null;
    if ((log[today] || 0) > 0) {
      cursor = today;
    } else if ((log[yesterday] || 0) > 0) {
      cursor = yesterday;
    } else {
      return 0;
    }

    let streak = 0;
    while ((log[cursor] || 0) > 0) {
      streak++;
      cursor = addDaysToDateKey(cursor, -1);
    }
    return streak;
  }

  /**
   * Lấy dữ liệu 30 ngày gần nhất cho lịch hoạt động (Heatmap)
   */
  function getLast30DaysHeatmap(activityLog) {
    const log = activityLog || {};
    const today = getLocalDateKey();
    const days = [];

    for (let i = 29; i >= 0; i--) {
      const dateKey = addDaysToDateKey(today, -i);
      const count = log[dateKey] || 0;
      let level = 0;
      if (count >= 5) level = 3;
      else if (count >= 2) level = 2;
      else if (count >= 1) level = 1;

      days.push({
        dateKey,
        count,
        level,
        isToday: i === 0
      });
    }
    return days;
  }

  function formatVietnameseDate(dateKey) {
    if (!dateKey) return 'Chưa học';
    const today = getLocalDateKey();
    if (dateKey <= today) return 'Hôm nay';
    const tomorrow = addDaysToDateKey(today, 1);
    if (dateKey === tomorrow) return 'Ngày mai';
    const parts = dateKey.split('-');
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  LGK.srs = {
    getLocalDateKey,
    addDaysToDateKey,
    formatIntervalLabel,
    calculateNextSRS,
    isDue,
    calculateStreak,
    getLast30DaysHeatmap,
    formatVietnameseDate
  };
})(window);
