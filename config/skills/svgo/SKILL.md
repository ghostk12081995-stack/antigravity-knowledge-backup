---
name: svgo
description: Master SVG optimization with SVGO (SVG Optimizer). Use when optimizing SVG files, reducing vector asset sizes, cleaning up Illustrator/Figma/Inkscape exports, configuring svgo.config.mjs, sanitizing SVGs against XSS, integrating with SVGR or Vite/Webpack build pipelines, and writing custom SVGO plugins.
---

# SVGO Master Skill: High-Performance SVG Optimization

SVGO (SVG Optimizer) is the standard Node.js tool and library for parsing, cleaning, minifying, and optimizing Scalable Vector Graphics (SVG). It transforms verbose vector exports from Figma, Adobe Illustrator, Sketch, and Inkscape into lean, web-optimized code.

---

## 1. Why Optimize SVG?

Vector design tools bake significant overhead into raw SVGs:
- **Editor Metadata & Namespaces**: Inkscape, Illustrator (`ai:`), Figma, and Sketch namespaces.
- **Redundant XML Artifacts**: XML declarations (`<?xml ...?>`), DOCTYPEs, comments, and empty metadata nodes.
- **Overly Verbose Coordinate Precision**: Coordinate points with 6–10 decimal places where 2–3 decimals look identical.
- **Structural Inefficiencies**: Nested `<g>` groups without attributes, redundant transformations, empty text nodes, unreferenced `<defs>`, and duplicate paths.
- **ID Collisions & Broken References**: Inline SVGs on the same web page sharing IDs like `clip0_123` or `paint0_linear`, causing masks/gradients to override each other.

---

## 2. Core Architecture & Mental Model

SVGO works via an AST (Abstract Syntax Tree) representation of XML elements called **XAST**:
1. **Parser (`parseSvg`)**: Parses raw SVG text into an XAST tree.
2. **Plugins Pipeline**: Sequentially walks and transforms the AST.
3. **Stringifier (`js2svg`)**: Serializes the optimized AST back into clean XML.

### Multipass Optimization
Always set **`multipass: true`** in production. Single-pass runs may leave newly empty groups or redundant transforms exposed by earlier plugins. Multipass continues running plugins until no further bytes can be reduced.

---

## 3. SVGO Configuration (`svgo.config.mjs`)

Modern SVGO uses ES Modules (`svgo.config.mjs` or `package.json` `"type": "module"`):

### Production-Ready Configuration (`svgo.config.mjs`)
```javascript
export default {
  multipass: true, // Run passes repeatedly to maximize compression
  datauri: 'base64', // 'base64' | 'enc' | 'unenc'
  js2svg: {
    indent: 2,     // Indentation spaces when pretty: true
    pretty: false, // Minified output for production
  },
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // Keep viewBox so the SVG remains responsive
          removeViewBox: false,

          // Preserve accessible <title> elements
          removeTitle: false,

          // Keep clean IDs if needed, or tune precision
          cleanupNumericValues: {
            floatPrecision: 2,
          },
          convertPathData: {
            floatPrecision: 2,
            transformPrecision: 3,
          },
        },
      },
    },

    // Prefix IDs to prevent gradient/mask collisions when inlining multiple SVGs
    {
      name: 'prefixIds',
      params: {
        delim: '__',
        prefixIds: true,
        prefixClassNames: false,
      },
    },

    // Remove width & height so SVG scales purely via viewBox and CSS
    'removeDimensions',

    // Sort attributes for consistent diffs and improved gzip compression
    'sortAttrs',
  ],
};
```

---

## 4. CLI Mastery & Automation

Install globally or run on-demand via `npx`:

```bash
# 1. Optimize a single file to a new destination
npx svgo input.svg -o output.min.svg

# 2. Optimize in-place (overwrites original file)
npx svgo input.svg

# 3. Optimize an entire directory recursively (-r) into an output folder
npx svgo -rf src/assets/icons -o public/icons

# 4. In-place batch optimization of a folder
npx svgo -f src/assets/svg

# 5. Pass custom config file
npx svgo --config ./svgo.config.mjs -f src/icons

# 6. Output as Base64 Data URI (ready for CSS background-image)
npx svgo input.svg --datauri base64

# 7. Pretty-print formatted XML (for manual inspection / debugging)
npx svgo input.svg --pretty -o formatted.svg

# 8. Specify precision on CLI
npx svgo --precision 2 input.svg -o output.svg
```

---

## 5. Programmatic API (Node.js & Browser)

