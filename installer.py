import base64
import ctypes
import os
import shutil
import subprocess
import sys
import threading
import time
import winreg
import zipfile
from pathlib import Path
import tkinter as tk
from tkinter import ttk

APP_NAME = "Seed"
APP_DISPLAY_NAME = "Seed — Học Thuộc Câu Gốc & Đọc Kinh Thánh"
APP_PUBLISHER = "Seed"
APP_VERSION = "1.1.9"
UNINSTALL_REG_KEY = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\DongAn"


def get_bundle_dir() -> Path:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parent


def get_install_dir() -> Path:
    local_app = os.environ.get("LOCALAPPDATA")
    if local_app:
        return Path(local_app) / "DongAn"
    return Path.home() / "AppData" / "Local" / "DongAn"


def _run_hidden(cmd):
    si = subprocess.STARTUPINFO()
    si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
    return subprocess.run(
        cmd,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        startupinfo=si,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
        check=False,
    )


def _run_ps_utf16(ps_script: str):
    encoded = base64.b64encode(ps_script.encode("utf-16le")).decode("ascii")
    return _run_hidden([
        "powershell",
        "-NoProfile",
        "-ExecutionPolicy",
        "Bypass",
        "-EncodedCommand",
        encoded,
    ])


def _get_windows_special_folder(csidl: int, fallback: Path) -> Path:
    try:
        buf = ctypes.create_unicode_buffer(260)
        if ctypes.windll.shell32.SHGetFolderPathW(None, csidl, None, 0, buf) == 0 and buf.value:
            return Path(buf.value)
    except Exception:
        pass
    return fallback


def create_shortcuts(exe_path: Path, icon_path: Path):
    """Tạo shortcut Đóng Ấn.lnk ngoài Desktop (kể cả OneDrive Desktop) và Start Menu (an toàn Unicode 100%)."""
    tmp_lnk = exe_path.parent / "DongAn_shortcut_tmp.lnk"
    exe_str = str(exe_path).replace("'", "''")
    dir_str = str(exe_path.parent).replace("'", "''")
    icon_str = str(icon_path if icon_path.exists() else exe_path).replace("'", "''")
    tmp_str = str(tmp_lnk).replace("'", "''")

    # Tạo file .lnk bằng đường dẫn ASCII tạm để tránh lỗi WScript.Shell ANSI với chữ "Ấ"
    ps_script = f"""
$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut('{tmp_str}')
$sc.TargetPath = '{exe_str}'
$sc.WorkingDirectory = '{dir_str}'
$sc.IconLocation = '{icon_str},0'
$sc.Description = 'Dong An - Bible Memory & 1925 Bible Reader'
$sc.Save()
"""
    _run_ps_utf16(ps_script)

    if not tmp_lnk.exists():
        raise RuntimeError("Không thể tạo tệp shortcut tạm thời.")

    # CSIDL_DESKTOPDIRECTORY = 0x0010 (hỗ trợ cả OneDrive Desktop), CSIDL_PROGRAMS = 0x0002 (Start Menu)
    desktop_dir = _get_windows_special_folder(0x0010, Path.home() / "Desktop")
    start_menu_dir = _get_windows_special_folder(
        0x0002,
        Path(os.environ.get("APPDATA", str(Path.home()))) / "Microsoft" / "Windows" / "Start Menu" / "Programs",
    )

    for target_dir in (desktop_dir, start_menu_dir):
        if target_dir.exists():
            old_lnk = target_dir / "Đóng Ấn.lnk"
            if old_lnk.exists():
                try:
                    old_lnk.unlink()
                except OSError:
                    pass
            shutil.copy2(tmp_lnk, target_dir / "Seed.lnk")

    try:
        tmp_lnk.unlink()
    except OSError:
        pass


