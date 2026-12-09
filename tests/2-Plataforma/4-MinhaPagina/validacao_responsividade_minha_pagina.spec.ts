// Responsividade - Minha página — rastreabilidade em RASTREABILIDADE.md
import { test, expect } from '../../../support/e2e';
import { sessoes } from '../../../support/sessoes';
import { resolucoes, temRolagemHorizontal } from '../../../support/responsividade';
import { minhaPagina } from '../../../fixtures/minhapagina';
import { prioridade } from '../../../fixtures/prioridades';

for (const { tipo, dispositivo, resolucao } of resolucoes) {
  test.describe(`Minha página - ${tipo}`, { tag: ['@responsivo', '@dt-minha-pagina'] }, () => {
    test.use({ ...dispositivo, storageState: sessoes.estudante });

    test(`Minha página - ${tipo} ${resolucao}`, { tag: prioridade('MinhaPagina') }, async ({ page, perfilUsuario }) => {
      await test.step(`Dado que acessei, como "Estudante", a "Minha Página" em ${tipo} ${resolucao}`, () => perfilUsuario.acessar());
      await test.step('Então as abas e os "Dados Pessoais" ficaram visíveis', async () => {
        for (const aba of minhaPagina.abas) await expect(perfilUsuario.aba(aba), aba).toBeAttached();
        await perfilUsuario.rotulo('Dados Pessoais').scrollIntoViewIfNeeded();
        await expect(perfilUsuario.rotulo('Dados Pessoais')).toBeInViewport();
      });
      await test.step('E a página NÃO teve rolagem horizontal', async () => expect(await temRolagemHorizontal(page)).toBe(false));
      await test.step('E o "Modificar perfil" ficou dentro da tela', async () => {
        await perfilUsuario.modificarPerfil.scrollIntoViewIfNeeded();
        await expect(perfilUsuario.modificarPerfil).toBeInViewport();
      });
    });
  });
}
