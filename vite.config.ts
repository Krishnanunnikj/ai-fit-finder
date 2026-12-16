import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Why 0: inlined files become data: URLs, which the security policy in public/_headers blocks.
  build: { assetsInlineLimit: 0 },
})
