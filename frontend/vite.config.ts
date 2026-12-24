import { loadEnv } from 'vite';
import path from "path"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isMockMode = env.VITE_MOCK_MODE === 'true';

  const mockAliases: Record<string, string> = isMockMode ? {
    '@clerk/react': path.resolve(__dirname, './src/__mocks__/@clerk/react.tsx'),
  } : {};

  return {
    plugins: [react(), tailwindcss()],
    server: {
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
      },
      proxy: {
        '/graphql': 'http://localhost:4000',
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        ...mockAliases,
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // Before the react checks, since the path contains "@clerk/react"
              if (id.includes('@clerk')) {
                return 'clerk-vendor';
              }
              // Left out of the shared chunks: the map loads only on pages that show it
              if (id.includes('maplibre')) {
                return;
              }
              if (id.includes('react-dom')) {
                return 'react-dom-vendor';
              }
              if (id.includes('react-router')) {
                return 'react-router-vendor';
              }
              if (id.includes('react')) {
                return 'react-core-vendor';
              }
              if (id.includes('@apollo/client')) {
                return 'apollo-client-vendor';
              }
              if (id.includes('graphql')) {
                return 'graphql-vendor';
              }
              if (id.includes('@apollo')) {
                return 'apollo-vendor';
              }
              if (id.includes('shadcn') || id.includes('@base-ui') || id.includes('lucide-react') || id.includes('tailwind') || id.includes('clsx')) {
                return 'ui-vendor';
              }
              if (id.includes('date-fns') || id.includes('dayjs') || id.includes('react-day-picker')) {
                return 'date-vendor';
              }
              return 'vendor';
            }
          }
        }
      }
    }
  };
})
