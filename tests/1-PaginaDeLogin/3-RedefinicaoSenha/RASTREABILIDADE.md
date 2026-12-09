# Rastreabilidade — Módulo RedefinicaoSenha

Arquivos: `valida_*.spec.ts` para as validações funcionais e `validacao_responsividade_*.spec.ts` para as de resolução, um por validação.

| Tag | Significado |
|---|---|
| `@dt-redefinicao-personalizada` | DTI/EVTI - Redefinição de Senha Personalizada |
| `@dt-pagina-de-login` | DT/EVT - Página de Login — casos C09 a C14 ("Esqueci a senha", redefinição padrão) |
| `@responsivo` | Teste de resolução — padrão da equipe |
| `@altera-configuracao` | Altera configuração da plataforma — desligado por padrão |

| Script | O que roda |
|---|---|
| `npm run test:redefinicao-senha` | Todo o módulo, menos a suíte de configuração |
| `npm run test:redefinicao-config` | Só a suíte de configuração (`EXECUTAR_CONFIG_REDEFINICAO=sim`) — também roda na rodada semanal |

---

## DTI/EVTI - Redefinição de Senha Personalizada

https://epicbrasil.atlassian.net/wiki/spaces/LP1/pages/4039606273

**Suíte normal — `valida_redefinicao_senha_personalizada.spec.ts`** (só leitura; nenhum teste salva senha nova)

| Condição | Teste |
|---|---|
| Campo "Cargo" em "Campos de perfil do usuário" | RP01 - Campo "Cargo" exibido em "Dados Profissionais" de "Campos de perfil do usuário" |
| Ativação do reset personalizado | RP02 - Redefinição personalizada ativa com "CPF" e "Data de Nascimento" |
| Configuração do "Telefone" | RP09 - "Telefone" configurado como obrigatório, único e visível para o usuário |
| "Telefone" no "Campo primário" | RP10 - "Telefone" exibido para seleção no "Campo primário" |
| Página "Perdeu a senha?" | RP03 - "Perdeu a senha?" exibe "CPF" e "Data de Nascimento" |
| Obrigatórios e "Cancelar" — logo depois de abrir a página (ordem da QA, 09/11) | OBR01, OBR02, CAN01 e CAN01.1 — ver "Não cobertos pelo documento" |
| Campos exibidos conforme a configuração | RP11 - "Perdeu a senha?" exibe só os campos configurados: o "Campo primário" e o "Campo secundário" lidos como Administrador, com os rótulos do campo de perfil, sem os campos da redefinição padrão, mais "Enviar" e "Cancelar". Com a personalizada desativada, a página padrão é coberta pelo RS01 |
| Dados corretos | RP04 - "eva.souza" e RP05 - "qa.aluno5" com a data de nascimento do cadastro são redirecionados para "Redefinir senha" |
| Data errada | RP06 - "qa.anya" com a data de nascimento errada NÃO altera a senha |
| Identificação errada | RP07 - Identificação errada com a data de nascimento correta de "qa.aluno21" NÃO altera a senha |

**Suíte de configuração — `valida_configuracao_redefinicao_personalizada.spec.ts`** (`@altera-configuracao`, só roda com `npm run test:redefinicao-config`)

| Condição | Testes |
|---|---|
| ~~RC01 a RC06~~ | Movidos para a suíte de configuração do Cadastro — decisão da QA (09/11) |
| "Campo secundário" — Obrigatório × visibilidade | RC07 a RC38 — Cargo, Unidade, Regional e Setor, 8 combinações cada |
| Redefinição com o campo no "Campo secundário" | RC39 a RC51 — página exibe "CPF" + campo; valor do cadastro leva a "Redefinir senha"; valor errado exibe a mensagem; para o Cargo (RC42), "qa.aluno102" sem cargo também |
| Sem dado cadastrado | RP08 - "qa.aluno102" sem "Cidade de Nascimento" cadastrada NÃO altera a senha — com "Cidade de Nascimento" no "Campo secundário" |
| "Campo primário" — "A informação deve ser única?" | RC52 a RC60 — Telefone, Cargo e Cidade de Nascimento: configurado Sim/Sim/visível ao usuário → aparece no "Campo primário" **e também no "Campo secundário"** (RC53, RC56, RC59 — pergunta da QA, 09/11) → com "Única" = Não, some do primário |
| "Campo primário" — "Este campo é obrigatório?" | RC61 a RC63 — Telefone, Cargo e Cidade de Nascimento com "Única" = Sim e Obrigatório = **Não** NÃO aparecem no "Campo primário" — pedido da QA (09/11) |

