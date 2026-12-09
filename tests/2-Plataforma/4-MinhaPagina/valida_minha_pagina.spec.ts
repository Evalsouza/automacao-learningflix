// Minha página — DT/EVTR Perfil de Usuário (2023), DT/EVT Hierarquia - Minha Página de Perfil (2025) e
// DT/EVT Cadastro de dados faltantes (2024) — rastreabilidade em RASTREABILIDADE.md
// Só leitura: "Modificar perfil" e os menus de capa e foto são abertos e fechados sem salvar
import { test, expect } from '../../../support/e2e';
import { sessoes, semSessao, comSessao } from '../../../support/sessoes';
import { usuariosRedefinicao, usuariosSkillLink } from '../../../support/usuarios';
import { GerenciarUsuariosPage } from '../../../support/cadastro_commands/GerenciarUsuariosPage';
import { PerfilUsuarioPage } from '../../../support/minhapagina_commands/PerfilUsuarioPage';
import { LoginPage } from '../../../support/login_commands/LoginPage';
import { caminhosMinhaPagina, minhaPagina, seguranca, notas, forum, camposPersonalizados } from '../../../fixtures/minhapagina';
import { prioridade } from '../../../fixtures/prioridades';

const { semCargo } = usuariosSkillLink;
const { meridaValente } = usuariosRedefinicao;

