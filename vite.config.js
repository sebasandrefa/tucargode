import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Cabeçalhos de segurança possíveis num site estático (GitHub Pages não permite
 * cabeçalhos HTTP próprios): CSP, política de referrer e permissões via <meta>.
 * O connect-src inclui só o provedor de formulário configurado no .env.
 */
function securityMeta(mode) {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const origin = (u) => {
    try {
      const url = new URL(u);
      return url.protocol === 'https:' ? url.origin : null;
    } catch {
      return null;
    }
  };
  const connect = {
    formspree: 'https://formspree.io',
    emailjs: 'https://api.emailjs.com',
    supabase: origin(env.VITE_SUPABASE_URL),
    api: origin(env.VITE_QUOTE_API_URL),
  }[(env.VITE_FORM_PROVIDER || '').toLowerCase()];

  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${connect ? ` ${connect}` : ''}`,
    "media-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');

  return {
    name: 'security-meta',
    apply: 'build',
    transformIndexHtml() {
      return [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
        { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
      ];
    },
  };
}

export default defineConfig(({ mode }) => ({
  // Caminhos relativos: o site funciona em qualquer subpasta (ex.: GitHub Pages).
  base: './',
  plugins: [react(), securityMeta(mode)],
  build: {
    target: 'es2020',
    sourcemap: false, // nunca publicar o código-fonte original
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
}));
