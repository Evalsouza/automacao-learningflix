// DT/EVT - Página de Login — "Esqueci a senha", redefinição padrão (C09 a C14) — rastreabilidade em RASTREABILIDADE.md
// A redefinição padrão só aparece com a personalizada desabilitada: a suíte a desabilita antes de começar.
// "Buscar" envia e-mail de recuperação para a usuária
import { test, expect } from '../../../support/e2e';
import { semSessao } from '../../../support/sessoes';
import { usuarios } from '../../../support/usuarios';
import { paginas } from '../../../fixtures/redefinicaosenha';
import { garantirRedefinicaoPersonalizada } from '../../../support/redefinicaosenha_commands/ConfiguracaoRedefinicaoPage';
import { prioridade } from '../../../fixtures/prioridades';

const motivoPadraoIndisponivel =
  'Redefinição padrão não exibida: busca por identificação de usuário (CPF) e por e-mail não encontrada — confira se a personalizada está desativada ou se a página mudou';
const emailDaEstudante = 'eva.souza@yopmail.com';

test.use({ storageState: semSessao });

// A redefinição padrão só aparece com a personalizada desabilitada: desabilita antes, se estiver habilitada — decisão da QA (10/11)
test.beforeAll(async ({ browser }) => {
  test.setTimeout(120_000);
  await garantirRedefinicaoPersonalizada(browser, false);
});

test.beforeEach(({ perdeuSenha }) =>
  test.step('Dado que acessei a página de login, sem login, e cliquei em "Esqueci a senha"', () => perdeuSenha.acessarPeloLogin()),
);

test.describe('Redefinição de senha padrão', { tag: '@dt-pagina-de-login' }, () => {
  test(
    'RS01 - "Perdeu a senha?" exibe as duas formas de recuperar o acesso',
    { tag: prioridade('RedefinicaoSenha', 'RS01') },
    async ({ perdeuSenha }) => {
      await test.step(`Então a página "${paginas.perdeuSenha}" exibiu a busca pela identificação de usuário (CPF)`, () =>
        expect(perdeuSenha.campoIdentificacaoPadrao, motivoPadraoIndisponivel).toBeVisible());
      await test.step('E exibiu a busca pelo e-mail', () => expect(perdeuSenha.campoEmailPadrao, motivoPadraoIndisponivel).toBeVisible());
    },
  );

  test(
    'RS02 - "Buscar" pela identificação de usuário confirma a recuperação e "Continuar" volta para o login',
    { tag: prioridade('RedefinicaoSenha', 'RS02') },
    async ({ page, perdeuSenha }) => {
      await test.step(`Quando informei "${usuarios.estudante.identificacao}" na identificação de usuário e cliquei em "Buscar"`, async () => {
        await expect(perdeuSenha.campoIdentificacaoPadrao, motivoPadraoIndisponivel).toBeVisible();
        await perdeuSenha.campoIdentificacaoPadrao.fill(usuarios.estudante.identificacao);
        await perdeuSenha.botaoBuscarIdentificacao.click();
      });
      await test.step('Então a confirmação da recuperação foi exibida, com o botão "Continuar"', () =>
        expect(perdeuSenha.botaoContinuar).toBeVisible());
      await test.step('Quando cliquei em "Continuar"', () => perdeuSenha.botaoContinuar.click());
      await test.step('Então a página de login foi exibida', () => expect(page).toHaveURL(/\/login\/index\.php/));
    },
  );

  test(
    'RS03 - "Buscar" pelo e-mail confirma a recuperação e "Continuar" volta para o login',
    { tag: prioridade('RedefinicaoSenha', 'RS03') },
    async ({ page, perdeuSenha }) => {
      await test.step(`Quando informei "${emailDaEstudante}" no e-mail e cliquei em "Buscar"`, async () => {
        await expect(perdeuSenha.campoEmailPadrao, motivoPadraoIndisponivel).toBeVisible();
        await perdeuSenha.campoEmailPadrao.fill(emailDaEstudante);
        await perdeuSenha.botaoBuscarEmail.click();
      });
      await test.step('Então a confirmação da recuperação foi exibida, com o botão "Continuar"', () =>
        expect(perdeuSenha.botaoContinuar).toBeVisible());
      await test.step('Quando cliquei em "Continuar"', () => perdeuSenha.botaoContinuar.click());
      await test.step('Então a página de login foi exibida', () => expect(page).toHaveURL(/\/login\/index\.php/));
    },
  );

  test(
    'RS04 - "Voltar ao acesso" volta para a página de login',
    { tag: prioridade('RedefinicaoSenha', 'RS04') },
    async ({ page, perdeuSenha }) => {
      await test.step('Quando cliquei em "Voltar ao acesso"', async () => {
        await expect(perdeuSenha.voltarAoAcesso, motivoPadraoIndisponivel).toBeVisible();
        await perdeuSenha.voltarAoAcesso.click();
      });
      await test.step('Então a página de login foi exibida', () => expect(page).toHaveURL(/\/login\/index\.php/));
    },
  );

  for (const [id, caso] of [
    ['RS05', 'E-mail de recuperação recebido com o link — C10 e C12'],
    ['RS06', 'Link do e-mail leva à página de recuperação de senha — C10 e C12'],
    ['RS07', 'Link expirado após 30 minutos exibe a mensagem de link expirado — C13'],
  ]) {
    test(`${id} - ${caso}`, { tag: prioridade('RedefinicaoSenha', id) }, async () => {
      test.fixme(true, 'Depende de ler o e-mail: pendente até o QA ter uma caixa de teste com API (Mailpit)');
    });
  }
});
