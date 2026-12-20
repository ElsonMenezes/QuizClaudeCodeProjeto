// E2E de fumaça (CA-10): uma partida completa do Iniciante com o fallback local, mais a
// verificação de acessibilidade com axe (WCAG 2.1 A/AA) em cada tela, nos dois temas.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function expectNoA11yViolations(page: Page, screen: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const summary = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
  expect(summary, `violações de acessibilidade em ${screen}`).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`partida completa do Iniciante sem Supabase (tema ${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });

    // Nenhuma requisição ao Supabase: o app tem de funcionar só com o JSON embutido.
    const supabaseRequests: string[] = [];
    await page.route(/supabase\.co/, (route) => {
      supabaseRequests.push(route.request().url());
      return route.abort();
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Quiz Claude Code' })).toBeVisible();
    await expect(
      page.getByText('Projeto não oficial, sem afiliação com a Anthropic.'),
    ).toBeVisible();
    await expectNoA11yViolations(page, 'Home');

    await page.getByRole('link', { name: 'Jogar o nível Iniciante' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Nível Iniciante' })).toBeVisible();

    for (let i = 1; i <= 10; i++) {
      await expect(page.getByText(`Pergunta ${i} de 10`)).toBeVisible();
      const statement = await page.locator('#statement').textContent();

      // Metade pelo mouse, metade pelos atalhos de teclado (V/F e Enter).
      if (i % 2 === 1) {
        await page.getByRole('button', { name: 'Verdadeiro' }).click();
      } else {
        await page.keyboard.press('f');
      }

      const next = page.getByRole('button', { name: i === 10 ? 'Ver resultado' : 'Próxima' });
      await expect(next).toBeVisible();
      await expect(page.getByRole('link', { name: /Saiba mais na documentação/ })).toHaveAttribute(
        'target',
        '_blank',
      );
      if (i === 1) await expectNoA11yViolations(page, 'feedback');

      if (i % 2 === 1) await next.click();
      else await page.keyboard.press('Enter');

      // Responder não pode avançar duas perguntas: a próxima afirmação é outra.
      if (i < 10) await expect(page.locator('#statement')).not.toHaveText(statement ?? '');
    }

    await expect(page).toHaveURL(/\/resultado$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(/^\d+ de 10 acertos$/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Compartilhar' })).toBeVisible();
    await expectNoA11yViolations(page, 'resultado');

    expect(supabaseRequests).toEqual([]);
  });
}

test('rota interna acessada diretamente não dá 404 e página inexistente mostra o aviso', async ({
  page,
}) => {
  await page.goto('/quiz/iniciante');
  await expect(page.getByText('Pergunta 1 de 10')).toBeVisible();

  await page.goto('/nao-existe');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
  ).toBeVisible();
  await expectNoA11yViolations(page, '404');
});

test('diálogo de configurações acessível e tema escuro persistente', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Configurações' }).click();
  const dialog = page.getByRole('dialog', { name: 'Configurações' });
  await expect(dialog).toBeVisible();
  await expectNoA11yViolations(page, 'configurações');

  await dialog.getByRole('radio', { name: 'Escuro' }).check();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expectNoA11yViolations(page, 'Home no tema escuro');
});