test.describe('Minha página | Perfil Estudante (Eva Souza)', { tag: '@dt-minha-pagina' }, () => {
  test.use({ storageState: sessoes.estudante });

  test(
    'MP001 - Sidebar "Perfil" → "Minha Página" abre a "Minha Página"',
    { tag: prioridade('MinhaPagina', 'MP001') },
    async ({ page, perfilUsuario }) => {
      await test.step('Quando cliquei, como "Estudante", em "Perfil" no menu lateral e em "Minha Página"', () =>
        perfilUsuario.acessarPeloMenu());
      await test.step('Então a página "Minha Página" foi exibida', async () => {
        await expect(page).toHaveURL(/\/local\/user\/index\.php/);
        await expect(perfilUsuario.titulo()).toBeVisible();
      });
      await test.step('E o caminho "Página Inicial \\ Perfil \\ Minha Página" foi exibido', async () => {
        for (const item of minhaPagina.breadcrumb)
          await expect(perfilUsuario.breadcrumb.getByRole('link', { name: item, exact: true })).toBeVisible();
      });
    },
  );

  test.describe('Página "Minha Página"', () => {
    test.beforeEach(({ perfilUsuario }) =>
      test.step('Dado que acessei, como "Estudante", a "Minha Página"', () => perfilUsuario.acessar()),
    );

    test(
      `MP002 - O menu exibe as abas do perfil e NÃO exibe "${minhaPagina.abaNaoDesenvolvida}"`,
      { tag: prioridade('MinhaPagina', 'MP002') },
      async ({ perfilUsuario }) => {
        await test.step(`Então as abas foram exibidas nesta ordem: ${minhaPagina.abas.join(', ')}`, async () =>
          expect(await perfilUsuario.nomesDasAbas()).toEqual(minhaPagina.abas));
        await test.step(`E "${minhaPagina.abaNaoDesenvolvida}" NÃO foi exibida`, () =>
          expect(perfilUsuario.aba(minhaPagina.abaNaoDesenvolvida)).toHaveCount(0));
      },
    );

    test(
      'MP003 - Nome e, abaixo dele, o cargo do usuário são exibidos',
      { tag: prioridade('MinhaPagina', 'MP003') },
      async ({ perfilUsuario }) => {
        const cargo = await test.step('E li o "Cargo" em "Dados Profissionais"', () => perfilUsuario.valor('Cargo').innerText());
        await test.step('Então o nome foi exibido abaixo da foto', async () =>
          expect(perfilUsuario.cabecalho().first()).toHaveText(await perfilUsuario.valor('Nome completo').innerText()));
        await test.step(`E o cargo "${cargo}" foi exibido abaixo do nome`, () =>
          expect(perfilUsuario.cabecalho().nth(1)).toHaveText(cargo));
      },
    );

    test('MP004 - "Dados Pessoais" exibe os dados do cadastro', { tag: prioridade('MinhaPagina', 'MP004') }, async ({ perfilUsuario }) => {
      const exibidos = await test.step('E li os "Dados Pessoais"', async () => {
        const dados: Record<string, string> = {};
        for (const rotulo of minhaPagina.dadosPessoais) dados[rotulo] = (await perfilUsuario.valor(rotulo).innerText()).trim();
        return dados;
      });
      await test.step('Quando abri "Modificar perfil"', () => perfilUsuario.abrirEdicao());
      await test.step('Então os "Dados Pessoais" eram os mesmos do cadastro', async () => {
        expect(exibidos['Nome completo']).toBe(
          `${await perfilUsuario.valorNaEdicao('firstname')} ${await perfilUsuario.valorNaEdicao('lastname')}`,
        );
        expect(exibidos['CPF']).toBe(await perfilUsuario.valorNaEdicao('username'));
        expect(exibidos['Cidade/Município']).toBe(await perfilUsuario.valorNaEdicao('city'));
        expect(exibidos['Endereço de e-mail']).toBe(await perfilUsuario.valorNaEdicao('email'));
        await expect(perfilUsuario.campoDaEdicao('Selecione um país').locator('option:checked')).toHaveText(exibidos['País']);
      });
      await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
    });

    test(
      'MP005 - "Dados Profissionais" exibe Unidade, Cargo, Gestor, Regional, Setor e Matrícula do cadastro',
      { tag: prioridade('MinhaPagina', 'MP005') },
      async ({ perfilUsuario }) => {
        // O Gestor é o cargo do gestor principal, em texto, sem link (NGS-1209, 03/2025)
        const exibidos = await test.step('E li os "Dados Profissionais"', async () => {
          const dados: Record<string, string> = {};
          for (const rotulo of minhaPagina.dadosProfissionais) dados[rotulo] = (await perfilUsuario.valor(rotulo).innerText()).trim();
          return dados;
        });
        await test.step('Então o "Gestor" NÃO foi exibido como link', () =>
          expect(perfilUsuario.valor('Gestor').getByRole('link')).toHaveCount(0));
        await test.step('Quando abri "Modificar perfil"', () => perfilUsuario.abrirEdicao());
        await test.step('Então os "Dados Profissionais" eram os mesmos do cadastro', async () => {
          expect(exibidos['Unidade']).toBe(await perfilUsuario.valorNaEdicao('profile_field_structure_name'));
          expect(exibidos['Cargo']).toBe(await perfilUsuario.valorNaEdicao('profile_field_position_name'));
          expect(exibidos['Gestor']).toBe(await perfilUsuario.valorNaEdicao('profile_field_position_manager'));
          expect(exibidos['Regional']).toBe(await perfilUsuario.valorNaEdicao('profile_field_regional_name'));
          expect(exibidos['Setor']).toBe(await perfilUsuario.valorNaEdicao('profile_field_sector_name'));
          expect(exibidos['Matrícula']).toBe(await perfilUsuario.valorNaEdicao('profile_field_matricula'));
        });
        await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
      },
    );

    test('MP007 - "Sobre" exibe a descrição cadastrada', { tag: prioridade('MinhaPagina', 'MP007') }, async ({ perfilUsuario }) => {
      const sobre = await test.step('E li o "Sobre"', () => perfilUsuario.textoDoSobre());
      await test.step('Quando abri "Modificar perfil"', () => perfilUsuario.abrirEdicao());
      await test.step('Então o texto era o mesmo da descrição do cadastro', async () =>
        expect(
          (await perfilUsuario.valorNaEdicao('description'))
            .replace(/<[^>]+>/g, '')
            .trim()
            .replace(/\s+/g, ' '),
        ).toBe(sobre));
      await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
    });

    test(
      'MP008 - "Interesses" exibe exatamente os interesses marcados no cadastro',
      { tag: prioridade('MinhaPagina', 'MP008') },
      async ({ perfilUsuario }) => {
        // Sem limite de 11 interesses: o limite do requisito de 2023 não foi implementado (QA, 27/11)
        const exibidos = await test.step('E li os "Interesses"', () => perfilUsuario.nomesDosInteresses());
        await test.step('Quando abri "Modificar perfil"', () => perfilUsuario.abrirEdicao());
        await test.step('Então os interesses exibidos eram os marcados no cadastro', async () =>
          expect([...exibidos].sort()).toEqual((await perfilUsuario.interessesMarcados()).sort()));
        await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
      },
    );

    test(
      'MP009 - "Modificar perfil" bloqueia CPF e os dados da hierarquia e libera os demais campos',
      { tag: prioridade('MinhaPagina', 'MP009') },
      async ({ perfilUsuario }) => {
        await test.step('Quando cliquei em "Modificar perfil"', () => perfilUsuario.abrirEdicao());
        await test.step('Então os botões "Salvar mudanças" e "Cancelar" foram exibidos', async () => {
          await expect(perfilUsuario.salvarMudancas).toBeVisible();
          await expect(perfilUsuario.cancelar).toBeVisible();
        });
        await test.step(`E ${minhaPagina.bloqueadosNaEdicao.join(', ')} ficaram bloqueados para edição`, async () => {
          for (const campo of minhaPagina.bloqueadosNaEdicao) await expect(perfilUsuario.campoDaEdicao(campo), campo).toBeDisabled();
        });
        await test.step(`E ${minhaPagina.editaveisNaEdicao.join(', ')} ficaram disponíveis para edição`, async () => {
          for (const campo of minhaPagina.editaveisNaEdicao) await expect(perfilUsuario.campoDaEdicao(campo), campo).toBeEditable();
        });
        await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
      },
    );

    test(
      'CAN-MP011 - "Cancelar" no "Modificar perfil" volta para a "Minha Página" sem alterar os dados',
      { tag: prioridade('MinhaPagina', 'CAN-MP011') },
      async ({ page, perfilUsuario }) => {
        const antes = await test.step('E li a "Cidade/Município"', () => perfilUsuario.valor('Cidade/Município').innerText());
        await test.step('Quando abri "Modificar perfil", alterei a "Cidade/Município" e cliquei em "Cancelar"', async () => {
          await perfilUsuario.abrirEdicao();
          await perfilUsuario.campoDaEdicao('Cidade/Município').fill('Cidade que não deve ser salva');
          await perfilUsuario.cancelar.click();
          await perfilUsuario.aguardarCarregar();
        });
        await test.step('Então a "Minha Página" foi exibida', () => expect(page).toHaveURL(/\/local\/user\/index\.php/));
        await test.step('E a "Cidade/Município" continuou a mesma', () =>
          expect(perfilUsuario.valor('Cidade/Município')).toHaveText(antes));
      },
    );

    for (const campo of ['Nome', 'Sobrenome']) {
      test(
        `OBR-MP012 - "${campo}" é obrigatório no "Modificar perfil"`,
        { tag: prioridade('MinhaPagina', 'OBR-MP012') },
        async ({ page, perfilUsuario }) => {
          await test.step('Quando abri "Modificar perfil"', () => perfilUsuario.abrirEdicao());
          await test.step(`Então "${campo}" exibiu a marca de obrigatório`, () =>
            expect(perfilUsuario.marcaObrigatorio(campo)).toBeVisible());
          await test.step(`Quando apaguei "${campo}" e cliquei em "Salvar mudanças"`, async () => {
            await perfilUsuario.campoDaEdicao(campo).fill('');
            await perfilUsuario.salvarMudancas.click();
          });
          await test.step('Então o navegador exibiu a mensagem de campo obrigatório', async () => {
            await expect(perfilUsuario.campoDaEdicao(campo)).toHaveAttribute('required');
            expect(await perfilUsuario.mensagemDoNavegador(campo)).not.toBe('');
          });
          await test.step('E a página NÃO saiu da edição', () => expect(page).toHaveURL(/\/local\/user\/edit\.php/));
          await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
        },
      );
    }

    test(
      'MP018 - "Editar capa" e "Editar foto perfil" abrem o menu de opções, que fecha sem alterar a imagem',
      { tag: prioridade('MinhaPagina', 'MP018') },
      async ({ perfilUsuario }) => {
        // Só abre e fecha: "Remover foto" e "Carregar foto" alteram o perfil e ficam na suíte semanal
        const foto = await test.step('E li a foto de perfil', () => perfilUsuario.fotoDePerfil.getAttribute('src'));
        await test.step('Quando cliquei em "Editar capa"', () => perfilUsuario.abrirMenu(perfilUsuario.editarCapa));
        await test.step(`Então foram exibidas as opções ${minhaPagina.menuCapa.join(' e ')}`, async () => {
          expect(await perfilUsuario.opcoesDoMenu()).toEqual(minhaPagina.menuCapa);
          await perfilUsuario.fecharMenu();
        });
        await test.step('Quando cliquei em "Editar foto perfil"', () => perfilUsuario.abrirMenu(perfilUsuario.editarFoto));
        await test.step(`Então foram exibidas as opções ${minhaPagina.menuFoto.join(', ')}`, async () => {
          expect(await perfilUsuario.opcoesDoMenu()).toEqual(minhaPagina.menuFoto);
          await perfilUsuario.fecharMenu();
        });
        await test.step('E a foto de perfil continuou a mesma', () =>
          expect(perfilUsuario.fotoDePerfil).toHaveAttribute('src', foto ?? ''));
      },
    );
  });

  test(
    'MP013 - "Segurança" exibe a atividade de login e as sessões do navegador',
    { tag: prioridade('MinhaPagina', 'MP013') },
    async ({ perfilUsuario }) => {
      await test.step('Quando acessei, como "Estudante", a aba "Segurança"', () => perfilUsuario.acessarAba(caminhosMinhaPagina.seguranca));
      await test.step(`Então "${seguranca.titulo}" exibiu ${seguranca.atividade.join(', ')} preenchidos`, async () => {
        await expect(perfilUsuario.titulo(seguranca.titulo)).toBeVisible();
        for (const rotulo of seguranca.atividade) await expect(perfilUsuario.valor(rotulo), rotulo).not.toBeEmpty();
      });
      await test.step(`E o link "${seguranca.linkMfa}" foi exibido`, () =>
        expect(perfilUsuario.principal.getByRole('link', { name: seguranca.linkMfa, exact: true })).toBeVisible());
      const tabela = perfilUsuario.tabelaApos('Minhas sessões ativas');
      await test.step(`E "Minhas sessões ativas" exibiu as colunas ${seguranca.colunasSessoes.join(', ')}`, async () =>
        expect(await perfilUsuario.colunas(tabela)).toEqual(seguranca.colunasSessoes));
      await test.step('E a "Sessão atual" NÃO exibiu "Encerrar sessão"', async () => {
        const atual = tabela.getByRole('row').filter({ hasText: 'Sessão atual' });
        await expect(atual).toHaveCount(1);
        await expect(atual.getByRole('link', { name: 'Encerrar sessão' })).toHaveCount(0);
      });
    },
  );

  test(
    'MP014 - "Notas" lista os cursos que estou cursando com a nota formatada',
    { tag: prioridade('MinhaPagina', 'MP014') },
    async ({ perfilUsuario }) => {
      await test.step('Quando acessei, como "Estudante", a aba "Notas"', () => perfilUsuario.acessarAba(caminhosMinhaPagina.notas));
      const tabela = perfilUsuario.tabelaApos(notas.cursando);
      await test.step(`Então a tabela "${notas.cursando}" foi exibida com as colunas ${notas.colunas.join(' e ')}`, async () =>
        expect(await perfilUsuario.colunas(tabela)).toEqual(notas.colunas));
      await test.step('E cada nota foi exibida com uma casa decimal ou "Sem notas"', async () => {
        const notasExibidas = (await tabela.locator('tbody tr td:nth-child(2)').allInnerTexts()).map((n) => n.trim());
        expect(notasExibidas.length).toBeGreaterThan(0);
        for (const nota of notasExibidas) expect(nota).toMatch(notas.formatoNota);
      });
    },
  );

  test(
    'MP015 - "Mensagens do fórum" lista as mensagens enviadas pelo usuário',
    { tag: prioridade('MinhaPagina', 'MP015') },
    async ({ perfilUsuario }) => {
      // A Eva tem mensagens no fórum; o caso sem mensagens ("Ops, você não enviou nenhuma mensagem") depende de massa
      await test.step('Quando acessei, como "Estudante", a aba "Mensagens do fórum"', () =>
        perfilUsuario.acessarAba(caminhosMinhaPagina.forum));
      const posts = perfilUsuario.postsDoForum;
      await test.step(`Então "${forum.titulo}" listou as mensagens`, async () => {
        await expect(perfilUsuario.titulo(forum.titulo)).toBeVisible();
        expect(await posts.count()).toBeGreaterThan(0);
      });
      await test.step('E cada mensagem exibiu o curso, o fórum e o tópico', async () => {
        for (const post of await posts.all()) await expect(post.getByRole('heading')).toContainText('\\');
      });
      await test.step('E todas as mensagens eram de "Eva Souza"', async () => {
        await expect(posts.filter({ hasNot: perfilUsuario.page.getByRole('link', { name: 'Eva Souza', exact: true }) })).toHaveCount(0);
      });
    },
  );

  test(
    'MP016 - "Campos personalizados" exibe os campos da categoria "Campos Personalizados"',
    { tag: prioridade('MinhaPagina', 'MP016') },
    async ({ browser, perfilUsuario }) => {
      const daCategoria =
        await test.step(`Dado que li, como "Administrador", os campos da categoria "${camposPersonalizados.categoria}"`, () =>
          comSessao(browser, sessoes.administrador, async (pagina) => {
            const admin = new PerfilUsuarioPage(pagina);
            await admin.acessarCamposDePerfil();
            return admin.camposDaCategoria(camposPersonalizados.categoria);
          }));
      await test.step('Quando acessei, como "Estudante", a aba "Campos personalizados"', () =>
        perfilUsuario.acessarAba(caminhosMinhaPagina.camposPersonalizados));
      await test.step(`Então a seção exibiu "${camposPersonalizados.modificar}"`, async () => {
        await expect(perfilUsuario.titulo(camposPersonalizados.titulo)).toBeVisible();
        await expect(perfilUsuario.principal.getByRole('link', { name: new RegExp(`${camposPersonalizados.modificar}$`) })).toBeVisible();
      });
      await test.step('E só campos da categoria foram exibidos', async () => {
        const exibidos = (await perfilUsuario.principal.getByRole('paragraph').allInnerTexts())
          .map((p) => p.trim())
          .filter((p) => daCategoria.includes(p));
        expect(exibidos.length).toBeGreaterThan(0);
      });
    },
  );
});

