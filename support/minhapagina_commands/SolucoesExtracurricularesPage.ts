import { Page, Locator } from '@playwright/test';
import { PaginaBase } from '../PaginaBase';
import { solucoes } from '../../fixtures/minhapagina';

const limpo = (t: string | null) => (t ?? '').trim().replace(/\s+/g, ' ');

// "Soluções Extracurriculares" (/local/user/extracurricularsolutions.php) e o formulário "Adicionar Solução"
// (/blocks/externalhistory/edit.php) — mapeados no QA em 27/11/2026
export class SolucoesExtracurricularesPage extends PaginaBase {
  readonly principal: Locator;
  readonly titulo: Locator;
  readonly incluirNova: Locator;
  readonly tituloFormulario: Locator;
  readonly nomeDaAcao: Locator;
  readonly tipoDeSolucao: Locator;
  readonly descricao: Locator;
  readonly cargaHoraria: Locator;
  readonly unidadeDeTempo: Locator;
  readonly dataInicio: Locator;
  readonly dataFim: Locator;
  readonly instituicao: Locator;
  readonly certificado: Locator;
  readonly salvarMudancas: Locator;
  readonly cancelar: Locator;
  readonly avisoObrigatorios: Locator;
  readonly semCertificado: Locator;

  constructor(page: Page) {
    super(page);
    this.principal = page.locator('#region-main').first();
    this.titulo = this.principal
      .getByRole('paragraph')
      .filter({ hasText: /^\s*Soluções\s+Extracurriculares\s*$/ })
      .first();
    this.incluirNova = this.principal.getByRole('link', { name: /Incluir Nov[ao]$/ });
    this.tituloFormulario = page.getByRole('heading', { name: solucoes.formulario, exact: true });
    this.nomeDaAcao = page.getByRole('textbox', { name: 'Nome da Ação', exact: true });
    this.tipoDeSolucao = page.getByRole('combobox', { name: 'Tipo de Solução', exact: true });
    this.descricao = page.getByRole('textbox', { name: 'Descrição', exact: true });
    this.cargaHoraria = page.getByRole('group', { name: 'Carga Horária' }).getByRole('textbox', { name: 'Tempo' });
    this.unidadeDeTempo = page.getByRole('group', { name: 'Carga Horária' }).getByRole('combobox', { name: 'Unidade de tempo' });
    this.dataInicio = page.getByRole('group', { name: 'Data Início' });
    this.dataFim = page.getByRole('group', { name: 'Data Fim' });
    this.instituicao = page.getByRole('textbox', { name: 'Instituição', exact: true });
    this.certificado = page.getByRole('group', { name: 'Upload de Certificado' });
    this.salvarMudancas = page.getByRole('button', { name: 'Salvar mudanças', exact: true });
    this.cancelar = page.getByRole('button', { name: 'Cancelar', exact: true });
    this.avisoObrigatorios = page.getByText(solucoes.avisoObrigatorios);
    this.semCertificado = page.getByText(solucoes.semPermissao);
  }

  async acessar() {
    await this.abrir(solucoes.caminho);
    await this.titulo.waitFor();
  }

  async abrirFormulario() {
    await this.incluirNova.click();
    await this.tituloFormulario.waitFor();
    await this.aguardarCarregar();
  }

  // Textos dos cards da listagem (nome da ação e instituição)
  async textosDosCards() {
    return limpo(await this.principal.innerText());
  }

  async opcoes(lista: Locator) {
    return (await lista.locator('option').allInnerTexts()).map(limpo).filter(Boolean);
  }

  // Data do grupo no formato d/m/aaaa, lida das listas Dia, Mês e Ano
  async data(grupo: Locator) {
    const [dia, mes, ano] = await Promise.all(['Dia', 'Mês', 'Ano'].map((n) => grupo.getByRole('combobox', { name: n }).inputValue()));
    return `${dia}/${mes}/${ano}`;
  }

  calendario(grupo: Locator): Locator {
    return grupo.getByRole('link', { name: 'Calendário' });
  }

  // Marca de obrigatório do campo (formulário padrão do Moodle: ícone com o título "Obrigatório" no "fitem")
  marcaObrigatorio(campo: Locator): Locator {
    return campo.locator('xpath=ancestor::*[contains(@class,"fitem")][1]').getByTitle('Obrigatório').first();
  }

  // Id de uma solução da usuária, lido do link "Editar" da listagem
  async idDeUmaSolucao() {
    const href = await this.page.locator('a[href*="externalhistory/edit.php?id="]').first().getAttribute('href');
    return /id=(\d+)/.exec(href ?? '')?.[1] ?? '';
  }

  async abrirEdicaoPorId(id: string) {
    await this.abrir(`${solucoes.caminhoEdicao}?id=${id}`);
  }
}
