import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    include: ['pdfjs-dist'],
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          'pdf-engines': ['pdf-lib', 'pdfjs-dist', 'jspdf'],
          'office-engines': ['xlsx', 'docx', 'pptxgenjs', 'mammoth'],
          'vendor': ['react', 'react-dom', 'react-router-dom', 'lucide-react', 'react-dropzone', 'jszip'],
        }
      }
    }
  }
})
