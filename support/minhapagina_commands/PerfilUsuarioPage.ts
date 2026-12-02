import { Page, Locator } from '@playwright/test';
import { PaginaBase } from '../PaginaBase';
import { MenuUsuario } from '../commands';
import { caminhosMinhaPagina, minhaPagina } from '../../fixtures/minhapagina';

const limpo = (t: string | null) => (t ?? '').trim().replace(/\s+/g, ' ');
// Texto exato, aceitando qualquer espaço entre as palavras: o título "Minha Página" usa espaço não separável (rodada de 02/12)
const exato = (texto: string) => new RegExp(`^\\s*${texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')}\\s*$`);

// "Minha Página" (/local/user/index.php) e as abas do perfil: Preferências, Segurança, Notas, Soluções Extracurriculares,
// Mensagens do fórum e Campos personalizados — mapeada no QA em 27/11/2026
export class PerfilUsuarioPage extends PaginaBase {
  readonly principal: Locator;
  readonly breadcrumb: Locator;
  readonly menuAbas: Locator;
  readonly modificarPerfil: Locator;
  readonly salvarMudancas: Locator;
  readonly cancelar: Locator;
  readonly editarCapa: Locator;
  readonly editarFoto: Locator;
  readonly fotoDePerfil: Locator;
  readonly menuAberto: Locator;
  readonly interesses: Locator;

  constructor(page: Page) {
    super(page);
    // Área central pelo id: a página tem mais de um papel "main" (a gaveta de mensagens também), e o primeiro não é o
    // conteúdo — rodada de 27/11
    this.principal = page.locator('#region-main').first();
    this.breadcrumb = page.getByRole('navigation', { name: 'Barra de navegação' });
    // A lista das abas é a que tem "Preferências" (a área central tem outras listas)
    this.menuAbas = this.principal
      .getByRole('list')
      .filter({ has: page.getByRole('link', { name: /Preferências$/ }) })
      .first();
    this.modificarPerfil = this.principal.getByRole('link', { name: /Modificar perfil$/ });
    this.salvarMudancas = this.principal.getByRole('button', { name: /Salvar mudanças$/ });
    this.cancelar = this.principal.getByRole('button', { name: /Cancelar$/ });
    this.editarCapa = page.getByRole('button', { name: 'Editar capa', exact: true });
    this.editarFoto = page.getByRole('button', { name: 'Editar foto perfil', exact: true });
    this.fotoDePerfil = page.getByRole('link', { name: 'Foto de perfil', exact: true }).locator('img');
    this.menuAberto = page.locator('.dropdown-menu.show');
    this.interesses = this.principal.locator('.interest-item label');
  }

  // Sem id, a própria "Minha Página"; com id, a "Página do Usuário" de outra pessoa
  async acessar() {
    await this.abrir(caminhosMinhaPagina.minhaPagina);
    await this.titulo().waitFor();
  }

  async acessarOutroUsuario(idDoUsuario: string) {
    await this.abrir(`${caminhosMinhaPagina.minhaPagina}?id=${idDoUsuario}`);
    await this.titulo(minhaPagina.tituloOutroUsuario).waitFor();
  }

  // ---- Administrador: "Campos de perfil do usuário" ----
  categoria(nome: string): Locator {
    return this.page.getByRole('heading', { name: new RegExp(`^${nome}`) });
  }

  async acessarCamposDePerfil() {
    await this.abrir(caminhosMinhaPagina.camposDePerfil);
  }

  // Nomes dos campos da categoria, sem o tipo entre parênteses e sem os ícones de ação
  async camposDaCategoria(nome: string) {
    const tabela = this.categoria(nome).locator('xpath=following::table[1]');
    return (await tabela.getByRole('row').allInnerTexts())
      .map((r) =>
        r
          .replace(/\(.*?\)/, '')
          .replace(/(Editar|Excluir|Mover para (cima|baixo))/g, '')
          .trim(),
      )
      .filter(Boolean);
  }

  // Sidebar → "Perfil" (menu do usuário) → "Minha Página"
  async acessarPeloMenu() {
    await this.abrir('/my/');
    await new MenuUsuario(this.page).abrir();
    await this.page.locator('#user-action-menu:visible').getByRole('menuitem', { name: minhaPagina.titulo }).first().click();
    await this.aguardarCarregar();
  }

  async acessarAba(caminho: string) {
    await this.abrir(caminho);
  }

