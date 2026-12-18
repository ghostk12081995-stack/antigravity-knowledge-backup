---
name: premiere-motion-graphics
description: Master Motion Graphics in Adobe Premiere Pro based on "Creating Motion Graphics in Adobe Premiere Pro" (Navin Kulshreshtha / Apress) — keyframe easing, velocity curves, PSD layer rigging, Ken Burns pan/zoom, Essential Graphics (MOGRT), lower thirds, responsive design, track mattes, and motion blur.
---

# Creating Motion Graphics in Adobe Premiere Pro

Comprehensive guide and operational runbook for producing broadcast-quality Motion Graphics directly inside Adobe Premiere Pro, derived from the core principles of *Creating Motion Graphics in Adobe Premiere Pro* (Navin Kulshreshtha / Apress) and integrated with the Premiere Pro MCP bridge.

---

## 1. Core Principles of Motion in Premiere Pro

### A. The 4 Transform Coordinates
Every graphic or clip layer operates on 4 primary spatial & temporal properties:
- **Anchor Point (`[x, y]`)**: The pivot point for all Scale and Rotation transformations.
  - *Golden Rule*: Always position the Anchor Point **BEFORE** setting keyframes. Moving it after keyframes are created alters the position path.
  - Example: For a swinging needle or door opening, set Anchor Point to the hinge/base, not the center.
- **Position (`[x, y]`)**: Coordinates across timeline resolution (e.g., $1920 \times 1080$ or $3840 \times 2160$).
- **Scale (Uniform / Non-Uniform)**: Percentage magnification. Uncheck "Uniform Scale" to create squeeze, stretch, or bar-wipes.
- **Rotation (`degrees`)**: Angular rotation around Anchor Point.
- **Opacity**: Transparency blending (with Blend Modes like Screen, Multiply, Overlay).

---

## 2. Keyframing & Interpolation Mastery

Bad motion graphics look robotic because of **Linear interpolation**. Professional motion graphics always use **Bezier curves & Velocity Easing**.

### Interpolation Modes:
1. **Linear**: Constant speed. Use only for mechanical conveyors, spinning continuous loops, or timecode overlays.
2. **Ease In (Deceleration)**: Fast start, slows down smoothly into the final position. Ideal for elements entering the screen.
3. **Ease Out (Acceleration)**: Starts slow and accelerates. Ideal for elements exiting the screen.
4. **Bezier / Continuous Bezier**: Gives handles in the Effect Controls timeline to create custom velocity curves (e.g. sharp burst out, long smooth glide to stop).
5. **Hold Keyframe**: Instant jump with no in-between frames. Crucial for flashing text, stop-motion effects, or syncopated beat cuts.

### The Professional Velocity Curve ("The Snappy Pop"):
To achieve modern commercial motion (like Apple/Nike ads):
- Keyframe 1 ($t=0$): Position off-screen / Scale $0\%$.
- Curve: Pull the right handle of Keyframe 1 steep upward, and the left handle of Keyframe 2 flat.
- Result: 80% of the movement occurs in the first 20% of the duration, followed by a buttery-smooth gentle landing.

---

## 3. Layered PSD Logo & Illustration Rigging

Premiere Pro can import Adobe Photoshop (`.psd`) files directly without flattening:
1. **Import Dialog**: Choose **Import as: Individual Layers** or **Sequence**.
2. **Layer Stacking**: Place each layer on successive video tracks (V1: Background, V2: Base/Ring, V3: Needle/Icon, V4: Text/Brand).
3. **Staggered Animation Timing**:
   - Do NOT animate everything at the same moment.
   - Offset the start of each layer by 3 to 6 frames (Cascade / Stagger effect).
   - Layer 1 (Ring) scales up $0\% \to 105\% \to 100\%$ (Overshoot bounce).
   - Layer 2 (Needle) starts 4 frames later: Rotates from $-180^\circ \to +20^\circ \to 0^\circ$.
   - Layer 3 (Brand Text) fades in with a gentle slide-up ($y + 40 \to y$).

---

## 4. Ken Burns Photo Animation (Pan & Scan)

For historical photos, photo montages, or product stills (like the seasonal photos in the Apress course):

### Standard Dynamic Camera Move:
1. **Slow Push-In (Focus/Drama)**:
   - Start ($t=0$): Scale $100\%$, Position center.
   - End ($t=5\text{s}$): Scale $112\%$, Position drifted toward subject's eyes/key detail.
   - Interpolation: Continuous Bezier / Auto Bezier for zero abrupt stops.
2. **Slow Pull-Out (Reveal/Context)**:
   - Start: Scale $115\%$, Position on detail.
   - End: Scale $100\%$, Position centered.
3. **Lateral Drifting Pan**:
   - Gentle horizontal pan across landscape while maintaining subtle $105\% \to 108\%$ micro-scale to prevent static feel.

---

## 5. Essential Graphics & MOGRT Architecture

### A. Responsive Design - Time (Intro/Outro Pinning)
In the Essential Graphics panel:
- Define **Intro Duration** (e.g. 1 second) and **Outro Duration** (e.g. 1 second).
- Any keyframes inside the Intro and Outro zones remain fixed at full speed when the editor stretches or shrinks the title on the timeline.

### B. Responsive Design - Position (Pinning)
- Pin background boxes/shapes to the text layer.
- When the user modifies text (e.g. from a 4-letter name to a 20-letter name), the background shape dynamically resizes without manual keyframe adjustments.

### C. Lower Thirds Best Practices:
- Hierarchy: Name in Bold/Heavy font (size ~48–56pt), Subtitle/Role in Regular/Light font (size ~28–34pt).
- Safe Margins: Always keep text inside Title Safe ($80\%$ of frame boundary).
- Contrast: Use semi-transparent dark backing rectangles or subtle drop shadows when placed over varied video backgrounds.

---

## 6. High-End Motion Polish: Transform Effect & Motion Blur

Built-in Motion in Premiere does not produce natural motion blur. To get cinema-grade motion blur:
1. Keep the base clip/graphic static.
2. Apply the **Transform** effect (`Distort > Transform`) to the clip or an Adjustment Layer above it.
3. Uncheck **Use Composition's Shutter Angle**.
4. Set **Shutter Angle**:
   - `180°`: Standard cinematic motion blur (1/50s shutter equivalent).
   - `360°`: High stylized motion blur (great for whip pans, fast lower third swipes, and pop-ins).
5. Animate Position/Scale inside the Transform effect instead of the standard Motion tab.

---

## 7. Track Matte Transitions (Shapes as Windows)

Create dynamic reveals using shapes as masks:
1. Place Video/Photo on Track V1.
2. Create an animating Shape/Text layer on Track V2 (e.g. a growing circle, expanding vertical bar, or bold title text).
3. Apply effect **Track Matte Key** (`Keying > Track Matte Key`) to the clip on V1.
4. Set **Matte**: `Video 2`, **Composite Using**: `Matte Alpha` (or `Matte Luma`).
5. Result: Video only shows through the animating shape or text letters!

---

## 8. Premiere Pro MCP Automation Recipes

When automating motion graphics via MCP in this environment:
- **`build_motion_graphics_demo`**: Automates laying out stills, adding transitions, and applying subtle scale animation.
- **`import_mogrt`**: Imports `.mogrt` templates into active sequences.
- **`add_text_overlay`**: Inserts lower thirds or titles with text field overrides.
- **`add_keyframe` & `set_keyframe_interpolation`**: Automates precision keyframing on timeline clips.
