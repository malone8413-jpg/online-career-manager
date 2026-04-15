import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
<<<<<<< HEAD
  base: './',
=======
>>>>>>> d0fd9aef45d081d99b44c9d319f53d22dc43b977
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
