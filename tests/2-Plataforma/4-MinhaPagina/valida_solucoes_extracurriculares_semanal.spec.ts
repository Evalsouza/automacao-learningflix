// DT/EVT - Soluções Extracurriculares (5985075455, v3) — suíte semanal (rastreabilidade em RASTREABILIDADE.md)
// Salva dados da Merida (qa.aluno5, marcada AUTOMTIZADO): a solução fixa da automação é criada só se não existir e,
// como não pode ser excluída (cond. 024.1), as edições voltam ao cadastro original no final — decisões A e B da QA (02/12).
// Roda só na semanal: npm run test:minha-pagina-solucoes
import { test, expect } from '../../../support/e2e';
import type { Page } from '@playwright/test';
import { semSessao, comSessao } from '../../../support/sessoes';
import { usuariosRedefinicao, usuariosSkillLink } from '../../../support/usuarios';
import { LoginPage } from '../../../support/login_commands/LoginPage';
import { SolucoesExtracurricularesPage, type DadosDaSolucao } from '../../../support/minhapagina_commands/SolucoesExtracurricularesPage';
import { solucoes as dados, solucaoFixa as fixa, cargasNoModal, mensagensSolucoes as msg } from '../../../fixtures/minhapagina';
import { prioridade } from '../../../fixtures/prioridades';

const executar = process.env.EXECUTAR_SOLUCOES === 'sim';
// Senha padrão definida pela troca de senha da semanal (RP05)
const merida = { ...usuariosRedefinicao.meridaValente, senha: 'Senha@123' };
const { semCargo: atlas } = usuariosSkillLink;

