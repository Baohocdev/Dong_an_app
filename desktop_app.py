import asyncio
import base64
import ctypes
import gzip
import hashlib
import http.server
import json
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

import webview

try:
    import edge_tts
except ImportError:
    edge_tts = None


APP_NAME = "Seed"
APP_TITLE = "Seed — Học Thuộc Câu Gốc & Đọc Kinh Thánh"
APP_ID = "DongAn.BibleMemory.Desktop.1"
APP_VERSION = "1.1.8"
# Dán link trực tiếp tới file version.json (ví dụ GitHub Releases raw URL) để bật tự động cập nhật online:
UPDATE_MANIFEST_URL = "https://github.com/Baohocdev/Dong_an_app/releases/latest/download/version.json"
REMOTE_NOTICE_URL = "https://raw.githubusercontent.com/Baohocdev/Dong_an_app/main/notice.json"

VOICE_MAP = {
    "female": "vi-VN-HoaiMyNeural",
    "male": "vi-VN-NamMinhNeural",
}


def get_resource_dir() -> Path:
    """Return directory containing web assets (works in dev & PyInstaller bundle)."""
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent


def get_data_dir() -> Path:
    """Return persistent user data folder (Windows %APPDATA%, macOS Application Support)."""
    if sys.platform == "darwin":
        base = Path.home() / "Library" / "Application Support" / "Seed"
    else:
        appdata = os.environ.get("APPDATA")
        if appdata:
            base = Path(appdata) / "LongGhiKhac"
        else:
            base = Path.home() / ".long-ghi-khac"
    base.mkdir(parents=True, exist_ok=True)
    return base


def get_user_audio_dir(data_dir: Path) -> Path:
    audio_dir = data_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    return audio_dir


def prepare_vietnamese_speech(reference: str, text: str) -> str:
    ref_clean = re.sub(r"(\d+):(\d+)\s*[-–]\s*(\d+)", r"chương \1, câu \2 đến câu \3", reference or "")
    ref_clean = re.sub(r"(\d+):(\d+)", r"chương \1, câu \2", ref_clean)

    body = text or ""
    replacements = {
        "Đức Chúa Jêsus Christ": "Đức Chúa Giê-xu Cơ-đốc",
        "Jêsus Christ": "Giê-xu Cơ-đốc",
        "Jêsus": "Giê-xu",
        "Christ": "Cơ-đốc",
    }
    for old, new in replacements.items():
        body = body.replace(old, new)

    return f"{ref_clean}. {body}".strip()


ALLOWED_AUDIO_EXTS = {".mp3", ".wav", ".m4a", ".ogg", ".flac"}
MAX_AUDIO_BYTES = 25 * 1024 * 1024       # 25 MB
MAX_DATA_BYTES = 15 * 1024 * 1024        # 15 MB
MAX_PNG_BYTES = 20 * 1024 * 1024         # 20 MB
MAX_UPDATE_BYTES = 150 * 1024 * 1024     # 150 MB
PNG_MAGIC = b"\x89PNG\r\n\x1a\n"
SHA256_RE = re.compile(r"^[a-f0-9]{64}$")


