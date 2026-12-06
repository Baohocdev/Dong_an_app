(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  const CARD_THEMES = [
    {
      id: 'navy-gold',
      name: 'Navy & Vàng',
      bg1: '#1F2A44',
      bg2: '#141B2D',
      border: '#C6A75E',
      text: '#F5EFE4',
      accent: '#C6A75E',
      muted: '#B8C2D6'
    },
    {
      id: 'warm-beige',
      name: 'Beige cổ điển',
      bg1: '#F6F1E7',
      bg2: '#E8DCC8',
      border: '#C6A75E',
      text: '#1F2A44',
      accent: '#9E7E3A',
      muted: '#5D667B'
    },
    {
      id: 'olive-peace',
      name: 'Xanh tĩnh lặng',
      bg1: '#233B31',
      bg2: '#172821',
      border: '#C6A75E',
      text: '#F5F2EB',
      accent: '#D8B480',
      muted: '#B5C5BC'
    },
    {
      id: 'ivory-gold',
      name: 'Ngà ánh vàng',
      bg1: '#FFFDF9',
      bg2: '#EFE4D1',
      border: '#C6A75E',
      text: '#1F2A44',
      accent: '#B39146',
      muted: '#697288'
    }
  ];

  // 20 ảnh nền người dùng thêm từ thư mục anhnen/
  const PHOTO_BACKGROUNDS = Array.from({ length: 20 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    return {
      id: `photo-${num}`,
      name: `Ảnh ${i + 1}`,
      src: `assets/card-bgs/bg-${num}.jpg`
    };
  });

  // 8 kiểu chữ hỗ trợ đầy đủ tiếng Việt
  const FONT_OPTIONS = [
    { id: 'Lora', label: 'Lora (Sách)', css: '"Lora", "Times New Roman", serif', weight: '600' },
    { id: 'Playfair Display', label: 'Playfair (Sang trọng)', css: '"Playfair Display", "Lora", "Times New Roman", serif', weight: '700' },
    { id: 'Merriweather', label: 'Merriweather (Trang nghiêm)', css: '"Merriweather", "Lora", "Times New Roman", serif', weight: '700' },
    { id: 'Cormorant Garamond', label: 'Cormorant (Thanh mảnh)', css: '"Cormorant Garamond", "Lora", "Times New Roman", serif', weight: '700' },
    { id: 'Be Vietnam Pro', label: 'Be Vietnam (Hiện đại)', css: '"Be Vietnam Pro", "Segoe UI", sans-serif', weight: '600' },
    { id: 'Montserrat', label: 'Montserrat (Sắc nét)', css: '"Montserrat", "Be Vietnam Pro", "Segoe UI", sans-serif', weight: '600' },
    { id: 'Dancing Script', label: 'Dancing Script (Viết tay)', css: '"Dancing Script", "Lora", cursive', weight: '700' },
    { id: 'Pacifico', label: 'Pacifico (Thư pháp)', css: '"Pacifico", "Lora", cursive', weight: '400' }
  ];

  // 8 Icon trang trí vẽ vector sắc nét trực tiếp lên Canvas
  const ICON_OPTIONS = [
    { id: 'cross', label: 'Thập tự' },
    { id: 'bible', label: 'Kinh Thánh' },
    { id: 'quote', label: 'Ngoặc kép' },
    { id: 'star', label: 'Ngôi sao' },
    { id: 'heart', label: 'Trái tim' },
    { id: 'leaf', label: 'Cành lá' },
    { id: 'crown', label: 'Vương miện' },
    { id: 'none', label: 'Không icon' }
  ];

  const TEXT_COLORS = [
    { id: '#FFFFFF', label: 'Trắng' },
    { id: '#F6F1E7', label: 'Kem ấm' },
    { id: '#EAD08A', label: 'Vàng kim' },
    { id: '#1F2A44', label: 'Navy đậm' }
  ];

  const imageCache = new Map();

  function loadImage(src) {
    if (imageCache.has(src)) {
      const cached = imageCache.get(src);
      if (cached.complete && cached.naturalWidth > 0) return Promise.resolve(cached);
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        imageCache.set(src, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.trim().split(/\s+/);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const testLine = current ? `${current} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = testLine;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawCoverImage(ctx, img, W, H) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const scale = Math.max(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function drawDecorationIcon(ctx, iconId, cx, cy, color) {
    if (!iconId || iconId === 'none') return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (iconId === 'cross') {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, 36);
      ctx.moveTo(-24, -10);
      ctx.lineTo(24, -10);
      ctx.stroke();
    } else if (iconId === 'bible') {
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(-22, 12, -42, 18);
      ctx.lineTo(-42, -18);
      ctx.quadraticCurveTo(-22, -24, 0, -12);
      ctx.quadraticCurveTo(22, -24, 42, -18);
      ctx.lineTo(42, 18);
      ctx.quadraticCurveTo(22, 12, 0, 22);
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 22);
      ctx.stroke();
    } else if (iconId === 'quote') {
      ctx.font = '700 112px "Lora", "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.globalAlpha = 0.85;
      ctx.fillText('“', 0, 44);
    } else if (iconId === 'star') {
      ctx.beginPath();
      const spikes = 4;
      const outerR = 34;
      const innerR = 11;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (iconId === 'heart') {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-40, 2, -38, -28, -18, -28);
      ctx.bezierCurveTo(-6, -28, 0, -16, 0, -10);
      ctx.bezierCurveTo(0, -16, 6, -28, 18, -28);
      ctx.bezierCurveTo(38, -28, 40, 2, 0, 26);
      ctx.stroke();
    } else if (iconId === 'leaf') {
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-34, 20);
      ctx.quadraticCurveTo(0, -4, 34, -22);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, 8);
      ctx.quadraticCurveTo(-24, -14, -4, -16);
      ctx.quadraticCurveTo(-4, 2, -16, 8);
      ctx.moveTo(6, -6);
      ctx.quadraticCurveTo(0, -26, 20, -26);
      ctx.quadraticCurveTo(18, -8, 6, -6);
      ctx.moveTo(10, -2);
      ctx.quadraticCurveTo(30, -6, 30, 14);
      ctx.quadraticCurveTo(12, 12, 10, -2);
      ctx.fill();
    } else if (iconId === 'crown') {
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-34, 20);
      ctx.lineTo(-40, -14);
      ctx.lineTo(-16, 2);
      ctx.lineTo(0, -24);
      ctx.lineTo(16, 2);
      ctx.lineTo(40, -14);
      ctx.lineTo(34, 20);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-34, 28);
      ctx.lineTo(34, 28);
      ctx.stroke();
    }

    ctx.restore();
  }

  async function renderVerseCard(canvas, verse, options) {
    if (!canvas || !verse) return;
    const opts = {
      bgType: 'photo', // 'photo' | 'theme'
      photoId: 'photo-01',
      themeId: 'navy-gold',
      fontFamily: 'Lora',
      fontSize: 44,
      align: 'center', // 'left' | 'center' | 'right'
      icon: 'cross',
      textColor: '#FFFFFF',
      overlayOpacity: 0.42,
      ...(options || {})
    };

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const isPhoto = opts.bgType === 'photo';
    const theme = CARD_THEMES.find((t) => t.id === opts.themeId) || CARD_THEMES[0];

    // 1. Background
    if (isPhoto) {
      const photo = PHOTO_BACKGROUNDS.find((p) => p.id === opts.photoId) || PHOTO_BACKGROUNDS[0];
      try {
        const img = await loadImage(photo.src);
        drawCoverImage(ctx, img, W, H);
      } catch (_) {
        ctx.fillStyle = '#1F2A44';
        ctx.fillRect(0, 0, W, H);
      }
      // Subtle dark/light readability veil
      const alpha = Math.max(0, Math.min(0.82, Number(opts.overlayOpacity)));
      const isDarkText = opts.textColor === '#1F2A44';
      ctx.fillStyle = isDarkText
        ? `rgba(250, 246, 238, ${alpha})`
        : `rgba(15, 22, 38, ${alpha})`;
      ctx.fillRect(0, 0, W, H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, theme.bg1);
      grad.addColorStop(1, theme.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    const textColor = isPhoto ? opts.textColor : theme.text;
    const accentColor = isPhoto
      ? (opts.textColor === '#1F2A44' ? '#9E7E3A' : '#E6C67A')
      : theme.accent;
    const borderColor = isPhoto
      ? (opts.textColor === '#1F2A44' ? 'rgba(31,42,68,0.35)' : 'rgba(230,198,122,0.55)')
      : theme.border;

    // 2. Refined Outer Frame
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(54, 54, W - 108, H - 108);
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(68, 68, W - 136, H - 136);
    ctx.globalAlpha = 1;

    // 3. Alignment coordinates
    const marginX = 128;
    const maxWidth = W - marginX * 2;
    let anchorX = W / 2;
    if (opts.align === 'left') anchorX = marginX;
    else if (opts.align === 'right') anchorX = W - marginX;

    // Soft drop shadow for legibility on photos
    const applyShadow = () => {
      if (isPhoto && opts.textColor !== '#1F2A44') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 3;
      } else {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
      }
    };

    // 4. Decoration Icon
    applyShadow();
    const iconX = opts.align === 'left' ? marginX + 28 : opts.align === 'right' ? W - marginX - 28 : W / 2;
    drawDecorationIcon(ctx, opts.icon, iconX, 186, accentColor);

    // 5. Verse Text
    const fontDef = FONT_OPTIONS.find((f) => f.id === opts.fontFamily) || FONT_OPTIONS[0];
    const fontSize = Math.max(26, Math.min(68, Number(opts.fontSize) || 44));
    ctx.font = `${fontDef.weight} ${fontSize}px ${fontDef.css}`;
    ctx.fillStyle = textColor;
    ctx.textAlign = opts.align;

    const lines = wrapLines(ctx, `“${verse.text}”`, maxWidth);
    const lineHeight = Math.round(fontSize * 1.54);
    const totalTextHeight = lines.length * lineHeight;

    let startY = Math.round((H - totalTextHeight) / 2) + 28;
    if (startY < 275) startY = 275;

    lines.forEach((line, i) => {
      ctx.fillText(line, anchorX, startY + i * lineHeight);
    });

    // 6. Divider + Reference
    const refY = Math.min(H - 165, startY + totalTextHeight + 54);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (opts.align === 'left') {
      ctx.moveTo(marginX, refY - 34);
      ctx.lineTo(marginX + 90, refY - 34);
    } else if (opts.align === 'right') {
      ctx.moveTo(W - marginX - 90, refY - 34);
      ctx.lineTo(W - marginX, refY - 34);
    } else {
      ctx.moveTo(W / 2 - 48, refY - 34);
      ctx.lineTo(W / 2 + 48, refY - 34);
    }
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.font = `700 34px "Lora", "Times New Roman", serif`;
    ctx.textAlign = opts.align;
    ctx.fillText(verse.reference, anchorX, refY + 12);

    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.78;
    ctx.font = '500 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText(verse.translation || 'Truyền Thống 1925', anchorX, refY + 50);

    // Watermark
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.65;
    ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('Seed', W / 2, H - 88);
    ctx.globalAlpha = 1;
  }

  LGK.verseCard = {
    CARD_THEMES,
    PHOTO_BACKGROUNDS,
    FONT_OPTIONS,
    ICON_OPTIONS,
    TEXT_COLORS,
    renderVerseCard
  };
})(window);
