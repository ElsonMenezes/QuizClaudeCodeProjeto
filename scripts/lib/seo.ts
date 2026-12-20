// SEO (RNF-04): robots.txt, sitemap.xml e as URLs absolutas do index.html (canonical, og:url,
// og:image) são gerados no build a partir de VITE_SITE_URL, para nunca ficarem com domínio velho.
import type { Plugin } from 'vite';

export const DEV_SITE_URL = 'http://localhost:5173';

/** Rotas públicas indexáveis. As outras são estado da partida ou exigem desbloqueio. */
export const SITEMAP_PATHS = ['/'] as const;

/** Normaliza a URL do site: exige http(s) e remove a barra final. */
export function normalizeSiteUrl(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`VITE_SITE_URL inválida: "${value}"`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`VITE_SITE_URL deve começar com http:// ou https://: "${value}"`);
  }
  // O parser de URL aceita vírgula e outros símbolos no host (ex.: "https://site.app,"
  // colado de uma lista), o que geraria canonical e sitemap quebrados sem nenhum erro.
  if (!/^[a-z0-9.-]+$/.test(url.hostname) || url.search || url.hash) {
    throw new Error(
      `VITE_SITE_URL inválida: "${value}" (use só o endereço, ex.: https://meusite.app)`,
    );
  }
  return `${url.origin}${url.pathname}`.replace(/\/+$/, '');
}

export function robotsTxt(siteUrl: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /resultado',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemapXml(siteUrl: string): string {
  const urls = SITEMAP_PATHS.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/** Troca o marcador %SITE_URL% do index.html pela URL do site. */
export function injectSiteUrl(html: string, siteUrl: string): string {
  return html.replaceAll('%SITE_URL%', siteUrl);
}

export function seoPlugin(rawSiteUrl: string | undefined): Plugin {
  let siteUrl = normalizeSiteUrl(rawSiteUrl) ?? DEV_SITE_URL;
  return {
    name: 'quiz-seo',
    configResolved(config) {
      if (config.command === 'build' && !normalizeSiteUrl(rawSiteUrl)) {
        config.logger.warn(
          `\n[quiz-seo] VITE_SITE_URL não definida: canonical, Open Graph e sitemap usarão ${DEV_SITE_URL}.\n`,
        );
      }
      siteUrl = normalizeSiteUrl(rawSiteUrl) ?? DEV_SITE_URL;
    },
    transformIndexHtml(html) {
      return injectSiteUrl(html, siteUrl);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl) });
    },
  };
}