def make_handler(resource_dir: Path, user_audio_dir: Path, expected_port_box: list, admin_mode: bool = False):
    res_root = resource_dir.resolve()
    audio_root = user_audio_dir.resolve()

    class AppHTTPHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(res_root), **kwargs)

        def list_directory(self, path):
            self.send_error(403, "Forbidden")
            return None

        def _is_host_allowed(self) -> bool:
            host = (self.headers.get("Host") or "").strip().lower()
            port = expected_port_box[0] if expected_port_box else None
            if not port:
                return host.startswith("127.0.0.1")
            return host == f"127.0.0.1:{port}"

        def _is_path_allowed(self, raw_path: str) -> bool:
            parsed = urllib.parse.unquote(urllib.parse.urlsplit(raw_path).path)
            if ".." in parsed or "\\" in parsed or "\x00" in parsed:
                return False
            if parsed in ("/", "/index.html", "/styles.css"):
                return True
            if parsed.startswith("/css/") and parsed.endswith(".css") and parsed.count("/") == 2:
                return True
            if parsed.startswith("/js/") and parsed.endswith(".js") and parsed.count("/") in (2, 3):
                return True
            if parsed.startswith("/assets/"):
                ext = Path(parsed).suffix.lower()
                return ext in {".png", ".jpg", ".jpeg", ".ico", ".svg", ".webp", ".mp3", ".wav", ".ogg", ".m4a", ".woff2"}
            if parsed.startswith("/content/"):
                ext = Path(parsed).suffix.lower()
                return ext in {".json", ".txt", ".md", ".jpg", ".jpeg", ".png", ".webp"}
            if parsed.startswith("/user-audio/") and parsed.count("/") == 2:
                ext = Path(parsed).suffix.lower()
                return ext in ALLOWED_AUDIO_EXTS
            if admin_mode and parsed == "/admin_tools/adminPanel.js":
                return True
            return False

        def do_GET(self):
            if not self._is_host_allowed():
                self.send_error(403, "Invalid Host")
                return
            if not self._is_path_allowed(self.path):
                self.send_error(403, "Forbidden")
                return
            range_header = self.headers.get("Range")
            if range_header and range_header.startswith("bytes="):
                self._serve_byte_range(range_header)
                return
            super().do_GET()

        def _serve_byte_range(self, range_header: str):
            fpath = Path(self.translate_path(self.path))
            if not fpath.is_file():
                self.send_error(404, "File not found")
                return
            file_size = fpath.stat().st_size
            m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
            if not m:
                super().do_GET()
                return
            start_s, end_s = m.group(1), m.group(2)
            if start_s == "" and end_s == "":
                super().do_GET()
                return
            if start_s == "":
                length = int(end_s)
                start = max(0, file_size - length)
                end = file_size - 1
            else:
                start = int(start_s)
                end = int(end_s) if end_s else file_size - 1
            if start >= file_size or end < start:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{file_size}")
                self.end_headers()
                return
            end = min(end, file_size - 1)
            chunk_len = end - start + 1
            ctype = self.guess_type(str(fpath))
            self.send_response(206)
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
            self.send_header("Content-Length", str(chunk_len))
            self.end_headers()
            try:
                with open(fpath, "rb") as f:
                    f.seek(start)
                    remaining = chunk_len
                    while remaining > 0:
                        data = f.read(min(65536, remaining))
                        if not data:
                            break
                        self.wfile.write(data)
                        remaining -= len(data)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass

        def send_head(self):
            f = super().send_head()
            return f

        def end_headers(self):
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Cache-Control", "no-store")
            http.server.SimpleHTTPRequestHandler.end_headers(self)

        def do_HEAD(self):
            if not self._is_host_allowed() or not self._is_path_allowed(self.path):
                self.send_error(403, "Forbidden")
                return
            super().do_HEAD()

        def translate_path(self, path):
            parsed = urllib.parse.unquote(urllib.parse.urlsplit(path).path)
            if parsed.startswith("/user-audio/"):
                safe_name = Path(parsed[len("/user-audio/"):]).name
                target = (audio_root / safe_name).resolve()
                if target.parent != audio_root:
                    return str(audio_root / "__denied__")
                return str(target)
            if parsed.startswith("/content/"):
                rel_content = parsed[len("/content/"):].lstrip("/")
                exe_dir = Path(sys.executable).resolve().parent if getattr(sys, "frozen", False) else res_root
                ext_content_root = (exe_dir / "content").resolve()
                ext_target = (ext_content_root / rel_content).resolve()
                try:
                    ext_target.relative_to(ext_content_root)
                    if ext_target.is_file():
                        return str(ext_target)
                except ValueError:
                    pass
            translated = Path(super().translate_path(path)).resolve()
            try:
                translated.relative_to(res_root)
            except ValueError:
                return str(res_root / "__denied__")
            return str(translated)

        def log_message(self, format, *args):
            pass

    return AppHTTPHandler


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_local_server(resource_dir: Path, user_audio_dir: Path, admin_mode: bool = False):
    port_box = [None]
    handler = make_handler(resource_dir, user_audio_dir, port_box, admin_mode=admin_mode)
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    port_box[0] = port
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


