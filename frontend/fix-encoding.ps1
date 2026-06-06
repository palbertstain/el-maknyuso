# ============================================================
#  fix-encoding.ps1  -  El Maknyuso HTML Encoding Fixer
#  Taruh di folder yang sama dengan index.html / admin.html
#  Cara pakai:
#    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
#    .\fix-encoding.ps1
# ============================================================

$files = @("index.html", "admin.html")

foreach ($file in $files) {
    if (-not (Test-Path $file)) {
        Write-Host "[$file] SKIP - file tidak ditemukan" -ForegroundColor Yellow
        continue
    }

    Write-Host ""
    Write-Host "[$file] Membaca..." -ForegroundColor Cyan

    $bytes = [System.IO.File]::ReadAllBytes((Resolve-Path $file))

    # Strip UTF-8 BOM (EF BB BF) jika ada
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        $bytes = $bytes[3..($bytes.Length - 1)]
        Write-Host "[$file] BOM ditemukan dan dihapus" -ForegroundColor DarkYellow
    }

    # Decode outer UTF-8 layer
    $outer = [System.Text.Encoding]::UTF8.GetString($bytes)

    # Re-encode sebagai Windows-1252 lalu decode UTF-8
    # (membalikkan double-encoding yang terjadi)
    $cp1252    = [System.Text.Encoding]::GetEncoding(1252)
    $utf8      = [System.Text.Encoding]::UTF8
    $innerBytes = $cp1252.GetBytes($outer)
    $fixed      = $utf8.GetString($innerBytes)

    # Tulis ulang tanpa BOM
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText((Resolve-Path $file), $fixed, $utf8NoBom)

    Write-Host "[$file] Selesai OK" -ForegroundColor Green
}

Write-Host ""
Write-Host "Semua file selesai diperbaiki!" -ForegroundColor Cyan
