import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import istanbul from 'vite-plugin-istanbul';

const isCoverageEnabled = process.env.CYPRESS_COVERAGE === 'true';

export default defineConfig({
  plugins: [
    react(),
    ...(isCoverageEnabled
      ? [
          istanbul({
            include: 'src/*',
            exclude: ['node_modules', 'cypress/', 'src/main.jsx', 'src/api/mockApiAdapter.js'],
            extension: ['.js', '.jsx'],
            requireEnv: false,
            forceBuildInstrument: true,
          }),
        ]
      : []),
  ],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
