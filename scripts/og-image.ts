// Gera public/og-image.png (1200×630) para Open Graph e Twitter Card (RNF-04).
// Uso: npm run og:image (precisa do Chromium do Playwright: npx playwright install chromium).
// Identidade própria do projeto (índigo + prompt de terminal), sem logo nem cores da Anthropic.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = (path: string) =>
  readFile(`${root}node_modules/@fontsource-variable/${path}`).then((b) => b.toString('base64'));

const [inter, mono] = await Promise.all([
  font('inter/files/inter-latin-wght-normal.woff2'),
  font('jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'),
]);

const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8" /><style>
  @font-face { font-family: Inter; src: url(data:font/woff2;base64,${inter}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: Mono; src: url(data:font/woff2;base64,${mono}) format('woff2'); font-weight: 100 900; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; font-family: Inter, sans-serif; color: #f8fafc;
    background: radial-gradient(circle at 85% 15%, #4338ca 0%, transparent 45%), #0f172a;
    padding: 72px 80px; display: flex; flex-direction: column; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 20px; font-size: 34px; font-weight: 700; }
  h1 { font-size: 92px; line-height: 1.02; font-weight: 800; letter-spacing: -0.03em; }
  h1 span { color: #a5b4fc; }
  .sub { margin-top: 24px; font-size: 34px; color: #cbd5e1; }
  .row { display: flex; align-items: center; gap: 16px; white-space: nowrap;
    font-family: Mono, monospace; font-size: 24px; font-weight: 600; }
  .pill { padding: 12px 22px; border-radius: 14px; border: 2px solid #334155; background: #1e293b; }
  .v { color: #86efac; border-color: #166534; } .f { color: #fca5a5; border-color: #991b1b; }
  .note { margin-left: auto; font-family: Inter, sans-serif; font-size: 22px;
    font-weight: 500; color: #94a3b8; }
</style></head><body>
  <div class="brand">
    <svg viewBox="0 0 32 32" width="64" height="64" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#4f46e5" />
      <path d="M7 11l5 5-5 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M15 21h10" stroke="#fff" stroke-width="3" stroke-linecap="round" />
    </svg>
    Quiz Claude Code
  </div>
  <div>
    <h1>Verdadeiro <span>ou</span> falso?</h1>
    <p class="sub">Teste seus conhecimentos sobre o Claude Code em três níveis.</p>
  </div>
  <div class="row">
    <span class="pill v">V</span><span class="pill f">F</span>
    <span class="pill">iniciante → intermediário → avançado</span>
    <span class="note">Projeto não oficial</span>
  </div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  // Expressão em string: o tsconfig dos scripts não inclui os tipos do DOM.
  await page.evaluate('document.fonts.ready.then(() => true)');
  const out = `${root}public/og-image.png`;
  await page.screenshot({ path: out, type: 'png' });
  console.log(`✓ ${out}`);
} finally {
  await browser.close();
}
