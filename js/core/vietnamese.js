(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  /**
   * Chuẩn hóa 1 ký tự hoặc chuỗi tiếng Việt về dạng chữ thường không dấu (ASCII).
   * Ví dụ: "Đức" -> "duc", "Ở" -> "o", "Ấy" -> "ay"
   */
  function normalizeVietnamese(str) {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase();
  }

  /**
   * Tách nội dung câu gốc thành mảng token để dùng cho Cloze & Gõ chữ cái đầu.
   * Mỗi token giữ nguyên phần dấu câu mở đầu, phần từ chính và dấu câu kết thúc.
   */
  function tokenizeVerse(text) {
    const rawTokens = text.trim().split(/\s+/).filter(Boolean);
    return rawTokens.map((raw, index) => {
      const match = raw.match(/^([^A-Za-zÀ-ỹ0-9]*)([A-Za-zÀ-ỹ0-9-]+)([^A-Za-zÀ-ỹ0-9]*)$/);
      if (!match) {
        return {
          index,
          raw,
          leading: '',
          core: raw,
          trailing: '',
          initialRaw: raw.charAt(0),
          initialNorm: normalizeVietnamese(raw.charAt(0)),
          isTypable: /[A-Za-zÀ-ỹ0-9]/.test(raw)
        };
      }
      const [, leading, core, trailing] = match;
      const firstChar = core.charAt(0);
      return {
        index,
        raw,
        leading,
        core,
        trailing,
        initialRaw: firstChar,
        initialNorm: normalizeVietnamese(firstChar),
        isTypable: true
      };
    });
  }

  /**
   * Kiểm tra ký tự người dùng vừa gõ có khớp với chữ cái đầu của token không.
   */
  function matchesInitial(inputChar, token) {
    if (!inputChar || !token || !token.isTypable) return false;
    const normInput = normalizeVietnamese(inputChar.trim()).charAt(0);
    if (!normInput) return false;
    return normInput === token.initialNorm;
  }

  /**
   * Tạo tập chỉ số các từ bị che cho chế độ Progressive Cloze (0.25, 0.5, 0.75, 1.0).
   */
  function pickHiddenIndices(tokens, ratio) {
    const typableIndices = tokens
      .filter((t) => t.isTypable)
      .map((t) => t.index);

    if (ratio >= 1) {
      return new Set(typableIndices);
    }
    if (ratio <= 0) {
      return new Set();
    }

    const shuffled = typableIndices.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const count = Math.max(1, Math.round(typableIndices.length * ratio));
    return new Set(shuffled.slice(0, count));
  }

  /**
   * Tách câu gốc thành các cụm từ ngắn (2–3 từ) để chơi chế độ Ghép từ (Word Scramble).
   */
  function createScrambleChunks(text) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length <= 4) {
      return words.map((w, i) => ({ id: i, text: w }));
    }

    const chunkSize = words.length > 22 ? 3 : 2;
    const chunks = [];
    let idx = 0;
    let id = 0;

    while (idx < words.length) {
      const remaining = words.length - idx;
      let take = chunkSize;
      if (remaining === chunkSize + 1) {
        take = Math.ceil(remaining / 2);
      } else if (remaining < chunkSize) {
        take = remaining;
      }

      // Ưu tiên ngắt cụm ngay sau dấu phẩy / chấm phẩy nếu hợp lý
      for (let k = 1; k < take; k++) {
        if (/[,;:!?]$/.test(words[idx + k - 1])) {
          take = k;
          break;
        }
      }

      chunks.push({
        id: id++,
        text: words.slice(idx, idx + take).join(' ')
      });
      idx += take;
    }

    return chunks;
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /**
   * Tách câu gốc thành các dòng nhịp ý dựa theo dấu câu (, ; : . ! ?)
   * để mắt dễ quét và não nhớ theo từng cụm ý.
   */
  function splitIntoPhrases(text) {
    if (!text) return [];
    const parts = text
      .trim()
      .split(/(?<=[,;:.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    // Gộp các cụm quá ngắn (< 3 từ) vào cụm liền kề cho tự nhiên
    const merged = [];
    for (let i = 0; i < parts.length; i++) {
      const wordCount = parts[i].split(/\s+/).length;
      if (merged.length > 0 && wordCount <= 2 && !/[.!?]$/.test(merged[merged.length - 1])) {
        merged[merged.length - 1] += ' ' + parts[i];
      } else {
        merged.push(parts[i]);
      }
    }
    return merged.length > 0 ? merged : [text.trim()];
  }

  LGK.vi = {
    normalizeVietnamese,
    tokenizeVerse,
    matchesInitial,
    pickHiddenIndices,
    createScrambleChunks,
    shuffleArray,
    splitIntoPhrases
  };
})(window);
