import { Howl, Howler } from 'howler';

export interface SoundConfig {
  src: string[];
  volume?: number;
  loop?: boolean;
  html5?: boolean;
  sprite?: { [key: string]: [number, number, boolean?] };
}

export class SoundManager {
  private static instance: SoundManager;

  private sfxMap: Map<string, Howl> = new Map();
  private currentBgm: Howl | null = null;
  private currentBgmKey: string | null = null;
  private bgmMap: Map<string, Howl> = new Map();

  private isMuted: boolean = false;
  private sfxVolume: number = 0.8;
  private bgmVolume: number = 0.5;

  private constructor() {
    this.restorePreferences();
  }

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  // --- Sound Effects (SFX) Registration & Playback ---

  public registerSfx(key: string, config: SoundConfig): void {
    if (this.sfxMap.has(key)) return;

    const sound = new Howl({
      src: config.src,
      volume: (config.volume ?? 1) * this.sfxVolume,
      loop: config.loop ?? false,
      html5: false, // SFX uses low-latency Web Audio API
      sprite: config.sprite,
      preload: true
    });

    this.sfxMap.set(key, sound);
  }

  public playSfx(key: string, spriteName?: string): number | null {
    if (this.isMuted) return null;
    const sound = this.sfxMap.get(key);
    if (!sound) {
      console.warn(`[SoundManager] SFX "${key}" not registered.`);
      return null;
    }
    return sound.play(spriteName);
  }

  // --- Background Music (BGM) Streaming & Crossfading ---

  public registerBgm(key: string, src: string[]): void {
    if (this.bgmMap.has(key)) return;

    const bgm = new Howl({
      src,
      volume: this.bgmVolume,
      loop: true,
      html5: true, // MUST use HTML5 audio streaming for large BGM files!
      preload: true
    });

    this.bgmMap.set(key, bgm);
  }

  public playBgm(key: string, crossfadeDuration: number = 1500): void {
    if (this.currentBgmKey === key && this.currentBgm?.playing()) return;

    const nextBgm = this.bgmMap.get(key);
    if (!nextBgm) {
      console.warn(`[SoundManager] BGM "${key}" not registered.`);
      return;
    }

    if (this.currentBgm && this.currentBgm.playing()) {
      const prevBgm = this.currentBgm;
      prevBgm.fade(prevBgm.volume(), 0, crossfadeDuration);
      prevBgm.once('fade', () => {
        prevBgm.stop();
      });
    }

    nextBgm.volume(0);
    nextBgm.play();
    nextBgm.fade(0, this.bgmVolume, crossfadeDuration);

    this.currentBgm = nextBgm;
    this.currentBgmKey = key;
  }

  public stopBgm(fadeOutDuration: number = 1000): void {
    if (!this.currentBgm) return;

    const activeBgm = this.currentBgm;
    activeBgm.fade(activeBgm.volume(), 0, fadeOutDuration);
    activeBgm.once('fade', () => {
      activeBgm.stop();
      this.currentBgm = null;
      this.currentBgmKey = null;
    });
  }

  // --- Volume & Mute Controls ---

  public setMasterVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    Howler.volume(clamped);
    this.savePreferences();
  }

  public setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.sfxMap.forEach((sound) => sound.volume(this.sfxVolume));
    this.savePreferences();
  }

  public setBgmVolume(vol: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, vol));
    if (this.currentBgm) {
      this.currentBgm.volume(this.bgmVolume);
    }
    this.savePreferences();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    Howler.mute(this.isMuted);
    this.savePreferences();
    return this.isMuted;
  }

  // --- Cleanup ---

  public cleanup(): void {
    this.sfxMap.forEach((sound) => sound.unload());
    this.sfxMap.clear();

    this.bgmMap.forEach((sound) => sound.unload());
    this.bgmMap.clear();

    this.currentBgm = null;
    this.currentBgmKey = null;
    Howler.unload();
  }

  // --- Persistence ---

  private savePreferences(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('sound_prefs', JSON.stringify({
        muted: this.isMuted,
        sfxVolume: this.sfxVolume,
        bgmVolume: this.bgmVolume
      }));
    } catch {}
  }

  private restorePreferences(): void {
    if (typeof window === 'undefined') return;
    try {
      const data = localStorage.getItem('sound_prefs');
      if (data) {
        const parsed = JSON.parse(data);
        this.isMuted = !!parsed.muted;
        this.sfxVolume = parsed.sfxVolume ?? 0.8;
        this.bgmVolume = parsed.bgmVolume ?? 0.5;
        Howler.mute(this.isMuted);
      }
    } catch {}
  }
}

export const soundManager = SoundManager.getInstance();
