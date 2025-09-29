// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "node:url";

// O __dirname não é definido por padrão em módulos ES, então o criamos.
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      // Com root="client", @ aponta para src relativo ao client
      "@": path.resolve(__dirname, "client/src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },

  root: path.resolve(__dirname, "client"),
  
  build: {
    // O diretório de saída será relativo à raiz do projeto
    outDir: path.resolve(__dirname, "dist/public"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
        // A entrada é client/index.html
    },
  },

  define: {
    'import.meta.env.VITE_FORCE_AUTH_BYPASS': JSON.stringify(process.env.VITE_FORCE_AUTH_BYPASS || 'false'),
    'import.meta.env.VITE_API_URL': JSON.stringify(process.env.VITE_API_URL || ''),
    'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(process.env.VITE_GOOGLE_CLIENT_ID || ''),
  },
  optimizeDeps: {
    include: [
      '@grapesjs/studio',
      '@xyflow/react',
      'jspdf',
      'jspdf-autotable',
    ],
  },
  server: {
    port: 8000,
    host: '0.0.0.0',
    allowedHosts: [
      'localhost', '127.0.0.1', '0.0.0.0'
    ],
  },
});