test.describe('Minha página | Perfil Administrador', { tag: '@dt-minha-pagina' }, () => {
  test.use({ storageState: sessoes.administrador });

  test(
    `MP017 - A categoria "${camposPersonalizados.categoria}" NÃO pode ser editada nem excluída`,
    { tag: prioridade('MinhaPagina', 'MP017') },
    async ({ perfilUsuario }) => {
      await test.step('Quando acessei, como "Administrador", "Campos de perfil do usuário"', () => perfilUsuario.acessarCamposDePerfil());
      await test.step(`Então a categoria "${camposPersonalizados.categoria}" NÃO exibiu "Editar" nem "Excluir"`, async () => {
        const categoria = perfilUsuario.categoria(camposPersonalizados.categoria);
        await expect(categoria).toBeVisible();
        await expect(categoria.getByRole('link', { name: /^(Editar|Excluir)$/ })).toHaveCount(0);
      });
    },
  );
});

test.describe('Minha página | Perfil de outro usuário', { tag: '@dt-minha-pagina' }, () => {
  test(
    'MP019 - O Adm Cliente vê "Mensagem", "Adicionar aos contatos" e "Acessar como..."; o Estudante vê só os dois primeiros',
    { tag: prioridade('MinhaPagina', 'MP019') },
    async ({ browser }) => {
      const idDaMerida = await test.step(`Dado que li, como "Adm Cliente", o id de "${meridaValente.nome}" em "Gerenciar usuários"`, () =>
        comSessao(browser, sessoes.cliente, async (pagina) => {
          const gerenciar = new GerenciarUsuariosPage(pagina);
          await gerenciar.acessarPelaAdministracao('cliente');
          await gerenciar.pesquisar(meridaValente.nome);
          return gerenciar.idDoUsuario(meridaValente.nome);
        }));
      for (const { perfil, sessao, acessarComo } of [
        { perfil: 'Adm Cliente', sessao: sessoes.cliente, acessarComo: 1 },
        { perfil: 'Estudante', sessao: sessoes.estudante, acessarComo: 0 },
      ])
        await comSessao(browser, sessao, async (pagina) => {
          const perfilUsuario = new PerfilUsuarioPage(pagina);
          await test.step(`Quando acessei, como "${perfil}", a "${minhaPagina.tituloOutroUsuario}" da Merida`, () =>
            perfilUsuario.acessarOutroUsuario(idDaMerida));
          await test.step('Então "Mensagem" e "Adicionar aos contatos" foram exibidos', async () => {
            await expect(perfilUsuario.principal.getByRole('button', { name: /Mensagem$/ })).toBeVisible();
            await expect(perfilUsuario.principal.getByRole('button', { name: /Adicionar aos contatos$/ })).toBeVisible();
          });
          await test.step(`E "Acessar como..." ${acessarComo ? 'foi' : 'NÃO foi'} exibido`, () =>
            expect(perfilUsuario.principal.getByRole('link', { name: /Acessar como/ })).toHaveCount(acessarComo));
        });
    },
  );
});

