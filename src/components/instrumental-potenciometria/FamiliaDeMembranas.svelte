<script lang="ts">
  // ============================================================
  // FamiliaDeMembranas.svelte — cena 4 do M10: cristal de LaF₃, membrana líquida (valinomicina e trocador de Ca²⁺), sonda de gás e ISFET.
  // Fonte: Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed., Seções 23C-5 a 23E-1, p. 536–541 (texto de cada membrana em
  // src/data/instrumental-potenciometria.json, "membranas"). Os desenhos são esquemas NOSSOS, sem escala. Props: descricao (obrigatório)
  // ============================================================
  import { MEMBRANAS } from '../../lib/instrumental-potenciometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  let id = $state('lafs');
  const m = $derived(MEMBRANAS.find((x) => x.id === id)!);
  const CURTO: Record<string, string> = { lafs: 'LaF₃ (F⁻)', valinomicina: 'Valinomicina (K⁺)', calcio: 'Trocador (Ca²⁺)', gas: 'Sonda de CO₂', isfet: 'ISFET' };
  const ALT: Record<string, string> = {
    lafs: 'Esquema: uma grade de pontos representa o cristal de LaF₃ dopado, com um lugar vazio desenhado; a face do cristal troca F⁻ com a solução.',
    valinomicina: 'Esquema: um anel (valinomicina) abraça um íon K⁺ no centro; um íon Na⁺ fica de fora: a membrana responde 10⁴ vezes mais ao K⁺.',
    calcio: 'Esquema: dois ânions dialquilfosfato seguram um íon Ca²⁺ entre eles.',
    gas: 'Esquema: moléculas de CO₂ atravessam uma membrana com poros e mudam o pH de um filme de solução, lido por um eletrodo de vidro interno.',
    isfet: 'Esquema: a solução toca a porta de nitreto de silício; os H⁺ adsorvidos mudam a corrente do canal do transistor.',
  };
</script>

