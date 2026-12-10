# Rastreabilidade — Módulo MinhaPagina

Módulo criado em 27/11/2026, com a lista aprovada pela QA. IDs próprios **MP001…** (decisão da QA: um prefixo só, com a origem nesta tabela). Tela mapeada no QA em 27/11 (só leitura), que é a referência quando difere dos documentos.

| Tag | Significado |
|---|---|
| `@dt-minha-pagina` | Documentos da "Minha página" listados abaixo |
| `@responsivo` | Teste de resolução — padrão da equipe |

Script: `npm run test:minha-pagina`.

## Documentos e versões (como era → como está)

| Data | Documento | O que trouxe |
|---|---|---|
| 08/2023 | Requisito "LearningFlix - Perfil do usuário" (LP1 3420454913, v3) | Novo layout: capa, foto, Dados pessoais, Sobre, Dados profissionais, Interesses, Preferências, Segurança, Notas, Arquivos Privados, Mensagens do Fórum, "Mudar papel para…" |
| 10/2023 | DT/EVTR Perfil de Usuário — Estudante (3461350840), Administrador (3461349644) e Perfil autorizado (3461350533) | Regressão do layout de 2023 |
| 07/2024 | Requisito Bradesco "Acessibilidade - Perfil Minha Página" (espaço BRADESCO 3686105089, NGS-1086, v17) + LFXP-2827 / LFXP-2287 | Menus da capa ("Carregar foto", "Remover foto") e da foto ("Tirar foto", "Carregar foto", "Remover foto"), recorte, rótulos. Vale como orientação (QA, 27/11) |
| 12/2024 | Requisito "Gerenciador de Cargos - Minha Página" (3606511667, NGS-1023, v29) | Cargo e Gestor na "Minha Página", bloqueados na edição |
| 12/2024 | Requisito "Cadastro de dados faltantes" (4030595074, NGS-1200, v25) + DT/EVT (4144922640, v8) | Categoria e seção "Campos Personalizados"; obrigatório redireciona após o login |
| 03/2025 | Requisito "Gerenciador de Hierarquia - Minha Página de Perfil (Aditivo)" (4166811675, NGS-1209, v21) + DT/EVT (4237754532, v6) | Estrutura/Unidade, Cargo e Gestor; RF008 (sem valor, não exibe) e RF009 (edição: "Nenhum cargo selecionado") |
| 10/2024 e 01/2025 | DT/EVT Acessibilidade "Minha página" (4014145556) e "Campos Personalizados" (4192960513) | Leitura com NVDA — segunda etapa |
| 11/2026 | DT/EVT "Soluções Extracurriculares" (5985075455, v3) | Aba sem requisito, documentada pela QA para a automação |

## Caso → teste (diária, só leitura — `valida_minha_pagina.spec.ts`)

| ID | Validação | Origem |
|---|---|---|
| MP001 | Sidebar "Perfil" → "Minha Página" abre a página, com "Página Inicial \ Perfil \ Minha Página" | DT Estudante cond. 001-002; NGS-1209 cond. 001 |
| MP002 | Abas Minha Página, Preferências, Segurança, Notas, Soluções Extracurriculares, Mensagens do fórum e Campos personalizados; "Arquivos Privados" **NÃO** aparece | Tela; RF007 de 2023 não desenvolvido |
| MP003 | Nome e, abaixo, o cargo | DT Estudante cond. 010; RF002 de 2023 |
| MP004 | "Dados Pessoais" iguais ao cadastro ("Modificar perfil") | DT Estudante cond. 013 |
| MP005 | "Dados Profissionais" (Unidade, Cargo, Gestor, Regional, Setor, Matrícula) iguais ao cadastro; Gestor em texto, sem link | NGS-1209 RF002; DT Hierarquia cond. 001, 003, 006, 008 |
| MP006 | Sem cargo, o campo **NÃO** é exibido; na edição, "Nenhum cargo selecionado" (MP010) — usuária Atlas Shepherd | NGS-1209 RF008 e RF009 |
| MP007 | "Sobre" igual à descrição do cadastro | DT Estudante cond. 014 |
| MP008 | Interesses exibidos = marcados no cadastro (sem limite) | DT Estudante cond. 016-018 |
| MP009 | "Modificar perfil": CPF, Unidade, Cargo, Gestor, Regional e Setor bloqueados; Nome, Sobrenome, Cidade, País, Matrícula e Linkedin editáveis | NGS-1209 RF004, cenário 3; DT Hierarquia cond. 007 |
| CAN-MP011 | "Cancelar" volta para a "Minha Página" sem alterar | Padrão da equipe |
| OBR-MP012 | Nome e Sobrenome obrigatórios | Padrão da equipe; RNF001 de 2023 |
| MP013 | Segurança: atividade de login, link de MFA, sessões; "Sessão atual" sem "Encerrar sessão" | RF005 de 2023; DT Estudante cond. 027-028 |
| MP014 | Notas: "Cursos que estou cursando", nota "100,0" ou "Sem notas" | RF006 de 2023; DT Estudante cond. 029-030 |
| MP015 | Mensagens do fórum: lista com curso \ fórum \ tópico, por "Eva Souza" | RF008 de 2023; DT Estudante cond. 041-043 |
| MP016 | Campos personalizados: seção com "Modificar campos personalizados" e só campos da categoria | NGS-1200 RF003, RF005; DT dados faltantes cond. 006-007 |
| MP017 | Categoria "Campos Personalizados" sem "Editar" e "Excluir" | NGS-1200 RF001.1; DT dados faltantes cond. 002 |
| MP018 | Menus da capa e da foto abrem e fecham sem alterar | LFXP-2827; NGS-1086 RF013.1 e RF016.1 |
| MP019 | Perfil de outra pessoa: Adm Cliente vê "Mensagem", "Adicionar aos contatos" e "Acessar como..."; Estudante só os dois primeiros | DT Estudante cond. 011-012; DT Perfil autorizado cond. 018-019 |
| Responsividade | 4 resoluções, sem rolagem horizontal | RNF002 de 2023 |

