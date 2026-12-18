import {
  Input,
  Output,
  Conversion,
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Mp4OutputFormat,
  WebMOutputFormat,
  CanvasSink,
  Quality,
  type VideoCodec,
  type AudioCodec
} from 'mediabunny';

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  rotation: number;
  videoCodec: string | null;
  audioCodec: string | null;
  hasAudio: boolean;
  mimeType: string;
}

export interface ConvertOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  format?: 'mp4' | 'webm';
  trim?: { start: number; end: number };
  onProgress?: (progress: number, processedSeconds: number) => void;
  signal?: AbortSignal;
}

export class VideoConverter {
  /**
   * Extract comprehensive metadata from any video/audio file.
   */
  public static async getMetadata(file: File | Blob): Promise<VideoMetadata> {
    const input = new Input({
      source: new BlobSource(file),
      formats: ALL_FORMATS
    });

    const duration = await input.computeDuration();
    const mimeType = await input.getMimeType();
    const videoTrack = await input.getPrimaryVideoTrack();
    const audioTrack = await input.getPrimaryAudioTrack();

    let width = 0;
    let height = 0;
    let rotation = 0;
    let videoCodec: string | null = null;
    let audioCodec: string | null = null;

    if (videoTrack) {
      width = await videoTrack.getDisplayWidth();
      height = await videoTrack.getDisplayHeight();
      rotation = await videoTrack.getRotation();
      videoCodec = await videoTrack.getCodec();
    }

    if (audioTrack) {
      audioCodec = await audioTrack.getCodec();
    }

    return {
      duration,
      width,
      height,
      rotation,
      videoCodec,
      audioCodec,
      hasAudio: !!audioTrack,
      mimeType
    };
  }

  /**
   * Extract thumbnail canvas frames at evenly distributed intervals.
   */
  public static async generateThumbnails(
    file: File | Blob,
    count: number = 10,
    thumbWidth: number = 240
  ): Promise<{ timestamp: number; dataUrl: string }[]> {
    const input = new Input({
      source: new BlobSource(file),
      formats: ALL_FORMATS
    });

    const videoTrack = await input.getPrimaryVideoTrack();
    if (!videoTrack) throw new Error('Input media file contains no video track.');

    const firstTime = await videoTrack.getFirstTimestamp();
    const duration = await videoTrack.computeDuration();
    const timestamps = Array.from(
      { length: count },
      (_, i) => firstTime + (i * (duration - firstTime)) / count
    );

    const sink = new CanvasSink(videoTrack, {
      width: thumbWidth,
      fit: 'contain'
    });

    const thumbnails: { timestamp: number; dataUrl: string }[] = [];

    for await (const wrapped of sink.canvasesAtTimestamps(timestamps)) {
      if (wrapped) {
        const canvas = wrapped.canvas as HTMLCanvasElement;
        thumbnails.push({
          timestamp: wrapped.timestamp,
          dataUrl: canvas.toDataURL('image/jpeg', 0.8)
        });
      }
    }

    return thumbnails;
  }

  /**
   * Transcode, compress, or trim a media file directly in-browser.
   */
  public static async convert(
    file: File | Blob,
    options: ConvertOptions = {}
  ): Promise<{ buffer: Uint8Array; mimeType: string }> {
    const input = new Input({
      source: new BlobSource(file),
      formats: ALL_FORMATS
    });

    const isWebM = options.format === 'webm';
    const outputFormat = isWebM
      ? new WebMOutputFormat()
      : new Mp4OutputFormat({ fastStart: 'in-memory' });

    const output = new Output({
      format: outputFormat,
      target: new BufferTarget()
    });

    const qualityPreset = options.quality ?? 'medium';

    const conversion = await Conversion.init({
      input,
      output,
      tracks: 'primary',
      video: {
        width: options.maxWidth,
        height: options.maxHeight,
        fit: 'contain',
        quality: new Quality(qualityPreset)
      },
      audio: {
        codec: isWebM ? ('opus' as AudioCodec) : ('aac' as AudioCodec),
        quality: new Quality(qualityPreset)
      },
      trim: options.trim
    });

    if (!conversion.isValid) {
      throw new Error(`Conversion configuration is invalid: ${JSON.stringify(conversion.discardedTracks)}`);
    }

    if (options.onProgress) {
      conversion.onProgress = (prog, time) => {
        options.onProgress?.(prog, time);
      };
    }

    // Handle abort signal
    if (options.signal) {
      options.signal.addEventListener('abort', () => {
        void conversion.cancel();
      });
    }

    await conversion.execute();

    return {
      buffer: output.target.buffer!,
      mimeType: output.format.mimeType
    };
  }
}
