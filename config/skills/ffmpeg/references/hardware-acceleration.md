# FFmpeg Hardware Acceleration (GPU Transcoding)

Hardware-accelerated encoding leverages dedicated ASIC chips (NVIDIA NVENC, Intel QuickSync, AMD AMF, Apple VideoToolbox) to offload encoding from the CPU, speeding up renders by 10x to 30x while keeping CPU usage minimal.

---

## 1. Hardware Encoder Overview

| Platform / Vendor | Hardware API | Video Encoders | Decoders |
| :--- | :--- | :--- | :--- |
| **NVIDIA (GTX/RTX)** | NVENC / CUDA | `h264_nvenc`, `hevc_nvenc`, `av1_nvenc` | `h264_cuvid`, `hevc_cuvid`, `-hwaccel cuda` |
| **Intel Core (iGPU/Arc)** | Quick Sync Video (QSV) | `h264_qsv`, `hevc_qsv`, `av1_qsv` | `-hwaccel qsv` |
| **AMD Radeon** | AMF (Advanced Media Framework) | `h264_amf`, `hevc_amf`, `av1_amf` | `-hwaccel d3d11va` |
| **Apple Silicon (M1/M2/M3/M4)** | VideoToolbox | `h264_videotoolbox`, `hevc_videotoolbox` | `-hwaccel videotoolbox` |
| **Linux (Generic/Intel/AMD)** | VA-API | `h264_vaapi`, `hevc_vaapi`, `av1_vaapi` | `-hwaccel vaapi` |

---

## 2. NVIDIA NVENC (Windows & Linux)

NVIDIA NVENC uses modern presets `p1` (fastest) to `p7` (slowest/highest quality). `p4` or `p5` is the sweet spot.

### Fast Transcoding with NVENC
```bash
ffmpeg -hwaccel cuda -i input.mov \
  -c:v h264_nvenc \
  -preset p5 \
  -tune hq \
  -rc vbr \
  -cq 23 \
  -b:v 0 \
  -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  output_nvenc.mp4
```

### Full GPU Zero-Copy Pipeline (Decode + CUDA Scale + NVENC Encode)
By using `scale_cuda`, video frames remain entirely inside GPU VRAM without roundtripping back to system RAM:

```bash
ffmpeg -hwaccel cuda -hwaccel_output_format cuda -i input.mov \
  -vf "scale_cuda=1920:1080" \
  -c:v h264_nvenc \
  -preset p5 \
  -cq 22 \
  -c:a copy \
  output_1080p.mp4
```

---

## 3. Intel Quick Sync Video (QSV)

```bash
ffmpeg -hwaccel qsv -c:v h264_qsv -i input.mp4 \
  -c:v h264_qsv \
  -global_quality 23 \
  -preset medium \
  -c:a copy \
  output_qsv.mp4
```

---

## 4. Apple Silicon VideoToolbox (macOS)

```bash
ffmpeg -i input.mov \
  -c:v h264_videotoolbox \
  -b:v 5000k \
  -c:a aac -b:a 192k \
  output_mac.mp4
```

---

## 5. AMD AMF (Windows)

```bash
ffmpeg -i input.mp4 \
  -c:v h264_amf \
  -usage transcoding \
  -quality quality \
  -rc cqp -qp_i 22 -qp_p 24 \
  -c:a copy \
  output_amf.mp4
```
