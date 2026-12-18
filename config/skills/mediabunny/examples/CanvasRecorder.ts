import {
  Output,
  Mp4OutputFormat,
  WebMOutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  Quality
} from 'mediabunny';

export interface RecorderOptions {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  frameRate?: number;
  format?: 'mp4' | 'webm';
  quality?: 'low' | 'medium' | 'high';
  keyFrameInterval?: number;
}

export class CanvasRecorder {
  private output: Output | null = null;
  private videoSource: CanvasSource | null = null;
  private audioSource: AudioBufferSource | null = null;
  private isRecording: boolean = false;
  private frameRate: number;
  private options: RecorderOptions;

  constructor(options: RecorderOptions) {
    this.options = options;
    this.frameRate = options.frameRate ?? 30;
  }

  /**
   * Start recording session.
   */
  public async start(): Promise<void> {
    const isWebM = this.options.format === 'webm';
    const outputFormat = isWebM
      ? new WebMOutputFormat()
      : new Mp4OutputFormat({ fastStart: 'in-memory' });

    this.output = new Output({
      format: outputFormat,
      target: new BufferTarget()
    });

    this.videoSource = new CanvasSource(this.options.canvas, {
      codec: isWebM ? 'vp9' : 'avc',
      quality: new Quality(this.options.quality ?? 'high'),
      keyFrameInterval: this.options.keyFrameInterval ?? 2.0
    });

    this.output.addVideoTrack(this.videoSource, { frameRate: this.frameRate });

    await this.output.start();
    this.isRecording = true;
  }

  /**
   * Add a frame from the current canvas state at the specified frame index.
   * Awaiting this method is CRITICAL for encoder backpressure.
   */
  public async addFrame(frameIndex: number): Promise<void> {
    if (!this.isRecording || !this.videoSource) {
      throw new Error('Recorder is not active.');
    }

    const timestamp = frameIndex / this.frameRate;
    const duration = 1 / this.frameRate;

    // Propagate encoder backpressure
    await this.videoSource.add(timestamp, duration);
  }

  /**
   * Optional: Add audio soundtrack from Web Audio AudioBuffer before finalization.
   */
  public async addAudioBuffer(audioBuffer: AudioBuffer): Promise<void> {
    if (!this.output) throw new Error('Output not initialized.');

    this.audioSource = new AudioBufferSource({
      codec: this.options.format === 'webm' ? 'opus' : 'aac',
      quality: new Quality(this.options.quality ?? 'high')
    });

    this.output.addAudioTrack(this.audioSource);
    await this.audioSource.add(audioBuffer);
    this.audioSource.close();
  }

  /**
   * Finalize the recording and return a playable Blob and object URL.
   */
  public async stop(): Promise<{ blob: Blob; url: string }> {
    if (!this.isRecording || !this.output || !this.videoSource) {
      throw new Error('Recorder is not running.');
    }

    this.videoSource.close();
    await this.output.finalize();
    this.isRecording = false;

    const buffer = this.output.target.buffer!;
    const mimeType = this.output.format.mimeType;
    const blob = new Blob([buffer], { type: mimeType });
    const url = URL.createObjectURL(blob);

    return { blob, url };
  }

  /**
   * Abort and discard active recording.
   */
  public async cancel(): Promise<void> {
    if (this.output) {
      await this.output.cancel();
    }
    this.isRecording = false;
  }
}
