import { test as base, expect } from '@playwright/test';
import { LoginPage } from './login_commands/LoginPage';
import { MenuUsuario } from './commands';
import { CriarContaPage } from './cadastro_commands/CriarContaPage';
import { CamposPerfilPage } from './cadastro_commands/CamposPerfilPage';
import { GerenciadorHierarquiaPage } from './cadastro_commands/GerenciadorHierarquiaPage';
import { GerenciarUsuariosPage } from './cadastro_commands/GerenciarUsuariosPage';
import { MinhaPaginaPage } from './cadastro_commands/MinhaPaginaPage';
import { ListaUsuariosAdminPage } from './cadastro_commands/ListaUsuariosAdminPage';
import { VisitantePage } from './acessovisitante_commands/VisitantePage';
import { AjudaPage } from './acessovisitante_commands/AjudaPage';
import { GerenciarAutenticacaoPage } from './acessovisitante_commands/GerenciarAutenticacaoPage';
import { CursoPage } from './acessovisitante_commands/CursoPage';
import { PerdeuSenhaPage } from './redefinicaosenha_commands/PerdeuSenhaPage';
import { ConfiguracaoRedefinicaoPage } from './redefinicaosenha_commands/ConfiguracaoRedefinicaoPage';
import { RodapePage } from './rodape_commands/RodapePage';
import { TemaPage } from './rodape_commands/TemaPage';
import { CarrosselPage } from './carrossel_commands/CarrosselPage';
import { ConfiguracaoCarrosselPage } from './carrossel_commands/ConfiguracaoCarrosselPage';
import { MeusCursosPage } from './meuscursos_commands/MeusCursosPage';
import { ConfiguracaoMeusCursosPage } from './meuscursos_commands/ConfiguracaoMeusCursosPage';
import { ConfiguracaoPrivacidadePage } from './cadastro_commands/ConfiguracaoPrivacidadePage';
import { ConfiguracaoCompetenciasPage } from './skilllink_commands/ConfiguracaoCompetenciasPage';
import { GerarCompetenciasPage } from './skilllink_commands/GerarCompetenciasPage';
import { CreditosSkillLinkPage } from './skilllink_commands/CreditosSkillLinkPage';
import { ModificarCreditosPage } from './skilllink_commands/ModificarCreditosPage';
import { CursosRecomendadosPage } from './skilllink_commands/CursosRecomendadosPage';
import { CompetenciasSkillLinkPage } from './skilllink_commands/CompetenciasSkillLinkPage';
import { PerfilUsuarioPage } from './minhapagina_commands/PerfilUsuarioPage';
import { SolucoesExtracurricularesPage } from './minhapagina_commands/SolucoesExtracurricularesPage';
import { bloquearVideos, bloquearRastreadores, recolherJudy } from './sessoes';

type Telas = {
  login: LoginPage;
  menu: MenuUsuario;
  criarConta: CriarContaPage;
  camposPerfil: CamposPerfilPage;
  hierarquia: GerenciadorHierarquiaPage;
  gerenciarUsuarios: GerenciarUsuariosPage;
  minhaPagina: MinhaPaginaPage;
  listaUsuariosAdmin: ListaUsuariosAdminPage;
  visitante: VisitantePage;
  ajuda: AjudaPage;
  gerenciarAutenticacao: GerenciarAutenticacaoPage;
  curso: CursoPage;
  perdeuSenha: PerdeuSenhaPage;
  configuracaoRedefinicao: ConfiguracaoRedefinicaoPage;
  rodape: RodapePage;
  tema: TemaPage;
  carrossel: CarrosselPage;
  configuracaoCarrossel: ConfiguracaoCarrosselPage;
  meusCursos: MeusCursosPage;
  configuracaoMeusCursos: ConfiguracaoMeusCursosPage;
  configuracaoPrivacidade: ConfiguracaoPrivacidadePage;
  configuracaoCompetencias: ConfiguracaoCompetenciasPage;
  gerarCompetencias: GerarCompetenciasPage;
  creditosSkillLink: CreditosSkillLinkPage;
  modificarCreditos: ModificarCreditosPage;
  cursosRecomendados: CursosRecomendadosPage;
  competencias: CompetenciasSkillLinkPage;
  perfilUsuario: PerfilUsuarioPage;
  solucoes: SolucoesExtracurricularesPage;
};

type Opcoes = {
  // Vídeos bloqueados por padrão; o módulo Carrossel libera com test.use({ bloquearVideos: false })
  bloquearVideos: boolean;
};

// Telas disponíveis em todos os testes: async ({ login, menu, criarConta }) => { ... }
export const test = base.extend<Telas & Opcoes>({
  bloquearVideos: [true, { option: true }],
  context: async ({ context, bloquearVideos: bloquear }, use) => {
    await bloquearRastreadores(context);
    if (bloquear) await bloquearVideos(context);
    await use(context);
  },
  page: async ({ page }, use) => {
    await recolherJudy(page);
    await use(page);
  },
  login: async ({ page }, use) => use(new LoginPage(page)),
  menu: async ({ page }, use) => use(new MenuUsuario(page)),
  criarConta: async ({ page }, use) => use(new CriarContaPage(page)),
  camposPerfil: async ({ page }, use) => use(new CamposPerfilPage(page)),
  hierarquia: async ({ page }, use) => use(new GerenciadorHierarquiaPage(page)),
  gerenciarUsuarios: async ({ page }, use) => use(new GerenciarUsuariosPage(page)),
  minhaPagina: async ({ page }, use) => use(new MinhaPaginaPage(page)),
  listaUsuariosAdmin: async ({ page }, use) => use(new ListaUsuariosAdminPage(page)),
  visitante: async ({ page }, use) => use(new VisitantePage(page)),
  ajuda: async ({ page }, use) => use(new AjudaPage(page)),
  gerenciarAutenticacao: async ({ page }, use) => use(new GerenciarAutenticacaoPage(page)),
  curso: async ({ page }, use) => use(new CursoPage(page)),
  perdeuSenha: async ({ page }, use) => use(new PerdeuSenhaPage(page)),
  configuracaoRedefinicao: async ({ page }, use) => use(new ConfiguracaoRedefinicaoPage(page)),
  rodape: async ({ page }, use) => use(new RodapePage(page)),
  tema: async ({ page }, use) => use(new TemaPage(page)),
  carrossel: async ({ page }, use) => use(new CarrosselPage(page)),
  configuracaoCarrossel: async ({ page }, use) => use(new ConfiguracaoCarrosselPage(page)),
  meusCursos: async ({ page }, use) => use(new MeusCursosPage(page)),
  configuracaoMeusCursos: async ({ page }, use) => use(new ConfiguracaoMeusCursosPage(page)),
  configuracaoPrivacidade: async ({ page }, use) => use(new ConfiguracaoPrivacidadePage(page)),
  configuracaoCompetencias: async ({ page }, use) => use(new ConfiguracaoCompetenciasPage(page)),
  gerarCompetencias: async ({ page }, use) => use(new GerarCompetenciasPage(page)),
  creditosSkillLink: async ({ page }, use) => use(new CreditosSkillLinkPage(page)),
  modificarCreditos: async ({ page }, use) => use(new ModificarCreditosPage(page)),
  cursosRecomendados: async ({ page }, use) => use(new CursosRecomendadosPage(page)),
  competencias: async ({ page }, use) => use(new CompetenciasSkillLinkPage(page)),
  perfilUsuario: async ({ page }, use) => use(new PerfilUsuarioPage(page)),
  solucoes: async ({ page }, use) => use(new SolucoesExtracurricularesPage(page)),
});

export { expect };
