<#
.SYNOPSIS
    Inspects media files using ffprobe and outputs structured JSON metadata.
.EXAMPLE
    .\inspect_media.ps1 -Path "video.mp4"
#>
param(
    [Parameter(Mandatory=$true)]
    [string]$Path
)

if (-not (Test-Path $Path)) {
    Write-Error "File not found: $Path"
    exit 1
}

$ffprobeOutput = ffprobe -v quiet -print_format json -show_format -show_streams $Path

if ($LASTEXITCODE -ne 0) {
    Write-Error "ffprobe failed to inspect $Path"
    exit $LASTEXITCODE
}

$data = $ffprobeOutput | ConvertFrom-Json

$videoStream = $data.streams | Where-Object { $_.codec_type -eq 'video' } | Select-Object -First 1
$audioStream = $data.streams | Where-Object { $_.codec_type -eq 'audio' } | Select-Object -First 1

$summary = [PSCustomObject]@{
    FilePath    = (Resolve-Path $Path).Path
    FormatName  = $data.format.format_name
    DurationSec = [math]::Round([double]$data.format.duration, 2)
    SizeMB      = [math]::Round([double]$data.format.size / 1MB, 2)
    BitrateKbps = [math]::Round([double]$data.format.bit_rate / 1000, 0)
    Video = if ($videoStream) {
        [PSCustomObject]@{
            Codec       = $videoStream.codec_name
            Resolution  = "$($videoStream.width)x$($videoStream.height)"
            FrameRate   = $videoStream.r_frame_rate
            PixelFormat = $videoStream.pix_fmt
        }
    } else { $null }
    Audio = if ($audioStream) {
        [PSCustomObject]@{
            Codec       = $audioStream.codec_name
            Channels    = $audioStream.channels
            SampleRate  = $audioStream.sample_rate
            BitrateKbps = if ($audioStream.bit_rate) { [math]::Round([double]$audioStream.bit_rate / 1000, 0) } else { $null }
        }
    } else { $null }
}

$summary | ConvertTo-Json -Depth 4
