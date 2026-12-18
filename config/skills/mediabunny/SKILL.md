---
name: mediabunny
description: Master browser-native and server-side media processing with Mediabunny (pure TypeScript media toolkit). Use when reading, writing, transcoding, transmuxing, compressing, trimming, cropping, resizing, or extracting frames/thumbnails from video and audio (MP4, WebM, MKV, HLS, MOV, MP3, WAV, FLAC) using WebCodecs with zero dependencies.
---

# Mediabunny Skill Guide

[Mediabunny](https://github.com/Vanilagy/mediabunny) is a modern, pure TypeScript media toolkit for reading, writing, and converting audio and video directly in the browser or on the server (via `@mediabunny/server`). It acts as a lightweight, tree-shakable alternative to FFmpeg, natively powered by the hardware-accelerated **WebCodecs API**.

---

## 1. Installation & Environment Setup

```bash
# Core library (Browser)
npm install mediabunny

# Optional Server-side support (Node.js, Bun, Deno via NodeAV)
npm install @mediabunny/server

# Optional Decoders & Encoders
npm install @mediabunny/prores @mediabunny/ac3 @mediabunny/dts
npm install @mediabunny/aac-encoder @mediabunny/mp3-encoder @mediabunny/flac-encoder
```

### Server-Side Initialization (Node.js, Bun, Deno)
```typescript
import { registerMediabunnyServer } from '@mediabunny/server';

// Call once at startup to enable WebCodecs, hardware acceleration, and decoders
registerMediabunnyServer();
```

---

## 2. Core Architecture & Mental Model

Mediabunny separates media processing into symmetric Read, Write, and Conversion pipelines:

```
[ READING PIPELINE ]
Source (Blob, URL, Buffer, Stream) 
  ↳ Input (ALL_FORMATS, MP4, WebM...) 
    ↳ InputTrack (Video, Audio) 
      ↳ MediaSink (CanvasSink, VideoSampleSink, AudioBufferSink, EncodedPacketSink)

[ WRITING PIPELINE ]
MediaSource (CanvasSource, AudioBufferSource, MediaStreamSource, VideoSampleSource) 
  ↳ OutputTrack (with rotation, frameRate, language) 
    ↳ Output (Mp4OutputFormat, WebMOutputFormat, HlsOutputFormat...) 
      ↳ Target (BufferTarget, StreamTarget, FilePathTarget)

[ CONVERSION PIPELINE ]
Input + Output ↳ Conversion.init({ video, audio, trim }) ↳ conversion.execute()
```

---

## 3. Reading Media & Extracting Metadata

```typescript
import { Input, ALL_FORMATS, BlobSource } from 'mediabunny';

const input = new Input({
  source: new BlobSource(file),
  formats: ALL_FORMATS, // Or [MP4, WEBM] for smaller bundle size
});

// File-level metadata
const canRead = await input.canRead();
const duration = await input.computeDuration(); // in seconds
const mimeType = await input.getMimeType(); // 'video/mp4; codecs="avc1.42c032, mp4a.40.2"'
const tags = await input.getMetadataTags(); // title, artist, album, cover art

// Track inspection
const videoTrack = await input.getPrimaryVideoTrack();
const audioTrack = await input.getPrimaryAudioTrack();

if (videoTrack) {
  const width = await videoTrack.getDisplayWidth();
  const height = await videoTrack.getDisplayHeight();
  const rotation = await videoTrack.getRotation(); // 0, 90, 180, 270
  const fps = await videoTrack.computeFrameRate();
  const codec = await videoTrack.getCodec(); // 'avc', 'vp9', 'av1', 'hevc'
}

if (audioTrack) {
  const sampleRate = await audioTrack.getSampleRate();
  const channels = await audioTrack.getNumberOfChannels();
}
```

---

## 4. Extracting Thumbnails & Video Frames (`CanvasSink`)

`CanvasSink` decodes video frames at specific timestamps or sequentially into HTML/Offscreen Canvas elements:

```typescript
import { CanvasSink } from 'mediabunny';

const videoTrack = await input.getPrimaryVideoTrack();
if (!videoTrack) throw new Error('No video track');

// 1. Extract frames at discrete timestamps
const sink = new CanvasSink(videoTrack, {
  width: 320,
  height: 180,
  fit: 'contain' // 'fill' | 'contain' | 'cover'
});

const timestamps = [1.0, 5.0, 10.0, 15.0]; // in seconds
for await (const wrapped of sink.canvasesAtTimestamps(timestamps)) {
  if (wrapped) {
    const { canvas, timestamp } = wrapped;
    // Append canvas to DOM or export blob
    // (canvas as HTMLCanvasElement).toDataURL('image/jpeg');
  }
}

// 2. Iterate all frames sequentially
for await (const { canvas, timestamp } of sink.canvases()) {
  // Process frame
}
```

> [!TIP]
> If accessing raw WebCodecs `VideoFrame` instances directly using `VideoSampleSink`, **always** call `sample.close()` immediately after using each frame to prevent WebGL/GPU memory exhaustion!

---

## 5. Converting Media (`Conversion`)

`Conversion` handles transmuxing (zero-re-encode copy) or transcoding with resizing, cropping, rotation, audio resampling, and trimming.

```typescript
import {
  Input,
  Output,
  Conversion,
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Mp4OutputFormat,
  Quality
} from 'mediabunny';

const input = new Input({
  source: new BlobSource(inputFile),
  formats: ALL_FORMATS
});

const output = new Output({
  format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
  target: new BufferTarget()
});

const conversion = await Conversion.init({
  input,
  output,
  tracks: 'primary', // Keep only 1 video & 1 audio track

  // Video transformations
  video: {
    width: 1280, // Height is deduced automatically to preserve aspect ratio
    fit: 'contain',
    rotate: 0, // 0 | 90 | 180 | 270
    quality: new Quality('medium'), // 'very-low' | 'low' | 'medium' | 'high' | 'very-high'
    frameRate: 30
  },

  // Audio transformations
  audio: {
    codec: 'aac',
    numberOfChannels: 2, // Stereo downmix/upmix
    sampleRate: 48000,
    quality: new Quality('high')
  },

  // Trimming (in seconds)
  trim: {
    start: 5.0,
    end: 25.0
  }
});

if (!conversion.isValid) {
  console.error('Cannot convert:', conversion.discardedTracks);
  return;
}

// Progress listener
conversion.onProgress = (progress, processedTime) => {
  console.log(`Progress: ${(progress * 100).toFixed(1)}% (${processedTime.toFixed(1)}s)`);
};

// Execute conversion
await conversion.execute();

// Final file as Uint8Array
const outputBuffer = output.target.buffer;
```

---

## 6. Real-Time Canvas & Audio Recording (`CanvasSource`)

Generate video files directly from Canvas animations or Web Audio:

```typescript
import {
  Output,
  Mp4OutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  Quality
} from 'mediabunny';

const output = new Output({
  format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
  target: new BufferTarget()
});

// Setup Canvas video source
const canvas = document.querySelector('canvas')!;
const videoSource = new CanvasSource(canvas, {
  codec: 'avc', // H.264
  quality: new Quality('high'),
  keyFrameInterval: 2.0 // Keyframe every 2s
});
output.addVideoTrack(videoSource, { frameRate: 60 });

// Optional: Add Web Audio track from OfflineAudioContext
const audioSource = new AudioBufferSource({
  codec: 'aac',
  quality: new Quality('high')
});
output.addAudioTrack(audioSource);

// 1. Start writing
await output.start();

// 2. Add video frames in animation loop (OBSERVE BACKPRESSURE!)
const totalFrames = 180; // 3 seconds at 60fps
for (let frame = 0; frame < totalFrames; frame++) {
  const timestamp = frame / 60;
  drawScene(timestamp);

  // CRITICAL: await videoSource.add() propagates encoder backpressure!
  await videoSource.add(timestamp, 1 / 60);
}
videoSource.close();

// 3. Add audio data
const renderedAudioBuffer = await offlineAudioContext.startRendering();
await audioSource.add(renderedAudioBuffer);
audioSource.close();

// 4. Finalize file
await output.finalize();

const blob = new Blob([output.target.buffer!], { type: output.format.mimeType });
```

---

## 7. Rate Control & Encoding Quality (`Quality`)

The `Quality` class provides both subjective qualitative presets and explicit bitrates/quantizers:

```typescript
import { Quality } from 'mediabunny';

// 1. Qualitative Presets
new Quality('very-low');  // 0.0
new Quality('low');       // 0.25
new Quality('medium');    // 0.50
new Quality('high');      // 0.75
new Quality('very-high'); // 1.00

// 2. Custom Float (0.0 to 1.0)
new Quality(0.85);

// 3. Quantitative Bitrate
new Quality({
  bitrate: 4_500_000, // 4.5 Mbps
  bitrateMode: 'variable' // 'constant' | 'variable'
});

// 4. Quantizer / CRF with Bitrate Fallback
new Quality({
  quantizer: 23, // Similar to FFmpeg CRF 23
  bitrate: 5_000_000 // Fallback if browser doesn't support quantizer mode
});
```

---

## 8. Streaming I/O & Memory-Efficient Writing

To produce files larger than available RAM or stream directly to disk/network:

```typescript
import { Output, Mp4OutputFormat, StreamTarget } from 'mediabunny';

// Stream chunks as they are generated
const output = new Output({
  format: new Mp4OutputFormat({ fastStart: 'fragmented' }), // Fragmented MP4 requires no seeking
  target: new StreamTarget(
    new WritableStream({
      write(chunk) {
        // chunk.data is Uint8Array
        fileStream.write(chunk.data);
      }
    })
  )
});
```

---

## 9. Custom Video Filters & Overlays (`process`)

You can modify every decoded video frame on-the-fly inside `Conversion` or `VideoEncodingConfig`:

```typescript
let overlayCanvas: OffscreenCanvas | null = null;
let overlayCtx: CanvasRenderingContext2D | null = null;

const conversion = await Conversion.init({
  input,
  output,
  video: {
    process: (sample) => {
      if (!overlayCanvas) {
        overlayCanvas = new OffscreenCanvas(sample.displayWidth, sample.displayHeight);
        overlayCtx = overlayCanvas.getContext('2d')!;
      }

      // Draw original frame
      sample.draw(overlayCtx, 0, 0);

      // Add watermark / overlay
      overlayCtx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      overlayCtx.font = '24px sans-serif';
      overlayCtx.fillText('CONFIDENTIAL', 20, 40);

      return overlayCanvas; // Return canvas or modified VideoSample
    }
  }
});
```

---

## 10. Rules of Thumb & Best Practices

1. **Always `await mediaSource.add(...)`**: Media sources propagate backpressure through promises. If you push frames in a `while` loop without awaiting, RAM will spike and the browser will crash.
2. **Close sources manually**: Call `videoSource.close()` and `audioSource.close()` as soon as all frames are added so the output can finalize track interleaving immediately.
3. **Use `fastStart: 'in-memory'` or `'fragmented'`**:
   - `'in-memory'` (default): Moves MP4 `moov` atom to the beginning so the video starts playing immediately on the web.
   - `'fragmented'`: Crucial for live recordings or `StreamTarget` where seeking backwards to rewrite `moov` is impossible.
4. **Clean up `VideoSample`**: When using low-level `VideoSampleSink`, call `sample.close()` on every iteration to free GPU texture handles.
