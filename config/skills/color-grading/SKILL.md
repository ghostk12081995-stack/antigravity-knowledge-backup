---
name: color-grading
description: Professional color grading for video and CapCut PC projects — normalize exposure & white balance, match shots, and build cinematic film looks (Kodak 2383, Kodak Portra, Fuji Eterna, Teal & Orange, Bleach Bypass, Vintage, Bright & Clear) using scopes, curves, wheels, and LUTs.
---

# Professional Color Grading Skill

Grade in the colorist's order, scopes-first — never skip to a look, since a look on top of a cast just bakes it in.

## Workflow

```text
1. Inspect Scopes — read luma, balance, and hue histograms BEFORE touching anything.
2. Normalize — exposure + white balance to neutral.
3. Primary — black/white points, contrast, saturation, vibrance.
4. Match — pull each shot toward the reference hero shot.
5. Secondary — hue curves for skin, sky, and foliage.
6. Look — split-tone with wheels (shadows/highlights) or apply film emulation recipes.
7. Confirm — verify points and skin tone lines (orange 30° bin).
```

---

## 1. Parameters & Ranges

| Group | Params | Range | Description |
| :-- | :-- | :-- | :-- |
| **Tone** | `exposure` / `contrast` | −3…3 EV / 0.5–1.5 | 1 = neutral contrast |
| | `highlights`, `shadows`, `blacks`, `whites` | −1…1 | points & roll-off |
| **White balance** | `temperature` / `tint` | 2000–11000 K / −100…100 | higher = warmer; +tint green, −magenta |
| **Saturation** | `saturation` / `vibrance` | 0–2 / −1…1 | 1 = neutral; vibrance protects skin tones |
| **Wheels (per zone)** | `shadowsHue`/`midsHue`/`highsHue` + `*Amount` | 0–360° / 0–1 | hue push + strength |
| | `shadowsLum` / `midsGamma` / `highsGain` | −0.5…0.5 / 0.5–2 / 0.5–1.5 | per-zone brightness |
| **Curves** | `masterCurve`, `redCurve`, `greenCurve`, `blueCurve` | `[[x,y],…]` 0–1 | S-curves for film roll-off |
| **Hue curves** | `targets[]` = `{targetHue, hueShift, satScale, lumShift}` | ±30° / 0–2 / ±0.5 | Hue-specific adjustments |

Hues:
- `0°`: Red
- `30°`: Orange / Skin tone line
- `60°`: Yellow
- `120°`: Green / Foliage
- `180°`: Cyan
- `210°`: Sky-blue
- `240°`: Blue
- `300°`: Magenta

---

## 2. Cinematic Film Look Recipes

### 🎞️ Kodak 2383 — Hollywood Print
Warm, contrasty; dense blacks, teal shadows, amber highlights.
```json
{
  "contrast": 1.25,
  "saturation": 1.15,
  "vibrance": 0.1,
  "temperature": 6800,
  "blacks": -0.1,
  "whites": 0.05,
  "shadowsHue": 195,
  "shadowsAmount": 0.12,
  "highsHue": 40,
  "highsAmount": 0.12,
  "masterCurve": [[0, 0.02], [0.25, 0.21], [0.75, 0.83], [1, 0.98]]
}
```

### 🌸 Kodak Portra — Warm Negative
Soft, skin-flattering, warm tones with gentle highlights.
```json
{
  "contrast": 1.05,
  "saturation": 1.0,
  "vibrance": 0.15,
  "temperature": 6900,
  "tint": -3,
  "blacks": 0.06,
  "highlights": -0.1,
  "highsHue": 38,
  "highsAmount": 0.08,
  "hueCurves": {
    "targets": [{ "targetHue": 30, "satScale": 1.08, "hueShift": -4 }]
  }
}
```

### 🌿 Fuji Eterna / 3513
Soft, pastel-greenish, milky lifted blacks, cinematic low contrast.
```json
{
  "contrast": 1.05,
  "saturation": 0.95,
  "vibrance": 0.12,
  "temperature": 6300,
  "blacks": 0.08,
  "shadows": 0.1,
  "highlights": -0.15,
  "whites": -0.04,
  "midsHue": 120,
  "midsAmount": 0.08,
  "shadowsHue": 185,
  "shadowsAmount": 0.1,
  "masterCurve": [[0, 0.06], [0.25, 0.27], [0.8, 0.82], [1, 0.95]]
}
```

