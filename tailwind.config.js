// Opacity modifiers such as bg-accent/10 mix the variable with transparent.
const themeColor = (variable) =>
  `color-mix(in srgb, var(${variable}) calc(<alpha-value> * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
  // JIT mode is enabled by default in Tailwind v3.x
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // dark: variants follow the active app theme, which ThemeProvider marks
  // with data-dark on <html>, not the operating system setting.
  darkMode: ['selector', '[data-dark="true"]'],
  // Disable preflight for faster builds if not using Tailwind base styles heavily
  corePlugins: {
    // Keep preflight enabled (comment out to disable)
    // preflight: false,
  },
  theme: {
    extend: {
      colors: {
        // Theme tokens are CSS variables set by ThemeProvider, so every
        // built-in and custom theme reaches Tailwind utilities too.
        accent: themeColor('--color-accent'),
        priority: {
          emerg: themeColor('--color-priority-emergency'),
          alert: themeColor('--color-priority-alert'),
          crit: themeColor('--color-priority-critical'),
          err: themeColor('--color-priority-error'),
          warning: themeColor('--color-priority-warning'),
          notice: themeColor('--color-priority-notice'),
          info: themeColor('--color-priority-info'),
          debug: themeColor('--color-priority-debug'),
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
  // Future-proof settings for better tree-shaking
  future: {
    hoverOnlyWhenSupported: true,
  },
}
