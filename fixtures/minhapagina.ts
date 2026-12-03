// Módulo "Minha página" — textos e campos mapeados no QA em 27/11/2026 (tela atual, que é a referência)
export const caminhosMinhaPagina = {
  minhaPagina: '/local/user/index.php',
  modificarPerfil: '/local/user/edit.php',
  seguranca: '/local/user/security.php',
  notas: '/local/user/grades.php',
  forum: '/local/user/forum.php',
  camposPersonalizados: '/local/user/customfields.php',
  camposDePerfil: '/user/profile/index.php',
};

export const minhaPagina = {
  titulo: 'Minha Página',
  // Perfil de outro usuário: a mesma página com o título "Página do Usuário"
  tituloOutroUsuario: 'Página do Usuário',
  breadcrumb: ['Página Inicial', 'Perfil'],
  abas: ['Minha Página', 'Preferências', 'Segurança', 'Notas', 'Soluções Extracurriculares', 'Mensagens do fórum', 'Campos personalizados'],
  // RF007 do requisito de 2023: não foi desenvolvida (QA, 27/11)
  abaNaoDesenvolvida: 'Arquivos Privados',
  dadosPessoais: ['Nome completo', 'CPF', 'Cidade/Município', 'País', 'Endereço de e-mail'],
  // Requisito NGS-1209 fala em "Estrutura": a tela usa "Unidade" e inclui "Regional" e "Setor"
  dadosProfissionais: ['Unidade', 'Cargo', 'Gestor', 'Regional', 'Setor', 'Matrícula'],
  // "Modificar perfil": campos da hierarquia e o CPF ficam bloqueados (RF004 do NGS-1209); os demais são editáveis
  bloqueadosNaEdicao: ['CPF', 'Unidade', 'Cargo', 'Gestor', 'Regional', 'Setor'],
  editaveisNaEdicao: ['Nome', 'Sobrenome', 'Cidade/Município', 'Selecione um país', 'Matrícula', 'Perfil do Linkedin'],
  menuCapa: ['Carregar foto', 'Remover foto'],
  menuFoto: ['Tirar foto', 'Carregar foto', 'Remover foto'],
};

export const seguranca = {
  titulo: 'Segurança do usuário',
  atividade: ['Primeiro acesso ao site', 'Último acesso ao site', 'Último endereço de IP'],
  linkMfa: 'Preferências de múltiplo fator de autenticação',
  colunasSessoes: ['Acessar', 'Último acesso', 'Último endereço de IP', 'Ação'],
};

export const notas = {
  cursando: 'Cursos que estou cursando',
  lecionando: 'Cursos que estou lecionando',
  colunas: ['Nome do curso', 'Nota'],
  // Nota com uma casa decimal ("100,0") ou "Sem notas"
  formatoNota: /^(\d+,\d|Sem notas)$/,
};

export const forum = {
  titulo: 'Mensagens do fórum',
  semMensagens: 'Ops, você não enviou nenhuma mensagem',
};

export const camposPersonalizados = {
  titulo: 'Campos personalizados',
  categoria: 'Campos Personalizados',
  modificar: 'Modificar campos personalizados',
};

// Soluções Extracurriculares — DT/EVT 5985075455 (v3, 27/11/2026)
export const solucoes = {
  caminho: '/local/user/extracurricularsolutions.php',
  caminhoEdicao: '/blocks/externalhistory/edit.php',
  formulario: 'Adicionar Solução',
  campos: [
    'Nome da Ação',
    'Tipo de Solução',
    'Descrição',
    'Carga Horária',
    'Data Início',
    'Data Fim',
    'Instituição',
    'Upload de Certificado',
  ],
  tipos: [
    'Básico',
    'Catálogo Parceiros',
    'EAD',
    'Híbrido',
    'Mandatório',
    'Obrigatório | ONLINE',
    'On-line',
    'Online',
    'Presencial',
    'Sugerido | ONLINE',
    'Talks',
    'Teste',
    'VISITANTE',
    'Videocast',
    'WEB',
  ],
  unidades: ['semanas', 'dias', 'horas', 'minutos', 'segundos'],
  unidadePadrao: 'minutos',
  avisoObrigatorios: 'Este formulário contém campos obrigatórios marcados com',
  // Outro estudante abrindo a edição da solução de alguém (cond. 025)
  semPermissao: 'Não há certificado para o Usuário com esse ID',
};
