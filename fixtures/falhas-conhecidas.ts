// Falhas já conhecidas — possíveis defeitos e defeitos registrados no RASTREABILIDADE.md de cada módulo.
// Critério de saída da Estratégia de Automação (seção 10), aprovado pela QA em 16/11/2026: estas falhas aparecem
// no relatório como "conhecidas", mas não entram na meta de aprovação. Se uma delas passar, o relatório avisa
// para revisar esta lista. Ao registrar ou fechar um possível defeito, atualize aqui e no RASTREABILIDADE.md.
// O campo `jira` liga cada falha ao bug aberto pela skill registro-bug-tarefa-jira.
import type { Modulo } from './prioridades';

export type FalhaConhecida = { modulo: Modulo; id: string; motivo: string; desde: string; jira?: string };

export const falhasConhecidas: FalhaConhecida[] = [
  {
    modulo: 'Login',
    id: 'C03.1',
    motivo: 'Sem "Lembrar-me", o usuário continua salvo após "Sair" (cookie MOODLEID1_)',
    desde: '27/10/2026',
    jira: 'LFXP-7133',
  },
  {
    modulo: 'Cadastro',
    id: 'C007',
    motivo: 'Defeito confirmado (regressão): cargos de gestão exibidos no campo "Cargo" da "Nova conta"',
    desde: '28/10/2026',
    jira: 'LFXP-7135',
  },
  {
    modulo: 'Cadastro',
    id: 'RC03',
    motivo: '"Não visível" no "Cargo" não esconde o campo da Estudante',
    desde: '26/10/2026',
  },
  ...['OBR01', 'OBR02', 'OBR03'].map((id) => ({
    modulo: 'Visitante' as const,
    id,
    motivo: 'Defeito confirmado: Ajuda do visitante — campo com marca de obrigatório não exibe mensagem ao enviar vazio',
    desde: '28/10/2026',
    jira: 'LFXP-7136',
  })),
  {
    modulo: 'Visitante',
    id: 'CAN01',
    motivo: 'Defeito confirmado: "Cancelar" da Ajuda não limpa o formulário',
    desde: '28/10/2026',
    jira: 'LFXP-7137',
  },
  ...['MC11', 'MC13'].map((id) => ({
    modulo: 'MeusCursos' as const,
    id,
    motivo:
      'Defeito confirmado pela QA (17/11): "Número de cards na página" abaixo do mínimo de 8 é salvo ("Mudanças gravadas" com 3 e com 7)',
    desde: '17/11/2026',
    jira: 'LFXP-7138',
  })),
  // DR/EVTR - Skill Link, Fluxo da Gestão — falhas das evidências de 13 e 18/11/2026 (CENARIO2-CREDITOS.md e
  // CENARIO3-RECOMENDADOS.md na branch evidencia/skill-link-fluxo-gestao); ainda sem bug no Jira
  {
    modulo: 'SkillLink',
    id: 'C044',
    motivo: '"Ajustar créditos" (antes "Adicionar créditos") grava sem pedir confirmação',
    desde: '13/11/2026',
  },
  { modulo: 'SkillLink', id: 'C045.3', motivo: 'Decimal "1.5" aceito: soma 2 créditos (arredonda)', desde: '18/11/2026' },
  // DT/EVT - Página de Reset Personalizada, cond. 003: "Visível para todos" não pode ser usado no "Campo secundário".
  // Semanais de 20 e 27/11: com Obrigatório "Sim" o campo aparece mesmo assim — defeito (QA, 07/12) — LFXP-7215 (10/12)
  ...['RC10', 'RC18', 'RC26', 'RC34'].map((id) => ({
    modulo: 'RedefinicaoSenha' as const,
    id,
    motivo: 'Com Obrigatório "Sim" e "Visível para todos", o campo aparece no "Campo secundário" (LFXP-7215)',
    desde: '20/11/2026',
  })),
  // DT/EVT Soluções Extracurriculares, cond. 029 — bug segundo a QA (decisão C, 02/12); Jira pela skill, com o ok da QA
  { modulo: 'MinhaPagina', id: 'MP229', motivo: 'Nome da ação e instituição longos ultrapassam os limites do card (LFXP-7214)', desde: '02/12/2026' },
];

// Critério de saída — Estratégia de Automação, seção 10
export const metaDeAprovacao = { criticos: 100, geral: 95 };