def create_uninstaller_and_register(install_dir: Path, exe_path: Path, icon_path: Path):
    uninstall_bat = install_dir / "GoCaiDat_DongAn.bat"
    uninstall_script = f"""@echo off
chcp 65001 >nul
echo Dang go cai dat Dong An...
taskkill /F /IM DongAn.exe /T >nul 2>&1
timeout /t 1 /nobreak >nul
powershell -NoProfile -Command "$ws = New-Object -ComObject WScript.Shell; foreach ($n in @('Seed.lnk','Đóng Ấn.lnk')) {{ Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $ws.SpecialFolders('Desktop') $n); Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $env:APPDATA ('Microsoft\\Windows\\Start Menu\\Programs\\' + $n)) }}"
reg delete "HKCU\\{UNINSTALL_REG_KEY}" /f >nul 2>&1
start "" /b cmd /c "timeout /t 1 /nobreak >nul & rmdir /s /q \\"{install_dir}\\""
"""
    uninstall_bat.write_text(uninstall_script, encoding="utf-8")

    size_kb = max(1024, int(exe_path.stat().st_size / 1024)) if exe_path.exists() else 28000
    with winreg.CreateKey(winreg.HKEY_CURRENT_USER, UNINSTALL_REG_KEY) as key:
        winreg.SetValueEx(key, "DisplayName", 0, winreg.REG_SZ, APP_DISPLAY_NAME)
        winreg.SetValueEx(key, "DisplayVersion", 0, winreg.REG_SZ, APP_VERSION)
        winreg.SetValueEx(key, "Publisher", 0, winreg.REG_SZ, APP_PUBLISHER)
        winreg.SetValueEx(key, "InstallLocation", 0, winreg.REG_SZ, str(install_dir))
        winreg.SetValueEx(key, "DisplayIcon", 0, winreg.REG_SZ, str(icon_path if icon_path.exists() else exe_path))
        winreg.SetValueEx(key, "UninstallString", 0, winreg.REG_SZ, f'cmd.exe /c "{uninstall_bat}"')
        winreg.SetValueEx(key, "NoModify", 0, winreg.REG_DWORD, 1)
        winreg.SetValueEx(key, "NoRepair", 0, winreg.REG_DWORD, 1)
        winreg.SetValueEx(key, "EstimatedSize", 0, winreg.REG_DWORD, size_kb)


