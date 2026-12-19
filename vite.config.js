import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Zwei Einstiegsseiten:
//   /             -> Mäxle-Eskalations-Gesetzbuch (index.html)
//   /scoreboard/  -> Mäxle Score-Board App (scoreboard/index.html)
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        scoreboard: fileURLToPath(new URL('./scoreboard/index.html', import.meta.url)),
      },
    },
  },
});
