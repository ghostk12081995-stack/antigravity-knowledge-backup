# Restore Antigravity knowledge & config to ~/.gemini/config
$ErrorActionPreference = "Stop"
$source = Join-Path $PSScriptRoot "config"
$target = Join-Path $env:USERPROFILE ".gemini\config"

if (-not (Test-Path $source)) {
    Write-Error "Không tìm thấy thư mục config tại: $source"
    exit 1
}

New-Item -ItemType Directory -Path $target -Force | Out-Null
robocopy $source $target /E /NFL /NDL /NJH /NJS /NC /NS
if ($LASTEXITCODE -le 7) {
    Write-Host "Khôi phục thành công vào $target" -ForegroundColor Green
} else {
    Write-Error "Robocopy thất bại với mã lỗi $LASTEXITCODE"
    exit $LASTEXITCODE
}
