// Responsividade - DT/EVT - Plugin Carrossel Infinito no Layout da Página inicial — rastreabilidade em RASTREABILIDADE.md
import { test, expect } from '../../../support/e2e';
import { sessoes } from '../../../support/sessoes';
import { resolucoes, temRolagemHorizontal } from '../../../support/responsividade';
import { prioridade } from '../../../fixtures/prioridades';

// O módulo Carrossel valida os slides: os vídeos são carregados
test.use({ bloquearVideos: false });

for (const { tipo, dispositivo, resolucao } of resolucoes) {
  test.describe(`Carrossel - ${tipo}`, { tag: ['@responsivo', '@dt-carrossel'] }, () => {
    test.use({ ...dispositivo, storageState: sessoes.estudante });
    // Vídeos liberados em cada resolução: 90 s estourava com o QA lento (25/11 e 01/12) — QA, 02/12
    test.setTimeout(180_000);

    test(`Carrossel - ${tipo} ${resolucao}`, { tag: prioridade('Carrossel') }, async ({ page, carrossel }) => {
      await test.step(`Dado que acessei, como "Estudante", a "Página inicial" em ${tipo} ${resolucao}`, () => carrossel.acessar());
      await test.step('Então o carrossel ficou dentro da tela, com os botões "Slide anterior" e "Próximo slide"', async () => {
        await carrossel.aguardar();
        await expect(carrossel.carrossel).toBeInViewport();
        await expect(carrossel.carrossel.getByRole('button', { name: 'Próximo slide' })).toBeVisible();
        await expect(carrossel.carrossel.getByRole('button', { name: 'Slide anterior' })).toBeVisible();
      });
      await test.step('E a página NÃO teve rolagem horizontal', async () => expect(await temRolagemHorizontal(page)).toBe(false));
    });
  });
}