async function entrar(page: Page, usuario: { identificacao: string; senha: string }) {
  const login = new LoginPage(page);
  await login.acessar();
  await login.entrar(usuario);
  await page.waitForURL(/\/my\//);
}

test.describe('Soluções Extracurriculares | semanal', { tag: ['@dt-minha-pagina', '@altera-configuracao'] }, () => {
  test.skip(!executar, 'Salva soluções da Merida: rode com npm run test:minha-pagina-solucoes');
  // Em ordem, num worker só (a solução fixa é a mesma); 'default' para uma falha conhecida não pular os testes seguintes
  test.describe.configure({ mode: 'default' });
  test.use({ storageState: semSessao });
  test.setTimeout(180_000);

  let id = '';

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(180_000);
    id = await comSessao(browser, semSessao, async (page) => {
      await entrar(page, merida);
      return new SolucoesExtracurricularesPage(page).garantirSolucaoFixa();
    });
  });

  test.afterAll(async ({ browser }) => {
    test.setTimeout(180_000);
    if (!id) return;
    await comSessao(browser, semSessao, async (page) => {
      await entrar(page, merida);
      await new SolucoesExtracurricularesPage(page).restaurarSolucaoFixa(id);
    });
  });

  test.describe(`Perfil Estudante (${merida.nome})`, () => {
    test.beforeEach(({ page, solucoes }) =>
      test.step(`Dado que entrei, como "Estudante", com "${merida.nome}" e acessei a aba "Soluções Extracurriculares"`, async () => {
        await entrar(page, merida);
        await solucoes.acessar();
      }),
    );

    test(
      `MP209 - A solução "${fixa.nome}" foi exibida no card com o nome da ação e a instituição`,
      { tag: prioridade('MinhaPagina', 'MP209') },
      async ({ solucoes }) => {
        await test.step('Então o card exibiu o nome da ação', () => expect(solucoes.card(fixa.nome)).toHaveCount(1));
        await test.step('E o card exibiu a instituição', () =>
          expect(solucoes.card(fixa.nome).locator('.institution-name')).toHaveText(fixa.instituicao));
      },
    );

    test(
      'MP210 - O ícone "i" abre o modal "Solução Extracurricular" com os dados e o ícone do PDF',
      { tag: prioridade('MinhaPagina', 'MP210') },
      async ({ solucoes }) => {
        await test.step('Quando cliquei no ícone "i" do card', () => solucoes.abrirDetalhes(fixa.nome));
        await test.step('Então o modal exibiu Tipo de Solução, Carga Horária, Descrição, Data da Realização, Instituição e o PDF', async () => {
          await expect(solucoes.campoDoModal('solutionname')).toHaveText(fixa.nome);
          await expect(solucoes.campoDoModal('format')).toHaveText(fixa.tipo);
          await expect(solucoes.campoDoModal('hourscompleted')).toHaveText(fixa.cargaNoModal);
          await expect(solucoes.campoDoModal('description')).toHaveText(fixa.descricao);
          await expect(solucoes.campoDoModal('startdate')).toHaveText(`${fixa.inicio.dia}/${fixa.inicio.mes}/${fixa.inicio.ano}`);
          await expect(solucoes.campoDoModal('enddate')).toHaveText(`${fixa.fim.dia}/${fixa.fim.mes}/${fixa.fim.ano}`);
          await expect(solucoes.campoDoModal('institution')).toHaveText(fixa.instituicao);
          await expect(solucoes.pdfModal).toBeVisible();
        });
      },
    );

    test('MP211 - O ícone do PDF abre o certificado anexado', { tag: prioridade('MinhaPagina', 'MP211') }, async ({ page, solucoes }) => {
      await test.step('Quando abri o modal da solução', () => solucoes.abrirDetalhes(fixa.nome));
      const href = (await solucoes.pdfModal.getAttribute('href')) ?? '';
      await test.step(`Então o link do PDF apontou para "${fixa.nomeDoCertificado}"`, () => expect(href).toContain(fixa.nomeDoCertificado));
      await test.step('E o link abriu um PDF', async () => {
        const resposta = await page.request.get(href);
        expect(resposta.status()).toBe(200);
        expect(resposta.headers()['content-type']).toContain('application/pdf');
      });
    });

    test('MP212 - "Fechar" fecha o modal sem alterar a listagem', { tag: prioridade('MinhaPagina', 'MP212') }, async ({ solucoes }) => {
      const antes = await test.step('E li os cards da listagem', () => solucoes.textosDosCards());
      await test.step('Quando abri o modal e cliquei em "Fechar"', async () => {
        await solucoes.abrirDetalhes(fixa.nome);
        await solucoes.fecharModal.click();
      });
      await test.step('Então o modal foi fechado', () => expect(solucoes.modal).toBeHidden());
      await test.step('E a listagem continuou a mesma', async () => expect(await solucoes.textosDosCards()).toBe(antes));
    });

    // CT1 por último: volta a carga para 10 minutos
    for (const c of [...cargasNoModal.slice(1), cargasNoModal[0]])
      test(
        `MP213 ${c.ct} - Carga "${c.carga}" em "${c.unidade}" foi exibida no modal como "${c.exibicao}"`,
        { tag: prioridade('MinhaPagina', 'MP213') },
        async ({ solucoes }) => {
          await test.step(`Quando editei a carga para ${c.carga} ${c.unidade} e salvei`, () =>
            solucoes.editar(id, { carga: c.carga, unidade: c.unidade }));
          await test.step(`Então o modal exibiu "${c.exibicao}"`, async () => {
            await solucoes.abrirDetalhes(fixa.nome);
            await expect(solucoes.campoDoModal('hourscompleted')).toHaveText(c.exibicao);
          });
        },
      );

    // Cond. 014-020.3: cada caso deixa um campo inválido e os demais como na solução fixa
    const completo: DadosDaSolucao = fixa;
    const casos: { id: string; caso: string; dados: DadosDaSolucao; mensagem: string }[] = [
      { id: 'MP214', caso: '"Nome da Ação" vazio', dados: { ...completo, nome: '' }, mensagem: msg.nome },
      { id: 'MP215', caso: 'sem "Tipo de Solução"', dados: { ...completo, tipo: undefined }, mensagem: msg.tipo },
      { id: 'MP216', caso: '"Descrição" vazia', dados: { ...completo, descricao: '' }, mensagem: msg.descricao },
      { id: 'MP218', caso: 'sem certificado', dados: { ...completo, certificado: undefined }, mensagem: msg.certificado },
      { id: 'MP220', caso: 'carga "abc"', dados: { ...completo, carga: 'abc' }, mensagem: msg.carga },
      { id: 'MP220.1', caso: 'carga "-1"', dados: { ...completo, carga: '-1' }, mensagem: msg.carga },
      { id: 'MP220.2', caso: 'carga vazia', dados: { ...completo, carga: '' }, mensagem: msg.carga },
      {
        id: 'MP220.3',
        caso: '"Data Início" maior que "Data Fim"',
        dados: { ...completo, inicio: fixa.fim, fim: fixa.inicio },
        mensagem: msg.datas,
      },
    ];
    for (const c of casos)
      test(
        `${c.id} - Salvar com ${c.caso} exibe "${c.mensagem}" e NÃO salva`,
        { tag: prioridade('MinhaPagina', c.id) },
        async ({ page, solucoes }) => {
          await test.step(`Quando preenchi o formulário com ${c.caso} e cliquei em "Salvar mudanças"`, async () => {
            await solucoes.abrirFormulario();
            await solucoes.preencher(c.dados);
            await solucoes.salvarMudancas.click();
          });
          await test.step(`Então a mensagem "${c.mensagem}" foi exibida`, () => expect(solucoes.mensagem(c.mensagem)).toBeVisible());
          await test.step('E o formulário continuou aberto', () => expect(page).toHaveURL(/externalhistory\/edit\.php/));
          await test.step('E NÃO foi criada outra solução', async () => {
            await solucoes.acessar();
            await expect(solucoes.card(fixa.nome)).toHaveCount(1);
          });
        },
      );

    test(
      'MP217 - Salvar com "Instituição" vazia é barrado pelo navegador e NÃO salva',
      { tag: prioridade('MinhaPagina', 'MP217') },
      async ({ page, solucoes }) => {
        await test.step('Quando preenchi o formulário sem "Instituição" e cliquei em "Salvar mudanças"', async () => {
          await solucoes.abrirFormulario();
          await solucoes.preencher({ ...completo, instituicao: '' });
          await solucoes.salvarMudancas.click();
        });
        // O texto ("Preencha este campo." no DT) vem do idioma do navegador: o teste confere que o aviso existe
        await test.step('Então o navegador exibiu o aviso em "Instituição"', async () =>
          expect(await solucoes.mensagemDoNavegador(solucoes.instituicao)).not.toBe(''));
        await test.step('E o formulário continuou aberto', () => expect(page).toHaveURL(/externalhistory\/edit\.php/));
        await test.step('E NÃO foi criada outra solução', async () => {
          await solucoes.acessar();
          await expect(solucoes.card(fixa.nome)).toHaveCount(1);
        });
      },
    );

    test(
      `MP219 - Anexar "certificado-evidencia.txt" exibe "${msg.arquivoTexto}" e o arquivo NÃO é aceito`,
      { tag: prioridade('MinhaPagina', 'MP219') },
      async ({ page, solucoes }) => {
        await test.step('Quando anexei o arquivo .txt no "Upload de Certificado"', async () => {
          await solucoes.abrirFormulario();
          await solucoes.enviarCertificado(fixa.arquivoTexto);
        });
        await test.step(`Então a mensagem "${msg.arquivoTexto}" foi exibida`, () =>
          expect(page.getByText(msg.arquivoTexto, { exact: true })).toBeVisible());
        await test.step('E o arquivo NÃO foi anexado', () => expect(solucoes.arquivoAnexado('certificado-evidencia.txt')).toHaveCount(0));
      },
    );

    test(
      'MP222 - "Editar" no modal abre o formulário com os dados da solução',
      { tag: prioridade('MinhaPagina', 'MP222') },
      async ({ page, solucoes }) => {
        await test.step('Quando abri o modal e cliquei em "Editar"', async () => {
          await solucoes.abrirDetalhes(fixa.nome);
          await solucoes.editarModal.click();
          await solucoes.nomeDaAcao.waitFor();
        });
        await test.step('Então o formulário veio com os dados da solução e o certificado anexado', async () => {
          await expect(page).toHaveURL(new RegExp(`externalhistory/edit\\.php\\?id=${id}$`));
          await expect(solucoes.nomeDaAcao).toHaveValue(fixa.nome);
          await expect(solucoes.tipoDeSolucao.locator('option:checked')).toHaveText(fixa.tipo);
          await expect(solucoes.descricao).toHaveValue(fixa.descricao);
          await expect(solucoes.cargaHoraria).toHaveValue(fixa.carga);
          await expect(solucoes.unidadeDeTempo.locator('option:checked')).toHaveText(fixa.unidade);
          expect(await solucoes.data(solucoes.dataInicio)).toBe(`${fixa.inicio.dia}/${fixa.inicio.mes}/${fixa.inicio.ano}`);
          expect(await solucoes.data(solucoes.dataFim)).toBe(`${fixa.fim.dia}/${fixa.fim.mes}/${fixa.fim.ano}`);
          await expect(solucoes.instituicao).toHaveValue(fixa.instituicao);
          await expect(solucoes.arquivoAnexado(fixa.nomeDoCertificado)).toBeVisible();
        });
      },
    );

    test(
      `MP223 - Alterar o nome para "${fixa.nomeEditado}" atualiza o card e mantém o certificado (MP223.1)`,
      { tag: prioridade('MinhaPagina', 'MP223') },
      async ({ solucoes }) => {
        try {
          await test.step(`Quando alterei "Nome da Ação" para "${fixa.nomeEditado}" e salvei`, () =>
            solucoes.editar(id, { nome: fixa.nomeEditado }));
          await test.step('Então o card foi atualizado com o novo nome', () => expect(solucoes.card(fixa.nomeEditado)).toHaveCount(1));
          await test.step(`E o modal continuou com o ícone do PDF "${fixa.nomeDoCertificado}"`, async () => {
            await solucoes.abrirDetalhes(fixa.nomeEditado);
            await expect(solucoes.pdfModal).toHaveAttribute('href', new RegExp(fixa.nomeDoCertificado));
          });
        } finally {
          await test.step('E voltei o nome original', () => solucoes.editar(id, { nome: fixa.nome }));
        }
      },
    );

    test(
      `MP224 - "Cancelar" na edição com "${fixa.nomeCancelado}" NÃO altera a solução`,
      { tag: prioridade('MinhaPagina', 'MP224') },
      async ({ solucoes }) => {
        await test.step(`Quando alterei o nome para "${fixa.nomeCancelado}" e cliquei em "Cancelar"`, async () => {
          await solucoes.abrirEdicaoPorId(id);
          await solucoes.nomeDaAcao.fill(fixa.nomeCancelado);
          await solucoes.cancelar.click();
          await solucoes.titulo.waitFor();
        });
        await test.step('Então o card continuou com o nome original', async () => {
          await expect(solucoes.card(fixa.nome)).toHaveCount(1);
          await expect(solucoes.card(fixa.nomeCancelado)).toHaveCount(0);
        });
      },
    );

    test(
      'MP224.1 - O modal e a edição NÃO oferecem excluir a solução',
      { tag: prioridade('MinhaPagina', 'MP224.1') },
      async ({ solucoes }) => {
        await test.step('Quando abri o modal da solução', () => solucoes.abrirDetalhes(fixa.nome));
        await test.step('Então o rodapé do modal exibiu só "Fechar" e "Editar"', async () => {
          expect((await solucoes.modal.locator('.modal-footer').locator('a, button').allInnerTexts()).map((t) => t.trim())).toEqual([
            'Fechar',
            'Editar',
          ]);
        });
        await test.step('Quando abri a edição da solução', () => solucoes.abrirEdicaoPorId(id));
        await test.step('Então a edição exibiu "Salvar mudanças" e "Cancelar"', async () => {
          await expect(solucoes.salvarMudancas).toBeVisible();
          await expect(solucoes.cancelar).toBeVisible();
        });
        await test.step('E "Excluir" NÃO foi exibido', async () => {
          await expect(solucoes.principal.getByRole('button', { name: /Excluir/ })).toHaveCount(0);
          await expect(solucoes.principal.getByRole('link', { name: /Excluir/ })).toHaveCount(0);
        });
      },
    );

    // Falha conhecida — cond. 029 é bug (decisão C da QA, 02/12)
    test(
      'MP229 - Nome da ação e instituição longos NÃO ultrapassam os limites do card',
      { tag: prioridade('MinhaPagina', 'MP229') },
      async ({ solucoes }) => {
        try {
          await test.step('Quando alterei o nome da ação e a instituição para textos longos', () =>
            solucoes.editar(id, { nome: fixa.nomeLongo, instituicao: fixa.instituicaoLonga }));
          await test.step('Então o nome e a instituição ficaram dentro do card', async () => {
            const card = solucoes.card(fixa.nomeLongo);
            const dentro = await card.evaluate((c) => {
              const limite = c.getBoundingClientRect();
              return [...c.querySelectorAll('.course-title, .institution-name')].every((e) => {
                const r = e.getBoundingClientRect();
                return r.left >= limite.left - 1 && r.right <= limite.right + 1 && r.top >= limite.top - 1 && r.bottom <= limite.bottom + 1;
              });
            });
            expect(dentro).toBe(true);
          });
        } finally {
          await test.step('E voltei o nome e a instituição originais', () =>
            solucoes.editar(id, { nome: fixa.nome, instituicao: fixa.instituicao }));
        }
      },
    );
  });

  test.describe(`Outro estudante (${atlas.nome})`, () => {
    test(
      `MP225 - "${atlas.nome}" NÃO acessa a edição nem vê a solução da Merida (MP226)`,
      { tag: prioridade('MinhaPagina', 'MP225') },
      async ({ page, solucoes }) => {
        await test.step(`Dado que entrei, como "Estudante", com "${atlas.nome}"`, () => entrar(page, atlas));
        await test.step(`Quando abri pela URL a edição da solução ${id} da Merida`, () => solucoes.abrirEdicaoPorId(id));
        await test.step(`Então "${dados.semPermissao}" foi exibido`, () => expect(solucoes.semCertificado).toBeVisible());
        await test.step('E o formulário NÃO foi exibido', () => expect(solucoes.nomeDaAcao).toHaveCount(0));
        await test.step('Quando acessei a minha aba "Soluções Extracurriculares"', () => solucoes.acessar());
        await test.step('Então a solução da Merida NÃO foi exibida', () => expect(solucoes.card(fixa.nome)).toHaveCount(0));
      },
    );
  });
});