### 🎬 Teal & Orange — Blockbuster
Cool teal shadows, vibrant warm skin tones.
```json
{
  "contrast": 1.2,
  "saturation": 1.1,
  "vibrance": 0.15,
  "shadowsHue": 210,
  "shadowsAmount": 0.2,
  "highsHue": 30,
  "highsAmount": 0.15,
  "hueCurves": {
    "targets": [{ "targetHue": 30, "satScale": 1.15 }]
  }
}
```

### ☕ Vintage / Faded
Milky blacks, desaturated tones, warm nostalgia.
```json
{
  "contrast": 0.95,
  "saturation": 0.8,
  "temperature": 6700,
  "tint": 4,
  "blacks": 0.12,
  "highlights": -0.1,
  "masterCurve": [[0, 0.1], [0.5, 0.52], [1, 0.92]]
}
```

### ☀️ Clean & Bright (Trong trẻo, tươi sáng)
High clarity, pure whites, vibrant food/lifestyle look, flattering skin.
```json
{
  "exposure": 0.15,
  "contrast": 1.08,
  "saturation": 1.1,
  "vibrance": 0.18,
  "temperature": 6400,
  "highlights": -0.05,
  "shadows": 0.12,
  "whites": 0.05,
  "blacks": -0.02
}
```

---

## 3. CapCut PC Integration

Trong môi trường CapCut Desktop, áp dụng công thức màu bằng cách tạo một **Adjustment Layer (`adjust` track)** hoặc áp dụng trực tiếp lên clip video thông qua `capcut_bridge.py`.

---

## 4. Premiere Pro MCP & Local Sony LUTs Integration

Thư mục LUT Sony chính hãng và kho LUT chuyên dụng được lưu trữ tại `D:\Luts`:

- **Sony Official S-Log3 / S-Gamut3.Cine De-Log to Rec.709**:
  - `D:\Luts\SonyLookProfiles_SLog3_SGamut3Cine\1_SGamut3CineSLog3_To_LC-709.cube`: Chuẩn Low Contrast Rec.709 chính thức của Sony, giữ dynamic range cao, màu sắc trung tính tự nhiên.
  - `D:\Luts\SonyLookProfiles_SLog3_SGamut3Cine\2_SGamut3CineSLog3_To_LC-709TypeA.cube`: Chuẩn Type A – mô phỏng color science của Arri Alexa, làm mềm highlight và tôn màu da người (skin tone) ấm áp dịu mắt.
  - `D:\Luts\SonyLookProfiles_SLog3_SGamut3Cine\3_SGamut3CineSLog3_To_SLog2-709.cube`
  - `D:\Luts\SonyLookProfiles_SLog3_SGamut3Cine\4_SGamut3CineSLog3_To_Cine+709.cube`
- **Creative & Skin LUTs**:
  - `D:\Luts\Slog3cine tvc luts_5.C3695.cube`: TVC Commercial look cho S-Log3.
  - `D:\Luts\Sonnv_FSskin.cube`: Tone da trong trẻo.
  - `D:\Luts\Sonnv_pinkskin.cube`: Tone da hồng hào (Pink skin) cho phái nữ / beauty.
  - `D:\Luts\MOODY LUT 1 - MD1.cube`: Tông màu điện ảnh trầm tối (Moody).

### Cách áp dụng trên Premiere Pro qua MCP:
Sử dụng công cụ MCP `invoke_tool` với `name: "apply_lut"`:
```json
{
  "name": "apply_lut",
  "arguments": {
    "clipId": "<timeline_clip_id>",
    "lutPath": "D:\\Luts\\SonyLookProfiles_SLog3_SGamut3Cine\\2_SGamut3CineSLog3_To_LC-709TypeA.cube",
    "intensity": 100
  }
}
```

---

## 5. TVC Warm Clean Beauty (Sony S-Log3 Type A – Tone Hồng Đào & Background Ấm)

Cấu trúc 2 tầng Adjustment Layer cho footage Sony S-Log3 / chân dung quảng cáo thẩm mỹ & beauty:

### Layer 1: Technical Normalization (Track V2)
- **Input LUT**: `D:\Luts\SonyLookProfiles_SLog3_SGamut3Cine\2_SGamut3CineSLog3_To_LC-709TypeA.cube`
- **White Balance**:
  - `Temperature`: `-1.0` (Khử sắc vàng nhẹ, tạo độ trong trẻo)
  - `Tint`: `+1.2` (Sắc hồng đào nhẹ cho da mặt)
