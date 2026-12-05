import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Served from a GitHub Pages sub-path. BASE_URL becomes '/rewild-app/' in the
// build and '/' in dev, so all asset/SW/manifest paths resolve correctly in both.
export default defineConfig({
  base: '/rewild-app/',
  plugins: [react()],
})
