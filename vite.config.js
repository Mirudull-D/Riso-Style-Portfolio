import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // The Resume link shows up once public/resume.pdf exists (restart the dev server after adding it).
    'import.meta.env.VITE_HAS_RESUME': JSON.stringify(existsSync(new URL('./public/resume.pdf', import.meta.url))),
  },
})
