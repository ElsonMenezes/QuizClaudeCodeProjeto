import { injectSiteUrl, normalizeSiteUrl, robotsTxt, sitemapXml } from './seo.ts';

describe('normalizeSiteUrl', () => {
  it('remove a barra final e mantém o caminho', () => {
    expect(normalizeSiteUrl('https://quiz.exemplo.dev/')).toBe('https://quiz.exemplo.dev');
    expect(normalizeSiteUrl(' https://exemplo.dev/quiz/ ')).toBe('https://exemplo.dev/quiz');
  });

  it('ausente ou vazia vira null', () => {
    expect(normalizeSiteUrl(undefined)).toBeNull();
    expect(normalizeSiteUrl('  ')).toBeNull();
  });

  it('recusa valores que não são URL http(s)', () => {
    expect(() => normalizeSiteUrl('quiz.exemplo.dev')).toThrow(/inválida/);
    expect(() => normalizeSiteUrl('ftp://exemplo.dev')).toThrow(/http/);
  });

  it('recusa host com símbolos soltos, query ou hash', () => {
    expect(() => normalizeSiteUrl('https://quiz.vercel.app,')).toThrow(/inválida/);
    expect(() => normalizeSiteUrl('https://quiz.vercel.app;')).toThrow(/inválida/);
    expect(() => normalizeSiteUrl('https://quiz.vercel.app/?a=1')).toThrow(/inválida/);
    expect(() => normalizeSiteUrl('https://quiz.vercel.app/#x')).toThrow(/inválida/);
    expect(normalizeSiteUrl('http://localhost:5173')).toBe('http://localhost:5173');
    expect(normalizeSiteUrl('https://café.dev')).toBe('https://xn--caf-dma.dev');
  });
});

describe('arquivos de SEO', () => {
  const site = 'https://quiz.exemplo.dev';

  it('robots.txt libera o site e aponta o sitemap', () => {
    const txt = robotsTxt(site);
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Disallow: /resultado');
    expect(txt).toContain('Sitemap: https://quiz.exemplo.dev/sitemap.xml');
  });

  it('sitemap.xml lista a Home com URL absoluta', () => {
    const xml = sitemapXml(site);
    expect(xml).toMatch(/^<\?xml version="1.0"/);
    expect(xml).toContain('<loc>https://quiz.exemplo.dev/</loc>');
  });

  it('injeta a URL em todos os marcadores do HTML', () => {
    const html = '<link href="%SITE_URL%/" /><meta content="%SITE_URL%/og-image.png" />';
    expect(injectSiteUrl(html, site)).toBe(
      '<link href="https://quiz.exemplo.dev/" /><meta content="https://quiz.exemplo.dev/og-image.png" />',
    );
  });
});
