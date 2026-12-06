import gzip
import json
from pathlib import Path
import requests


BOOK_NAMES_VI = [
    # 39 Cựu Ước
    "Sáng-thế Ký", "Xuất Ê-díp-tô Ký", "Lê-vi Ký", "Dân-số Ký", "Phục-truyền Luật-lệ Ký",
    "Giô-suê", "Các Quan Xét", "Ru-tơ", "1 Sa-mu-ên", "2 Sa-mu-ên",
    "1 Các Vua", "2 Các Vua", "1 Sử-ký", "2 Sử-ký", "Ê-xơ-ra",
    "Nê-hê-mi", "Ê-xơ-tê", "Gióp", "Thi Thiên", "Châm Ngôn",
    "Truyền Đạo", "Nhã Ca", "Ê-sai", "Giê-rê-mi", "Ca Thương",
    "Ê-xê-chi-ên", "Đa-ni-ên", "Ô-sê", "Giô-ên", "A-mốt",
    "Áp-đia", "Giô-na", "Mi-chê", "Na-hum", "Ha-ba-cúc",
    "Sô-phô-ni", "A-ghê", "Xa-cha-ri", "Ma-la-chi",
    # 27 Tân Ước
    "Ma-thi-ơ", "Mác", "Lu-ca", "Giăng", "Công-vụ Các Sứ-đồ",
    "Rô-ma", "1 Cô-rinh-tô", "2 Cô-rinh-tô", "Ga-la-ti", "Ê-phê-sô",
    "Phi-líp", "Cô-lô-se", "1 Tê-sa-lô-ni-ca", "2 Tê-sa-lô-ni-ca", "1 Ti-mô-thê",
    "2 Ti-mô-thê", "Tít", "Phi-lê-môn", "Hê-bơ-rơ", "Gia-cơ",
    "1 Phi-e-rơ", "2 Phi-e-rơ", "1 Giăng", "2 Giăng", "3 Giăng",
    "Giu-đe", "Khải-huyền",
]


def main():
    url = "https://api.getbible.net/v2/vietnamese.json"
    print("Downloading Vietnamese 1925 Bible...")
    r = requests.get(url, timeout=60)
    r.raise_for_status()
    raw = r.json()

    books_raw = raw["books"]
    assert len(books_raw) == 66, f"Expected 66 books, got {len(books_raw)}"

    compact_books = []
    index_books = []
    total_chapters = 0
    total_verses = 0

    for idx, b in enumerate(books_raw):
        name = BOOK_NAMES_VI[idx]
        testament = "OT" if idx < 39 else "NT"
        chapters = []
        for ch in b["chapters"]:
            verses = [v["text"].strip() for v in ch["verses"]]
            chapters.append(verses)
            total_chapters += 1
            total_verses += len(verses)

        compact_books.append({
            "id": idx,
            "name": name,
            "testament": testament,
            "chapters": chapters,
        })
        index_books.append({
            "id": idx,
            "name": name,
            "testament": testament,
            "chapterCount": len(chapters),
        })

    root = Path(__file__).parent
    out_gz = root / "assets" / "bible1925.json.gz"
    out_gz.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "translation": "Kinh Thánh Tiếng Việt — Bản Truyền Thống 1925",
        "books": compact_books,
    }
    raw_bytes = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    with gzip.open(out_gz, "wb", compresslevel=9) as f:
        f.write(raw_bytes)

    # Write lightweight index JS
    idx_js = root / "js" / "bibleIndex.js"
    idx_content = (
        "(function (global) {\n"
        "  'use strict';\n"
        "  const LGK = (global.LGK = global.LGK || {});\n"
        f"  LGK.bibleIndex = {json.dumps(index_books, ensure_ascii=False)};\n"
        "})(window);\n"
    )
    idx_js.write_text(idx_content, encoding="utf-8")

    print(f"Done! Books: 66, Chapters: {total_chapters}, Verses: {total_verses}")
    print(f"Gzipped DB: {out_gz} ({out_gz.stat().st_size // 1024} KB)")
    print("Sample John 3:16:", compact_books[42]["chapters"][2][15])


if __name__ == "__main__":
    main()