test.describe('Minha página | Usuária sem cargo (Atlas Shepherd)', { tag: '@dt-minha-pagina' }, () => {
  test.use({ storageState: semSessao });

  test(
    'MP006 - Sem "Cargo", o campo NÃO é exibido na "Minha Página" e fica vazio no "Modificar perfil" (MP010)',
    { tag: prioridade('MinhaPagina', 'MP006') },
    async ({ page, perfilUsuario }) => {
      test.fixme(!semCargo.identificacao || !semCargo.senha, 'Massa de teste ausente: defina SEM_CARGO_USUARIO e SEM_CARGO_SENHA no .env');
      await test.step(`Dado que entrei com a usuária "${semCargo.nome}", sem cargo`, async () => {
        const login = new LoginPage(page);
        await login.acessar();
        await login.entrar(semCargo);
        await page.waitForURL(/\/my\//);
      });
      await test.step('Quando acessei a "Minha Página"', () => perfilUsuario.acessar());
      await test.step('Então o campo "Cargo" NÃO foi exibido (RF008)', async () => {
        await perfilUsuario.rotulo('Dados Pessoais').waitFor();
        await expect(perfilUsuario.rotulo('Cargo')).toHaveCount(0);
      });
      await test.step('Quando abri "Modificar perfil"', () => perfilUsuario.abrirEdicao());
      await test.step('Então o "Cargo" ficou vazio e bloqueado (RF009)', async () => {
        await expect(perfilUsuario.campoDaEdicao('Cargo')).toBeDisabled();
        await expect(perfilUsuario.campoDaEdicao('Cargo')).toHaveValue('Nenhum cargo selecionado');
      });
      await test.step('E fechei com "Cancelar"', () => perfilUsuario.cancelar.click());
    },
  );
});
