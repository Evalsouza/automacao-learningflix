import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, relative, sep } from 'node:path';
import { falhasConhecidas, metaDeAprovacao, type FalhaConhecida } from '../../fixtures/falhas-conhecidas';

// Resumo da rodada no terminal: testes por módulo, falhas com o motivo e totais.
// Também salvo, sem cores, em test-results/resumo.txt — a skill de fechamento do dia pode ler.

const ARQUIVO_RESUMO = 'test-results/resumo.txt';
// Métricas de automação por módulo (ISTQB CTAL-TAE): a rodada copia para relatorios/AAAA-MM-DD/
const ARQUIVO_METRICAS = 'test-results/metricas.json';

const cor = process.stdout.isTTY
  ? { verde: '\x1b[32m', vermelho: '\x1b[31m', amarelo: '\x1b[33m', cinza: '\x1b[90m', negrito: '\x1b[1m', fim: '\x1b[0m' }
  : { verde: '', vermelho: '', amarelo: '', cinza: '', negrito: '', fim: '' };

type Situacao = 'passou' | 'falhou' | 'instavel' | 'pulado' | 'pendente' | 'nao-executado';

const ROTULO: Record<Situacao, { icone: string; texto: string; cor: string }> = {
  passou: { icone: '✅', texto: 'Passou', cor: cor.verde },
  falhou: { icone: '❌', texto: 'Falhou', cor: cor.vermelho },
  instavel: { icone: '⚠️', texto: 'Instável', cor: cor.amarelo },
  pulado: { icone: '⏸', texto: 'Pulado', cor: cor.cinza },
  pendente: { icone: '⏸', texto: 'Pendente', cor: cor.cinza },
  'nao-executado': { icone: '⏹', texto: 'Não executado', cor: cor.cinza },
};

