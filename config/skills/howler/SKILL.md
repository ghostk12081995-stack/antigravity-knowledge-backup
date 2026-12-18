---
name: howler
description: Master Web Audio & HTML5 Audio development with Howler.js. Use when implementing sound effects (SFX), background music (BGM) streaming, audio sprites, 3D spatial/positional audio, stereo panning, audio fading/crossfading, mobile autoplay unlocking, and managing audio lifecycle/memory in React, Next.js, Vue, games, and web apps.
---

# Howler.js Skill Guide

Howler.js (`howler`) is the standard modern audio library for the web. It uses the low-latency Web Audio API by default and falls back gracefully to HTML5 Audio.

---

## 1. Installation & Imports

```bash
npm install howler
npm install --save-dev @types/howler
```

### Import Styles
```typescript
// ES Module / TypeScript
import { Howl, Howler } from 'howler';

// CommonJS
const { Howl, Howler } = require('howler');

// SSR / Next.js Guard (Howler touches window/AudioContext)
let HowlClass: typeof Howl;
if (typeof window !== 'undefined') {
  HowlClass = require('howler').Howl;
}
```

---

## 2. Core Architecture: `Howl` vs `Howler`

- **`Howl`**: Represents an individual sound or collection of sound sprites. Manages playback, looping, volume, seeking, fading, and spatial properties per sound instance.
- **`Howler`**: Global core controller. Manages master volume, global mute, audio codec detection, the underlying Web Audio `AudioContext`, and listener 3D positioning.

---

## 3. Web Audio vs HTML5 Audio (`html5: boolean`)

> [!IMPORTANT]
> The single most critical configuration option in Howler is `html5: true` vs `false`.

| Feature / Criteria | Web Audio (`html5: false`, Default) | HTML5 Audio (`html5: true`) |
| :--- | :--- | :--- |
| **Best For** | Short SFX, UI clicks, game sounds (< 5s) | Long background music (BGM), podcasts, voiceovers (> 5s) |
| **Memory Usage** | Decodes entire audio file into uncompressed RAM buffer | Streams directly from network, minimal RAM footprint |
| **Latency** | Near-zero latency (accurate to milliseconds) | Higher initial latency |
| **Simultaneous Plays** | Unlimited concurrent channels | Limited by browser audio element pools |
| **Spatial / 3D Audio** | Full support (`pos()`, `orientation()`, panner) | Not supported |
| **Stereo Panning** | Full support (`stereo()`) | Not supported |
| **Rate / Pitch Shift** | Smooth rate changes | Browser-dependent, often choppy |
| **CORS Required** | Yes (AudioContext fails without CORS headers) | Standard media streaming (no strict CORS required) |

```typescript
// 1. Short SFX (Low Latency, Web Audio API)
const sfxLaser = new Howl({
  src: ['/audio/laser.webm', '/audio/laser.mp3'],
  volume: 0.8,
  html5: false // default
});

// 2. Background Music / Streaming (HTML5 Audio, Low Memory)
const bgmTheme = new Howl({
  src: ['/audio/theme-music.webm', '/audio/theme-music.mp3'],
  volume: 0.5,
  html5: true, // MUST be true for large audio files!
  loop: true,
  preload: true
});
```

---

## 4. Howl Configuration & Events

```typescript
const sound = new Howl({
  src: ['/audio/explosion.webm', '/audio/explosion.mp3'],
  volume: 0.7,
  loop: false,
  preload: true, // true | false | 'metadata'
  autoplay: false,
  rate: 1.0, // 0.5 to 4.0
  pool: 5, // Number of pre-allocated audio nodes for rapid triggers

  // Event callbacks
  onload: () => {
    console.log('Audio buffer decoded and ready!');
  },
  onloaderror: (id, error) => {
    console.error('Failed to load audio source:', error);
  },
  onplayerror: (id, error) => {
    // Triggers if browser blocks autoplay
    console.warn('Autoplay blocked. Waiting for user interaction...');
    sound.once('unlock', () => {
      sound.play();
    });
  },
  onplay: (id) => console.log('Playing sound ID:', id),
  onend: (id) => console.log('Sound ended:', id),
  onpause: (id) => console.log('Sound paused:', id),
  onstop: (id) => console.log('Sound stopped:', id),
  onfade: (id) => console.log('Fade complete:', id)
});
```

---

## 5. Playback & Sound IDs

Each call to `sound.play()` returns a unique numeric `soundId`. You can control all instances simultaneously or target a specific soundId.

```typescript
// Play and get unique instance ID
const id1 = sound.play();
const id2 = sound.play();

// Control specific instance
sound.volume(0.3, id1);
sound.rate(1.5, id2);

// Control all active instances of this sound
sound.pause(); // pauses all instances
sound.volume(0.5); // sets volume for all instances
sound.stop(); // stops all instances
```

---

## 6. Audio Sprites

Audio sprites combine multiple sound effects into a single audio file, reducing HTTP requests and bypassing mobile audio limits.

