param(
    [string]$Version = "1.0.0",
    [string]$Notes = "Bản phát hành chính thức đầu tiên của Đóng Ấn: 315 câu gốc 1925, trình đọc Kinh Thánh 66 sách, tìm nhanh viết tắt, 50 danh hiệu và cây thành tựu 10 giai đoạn.",
    [string]$DownloadBaseUrl = ""
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  DONG AN - RELEASE BUILDER v$Version" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan

# 1. Dong bo phien ban trong desktop_app.py & installer.py
foreach ($pyFile in @("desktop_app.py", "installer.py")) {
    $content = Get-Content -Path $pyFile -Raw -Encoding UTF8
    $updated = [regex]::Replace($content, 'APP_VERSION\s*=\s*"[^"]*"', "APP_VERSION = `"$Version`"")
    Set-Content -Path $pyFile -Value $updated -Encoding UTF8 -NoNewline
}
Write-Host "[1/4] Da cap nhat APP_VERSION = $Version" -ForegroundColor Green

# 2. Build DongAn (--onedir de khoi dong nhanh hon 1.5-2.5 giay, khong phai giai nen moi lan mo)
Write-Host "[2/4] Dang build DongAn (che do khoi dong nhanh --onedir)..." -ForegroundColor Yellow
pyinstaller --noconfirm --clean --onedir --windowed `
    --name "DongAn" `
    --icon "assets\app_icon.ico" `
    --add-data "index.html;." `
    --add-data "css;css" `
    --add-data "js;js" `
    --add-data "assets;assets" `
    --add-data "content;content" `
    --collect-all webview `
    --collect-all clr_loader `
    --collect-all pythonnet `
    --collect-all edge_tts `
    --exclude-module matplotlib `
    --exclude-module numpy `
    --exclude-module scipy `
    --exclude-module pandas `
    --exclude-module tkinter `
    --exclude-module PyQt5 `
    --exclude-module PyQt6 `
    --exclude-module PySide6 `
    --exclude-module wx `
    --exclude-module IPython `
    --exclude-module jupyter `
    desktop_app.py

if (-not (Test-Path "dist\DongAn\DongAn.exe")) {
    throw "Build DongAn (--onedir) that bai!"
}

Get-Process -Name "DongAn" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 600

# Dong bo thu muc chay sieu nhanh DongAn_App\ & nen payload_onedir.zip cho bo cai 1 cham
$FastDir = Join-Path $Root "DongAn_App"
if (Test-Path $FastDir) { Remove-Item -Recurse -Force $FastDir }
Copy-Item "dist\DongAn" $FastDir -Recurse -Force

$PayloadZip = Join-Path $Root "build\payload_onedir.zip"
if (Test-Path $PayloadZip) { Remove-Item -Force $PayloadZip }
Compress-Archive -Path "dist\DongAn\*" -DestinationPath $PayloadZip -CompressionLevel Optimal -Force
Write-Host "[2/4] Da build xong DongAn_App\DongAn.exe (--onedir sieu nhanh)" -ForegroundColor Green

# 3. Build bo cai dat 1 cham CaiDat_DongAn_v<Version>.exe
$InstallerName = "CaiDat_DongAn_v$Version"
Write-Host "[3/4] Dang dong goi bo cai dat 1 cham $InstallerName.exe..." -ForegroundColor Yellow

pyinstaller --noconfirm --clean --onefile --windowed `
    --name "$InstallerName" `
    --icon "assets\app_icon.ico" `
    --add-data "build\payload_onedir.zip;payload" `
    --add-data "assets\app_icon.ico;payload" `
    --exclude-module webview `
    --exclude-module clr_loader `
    --exclude-module pythonnet `
    --exclude-module edge_tts `
    --exclude-module PIL `
    --exclude-module matplotlib `
    --exclude-module numpy `
    --exclude-module scipy `
    --exclude-module pandas `
    --exclude-module PyQt5 `
    --exclude-module PyQt6 `
    --exclude-module PySide6 `
    installer.py

if (-not (Test-Path "dist\$InstallerName.exe")) {
    throw "Build bo cai dat $InstallerName.exe that bai!"
}

$ReleaseDir = Join-Path $Root "release"
New-Item -ItemType Directory -Path $ReleaseDir -Force | Out-Null
$InstallerOut = Join-Path $ReleaseDir "$InstallerName.exe"
Copy-Item "dist\$InstallerName.exe" $InstallerOut -Force

# 4. Tao file version.json san sang cho tinh nang Tu dong cap nhat (Auto-Update)
$Sha256 = (Get-FileHash -Path $InstallerOut -Algorithm SHA256).Hash.ToLower()
$DownloadUrl = if ($DownloadBaseUrl) {
    "$($DownloadBaseUrl.TrimEnd('/'))/$InstallerName.exe"
} else {
    "https://github.com/Baohocdev/Dong_an_app/releases/download/v$Version/$InstallerName.exe"
}

$Manifest = [ordered]@{
    version      = $Version
    released_at  = (Get-Date -Format "yyyy-MM-dd")
    download_url = $DownloadUrl
    sha256       = $Sha256
    notes        = $Notes
}
$ManifestPath = Join-Path $ReleaseDir "version.json"
$ManifestJson = $Manifest | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($ManifestPath, $ManifestJson, [System.Text.UTF8Encoding]::new($false))

# Don dep thu muc tam
Remove-Item -Recurse -Force "build", "dist", "DongAn.spec", "$InstallerName.spec" -ErrorAction SilentlyContinue

$SizeMB = [math]::Round((Get-Item $InstallerOut).Length / 1MB, 2)
Write-Host "[4/4] HOAN TAT PHAT HANH v$Version!" -ForegroundColor Green
Write-Host "  - Bo cai 1 cham : $InstallerOut ($SizeMB MB)" -ForegroundColor Cyan
Write-Host "  - File update   : $ManifestPath" -ForegroundColor Cyan
Write-Host "  - SHA-256       : $Sha256" -ForegroundColor Gray
