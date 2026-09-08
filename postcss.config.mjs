/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    // Adds vendor prefixes so CSS (flexbox, grid, backdrop-filter, etc.)
    // also renders correctly on older WebKit/Chromium engines such as
    // those found in LG webOS / Samsung Tizen smart TV browsers.
    autoprefixer: {},
  },
};

export default config;