- **Light & Tone**:
  - `Exposure`: `+0.10`
  - `Contrast`: `+8.0`
  - `Whites`: `+12.0` (Men răng sáng tinh khiết, bắt sáng)
  - `Blacks`: `-10.0` (Khử sạch sương mù Log, điểm đen sâu)
- **Creative**:
  - `Vibrance`: `+8.0`

### Layer 2: Creative TVC Contrast & Warm Glow (Track V3)
- **White Balance (Sưởi ấm background & Giữ da hồng đào)**:
  - `Temperature`: `+3.0` (Phủ ánh sáng ấm cúng, sang trọng lên hậu cảnh)
  - `Tint`: `+1.8` (Khóa màu da ở dải hồng đào ấm áp - peach glow, chống vàng da)
- **Tone (Tương phản TVC nổi khối)**:
  - `Contrast`: `+18.0` (Tách lớp cực sâu, nổi bật chủ thể)
  - `Highlights`: `-8.0` (Roll-off highlights mượt mà kiểu phim)
  - `Shadows`: `-8.0` (Vùng tối thoáng đãng, đón ánh sáng ấm)
  - `Whites`: `+10.0` (Lấp lánh nụ cười và ánh mắt)
  - `Blacks`: `-14.0` (Điểm đen chắc chắn, dứt khoát)
- **Creative & Detail**:
  - `Sharpen`: `+15.0` (Sắc nét 4K/2K chuẩn TVC)
  - `Vibrance`: `+18.0` (Da và môi căng mọng, rạng rỡ)
  - `Saturation`: `105.0` (No màu chuẩn truyền hình)

---

## 6. Nha Khoa 2 (Độc quyền – Răng Trắng Trong, Da Trắng Sáng & S-Curve Contrast)

Phong cách chuyên biệt cho video nha khoa thẩm mỹ cao cấp, tập trung đẩy bật độ trắng sáng tinh khiết của men răng, khử sạch ám xanh lá (Green cast) & ám xanh dương (Blue cast ở highlight/shadow), nâng tông da trắng sáng trong trẻo và tạo khối tương phản đường cong chữ S (S-curve contrast) chuẩn TVC:

### Cấu Hình Adjustment Layer (Track V3 - Phủ Toàn Bộ Sequence)
- **Input LUT**: `D:\Luts\Slog3cine tvc luts_5.C3695.cube` (De-Log TVC S-Log3 Resolve)
- **White Balance (Khử Sạch Ám Xanh Lá & Ám Blue, Cân Bằng Trắng Trong Trẻo)**:
  - `Temperature`: `+7.8` (Khử ám blue ở vùng tối & highlight, sưởi ấm ánh sáng môi trường sang trọng)
  - `Tint`: `+9.2` (Bù sắc Magenta mạnh mẽ để triệt tiêu hoàn toàn sắc xanh lá ám từ đèn LED/phòng khám, kéo da về dải trắng hồng đào / cam sáng)
- **Tone (Đường Cong Chữ S - S-Curve Contrast & Răng Trắng Tinh Khiết)**:
  - `Exposure`: `+0.40` (Nâng sáng tổng thể, da mặt và khuôn hình bừng sáng, không bị xỉn tối)
  - `Contrast`: `+35.0` (Độ dốc midtone chữ S mạnh mẽ, tách bạch chủ thể và nền)
  - `Highlights`: `+4.0` (Mở rộng dải sáng vai S-curve, tạo ánh sáng bóng bẩy trên men răng)
  - `Shadows`: `-10.0` (Kéo chân S-curve, vùng tối chắc chắn và sạch sương mù)
  - `Whites`: `+28.0` (Men răng sáng tinh khiết, trắng trong như pha lê, không cháy sáng)
  - `Blacks`: `-20.0` (Điểm đen sâu thẳm, hình ảnh trong suốt, triệt tiêu hoàn toàn hiện tượng đục màu)
- **Creative & Detail**:
  - `Sharpen`: `+20.0` (Tăng độ sắc nét viền răng, hạt mắc cài và chi tiết ánh mắt)
  - `Vibrance`: `+18.0` (Tôn sắc da cam đào và màu môi tươi tắn, tự nhiên)
  - `Saturation`: `106.0` (Độ no màu vừa vặn chuẩn truyền hình)