## Decisões da QA (27/11)
1. "Soluções Extracurriculares" entra no módulo, pelo DT/EVT 5985075455.
2. "Arquivos Privados" fica fora (não desenvolvido). Interesses: sem limite de 11 — o teste confere que todos os marcados aparecem.
3. Edição salva, capa/foto, Preferências e Campos Personalizados vão para a semanal com Anya, Atlas, Merida e Rayssa (marcadas "AUTOMTIZADO" quando alteradas); a QA revisa depois o que pode ir para a diária.
4. Campos Personalizados obrigatório: não cria campo novo — usa o "Telefone" (categoria "Campos Personalizados") que a suíte de configuração já torna obrigatório, valida o redirecionamento e restaura no final.
5. Os usuários dos DTs ainda existem.
6. IDs "MP".
7. O requisito Bradesco (NGS-1086) vale como orientação; testes de acessibilidade ficam para quando ~95% da plataforma estiver automatizada.
8. Acessibilidade (grupo H) é a segunda etapa.

## Divergências documento × sistema
- NGS-1209 fala em "Estrutura"; a tela usa "**Unidade**" e inclui "**Regional**" e "**Setor**".
- "Gestor": NGS-1023 (12/2024) pedia link com o nome da pessoa; NGS-1209 (03/2025) e a tela mostram o **cargo** do gestor, em texto.
- NGS-1209 RF006/RF007 ("exibido em branco") × RF008 ("não exibido"): a tela segue o RF008.
- Requisito de 2023: capa e foto só salvariam em "Salvar mudanças"; hoje salvam ao escolher (menus de LFXP-2827).
- DT Administrador cond. 026 ("SOBRE" exibido sem descrição) × DT Estudante cond. 014 ("NÃO exibido").
- Erros de digitação nos documentos: "Confirmar senha" copiado como "Sobrenome" (RF004 de 2023), "Cenário 6" duplicado, "ID Spype", "Frida Kalho", "03 (uma)", "01 (duas)".

## Pendências
- **MP006/MP010:** fica `fixme` enquanto `SEM_CARGO_USUARIO`/`SEM_CARGO_SENHA` estiverem vazias no `.env` (mesma massa do C074 do Skill Link).
- **MP020 — "Acessar como" e "Mudar papel para…":** fora por enquanto. "Acessar como" encerra a sessão do Adm Cliente no servidor e derrubaria os outros testes que usam a sessão salva; precisa de login próprio no teste.
- **Semanal (MP101-MP105):** próxima entrega.
- Sem mensagens no fórum ("Ops, você não enviou nenhuma mensagem") e "Sobre" sem descrição dependem de massa.

## Fora do escopo
- "Arquivos Privados" (não desenvolvido); usabilidade (subjetiva); mobile pelo "inspecionar"; "Tirar foto" com câmera real; acessibilidade (segunda etapa).