  titulo(texto = minhaPagina.titulo): Locator {
    return this.principal
      .getByRole('paragraph')
      .filter({ hasText: exato(texto) })
      .first();
  }

  aba(nome: string): Locator {
    return this.menuAbas.getByRole('link', { name: new RegExp(`^\\W*${nome.replace(/ /g, '\\s+')}$`) });
  }

  async nomesDasAbas() {
    return (await this.menuAbas.getByRole('link').allInnerTexts()).map(limpo);
  }

  // Cada campo é um parágrafo com o rótulo seguido de um parágrafo com o valor
  rotulo(texto: string): Locator {
    return this.principal
      .getByRole('paragraph')
      .filter({ hasText: exato(texto) })
      .last();
  }

  valor(texto: string): Locator {
    return this.rotulo(texto).locator('xpath=following::p[1]');
  }

  // Nome e cargo logo abaixo da foto
  cabecalho(): Locator {
    return this.fotoDePerfil.locator('xpath=ancestor::a[1]/following::p[position() <= 2]');
  }

  async nomesDosInteresses() {
    // textContent: na tela os interesses aparecem em maiúsculas (CSS) — rodada de 02/12
    return (await this.interesses.evaluateAll((ls) => ls.map((l) => l.textContent ?? ''))).map(limpo);
  }

  // ---- "Modificar perfil" ----
  async abrirEdicao() {
    await this.modificarPerfil.click();
    await this.salvarMudancas.waitFor();
    await this.aguardarCarregar();
  }

  campoDaEdicao(rotulo: string): Locator {
    return this.principal
      .getByRole('textbox', { name: new RegExp(`^${rotulo}\\W*$`) })
      .or(this.principal.getByRole('combobox', { name: rotulo }))
      .first();
  }

  // Interesses marcados no "Modificar perfil": caixas de seleção com o atributo "interestname"
  async interessesMarcados() {
    return this.page
      .locator('input[type=checkbox][name^="interests"]:checked')
      .evaluateAll((caixas) => caixas.map((c) => (c.getAttribute('interestname') ?? '').trim().replace(/\s+/g, ' ')));
  }

  async valorNaEdicao(nome: string) {
    return this.page.locator(`[name="${nome}"]`).first().inputValue();
  }

  // O formulário não usa o "fitem" do Moodle: a marca é o ícone "fa-circle-exclamation" dentro do rótulo, e o campo tem
  // "required" — quem bloqueia o envio vazio é o próprio navegador (rodada de 02/12)
  marcaObrigatorio(rotulo: string): Locator {
    return this.principal
      .locator('label')
      .filter({ hasText: exato(rotulo) })
      .locator('.fa-circle-exclamation');
  }

  async mensagemDoNavegador(rotulo: string) {
    return this.campoDaEdicao(rotulo).evaluate((campo) => (campo as HTMLInputElement).validationMessage);
  }

  // Texto do "Sobre": fica solto depois do rótulo, até o próximo parágrafo
  async textoDoSobre() {
    return this.rotulo('Sobre').evaluate((p) => {
      let texto = '';
      for (let n = p.nextSibling; n && !(n.nodeType === 1 && (n as Element).tagName === 'P'); n = n.nextSibling)
        texto += n.textContent ?? '';
      return texto.trim().replace(/\s+/g, ' ');
    });
  }

  // ---- Capa e foto: só abre e fecha o menu ----
  async abrirMenu(botao: Locator) {
    await this.aguardarCarregar();
    await botao.click();
    await this.menuAberto.waitFor();
  }

  async opcoesDoMenu() {
    return (await this.menuAberto.getByRole('menuitem').allInnerTexts()).map(limpo);
  }

  async fecharMenu() {
    await this.page.keyboard.press('Escape');
    await this.menuAberto.waitFor({ state: 'hidden' });
  }

  // ---- Tabelas (Segurança e Notas) ----
  // Primeira tabela visível depois do título: a página tem tabelas escondidas (rodada de 02/12)
  tabelaApos(titulo: string): Locator {
    return this.rotulo(titulo).locator('xpath=following::table').filter({ visible: true }).first();
  }

  // Texto original do cabeçalho: na tela ele aparece em maiúsculas (CSS), e o innerText viria "ACESSAR"
  async colunas(tabela: Locator) {
    return (await tabela.locator('thead th').evaluateAll((ths) => ths.map((th) => th.textContent ?? ''))).map(limpo);
  }

  // ---- Mensagens do fórum ----
  get postsDoForum(): Locator {
    return this.principal.getByRole('article');
  }
}
