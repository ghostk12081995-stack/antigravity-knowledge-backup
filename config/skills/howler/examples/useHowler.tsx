import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Howl, Howler } from 'howler';

interface UseAudioOptions {
  src: string[];
  volume?: number;
  loop?: boolean;
  autoplay?: boolean;
  html5?: boolean;
  rate?: number;
}

export function useAudio(options: UseAudioOptions) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [duration, setDuration] = useState(0);
  const [seek, setSeek] = useState(0);

  const soundRef = useRef<Howl | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    // Instantiate Howl instance
    const sound = new Howl({
      src: options.src,
      volume: options.volume ?? 1,
      loop: options.loop ?? false,
      autoplay: options.autoplay ?? false,
      html5: options.html5 ?? false,
      rate: options.rate ?? 1.0,
      onload: () => {
        setIsLoaded(true);
        setDuration(sound.duration());
      },
      onplay: () => setIsPlaying(true),
      onpause: () => setIsPlaying(false),
      onstop: () => {
        setIsPlaying(false);
        setSeek(0);
      },
      onend: () => {
        if (!options.loop) {
          setIsPlaying(false);
          setSeek(0);
        }
      }
    });

    soundRef.current = sound;

    return () => {
      // Clean up to prevent memory leaks
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      sound.unload();
    };
  }, [options.src]);

  // Update track seek position while playing
  useEffect(() => {
    const updateSeek = () => {
      if (soundRef.current && isPlaying) {
        const currentSeek = soundRef.current.seek();
        if (typeof currentSeek === 'number') {
          setSeek(currentSeek);
        }
        animFrameRef.current = requestAnimationFrame(updateSeek);
      }
    };

    if (isPlaying) {
      animFrameRef.current = requestAnimationFrame(updateSeek);
    } else if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying]);

  const play = useCallback(() => {
    soundRef.current?.play();
  }, []);

  const pause = useCallback(() => {
    soundRef.current?.pause();
  }, []);

  const stop = useCallback(() => {
    soundRef.current?.stop();
  }, []);

  const setVolume = useCallback((val: number) => {
    soundRef.current?.volume(val);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    soundRef.current?.seek(seconds);
    setSeek(seconds);
  }, []);

  return {
    isPlaying,
    isLoaded,
    duration,
    seek,
    play,
    pause,
    stop,
    setVolume,
    seekTo
  };
}

export function AudioPlayerDemo() {
  const { isPlaying, isLoaded, duration, seek, play, pause, stop, seekTo } = useAudio({
    src: ['/audio/sample-track.webm', '/audio/sample-track.mp3'],
    html5: true, // Streaming for music track
    volume: 0.7
  });

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div style={{ padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', maxWidth: 400 }}>
      <h3>Howler.js Audio Player</h3>
      <p>Status: {isLoaded ? (isPlaying ? 'Playing' : 'Paused') : 'Loading audio...'}</p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <span>{formatTime(seek)}</span>
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={seek}
          onChange={(e) => seekTo(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span>{formatTime(duration)}</span>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={isPlaying ? pause : play} disabled={!isLoaded}>
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button onClick={stop} disabled={!isLoaded}>
          Stop
        </button>
      </div>
    </div>
  );
}