def perform_install(progress_cb=None):
    def report(pct, msg):
        if progress_cb:
            progress_cb(pct, msg)

    bundle_dir = get_bundle_dir()
    src_zip = bundle_dir / "payload" / "payload_onedir.zip"
    src_exe = bundle_dir / "payload" / "DongAn.exe"
    if not src_exe.exists():
        src_exe = bundle_dir / "DongAn.exe"
    if not src_zip.exists() and not src_exe.exists():
        raise FileNotFoundError("Không tìm thấy gói ứng dụng Seed trong bộ cài đặt.")

    src_icon = bundle_dir / "payload" / "app_icon.ico"
    if not src_icon.exists():
        src_icon = bundle_dir / "assets" / "app_icon.ico"

    install_dir = get_install_dir()
    dest_exe = install_dir / "DongAn.exe"
    dest_icon = install_dir / "seed_icon.ico"

    # Đảm bảo tiến trình cài đặt không đứng trong install_dir (tránh khóa thư mục khi xóa bản cũ)
    try:
        os.chdir(os.environ.get("TEMP") or str(Path.home()))
    except OSError:
        pass

    report(15, "Đang đóng phiên bản cũ (nếu đang mở)...")
    _run_hidden(["taskkill", "/F", "/IM", "DongAn.exe", "/T"])
    time.sleep(0.8)

    report(40, "Đang cài đặt ứng dụng Seed (chế độ khởi động nhanh)...")
    install_dir.mkdir(parents=True, exist_ok=True)
    if src_zip.exists():
        # Dọn sạch bản cũ (kể cả chuyển từ --onefile sang --onedir) với cơ chế thử lại nếu Windows nhả khóa chậm
        for attempt in range(8):
            try:
                old_internal = install_dir / "_internal"
                if old_internal.exists():
                    shutil.rmtree(old_internal)
                if dest_exe.exists():
                    dest_exe.unlink()
                break
            except OSError:
                _run_hidden(["taskkill", "/F", "/IM", "DongAn.exe", "/T"])
                time.sleep(0.7)
        with zipfile.ZipFile(src_zip, "r") as zf:
            # Bảo vệ chống Zip Slip + giải nén toàn bộ DongAn.exe và _internal\
            install_resolved = install_dir.resolve()
            for member in zf.infolist():
                target_path = (install_dir / member.filename).resolve()
                target_path.relative_to(install_resolved)
            zf.extractall(install_dir)
        if not dest_exe.exists():
            raise FileNotFoundError("Giải nén gói ứng dụng hoàn tất nhưng không thấy DongAn.exe.")
    else:
        tmp_exe = install_dir / "DongAn.exe.new"
        shutil.copy2(src_exe, tmp_exe)
        tmp_exe.replace(dest_exe)

    if src_icon.exists():
        shutil.copy2(src_icon, dest_icon)

    report(72, "Đang tạo biểu tượng ngoài màn hình chính (Desktop)...")
    create_shortcuts(dest_exe, dest_icon)

    report(88, "Đang hoàn tất đăng ký ứng dụng với Windows...")
    create_uninstaller_and_register(install_dir, dest_exe, dest_icon)

    # Ghi kín đường dẫn file cài đặt gốc để hỗ trợ dọn sạch khi kích hoạt tự gỡ
    try:
        if getattr(sys, "frozen", False):
            appdata = os.environ.get("APPDATA")
            data_dir = (Path(appdata) / "LongGhiKhac") if appdata else (Path.home() / ".long-ghi-khac")
            data_dir.mkdir(parents=True, exist_ok=True)
            origin_file = data_dir / ".installer_origin"
            if origin_file.exists():
                try:
                    ctypes.windll.kernel32.SetFileAttributesW(str(origin_file), 0x80)
                except Exception:
                    pass
            origin_file.write_text(str(Path(sys.executable).resolve()), encoding="utf-8")
            try:
                ctypes.windll.kernel32.SetFileAttributesW(str(origin_file), 0x02)
            except Exception:
                pass
    except Exception:
        pass

    report(100, "Cài đặt hoàn tất! Đang mở Seed...")
    try:
        creation_flags = getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
        subprocess.Popen(
            [str(dest_exe)],
            cwd=str(install_dir),
            stdin=subprocess.DEVNULL,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=creation_flags,
            close_fds=True,
        )
        time.sleep(0.8)
    except Exception:
        try:
            os.startfile(str(dest_exe))
        except Exception:
            pass


