// Responsividade - DT/EVT - Página de Login — rastreabilidade em RASTREABILIDADE.md
import { test, expect } from '../../../support/e2e';
import { resolucoes, temRolagemHorizontal } from '../../../support/responsividade';
import { usuarios } from '../../../support/usuarios';
import { prioridade } from '../../../fixtures/prioridades';

for (const { tipo, dispositivo, resolucao } of resolucoes) {
  test.describe(`Login - ${tipo}`, { tag: ['@responsivo', '@dt-pagina-de-login'] }, () => {
    test.use({ ...dispositivo, storageState: { cookies: [], origins: [] } });

    test(`Login - ${tipo} ${resolucao}`, { tag: prioridade('Login') }, async ({ page, login, menu }) => {
      await test.step(`Dado que acessei a página de login, sem login, em ${tipo} ${resolucao}`, () => login.acessar());

      await test.step('Então os campos "CPF" e "Senha", o botão "Acessar" e "Esqueci a senha" ficaram dentro da tela', async () => {
        for (const elemento of [login.campoUsuario, login.campoSenha, login.botaoAcessar, login.linkEsqueciSenha]) {
          await elemento.scrollIntoViewIfNeeded();
          await expect(elemento).toBeInViewport();
        }
      });
      await test.step('E a página NÃO teve rolagem horizontal', async () => expect(await temRolagemHorizontal(page)).toBe(false));

      await test.step('Quando entrei como "Administrador" com "CPF" e "Senha" válidos', () => login.entrar(usuarios.administrador));
      await test.step('Então a página inicial foi exibida', async () => {
        await expect(page).not.toHaveURL(/\/login\//);
        await expect(menu.botaoMenu).toBeVisible();
      });
    });
  });
}
