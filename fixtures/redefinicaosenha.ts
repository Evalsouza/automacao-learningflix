export const mensagens = {
  dadosIncorretos: 'Algo deu errado ao alterar a senha. Por favor, tente novamente!',
  campoObrigatorio: '- Campo obrigatório',
  // Aviso na página de login depois de "Salvar mudanças" em "Redefinir senha" (RP05, 23/11)
  senhaAlterada: 'Um email com as informações da solicitação de troca de senha foi enviado!',
};

export const paginas = {
  perdeuSenha: 'Perdeu a senha?',
  redefinir: 'Redefinir senha',
};

// Configuração atual da redefinição personalizada
export const configuracaoAtual = { primario: 'CPF', secundario: 'Data de Nascimento' };

export const visibilidades = {
  naoVisivel: 'Não visível',
  usuario: 'Visível para o usuário',
  usuarioProfessoresAdmins: 'Visivel para o usuário, professores e administradores',
  todos: 'Visível para todos',
};

// Regra do DT/EVT - Página de Reset Personalizada, cond. 003 (vídeo de 13/04/2024), confirmada pela QA em 07/12/2026:
// o campo só aparece no "Campo secundário" com Obrigatório = Sim e qualquer visibilidade, menos "Visível para todos"
export const apareceNoSecundario = (obrigatorio: string, visibilidade: string) =>
  obrigatorio === 'Sim' && visibilidade !== visibilidades.todos;

// Campos de perfil: rótulo na tela e nome interno no cadastro do usuário
export const camposSecundarios = [
  { campo: 'Cargo', chave: 'position' },
  { campo: 'Unidade', chave: 'structure' },
  { campo: 'Regional', chave: 'regional' },
  { campo: 'Setor', chave: 'sector' },
];

export const camposPrimarios = [
  { campo: 'Telefone', chave: 'testphone' },
  { campo: 'Cargo', chave: 'position' },
  { campo: 'Cidade de Nascimento', chave: 'city' },
];

// Configuração do campo para entrar no "Campo primário", conforme a QA
export const configuracaoPrimario = { obrigatorio: 'Sim', unica: 'Sim', visibilidade: visibilidades.usuarioProfessoresAdmins } as const;

// Ao final da suíte de configuração, o Cargo volta para os valores de 22/10/2026 — decisão da QA
export const cargoEm22Out = { obrigatorio: 'Não', unica: 'Não', visibilidade: visibilidades.todos } as const;
