import {defineConfig} from 'vite'
// Builds into the repo root, which GitHub Pages serves. img/, vid/ and logo/ live there too.
export default defineConfig({base:'./',publicDir:false,build:{outDir:'..',emptyOutDir:false,assetsInlineLimit:0,chunkSizeWarningLimit:900}})
