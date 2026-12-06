import gzip
import json
import re
import unicodedata
from pathlib import Path


def norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return s.replace("đ", "d").replace("Đ", "d").lower()


# 15 original seed verses (keep IDs unchanged so existing user progress & audio MP3s stay 100% intact)
EXISTING_SEED = [
    ("seed-john-3-16", 42, 3, [16], "Tình yêu thương", "Trọng tâm của Phúc Âm: tình yêu vô điều kiện của Đức Chúa Trời dành cho nhân loại."),
    ("seed-phil-4-13", 49, 4, [13], "Khích lệ", "Sức mạnh thật đến từ sự nương cậy nơi Chúa trong cả lúc dư dật lẫn lúc thiếu thốn."),
    ("seed-phil-4-6-7", 49, 4, [6, 7], "Bình an", "Đổi nỗi lo âu thành lời cầu nguyện và lòng biết ơn để nhận lãnh sự bình an từ Chúa."),
    ("seed-psalm-23-1-2", 18, 23, [1, 2], "Bình an", "Lời khẳng định dịu dàng về sự chăm sóc, dẫn dắt và chu cấp đầy đủ của Chúa."),
    ("seed-rom-8-28", 44, 8, [28], "Đức tin", "Ngay cả trong thử thách khó hiểu, Chúa vẫn đang hành động vì ích lợi tốt lành cho con cái Ngài."),
    ("seed-prov-3-5-6", 19, 3, [5, 6], "Khôn ngoan", "Mời Chúa làm chủ trong mọi quyết định lớn nhỏ thay vì chỉ dựa vào sức riêng."),
    ("seed-josh-1-9", 5, 1, [9], "Khích lệ", "Can đảm không phải vì không có khó khăn, mà vì biết chắc Chúa luôn đồng hành."),
    ("seed-isa-41-10", 22, 41, [10], "Khích lệ", "Năm lời hứa nâng đỡ tuyệt vời khi lòng bất an hoặc mệt mỏi."),
    ("seed-jer-29-11", 23, 29, [11], "Đức tin", "Tương lai nằm trong bàn tay đầy yêu thương và chương trình bình an của Đức Chúa Trời."),
    ("seed-matt-11-28", 39, 11, [28], "Bình an", "Lời mời gọi dịu êm của Chúa Jêsus dành cho mọi tấm lòng đang mang gánh nặng."),
    ("seed-1cor-13-4-5", 45, 13, [4, 5], "Tình yêu thương", "Tiêu chuẩn sống động để soi lại cách mình đối xử với gia đình, anh em và người xung quanh."),
    ("seed-psalm-119-11", 18, 119, [11], "Lời Chúa", "Lý do sâu xa nhất của việc ghi nhớ Kinh Thánh: để Lời Chúa biến đổi và bảo vệ tấm lòng mình."),
    ("seed-james-1-5", 58, 1, [5], "Khôn ngoan", "Khi đứng trước ngã rẽ, hãy cầu xin sự khôn ngoan từ Chúa với lòng tin cậy."),
    ("seed-heb-11-1", 57, 11, [1], "Đức tin", "Định nghĩa nền tảng về đức tin trong đời sống bước đi theo Chúa."),
    ("seed-1thess-5-16-18", 51, 5, [16, 17, 18], "Biết ơn", "Ba thói quen thuộc linh giữ tâm hồn luôn tươi mới mỗi ngày: vui mừng, cầu nguyện, tạ ơn."),
]

# Curated keyword rules for each of the 7 topics, prioritizing spiritually rich books
PREFERRED_BOOKS = [
    18, 19, 22, 23, 39, 40, 41, 42, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 57, 58, 59, 60, 61, 4, 5, 15, 24, 34
]

TOPIC_RULES = {
    "Biết ơn": {
        "target": 43,
        "keywords": ["ta on", "cam ta", "ngoi khen", "chuc tung", "vui mung", "ca ngoi", "on lanh", "nhon tu"],
        "books": [18, 48, 49, 50, 51, 52, 57, 22, 12, 13, 41, 45, 46],
    },
    "Bình an": {
        "target": 43,
        "keywords": ["binh an", "yen nghi", "an nghi", "an ui", "binh tinh", "che cho", "an nap", "yen on", "vung an"],
        "books": [18, 22, 42, 44, 49, 50, 52, 39, 46, 23, 19, 3],
    },
    "Đức tin": {
        "target": 43,
        "keywords": ["duc tin", "tin cay", "trong cay", "vung tin", "tin noi", "tin ngai", "trung tin", "hy vong"],
        "books": [57, 44, 42, 40, 39, 47, 48, 58, 59, 18, 19, 22, 45, 46],
    },
    "Khích lệ": {
        "target": 43,
        "keywords": ["dung so", "cho so", "bo suc", "them suc", "vung long", "ben chi", "giup do", "nang do", "dac thang", "suc manh", "can dam"],
        "books": [18, 22, 5, 4, 44, 45, 46, 49, 54, 57, 58, 59, 42, 23],
    },
    "Khôn ngoan": {
        "target": 43,
        "keywords": ["khon ngoan", "thong sang", "tri thuc", "hieu biet", "kinh so duc gie-ho-va", "khuyen day", "sang suot", "su khon"],
        "books": [19, 58, 18, 20, 48, 50, 45, 22, 17, 44],
    },
    "Lời Chúa": {
        "target": 43,
        "keywords": ["loi chua", "loi ngai", "kinh thanh", "luat phap", "dieu ran", "dao chua", "loi duc chua troi", "su that", "chan ly", "suy gam"],
        "books": [18, 54, 57, 42, 58, 59, 22, 5, 4, 39, 41, 44, 50],
    },
    "Tình yêu thương": {
        "target": 42,
        "keywords": ["yeu thuong", "tinh yeu", "yeu men", "thuong xot", "nhan tu", "tha thu", "yeu ke", "long thuong"],
        "books": [61, 45, 42, 44, 48, 47, 50, 59, 18, 39, 41, 19, 22, 23],
    },
}


