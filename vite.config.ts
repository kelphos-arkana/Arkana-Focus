import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Bolt ejecuta Vite dentro de un entorno aislado; escuchar en todas
  // las interfaces permite que su panel de vista previa alcance el servidor.
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
})
