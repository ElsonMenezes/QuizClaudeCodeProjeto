// Gera public/og-image.png (1200×630) para Open Graph e Twitter Card (RNF-04).
// Uso: npm run og:image (precisa do Chromium do Playwright: npx playwright install chromium).
// Identidade própria do projeto (cartão-resposta: impressão magenta, marca em azul de caneta),
// sem logo nem cores da Anthropic. Mesmas cores de src/styles/index.css (tema claro).
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('..', import.meta.url));
const archivo = await readFile(
  `${root}node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2`,
).then((b) => b.toString('base64'));

const bubble = (letter: string, filled: boolean, w = 150, h = 104) =>
  `<span class="bubble${filled ? ' filled' : ''}" style="width:${w}px;height:${h}px">${letter}</span>`;

const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8" /><style>
  @font-face { font-family: Archivo; src: url(data:font/woff2;base64,${archivo}) format('woff2');
    font-weight: 100 900; font-stretch: 62% 125%; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; font-family: Archivo, sans-serif; color: #1b2130;
    background: #f2f4f7; padding: 64px 80px; display: flex; flex-direction: column;
    justify-content: space-between; border-top: 14px solid #a8205a; }
  .bubbles { display: flex; gap: 20px; }
  .bubble { display: inline-flex; align-items: center; justify-content: center; border-radius: 50%;
    border: 3px solid #a8205a; color: #a8205a; font-size: 56px; font-weight: 700; font-stretch: 75%; }
  .bubble.filled { background: #2340b5; color: #fff; }
  h1 { font-size: 104px; line-height: 1; font-weight: 800; font-stretch: 125%; letter-spacing: -0.02em; }
  .sub { margin-top: 18px; font-size: 40px; font-weight: 600; font-stretch: 75%; color: #a8205a; }
  .row { display: flex; align-items: center; justify-content: space-between; font-size: 28px;
    font-stretch: 75%; font-weight: 600; color: #535b6c; }
  .levels { display: flex; align-items: center; gap: 14px; }
  .levels .bubble { font-size: 22px; border-width: 2px; }
</style></head><body>
  <div class="bubbles">${bubble('V', true)}${bubble('F', false)}</div>
  <div>
    <h1>Quiz Claude Code</h1>
    <p class="sub">Verdadeiro ou falso, em três níveis</p>
  </div>
  <div class="row">
    <span class="levels">${bubble('1', true, 54, 36)} Iniciante ${bubble('2', false, 54, 36)} Intermediário ${bubble('3', false, 54, 36)} Avançado</span>
    <span>Projeto não oficial</span>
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
