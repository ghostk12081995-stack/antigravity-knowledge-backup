# FFmpeg Filtergraph Cookbook

This cookbook contains battle-tested `-filter_complex` recipes for complex video and audio processing workflows.

---

## 1. Blurred Background Letterboxing (Vertical 9:16 to 16:9)

Take a vertical smartphone video (1080x1920) and fit it into a standard 16:9 widescreen canvas (1920x1080) with a blurred, zoomed background of itself:

```bash
ffmpeg -i vertical.mp4 -filter_complex "\
[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,gblur=sigma=25[bg]; \
[0:v]scale=1080:1920:force_original_aspect_ratio=decrease[fg]; \
[bg][fg]overlay=(W-w)/2:(H-h)/2[v]" \
-map "[v]" -map 0:a? -c:v libx264 -crf 22 -preset medium -pix_fmt yuv420p -c:a copy output_widescreen.mp4
```

---

## 2. Picture-in-Picture (PiP) with Border

Overlay a webcam or reaction video onto the top-right corner of a gameplay/screen recording:

```bash
ffmpeg -i screen.mp4 -i webcam.mp4 -filter_complex "\
[1:v]scale=480:-2,pad=486:iw*ih/480+6:3:3:white[pip]; \
[0:v][pip]overlay=W-w-30:30[v]" \
-map "[v]" -map 0:a -c:v libx264 -crf 23 -c:a aac -b:a 192k output_pip.mp4
```

---

## 3. Seamless Video Transitions (`xfade`)

Transition between two clips using the `xfade` filter (e.g. `fade`, `wipeleft`, `circlecrop`, `dissolve`, `slideleft`):

```bash
# Transition between two 5-second clips starting at offset 4.0s with duration 1.0s
ffmpeg -i clip1.mp4 -i clip2.mp4 -filter_complex "\
[0:v][1:v]xfade=transition=fade:duration=1:offset=4[v]; \
[0:a][1:a]acrossfade=d=1[a]" \
-map "[v]" -map "[a]" -c:v libx264 -crf 22 output_transition.mp4
```

---

## 4. 2x2 Synchronized Video Grid

Combine 4 separate 1080p videos into a single 4-quadrant screen:

```bash
ffmpeg \
  -i top_left.mp4 \
  -i top_right.mp4 \
  -i bottom_left.mp4 \
  -i bottom_right.mp4 \
  -filter_complex "\
  [0:v]scale=960:540[tl]; \
  [1:v]scale=960:540[tr]; \
  [2:v]scale=960:540[bl]; \
  [3:v]scale=960:540[br]; \
  [tl][tr]hstack=inputs=2[top]; \
  [bl][br]hstack=inputs=2[bottom]; \
  [top][bottom]vstack=inputs=2[v]" \
  -map "[v]" -c:v libx264 -crf 23 -c:a aac output_grid.mp4
```

---

## 5. Applying 3D LUTs for Film Color Grading

Apply a professional `.cube` LUT file (e.g. Kodak 2383 or Teal & Orange):

```bash
ffmpeg -i flat_log.mp4 -vf "lut3d=kodak_2383.cube" -c:v libx264 -crf 20 -c:a copy output_graded.mp4
```

---

## 6. Video Speed Changes (Slow Motion / Fast Forward)

To alter both video and audio speed cleanly:

### 2x Speed (Fast Forward)
```bash
# setpts multiplies timestamp by 0.5; atempo doubles audio speed
ffmpeg -i input.mp4 -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" -map "[v]" -map "[a]" output_2x.mp4
```

### 0.5x Speed (Slow Motion)
```bash
# setpts multiplies timestamp by 2.0; atempo halves audio speed
ffmpeg -i input.mp4 -filter_complex "[0:v]setpts=2.0*PTS[v];[0:a]atempo=0.5[a]" -map "[v]" -map "[a]" output_slow.mp4
```

---

## 7. Audio Spectrum / Waveform Visualizer

Generate an animated frequency spectrum video from an audio file (e.g. for YouTube music tracks):

```bash
ffmpeg -i music.mp3 -filter_complex "\
[0:a]showwaves=s=1280x720:mode=line:colors=cyan:rate=30[v]" \
-map "[v]" -map 0:a -c:v libx264 -pix_fmt yuv420p -c:a copy output_visualizer.mp4
```
