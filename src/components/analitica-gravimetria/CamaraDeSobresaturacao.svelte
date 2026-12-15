<script lang="ts">
  // ============================================================
  // CamaraDeSobresaturacao.svelte — cena 1 (âncora) do módulo 5 da Analítica.
  // Três controles (concentração dos reagentes Q, temperatura que fixa S, modo de adição) mudam a sobresaturação relativa
  // (Q − S)/S (Skoog et al., 8ª ed., Eq. 12.1, p. 319; controle experimental, p. 320; precipitação homogênea, p. 327).
  // O béquer mostra o resultado: muitas partículas minúsculas (coloide, atravessa o filtro) × poucas grandes (cristal, fica retido).
  // Valores de Q, S e fração do excesso são ESQUEMÁTICOS (src/data/analitica-gravimetria.json). Modelo: src/lib/analitica-gravimetria.ts.
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { MODOS, NIVEIS_Q, NIVEIS_S, fmt, particulasDoDesenho, ssrDoExperimento } from '../../lib/analitica-gravimetria';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let iQ = $state(2);
  let iS = $state(0);
  let iM = $state(0);

  const exp = $derived(ssrDoExperimento(NIVEIS_Q[iQ].id, NIVEIS_S[iS].id, MODOS[iM].id));
  const des = $derived(particulasDoDesenho(exp.ssr));
  const NOME: Record<string, string> = { cristalino: 'cristalino', transicao: 'de transição', coloidal: 'coloidal' };
  const EFEITO: Record<string, string> = {
    cristalino: 'poucos cristais grandes: sedimentam e ficam retidos no filtro',
    transicao: 'partículas de tamanho médio: filtração lenta, parte pode passar',
    coloidal: 'muitíssimas partículas minúsculas: turvam a solução e atravessam o filtro',
  };
  const ssrTxt = $derived(fmt(exp.ssr, exp.ssr < 10 ? 2 : 1));

  // posições fixas (gerador pseudoaleatório com semente): ao subir n, só se somam partículas
  function pontos(n: number) {
    let a = 123456789;
    const rnd = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return Array.from({ length: n }, () => ({ x: 22 + rnd() * 156, y: 66 + rnd() * 120 }));
  }
  const TODOS = pontos(120);
  const visiveis = $derived(TODOS.slice(0, des.n));
  const quadrado = (i: number) => (exp.regime === 'cristalino' ? true : exp.regime === 'coloidal' ? false : i % 2 === 0);

  // barra logarítmica da ssr
  const BX0 = 12;
  const BW = 336;
  const xb = (v: number) => BX0 + particulasDoDesenho(v).t * BW;
  const xCr = $derived(xb(1));
  const xCo = $derived(xb(10));
  const xMarca = $derived(BX0 + des.t * BW);

  const leitura = $derived(
    `Reagentes ${NIVEIS_Q[iQ].rotulo}, solução ${NIVEIS_S[iS].rotulo}, adição ${MODOS[iM].rotulo}: sobresaturação relativa de referência ${ssrTxt}. Regime ${NOME[exp.regime]}: ${EFEITO[exp.regime]}.`
  );
</script>

