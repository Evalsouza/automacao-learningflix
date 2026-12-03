import { Page, Locator } from '@playwright/test';
import { PaginaBase } from '../PaginaBase';
import { solucoes, solucaoFixa } from '../../fixtures/minhapagina';

type Data = { dia: string; mes: string; ano: string };
export type DadosDaSolucao = {
  nome: string;
  tipo?: string;
  descricao: string;
  carga: string;
  unidade: string;
  inicio: Data;
  fim: Data;
  instituicao: string;
  certificado?: string;
};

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
  readonly cards: Locator;
  readonly modal: Locator;
  readonly fecharModal: Locator;
  readonly editarModal: Locator;
  readonly pdfModal: Locator;
  readonly escolherArquivo: Locator;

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
    this.cards = this.principal.locator('.cards-ext');
    // Modal do ícone "i" do card; o "×" do cabeçalho também se chama "Fechar", por isso o rodapé
    this.modal = page.locator('#modalExternalhistory');
    this.fecharModal = this.modal.locator('.modal-footer').getByRole('button', { name: 'Fechar', exact: true });
    this.editarModal = this.modal.getByRole('link', { name: 'Editar', exact: true });
    this.pdfModal = this.modal.locator('a.linkpdf');
    this.escolherArquivo = page.getByRole('button', { name: 'Escolha um arquivo...' });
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

  card(nome: string): Locator {
    return this.cards.filter({ has: this.page.locator('.course-title').getByText(nome, { exact: true }) });
  }

  tituloDoCard(nome: string): Locator {
    return this.card(nome).locator('.course-title');
  }

  // Id da solução, do atributo "data-courseid" do card (mapeamento de 02/12)
  async idDaSolucao(nome: string) {
    return (await this.card(nome).getAttribute('data-courseid')) ?? '';
  }

  async abrirDetalhes(nome: string) {
    // Depois de salvar, a listagem volta com "Atualizado com sucesso!": o "i" só abre o modal com a página carregada
    await this.aguardarCarregar();
    await this.card(nome).locator('.btn-infoext').click();
    // exact: o nome da solução (h6) também é um heading com "Solução Extracurricular"
    await this.modal.getByRole('heading', { name: 'Solução Extracurricular', exact: true }).waitFor();
  }

  // Valor do modal pela classe do campo: format, hourscompleted, description, startdate, enddate, institution
  campoDoModal(classe: string): Locator {
    return this.modal.locator(`.modal-body .${classe}`);
  }

  // "Escolha um arquivo..." → "Teste de arquivo" (repositório de envio, já selecionado) → "Enviar este arquivo"
  async enviarCertificado(arquivo: string) {
    await this.escolherArquivo.click();
    const campo = this.page.locator('input[type=file][name="repo_upload_file"]').filter({ visible: true });
    await campo.waitFor();
    await campo.setInputFiles(arquivo);
    await this.page.getByRole('button', { name: 'Enviar este arquivo' }).filter({ visible: true }).click();
  }

  arquivoAnexado(nome: string): Locator {
    return this.certificado.getByText(nome, { exact: true });
  }

  async selecionarData(grupo: Locator, { dia, mes, ano }: Data) {
    await grupo.getByRole('combobox', { name: 'Dia' }).selectOption(dia);
    await grupo.getByRole('combobox', { name: 'Mês' }).selectOption(mes);
    await grupo.getByRole('combobox', { name: 'Ano' }).selectOption(ano);
  }

  // Preenche o formulário aberto; campo com valor vazio fica em branco, "tipo" ausente fica sem seleção
  async preencher(d: DadosDaSolucao) {
    await this.nomeDaAcao.fill(d.nome);
    if (d.tipo) await this.tipoDeSolucao.selectOption({ label: d.tipo });
    await this.descricao.fill(d.descricao);
    await this.cargaHoraria.fill(d.carga);
    await this.unidadeDeTempo.selectOption({ label: d.unidade });
    await this.selecionarData(this.dataInicio, d.inicio);
    await this.selecionarData(this.dataFim, d.fim);
    await this.instituicao.fill(d.instituicao);
    if (d.certificado) {
      await this.enviarCertificado(d.certificado);
      await this.arquivoAnexado(solucaoFixa.nomeDoCertificado).waitFor();
    }
  }

  // Mensagem de validação do formulário
  mensagem(texto: string): Locator {
    return this.principal.getByText(texto, { exact: true });
  }

  async mensagemDoNavegador(campo: Locator) {
    return campo.evaluate((e) => (e as HTMLInputElement).validationMessage);
  }

  // Edição da solução pelo id: altera os campos informados e salva
  async editar(id: string, campos: Partial<Pick<DadosDaSolucao, 'nome' | 'instituicao' | 'carga' | 'unidade'>>) {
    await this.abrirEdicaoPorId(id);
    if (campos.nome !== undefined) await this.nomeDaAcao.fill(campos.nome);
    if (campos.instituicao !== undefined) await this.instituicao.fill(campos.instituicao);
    if (campos.carga !== undefined) await this.cargaHoraria.fill(campos.carga);
    if (campos.unidade !== undefined) await this.unidadeDeTempo.selectOption({ label: campos.unidade });
    await this.salvarMudancas.click();
    await this.page.waitForURL(/extracurricularsolutions.php/);
    await this.titulo.waitFor();
  }

  async abrirEdicaoPorId(id: string) {
    await this.abrir(`${solucoes.caminhoEdicao}?id=${id}`);
  }

  // Solução fixa da automação (decisão A da QA): criada só se a usuária ainda não tiver; devolve o id
  async garantirSolucaoFixa() {
    await this.acessar();
    if ((await this.card(solucaoFixa.nome).count()) === 0) {
      await this.abrirFormulario();
      await this.preencher(solucaoFixa);
      await this.salvarMudancas.click();
      await this.page.waitForURL(/extracurricularsolutions.php/);
      await this.titulo.waitFor();
    }
    return this.idDaSolucao(solucaoFixa.nome);
  }

  // Volta a solução fixa ao cadastro original (nome, instituição e 10 minutos)
  async restaurarSolucaoFixa(id: string) {
    const { nome, instituicao, carga, unidade } = solucaoFixa;
    await this.editar(id, { nome, instituicao, carga, unidade });
  }
}
