// DT/EVT - Soluções Extracurriculares (5985075455, v3) — rastreabilidade em RASTREABILIDADE.md
// Diária, só leitura: o formulário "Adicionar Solução" é aberto e fechado com "Cancelar", sem "Salvar mudanças".
// Inclusão, edição e as validações que enviam o formulário ficam na suíte semanal, com a Merida (QA, 02/12)
import { test, expect } from '../../../support/e2e';
import { sessoes, semSessao, comSessao } from '../../../support/sessoes';
import { usuariosSkillLink } from '../../../support/usuarios';
import { LoginPage } from '../../../support/login_commands/LoginPage';
import { SolucoesExtracurricularesPage } from '../../../support/minhapagina_commands/SolucoesExtracurricularesPage';
import { solucoes as dados } from '../../../fixtures/minhapagina';
import { prioridade } from '../../../fixtures/prioridades';

const { semCargo: atlas } = usuariosSkillLink;
// Opção vazia do início da lista ("Selecione...") não é um tipo de solução
const semPlaceholder = (opcoes: string[]) => opcoes.filter((o) => !/^(Selecione|Escolha)/i.test(o));

test.describe('Soluções Extracurriculares | Perfil Estudante (Eva Souza)', { tag: '@dt-minha-pagina' }, () => {
  test.use({ storageState: sessoes.estudante });
  test.beforeEach(({ solucoes }) => solucoes.acessar());

  test(
    'MP201 - A aba "Soluções Extracurriculares" exibe o título e o botão "Incluir Nova"',
    { tag: prioridade('MinhaPagina', 'MP201') },
    async ({ solucoes }) => {
      await test.step('Então o título "Soluções Extracurriculares" e o botão "Incluir Nova" foram exibidos', async () => {
        await expect(solucoes.titulo).toBeVisible();
        await expect(solucoes.incluirNova).toBeVisible();
      });
    },
  );

  test.describe('Formulário "Adicionar Solução" (sem salvar)', () => {
    test.beforeEach(({ solucoes }) => solucoes.abrirFormulario());
    test.afterEach(({ solucoes }) => solucoes.cancelar.click());

    test(
      `MP204 - O formulário exibe os campos ${dados.campos.join(', ')}`,
      { tag: prioridade('MinhaPagina', 'MP204') },
      async ({ solucoes }) => {
        await test.step('Então todos os campos foram exibidos', async () => {
          for (const campo of [
            solucoes.nomeDaAcao,
            solucoes.tipoDeSolucao,
            solucoes.descricao,
            solucoes.cargaHoraria,
            solucoes.dataInicio,
            solucoes.dataFim,
            solucoes.instituicao,
            solucoes.certificado,
          ])
            await expect(campo).toBeVisible();
        });
      },
    );

    test(
      'MP205 - Os campos obrigatórios exibem a marca e o aviso do formulário',
      { tag: prioridade('MinhaPagina', 'MP205') },
      async ({ solucoes }) => {
        await test.step(`Então o aviso "${dados.avisoObrigatorios}" foi exibido`, () => expect(solucoes.avisoObrigatorios).toBeVisible());
        await test.step('E "Nome da Ação", "Tipo de Solução", "Descrição" e "Instituição" exibiram a marca de obrigatório', async () => {
          for (const campo of [solucoes.nomeDaAcao, solucoes.tipoDeSolucao, solucoes.descricao, solucoes.instituicao])
            await expect(solucoes.marcaObrigatorio(campo)).toBeVisible();
        });
      },
    );

    test('MP206 - "Tipo de Solução" exibe as opções cadastradas', { tag: prioridade('MinhaPagina', 'MP206') }, async ({ solucoes }) => {
      await test.step(`Então as opções foram: ${dados.tipos.join(', ')}`, async () =>
        expect(semPlaceholder(await solucoes.opcoes(solucoes.tipoDeSolucao))).toEqual(dados.tipos));
    });

    test(
      `MP207 - "Carga Horária" exibe as unidades de tempo, com "${dados.unidadePadrao}" por padrão`,
      { tag: prioridade('MinhaPagina', 'MP207') },
      async ({ solucoes }) => {
        await test.step(`Então as unidades foram: ${dados.unidades.join(', ')}`, async () =>
          expect(await solucoes.opcoes(solucoes.unidadeDeTempo)).toEqual(dados.unidades));
        await test.step(`E "${dados.unidadePadrao}" veio selecionado`, () =>
          expect(solucoes.unidadeDeTempo.locator('option:checked')).toHaveText(dados.unidadePadrao));
      },
    );

    test(
      'MP208 - "Data Início" e "Data Fim" vêm com a data atual e o calendário abre o seletor',
      { tag: prioridade('MinhaPagina', 'MP208') },
      async ({ page, solucoes }) => {
        const hoje = new Date();
        const atual = `${hoje.getDate()}/${hoje.getMonth() + 1}/${hoje.getFullYear()}`;
        await test.step(`Então "Data Início" e "Data Fim" vieram com ${atual}`, async () => {
          expect(await solucoes.data(solucoes.dataInicio)).toBe(atual);
          expect(await solucoes.data(solucoes.dataFim)).toBe(atual);
        });
        await test.step('Quando cliquei no "Calendário" de "Data Início", então o seletor de datas foi exibido', async () => {
          await solucoes.calendario(solucoes.dataInicio).click();
          await expect(
            page.locator('.yui3-calendar, .moodle-calendar-panel, [id^="dateselector-calendar"]').filter({ visible: true }).first(),
          ).toBeVisible();
          await page.keyboard.press('Escape');
        });
      },
    );
  });

  test(
    'MP221 - "Cancelar" com "Nome da Ação" preenchido NÃO cria a solução e volta para a listagem',
    { tag: prioridade('MinhaPagina', 'MP221') },
    async ({ page, solucoes }) => {
      const nome = 'Evidência QA - cancelada';
      await test.step(`Quando abri "Incluir Nova", preenchi "${nome}" e cliquei em "Cancelar"`, async () => {
        await solucoes.abrirFormulario();
        await solucoes.nomeDaAcao.fill(nome);
        await solucoes.cancelar.click();
        await solucoes.aguardarCarregar();
      });
      await test.step(`Então voltei para a listagem e "${nome}" NÃO foi criada`, async () => {
        await expect(page).toHaveURL(/extracurricularsolutions\.php/);
        await expect(solucoes.principal.getByText(nome)).toHaveCount(0);
      });
    },
  );
});

