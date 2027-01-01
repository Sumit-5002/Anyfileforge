import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'src'),
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    'react-vendor': ['react', 'react-dom', 'react-router-dom'],
                    'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
                },
            },
        },
    },
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            devOptions: {
                enabled: false,
            },
            workbox: {
                maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
                // Keep initial PWA install lightweight; heavy on-demand chunks load & cache when used.
                globIgnores: [
                    '**/qpdf-*.js',
                    '**/pdfService-*.js',
                    '**/xlsx-*.js',
                    '**/ParquetViewerTool-*.js',
                    '**/html2canvas.esm-*.js',
                    '**/jspdf.es.min-*.js',
                    '**/KaTeX_*.ttf',
                    '**/KaTeX_*.woff',
                ],
                runtimeCaching: [
                    {
                        urlPattern: /\/assets\/(qpdf|pdfService|xlsx|ParquetViewerTool|html2canvas|jspdf)-.*\.js$/,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'heavy-tools-cache',
                            expiration: {
                                maxEntries: 20,
                                maxAgeSeconds: 60 * 60 * 24 * 30,
                            },
                        },
                    },
                    {
                        urlPattern: /\/assets\/KaTeX_.*\.(woff2|woff|ttf)$/,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'katex-fonts-cache',
                            expiration: {
                                maxEntries: 60,
                                maxAgeSeconds: 60 * 60 * 24 * 90,
                            },
                        },
                    },
                ],
            },
            includeAssets: ['favicon.png', 'logo.png', 'PROFILE.webp', 'icon-192.png', 'icon-512.png'],
            manifest: {
                name: 'AnyFileForge',
                short_name: 'AnyFile',
                description: 'The Ultimate Free File Processing Platform',
                theme_color: '#020617',
                background_color: '#020617',
                id: '/',
                scope: '/',
                start_url: '/',
                display: 'standalone',
                orientation: 'portrait',
                icons: [
                    {
                        src: '/icon-192.png',
                        sizes: '192x192',
                        type: 'image/png',
                    },
                    {
                        src: '/icon-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                    },
                    {
                        src: '/icon-512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable',
                    },
                ],
            },
        }),
    ],
})
