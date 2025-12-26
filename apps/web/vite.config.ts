import { defineConfig } from 'vite'
// Disabled devtools due to solid-js compatibility issues
// import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import path from 'path'

const config = defineConfig({
  plugins: [
    // devtools(), // Disabled due to solid-js server-side rendering issues
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact({
      babel: {},
    }),
  ],
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(
      process.env.VITE_API_URL || 'https://devgrowth-api.comfyfw.workers.dev',
    ),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@devgrowth/shared': path.resolve(
        __dirname,
        '../../../packages/shared/src',
      ),
      '@devgrowth/shared/schemas': path.resolve(
        __dirname,
        '../../../packages/shared/src/schemas.ts',
      ),
      '@devgrowth/db': path.resolve(__dirname, '../../../packages/db/src'),
      '@devgrowth/db/schema': path.resolve(
        __dirname,
        '../../../packages/db/src/schema.ts',
      ),
    },
  },
})

export default config
