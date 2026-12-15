<script lang="ts">
  // ============================================================
  // TransdutoresFotons.svelte — cena 5 do M13: PMT (cascata de dinodos, varredura ponto a ponto) × arranjo de fotodiodos/CCD (espectro inteiro de uma vez).
  //   PMT: nove dinodos, cada um 90 V acima do anterior, 10⁶ a 10⁷ elétrons por fóton (Inst5, p. 162–163, Fig. 7-29); luz forte estraga o fotocátodo (p. 163).
  //   Arranjo: 64 a 4096 fotodiodos, 1024 o mais usado (p. 164); acumula o espectro todo simultaneamente (p. 165, Fig. 7-31); não iguala a PMT em sensibilidade,
  //   faixa dinâmica e S/R (p. 165); CCD/CID são bidimensionais (p. 166). δ (elétrons por impacto) e tempos: exemplo NOSSO.
  // Interação: passos de δ, de dinodo e de nº de pontos; sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';
  import { DADOS, cientifico, fmt, ganhoDaPMT, potencialDoDinodo, tempoDeEspectro, ganhoSRMulticanal } from '../../lib/instrumental-sinais-optica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const T = DADOS.transdutores;
  const N = T.pmt.n_dinodos;
  const DELTAS = T.pmt.deltas_exemplo;
  let iD = $state(1);
  let k = $state(N);
  let iP = $state(2);
  const delta = $derived(DELTAS[iD]);
  const eletrons = $derived(ganhoDaPMT(k, delta));
  const total = $derived(ganhoDaPMT(N, delta));
  const dentroDaFaixa = $derived(total >= T.pmt.ganho_minimo && total <= T.pmt.ganho_maximo * 1.05);
  const pontos = $derived(T.pontos_opcoes[iP]);
  const tPonto = 0.5;
  const tSeq = $derived(tempoDeEspectro(pontos, tPonto, 'sequencial'));
  const tPar = $derived(tempoDeEspectro(pontos, tPonto, 'paralelo'));

  // cascata: raio do círculo ∝ log do nº de elétrons
  const W = 330, H = 150, XA = 30, XB = 300;
  const px = (j: number) => XA + ((XB - XA) * j) / (N + 1);
  const py = (j: number) => (j % 2 === 0 ? 100 : 44);
  const raio = (j: number) => 2.5 + (6.5 * Math.log10(ganhoDaPMT(j, delta))) / Math.log10(T.pmt.ganho_maximo * 1.5);
  // arranjo: barras lado a lado (desenha até 32 elementos)
  const NB = 32;
  const xb = escala(0, NB, 30, 300);
  const alturaBarra = (j: number) => 14 + 22 * Math.exp(-((j - 11) ** 2) / 30) + 10 * Math.exp(-((j - 24) ** 2) / 12);
  const leitura = $derived(
    `PMT com ${N} dinodos e ${fmt(delta, 0)} elétrons por impacto: depois do dinodo ${k}, ${cientifico(eletrons, 1)} elétrons por fóton, com o dinodo a ${potencialDoDinodo(k)} V do cátodo. No fim: ${cientifico(total, 1)}${dentroDaFaixa ? ', dentro da faixa de 10⁶ a 10⁷ do livro' : ', fora da faixa de 10⁶ a 10⁷ do livro (δ pequeno demais)'}. Registrar ${pontos} comprimentos de onda com ${fmt(tPonto, 1)} s cada: a PMT varre um por vez e leva ${fmt(tSeq, 0)} s; o arranjo expõe tudo junto e leva ${fmt(tPar, 1)} s. Em teoria, com o mesmo tempo total, o multicanal ganha √${pontos} = ${fmt(ganhoSRMulticanal(pontos), 0)} vezes em S/R (dedução nossa); na prática o livro avisa que os arranjos de fotodiodos são menos sensíveis que a PMT.`
  );
</script>

<section class="painel" data-area="elementos" aria-label="Detectores de fótons: tubo fotomultiplicador e arranjo multicanal" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Elétrons por impacto (δ)" valor={`${fmt(delta, 0)}`} indice={iD} total={DELTAS.length} aoMudar={(i) => (iD = i)} />
    <Passo rotulo="Dinodo em destaque" valor={`${k} de ${N}`} indice={k - 1} total={N} aoMudar={(i) => (k = i + 1)} />
    <Passo rotulo="Pontos do espectro" valor={`${pontos}`} indice={iP} total={T.pontos_opcoes.length} aoMudar={(i) => (iP = i)} />
  </div>
  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Tubo fotomultiplicador: um fóton arranca um elétron do fotocátodo e a cascata de ${N} dinodos o multiplica. Depois do dinodo ${k}, ${cientifico(eletrons, 1)} elétrons por fóton.`}>
        <path d={`M${XA - 18},18 L${XA},${py(0) - 2}`} class="foton" /><text x={XA - 18} y="14" class="t">fóton</text>
        <rect x={XA - 5} y="96" width="10" height="10" class="cat" /><text x={XA + 4} y="124" text-anchor="middle" class="t">cátodo</text>
        {#each Array.from({ length: N }, (_, j) => j + 1) as j (j)}
          <path d={`M${px(j - 1)},${py(j - 1)} L${px(j)},${py(j)}`} class="el" />
          <circle cx={px(j)} cy={py(j)} r={raio(j)} class={j === k ? 'din sel' : 'din'} />
        {/each}
        <path d={`M${px(N)},${py(N)} L${px(N + 1)},${py(N + 1)}`} class="el" />
        <rect x={px(N + 1) - 5} y={py(N + 1) - 5} width="10" height="10" class="cat" /><text x={px(N + 1)} y={py(N + 1) + 22} text-anchor="middle" class="t">ânodo</text>
        <text x={px(k)} y={py(k) + (py(k) < 70 ? -12 : 20)} text-anchor="middle" class="t forte">{k}: {cientifico(eletrons, 1)}</text>
      </svg>
      <figcaption>PMT: cada impacto libera vários elétrons; o raio cresce em escala logarítmica.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Arranjo de fotodiodos: uma fileira de elementos lado a lado, cada um medindo um comprimento de onda ao mesmo tempo. Um arranjo comercial tem de ${T.pda.elementos_minimo} a ${T.pda.elementos_maximo} elementos; aqui se desenham ${NB}.`}>
        <line x1="30" x2="300" y1="120" y2="120" class="eixo" />
        {#each Array.from({ length: NB }, (_, j) => j) as j (j)}
          <rect x={xb(j) + 0.8} y={120 - alturaBarra(j)} width={(270 / NB) - 1.6} height={alturaBarra(j)} class="barra" />
        {/each}
        <text x="30" y="140" class="t">λ curto</text><text x="300" y="140" text-anchor="end" class="t">λ longo</text>
        <text x="165" y="16" text-anchor="middle" class="t">{T.pda.elementos_comum} elementos é o mais usado; aqui, {NB}</text>
      </svg>
      <figcaption>Arranjo: cada elemento lê um comprimento de onda ao mesmo tempo.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-2); }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .forte { font-weight: 700; }
  .foton { stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 3 2; fill: none; }
  .el { stroke: var(--texto-secundario); stroke-width: 1.2; fill: none; }
  .cat { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.2; }
  .din { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .din.sel { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .barra { fill: var(--area); }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