<section class="fam" data-area="redox" aria-label="Tipos de membrana íon-seletiva">
  <div class="escolha" role="group" aria-label={descricao}>
    {#each MEMBRANAS as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={id === x.id} onclick={() => (id = x.id)}>{CURTO[x.id]}</button>
    {/each}
  </div>
  <svg viewBox="0 0 320 130" width="100%" height="130" role="img" aria-label={ALT[id]} preserveAspectRatio="xMidYMid meet">
    {#if id === 'lafs'}
      <rect x="20" y="10" width="80" height="110" class="agua" /><text x="60" y="68" text-anchor="middle" class="rot">solução</text>
      {#each [0, 1, 2, 3] as c (c)}{#each [0, 1, 2, 3, 4] as l (l)}
        {#if !(c === 1 && l === 2) && !(c === 2 && l === 2)}<circle cx={130 + c * 26} cy={22 + l * 22} r="7" class="rede" />{:else}<rect x={124 + c * 26} y={16 + l * 22} width="12" height="12" class="vaga" />{/if}
      {/each}{/each}
      <path d="M 100 66 H 150 M 150 66 L 156 62 M 150 66 L 156 70" class="seta" /><text x="102" y="58" class="rot">F⁻</text>
      <text x="240" y="64" class="rot">cristal</text><text x="240" y="80" class="rot pequeno">dopado (EuF₂)</text>
    {:else if id === 'valinomicina'}
      <rect x="20" y="10" width="80" height="110" class="agua" /><text x="60" y="68" text-anchor="middle" class="rot">solução</text>
      <rect x="120" y="10" width="110" height="110" class="mem" />
      <circle cx="175" cy="65" r="26" class="anel" /><circle cx="175" cy="65" r="9" class="ion-a" /><text x="175" y="69" text-anchor="middle" class="in-ion">K⁺</text>
      <rect x="236" y="48" width="24" height="24" class="ion-b" /><text x="248" y="64" text-anchor="middle" class="rot">Na⁺</text>
      <path d="M 236 82 L 262 108 M 262 82 L 236 108" class="x" />
      <text x="124" y="26" class="rot">membrana líquida</text>
    {:else if id === 'calcio'}
      <rect x="20" y="10" width="80" height="110" class="agua" /><text x="60" y="68" text-anchor="middle" class="rot">solução</text>
      <rect x="120" y="10" width="110" height="110" class="mem" />
      <circle cx="175" cy="65" r="11" class="ion-a" /><text x="175" y="69" text-anchor="middle" class="in-ion">Ca²⁺</text>
      <rect x="130" y="52" width="28" height="26" class="fosf" /><text x="144" y="69" text-anchor="middle" class="rot">PO₂⁻</text>
      <rect x="192" y="52" width="28" height="26" class="fosf" /><text x="206" y="69" text-anchor="middle" class="rot">PO₂⁻</text>
      <text x="124" y="26" class="rot">trocador líquido</text>
    {:else if id === 'gas'}
      <rect x="10" y="10" width="90" height="110" class="agua" /><text x="55" y="26" text-anchor="middle" class="rot">amostra</text>
      {#each [0, 1, 2] as k (k)}<circle cx={30 + k * 22} cy={60 + (k % 2) * 28} r="7" class="ion-a" />{/each}
      <line x1="120" x2="120" y1="10" y2="120" class="poro" /><text x="124" y="26" class="rot pequeno">membrana</text>
      <rect x="130" y="40" width="40" height="60" class="agua fino" /><text x="150" y="112" text-anchor="middle" class="rot pequeno">filme</text>
      <path d="M 100 65 H 160 M 160 65 L 154 61 M 160 65 L 154 69" class="seta" />
      <rect x="190" y="30" width="50" height="80" class="vid" /><text x="215" y="74" text-anchor="middle" class="rot">vidro</text><text x="215" y="90" text-anchor="middle" class="rot">pH</text>
      <text x="250" y="68" class="rot">CO₂ → H⁺</text>
    {:else}
      <rect x="20" y="8" width="280" height="38" class="agua" /><text x="160" y="32" text-anchor="middle" class="rot">solução (H⁺) e referência</text>
      <rect x="110" y="46" width="100" height="16" class="porta" /><text x="160" y="58" text-anchor="middle" class="in-ion">Si₃N₄</text>
      <rect x="40" y="62" width="240" height="24" class="canal" /><text x="160" y="78" text-anchor="middle" class="rot">canal</text>
      <path d="M 60 104 H 260 M 260 104 L 254 100 M 260 104 L 254 108" class="seta" /><text x="160" y="124" text-anchor="middle" class="rot">corrente do canal muda</text>
    {/if}
  </svg>
  <dl class="ficha" aria-live="polite">
    <dt>Como reconhece</dt><dd>{m.mecanismo}</dd>
    <dt>Faixa</dt><dd>{m.faixa}</dd>
    <dt>Interferência</dt><dd>{m.interferencia}</dd>
  </dl>
  <p class="rodape">{m.fonte}. Esquemas nossos, sem escala{id === 'lafs' ? '; vacâncias aniônicas por dopagem com Eu²⁺ segundo Frant & Ross (1966) e Chemistry LibreTexts' : ''}.</p>
</section>

<style>
  .fam { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  svg { display: block; max-width: 100%; }
  .agua { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .agua.fino { stroke-dasharray: 3 3; }
  .mem { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .rede { fill: var(--area); }
  .vaga { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-dasharray: 3 2; }
  .anel { fill: none; stroke: var(--texto); stroke-width: 3; }
  .ion-a { fill: var(--area); }
  .ion-b { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .in-ion { font-size: 12px; font-weight: 700; fill: var(--superficie); }
  .fosf { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .x { stroke: var(--texto); stroke-width: 3; }
  .seta { fill: none; stroke: var(--texto); stroke-width: 2; }
  .poro { stroke: var(--texto); stroke-width: 3; stroke-dasharray: 8 6; }
  .vid { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .porta { fill: var(--area); }
  .canal { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .rot { font-size: 12px; fill: var(--texto); }
  .rot.pequeno { fill: var(--texto-secundario); }
  .ficha { margin: 0; display: grid; gap: 0.25rem; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); min-height: 11em; }
  .ficha dt { font-weight: 700; color: var(--texto); }
  .ficha dd { margin: 0 0 0.4rem; color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
