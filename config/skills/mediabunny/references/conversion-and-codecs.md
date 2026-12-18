# Mediabunny: Codec Matrix, Server Setup & Advanced HLS

This reference documents codec-to-container compatibility, WebCodecs capability detection, server-side `@mediabunny/server` integration, and HLS streaming workflows.

---

## 1. Container & Codec Compatibility Matrix

| Container Format | Output Class | Supported Video Codecs | Supported Audio Codecs | Transparency (Alpha) | FastStart / Streaming |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MP4** | `Mp4OutputFormat` | AVC (H.264), HEVC (H.265), AV1, VP9 | AAC, Opus, MP3, FLAC, AC-3 | ❌ No | ✅ `in-memory`, `fragmented` |
| **WebM** | `WebMOutputFormat` | VP8, VP9, AV1 | Opus, Vorbis | ✅ Yes (VP9) | ✅ Streamable |
| **MKV** | `MkvOutputFormat` | AVC, HEVC, VP8, VP9, AV1, ProRes | AAC, Opus, Vorbis, MP3, FLAC, AC-3, DTS, PCM | ✅ Yes (VP9, ProRes) | ✅ Streamable |
| **MOV** | `MovOutputFormat` | AVC, HEVC, ProRes, AV1 | AAC, PCM, ALAC | ✅ Yes (ProRes 4444) | ✅ `in-memory` |
| **HLS** | `HlsOutputFormat` | AVC, HEVC (in fMP4 or MPEG-TS) | AAC, AC-3, E-AC-3 | ❌ No | ✅ Segmented Playlist |
| **WAV** | `WavOutputFormat` | — | PCM (`pcm-s16`, `pcm-f32`, `pcm-u8`) | — | ✅ Streamable |
| **MP3** | `Mp3OutputFormat` | — | MP3 | — | ✅ Streamable |
| **Ogg** | `OggOutputFormat` | Theora | Vorbis, Opus, FLAC | — | ✅ Streamable |
| **FLAC** | `FlacOutputFormat` | — | FLAC | — | ✅ Streamable |

---

## 2. Dynamic Codec Probing (WebCodecs)

Before attempting to transcode or encode, query the runtime environment for supported codecs to provide automatic fallbacks:

```typescript
import {
  canEncodeVideo,
  canEncodeAudio,
  getFirstEncodableVideoCodec,
  getFirstEncodableAudioCodec,
  Mp4OutputFormat
} from 'mediabunny';

const format = new Mp4OutputFormat();

// Find the best encodable video codec supported by both browser and container
const videoCodec = await getFirstEncodableVideoCodec(format.getSupportedVideoCodecs(), {
  width: 1920,
  height: 1080
}); // Resolves to 'avc' or 'vp9' or 'av1' or null

// Check specific codec and resolution
const canEncode4kHevc = await canEncodeVideo('hevc', {
  width: 3840,
  height: 2160,
  hardwareAcceleration: 'prefer-hardware'
});

// Audio probing
const audioCodec = await getFirstEncodableAudioCodec(format.getSupportedAudioCodecs(), {
  numberOfChannels: 2,
  sampleRate: 48000
}); // Resolves to 'aac' or 'opus' or null
```

---

## 3. Server-Side Setup (`@mediabunny/server`)

`@mediabunny/server` integrates [NodeAV](https://github.com/seydx/node-av) to run WebCodecs, decoders, encoders, and hardware acceleration in Node.js, Bun, and Deno with zero FFmpeg CLI overhead.

### Basic Node.js Initialization
```typescript
import { registerMediabunnyServer } from '@mediabunny/server';

// Initialize polyfills
registerMediabunnyServer();
```

### Advanced Hardware Acceleration Configuration
```typescript
import { registerMediabunnyServer } from '@mediabunny/server';
import * as NodeAv from 'node-av';

registerMediabunnyServer({
  // Specify VAAPI hardware device for Linux Docker / Server
  hardwareContext: NodeAv.HardwareContext.create(
    NodeAv.AV_HWDEVICE_TYPE_VAAPI,
    '/dev/dri/renderD128'
  ),
  // Or CUDA / NVENC on Windows / Linux with NVIDIA GPUs:
  // hardwareContext: NodeAv.HardwareContext.create(NodeAv.AV_HWDEVICE_TYPE_CUDA)
});
```

### High-Throughput Node.js Streaming Transcoder
```typescript
import http from 'node:http';
import { Readable } from 'node:stream';
import {
  Input,
  Output,
  Conversion,
  ALL_FORMATS,
  ReadableStreamSource,
  FilePathTarget,
  Mp4OutputFormat,
  Quality
} from 'mediabunny';
import { registerMediabunnyServer } from '@mediabunny/server';

registerMediabunnyServer();

const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST') return res.writeHead(405).end();

  const webStream = Readable.toWeb(req) as ReadableStream<Uint8Array>;
  const input = new Input({
    source: new ReadableStreamSource(webStream),
    formats: ALL_FORMATS
  });

  const outputPath = `./uploads/processed-${Date.now()}.mp4`;
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'fragmented' }),
    target: new FilePathTarget(outputPath)
  });

  try {
    const conversion = await Conversion.init({
      input,
      output,
      video: {
        width: 1280,
        quality: new Quality('medium')
      },
      audio: {
        codec: 'aac',
        quality: new Quality('high')
      }
    });

    await conversion.execute();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'success', path: outputPath }));
  } catch (err) {
    res.writeHead(500).end(String(err));
  }
});

server.listen(3000);
```

---

## 4. Multi-Bitrate HLS Generation

You can generate HLS video on-the-fly with adaptive bitrate (ABR) track fan-out:

```typescript
import {
  Input,
  Output,
  Conversion,
  HlsOutputFormat,
  BlobSource,
  Quality,
  ALL_FORMATS
} from 'mediabunny';

const input = new Input({
  source: new BlobSource(sourceFile),
  formats: ALL_FORMATS
});

const output = new Output({
  format: new HlsOutputFormat({
    segmentDuration: 6.0, // 6-second fragments
  }),
  // Target can store segments into an object or cloud storage
  target: customHlsTarget
});

// Fan out 1 input track into 3 ABR renditions
const conversion = await Conversion.init({
  input,
  output,
  video: [
    { height: 1080, quality: new Quality('high') },
    { height: 720,  quality: new Quality('medium') },
    { height: 480,  quality: new Quality('low') },
  ],
  audio: {
    codec: 'aac',
    quality: new Quality('high')
  }
});

await conversion.execute();
```
