// DT/EVT - "Acessar como visitante" — envio da Ajuda — rastreabilidade em RASTREABILIDADE.md
// Envia um e-mail de verdade para o suporte. Desligada por padrão: rode com `npm run test:ajuda-envio`
import { test, expect } from '../../../support/e2e';
import { semSessao } from '../../../support/sessoes';
import { assuntoAjuda } from '../../../fixtures/acessovisitante';
import { prioridade } from '../../../fixtures/prioridades';

const executar = process.env.EXECUTAR_ENVIO_AJUDA === 'sim';

test.describe(
  'CASOS DE TESTE 002: Acessando a plataforma como visitante — envio da Ajuda',
  { tag: ['@dt-acessar-como-visitante', '@envia-email'] },
  () => {
    test.skip(!executar, 'Envia e-mail para o suporte: rode com npm run test:ajuda-envio');
    test.use({ storageState: semSessao });

    test(
      'V20 - Envio da "Ajuda" pelo visitante exibe "Enviado com sucesso"',
      { tag: prioridade('Visitante', 'V20') },
      async ({ visitante, ajuda }) => {
        await test.step('Dado que entrei como visitante e acessei a página "Ajuda"', async () => {
          await visitante.entrarComoVisitante();
          await ajuda.acessar();
        });
        // "Nome" e "Matrícula" já vêm preenchidos para o visitante (conferido no V16)
        await test.step(`Quando selecionei um curso, o assunto "${assuntoAjuda}" e digitei uma mensagem`, async () => {
          await ajuda.selectCurso.selectOption({ index: 1 });
          await ajuda.selectAssunto.selectOption({ label: assuntoAjuda });
          await ajuda.digitarMensagem('Teste automatizado do envio da Ajuda pelo visitante');
        });
        await test.step('E cliquei em "Enviar"', () => ajuda.botaoEnviar.click());
        await test.step('Então a mensagem "Enviado com sucesso" foi exibida', () => expect(ajuda.mensagemEnviado).toBeVisible());
      },
    );

    test('V21 - Mensagem do visitante é recebida no e-mail de suporte', { tag: prioridade('Visitante', 'V21') }, async () => {
      test.fixme(true, 'Depende da caixa de entrada do e-mail de suporte, fora do ambiente de QA');
    });
  },
);