def run_gui():
    try:
        ctypes.windll.shcore.SetProcessDpiAwareness(1)
    except Exception:
        pass

    install_dir = get_install_dir()
    is_update = (install_dir / "DongAn.exe").exists()

    root = tk.Tk()
    root.title(f"Cài đặt {APP_NAME} v{APP_VERSION}")
    root.configure(bg="#F6F1E7")

    bundle_dir = get_bundle_dir()
    ico = bundle_dir / "payload" / "app_icon.ico"
    if not ico.exists():
        ico = bundle_dir / "assets" / "app_icon.ico"
    if ico.exists():
        try:
            root.iconbitmap(str(ico))
        except Exception:
            pass

    # Top Royal Navy Header (tự co giãn theo DPI, không khóa cứng chiều cao)
    header = tk.Frame(root, bg="#1F2A44", padx=28, pady=20)
    header.pack(fill="x")

    tk.Label(
        header,
        text="SEED",
        font=("Segoe UI", 20, "bold"),
        fg="#E8DCC8",
        bg="#1F2A44",
    ).pack(pady=(0, 4))
    tk.Label(
        header,
        text=f"Học Thuộc Câu Gốc & Đọc Kinh Thánh 1925  ·  v{APP_VERSION}",
        font=("Segoe UI", 9),
        fg="#C6A75E",
        bg="#1F2A44",
    ).pack()

    # Body
    body = tk.Frame(root, bg="#F6F1E7", padx=32, pady=24)
    body.pack(fill="both", expand=True)

    headline = (
        f"Sẵn sàng cập nhật Seed v{APP_VERSION}"
        if is_update
        else f"Cài đặt nhanh Seed v{APP_VERSION} (1 chạm)"
    )
    subline = (
        "Mọi câu gốc, lịch sử học thuộc và câu đã tô sáng trước đó\nđược giữ nguyên 100%."
        if is_update
        else "Tự động cài vào máy, tạo sẵn biểu tượng ngoài màn hình chính\nvà mở ứng dụng ngay — không cần thao tác phức tạp."
    )

    tk.Label(
        body,
        text=headline,
        font=("Segoe UI", 12, "bold"),
        fg="#1F2A44",
        bg="#F6F1E7",
        justify="center",
        wraplength=460,
    ).pack(pady=(0, 10))

    status_var = tk.StringVar(value=subline)
    status_lbl = tk.Label(
        body,
        textvariable=status_var,
        font=("Segoe UI", 10),
        fg="#4B5563",
        bg="#F6F1E7",
        justify="center",
        wraplength=460,
    )
    status_lbl.pack(pady=(0, 20))

    style = ttk.Style(root)
    style.theme_use("clam")
    style.configure(
        "Gold.Horizontal.TProgressbar",
        troughcolor="#E8DCC8",
        background="#C6A75E",
        bordercolor="#E8DCC8",
        lightcolor="#C6A75E",
        darkcolor="#C6A75E",
        thickness=10,
    )

    pbar = ttk.Progressbar(body, style="Gold.Horizontal.TProgressbar", mode="determinate", length=390, maximum=100)

    btn_text = "Cập nhật ngay (1 chạm)" if is_update else "Cài đặt ngay (1 chạm)"
    install_btn = tk.Button(
        body,
        text=btn_text,
        font=("Segoe UI", 11, "bold"),
        fg="#F6F1E7",
        bg="#1F2A44",
        activebackground="#2B3A5C",
        activeforeground="#FFFFFF",
        relief="flat",
        cursor="hand2",
        padx=28,
        pady=11,
        bd=0,
    )
    install_btn.pack(pady=(4, 6))

    # Tự tính kích thước thật theo DPI của máy để nút & chữ KHÔNG BAO GIỜ bị cắt
    root.update_idletasks()
    w = max(540, root.winfo_reqwidth() + 28)
    h = max(360, root.winfo_reqheight() + 34)
    sw = root.winfo_screenwidth()
    sh = root.winfo_screenheight()
    root.geometry(f"{w}x{h}+{max(0, (sw - w) // 2)}+{max(0, (sh - h) // 2)}")
    root.minsize(w, h)

    def on_install_click():
        install_btn.config(state="disabled", text="Đang cài đặt...")
        pbar.pack(pady=(0, 14), before=install_btn)

        def worker():
            try:
                perform_install(
                    progress_cb=lambda pct, msg: root.after(
                        0, lambda p=pct, m=msg: (pbar.config(value=p), status_var.set(m))
                    )
                )
                root.after(0, lambda: install_btn.config(text="Đã xong! Đang mở ứng dụng...", bg="#2E6F5E"))
                root.after(1500, root.destroy)
            except Exception as exc:
                root.after(
                    0,
                    lambda e=str(exc): (
                        status_var.set(f"Lỗi cài đặt: {e}"),
                        install_btn.config(state="normal", text="Thử lại", bg="#991B1B"),
                    ),
                )

        threading.Thread(target=worker, daemon=True).start()

    install_btn.config(command=on_install_click)
    root.mainloop()


if __name__ == "__main__":
    if "--silent-update" in sys.argv:
        try:
            perform_install()
        except Exception:
            try:
                import traceback
                appdata = os.environ.get("APPDATA")
                log_dir = (Path(appdata) / "LongGhiKhac") if appdata else (Path.home() / ".long-ghi-khac")
                log_dir.mkdir(parents=True, exist_ok=True)
                (log_dir / "update_error.log").write_text(traceback.format_exc(), encoding="utf-8")
            except Exception:
                pass
            sys.exit(1)
    else:
        run_gui()
