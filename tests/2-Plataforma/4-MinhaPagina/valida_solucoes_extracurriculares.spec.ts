// DT/EVT - Soluções Extracurriculares (5985075455, v3) — rastreabilidade em RASTREABILIDADE.md
// Diária, só leitura: o formulário "Adicionar Solução" é aberto e fechado com "Cancelar", sem "Salvar mudanças".
// Inclusão, edição, validações que enviam o formulário e a segurança (MP225/226) ficam na semanal, com a Merida
// (valida_solucoes_extracurriculares_semanal.spec.ts — QA, 02/12)
import { test, expect } from '../../../support/e2e';
import { sessoes } from '../../../support/sessoes';
import { solucoes as dados } from '../../../fixtures/minhapagina';
import { prioridade } from '../../../fixtures/prioridades';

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
