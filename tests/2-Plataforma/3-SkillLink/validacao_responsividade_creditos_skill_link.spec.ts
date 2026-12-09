// Responsividade - DR/EVTR - Skill Link, Fluxo da Gestão — Cenário 2 — rastreabilidade em RASTREABILIDADE.md
import { test, expect } from '../../../support/e2e';
import { sessoes } from '../../../support/sessoes';
import { resolucoes, temRolagemHorizontal } from '../../../support/responsividade';
import { creditosSkillLink } from '../../../fixtures/skilllink';
import { prioridade } from '../../../fixtures/prioridades';

for (const { tipo, dispositivo, resolucao } of resolucoes) {
  test.describe(`Créditos do Skill Link - ${tipo}`, { tag: ['@responsivo', '@dt-skill-link-gestao'] }, () => {
    test.use({ ...dispositivo, storageState: sessoes.cliente });

    test(
      `Créditos do Skill Link - ${tipo} ${resolucao}`,
      { tag: prioridade('SkillLink') },
      async ({ page, creditosSkillLink: creditos }) => {
        await test.step(`Dado que acessei, como "Adm Cliente", a página "Consumo de IA no LearningFlix" em ${tipo} ${resolucao}, com "${creditosSkillLink.periodoTodo}"`, async () => {
          await creditos.acessarComoCliente();
          // O mês atual pode não ter consumo: o histórico é conferido em "Todo o período" (01/12)
          await creditos.selecionarPeriodo(creditosSkillLink.periodoTodo);
        });
        await test.step('Então os cards de créditos ficaram visíveis', async () => {
          // Em "Todo o período" o card "Créditos restantes" não é exibido (C027)
          for (const nome of creditosSkillLink.cardsTodoPeriodo) await expect(creditos.card(nome)).toBeVisible();
        });
        await test.step('E a página NÃO teve rolagem horizontal', async () => expect(await temRolagemHorizontal(page)).toBe(false));
        await test.step('E o "Histórico de consumo" e o "Exportar" ficaram dentro da tela', async () => {
          await creditos.exportar.scrollIntoViewIfNeeded();
          await expect(creditos.exportar).toBeInViewport();
          await expect(creditos.linhas.first()).toBeVisible();
        });
      },
    );
  });
}