Ao final a suíte restaura: campo primário e secundário iniciais, a configuração inicial dos campos alterados e o "Cargo" com os valores de 22/10 (Obrigatório "Não", Única "Não", "Visível para todos").

**Não cobertos pelo documento**

| Teste | Motivo |
|---|---|
| OBR01 e OBR02 - "CPF" e "Data de Nascimento" obrigatórios em "Perdeu a senha?" | Padrão da equipe: validar campos obrigatórios |
| CAN01 - "Cancelar" em "Perdeu a senha?" volta para a página de login | Padrão da equipe: validar "Cancelar" |
| CAN01.1 - "Cancelar" com "CPF" e "Data de Nascimento" preenchidos volta para a página de login | Pedido da QA (09/11) |
| RP11 - "Perdeu a senha?" exibe só os campos configurados na redefinição personalizada | Pedido da QA (09/11) |
| RP12 - Identificação errada e data de nascimento errada NÃO altera a senha | Pedido da QA (16/11): completa a tabela de decisão do RP04 ao RP07 com os dois campos errados |
| Redefinição personalizada - Celular / Celular rotacionado / Tablet / Monitor — `validacao_responsividade_redefinicao_senha_personalizada.spec.ts` | Responsividade é padrão da equipe |

**Decisões tomadas com a QA**

- Datas, cargos e demais dados dos usuários são lidos do cadastro na hora do teste, porque podem mudar a qualquer momento.
- RP07 usa identificação errada com a data correta; o RP06 já cobre a data errada; o RP12 (16/11) cobre os dois errados, sem ler o cadastro.
- Regra esperada do "Campo secundário": o campo aparece só com Obrigatório = "Sim" e visibilidade "Visível para o usuário" ou "Visivel para o usuário, professores e administradores".
- A matriz completa de 8 combinações vale para Cargo, Unidade, Regional e Setor.
- Os testes positivos param na página "Redefinir senha": nenhuma senha é alterada.

**Divergências entre documento e sistema**

