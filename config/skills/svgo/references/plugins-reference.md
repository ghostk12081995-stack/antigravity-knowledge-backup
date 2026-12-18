# SVGO Plugins Quick Reference

## 1. Default Plugins (`preset-default`)

The plugins below are included by default in `preset-default`:

| Plugin | What It Does |
| :--- | :--- |
| `removeDoctype` | Removes `<!DOCTYPE ...>` declarations |
| `removeXMLProcInst` | Removes XML processing instructions (`<?xml ...?>`) |
| `removeComments` | Removes HTML/XML comments |
| `removeMetadata` | Removes `<metadata>` tags (editor licenses, export timestamps) |
| `removeEditorsNSData` | Removes proprietary editor namespaces (Illustrator, Sketch, Inkscape, Figma) |
| `cleanupAttrs` | Normalizes whitespace in attributes and collapses newlines |
| `mergeStyles` | Merges multiple `<style>` elements into one |
| `inlineStyles` | Inlines styles from `<style>` tags directly into element attributes |
| `minifyStyles` | Minifies CSS rules inside `<style>` tags |
| `cleanupIds` | Minifies and removes unused IDs |
| `removeUselessDefs` | Removes unreferenced elements inside `<defs>` |
| `cleanupNumericValues` | Rounds fractional numbers and strips unnecessary precision |
| `convertColors` | Converts color formats (`rgb()`, `#ffffff` to shortest `#fff` or named colors) |
| `removeUnknownsAndDefaults` | Strips unknown tags/attributes and default attributes (e.g. `opacity="1"`) |
| `removeNonInheritableGroupAttrs` | Strips group attributes that have no effect on child elements |
| `removeUselessStrokeAndFill` | Removes stroke and fill when stroke is 0 or fill is none |
| `cleanupEnableBackground` | Removes legacy `enable-background` attributes |
| `removeHiddenElems` | Removes hidden elements (`display="none"`, `opacity="0"`, zero-size shapes) |
| `removeEmptyText` | Removes empty `<text>` nodes |
| `convertShapeToPath` | Converts basic shapes (`<rect>`, `<line>`, `<polygon>`) to `<path>` for better compression |
| `convertEllipseToCircle` | Converts `<ellipse>` with equal radii to `<circle>` |
| `moveElemsAttrsToGroup` | Collapses repetitive attributes of child elements onto their parent `<g>` |
| `moveGroupAttrsToElems` | Moves attributes from `<g>` to children when groups dissolve |
| `collapseGroups` | Merges nested `<g>` elements that share identical styling |
| `convertPathData` | Optimizes and compresses SVG path data commands (`d="..."`) |
| `convertTransform` | Collapses multiple transformation matrices into one |
| `removeEmptyAttrs` | Removes attributes with empty string values (`class=""`) |
| `removeEmptyContainers` | Removes empty `<g>`, `<defs>`, `<clipPath>` containers |
| `removeUnusedNS` | Strips declared namespaces that are never used in elements |
| `mergePaths` | Merges adjacent paths sharing identical fill and stroke |
| `sortAttrs` | Alphabetically sorts attributes for cleaner git diffs and optimal gzip compression |
| `sortDefsChildren` | Sorts children of `<defs>` for better compression |
| `removeDesc` | Removes `<desc>` tags |

---

## 2. Additional Built-in Plugins (Must be enabled explicitly)

| Plugin | When to Use |
| :--- | :--- |
| `prefixIds` | **Highly Recommended** for web apps. Adds unique prefix to IDs to stop SVG collisions. |
| `removeDimensions` | **Recommended for responsive UI**. Strips `width` and `height`, keeping only `viewBox`. |
| `removeViewBox` | *Disabled by default*. Warning: Enabling this destroys responsive scaling. |
| `removeTitle` | *Disabled by default*. Strips `<title>` tags (used for accessibility). |
| `removeScripts` | Strips `<script>` tags, event handlers (`onload`, `onclick`), and `javascript:` URIs. |
| `removeRasterImages` | Removes embedded base64/PNG/JPEG images. |
| `removeAttrs` | Strips specified attributes matching regex (e.g. `attrs: '(fill|stroke)'`). |
| `addAttributesToSVGElement` | Adds root attributes like `fill="currentColor"`. |
| `addClassesToSVGElement` | Adds custom CSS class names to the root `<svg>`. |
| `reusePaths` | Detects duplicate paths and extracts them into `<defs>` + `<use>`. |
