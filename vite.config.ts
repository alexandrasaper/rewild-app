import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from a GitHub Pages sub-path. BASE_URL becomes '/rewild-app/' in the
// build and '/' in dev, so all asset/SW/manifest paths resolve correctly in both.
const buildId =
  new Date().toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
  }) + ' UTC'

export default defineConfig({
  base: '/rewild-app/',
  plugins: [react()],
  define: {
    __BUILD_ID__: JSON.stringify(buildId),
  },
})
