(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  let ctx = null;
  let activeTipId = 'srs';
  let folderPinned = false;
  let charFilter = 'all';
  let charactersIndex = [];
  let charactersLoaded = false;
  let charactersError = '';
  let activeCharacter = null;

  const TIPS = [
    {
      id: 'srs',
      tag: 'longterm',
      tagLabel: 'Nhớ dài lâu',
      icon: '📈',
      title: 'Lặp lại ngắt quãng (Spaced Repetition)',
      science: 'Hermann Ebbinghaus (1885) · Giữ 90% trí nhớ sau 30 ngày',
      summary:
        'Não người quên tới 70% kiến thức sau 24 giờ nếu không ôn. Nhưng chỉ cần ôn lại đúng lúc sắp quên (Ngày 1 → 3 → 7 → 21), đường cong trí nhớ sẽ phẳng ra và chuyển thẳng vào trí nhớ dài hạn.',
      steps: [
        'Không học nhồi 1 câu 50 lần trong 1 buổi — hãy chia thành 4–5 lần cách ngày.',
        'Trong Phòng Luyện tập, chấm đúng mức (1 Học lại · 2 Khó · 3 Tốt · 4 Rất dễ) để thuật toán SM-2 tự hẹn ngày ôn tối ưu.'
      ],
      actionLabel: 'Ôn tập theo lịch SRS ngay',
      actionType: 'review',
      animHtml: `
        <div class="tip-anim-box anim-srs">
          <svg viewBox="0 0 300 135" class="tip-svg" aria-hidden="true">
            <line x1="24" y1="112" x2="282" y2="112" stroke="rgba(31,42,68,0.22)" stroke-width="1.5"/>
            <line x1="24" y1="20" x2="24" y2="112" stroke="rgba(31,42,68,0.22)" stroke-width="1.5"/>
            <path d="M 28 28 Q 72 95 270 107" fill="none" stroke="#C85A53" stroke-width="2" stroke-dasharray="5 5" opacity="0.65"/>
            <path class="srs-curve-path" d="M 28 28 Q 52 62 76 58 L 78 28 Q 112 50 144 46 L 146 28 Q 186 42 218 39 L 220 28 Q 250 34 276 32" fill="none" stroke="#C6A75E" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle class="srs-dot d1" cx="78" cy="28" r="5" fill="#1F2A44" stroke="#C6A75E" stroke-width="2.5"/>
            <circle class="srs-dot d2" cx="146" cy="28" r="5" fill="#1F2A44" stroke="#C6A75E" stroke-width="2.5"/>
            <circle class="srs-dot d3" cx="220" cy="28" r="5" fill="#1F2A44" stroke="#C6A75E" stroke-width="2.5"/>
            <text x="78" y="126" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.72">Ngày 1</text>
            <text x="146" y="126" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.72">Ngày 3</text>
            <text x="220" y="126" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.72">Ngày 7</text>
            <text x="268" y="126" text-anchor="middle" font-size="9.5" fill="#8A6D2F" font-weight="700">21+</text>
            <text x="210" y="98" font-size="9" fill="#C85A53" opacity="0.85">Không ôn → quên</text>
          </svg>
        </div>
      `
    },
    {
      id: 'active-recall',
      tag: 'fast',
      tagLabel: 'Thuộc siêu nhanh',
      icon: '🧠',
      title: 'Gợi nhớ chủ động (Active Recall)',
      science: 'Roediger & Karpicke (2006) · Hiệu quả gấp 2.5 lần đọc lại',
      summary:
        'Đọc đi đọc lại một câu 10 lần chỉ tạo "ảo giác đã quen". Đường dẫn thần kinh chỉ thực sự dày lên khi bạn che câu lại và ép não tự truy xuất từng chữ từ trí nhớ.',
      steps: [
        'Nhìn địa chỉ câu (ví dụ Giăng 3:16), ngừng lại 3–5 giây để tự nhẩm trước khi lật thẻ.',
        'Dùng chế độ Thẻ ghi nhớ (phím Space) kết hợp Điền khuyết tăng dần mức che từ.'
      ],
      actionLabel: 'Thử Thẻ ghi nhớ ngay',
      actionType: 'mode:flashcard',
      animHtml: `
        <div class="tip-anim-box anim-recall">
          <div class="mini-flip-scene">
            <div class="mini-flip-card">
              <div class="mini-flip-face mini-flip-front">
                <span class="mini-flip-kicker">TỰ NHẨM TRONG 3 GIÂY</span>
                <strong>Giăng 3:16</strong>
                <span class="mini-flip-hint">Nhấn Space để lật ↻</span>
              </div>
              <div class="mini-flip-face mini-flip-back">
                <span class="mini-flip-kicker">ĐÁP ÁN</span>
                <p>“Vì Đức Chúa Trời yêu thương thế gian, đến nỗi đã ban Con một của Ngài...”</p>
              </div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 'first-letter',
      tag: 'fast',
      tagLabel: 'Thuộc siêu nhanh',
      icon: '⌨️',
      title: 'Kỹ thuật Chữ cái đầu (First-Letter)',
      science: 'Phương pháp kinh điển của các quán quân thuộc Kinh Thánh',
      summary:
        'Chỉ nhìn chữ cái đầu của mỗi từ giúp não tạo "móc kéo" (retrieval cue) cực mạnh, rút ngắn một nửa thời gian thuộc các câu dài mà không bị sót từ hay lộn trật tự.',
      steps: [
        'Đọc câu trọn vẹn 2 lần, sau đó chuyển sang chế độ Gõ chữ cái đầu.',
        'Gõ nhịp nhàng từng chữ cái đầu (ví dụ: V Đ C T Y T T G) — không cần gõ dấu tiếng Việt.'
      ],
      actionLabel: 'Thử Gõ chữ cái đầu',
      actionType: 'mode:typing',
      animHtml: `
        <div class="tip-anim-box anim-firstletter">
          <div class="fl-demo-row">
            <span class="fl-chip c1"><b>V</b><i>ì</i></span>
            <span class="fl-chip c2"><b>Đ</b><i>ức</i></span>
            <span class="fl-chip c3"><b>C</b><i>húa</i></span>
            <span class="fl-chip c4"><b>T</b><i>rời</i></span>
            <span class="fl-chip c5"><b>y</b><i>êu</i></span>
            <span class="fl-chip c6"><b>t</b><i>hương</i></span>
          </div>
          <div class="fl-caption">Gõ 1 chữ cái đầu → bung trọn từng từ</div>
        </div>
      `
    },
    {
      id: 'chunking',
      tag: 'fast',
      tagLabel: 'Thuộc siêu nhanh',
      icon: '🧩',
      title: 'Chia nhỏ cụm ý (Chunking 3–5 mảnh)',
      science: 'George Miller (1956) & Nelson Cowan · Trí nhớ ngắn hạn 4±1 cụm',
      summary:
        'Trí nhớ ngắn hạn chỉ giữ tốt khoảng 4 cụm thông tin cùng lúc. Chia một câu dài 30 chữ thành 3–4 cụm ý có nhịp điệu giúp não tiếp nhận gọn nhẹ chỉ sau 2 phút.',
      steps: [
        'Bật chế độ "Chia nhịp câu" trong Phòng Luyện tập.',
        'Thuộc chắc cụm 1 → nối cụm 1+2 → nối trọn câu bằng chế độ Ghép cụm từ.'
      ],
      actionLabel: 'Thử Ghép cụm từ',
      actionType: 'mode:scramble',
      animHtml: `
        <div class="tip-anim-box anim-chunking">
          <div class="chunk-demo-row">
            <span class="chunk-pill p1">1. Đức Giê-hô-va là Đấng chăn giữ tôi:</span>
            <span class="chunk-pill p2">2. Tôi sẽ chẳng thiếu thốn gì.</span>
          </div>
          <div class="fl-caption">Tách câu dài thành 2–4 cụm ý rõ nhịp</div>
        </div>
      `
    },
    {
      id: 'dual-coding',
      tag: 'habit',
      tagLabel: 'Thói quen vàng',
      icon: '🎧',
      title: 'Mã hóa kép: Nghe + Đọc thành tiếng',
      science: 'Allan Paivio (Dual Coding) & Colin MacLeod (Production Effect)',
      summary:
        'Khi bạn vừa nhìn chữ, vừa nghe giọng đọc và tự phát âm thành tiếng, não kích hoạt đồng thời vùng thị giác, thính giác và vận động môi miệng — tăng tỷ lệ ghi nhớ thêm 40–50%.',
      steps: [
        'Bấm nút Nghe giọng đọc trong Phòng Luyện tập hoặc Trình đọc Kinh Thánh.',
        'Đọc nhẩm thành tiếng 2 lần theo nhịp ngắt câu, chú ý nhấn vào các động từ và danh từ chính.'
      ],
      actionLabel: 'Mở Phòng Luyện tập',
      actionType: 'review',
      animHtml: `
        <div class="tip-anim-box anim-dual">
          <div class="dual-nodes">
            <span class="dual-node">👁️ Nhìn chữ</span>
            <span class="dual-plus">+</span>
            <span class="dual-node">👂 Nghe đọc</span>
            <span class="dual-plus">+</span>
            <span class="dual-node">🗣️ Đọc to</span>
          </div>
          <div class="fl-caption">3 giác quan cùng khắc sâu 1 câu gốc</div>
        </div>
      `
    },
    {
      id: 'sleep-anchor',
      tag: 'habit',
      tagLabel: 'Thói quen vàng',
      icon: '🌙',
      title: 'Neo trí nhớ trước giấc ngủ (Sleep Consolidation)',
      science: 'Matthew Walker & Khoa học thần kinh giấc ngủ',
      summary:
        'Trong giai đoạn ngủ sâu (SWS), hồi hải mã (Hippocampus) tự động phát lại và chuyển ký ức mới học sang vỏ não lưu trữ lâu dài. Nhẩm 1 câu gốc ngay trước khi ngủ cho hiệu quả gấp đôi.',
      steps: [
        'Trước khi tắt đèn ngủ, dành đúng 60 giây nhẩm lại câu gốc bạn vừa học hôm nay.',
        'Sáng hôm sau thức dậy, thử đọc lại ngay trước khi cầm điện thoại để "khóa chặt" trí nhớ.'
      ],
      actionLabel: 'Bật Chế độ Tối dịu mắt',
      actionType: 'review',
      animHtml: `
        <div class="tip-anim-box anim-sleep">
          <div class="dual-nodes">
            <span class="dual-node">🌙 Nhẩm 1 phút</span>
            <span class="dual-plus">→</span>
            <span class="dual-node">💤 Ngủ sâu củng cố</span>
            <span class="dual-plus">→</span>
            <span class="dual-node">☀️ Sáng nhớ rõ</span>
          </div>
          <div class="fl-caption">Tận dụng cơ chế tự sao lưu của não bộ ban đêm</div>
        </div>
      `
    },
    {
      id: 'method-of-loci',
      tag: 'deep',
      tagLabel: 'Khai phá trí nhớ',
      icon: '🏛️',
      title: 'Cung Điện Trí Nhớ (Method of Loci)',
      science: 'Simonides xứ Ceos (477 TCN) · Được chứng minh qua chụp fMRI hiện đại',
      summary:
        'Não người tiến hóa để nhớ không gian cực tốt (nhớ từng góc phòng trong nhà mình mà không cần cố). Đặt mỗi câu Kinh Thánh hoặc từng ý của một Thi-thiên vào một điểm quen thuộc dọc hành trình đi lại giúp bạn thuộc liền mạch cả một chương dài.',
      steps: [
        'Chọn 1 hành trình quen thuộc có 5–10 điểm mốc (cổng nhà → bàn phòng khách → cầu thang → bàn học → cửa sổ).',
        'Gắn mỗi câu Kinh Thánh với 1 hình ảnh sống động tại điểm mốc tương ứng. Khi cần đọc lại, chỉ việc "đi dạo" trong tâm trí qua từng điểm mốc.'
      ],
      actionLabel: 'Mở Kinh Thánh chọn 1 Thi-thiên',
      actionType: 'bible',
      animHtml: `
        <div class="tip-anim-box anim-loci">
          <div class="dual-nodes">
            <span class="dual-node">🚪 Cổng nhà (Câu 1)</span>
            <span class="dual-plus">→</span>
            <span class="dual-node">🪑 Bàn gỗ (Câu 2)</span>
            <span class="dual-plus">→</span>
            <span class="dual-node">🪟 Cửa sổ (Câu 3)</span>
          </div>
          <div class="fl-caption">Biến không gian quen thuộc thành bản đồ lưu trữ câu gốc</div>
        </div>
      `
    },
    {
      id: 'generation-effect',
      tag: 'deep',
      tagLabel: 'Khai phá trí nhớ',
      icon: '✍️',
      title: 'Hiệu Ứng Tự Tạo (Generation Effect)',
      science: 'Slamecka & Graf (1978) · Tự điền & tự diễn đạt nhớ lâu gấp đôi',
      summary:
        'Thông tin do chính bạn tự suy luận, tự điền từ còn thiếu hoặc tự viết lại ý chính bằng lời của mình luôn được não ưu tiên lưu giữ mạnh hơn rất nhiều so với việc chỉ đọc thụ động.',
      steps: [
        'Dùng chế độ Điền khuyết (Cloze) từ mức che 25% → 50% → 75% để não tự "tái tạo" câu.',
        'Sau khi thuộc, thử viết 1 dòng ngắn giải thích câu gốc đó có ý nghĩa gì với ngày hôm nay của bạn.'
      ],
      actionLabel: 'Thử chế độ Điền khuyết',
      actionType: 'mode:cloze',
      animHtml: `
        <div class="tip-anim-box anim-gen">
          <div class="fl-demo-row">
            <span class="fl-chip c1"><b>Đ</b><i>ức</i></span>
            <span class="fl-chip c2"><b>t</b><i>in</i></span>
            <span class="fl-chip c3"><b>?</b><i>[tự điền]</i></span>
            <span class="fl-chip c4"><b>h</b><i>y</i></span>
            <span class="fl-chip c5"><b>v</b><i>ọng</i></span>
          </div>
          <div class="fl-caption">Tự giải mã chỗ trống tạo dấu ấn thần kinh sâu gấp đôi</div>
        </div>
      `
    },
    {
      id: 'elaborative-meditation',
      tag: 'deep',
      tagLabel: 'Khai phá trí nhớ',
      icon: '🕯️',
      title: 'Suy Ngẫm Sâu & Đặt Câu Hỏi (Elaborative Interrogation)',
      science: 'Tâm lý học nhận thức (Pressley et al.) · Gắn ý nghĩa để nhớ bền',
      summary:
        'Trí nhớ không hoạt động như chiếc máy ảnh chụp rời rạc mà như một mạng lưới liên kết. Khi bạn hỏi "Ai nói câu này? Trong bối cảnh nào? Tại sao lại dùng hình ảnh đó?", câu gốc được móc nối chặt vào hàng chục nút ký ức sẵn có.',
      steps: [
        'Mỗi khi học một câu gốc, hỏi 3 câu ngắn: (1) Bối cảnh lịch sử là gì? (2) Câu này bày tỏ điều gì về Đức Chúa Trời? (3) Áp dụng gì hôm nay?',
        'Đọc thêm phần Câu chuyện lịch sử nhân vật Kinh Thánh ngay bên dưới để gắn câu gốc vào cuộc đời có thật.'
      ],
      actionLabel: 'Tra bối cảnh trong Kinh Thánh',
      actionType: 'bible',
      animHtml: `
        <div class="tip-anim-box anim-elab">
          <div class="dual-nodes">
            <span class="dual-node">❓ Ai nói?</span>
            <span class="dual-plus">·</span>
            <span class="dual-node">📍 Hoàn cảnh nào?</span>
            <span class="dual-plus">·</span>
            <span class="dual-node">💡 Ý nghĩa gì?</span>
          </div>
          <div class="fl-caption">Hiểu sâu bối cảnh giúp câu gốc tự bật ra đúng lúc cần</div>
        </div>
      `
    },
    {
      id: 'interleaving',
      tag: 'deep',
      tagLabel: 'Khai phá trí nhớ',
      icon: '🔀',
      title: 'Ôn Tập Xen Kẽ (Interleaving Practice)',
      science: 'Rohrer & Taylor (2007) · Tránh nhầm lẫn địa chỉ giữa các câu',
      summary:
        'Thay vì chỉ ôn một chủ đề duy nhất suốt 30 phút (Blocked Practice), việc trộn xen kẽ 2–3 chủ đề hoặc chơi trò chơi đoán câu gốc giúp não rèn khả năng phân biệt rạch ròi từng địa chỉ mà không bị lẫn lộn.',
      steps: [
        'Sau khi thuộc 2–3 câu mới, vào tab Trò chơi chọn bộ "Tất cả câu gốc" để ôn xen kẽ.',
        'Kết hợp Thử thách 60 Giây mỗi cuối tuần để kiểm tra độ nhạy của trí nhớ dài hạn.'
      ],
      actionLabel: 'Vào Trò chơi ôn xen kẽ',
      actionType: 'game',
      animHtml: `
        <div class="tip-anim-box anim-interleave">
          <div class="dual-nodes">
            <span class="dual-node">Đức tin</span>
            <span class="dual-plus">⇄</span>
            <span class="dual-node">Bình an</span>
            <span class="dual-plus">⇄</span>
            <span class="dual-node">Yêu thương</span>
          </div>
          <div class="fl-caption">Trộn xen kẽ chủ đề giúp phân biệt sắc nét từng địa chỉ câu</div>
        </div>
      `
    }
  ];

  async function loadCharactersIndex(forceReload) {
    if (charactersLoaded && !forceReload) return;
    charactersError = '';
    try {
      const resp = await fetch(`/content/characters/index.json?t=${Date.now()}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      charactersIndex = Array.isArray(data.characters) ? data.characters : [];
      charactersLoaded = true;
    } catch (err) {
      charactersError = 'Không tải được thư mục content/characters/index.json.';
      charactersIndex = [];
    }
  }

  async function openCharacterDetail(charId) {
    const item = charactersIndex.find((c) => c.id === charId);
    if (!item) return;
    try {
      const resp = await fetch(`/content/characters/${item.file}?t=${Date.now()}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      activeCharacter = await resp.json();
      render();
      const panel = document.getElementById('char-reader-panel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (_) {
      ctx?.showToast?.('Không mở được tệp chi tiết nhân vật này.');
    }
  }

  function handleAction(actionType) {
    if (!ctx) return;
    if (actionType === 'review') {
      ctx.switchView('practice');
    } else if (actionType === 'bible') {
      ctx.switchView('bible');
    } else if (actionType === 'game') {
      ctx.switchView('game');
    } else if (actionType.startsWith('mode:')) {
      const mode = actionType.split(':')[1];
      ctx.switchView('practice');
      setTimeout(() => {
        const tab = document.querySelector(`.mode-tab[data-mode="${mode}"]`);
        if (tab) tab.click();
      }, 60);
    }
  }

  function renderCharacterReader(ch) {
    if (!ch) return '';
    return `
      <article class="char-reader-panel" id="char-reader-panel">
        <div class="char-reader-head">
          <div class="char-reader-art-wrap">
            <img src="${ctx.escapeHtml(ch.image)}" alt="${ctx.escapeHtml(ch.name)}" class="char-reader-art" />
            <figcaption class="char-art-credit">🖼️ ${ctx.escapeHtml(ch.artCredit || 'Tranh cổ điển Public Domain')}</figcaption>
          </div>
          <div class="char-reader-intro">
            <div class="char-reader-badges">
              <span class="char-badge-testament">${ctx.escapeHtml(ch.testament)}</span>
              <span class="char-badge-era">${ctx.escapeHtml(ch.era)}</span>
              <button type="button" class="btn btn-ghost btn-sm" id="char-close-reader" style="margin-left:auto;">✕ Đóng bài</button>
            </div>
            <h3>${ctx.escapeHtml(ch.name)}</h3>
            <p class="char-reader-subtitle">${ctx.escapeHtml(ch.title)}</p>
            <p class="char-reader-summary">${ctx.escapeHtml(ch.summary)}</p>
            <blockquote class="char-key-verse">
              <p>“${ctx.escapeHtml(ch.keyVerseText)}”</p>
              <footer>— ${ctx.escapeHtml(ch.keyVerseRef)} (Bản Truyền Thống 1925)</footer>
            </blockquote>
            <div class="char-refs-row">
              <span>Kinh Thánh xác minh:</span>
              ${(ch.scriptureRefs || []).map((r) => `<span class="char-ref-pill">${ctx.escapeHtml(r)}</span>`).join('')}
            </div>
          </div>
        </div>

        <div class="char-reader-body">
          <div class="char-timeline-col">
            <h4>📜 Dòng Thời Gian Lịch Sử</h4>
            <ol class="char-timeline-list">
              ${(ch.timeline || []).map((t) => `
                <li>
                  <strong>${ctx.escapeHtml(t.period)}</strong>
                  <p>${ctx.escapeHtml(t.detail)}</p>
                </li>
              `).join('')}
            </ol>
          </div>
          <div class="char-lessons-col">
            <h4>💡 Bài Học Suy Ngẫm &amp; Áp Dụng</h4>
            <ul class="char-lessons-list">
              ${(ch.lessons || []).map((l) => `<li>${ctx.escapeHtml(l)}</li>`).join('')}
            </ul>
            <div class="char-edit-hint">
              <strong>Tự chỉnh sửa bài viết này:</strong> Mở tệp <code>content\\characters\\${ctx.escapeHtml(ch.id)}.json</code> bằng Notepad để sửa nội dung hoặc thêm ghi chú riêng của bạn.
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function render() {
    const container = document.getElementById('view-tips');
    if (!container || !ctx) return;

    if (!charactersLoaded && !charactersError) {
      loadCharactersIndex(false).then(() => render());
    }

    const activeTip = TIPS.find((t) => t.id === activeTipId) || TIPS[0];
    const filteredChars = charFilter === 'all'
      ? charactersIndex
      : charactersIndex.filter((c) => c.testament === charFilter);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">Khai phá trí nhớ &amp; Lịch sử Kinh Thánh</h2>
          <p class="page-subtitle">Gom gọn 10 phương pháp khoa học giúp nhớ lâu cùng hồ sơ lịch sử các nhân vật Kinh Thánh được xác minh theo Bản 1925.</p>
        </div>
      </div>

      <!-- Công thức 5 phút mỗi ngày -->
      <div class="tips-routine-banner">
        <div class="tips-routine-head">
          <span class="tips-routine-title">Công thức 5 phút mỗi ngày (Áp dụng ngay)</span>
          <span class="tips-routine-note">Hiệu quả thực tế · Không áp lực</span>
        </div>
        <div class="tips-routine-steps">
          <div class="routine-pill"><b>Phút 1</b> Nghe đọc &amp; tách cụm ý</div>
          <div class="routine-arrow">→</div>
          <div class="routine-pill"><b>Phút 2–3</b> Ghép cụm &amp; Gõ chữ đầu</div>
          <div class="routine-arrow">→</div>
          <div class="routine-pill"><b>Phút 4</b> Lật thẻ tự nhẩm (Active Recall)</div>
          <div class="routine-arrow">→</div>
          <div class="routine-pill"><b>Tối (1p)</b> Nhẩm lại 1 lần trước khi ngủ</div>
        </div>
      </div>

      <!-- PHẦN 1: THƯ MỤC PHƯƠNG PHÁP KHAI PHÁ TRÍ NHỚ (HOVER MỞ MƯỢT) -->
      <section class="tips-section-block">
        <div class="tips-folder-dock ${folderPinned ? 'pinned' : ''}" id="tips-folder-dock">
          <div class="tips-folder-trigger" id="tips-folder-trigger" role="button" tabindex="0" aria-expanded="${folderPinned}">
            <div class="folder-icon-stack" aria-hidden="true">
              <span class="folder-tab-lip"></span>
              <span class="folder-body-ico">📂</span>
            </div>
            <div class="folder-trigger-meta">
              <div class="folder-kicker">THƯ MỤC KHOA HỌC TRÍ NHỚ · LIA CHUỘT ĐỂ CHỌN BÀI ĐỌC</div>
              <h3>Kho 10 Phương Pháp Khai Phá Trí Nhớ</h3>
              <p>Đang mở: <b>${ctx.escapeHtml(activeTip.title)}</b> — lia chuột vào thư mục này để bung danh sách 10 tài liệu chuyên sâu.</p>
            </div>
            <span class="folder-pill-count">${TIPS.length} tài liệu ▾</span>
          </div>

          <div class="tips-folder-drawer">
            <div class="tips-folder-grid">
              ${TIPS.map((tip, i) => `
                <button type="button" class="folder-file-item ${tip.id === activeTip.id ? 'active' : ''}" data-select-tip="${tip.id}">
                  <span class="ffi-num">${String(i + 1).padStart(2, '0')}</span>
                  <span class="ffi-ico">${tip.icon}</span>
                  <span class="ffi-text">
                    <strong>${ctx.escapeHtml(tip.title)}</strong>
                    <small>${ctx.escapeHtml(tip.tagLabel)} · ${ctx.escapeHtml(tip.science)}</small>
                  </span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Khung đọc chi tiết bài Mẹo nhớ đang chọn -->
        <article class="tip-reader-card">
          <div class="tip-reader-top">
            <span class="tip-tag">${ctx.escapeHtml(activeTip.tagLabel)}</span>
            <span class="tip-science">${ctx.escapeHtml(activeTip.science)}</span>
          </div>
          <div class="tip-reader-grid">
            <div class="tip-reader-visual">
              ${activeTip.animHtml}
            </div>
            <div class="tip-reader-content">
              <h3 class="tip-title">${activeTip.icon} ${ctx.escapeHtml(activeTip.title)}</h3>
              <p class="tip-summary">${ctx.escapeHtml(activeTip.summary)}</p>
              <ul class="tip-steps">
                ${activeTip.steps.map((st) => `<li>${ctx.escapeHtml(st)}</li>`).join('')}
              </ul>
              <div class="tip-card-foot">
                <button type="button" class="btn btn-primary btn-sm" data-tip-action="${activeTip.actionType}">
                  ${ctx.escapeHtml(activeTip.actionLabel)} →
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>

      <!-- PHẦN 2: CÂU CHUYỆN LỊCH SỬ CÁC NHÂN VẬT KINH THÁNH (THƯ MỤC RIÊNG CHỈNH SỬA ĐƯỢC) -->
      <section class="tips-section-block chars-section">
        <div class="chars-section-head">
          <div>
            <div class="folder-kicker">HỒ SƠ LỊCH SỬ XÁC MINH · TRANH CỔ ĐIỂN PUBLIC DOMAIN (KHÔNG DÙNG ẢNH AI)</div>
            <h3>Câu Chuyện Lịch Sử Các Nhân Vật Kinh Thánh</h3>
            <p class="chars-folder-note">
              Nội dung được tách riêng tại thư mục <code>content\\characters\\</code> để bạn có thể tự chỉnh sửa hoặc thêm nhân vật bất cứ lúc nào.
            </p>
          </div>
          <div class="chars-controls">
            <button type="button" class="chip ${charFilter === 'all' ? 'active' : ''}" data-char-filter="all">Tất cả (${charactersIndex.length})</button>
            <button type="button" class="chip ${charFilter === 'Cựu Ước' ? 'active' : ''}" data-char-filter="Cựu Ước">Cựu Ước</button>
            <button type="button" class="chip ${charFilter === 'Tân Ước' ? 'active' : ''}" data-char-filter="Tân Ước">Tân Ước</button>
            <button type="button" class="btn btn-ghost btn-sm" id="chars-reload-btn" title="Đọc lại các tệp JSON từ thư mục content/characters/">↻ Tải lại</button>
          </div>
        </div>

        ${charactersError ? `<div class="empty-state"><p>${ctx.escapeHtml(charactersError)}</p></div>` : ''}

        ${renderCharacterReader(activeCharacter)}

        <div class="chars-gallery-grid">
          ${filteredChars.map((ch) => `
            <article class="char-story-card ${activeCharacter && activeCharacter.id === ch.id ? 'active' : ''}" data-open-char="${ctx.escapeHtml(ch.id)}">
              <div class="char-card-thumb">
                <img src="${ctx.escapeHtml(ch.image)}" alt="${ctx.escapeHtml(ch.name)}" loading="lazy" />
                <span class="char-card-badge">${ctx.escapeHtml(ch.testament)}</span>
              </div>
              <div class="char-card-body">
                <div class="char-card-era">${ctx.escapeHtml(ch.era)}</div>
                <h4>${ctx.escapeHtml(ch.name)}</h4>
                <p class="char-card-role">${ctx.escapeHtml(ch.title)}</p>
                <p class="char-card-excerpt">${ctx.escapeHtml(ch.summary)}</p>
                <div class="char-card-foot">
                  <span class="char-card-credit">${ctx.escapeHtml(ch.artCredit)}</span>
                  <span class="char-read-cta">Đọc lịch sử →</span>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    `;

    // Wire events
    const trigger = document.getElementById('tips-folder-trigger');
    trigger?.addEventListener('click', () => {
      folderPinned = !folderPinned;
      document.getElementById('tips-folder-dock')?.classList.toggle('pinned', folderPinned);
      trigger.setAttribute('aria-expanded', String(folderPinned));
    });

    container.querySelectorAll('[data-select-tip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTipId = btn.dataset.selectTip;
        folderPinned = false;
        render();
      });
    });

    container.querySelectorAll('[data-tip-action]').forEach((btn) => {
      btn.addEventListener('click', () => handleAction(btn.dataset.tipAction));
    });

    container.querySelectorAll('[data-char-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        charFilter = btn.dataset.charFilter;
        render();
      });
    });

    document.getElementById('chars-reload-btn')?.addEventListener('click', async () => {
      await loadCharactersIndex(true);
      if (activeCharacter) {
        await openCharacterDetail(activeCharacter.id);
      } else {
        render();
      }
      ctx.showToast('Đã tải lại nội dung từ thư mục content\\characters\\!');
    });

    document.getElementById('char-close-reader')?.addEventListener('click', () => {
      activeCharacter = null;
      render();
    });

    container.querySelectorAll('[data-open-char]').forEach((card) => {
      card.addEventListener('click', () => openCharacterDetail(card.dataset.openChar));
    });
  }

  function init(appContext) {
    ctx = appContext;
  }

  LGK.memoryTips = {
    init,
    render
  };
})(window);