// eslint-disable-next-line no-control-regex -- remove os códigos de cor ANSI
const semCores = (texto: string) => texto.replace(/\x1b\[[0-9;]*m/g, '');
const duracao = (ms: number) => {
  if (Math.round(ms / 100) < 600) return `${(ms / 1000).toFixed(1)}s`;
  const segundos = Math.round(ms / 1000);
  return `${Math.floor(segundos / 60)}m${String(segundos % 60).padStart(2, '0')}s`;
};
const corta = (texto: string, max: number) => (texto.length > max ? texto.slice(0, max - 1) + '…' : texto);

// Passos em Gherkin (test.step), inclusive os do beforeEach, na ordem em que rodaram
type Passo = TestResult['steps'][number];
function passosDoTeste(passos: Passo[]): Passo[] {
  return passos.flatMap((p) => (p.category === 'test.step' ? [p] : p.category === 'hook' ? passosDoTeste(p.steps) : []));
}

// Onde falhou: o passo em Gherkin com erro; sem ele, a fase (preparação ou limpeza) em vez de "Before Hooks"
function ondeFalhou(resultado: TestResult): string | undefined {
  const passo = passosDoTeste(resultado.steps).find((p) => p.error);
  if (passo) return passo.title;
  const fase = resultado.steps.find((p) => p.error)?.title;
  if (!fase) return undefined;
  if (/before/i.test(fase)) return 'na preparação do teste, antes do primeiro passo (beforeEach)';
  if (/after/i.test(fase)) return 'na limpeza, depois dos passos do teste (afterEach)';
  return fase;
}

// Motivo em português e sem o "Call log" (o detalhe completo continua no relatório HTML)
function motivoLegivel(mensagem: string): string[] {
  const linhas = semCores(mensagem)
    .split('\n')
    .map((l) => l.trimEnd())
    .filter(Boolean);
  const fimUtil = linhas.findIndex((l) => /^\s*Call log:/i.test(l));
  return (fimUtil >= 0 ? linhas.slice(0, fimUtil) : linhas)
    .filter((l) => !/^[-+] (Expected|Received) +[-+] \d+$/.test(l.trim()))
    .slice(0, 8)
    .map((l) =>
      l
        .replace(
          /Test timeout of (\d+)ms exceeded( while running "beforeEach" hook| while running "afterEach" hook)?\.?/g,
          (_, ms, fase) =>
            `Tempo esgotado (${Math.round(Number(ms) / 1000)} s)` +
            (fase ? (fase.includes('before') ? ' na preparação' : ' na limpeza') : ''),
        )
        .replace(/Timeout (\d+)ms exceeded\.?/g, (_, ms) => `tempo esgotado (${Math.round(Number(ms) / 1000)} s)`)
        .replace(/^(\s*)Expected(?: pattern| string| value)?:/, '$1Esperado:')
        .replace(/^(\s*)Received(?: string| value)?:/, '$1Recebido:')
        .replace(/^(\s*)Timeout:\s*(\d+)ms/, (_, esp, ms) => `${esp}Tempo limite: ${Math.round(Number(ms) / 1000)} s`)
        .replace(/element\(s\) not found/, 'elemento não encontrado na tela'),
    );
}

function situacao(teste: TestCase): Situacao {
  const ultimo = teste.results.at(-1);
  if (!ultimo) return 'nao-executado';
  if (teste.annotations.some((a) => a.type === 'fixme')) return 'pendente';
  switch (teste.outcome()) {
    case 'expected':
      return 'passou';
    case 'flaky':
      return 'instavel';
    case 'skipped':
      return 'pulado';
    default:
      return 'falhou';
  }
}

function modulo(teste: TestCase, raiz: string): string {
  if (teste.parent.project()?.name === 'setup') return 'Preparação — login dos perfis e Judy';
  if (teste.parent.project()?.name === 'limpeza') return 'Encerramento — tema da Judy restaurado';
  // tests/<n-Etapa>/<n-Módulo>/arquivo.spec.ts → "Página de Login › Login"; o número só fixa a ordem da rodada
  const partes = relative(raiz, teste.location.file).split(sep).slice(0, -1);
  if (!partes.length) return 'Outros';
  const ETAPAS: Record<string, string> = { PaginaDeLogin: 'Página de Login', Plataforma: 'Plataforma' };
  const nomes = partes.map((p) => p.replace(/^\d+-/, '')).map((p) => ETAPAS[p] ?? p);
  return nomes.join(' › ');
}

// ID do DT/EVT no início do título ("C03.1 - ...") e módulo sem o número da pasta ("Login", "Cadastro")
const idDoTeste = (teste: TestCase) => /^([A-Z]+\d+(?:\.\d+)?) - /.exec(teste.title)?.[1] ?? '';
const moduloCurto = (teste: TestCase, raiz: string) =>
  (relative(raiz, teste.location.file).split(sep).slice(0, -1).at(-1) ?? '').replace(/^\d+-/, '');
const ehDaRodada = (teste: TestCase) => teste.parent.project()?.name === 'desktop';

class ResumoReporter implements Reporter {
  private raiz = '';
  private suite?: Suite;

  onBegin(config: FullConfig, suite: Suite) {
    this.raiz = config.projects.find((p) => p.name === 'desktop')?.testDir ?? config.rootDir;
    this.suite = suite;
  }

  onEnd(resultado: FullResult) {
    if (!this.suite) return;
    const testes = this.suite.allTests();
    // Nada executado — ex.: `--list` — não há resultado para mostrar
    if (testes.every((t) => t.results.length === 0)) return;

    const linhas: string[] = [];
    const escreve = (texto = '') => linhas.push(texto);
    const largura = 100;

    escreve();
    escreve(`${cor.negrito}${'═'.repeat(largura)}${cor.fim}`);
    escreve(`${cor.negrito}  RESULTADO DA RODADA — ${new Date().toLocaleString('pt-BR')}${cor.fim}`);
    escreve(`${cor.negrito}${'═'.repeat(largura)}${cor.fim}`);

    const porModulo = new Map<string, TestCase[]>();
    for (const teste of testes) {
      const chave = modulo(teste, this.raiz);
      porModulo.set(chave, [...(porModulo.get(chave) ?? []), teste]);
    }

    for (const [nome, lista] of porModulo) {
      escreve();
      escreve(`${cor.negrito}▶ ${nome}${cor.fim}`);
      escreve(`${cor.cinza}  ${'Situação'.padEnd(16)}${'Teste'.padEnd(66)}Tempo${cor.fim}`);
      for (const teste of lista) {
        const s = ROTULO[situacao(teste)];
        const tempo = teste.results.reduce((total, r) => total + r.duration, 0);
        escreve(
          `  ${s.cor}${`${s.icone} ${s.texto}`.padEnd(15)}${cor.fim} ${corta(teste.title, 64).padEnd(66)}${cor.cinza}${duracao(tempo)}${cor.fim}`,
        );
      }
    }

    const falhas = testes.filter((t) => ['falhou', 'instavel'].includes(situacao(t)));
    // Falhas já conhecidas (fixtures/falhas-conhecidas.ts): aparecem, mas ficam fora da meta de aprovação
    const conhecida = (teste: TestCase): FalhaConhecida | undefined =>
      ehDaRodada(teste) ? falhasConhecidas.find((f) => f.modulo === moduloCurto(teste, this.raiz) && f.id === idDoTeste(teste)) : undefined;
    if (falhas.length) {
      escreve();
      escreve(`${cor.negrito}${cor.vermelho}✖ DETALHE DAS FALHAS${cor.fim}`);
      falhas.forEach((teste, i) => {
        const ultimo = teste.results.find((r) => r.status !== 'passed') ?? teste.results.at(-1);
        const erro = motivoLegivel(ultimo?.error?.message ?? 'sem mensagem de erro');
        const passo = ultimo ? ondeFalhou(ultimo) : undefined;
        // Passos até a falha (✓ feito, ✖ falhou) — o Dado e o Quando dão o contexto sem abrir o código
        const passos = ultimo ? passosDoTeste(ultimo.steps) : [];
        const ateAFalha = passos.slice(0, passos.findIndex((p) => p.error) + 1 || passos.length);
        const evidencia = ultimo?.attachments.find((a) => a.name === 'screenshot')?.path;
        escreve();
        const jaConhecida = conhecida(teste);
        escreve(
          `  ${cor.negrito}${i + 1}. ${teste.title}${cor.fim}` +
            (jaConhecida ? `  ${cor.amarelo}[conhecida desde ${jaConhecida.desde}]${cor.fim}` : `  ${cor.vermelho}[NOVA]${cor.fim}`),
        );
        escreve(`     ${cor.cinza}Arquivo:${cor.fim} ${relative(process.cwd(), teste.location.file)}:${teste.location.line}`);
        if (ateAFalha.length) {
          escreve(`     ${cor.cinza}Passos:${cor.fim}`);
          for (const p of ateAFalha) escreve(`       ${p.error ? `${cor.vermelho}✖` : `${cor.verde}✓`}${cor.fim} ${p.title}`);
        }
        if (passo && !ateAFalha.some((p) => p.error)) escreve(`     ${cor.cinza}Falhou:${cor.fim}  ${passo}`);
        escreve(`     ${cor.cinza}Motivo:${cor.fim}  ${erro[0]}`);
        for (const linha of erro.slice(1)) escreve(`              ${linha}`);
        if (evidencia) escreve(`     ${cor.cinza}Print:${cor.fim}   ${relative(process.cwd(), evidencia)}`);
      });
    }

    // Métricas por módulo: aprovação sobre os executados (sem pulados e pendentes), instáveis e tempo
    const metricas = [...porModulo].map(([nome, lista]) => {
      const de = (s: Situacao) => lista.filter((t) => situacao(t) === s).length;
      const executadosNoModulo = de('passou') + de('falhou') + de('instavel');
      return {
        modulo: nome,
        total: lista.length,
        executados: executadosNoModulo,
        passaram: de('passou'),
        falharam: de('falhou'),
        instaveis: de('instavel'),
        pulados: de('pulado') + de('pendente') + de('nao-executado'),
        aprovacao: executadosNoModulo ? Math.round((de('passou') / executadosNoModulo) * 1000) / 10 : null,
        tempoMs: lista.reduce((total, t) => total + t.results.reduce((s, r) => s + r.duration, 0), 0),
      };
    });
    escreve();
    escreve(`${cor.negrito}📊 MÉTRICAS DA RODADA${cor.fim}`);
    escreve(
      `${cor.cinza}  ${'Módulo'.padEnd(40)}${'Executados'.padStart(11)}${'Passaram'.padStart(10)}${'Falharam'.padStart(10)}${'Instáveis'.padStart(11)}${'Aprovação'.padStart(11)}${'Tempo'.padStart(10)}${cor.fim}`,
    );
    for (const m of metricas)
      escreve(
        `  ${corta(m.modulo, 38).padEnd(40)}${String(m.executados).padStart(11)}${String(m.passaram).padStart(10)}${String(m.falharam).padStart(10)}${String(m.instaveis).padStart(11)}${(m.aprovacao === null ? '—' : `${m.aprovacao}%`).padStart(11)}${duracao(m.tempoMs).padStart(10)}`,
      );

    const conta = (s: Situacao) => testes.filter((t) => situacao(t) === s).length;
    const executados = testes.length - conta('nao-executado') - conta('pulado') - conta('pendente');

    // Critério de saída (Estratégia, seção 10 — QA, 16/11): críticos 100% e geral >= 95%, sem as falhas conhecidas;
    // instáveis contam como falha. Só os testes da rodada (projeto desktop), sem preparação e encerramento
    const daRodada = testes.filter(ehDaRodada);
    const executou = (t: TestCase) => ['passou', 'falhou', 'instavel'].includes(situacao(t));
    const falhou = (t: TestCase) => ['falhou', 'instavel'].includes(situacao(t));
    const conhecidasQueFalharam = daRodada.filter((t) => falhou(t) && conhecida(t));
    const conhecidasQuePassaram = daRodada.filter((t) => situacao(t) === 'passou' && conhecida(t));
    const naMeta = daRodada.filter((t) => executou(t) && !(falhou(t) && conhecida(t)));
    const taxa = (lista: TestCase[]) =>
      lista.length ? Math.round((lista.filter((t) => situacao(t) === 'passou').length / lista.length) * 1000) / 10 : null;
    const criticos = naMeta.filter((t) => t.tags.includes('@critico'));
    const taxaCriticos = taxa(criticos);
    const taxaGeral = taxa(naMeta);
    const interrompida = !['passed', 'failed'].includes(resultado.status);
    const aprovada =
      !interrompida &&
      naMeta.length > 0 &&
      (taxaCriticos === null || taxaCriticos >= metaDeAprovacao.criticos) &&
      (taxaGeral ?? 0) >= metaDeAprovacao.geral;
    const percentual = (v: number | null) => (v === null ? '—' : `${v}%`);
    escreve();
    escreve(
      `${cor.negrito}🎯 CRITÉRIO DE SAÍDA${cor.fim}  ${cor.cinza}(críticos ${metaDeAprovacao.criticos}% e geral ${metaDeAprovacao.geral}% ou mais, sem as falhas conhecidas)${cor.fim}`,
    );
    escreve(
      `  Críticos: ${criticos.filter((t) => situacao(t) === 'passou').length} de ${criticos.length} — ${percentual(taxaCriticos)}` +
        `   Geral: ${naMeta.filter((t) => situacao(t) === 'passou').length} de ${naMeta.length} — ${percentual(taxaGeral)}`,
    );
    if (conhecidasQueFalharam.length)
      escreve(
        `  ${cor.amarelo}Falhas conhecidas fora da conta: ${conhecidasQueFalharam.length}${cor.fim} — ` +
          conhecidasQueFalharam.map((t) => `${moduloCurto(t, this.raiz)} ${idDoTeste(t)}`).join(', '),
      );
    if (conhecidasQuePassaram.length)
      escreve(
        `  ${cor.verde}Falhas conhecidas que PASSARAM — revisar fixtures/falhas-conhecidas.ts:${cor.fim} ` +
          conhecidasQuePassaram.map((t) => `${moduloCurto(t, this.raiz)} ${idDoTeste(t)}`).join(', '),
      );
    escreve();
    escreve(`${cor.negrito}${'─'.repeat(largura)}${cor.fim}`);
    escreve(
      `  ${cor.negrito}Total: ${testes.length}${cor.fim}   ` +
        `${cor.verde}✅ Passaram: ${conta('passou')}${cor.fim}   ` +
        `${cor.vermelho}❌ Falharam: ${conta('falhou')}${cor.fim}   ` +
        `${cor.amarelo}⚠️ Instáveis: ${conta('instavel')}${cor.fim}   ` +
        `${cor.cinza}⏸ Pulados/pendentes: ${conta('pulado') + conta('pendente')}${cor.fim}` +
        (conta('nao-executado') ? `   ${cor.cinza}⏹ Não executados: ${conta('nao-executado')}${cor.fim}` : ''),
    );
    const situacaoGeral = interrompida
      ? `${cor.amarelo}INTERROMPIDA${cor.fim}`
      : aprovada
        ? `${cor.verde}APROVADA${cor.fim}`
        : `${cor.vermelho}REPROVADA${cor.fim}`;
    escreve(`  Rodada ${cor.negrito}${situacaoGeral}${cor.fim} — ${executados} executados em ${duracao(resultado.duration)}`);
    escreve(`  ${cor.cinza}Relatório completo, com prints e vídeos: npm run report${cor.fim}`);
    escreve(`${cor.negrito}${'═'.repeat(largura)}${cor.fim}`);
    escreve();

    const texto = linhas.join('\n');
    process.stdout.write(texto + '\n');
    mkdirSync(dirname(ARQUIVO_RESUMO), { recursive: true });
    writeFileSync(ARQUIVO_RESUMO, semCores(texto), 'utf8');
    const passaram = conta('passou');
    writeFileSync(
      ARQUIVO_METRICAS,
      JSON.stringify(
        {
          data: new Date().toISOString(),
          situacao: resultado.status,
          duracaoMs: resultado.duration,
          total: testes.length,
          executados,
          passaram,
          falharam: conta('falhou'),
          instaveis: conta('instavel'),
          aprovacao: executados ? Math.round((passaram / executados) * 1000) / 10 : null,
          criterioDeSaida: {
            meta: metaDeAprovacao,
            criticos: taxaCriticos,
            geral: taxaGeral,
            resultado: interrompida ? 'interrompida' : aprovada ? 'aprovada' : 'reprovada',
            conhecidasQueFalharam: conhecidasQueFalharam.map((t) => `${moduloCurto(t, this.raiz)} ${idDoTeste(t)}`),
            conhecidasQuePassaram: conhecidasQuePassaram.map((t) => `${moduloCurto(t, this.raiz)} ${idDoTeste(t)}`),
          },
          modulos: metricas,
        },
        null,
        2,
      ),
      'utf8',
    );
  }

  printsToStdio() {
    return true;
  }
}

export default ResumoReporter;
