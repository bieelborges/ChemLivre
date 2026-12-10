<script lang="ts">
  // ============================================================
  // ExcecoesEI.svelte — os dois "dentes" da 1ª energia de ionização no período 2: B < Be e O < N.
  // Cena "Exceções à EI" do módulo 1 (plano de figuras, cena 9).
  //
  // Prever antes de ver: a curva aparece só até o Be; o aluno diz se o B fica ACIMA ou ABAIXO; depois a curva segue até
  // o N e a pergunta se repete para o O; por fim aparece inteira. Tocar no B ou no O abre o cartão COLADO ao ponto com
  // as caixas dos dois vizinhos (DiagramaCaixas, pequeno) e a causa de cada dente, separadas como no Miessler
  // (p. 36–37): penetração (B: sai um 2p, menos preso que o 2s) e repulsão de par (O: sai um elétron emparelhado).
  // Valores: CRC 84ª ed., p. 10-178 (pelo modelo; nada digitado aqui).
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   prever     (opcional, true) começa no modo "prever antes de ver"; false mostra a curva inteira
  // ============================================================
  import { untrack } from 'svelte';
  import GraficoSVG, { type PontoGrafico, type SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import DiagramaCaixas from '../visuais/DiagramaCaixas.svelte';
  import { fonteDe, formatar } from '../../lib/estrutura-atomica';
  import { quebrasDeTendencia, seriePeriodo, GRUPOS_SP } from '../../lib/estrutura-atomica-figuras';
  import { ocupacaoFundamental } from '../../lib/estrutura-atomica-caixas';
  import { extremos, dominioRedondo } from '../../lib/grafico-escala';

  interface Props {
    descricao: string;
    prever?: boolean;
  }
  let { descricao, prever = true }: Props = $props();

  const pontos = seriePeriodo(2, 'ei');
  const quebras = quebrasDeTendencia(pontos.map((p) => p.y)); // índices de B e O (o teste confere)
  const simboloDe = (i: number) => pontos[i].el.simbolo;
  const yDe = (i: number) => pontos[i].y as number;
  // o eixo y fica FIXO desde o começo (a curva cresce sem o eixo pular)
  const domY = dominioRedondo(...(extremos(pontos.map((p) => p.y)) as [number, number]));
  const marcasX = GRUPOS_SP.map((g, k) => ({ valor: k + 1, rotulo: String(g) }));

  // ---------- etapas ----------
  // etapa k: a curva vai até o vizinho ANTES da quebra k; depois de todas as perguntas, inteira
  let etapa = $state(untrack(() => (prever ? 0 : quebras.length)));
  let resposta = $state<{ certo: boolean; texto: string } | null>(null);
  const ate = $derived(etapa < quebras.length ? quebras[etapa] - 1 : pontos.length - 1);

  function responder(acima: boolean) {
    const i = quebras[etapa];
    const caiu = yDe(i) < yDe(i - 1);
    const certo = acima !== caiu;
    resposta = {
      certo,
      texto: `${certo ? 'Isso: ' : 'Não: '}a EI₁ do ${simboloDe(i)} (${formatar(yDe(i), 2)} eV) fica ABAIXO da do ${simboloDe(i - 1)} (${formatar(yDe(i - 1), 2)} eV), mesmo com um próton a mais. Toque no ponto do ${simboloDe(i)} para ver por quê.`,
    };
    etapa += 1;
  }
  function mostrarTudo() {
    etapa = quebras.length;
    resposta = null;
  }

  const series = $derived<SerieGrafico[]>([
    {
      id: 'ei-p2',
      rotulo: 'Período 2',
      cor: 'var(--area)',
      pontos: pontos.slice(0, ate + 1).map((p, i) => ({
        x: p.x,
        y: p.y,
        rotulo: p.el.simbolo,
        chave: p.el.simbolo,
        destaque: quebras.includes(i),
        nota: `${p.el.nome}, Z = ${p.el.Z}.`,
      })),
    },
  ]);

  // ---------- conteúdo do cartão de B e de O ----------
  // as caixas de 1s, 2s e 2p do elemento e do vizinho anterior
  const SUBS = [
    { id: '1s', rotulo: '1s', orbitais: 1 },
    { id: '2s', rotulo: '2s', orbitais: 1 },
    { id: '2p', rotulo: '2p', orbitais: 3 },
  ];
  const caixasDe = (Z: number) => {
    const o = ocupacaoFundamental(Z);
    return { '1s': o['1s'], '2s': o['2s'], '2p': o['2p'] ?? [[0, 0], [0, 0], [0, 0]] };
  };
  // por que cada dente existe (Miessler, 5ª ed., p. 36–37; com palavras próprias)
  const CAUSA: Record<string, string> = {
    B: 'O elétron que sai do B é um 2p; o que sai do Be é um 2s. O 2s penetra mais perto do núcleo e fica mais preso; o 2p sai com menos energia (Miessler, p. 36–37).',
    O: 'No O, o quarto elétron 2p entra numa caixa que já tem um elétron. A repulsão do par facilita tirá-lo, e a EI₁ cai em relação ao N (Miessler, p. 36–37).',
  };
  const ehDente = (p: PontoGrafico) => !!p.chave && p.chave in CAUSA;
</script>

<div class="excecoes" data-area="estrutura">
  <GraficoSVG
    {series}
    titulo="1ª energia de ionização, período 2"
    eixoX={{ rotulo: 'grupo', marcas: marcasX }}
    eixoY={{ rotulo: 'EI₁', unidade: 'eV', min: domY[0], max: domY[1], casas: 2 }}
    fonte={fonteDe('ei')}
    descricao={`${descricao} ${etapa < quebras.length ? `A curva vai até o ${simboloDe(ate)}; o próximo está escondido.` : 'Curva completa de Li a Ne.'}`}
  >
    {#snippet cartao({ ponto })}
      {#if ehDente(ponto)}
        {@const i = pontos.findIndex((p) => p.el.simbolo === ponto.chave)}
        {@const vizinho = pontos[i - 1].el}
        {@const el = pontos[i].el}
        <div class="par">
          {#each [vizinho, el] as e}
            <div class="lado">
              <strong>{e.simbolo} · {formatar(pontos.find((p) => p.el.Z === e.Z)!.y as number, 2)} eV</strong>
              <DiagramaCaixas subniveis={SUBS} ocupacao={caixasDe(e.Z)} disposicao="linha" pequeno mostrarContagem={false} descricao={`Caixas do ${e.nome.toLowerCase()}`} />
            </div>
          {/each}
        </div>
        <p>{CAUSA[ponto.chave!]}</p>
      {/if}
    {/snippet}
  </GraficoSVG>

  {#if etapa < quebras.length}
    {@const i = quebras[etapa]}
    <div class="pergunta" role="group" aria-label="Prever antes de ver">
      <p>
        <strong>Prever:</strong> o próximo é o {simboloDe(i)}, com um próton a mais que o {simboloDe(i - 1)}. A EI₁ dele fica acima ou abaixo da do {simboloDe(i - 1)}?
      </p>
      <div class="botoes">
        <button type="button" class="botao botao-secundario" onclick={() => responder(true)}>Acima ↑</button>
        <button type="button" class="botao botao-secundario" onclick={() => responder(false)}>Abaixo ↓</button>
        <button type="button" class="botao-texto" onclick={mostrarTudo}>Pular: mostrar a curva inteira</button>
      </div>
    </div>
  {/if}
  {#if resposta}
    <p class="resposta" class:certo={resposta.certo} class:quase={!resposta.certo} aria-live="polite">{resposta.texto}</p>
  {/if}
</div>

<style>
  .excecoes {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .pergunta p,
  .resposta {
    margin: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
    margin-top: var(--espaco-2);
  }
  .botao-texto {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--destaque-texto);
    background: none;
    border: 0;
    text-decoration: underline;
    cursor: pointer;
  }
  .certo {
    color: var(--destaque-texto);
  }
  .quase {
    color: var(--aviso);
  }
  .par {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .lado {
    display: grid;
    gap: var(--espaco-1);
  }
</style>
