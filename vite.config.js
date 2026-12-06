import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: '/' = files are loaded from the root of the site (/assets/...).
// It used to be './' (relative), which breaks as soon as we're on a deeper page:
// on /services/study-visa, './assets/x.js' would point to /services/assets/x.js, which doesn't exist.
export default defineConfig({ plugins: [react()], base: '/' })
