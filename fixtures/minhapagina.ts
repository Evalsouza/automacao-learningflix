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

// Suíte semanal (Merida) — solução fixa da automação, criada só se não existir (decisão A da QA, 02/12). Mapeada em 02/12
export const solucaoFixa = {
  nome: 'Evidência QA - Solução Extracurricular',
  tipo: 'Online',
  descricao: 'Solução cadastrada para a evidência do DT/EVT Soluções Extracurriculares.',
  carga: '10',
  unidade: 'minutos',
  cargaNoModal: '10 Minutos',
  inicio: { dia: '20', mes: '11', ano: '2026' },
  fim: { dia: '25', mes: '11', ano: '2026' },
  realizacao: '20/11/2026 - 25/11/2026',
  instituicao: 'Instituição de Teste QA',
  certificado: 'fixtures/arquivos/minhapagina/certificado-evidencia.pdf',
  nomeDoCertificado: 'certificado-evidencia.pdf',
  arquivoTexto: 'fixtures/arquivos/minhapagina/certificado-evidencia.txt',
  nomeEditado: 'Evidência QA - Solução Extracurricular (editada)',
  nomeCancelado: 'Nome que não deve ser salvo',
  nomeLongo: 'Evidência QA - Nome da ação bem longo para conferir se o texto do card respeita os limites do card na listagem',
  instituicaoLonga: 'Instituição de Teste QA com um nome bem longo para conferir o limite do card',
};

// Cond. 013: o DT tem CT2-CT5 "A confirmar"; exibição lida na tela em 02/12 (dias e semanas viram horas)
export const cargasNoModal = [
  { ct: 'CT1', carga: '10', unidade: 'minutos', exibicao: '10 Minutos' },
  { ct: 'CT2', carga: '2', unidade: 'horas', exibicao: '2 Hs' },
  { ct: 'CT3', carga: '3', unidade: 'dias', exibicao: '72 Hs' },
  { ct: 'CT4', carga: '1', unidade: 'semanas', exibicao: '168 Hs' },
  { ct: 'CT5', carga: '30', unidade: 'segundos', exibicao: '30 Segundos' },
];

// Mensagens das validações (cond. 014-020.3), lidas na tela em 02/12
export const mensagensSolucoes = {
  nome: '- Informe o nome da solução (Curso).',
  tipo: 'Selecione um tipo de Solução.',
  descricao: '- Informe uma descrição.',
  certificado: 'É obrigatório anexar um certificado (PDF).',
  arquivoTexto: 'Arquivo de texto não é um tipo de arquivo aceito.',
  carga: 'Informe uma carga horária válida.',
  datas: 'A data de início não pode ser maior que a data de fim.',
  adicionada: 'Adicionado com sucesso!',
};
