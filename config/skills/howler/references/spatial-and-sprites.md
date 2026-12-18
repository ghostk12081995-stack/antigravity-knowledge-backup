# Howler.js: Spatial Audio, Audio Sprites & Web Audio Graph

This reference covers advanced workflows in Howler.js: building and consuming audio sprites, syncing 3D spatial audio with 3D engines (Three.js / React Three Fiber), and tapping the Web Audio graph for real-time visualization.

---

## 1. Audio Sprites Workflow

Audio sprites combine dozens or hundreds of sound effects into a single audio file and a JSON map. This dramatically reduces network roundtrips, optimizes loading, and works around mobile OS limits on simultaneous media elements.

### Generating Sprites with `audiosprite` CLI
Install the tool:
```bash
npm install -g audiosprite
```

Run against a folder of sound effects:
```bash
audiosprite --output public/audio/game-sfx \
  --format howler \
  --export webm,mp3 \
  --bitrate 128 \
  --gap 0.5 \
  raw-sounds/*.wav
```

This generates:
1. `game-sfx.webm`
2. `game-sfx.mp3`
3. `game-sfx.json` (Formatted directly for Howler.js):

```json
{
  "src": ["/audio/game-sfx.webm", "/audio/game-sfx.mp3"],
  "sprite": {
    "laser": [0, 420],
    "explosion": [1000, 1850],
    "coin": [3000, 310],
    "jump": [3500, 240],
    "bg_loop": [4000, 16000, true]
  }
}
```

### Loading in Howler
```typescript
import sfxConfig from '@/public/audio/game-sfx.json';
import { Howl } from 'howler';

const sfx = new Howl(sfxConfig);

// Trigger individual sprites
sfx.play('coin');
sfx.play('explosion');
```

---

## 2. 3D Spatial Audio & Three.js / R3F Sync

Howler supports Web Audio's 3D PannerNode when `html5: false`.

### Coordinate System
- `X`: Left (-) / Right (+)
- `Y`: Down (-) / Up (+)
- `Z`: Forward (-) / Backward (+)

### Panner Attributes Configuration
```typescript
sound.pannerAttr({
  panningModel: 'HRTF', // 'HRTF' simulates realistic binaural sound filtering; 'equalpower' is cheaper
  distanceModel: 'inverse', // 'linear' | 'inverse' | 'exponential'
  refDistance: 1, // Distance at which volume begins to attenuate
  maxDistance: 1000, // Distance beyond which sound is silent
  rolloffFactor: 1, // How quickly sound drops off (higher = steeper decay)
  coneInnerAngle: 360, // Angle within which directional sound has no volume reduction
  coneOuterAngle: 360,
  coneOuterGain: 0
});
```

### Syncing Listener with Three.js Camera
In your render loop or `useFrame` hook:

```typescript
import { Howler } from 'howler';
import * as THREE from 'three';

const forward = new THREE.Vector3();
const up = new THREE.Vector3();

export function updateHowlerListener(camera: THREE.Camera) {
  // 1. Update listener position
  Howler.pos(camera.position.x, camera.position.y, camera.position.z);

  // 2. Extract forward and up vectors
  camera.getWorldDirection(forward);
  up.copy(camera.up).applyQuaternion(camera.quaternion);

  // 3. Set orientation (forwardX, forwardY, forwardZ, upX, upY, upZ)
  Howler.orientation(
    forward.x, forward.y, forward.z,
    up.x, up.y, up.z
  );
}
```

### Syncing Sound Source with Three.js Object3D
```typescript
export function updateSoundPosition(sound: Howl, soundId: number, object: THREE.Object3D) {
  const worldPos = new THREE.Vector3();
  object.getWorldPosition(worldPos);
  sound.pos(worldPos.x, worldPos.y, worldPos.z, soundId);
}
```

---

## 3. Real-Time Audio Visualization (AnalyserNode)

Howler exposes `Howler.ctx` (the `AudioContext`) and `Howler.masterGain`. You can wire an `AnalyserNode` to tap master output or a specific sound node.

```typescript
import { Howler } from 'howler';

export function createVisualizerAnalyser() {
  if (!Howler.ctx) return null;

  const ctx = Howler.ctx;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 256;

  // Intercept master gain
  Howler.masterGain.connect(analyser);

  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  return {
    analyser,
    getFrequencyData: () => {
      analyser.getByteFrequencyData(dataArray);
      return dataArray;
    }
  };
}
```
