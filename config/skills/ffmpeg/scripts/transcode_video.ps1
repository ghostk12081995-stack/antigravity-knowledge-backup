<#
.SYNOPSIS
    Transcodes a video to production-ready H.264/MP4 with web streaming optimizations.
.EXAMPLE
    .\transcode_video.ps1 -InputPath "raw.mov" -OutputPath "web.mp4" -Resolution "1920x1080" -NormalizeAudio
#>
param(
    [Parameter(Mandatory=$true)]
    [string]$InputPath,

    [Parameter(Mandatory=$true)]
    [string]$OutputPath,

    [int]$Crf = 23,
    [string]$Preset = "medium",
    [string]$Resolution,
    [ValidateSet("cpu", "cuda", "qsv")]
    [string]$HwAccel = "cpu",
    [switch]$NormalizeAudio
)

if (-not (Test-Path $InputPath)) {
    Write-Error "Input file not found: $InputPath"
    exit 1
}

$vfFilters = [System.Collections.Generic.List[string]]::new()

if ($Resolution) {
    $dims = $Resolution.Split('x')
    $w = $dims[0]
    $h = $dims[1]
    $vfFilters.Add("scale=$w`:$h`:force_original_aspect_ratio=decrease,pad=$w`:$h`:(ow-iw)/2`:(oh-ih)/2`:black")
}

$afFilter = if ($NormalizeAudio) { "loudnorm=I=-16:TP=-1.5:LRA=11" } else { $null }

$cmdArgs = [System.Collections.Generic.List[string]]::new()
$cmdArgs.Add("-hide_banner")
$cmdArgs.Add("-y")

if ($HwAccel -eq "cuda") {
    $cmdArgs.AddRange(@("-hwaccel", "cuda"))
} elseif ($HwAccel -eq "qsv") {
    $cmdArgs.AddRange(@("-hwaccel", "qsv"))
}

$cmdArgs.AddRange(@("-i", $InputPath))

if ($vfFilters.Count -gt 0) {
    $cmdArgs.AddRange(@("-vf", ($vfFilters -join ",")))
}

if ($HwAccel -eq "cuda") {
    $cmdArgs.AddRange(@("-c:v", "h264_nvenc", "-preset", "p5", "-cq", $Crf.ToString()))
} elseif ($HwAccel -eq "qsv") {
    $cmdArgs.AddRange(@("-c:v", "h264_qsv", "-global_quality", $Crf.ToString()))
} else {
    $cmdArgs.AddRange(@("-c:v", "libx264", "-preset", $Preset, "-crf", $Crf.ToString()))
}

$cmdArgs.AddRange(@("-pix_fmt", "yuv420p"))

if ($afFilter) {
    $cmdArgs.AddRange(@("-af", $afFilter, "-c:a", "aac", "-b:a", "192k"))
} else {
    $cmdArgs.AddRange(@("-c:a", "aac", "-b:a", "192k"))
}

$cmdArgs.AddRange(@("-movflags", "+faststart", $OutputPath))

Write-Host "Running: ffmpeg $($cmdArgs -join ' ')" -ForegroundColor Cyan
& ffmpeg @cmdArgs

if ($LASTEXITCODE -eq 0) {
    Write-Host "Successfully generated: $OutputPath" -ForegroundColor Green
} else {
    Write-Error "FFmpeg failed with exit code $LASTEXITCODE"
}