<section class="cam" data-area="solidos" aria-label="Câmara de sobresaturação: béquer e medidor">
  <div class="controles">
    <Passo rotulo="Reagentes (Q)" valor={NIVEIS_Q[iQ].rotulo} indice={iQ} total={NIVEIS_Q.length} aoMudar={(i) => (iQ = i)} />
    <Passo rotulo="Temperatura (S)" valor={NIVEIS_S[iS].rotulo} indice={iS} total={NIVEIS_S.length} aoMudar={(i) => (iS = i)} />
    <Passo rotulo="Adição" valor={MODOS[iM].rotulo} indice={iM} total={MODOS.length} aoMudar={(i) => (iM = i)} />
  </div>

  <svg viewBox="0 0 360 330" width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    <!-- béquer -->
    <path d="M 14 44 L 14 196 Q 14 206 24 206 L 176 206 Q 186 206 186 196 L 186 44" class="vidro" />
    <rect x="15" y="60" width="170" height="145" class="liquido" />
    <line x1="10" y1="44" x2="190" y2="44" class="vidro" />
    {#each visiveis as p, i (i)}
      {#if quadrado(i)}
        <rect x={p.x - des.raio} y={p.y - des.raio} width={des.raio * 2} height={des.raio * 2} class="cristal" transform={`rotate(${(i * 37) % 60} ${p.x} ${p.y})`} />
      {:else}
        <circle cx={p.x} cy={p.y} r={des.raio} class="coloide" />
      {/if}
    {/each}
    <text x="100" y="232" text-anchor="middle" class="rotulo">béquer ({des.n > 60 ? 'muitas' : des.n > 25 ? 'algumas' : 'poucas'} partículas)</text>

    <!-- filtro -->
    <path d="M 222 62 L 336 62 L 296 120 L 262 120 Z" class="vidro" />
    <line x1="262" y1="120" x2="296" y2="120" class="filtro" />
    {#if exp.regime === 'coloidal'}
      {#each [268, 279, 290] as x (x)}
        <circle cx={x} cy="108" r="1.6" class="coloide" />
        <line x1={x} y1="124" x2={x} y2="152" class="seta" />
        <circle cx={x} cy="158" r="1.6" class="coloide" />
      {/each}
    {:else}
      <rect x="266" y="110" width="10" height="10" class="cristal" />
      <rect x="280" y="112" width="8" height="8" class="cristal" />
    {/if}
    <text x="279" y="52" text-anchor="middle" class="rotulo">filtro</text>
    <text x="279" y="180" text-anchor="middle" class="rotulo">{exp.regime === 'coloidal' ? 'passa (turvo)' : exp.regime === 'cristalino' ? 'fica retido' : 'parte passa'}</text>

    <!-- medidor logarítmico -->
    <text x="12" y="262" class="rotulo">(Q − S)/S, escala logarítmica (valores esquemáticos)</text>
    <rect x={BX0} y="270" width={xCr - BX0} height="16" class="zona z1" />
    <rect x={xCr} y="270" width={xCo - xCr} height="16" class="zona z2" />
    <rect x={xCo} y="270" width={BX0 + BW - xCo} height="16" class="zona z3" />
    <text x={(BX0 + xCr) / 2} y="282" text-anchor="middle" class="zona-txt">cristal</text>
    <text x={(xCr + xCo) / 2} y="282" text-anchor="middle" class="zona-txt">meio</text>
    <text x={(xCo + BX0 + BW) / 2} y="282" text-anchor="middle" class="zona-txt">coloide</text>
    <path d={`M ${xMarca - 7} 304 L ${xMarca + 7} 304 L ${xMarca} 290 Z`} class="marca" />
    <text x={Math.min(Math.max(xMarca, 30), 330)} y="322" text-anchor="middle" class="valor">{ssrTxt}</text>
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
</section>

<style>
  .cam {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .fig {
    max-width: 30rem;
    height: auto;
    overflow: visible;
  }
  .vidro {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .liquido {
    fill: var(--area-suave);
  }
  .cristal {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 0.8;
  }
  .coloide {
    fill: var(--texto-secundario);
    fill-opacity: 0.75;
  }
  .filtro {
    stroke: var(--texto);
    stroke-width: 2;
    stroke-dasharray: 3 2;
  }
  .seta {
    stroke: var(--texto-secundario);
    stroke-width: 1;
    stroke-dasharray: 2 2;
  }
  .rotulo {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .zona {
    stroke: var(--texto);
    stroke-width: 1;
  }
  .z1 {
    fill: var(--area-suave);
  }
  .z2 {
    fill: var(--superficie);
    stroke-dasharray: 4 2;
  }
  .z3 {
    fill: var(--borda);
  }
  .zona-txt {
    font-size: 10px;
    fill: var(--texto);
  }
  .marca {
    fill: var(--destaque);
    stroke: var(--texto);
    stroke-width: 1;
  }
  .valor {
    font-size: 13px;
    font-weight: 700;
    fill: var(--texto);
  }
  .leitura {
    margin: 0;
    min-height: 4.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
</style>