def make_slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", norm(text)).strip("-")


def main():
    root = Path(__file__).parent
    gz_path = root / "assets" / "bible1925.json.gz"
    with gzip.open(gz_path, "rt", encoding="utf-8") as f:
        bible = json.load(f)

    books = bible["books"]
    result = []
    used_keys = set()

    # 1. Add the 15 original seed verses first (exact 1925 text from DB)
    for vid, b_idx, ch_num, v_nums, topic, note in EXISTING_SEED:
        book = books[b_idx]
        ch_verses = book["chapters"][ch_num - 1]
        joined = " ".join(ch_verses[v - 1].strip() for v in v_nums)
        ref_v = f"{v_nums[0]}-{v_nums[-1]}" if len(v_nums) > 1 else str(v_nums[0])
        ref = f"{book['name']} {ch_num}:{ref_v}"
        for vn in v_nums:
            used_keys.add((b_idx, ch_num, vn))
        result.append({
            "id": vid,
            "reference": ref,
            "topic": topic,
            "translation": "Truyền Thống 1925",
            "text": joined,
            "notes": note,
            "isCore": True,
        })

    # 2. Extract 300 high-quality verses across the 7 topics from the 1925 Bible DB
    added_count = 0
    topic_counts = {t: 0 for t in TOPIC_RULES}

    for topic, rule in TOPIC_RULES.items():
        target = rule["target"]
        kws = rule["keywords"]
        book_order = rule["books"] + [b for b in PREFERRED_BOOKS if b not in rule["books"]]

        candidates = []
        for b_idx in book_order:
            book = books[b_idx]
            for ch_i, ch_verses in enumerate(book["chapters"]):
                ch_num = ch_i + 1
                for v_i, v_text in enumerate(ch_verses):
                    v_num = v_i + 1
                    if (b_idx, ch_num, v_num) in used_keys:
                        continue
                    t_clean = v_text.strip()
                    # Prefer concise, standalone, memorable verse length (42 to 215 chars)
                    if not (42 <= len(t_clean) <= 215):
                        continue
                    # Avoid awkward narrative fragments starting with "Ấy vậy, vua..." or lists of names
                    nt = norm(t_clean)
                    if any(bad in nt for bad in ["san-he-rip", "ne-bu-cat", "phi-li-tin", "a-si-ri", "chiem bao", "giet chet", "guom giao"]):
                        continue

                    score = 0
                    for kw in kws:
                        if kw in nt:
                            score += 3 if kw == kws[0] else 2
                    if score > 0:
                        # Slightly prefer verses from Psalms, Proverbs, Gospels, Epistles
                        if b_idx in rule["books"][:6]:
                            score += 2
                        candidates.append((score, b_idx, ch_num, v_num, book["name"], t_clean))

        # Sort by highest relevance score, keeping book diversity
        candidates.sort(key=lambda x: (-x[0], x[1], x[2], x[3]))

        per_chapter_cap = {}
        for score, b_idx, ch_num, v_num, b_name, t_clean in candidates:
            if topic_counts[topic] >= target:
                break
            if (b_idx, ch_num, v_num) in used_keys:
                continue
            # Spread across chapters so we don't pick 15 verses from the same single chapter
            ck = (b_idx, ch_num)
            if per_chapter_cap.get(ck, 0) >= 3:
                continue
            per_chapter_cap[ck] = per_chapter_cap.get(ck, 0) + 1
            used_keys.add((b_idx, ch_num, v_num))

            ref = f"{b_name} {ch_num}:{v_num}"
            vid = f"v1925-{b_idx}-{ch_num}-{v_num}"
            result.append({
                "id": vid,
                "reference": ref,
                "topic": topic,
                "translation": "Truyền Thống 1925",
                "text": t_clean,
                "notes": "",
                "isCore": False,
            })
            topic_counts[topic] += 1
            added_count += 1

    print(f"Total verses built: {len(result)} (15 core + {added_count} new)")
    for t, c in topic_counts.items():
        print(f"  - {t}: +{c} new")

    # Write js/seedData.js
    out_js = root / "js" / "seedData.js"
    js_lines = [
        "(function (global) {",
        "  'use strict';",
        "",
        "  const LGK = (global.LGK = global.LGK || {});",
        "",
        f"  const CATALOG = {json.dumps(result, ensure_ascii=False, separators=(',', ':'))};",
        "",
        "  function createSeedVerses() {",
        "    const today = LGK.srs.getLocalDateKey();",
        "    const nowIso = new Date().toISOString();",
        "    return CATALOG.map((item, idx) => ({",
        "      id: item.id,",
        "      reference: item.reference,",
        "      topic: item.topic,",
        "      translation: item.translation,",
        "      text: item.text,",
        "      notes: item.notes || '',",
        "      audioUrl: '',",
        "      stage: 'new',",
        "      easeFactor: 2.5,",
        "      intervalDays: 0,",
        "      repetitions: 0,",
        "      nextReviewDate: idx < 5 ? today : null,",
        "      lastReviewedAt: null,",
        "      createdAt: nowIso",
        "    }));",
        "  }",
        "",
        "  LGK.seedData = {",
        "    createSeedVerses",
        "  };",
        "})(window);",
        "",
    ]
    out_js.write_text("\n".join(js_lines), encoding="utf-8")
    print(f"Wrote {out_js} ({out_js.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
