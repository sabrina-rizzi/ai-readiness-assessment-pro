import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * L'app usa solo i propri file: tutto il resto è bloccato, connessioni comprese.
 * Vale solo nella build, perché il server di sviluppo ha bisogno di script in linea.
 */
const CSP = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self'",
  "connect-src 'none'", "base-uri 'none'", "form-action 'none'",
].join('; ');
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: (html) => html.replace('<meta charset="UTF-8" />', (charset) => `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`),
});

// Percorsi relativi: la build funziona su qualsiasi hosting statico, anche in una sottocartella.
export default defineConfig({ base: './', plugins: [react(), contentSecurityPolicy()] });
