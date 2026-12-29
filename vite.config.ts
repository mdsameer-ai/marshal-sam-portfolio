import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { handleChatRequest } from './api/chatHandler.js';

function localChatApiPlugin() {
  return {
    name: 'marshal-local-chat-api',
    configureServer(server: {
      middlewares: {
        use: (
          path: string,
          handler: (req: unknown, res: unknown, next: () => void) => void,
        ) => void;
      };
    }) {
      server.middlewares.use('/api/chat', (req, res) => {
        void handleChatRequest(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localChatApiPlugin()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three-vendor';
          if (id.includes('node_modules/framer-motion')) return 'motion-vendor';
        },
      },
    },
  },
});
