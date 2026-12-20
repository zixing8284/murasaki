import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    react(),
    babel({
      exclude: /[\\/]tests[\\/]/,
      presets: [
        reactCompilerPreset({ panicThreshold: 'all_errors' }),
      ],
    }),
    tailwindcss(),
  ],
  test: {
    include: ['tests/**/*.browser.test.{ts,tsx}'],
    browser: {
      enabled: true,
      provider: playwright(),
      instances: [
        { browser: 'chromium' },
      ],
      headless: true,
    },
  },
})
