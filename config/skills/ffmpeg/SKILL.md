---
name: ffmpeg
description: Master FFmpeg & FFprobe command-line audio/video processing. Use when transcoding, remuxing, trimming, resizing, cropping, extracting audio/frames, normalizing audio (EBU R128 loudnorm), burning subtitles, generating high-quality GIFs, burning watermarks/overlays, hardware-accelerating with NVENC/QSV/AMF/VideoToolbox, and querying metadata.
---

# FFmpeg & FFprobe Skill Guide

FFmpeg is the industry-standard multimedia framework capable of decoding, encoding, transcoding, muxing, demuxing, streaming, filtering, and playing virtually any media format.

---

## 1. Core Architecture & Pipeline

Every FFmpeg command follows this pipeline:

```
[ Input File(s) ] 
       │ (Demux)
[ Encoded Packets ]
       │ (Decode)
[ Uncompressed Raw Frames ]
       │ (Filtergraph: -vf, -af, -filter_complex)
[ Filtered Raw Frames ]
       │ (Encode)
[ Encoded Packets ]
       │ (Mux)
[ Output File(s) ]
```

### Command Syntax Structure
```bash
ffmpeg [global_options] {[input_file_options] -i input_url} ... {[output_file_options] output_url} ...
```

---

## 2. Stream Mapping (`-map`) & Stream Specifiers

FFmpeg defaults to selecting 1 video stream (highest resolution) and 1 audio stream (most channels). To select specific streams explicitly:

```bash
# Specifiers: v (video), a (audio), s (subtitle), d (data)
# 0:v:0 = File 0, Video stream 0
# 0:a:1 = File 0, Audio stream 1

# Example 1: Copy video from input 0, and audio from input 1
ffmpeg -i video.mp4 -i audio.m4a -map 0:v:0 -map 1:a:0 -c copy output.mp4

# Example 2: Keep all streams and subtitles (? makes it optional if missing)
ffmpeg -i movie.mkv -map 0:v -map 0:a -map 0:s? -c copy output.mp4
```

---

## 3. Remuxing vs Transcoding

| Mode | Command Flag | Speed | Quality Loss | CPU Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Remuxing (Stream Copy)** | `-c copy` | Instant (~disk I/O) | **0%** (Bit-exact copy) | Near 0% |
| **Transcoding** | `-c:v libx264 -c:a aac` | Slower (seconds/mins) | Dependent on CRF / Bitrate | High |

```bash
# Remux MKV to MP4 without re-encoding (container change only)
ffmpeg -i input.mkv -c copy -movflags +faststart output.mp4
```

---

## 4. Best-Practice Codec Recipes (Web & Production)

### A. H.264 / AVC (`libx264`) — Universal Web Compatibility
```bash
ffmpeg -i input.mov \
  -c:v libx264 \
  -preset medium \
  -crf 23 \
  -pix_fmt yuv420p \
  -c:a aac \
  -b:a 192k \
  -movflags +faststart \
  output.mp4
```
- **`-crf 23`**: Constant Rate Factor (18 = visually lossless, 23 = default high quality, 28 = small file size).
- **`-preset medium`**: ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow (slower = better compression ratio per byte).
- **`-pix_fmt yuv420p`**: **MANDATORY** for universal playback in browsers, iOS, QuickTime, Android.
- **`-movflags +faststart`**: **MANDATORY** for web streaming (moves the `moov` atom header to the beginning of the file).

### B. H.265 / HEVC (`libx265`) — High Efficiency 4K / HDR
```bash
ffmpeg -i input.mov \
  -c:v libx265 \
  -crf 28 \
  -preset medium \
  -tag:v hvc1 \
  -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  output_hevc.mp4
```
> [!IMPORTANT]
> The flag `-tag:v hvc1` is required for Apple devices (macOS, iOS, Safari, QuickTime) to recognize the HEVC stream inside MP4!

### C. AV1 (`libsvtav1`) — Next-Gen Open Compression
```bash
ffmpeg -i input.mp4 \
  -c:v libsvtav1 \
  -crf 30 \
  -preset 5 \
  -pix_fmt yuv420p10le \
  -c:a libopus -b:a 128k \
  output.webm
```

### D. Apple ProRes (`prores_ks`) — Intermediate & Editing Master
```bash
# Profile 3 = ProRes HQ; Profile 4 = ProRes 4444 (with alpha transparency)
ffmpeg -i input.mov -c:v prores_ks -profile:v 3 -c:a pcm_s16le output_prores.mov
```

---

## 5. Essential Video Operations

### Fast & Accurate Trimming
```bash
# Put -ss before -i for ultra-fast keyframe seeking
ffmpeg -ss 00:01:30 -to 00:02:15 -i input.mp4 -c copy output_clip.mp4

# For frame-accurate trimming (re-encoding required):
ffmpeg -ss 00:01:30.500 -to 00:02:15.250 -i input.mp4 -c:v libx264 -crf 20 -c:a aac output_exact.mp4
```

