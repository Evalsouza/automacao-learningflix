// DT/EVT - Tela de Login: possibilidade de ver a senha — rastreabilidade em RASTREABILIDADE.md
import { test, expect } from '../../../support/e2e';
import { semSessao } from '../../../support/sessoes';
import { Factories } from '../../../Factories';
import { prioridade } from '../../../fixtures/prioridades';

const senha = Factories.login.senhaParaExibir();

test.use({ storageState: semSessao });

test.beforeEach(({ login }) => test.step('Dado que acessei a página de login, sem login', () => login.acessar()));

test.describe('Ícone de "Olho" no campo "Senha"', { tag: '@dt-ver-senha' }, () => {
  test('CT001.1 - Ícone de "Olho" exibido no campo "Senha"', { tag: prioridade('Login', 'CT001.1') }, async ({ login }) => {
    await test.step('Então o ícone de "Olho" foi exibido no campo "Senha"', () => expect(login.iconeOlho).toBeVisible());
  });

  test('CT001.2 - Senha é exibida ao clicar no "Olho"', { tag: prioridade('Login', 'CT001.2') }, async ({ login }) => {
    await test.step('Quando digitei uma senha no campo "Senha" e cliquei no "Olho"', async () => {
      await login.digitarSenha(senha);
      await login.clicarNoOlho();
    });
    await test.step('Então a senha digitada foi exibida no campo "Senha"', () => expect(login.campoSenha).toHaveAttribute('type', 'text'));
  });

  test('CT001.3 - Senha é ocultada ao clicar novamente no "Olho"', { tag: prioridade('Login', 'CT001.3') }, async ({ login }) => {
    await test.step('Quando digitei uma senha no campo "Senha" e cliquei duas vezes no "Olho"', async () => {
      await login.digitarSenha(senha);
      await login.clicarNoOlho();
      await login.clicarNoOlho();
    });
    await test.step('Então a senha digitada foi ocultada no campo "Senha"', () =>
      expect(login.campoSenha).toHaveAttribute('type', 'password'));
  });

  test('CT001.4 - Senha digitada após ativar o "Olho" é exibida', { tag: prioridade('Login', 'CT001.4') }, async ({ login }) => {
    await test.step('Quando cliquei no "Olho" e depois digitei uma senha no campo "Senha"', async () => {
      await login.clicarNoOlho();
      await login.digitarSenha(senha);
    });
    await test.step('Então a senha digitada foi exibida no campo "Senha"', () => expect(login.campoSenha).toHaveAttribute('type', 'text'));
  });

  test(
    'CT001.5 - Nome do "Olho" para leitores de tela alterna entre "Exibir a senha" e "Esconder a senha"',
    { tag: prioridade('Login', 'CT001.5') },
    async ({ login }) => {
      await test.step('Quando cliquei no "Olho"', () => login.iconeOlhoExibir.click());
      await test.step('Então o nome do "Olho" para leitores de tela passou a ser "Esconder a senha"', () =>
        expect(login.iconeOlhoEsconder).toBeVisible());
      await test.step('Quando cliquei novamente no "Olho"', () => login.iconeOlhoEsconder.click());
      await test.step('Então o nome do "Olho" para leitores de tela voltou a ser "Exibir a senha"', () =>
        expect(login.iconeOlhoExibir).toBeVisible());
    },
  );
});
