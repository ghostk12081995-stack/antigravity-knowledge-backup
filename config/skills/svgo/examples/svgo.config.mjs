/**
 * Production SVGO Configuration Template
 * Place as `svgo.config.mjs` at the root of your project.
 */
export default {
  multipass: true,
  js2svg: {
    indent: 2,
    pretty: false,
  },
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // Do not remove viewBox (preserves responsive scaling)
          removeViewBox: false,

          // Do not remove accessible title tags
          removeTitle: false,

          // Keep reasonable coordinate precision for small icons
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

    // Prefix IDs to prevent conflict between multiple inline SVGs
    {
      name: 'prefixIds',
      params: {
        delim: '__',
        prefixIds: true,
        prefixClassNames: false,
      },
    },

    // Remove fixed width/height so CSS controls size
    'removeDimensions',

    // Sort attributes alphabetically for better gzip compression
    'sortAttrs',
  ],
};