- **Barra "Pergunte para a Judy" (09/11):** a plataforma ganhou um chat de IA fixo no rodapé das páginas com login. Ele cobre botões das janelas — "Cancelar" e "Salvar mudanças" de "Campos de perfil do usuário" e do "Editar usuário" — e os cliques falhavam por tempo esgotado. Sempre que a barra aparece, os testes clicam na seta para recolhê-la (`recolherJudy()` em `support/sessoes.ts`) — decisão da QA (10/11). Vale para todos os módulos, inclusive as sessões abertas com `comSessao()`.
- RP06, RP07 e CAN01.1 estouraram o tempo em 09/11: a leitura do cadastro como Administrador, no "Editar usuário", ficou lenta com a barra da Judy cobrindo o "Cancelar" da janela.
- **Possível defeito (RC03, 26/10):** com "Quem pode ver este campo?" = "Não visível" no "Cargo", a Estudante ainda vê "Cargo" na própria "Minha página" (`/local/user/index.php`). Pela ajuda do campo, "Não visível" esconde o campo do usuário.
- O campo rotulado "CPF" recebe o nome de usuário (ex.: `eva.souza`), não um CPF.
- O documento usa "Cargo" no "Campo secundário"; hoje o campo secundário é "Data de Nascimento".
- A configuração do "Cargo" foi alterada manualmente depois de 22/10 (Obrigatório "Sim", "Visivel para o usuário, professores e administradores").
- Os cargos dos usuários citados no documento mudaram.
- A data de nascimento não pode ser apagada pela tela: "Editar usuário" só tem listas de dia, mês e ano, sem opção em branco. Por isso o RP08 (usuário sem o dado cadastrado) usa "Cidade de Nascimento" no "Campo secundário" e foi para a suíte de configuração — decisão da QA.
- Massa do RP08 e do RC42: `qa.aluno102`, que nunca acessou a plataforma. Em 26/10 a QA autorizou limpar "Cargo" e "Cidade de Nascimento" do cadastro dela; o sobrenome passou a "Lima AUTOMTIZADO" para marcar a alteração. Antes, `qa.aluno23` e `qa.andre` tinham data de nascimento e cargo e não serviam.
- **Semanal 20/11 — RC40 a RC51 e RP08 falharam por erro do teste:** a suíte roda como Administrador, e logado o "Perdeu a senha?" redireciona para "/my/" ("Você já se identificou"), sem formulário. Desde 23/11 esses testes abrem a página sem sessão (`semLogin`, via `comSessao(browser, semSessao, ...)`).
- **Semanal 20/11 — RC07, RC10, RC15, RC18, RC23, RC26, RC31 e RC34:** com Obrigatório "Sim", o campo apareceu no "Campo secundário" com "Não visível" e com "Visível para todos". Revisão com a QA (07/12/2026), pelo [DT/EVT - Página de Reset Personalizada](https://epicbrasil.atlassian.net/wiki/spaces/LP1/pages/3680174081), cond. 003 (vídeo de 13/04/2024): o campo deve aparecer com Obrigatório "Sim" e qualquer visibilidade, **menos "Visível para todos"**; a cond. 039 confirma que sem Obrigatório nenhum campo fica disponível.
  - **RC07, RC15, RC23 e RC31 ("Não visível") — erro do teste:** a regra antiga não aceitava "Não visível". Corrigida em `fixtures/redefinicaosenha.ts`; agora esperam que o campo apareça.
  - **RC10, RC18, RC26 e RC34 ("Visível para todos") — possível defeito:** o campo aparece e não deveria. Continuam em `fixtures/falhas-conhecidas.ts`; bug no Jira pela skill, com o ok da QA.
- Na página "Redefinir senha", "Nova senha" fica atrás do "Clique para inserir texto": o teste confere que o campo existe, não que está visível.
- A mensagem "Algo deu errado ao alterar a senha. Por favor, tente novamente!" fala em "alterar" mesmo sem nada alterado, e é a mesma para identificação errada, dado errado e dado não cadastrado.

---

## DT/EVT - Página de Login — C09 a C14 (redefinição padrão)

https://epicbrasil.atlassian.net/wiki/spaces/LP1/pages/3422929997/DT+EVT+-+P+gina+de+Login

A redefinição padrão só aparece com a personalizada desabilitada. Desde 10/11, cada suíte deixa a redefinição como precisa antes de começar — decisão da QA:

- `valida_redefinicao_senha_padrao.spec.ts`, `validacao_responsividade_redefinicao_senha_padrao.spec.ts` e o C08 do Login **desabilitam** a personalizada, se estiver habilitada, e a deixam assim;
- `valida_redefinicao_senha_personalizada.spec.ts`, `validacao_responsividade_redefinicao_senha_personalizada.spec.ts` e a suíte de configuração **habilitam** a personalizada no início e a **desabilitam** no final.

**Layout novo (16/11/2026):** na rodada de 16/11 a página padrão "Perdeu a senha?" apareceu mudada — o título virou parágrafo (antes era cabeçalho), o campo "Nome de usuário" virou "CPF" e as buscas ficam nos grupos "Buscar por identificação de usuário" e "Buscar pelo endereço de e-mail", no mesmo formulário. C08, RS01 a RS03 e a responsividade da padrão falharam por localizador e foram ajustados ao layout novo. O título sem papel de cabeçalho fica para a QA avaliar (acessibilidade).

Com isso RS01 a RS04 e a responsividade da padrão deixam de ser falha esperada. RS02 e RS03 enviam o e-mail de recuperação em toda rodada diária. Funciona com os testes rodando um por vez, como nas rodadas; em paralelo, as suítes disputariam a configuração.

| Caso | Teste | Arquivo |
|---|---|---|
| C09, C11 | RS01 - "Perdeu a senha?" exibe as duas formas de recuperar o acesso | valida_redefinicao_senha_padrao.spec.ts |
| C09 | RS02 - "Buscar" pela identificação de usuário confirma a recuperação e "Continuar" volta para o login | valida_redefinicao_senha_padrao.spec.ts |
| C11 | RS03 - "Buscar" pelo e-mail confirma a recuperação e "Continuar" volta para o login | valida_redefinicao_senha_padrao.spec.ts |
| C14 | RS04 - "Voltar ao acesso" volta para a página de login | valida_redefinicao_senha_padrao.spec.ts |
| C10, C12 | RS05 e RS06 — `fixme` | valida_redefinicao_senha_padrao.spec.ts |
| C13 | RS07 — `fixme` | valida_redefinicao_senha_padrao.spec.ts |
| — | Redefinição padrão - Celular / Celular rotacionado / Tablet / Monitor | validacao_responsividade_redefinicao_senha_padrao.spec.ts |

**Não automatizados**

| Caso | Motivo |
|---|---|
| C10, C12, C13 | Dependem de ler o e-mail de recuperação. Pendente até o QA ter caixa de teste com API (Mailpit) |

**Decisões tomadas com a QA**

- RS02 e RS03 enviam e-mail de recuperação para `eva.souza@yopmail.com` — aceito.

---

## Ajustes pedidos pela QA — comentários no Confluence "Condições Validadas" (23/11), a implementar

- **RP05:** feito em 23/11. Saiu da suíte normal e foi para `valida_troca_senha_redefinicao.spec.ts` (`@envia-email`, `EXECUTAR_TROCA_SENHA`, só na semanal — `npm run test:redefinicao-troca`). Troca a senha da "qa.aluno5" para "Senha@123" em "Redefinir senha". Depois de "Salvar mudanças" volta para o login com o aviso "Um email com as informações da solicitação de troca de senha foi enviado!" (visto em 23/11; a senha da "qa.aluno5" já foi trocada). Se a plataforma não aceitar repetir a última senha, a 2ª semana falha.
- **RP12 — feito (23/11):** movido para a suíte de configuração com o "ok" da QA. Configura "Telefone" (Obrigatório e Única "Sim", visível ao usuário), troca o "Campo secundário" para "Telefone", confere "CPF" + "Telefone" no "Perdeu a senha?" e envia identificação e telefone errados. O `afterAll` restaura a configuração.
- **RC42 — feito (23/11):** antes do teste, o Adm Cliente confere o "Cargo" de `qa.aluno102` e, se estiver preenchido, apaga e salva (`garantirSemCargo`).

---

## Resoluções

| Tipo | Resolução |
|---|---|
| Celular | 412x839 |
| Celular rotacionado | 863x360 |
| Tablet | 810x1080 |
| Monitor | 1920x1080 |
- **Campos da redefinição definidos antes dos testes (26/11, decisão da QA):** na diária de 26/11 o "Campo secundário" estava em "Telefone" e RP02 a RP04 falharam. Agora `prepararRedefinicaoPersonalizada` (antes de cada suíte da personalizada: normal, responsividade, configuração e troca de senha) ativa a personalizada e define "CPF" e "Data de Nascimento". O RP02 passou a selecionar os dois campos, salvar e conferir. Fica na diária: só regrava a configuração de referência.
- **Padrão de escrita (08/12/2026, Estratégia 7.1):** passos revistos em Dado/Quando/E/Então nos 6 arquivos — perfil dito em cada passo ("como \"Administrador\"", "sem login"), "a página … foi exibida" no lugar de "fui redirecionada"/"voltei", mensagem de erro e "Redefinir senha NÃO exibida" em passos separados, "NÃO" em maiúsculas. Títulos e IDs sem mudança.
