import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// port 5173 đã có trong CORS_ORIGINS của backend
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