### Node.js API (`svgo`)
```javascript
import { optimize, loadConfig } from 'svgo';
import fs from 'node:fs/promises';

// 1. Load project config automatically (from svgo.config.mjs)
const config = await loadConfig();

// 2. Read raw SVG
const rawSvg = await fs.readFile('input.svg', 'utf-8');

// 3. Optimize
const result = optimize(rawSvg, {
  path: 'input.svg', // Recommended for error reporting & relative plugins
  ...config,
});

console.log('Optimized SVG string:', result.data);
console.log('Byte reduction:', rawSvg.length - result.data.length);
```

### Browser API (`svgo/browser`)
```javascript
import { optimize } from 'svgo/browser';

const result = optimize(svgString, {
  multipass: true,
  plugins: ['preset-default'],
});
```

---

## 6. Critical Recipes & Presets

### Recipe A: Icon Library / UI System (Colorable via CSS `currentColor`)
For icons in design systems (React/Vue/Tailwind), hardcoded `fill="#000"` or `stroke="#333"` prevents changing colors via CSS:
```javascript
// svgo.config.icons.mjs
export default {
  multipass: true,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeViewBox: false,
        },
      },
    },
    // Remove width & height so icon size is controlled by CSS
    'removeDimensions',
    // Strip hardcoded fills & strokes so color inherits currentColor
    {
      name: 'removeAttrs',
      params: {
        attrs: '(fill|stroke)',
      },
    },
    // Ensure parent svg element has fill="currentColor"
    {
      name: 'addAttributesToSVGElement',
      params: {
        attributes: [
          { fill: 'currentColor' },
        ],
      },
    },
  ],
};
```

### Recipe B: SVG Sanitization (Preventing XSS in User Uploads)
SVGs can contain `<script>`, external references, `onclick` handlers, or embedded data URIs:
```javascript
// svgo.config.sanitize.mjs
export default {
  multipass: true,
  plugins: [
    'preset-default',
    'removeScripts',             // Strips <script> and on* event attributes
    'removeUnknownsAndDefaults', // Removes unknown non-standard tags/attributes
    'removeRasterImages',        // Strips embedded bitmap images
    {
      name: 'removeAttrs',
      params: {
        // Strip href/xlink:href that point to javascript: or external domains
        attrs: ['(href|xlink:href)', 'id'],
      },
    },
  ],
};
```

### Recipe C: SVGR Integration (React / Next.js)
When using `@svgr/webpack` or `@svgr/rollup`, customize SVGO via SVGR options:
```javascript
// .svgrrc.js or vite.config.ts
export default {
  icon: true,
  svgo: true,
  svgoConfig: {
    multipass: true,
    plugins: [
      {
        name: 'preset-default',
        params: {
          overrides: {
            removeViewBox: false,
          },
        },
      },
      'prefixIds',
    ],
  },
};
```

---

## 7. Writing Custom SVGO Plugins

You can define custom plugins by implementing visitor functions:
```javascript
// svgo.config.mjs
const myCustomPlugin = {
  name: 'stripDataTestIds',
  fn: () => {
    return {
      element: {
        enter: (node) => {
          // Remove all data-testid attributes from elements
          if (node.attributes['data-testid']) {
            delete node.attributes['data-testid'];
          }
        },
      },
    };
  },
};

export default {
  plugins: ['preset-default', myCustomPlugin],
};
```

---

## 8. Common Pitfalls & Troubleshooting

| Pitfall / Issue | Root Cause | Fix |
| :--- | :--- | :--- |
| **SVG collapses or won't scale with CSS** | `removeViewBox` removed the `viewBox` attribute | Set `removeViewBox: false` in `preset-default.overrides`. |
| **Gradients or masks turn black/disappear when multiple SVGs render on a page** | Shared IDs (e.g. `#linear-gradient`) clash in DOM | Enable the `prefixIds` plugin (`'prefixIds'`). |
| **Small icons or intricate curved paths get distorted** | Float precision rounded too aggressively (`floatPrecision: 1`) | Set `floatPrecision: 2` or `3` in `convertPathData` and `cleanupNumericValues`. |
| **Icon colors cannot be styled with Tailwind `text-red-500`** | Hardcoded `fill="..."` attributes inside `<path>` | Use `removeAttrs` to strip fills or replace with `currentColor`. |
| **Accessibility tools cannot announce the graphic** | `removeTitle` plugin stripped the `<title>` tag | Keep `removeTitle: false` (default in SVGO v4). |