### Aspect Ratio & Resizing
```bash
# 1. Scale width to 1280, height automatically calculated (ensuring divisible by 2 with -2):
ffmpeg -i input.mp4 -vf "scale=1280:-2" -c:a copy output.mp4

# 2. Fit into 1920x1080 bounding box with black letterbox padding:
ffmpeg -i input.mp4 -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black" output.mp4
```

### Video Cropping
```bash
# crop=width:height:x:y
# Crop center 1080x1080 square from 1920x1080:
ffmpeg -i input.mp4 -vf "crop=1080:1080:(in_w-1080)/2:(in_h-1080)/2" output.mp4
```

### High-Quality 2-Pass GIF Generation
```bash
# Palette generation + palette use for smooth gradients without dithering banding
ffmpeg -i input.mp4 -vf "fps=15,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 output.gif
```

---

## 6. Essential Audio Operations

### Professional Audio Loudness Normalization (EBU R128)
```bash
# Integrated loudness -16 LUFS (standard for Podcasts/YouTube), True Peak -1.5 dBTP
ffmpeg -i input.mp4 -af "loudnorm=I=-16:TP=-1.5:LRA=11" -c:v copy output.mp4
```

### Extracting Audio Without Re-encoding
```bash
# Keep original audio codec (e.g. AAC -> .m4a, MP3 -> .mp3, Opus -> .opus)
ffmpeg -i input.mp4 -vn -c:a copy extracted_audio.m4a
```

### Mute or Remove Audio
```bash
ffmpeg -i input.mp4 -c:v copy -an output_silent.mp4
```

### Replace Audio in Video
```bash
ffmpeg -i video.mp4 -i new_audio.wav -c:v copy -c:a aac -b:a 192k -map 0:v:0 -map 1:a:0 -shortest output.mp4
```

---

## 7. Overlays, Watermarks & Subtitles

### Watermark in Bottom-Right Corner
```bash
ffmpeg -i input.mp4 -i logo.png -filter_complex "[0:v][1:v]overlay=W-w-20:H-h-20" -c:a copy output.mp4
```

### Hardcoding / Burning Subtitles (.srt / .ass)
```bash
# For SRT:
ffmpeg -i input.mp4 -vf "subtitles=captions.srt:force_style='FontSize=24,PrimaryColour=&H00FFFFFF,Outline=1'" -c:a copy output.mp4

# For ASS (advanced styled subtitles):
ffmpeg -i input.mp4 -vf "ass=captions.ass" -c:a copy output.mp4
```

---

## 8. Hardware Acceleration (NVENC, QSV, AMF, VideoToolbox)

Use GPU hardware encoders for 10x-30x faster transcoding:

```bash
# NVIDIA NVENC (Windows / Linux)
ffmpeg -hwaccel cuda -i input.mp4 -c:v h264_nvenc -preset p5 -cq 23 -c:a copy output_nvenc.mp4

# Intel Quick Sync Video (QSV)
ffmpeg -hwaccel qsv -i input.mp4 -c:v h264_qsv -global_quality 23 -c:a copy output_qsv.mp4

# AMD AMF
ffmpeg -i input.mp4 -c:v h264_amf -quality quality -c:a copy output_amf.mp4

# Apple Silicon VideoToolbox (macOS)
ffmpeg -i input.mp4 -c:v h264_videotoolbox -b:v 4500k -c:a copy output_vt.mp4
```

---

## 9. FFprobe Inspection Mastery

Query streams, durations, and metadata as clean JSON:

```bash
# Full JSON stream inspection
ffprobe -v quiet -print_format json -show_format -show_streams input.mp4

# Get video resolution (e.g. 1920x1080)
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 input.mp4

# Get exact duration in seconds
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 input.mp4

# Get video frame rate (e.g. 30/1 or 29.97)
ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of default=noprint_wrappers=1:nokey=1 input.mp4
```

---

## 10. Golden Rules & Pitfalls

1. **Always use `-pix_fmt yuv420p`**: `libx264` defaults to matching input chroma sub-sampling. If input is 4:4:4 or 4:2:2, standard hardware players (iOS, TVs, web browsers) will fail with a black screen or decode error.
2. **Always use `-movflags +faststart`**: Allows web browsers to start playback before the entire MP4 file finishes downloading.
3. **Dimensions must be divisible by 2**: H.264/H.265 macroblocks require even widths and heights. Always use `-2` when scaling: `scale=1280:-2` instead of `scale=1280:-1`.
4. **Order of `-ss` matters**: Placing `-ss 00:01:00 -i input.mp4` jumps directly to the keyframe (fast). Placing `-i input.mp4 -ss 00:01:00` decodes all preceding frames (slow, but sample-exact).
5. **`-tag:v hvc1` for Apple HEVC**: QuickTime and Safari refuse to decode HEVC MP4s unless tagged with `hvc1`.