## Soluções Extracurriculares (DT/EVT 5985075455, v3) — decisões da QA (02/12)
- **A:** solução fixa da automação, criada só se não existir; nas outras semanas é editada e o nome volta (a solução não pode ser excluída, cond. 024.1).
- **B:** a **Merida** cadastra e edita (semanal); a **Atlas** é o "outro estudante" da segurança.
- **C:** cond. 029 (card com texto longo) entra como falha conhecida e vira bug no Jira, com o ok da QA.
- Semanal da Minha página (MP101–MP105) com a **Merida**; a troca de senha volta para "Senha@123".

Diária — `valida_solucoes_extracurriculares.spec.ts` (Eva Souza, sem salvar):
| ID | Validação | Cond. do DT |
|---|---|---|
| MP201 | Título e "Incluir Nova" | 001 |
| MP204 | Campos do formulário "Adicionar Solução" | 004 |
| MP205 | Aviso "Este formulário contém campos obrigatórios marcados com" e marca nos obrigatórios | 005 |
| MP206 | Opções de "Tipo de Solução" | 006 |
| MP207 | Unidades da carga horária, "minutos" por padrão | 007 |
| MP208 | Datas com o dia atual e calendário | 008 |
| MP221 | "Cancelar" não cria a solução | 021 |

Semanal — `valida_solucoes_extracurriculares_semanal.spec.ts` (`@altera-configuracao`, `npm run test:minha-pagina-solucoes`, `EXECUTAR_SOLUCOES`). A Merida usa a senha "Senha@123" do RP05. A solução fixa (id 55 no QA, lido do `data-courseid` do card) é criada só se não existir; as edições voltam ao original no próprio teste e no `afterAll`.
| ID | Validação | Cond. do DT |
|---|---|---|
| MP209 | Card com nome da ação e instituição | 009 |
| MP210 | Modal "i": tipo, carga, descrição, data da realização, instituição e PDF | 010 |
| MP211 | Link do PDF devolve o certificado (`application/pdf`) | 011 |
| MP212 | "Fechar" fecha o modal sem alterar a listagem | 012 |
| MP213 CT1–CT5 | Carga no modal: 10 minutos → "10 Minutos", 2 horas → "2 Hs", 3 dias → "72 Hs", 1 semana → "168 Hs", 30 segundos → "30 Segundos" | 013 (CT2–CT5 "A confirmar" no DT; valores lidos na tela em 02/12) |
| MP214–MP216, MP218, MP220–MP220.3 | Mensagem da validação e a solução **NÃO** é salva | 014–016, 018, 020–020.3 |
| MP217 | "Instituição" vazia: aviso do navegador; o teste confere que existe (o texto segue o idioma do navegador) | 017 |
| MP219 | .txt: "Arquivo de texto não é um tipo de arquivo aceito." e o arquivo não é anexado | 019 |
| MP222 | "Editar" no modal abre o formulário preenchido, com o PDF | 022 |
| MP223 | Nome "(editada)" atualiza o card; o PDF continua (MP223.1); o nome volta | 023, 023.1 |
| MP224 | "Cancelar" na edição não altera | 024 |
| MP224.1 | Modal só "Fechar" e "Editar"; edição sem "Excluir" | 024.1 |
| MP225 | Atlas abre a edição da solução da Merida pela URL: "Não há certificado para o Usuário com esse ID"; não vê a solução (MP226) | 025, 026 |
| MP229 | Textos longos dentro do card — **falha conhecida** (bug, decisão C); LFXP-7214 (10/12), relacionado à LFXP-5191 | 029 |

Observações do mapeamento (02/12): o upload usa o seletor de arquivos do Moodle (repositório "Teste de arquivo"); "Nome da Ação", "Descrição" e "Instituição" também têm `required` do navegador.
- **Padrão de escrita (08/12/2026, Estratégia 7.1):** passos revistos em Dado/Quando/E/Então nos 4 arquivos — perfil dito em cada passo (como Estudante, como Administrador, como Adm Cliente), acessos dos beforeEach como Dado (o formulário "Adicionar Solução" como E), leituras depois do acesso como "E li…", passos "Quando …, então …" e "Então … e …" separados (MP001, MP003, CAN-MP011, OBR-MP012, MP018, MP013, MP015, MP016, MP019, MP006, MP201, MP208, MP221, MP209, MP211, MP212, MP214-MP220.3, MP217, MP219, MP224.1, MP225, responsividade), um Então e os demais resultados com E, "NÃO" em maiúsculas. Títulos, IDs e verificações sem mudança.