class DesktopBridge:
    def __init__(self, data_dir: Path, user_audio_dir: Path, resource_dir: Path, admin_mode: bool = False):
        self._data_dir = data_dir
        self._admin_mode = bool(admin_mode and not getattr(sys, "frozen", False))
        self._data_file = data_dir / ("data_admin.json" if self._admin_mode else "data.json")
        self._audio_dir = user_audio_dir
        self._resource_dir = resource_dir
        self._bible_cache = None
        self._verified_update = None
        self._update_progress = {"phase": "idle", "downloaded": 0, "total": 0, "percent": 0, "error": ""}

    def _ensure_bible(self):
        if self._bible_cache is not None:
            return self._bible_cache
        gz_path = self._resource_dir / "assets" / "bible1925.json.gz"
        if not gz_path.exists():
            return None
        with gzip.open(gz_path, "rt", encoding="utf-8") as f:
            self._bible_cache = json.load(f)
        return self._bible_cache

    def get_bible_chapter(self, book_id: int, chapter_num: int):
        bible = self._ensure_bible()
        if not bible:
            return {"ok": False, "error": "Không tìm thấy dữ liệu Kinh Thánh 1925."}
        books = bible.get("books", [])
        if book_id < 0 or book_id >= len(books):
            return {"ok": False, "error": "Sách không hợp lệ."}
        book = books[book_id]
        chapters = book["chapters"]
        ch_idx = max(0, min(len(chapters) - 1, int(chapter_num) - 1))
        return {
            "ok": True,
            "bookId": book_id,
            "bookName": book["name"],
            "testament": book["testament"],
            "chapter": ch_idx + 1,
            "chapterCount": len(chapters),
            "verses": chapters[ch_idx],
        }

    def search_bible(self, query: str, limit: int = 30):
        bible = self._ensure_bible()
        if not bible or not query or len(query.strip()) < 2:
            return {"ok": True, "results": []}

        def _norm(s: str) -> str:
            s = unicodedata.normalize("NFD", s)
            s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
            return s.replace("đ", "d").replace("Đ", "d").lower()

        needle = _norm(query.strip())
        results = []
        for book in bible.get("books", []):
            for ch_idx, verses in enumerate(book["chapters"]):
                for v_idx, v_text in enumerate(verses):
                    if needle in _norm(v_text):
                        results.append({
                            "bookId": book["id"],
                            "bookName": book["name"],
                            "chapter": ch_idx + 1,
                            "verse": v_idx + 1,
                            "text": v_text,
                        })
                        if len(results) >= limit:
                            return {"ok": True, "results": results}
        return {"ok": True, "results": results}

    def get_bible_verses_by_keys(self, keys):
        bible = self._ensure_bible()
        if not bible or not isinstance(keys, list):
            return {"ok": True, "items": []}
        books = bible.get("books", [])
        parsed = []
        for raw_key in keys:
            if not isinstance(raw_key, str):
                continue
            parts = raw_key.split(":")
            if len(parts) != 3:
                continue
            try:
                b_id = int(parts[0])
                ch = int(parts[1])
                v_num = int(parts[2])
            except ValueError:
                continue
            if 0 <= b_id < len(books):
                book = books[b_id]
                chapters = book.get("chapters", [])
                if 1 <= ch <= len(chapters):
                    verses = chapters[ch - 1]
                    if 1 <= v_num <= len(verses):
                        parsed.append((b_id, ch, v_num, raw_key, book["name"], verses[v_num - 1]))
        parsed.sort(key=lambda item: (item[0], item[1], item[2]))
        items = [
            {
                "key": key,
                "bookId": b_id,
                "bookName": b_name,
                "chapter": ch,
                "verse": v_num,
                "text": text,
            }
            for (b_id, ch, v_num, key, b_name, text) in parsed
        ]
        return {"ok": True, "items": items}

    def quick_lookup_verses(self, requests):
        bible = self._ensure_bible()
        if not bible or not isinstance(requests, list):
            return {"ok": True, "items": []}
        books = bible.get("books", [])
        items = []
        for req in requests[:12]:
            if not isinstance(req, dict):
                continue
            try:
                b_id = int(req.get("bookId", -1))
                ch = int(req.get("chapter", 1))
                v_start = req.get("verseStart")
                v_end = req.get("verseEnd")
            except (TypeError, ValueError):
                continue
            if not (0 <= b_id < len(books)):
                continue
            book = books[b_id]
            chapters = book.get("chapters", [])
            if not (1 <= ch <= len(chapters)):
                continue
            verses = chapters[ch - 1]
            v_count = len(verses)
            if v_start is None:
                preview = " ".join(verses[:2])
                items.append({
                    "bookId": b_id,
                    "bookName": book["name"],
                    "chapter": ch,
                    "verseStart": 1,
                    "verseEnd": 1,
                    "isChapterOnly": True,
                    "verseCount": v_count,
                    "reference": f"{book['name']} {ch}",
                    "text": preview,
                })
            else:
                vs = max(1, min(v_count, int(v_start)))
                ve = max(vs, min(v_count, int(v_end))) if v_end is not None else vs
                joined = " ".join(verses[vs - 1 : ve])
                ref = f"{book['name']} {ch}:{vs}" if vs == ve else f"{book['name']} {ch}:{vs}-{ve}"
                items.append({
                    "bookId": b_id,
                    "bookName": book["name"],
                    "chapter": ch,
                    "verseStart": vs,
                    "verseEnd": ve,
                    "isChapterOnly": False,
                    "verseCount": v_count,
                    "reference": ref,
                    "text": joined,
                })
        return {"ok": True, "items": items}

    def load_data(self):
        try:
            if self._data_file.exists():
                return self._data_file.read_text(encoding="utf-8")
            vault_file = self._data_dir / ".seed_personal_vault.json"
            if vault_file.exists():
                content = vault_file.read_text(encoding="utf-8")
                if content:
                    self._data_file.write_text(content, encoding="utf-8")
                    return content
            return None
        except Exception as exc:
            return json.dumps({"__error": str(exc)})

    def save_data(self, json_str: str):
        try:
            if not isinstance(json_str, str):
                return False
            raw_bytes = json_str.encode("utf-8")
            if len(raw_bytes) > MAX_DATA_BYTES:
                return False
            parsed = json.loads(json_str)
            if not isinstance(parsed, dict) or not isinstance(parsed.get("verses"), list):
                return False
            tmp_file = self._data_file.with_suffix(".tmp")
            tmp_file.write_bytes(raw_bytes)
            tmp_file.replace(self._data_file)
            return True
        except Exception:
            return False

    def export_json(self, default_name: str, json_str: str):
        win = webview.active_window()
        if not win:
            return {"saved": False}
        try:
            if not isinstance(json_str, str) or len(json_str.encode("utf-8")) > MAX_DATA_BYTES:
                return {"saved": False, "error": "Dữ liệu sao lưu quá lớn hoặc không hợp lệ."}
            json.loads(json_str)
        except Exception:
            return {"saved": False, "error": "Nội dung JSON không hợp lệ."}
        safe_default = Path(default_name or "dong-an-backup.json").name
        result = win.create_file_dialog(
            webview.FileDialog.SAVE,
            directory=str(Path.home() / "Downloads"),
            save_filename=safe_default,
            file_types=("Tệp sao lưu JSON (*.json)", "Tất cả tệp (*.*)"),
        )
        target = result[0] if isinstance(result, (list, tuple)) and result else result
        if not target:
            return {"saved": False, "cancelled": True}
        Path(target).write_text(json_str, encoding="utf-8")
        return {"saved": True, "path": str(target)}

    def save_png_data_url(self, default_name: str, data_url: str):
        win = webview.active_window()
        if not win:
            return {"saved": False}
        if not isinstance(data_url, str) or not data_url.startswith("data:image/png;base64,"):
            return {"saved": False, "error": "Định dạng ảnh PNG không hợp lệ."}
        try:
            _, b64_data = data_url.split(",", 1)
            raw_png = base64.b64decode(b64_data, validate=True)
            if len(raw_png) > MAX_PNG_BYTES or not raw_png.startswith(PNG_MAGIC):
                return {"saved": False, "error": "Tệp ảnh không đúng định dạng PNG hợp lệ."}
        except Exception:
            return {"saved": False, "error": "Không giải mã được dữ liệu ảnh PNG."}
        safe_default = Path(default_name or "cau-goc.png").name
        result = win.create_file_dialog(
            webview.FileDialog.SAVE,
            directory=str(Path.home() / "Pictures"),
            save_filename=safe_default,
            file_types=("Ảnh PNG (*.png)",),
        )
        target = result[0] if isinstance(result, (list, tuple)) and result else result
        if not target:
            return {"saved": False, "cancelled": True}
        Path(target).write_bytes(raw_png)
        return {"saved": True, "path": str(target)}

    def pick_audio_file(self):
        win = webview.active_window()
        if not win:
            return {"ok": False}
        result = win.create_file_dialog(
            webview.FileDialog.OPEN,
            directory=str(Path.home() / "Downloads"),
            allow_multiple=False,
            file_types=("Tệp âm thanh (*.mp3;*.wav;*.m4a;*.ogg;*.flac)",),
        )
        selected = result[0] if isinstance(result, (list, tuple)) and result else result
        if not selected:
            return {"ok": False, "cancelled": True}
        src = Path(selected)
        ext = src.suffix.lower()
        if ext not in ALLOWED_AUDIO_EXTS:
            return {"ok": False, "error": "Chỉ hỗ trợ tệp âm thanh MP3, WAV, M4A hoặc OGG."}
        if not src.exists() or src.stat().st_size > MAX_AUDIO_BYTES:
            return {"ok": False, "error": "Tệp âm thanh vượt quá giới hạn 25 MB."}
        dest_name = f"custom-{int(time.time() * 1000)}{ext}"
        dest = self._audio_dir / dest_name
        shutil.copy2(src, dest)
        return {"ok": True, "url": f"/user-audio/{dest_name}", "name": src.name}

    def synthesize_verse_audio(self, verse_id: str, reference: str, text: str, voice_gender: str = "female"):
        if edge_tts is None:
            return {"ok": False, "error": "edge-tts chưa được cài đặt."}
        voice = VOICE_MAP.get(voice_gender, VOICE_MAP["female"])
        spoken = prepare_vietnamese_speech(reference, text)
        digest = hashlib.sha1(f"{voice}|{spoken}".encode("utf-8")).hexdigest()[:14]
        filename = f"tts-{digest}.mp3"
        target = self._audio_dir / filename

        if target.exists() and target.stat().st_size > 2000:
            return {"ok": True, "url": f"/user-audio/{filename}", "cached": True}

        async def _run():
            comm = edge_tts.Communicate(spoken, voice=voice, rate="-6%")
            await comm.save(str(target))

        try:
            asyncio.run(_run())
            if target.exists() and target.stat().st_size > 2000:
                return {"ok": True, "url": f"/user-audio/{filename}", "cached": False}
            return {"ok": False, "error": "Không tạo được tệp âm thanh."}
        except Exception as exc:
            return {"ok": False, "error": str(exc)}

    def get_data_path(self):
        return str(self._data_file)

    def list_ambient_music(self):
        music_dir = self._resource_dir / "assets" / "music"
        tracks = []
        if music_dir.exists():
            for p in sorted(music_dir.iterdir()):
                if p.is_file() and p.suffix.lower() in ALLOWED_AUDIO_EXTS:
                    label = p.stem.replace("-", " ").replace("_", " ").strip()
                    if p.name in ("peace-soaking-worship.mp3", "peace_soaking_worship.ogg"):
                        label = "PEACE — Nhạc Tĩnh Nguyện Sâu Lắng"
                    elif p.name == "whois_emotional_piano.ogg":
                        label = "World's Most Emotional Piano — Giovanni Puocci"
                    elif p.name == "ascensus_christi.ogg":
                        label = "Ascensus Christi — Paul Cardall"
                    elif p.name == "the_last_butterfly.ogg":
                        label = "The Last Butterfly — Piano & Violin"
                    tracks.append({
                        "id": p.name,
                        "title": label,
                        "url": f"/assets/music/{urllib.parse.quote(p.name)}",
                    })
        return {"ok": True, "tracks": tracks}

    def get_app_info(self):
        return {
            "name": APP_NAME,
            "version": APP_VERSION,
            "updateConfigured": bool(UPDATE_MANIFEST_URL.strip()),
            "dataPath": str(self._data_file),
            "frozen": bool(getattr(sys, "frozen", False)),
            "isAdmin": bool(self._admin_mode),
        }

    def fetch_remote_notice(self):
        """Đọc thông báo từ xa (chỉ chủ kho Baohocdev mới có quyền cập nhật notice.json)."""
        url = (REMOTE_NOTICE_URL or "").strip()
        if not url.startswith("https://"):
            return {"ok": False, "notice": None}
        try:
            bust = int(time.time() // 60)
            req = urllib.request.Request(
                f"{url}?t={bust}",
                headers={"User-Agent": f"DongAn/{APP_VERSION}", "Cache-Control": "no-cache"},
            )
            with urllib.request.urlopen(req, timeout=6) as resp:
                raw = resp.read(32768)
                data = json.loads(raw.decode("utf-8-sig"))
            if not isinstance(data, dict) or not data.get("active"):
                return {"ok": True, "notice": None}
            notice = {
                "id": str(data.get("id", "")).strip()[:80],
                "active": True,
                "badge": str(data.get("badge", "💌 Lời nhắn từ Seed")).strip()[:60],
                "title": str(data.get("title", "")).strip()[:140],
                "message": str(data.get("message", "")).strip()[:1200],
                "actionLabel": str(data.get("actionLabel", "")).strip()[:60],
                "actionView": str(data.get("actionView", "")).strip()[:32],
                "date": str(data.get("date", "")).strip()[:32],
                "expiresAt": str(data.get("expiresAt", "")).strip()[:32],
            }
            if not notice["id"] or not notice["message"]:
                return {"ok": True, "notice": None}
            return {"ok": True, "notice": notice}
        except Exception:
            return {"ok": False, "notice": None}

    def check_for_updates(self, _unused: str = ""):
        manifest_url = (UPDATE_MANIFEST_URL or "").strip()
        if not manifest_url:
            return {
                "ok": False,
                "notConfigured": True,
                "currentVersion": APP_VERSION,
                "message": "Chưa cấu hình máy chủ cập nhật online. Để cập nhật bản mới, chỉ cần mở trực tiếp tệp CaiDat_DongAn mới — dữ liệu cũ sẽ được giữ nguyên 100%.",
            }
        if not manifest_url.startswith("https://"):
            return {
                "ok": False,
                "currentVersion": APP_VERSION,
                "message": "Đường dẫn máy chủ cập nhật bắt buộc phải dùng HTTPS an toàn.",
            }

        def _semver_tuple(v: str):
            nums = [int(p) for p in re.findall(r"\d+", str(v or "0"))]
            while len(nums) < 3:
                nums.append(0)
            return tuple(nums[:3])

        try:
            req = urllib.request.Request(
                manifest_url,
                headers={"User-Agent": f"DongAn/{APP_VERSION}"},
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                raw = resp.read(65536)
                payload = json.loads(raw.decode("utf-8-sig"))
            latest = str(payload.get("version", "")).strip()
            download_url = str(payload.get("download_url", "")).strip()
            notes = str(payload.get("notes", "")).strip()[:600]
            sha256 = str(payload.get("sha256", "")).strip().lower()

            valid_pkg = download_url.startswith("https://") and bool(SHA256_RE.match(sha256))
            has_update = bool(latest and _semver_tuple(latest) > _semver_tuple(APP_VERSION) and valid_pkg)
            if has_update:
                self._verified_update = {
                    "version": latest,
                    "downloadUrl": download_url,
                    "sha256": sha256,
                }
            else:
                self._verified_update = None

            return {
                "ok": True,
                "hasUpdate": has_update,
                "currentVersion": APP_VERSION,
                "latestVersion": latest or APP_VERSION,
                "notes": notes,
                "downloadUrl": download_url if has_update else "",
                "sha256": sha256 if has_update else "",
            }
        except Exception as exc:
            self._verified_update = None
            return {
                "ok": False,
                "currentVersion": APP_VERSION,
                "message": f"Không kiểm tra được cập nhật lúc này ({exc}).",
            }

    def get_update_progress(self):
        return dict(self._update_progress)

    def open_update_in_browser(self):
        verified = self._verified_update
        url = verified["downloadUrl"] if verified else "https://github.com/Baohocdev/Dong_an_app/releases/latest"
        if not url.startswith("https://github.com/Baohocdev/Dong_an_app/"):
            return {"ok": False, "error": "Đường dẫn tải không hợp lệ."}
        try:
            import webbrowser
            webbrowser.open(url)
            return {"ok": True}
        except Exception as exc:
            return {"ok": False, "error": f"Không mở được trình duyệt: {exc}"}

    def download_and_install_update(self, download_url: str = "", expected_sha256: str = ""):
        if sys.platform == "darwin":
            return self.open_update_in_browser()
        verified = self._verified_update
        if not verified:
            return {"ok": False, "error": "Chưa có bản cập nhật hợp lệ được xác thực."}
        if self._update_progress.get("phase") in ("downloading", "verifying", "installing"):
            return {"ok": True, "started": True}
        url = verified["downloadUrl"]
        sha_expected = verified["sha256"]
        if not url.startswith("https://") or not SHA256_RE.match(sha_expected):
            return {"ok": False, "error": "Bản cập nhật không đạt yêu cầu bảo mật (HTTPS + SHA-256)."}
        if download_url and download_url.strip() != url:
            return {"ok": False, "error": "Đường dẫn tải cập nhật không khớp với manifest đã xác thực."}

        self._update_progress = {"phase": "downloading", "downloaded": 0, "total": 0, "percent": 0, "error": ""}

        def _worker():
            try:
                tmp_dir = Path(tempfile.gettempdir()) / "DongAnUpdate"
                tmp_dir.mkdir(parents=True, exist_ok=True)
                installer_path = tmp_dir / "CaiDat_DongAn_Update.exe"

                req = urllib.request.Request(url, headers={"User-Agent": f"DongAn/{APP_VERSION}"})
                hasher = hashlib.sha256()
                total_read = 0
                with urllib.request.urlopen(req, timeout=180) as resp, open(installer_path, "wb") as out:
                    try:
                        content_len = int(resp.headers.get("Content-Length") or 0)
                    except (TypeError, ValueError):
                        content_len = 0
                    self._update_progress["total"] = content_len
                    while True:
                        chunk = resp.read(65536)
                        if not chunk:
                            break
                        total_read += len(chunk)
                        if total_read > MAX_UPDATE_BYTES:
                            raise ValueError("Tệp cập nhật vượt quá kích thước an toàn cho phép.")
                        out.write(chunk)
                        hasher.update(chunk)
                        pct = int(min(99, round((total_read / content_len) * 100))) if content_len > 0 else 0
                        self._update_progress["downloaded"] = total_read
                        self._update_progress["percent"] = pct

                self._update_progress["phase"] = "verifying"
                self._update_progress["percent"] = 100
                if hasher.hexdigest().lower() != sha_expected:
                    installer_path.unlink(missing_ok=True)
                    self._update_progress["phase"] = "error"
                    self._update_progress["error"] = "Tệp cập nhật bị lỗi kiểm tra toàn vẹn (SHA-256). Hãy thử tải qua trình duyệt."
                    return

                self._update_progress["phase"] = "installing"
                creation_flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
                subprocess.Popen(
                    [str(installer_path), "--silent-update"],
                    cwd=str(tmp_dir),
                    stdin=subprocess.DEVNULL,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    creationflags=creation_flags,
                    close_fds=True,
                )

                time.sleep(0.8)
                win = webview.active_window()
                if win:
                    win.destroy()
                os._exit(0)
            except Exception as exc:
                self._update_progress["phase"] = "error"
                self._update_progress["error"] = f"Không tải được bản cập nhật ({exc}). Bạn có thể bấm 'Tải qua trình duyệt'."

        threading.Thread(target=_worker, daemon=True).start()
        return {"ok": True, "started": True}

    def self_uninstall_preserve_data(self, clean_state_json: str = ""):
        """Preserve personal record in hidden vault, wipe app install + cache + downloaded installers/zips."""
        try:
            vault_file = self._data_dir / ".seed_personal_vault.json"
            payload = clean_state_json.strip() if isinstance(clean_state_json, str) else ""
            if not payload and self._data_file.exists():
                payload = self._data_file.read_text(encoding="utf-8")
            if payload and len(payload.encode("utf-8")) <= MAX_DATA_BYTES:
                if sys.platform == "win32" and vault_file.exists():
                    try:
                        ctypes.windll.kernel32.SetFileAttributesW(str(vault_file), 0x80)  # FILE_ATTRIBUTE_NORMAL before overwrite
                    except Exception:
                        pass
                vault_file.write_text(payload, encoding="utf-8")
                if sys.platform == "win32":
                    try:
                        ctypes.windll.kernel32.SetFileAttributesW(str(vault_file), 0x02)  # FILE_ATTRIBUTE_HIDDEN
                    except Exception:
                        pass
        except Exception:
            pass
        try:
            if self._data_file.exists():
                self._data_file.unlink(missing_ok=True)
        except Exception:
            pass

        def _cleanup_and_exit():
            time.sleep(0.5)
            try:
                if getattr(sys, "frozen", False):
                    exe_path = Path(sys.executable).resolve()
                    if sys.platform == "win32":
                        install_dir = exe_path.parent
                        local_app = Path(os.environ.get("LOCALAPPDATA", "")).resolve()
                        if local_app.exists() and str(install_dir).lower().startswith(str(local_app).lower()):
                            pid = os.getpid()
                            ps_file = Path(tempfile.gettempdir()) / f"seed_cleanup_{pid}.ps1"
                            install_str = str(install_dir).replace("'", "''")
                            origin_line = ""
                            origin_file = self._data_dir / ".installer_origin"
                            try:
                                if origin_file.exists():
                                    origin_path = Path(origin_file.read_text(encoding="utf-8").strip())
                                    if origin_path.is_file() and not (origin_path.parent / "desktop_app.py").exists() and "BCBMCSDL" not in str(origin_path):
                                        origin_str = str(origin_path).replace("'", "''")
                                        origin_line = f"Remove-Item -LiteralPath '{origin_str}' -Force -ErrorAction SilentlyContinue"
                                    try:
                                        ctypes.windll.kernel32.SetFileAttributesW(str(origin_file), 0x80)
                                    except Exception:
                                        pass
                                    origin_file.unlink(missing_ok=True)
                            except Exception:
                                pass
                            ps_script = "\r\n".join([
                                "$ErrorActionPreference = 'SilentlyContinue'",
                                "Set-Location $env:TEMP",
                                f"for ($i = 0; $i -lt 15; $i++) {{ if (-not (Get-Process -Id {pid} -ErrorAction SilentlyContinue)) {{ break }}; Start-Sleep -Milliseconds 400 }}",
                                "Get-Process -Name 'DongAn' -ErrorAction SilentlyContinue | Stop-Process -Force",
                                "Start-Sleep -Seconds 1",
                                f"for ($r = 0; $r -lt 12; $r++) {{ if (-not (Test-Path -LiteralPath '{install_str}')) {{ break }}; Remove-Item -LiteralPath '{install_str}' -Recurse -Force -ErrorAction SilentlyContinue; Start-Sleep -Seconds 1 }}",
                                "Remove-Item -LiteralPath (Join-Path $env:TEMP 'DongAnUpdate') -Recurse -Force -ErrorAction SilentlyContinue",
                                origin_line,
                                "$ws = New-Object -ComObject WScript.Shell",
                                "$lnkDirs = @((Join-Path $env:USERPROFILE 'Desktop'), $ws.SpecialFolders('Desktop'), (Join-Path $env:APPDATA 'Microsoft\\Windows\\Start Menu\\Programs')) | Where-Object { $_ } | Select-Object -Unique",
                                "foreach ($d in $lnkDirs) {",
                                "  if (Test-Path -LiteralPath $d) {",
                                "    Get-ChildItem -LiteralPath $d -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue | Where-Object { $_.BaseName -match '(?i)(DongAn|Đóng Ấn|Seed|Hạt Giống)' } | Remove-Item -Force -ErrorAction SilentlyContinue",
                                "  }",
                                "}",
                                "$regDl = (Get-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders' -Name '{374DE290-123F-4565-9164-39C4925E467B}' -ErrorAction SilentlyContinue).'{374DE290-123F-4565-9164-39C4925E467B}'",
                                "if ($regDl) { $regDl = [Environment]::ExpandEnvironmentVariables($regDl) }",
                                "$scanDirs = @((Join-Path $env:USERPROFILE 'Downloads'), $regDl, (Join-Path $env:USERPROFILE 'Desktop'), $ws.SpecialFolders('Desktop')) | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -Unique",
                                "foreach ($sd in $scanDirs) {",
                                "  $targets = @(Get-ChildItem -LiteralPath $sd -File -ErrorAction SilentlyContinue)",
                                "  foreach ($sub in (Get-ChildItem -LiteralPath $sd -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -notmatch '(?i)(BCBMCSDL|long-ghi-khac)' })) {",
                                "    $targets += @(Get-ChildItem -LiteralPath $sub.FullName -File -ErrorAction SilentlyContinue)",
                                "  }",
                                "  $targets | Where-Object { $_.Name -match '(?i)(DongAn|CaiDat_DongAn|Seed_macOS|CaiDat_Seed|Đóng Ấn).*\\.(exe|zip|dmg)$' } | Remove-Item -Force -ErrorAction SilentlyContinue",
                                "}",
                                "Remove-Item -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\DongAn' -Recurse -Force -ErrorAction SilentlyContinue",
                                "Remove-Item -LiteralPath $MyInvocation.MyCommand.Path -Force -ErrorAction SilentlyContinue",
                            ]) + "\r\n"
                            # Write UTF-8 with BOM so Windows PowerShell 5.1 reads Vietnamese 'Đóng Ấn' accurately
                            ps_file.write_bytes(b"\xef\xbb\xbf" + ps_script.encode("utf-8"))
                            flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
                            subprocess.Popen(
                                ["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", str(ps_file)],
                                cwd=tempfile.gettempdir(),
                                stdin=subprocess.DEVNULL,
                                stdout=subprocess.DEVNULL,
                                stderr=subprocess.DEVNULL,
                                creationflags=flags,
                                close_fds=True,
                            )
            except Exception:
                pass
            try:
                win = webview.active_window()
                if win:
                    win.destroy()
            except Exception:
                pass
            os._exit(0)

        threading.Thread(target=_cleanup_and_exit, daemon=True).start()
        return {"ok": True}


def set_windows_app_id():
    if sys.platform == "win32":
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID(APP_ID)
        except Exception:
            pass


def main():
    set_windows_app_id()
    admin_mode = ("--admin" in sys.argv) and (not getattr(sys, "frozen", False))
    resource_dir = get_resource_dir()
    data_dir = get_data_dir()
    user_audio_dir = get_user_audio_dir(data_dir)
    icon_path = resource_dir / "assets" / "app_icon.ico"

    server, port = start_local_server(resource_dir, user_audio_dir, admin_mode=admin_mode)
    bridge = DesktopBridge(data_dir, user_audio_dir, resource_dir, admin_mode=admin_mode)

    window_title = f"[ADMIN QA] {APP_TITLE}" if admin_mode else APP_TITLE
    webview.create_window(
        title=window_title,
        url=f"http://127.0.0.1:{port}/index.html",
        js_api=bridge,
        width=1180,
        height=780,
        min_size=(840, 600),
        background_color="#F6F1E7",
        text_select=True,
    )

    start_kwargs = {}
    if sys.platform != "darwin" and icon_path.exists():
        start_kwargs["icon"] = str(icon_path)

    try:
        webview.start(**start_kwargs)
    finally:
        server.shutdown()


if __name__ == "__main__":
    try:
        main()
    except Exception:
        import traceback
        log_path = get_data_dir() / "error.log"
        log_path.write_text(traceback.format_exc(), encoding="utf-8")
        raise
