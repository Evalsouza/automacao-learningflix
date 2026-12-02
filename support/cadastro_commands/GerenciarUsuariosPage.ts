import { Page, Locator } from '@playwright/test';
import { PaginaBase } from '../PaginaBase';
import { sessoes, Sessao } from '../sessoes';

export type PerfilAdministrativo = 'cliente' | 'administrador';

// Perfil de uma sessão que entra em "Gerenciar usuários": só o Adm Cliente e o Administrador
export const perfilDaSessao = (sessao: Sessao): PerfilAdministrativo => (sessao === sessoes.cliente ? 'cliente' : 'administrador');

// Sidebar → Administração → Gerenciar Usuários
export class GerenciarUsuariosPage extends PaginaBase {
  readonly campoPesquisa: Locator;
  readonly modalEditar: Locator;
  readonly cargoNoModal: Locator;
  readonly botaoCancelarModal: Locator;

  constructor(page: Page) {
    super(page);
    this.campoPesquisa = page.getByRole('textbox', { name: 'Pesquisa' });
    this.modalEditar = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Editar usuário' }) });
    this.cargoNoModal = this.modalEditar.locator('select[name=profile_field_position] option:checked');
    this.botaoCancelarModal = this.modalEditar.getByRole('button', { name: 'Cancelar' });
  }

  // O caminho depende do perfil, não do que aparece na tela (QA, 25/11): o Adm Cliente TEM que ter "Administração" no
  // sidebar; o Administrador geral não tem, só "Administração do site", e abre a mesma página direto
  async acessarPelaAdministracao(perfil: PerfilAdministrativo) {
    await this.abrir('/my/');
    if (perfil === 'cliente') await this.page.getByRole('link', { name: 'Administração', exact: true }).first().click();
    else await this.abrir('/theme/smart/client_admin.php');
    // Desde 27/11 os cards da Administração trazem a descrição no nome ("Gerenciar Usuários Gerencie os usuários,
    // perfis e permissões."): procura pelo início do nome
    await this.page.getByRole('link', { name: /^Gerenciar Usuários\b/ }).first().click();
    await this.campoPesquisa.waitFor();
    await this.aguardarCarregar();
  }

  async pesquisar(nome: string) {
    await this.campoPesquisa.fill(nome);
    await this.campoPesquisa.press('Enter');
    await this.linha(nome).waitFor();
    await this.aguardarCarregar();
  }

  linha(nome: string): Locator {
    return this.page.getByRole('row', { name: new RegExp(nome) });
  }

  // Clique pelo título exato: na mesma linha ficam "Suspender conta de usuário" e "Ativar conta de usuário"
  // O lápis só abre o modal depois que os scripts da página carregam
  async abrirEdicao(nome: string) {
    await this.aguardarCarregar();
    await this.linha(nome).getByTitle('Editar usuário', { exact: true }).click();
    await this.botaoCancelarModal.waitFor();
  }

  async idDoUsuario(nome: string): Promise<string> {
    const href = await this.linha(nome).locator('a[href*="profile.php?id="]').first().getAttribute('href');
    return href?.match(/id=(\d+)/)?.[1] ?? '';
  }

  // Lê os campos de perfil do usuário no "Editar usuário" e fecha sem salvar.
  // Listas devolvem o texto da opção; datas, no formato d/m/Y; sem valor, devolve ''
  async dadosDoUsuario(nome: string): Promise<Record<string, string>> {
    await this.pesquisar(nome);
    await this.abrirEdicao(nome);
    await this.modalEditar.locator('[name^="profile_field_"]').first().waitFor({ state: 'attached' });
    const dados = await this.modalEditar.evaluate((modal) => {
      const valores: Record<string, string> = {};
      modal.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[name^="profile_field_"]').forEach((campo) => {
        const nome = campo.name.replace('profile_field_', '');
        if (nome.includes('[')) return;
        if (campo instanceof HTMLSelectElement) {
          const texto = campo.options[campo.selectedIndex]?.text ?? '';
          valores[nome] = /^Nenhum|^Nenhuma/.test(texto) ? '' : texto;
        } else if (campo.type === 'text') valores[nome] = campo.value;
      });
      const data = (prefixo: string) => {
        const valor = (parte: string) => modal.querySelector<HTMLSelectElement>(`select[name="profile_field_${prefixo}[${parte}]"]`)?.value;
        const [d, m, a] = [valor('day'), valor('month'), valor('year')];
        return d && m && a ? `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${a}` : '';
      };
      valores.dtanasc = data('dtanasc');
      return valores;
    });
    await this.botaoCancelarModal.click();
    return dados;
  }

  // Apaga o "Cargo" no "Editar usuário" (1ª opção, a vazia) e salva — só para usuário autorizado pela QA (RC42, 23/11)
  async limparCargo(nome: string) {
    await this.pesquisar(nome);
    await this.abrirEdicao(nome);
    await this.modalEditar.locator('select[name=profile_field_position]').selectOption({ index: 0 });
    await this.modalEditar.getByRole('button', { name: 'Salvar mudanças' }).click();
    await this.modalEditar.waitFor({ state: 'hidden' });
    await this.aguardarCarregar();
  }

  // Confere o "Cargo" e apaga só se estiver preenchido; devolve o cargo que havia ('' se já estava vazio)
  async garantirSemCargo(nome: string, perfil: PerfilAdministrativo): Promise<string> {
    await this.acessarPelaAdministracao(perfil);
    const cargo = (await this.dadosDoUsuario(nome)).position ?? '';
    if (cargo) await this.limparCargo(nome);
    return cargo;
  }

  // Cargo lido em "Editar usuário", fechando com "Cancelar"; sem Cargo, devolve ''
  async cargoDoUsuario(email: string, perfil: PerfilAdministrativo): Promise<string> {
    await this.acessarPelaAdministracao(perfil);
    return (await this.dadosDoUsuario(email)).position ?? '';
  }
}