```typescript
const fxSprite = new Howl({
  src: ['/audio/game-fx.webm', '/audio/game-fx.mp3'],
  sprite: {
    laser: [0, 450],          // [offsetMs, durationMs]
    explosion: [1000, 1800],
    coin: [3000, 320],
    ambience: [4000, 10000, true] // [offsetMs, durationMs, loop]
  }
});

// Play by sprite key
const laserId = fxSprite.play('laser');
fxSprite.play('coin');

// Stop a specific sprite
fxSprite.stop(laserId);
```

---

## 7. Fading & Crossfading

```typescript
// Fade in from 0 to 0.8 over 2000ms
const id = bgm.play();
bgm.fade(0, 0.8, 2000, id);

// Crossfade between two BGM tracks
function crossfade(trackOut: Howl, trackIn: Howl, durationMs = 1500) {
  const currentVol = trackOut.volume();
  trackOut.fade(currentVol, 0, durationMs);
  trackOut.once('fade', () => {
    trackOut.stop();
  });

  trackIn.volume(0);
  const inId = trackIn.play();
  trackIn.fade(0, currentVol, durationMs, inId);
}
```

---

## 8. Spatial Audio (3D) & Stereo Panning

> [!NOTE]
> Spatial and stereo audio require Web Audio API (`html5: false`).

### Stereo Panning (2D)
```typescript
const uiSound = new Howl({
  src: ['/audio/click.mp3'],
  stereo: -0.8 // -1.0 (full left) to +1.0 (full right)
});
uiSound.play();

// Update dynamically during playback
uiSound.stereo(0.5, soundId);
```

### 3D Positional Audio
```typescript
// 1. Position the sound source in 3D world space
const engineSound = new Howl({
  src: ['/audio/engine.mp3'],
  loop: true
});

const soundId = engineSound.play();
engineSound.pos(10, 0, 5, soundId); // x, y, z

// Configure distance attenuation
engineSound.pannerAttr({
  panningModel: 'HRTF',       // 'HRTF' (realistic) or 'equalpower'
  refDistance: 1,             // Distance where volume starts reducing
  maxDistance: 1000,          // Max distance heard
  rolloffFactor: 1,           // Drop-off rate
  distanceModel: 'inverse'    // 'inverse', 'linear', or 'exponential'
}, soundId);

// 2. Position the listener (camera / player)
Howler.pos(0, 0, 0); // Listener at origin
Howler.orientation(0, 0, -1, 0, 1, 0); // Facing -Z, Up is +Y
```

---

## 9. Global `Howler` Controls

```typescript
// Master volume (0.0 to 1.0)
Howler.volume(0.8);

// Global mute / unmute
Howler.mute(true);
Howler.mute(false);

// Stop all sounds currently playing across all Howl instances
Howler.stop();

// Codec check before choosing audio format
if (Howler.codecs('webm')) {
  console.log('Browser supports WebM Opus!');
}

// Access native Web Audio context (e.g. for visualizers or custom nodes)
const ctx = Howler.ctx;
const masterGain = Howler.masterGain;
```

---

## 10. Memory Management & Lifecycle

```typescript
// Stop and release audio buffers / elements from memory
sound.unload();

// Unload all sounds and close global AudioContext
Howler.unload();
```

---

## 11. React Integration Pattern

```tsx
import React, { useEffect, useRef } from 'react';
import { Howl } from 'howler';

export function AudioButton() {
  const soundRef = useRef<Howl | null>(null);

  useEffect(() => {
    soundRef.current = new Howl({
      src: ['/audio/pop.webm', '/audio/pop.mp3'],
      volume: 0.6
    });

    return () => {
      // CRITICAL: Prevent memory leaks on unmount
      soundRef.current?.unload();
    };
  }, []);

  const handleClick = () => {
    soundRef.current?.play();
  };

  return <button onClick={handleClick}>Play Click</button>;
}
```

---

## 12. Troubleshooting & Common Pitfalls

1. **Memory Ballooning on Mobile**:
   - Cause: Loading 5MB+ MP3s with default `html5: false` decodes raw PCM audio into RAM.
   - Fix: Always pass `html5: true` for songs, music, podcasts, or long ambient tracks.

2. **CORS Error with Web Audio**:
   - Cause: Web Audio requires CORS headers (`Access-Control-Allow-Origin: *`) if audio files are served from a CDN or external domain.
   - Fix: Configure CDN CORS headers or use `html5: true` if spatial/exact timing isn't required.

3. **No Sound on First Click (Autoplay Policy)**:
   - Modern browsers pause `AudioContext` until user interaction.
   - Howler automatically hooks into `window.addEventListener('touchstart' | 'touchend' | 'click')` to resume `Howler.ctx`.
   - If audio still fails, attach a resume trigger:
     ```typescript
     if (Howler.ctx && Howler.ctx.state === 'suspended') {
       Howler.ctx.resume();
     }
     ```

4. **SSR Crash (`window is not defined`)**:
   - Guard Howler instantiation with `typeof window !== 'undefined'` or initialize inside `useEffect` / `onMounted`.
