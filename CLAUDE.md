# Automação LearningFlix — regras para o Claude

Playwright + TypeScript. A estrutura, os padrões e os scripts estão no `README.md` e no Confluence (espaço LP1, pasta da automação).

## Execução dos testes fica fora do Claude

Decisão da QA (29/10/2026), para economizar tokens. O papel do Claude é **criar, editar e revisar** scripts de teste.

- **Nunca rode testes por conta própria** — `npm test`, `npm run test:*`, `npx playwright test`, modo UI ou sondas no navegador.
- Ao criar ou editar testes, **pergunte à QA** se ela quer rodar os testes afetados agora. Só rode com o "sim" dela, e rode **só o arquivo ou módulo alterado**, nunca a suíte inteira.
- Para analisar uma execução feita pela QA, leia `test-results/resumo.txt` (e `test-results/resultado.json` se precisar de detalhe) — não execute de novo para "ver o erro".
- Checagens locais rápidas, sem navegador, podem rodar sem perguntar: `npx tsc -p .`, `npx eslint <arquivos>`, `npx prettier --write <arquivos>` e `npx playwright test <arquivo> --project=desktop --no-deps --list`.
- Mapear telas no QA (abrir o navegador para entender a tela) também só com o "ok" da QA.

## Antes de automatizar um DT/EVT

A QA liberou a leitura de todo o espaço Confluence LP1 (05/11/2026), com os documentos de requisito e de teste. A automação continua sendo feita a partir do DT/EVT enviado pela QA e do sistema como está hoje, mas antes de propor os testes:

1. Ache o requisito no LP1 — nome da funcionalidade, chave do Jira, links do DT/EVT; CQL `space = "LP1" AND (title ~ "..." OR text ~ "...")`. Só leitura.
2. Se houver versões (requisito revisado, DT/EVT e DT/EVTR, histórico da página), registre como era e como está; a referência é a atual, salvo decisão da QA.
3. Mostre à QA a análise de cobertura: regras do requisito sem caso, casos fora do requisito e divergências requisito × DT/EVT × sistema. Só então a lista de testes.
4. O requisito e a versão usados entram no `RASTREABILIDADE.md` do módulo, na seção "Requisito × DT/EVT".

## Rodadas diária e semanal

- **Diária — seg a qui, 09:03** — Agendador de Tarefas do Windows roda `scripts\rodada-diaria.ps1 -Tipo diaria`: `npm run test:diaria` (só as suítes normais) e salva em `relatorios\AAAA-MM-DD\` (`resumo.txt`, `resultado.json`, `metricas.json`, `playwright-report\`, `execucao.log`, `status.json`).
- **Semanal — sexta, 09:03** — `-Tipo semanal`: `npm run test:semanal` (suítes `@altera-configuracao`, `@cria-usuario`, `@envia-email` e os `@critico`) e salva em `relatorios\AAAA-MM-DD-semanal\`. Na sexta não há diária: as duas no mesmo dia disputavam o ambiente — decisão da QA (13/11).
- **13:00** — tarefa agendada do Claude "Rodada diária — envio do relatório" só lê essas pastas e publica na página do Confluence "Execução Diária da Automação" e por e-mail para `config\destinatarios-relatorio.txt`. Ela não executa testes.
- Rodada interrompida (notebook suspenso, desligado) é tentada de novo 1 h e 2 h depois; a que já terminou no dia não roda de novo (`-Forcar` repete).
- Para agendar no Windows (uma vez): `powershell -ExecutionPolicy Bypass -File scripts\agendar-rodada-diaria.ps1` — cria as duas tarefas.
- Suíte nova que altera configuração, cria usuário ou envia e-mail precisa da tag correspondente para entrar só na semanal.
- **Judy (13/11):** antes dos testes, `support/judy.setup.ts` passa o "Tema da assistente" (`s_theme_smart_ai_assistanttheme`) de "Chat centralizado" para "Botão flutuante"; o projeto `limpeza` (`support/judy.teardown.ts`) volta o tema original no fim, mesmo com falhas. Só roda com as dependências (rodadas e `npm run test:*`), não com `--no-deps`. `recolherJudy()` continua como reserva.

## Padrões de código

- Testes ficam em `tests/<n-Etapa>/<n-Módulo>/`: `1-PaginaDeLogin` (Login, Cadastro, Redefinição de Senha, Rodapé, Visitante) e depois `2-Plataforma` (Carrossel, Meus Cursos). O número fixa a ordem da rodada — decisão da QA (13/11). Módulo novo entra na etapa onde o fluxo começa, com o próximo número; sem dependência entre etapas no Playwright.
- Classes de tela herdam `PaginaBase` (`support/PaginaBase.ts`) e abrem páginas com `this.abrir()`, que espera o carregamento (`'domcontentloaded'` só no Carrossel); specs não usam `page.goto` nem leem a tela direto — vira método da classe.
- Sessões só por `sessoes.*` e `semSessao`; outro perfil no mesmo teste por `comSessao()` (`support/sessoes.ts`). Nada de `browser.newContext` nas specs.
- **Escrita dos testes (08/12, Estratégia 7.1):** título `<ID> - <resultado esperado>`; passos `test.step` em Gherkin no passado — Dado (perfil, página, pré-condição), Quando, E, Então (um por resultado esperado, verificável, sem "corretamente"); **NÃO** em maiúsculas; termos da tela entre aspas. A página "Condições Validadas" repete os mesmos passos. Revisão módulo a módulo, começando pela Página de Login.
- Todo teste novo leva a prioridade por risco: `{ tag: prioridade('<Módulo>', '<ID>') }` (`fixtures/prioridades.ts`). ID novo → incluir na tabela; na dúvida, perguntar à QA.
- Falha registrada como possível defeito ou defeito no `RASTREABILIDADE.md` entra também em `fixtures/falhas-conhecidas.ts` (módulo, ID, motivo, desde) — fica fora da meta de aprovação (críticos 100%, geral 95%). Defeito corrigido ou falha conhecida que passou → sai da lista.
- Vídeos ficam bloqueados nos testes; só o módulo Carrossel usa `test.use({ bloquearVideos: false })`.

## Nunca

- Ler ou citar `.env` e `.auth/` (senhas e sessões).
- Alterar cadastro de usuário de teste sem o "ok" da QA para aquele usuário.
