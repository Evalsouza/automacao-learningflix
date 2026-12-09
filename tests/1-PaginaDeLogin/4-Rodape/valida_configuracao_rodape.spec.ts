// Jira LFXP-1941 — Habilitar/desabilitar informações no rodapé — troca das opções — rastreabilidade em RASTREABILIDADE.md
// Altera as opções de footer do Tema, que valem para a plataforma inteira, e restaura os valores iniciais ao final.
// Desligada por padrão: rode com `npm run test:rodape-config`
import { test, expect } from '../../../support/e2e';
import { sessoes, semSessao, comSessao, type Sessao } from '../../../support/sessoes';
import type { Browser } from '@playwright/test';
import { RodapePage } from '../../../support/rodape_commands/RodapePage';
import { TemaPage } from '../../../support/rodape_commands/TemaPage';
import { opcoesRodape, linksDoLogin, linksAposLogin, perfisDoRodape } from '../../../fixtures/rodape';
import { prioridade } from '../../../fixtures/prioridades';

const executar = process.env.EXECUTAR_CONFIG_RODAPE === 'sim';
const estadoInicial: Record<string, boolean> = {};

// Abre a página numa sessão separada e devolve se cada link apareceu no rodapé
const linksVisiveis = (browser: Browser, sessao: Sessao, url: string, links: string[]) =>
  comSessao(browser, sessao, (pagina) => new RodapePage(pagina).linksExibidos(url, links));

const todos = (links: string[], exibido: boolean) => Object.fromEntries(links.map((l) => [l, exibido]));

test.describe('Habilitar e desabilitar o footer', { tag: ['@dt-rodape', '@altera-configuracao'] }, () => {
  test.skip(!executar, 'Altera uma configuração da plataforma inteira: rode com npm run test:rodape-config');
  test.use({ storageState: sessoes.administrador });
  test.setTimeout(240_000);

  // Sem `serial`: com 1 worker os testes já rodam em ordem; depois de uma falha o afterAll restaura e o beforeAll relê
  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000);
    await comSessao(browser, sessoes.administrador, async (pagina) => {
      const tema = new TemaPage(pagina);
      await tema.acessar();
      for (const { chave } of Object.values(opcoesRodape)) estadoInicial[chave] = await tema.opcao(chave).isChecked();
    });
  });

  test.afterAll(async ({ browser }) => {
    test.setTimeout(300_000);
    await comSessao(browser, sessoes.administrador, async (pagina) => {
      const tema = new TemaPage(pagina);
      await tema.acessar();
      for (const [chave, marcado] of Object.entries(estadoInicial)) await tema.opcao(chave).setChecked(marcado);
      await tema.botaoSalvar.click();
      await tema.mensagemGravada.waitFor();
    });
  });

  const casos = [
    {
      ids: ['RD10', 'RD11'],
      opcao: opcoesRodape.usuario,
      quem: 'Estudante',
      onde: 'como "Estudante", na "Página inicial"',
      sessao: sessoes.estudante,
      url: '/my/',
      links: linksAposLogin,
    },
    {
      ids: ['RD12', 'RD13'],
      opcao: opcoesRodape.administrador,
      quem: 'Administrador',
      onde: 'como "Administrador", na "Página inicial"',
      sessao: sessoes.administrador,
      url: '/my/',
      links: linksAposLogin,
    },
    {
      ids: ['RD14', 'RD15'],
      opcao: opcoesRodape.login,
      quem: 'Visitante da página de login',
      onde: 'sem login, na página de login',
      sessao: semSessao,
      url: '/login/index.php',
      links: linksDoLogin,
    },
  ];

  for (const { ids, opcao, quem, onde, sessao, url, links } of casos) {
    for (const [i, habilitar] of [true, false].entries()) {
      test(
        `${ids[i]} - Com "${opcao.rotulo}" ${habilitar ? 'habilitada' : 'desabilitada'}, "${quem}" ${habilitar ? 'vê' : 'NÃO vê'} "${links.join('", "')}" no rodapé`,
        { tag: prioridade('Rodape', ids[i]) },
        async ({ browser, tema }) => {
          await test.step(`Quando, como "Administrador", ${habilitar ? 'marquei' : 'desmarquei'} "${opcao.rotulo}" e cliquei em "Salvar mudanças"`, () =>
            tema.definir(opcao.chave, habilitar));
          await test.step(`Então, ao reabrir o Tema, a opção "${opcao.rotulo}" ficou ${habilitar ? 'marcada' : 'desmarcada'}`, async () => {
            await tema.acessar();
            if (habilitar) await expect(tema.opcao(opcao.chave)).toBeChecked();
            else await expect(tema.opcao(opcao.chave)).not.toBeChecked();
          });
          await test.step(`E, ${onde}, o rodapé ${habilitar ? 'exibiu' : 'NÃO exibiu'} "${links.join('", "')}"`, async () =>
            expect(await linksVisiveis(browser, sessao, url, links)).toEqual(todos(links, habilitar)));
        },
      );
    }
  }

  test(
    'RD16 - Com as 3 opções habilitadas, cada perfil vê o rodapé conforme a sua permissão',
    { tag: prioridade('Rodape', 'RD16') },
    async ({ browser, tema }) => {
      await test.step('Quando, como "Administrador", marquei as 3 opções de footer e cliquei em "Salvar mudanças"', async () => {
        await tema.acessar();
        for (const { chave } of Object.values(opcoesRodape)) await tema.opcao(chave).setChecked(true);
        await tema.botaoSalvar.click();
        await tema.mensagemGravada.waitFor();
      });
      for (const [i, { perfil, sessao, opcao }] of perfisDoRodape.entries()) {
        await test.step(`${i === 0 ? 'Então' : 'E'}, como "${perfil}", o rodapé da "Página inicial" exibiu "${linksAposLogin.join('" e "')}" (opção "${opcoesRodape[opcao].rotulo}")`, async () =>
          expect(await linksVisiveis(browser, sessao, '/my/', linksAposLogin)).toEqual(todos(linksAposLogin, true)));
      }
      await test.step(`E, sem login, o rodapé da página de login exibiu "${linksDoLogin.join('", "')}"`, async () =>
        expect(await linksVisiveis(browser, semSessao, '/login/index.php', linksDoLogin)).toEqual(todos(linksDoLogin, true)));
    },
  );
});