test.describe('Soluções Extracurriculares | Permissões (Atlas Shepherd)', { tag: '@dt-minha-pagina' }, () => {
  test.use({ storageState: semSessao });

  test(
    'MP225 - Outro estudante NÃO acessa a edição nem vê as soluções da Eva Souza (MP226)',
    { tag: prioridade('MinhaPagina', 'MP225') },
    async ({ browser, page, solucoes }) => {
      // A listagem não traz o link de edição nem um id lido com segurança (mapeamento de 02/12): vai para a semanal, que usa
      // o id da solução fixa criada pela Merida — QA, 02/12
      test.fixme(true, 'Pendente: passa para a suíte semanal, com o id da solução fixa da Merida');
      const { id, nomes } = await test.step('Dado que li, com a Eva Souza, o id e os nomes das soluções dela', () =>
        comSessao(browser, sessoes.estudante, async (pagina) => {
          const daEva = new SolucoesExtracurricularesPage(pagina);
          await daEva.acessar();
          return { id: await daEva.idDeUmaSolucao(), nomes: await daEva.textosDosCards() };
        }));
      await test.step(`Quando entrei com "${atlas.nome}"`, async () => {
        const login = new LoginPage(page);
        await login.acessar();
        await login.entrar(atlas);
        await page.waitForURL(/\/my\//);
      });
      await test.step(`E abri a edição da solução ${id} da Eva pela URL, então "${dados.semPermissao}" foi exibido`, async () => {
        expect(id).not.toBe('');
        await solucoes.abrirEdicaoPorId(id);
        await expect(solucoes.semCertificado).toBeVisible();
        await expect(solucoes.nomeDaAcao).toHaveCount(0);
      });
      await test.step('E na minha listagem as soluções da Eva NÃO foram exibidas', async () => {
        await solucoes.acessar();
        const minhas = await solucoes.textosDosCards();
        expect(minhas).not.toBe(nomes);
      });
    },
  );
});
