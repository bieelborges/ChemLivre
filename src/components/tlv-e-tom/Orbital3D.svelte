<script lang="ts">
  // ============================================================
  // Orbital3D.svelte — formas dos orbitais (atômicos e moleculares).
  // Duas versões, para o Gabriel comparar ("teste: SVG × 3D"):
  //  - SVG (leve, padrão): o CORTE do orbital no plano que contém os lóbulos;
  //  - 3D (Threlte): a superfície inteira; só é baixada ao escolher "3D".
  // As duas leem as MESMAS funções matemáticas (src/lib/tom-orbitais.ts):
  // nenhuma figura de terceiros.
  // ============================================================
  import { corte, caminhoSVG, orbital, ORBITAIS } from '../../lib/tom-orbitais';

  interface Props {
    tipo?: string;
    descricao: string;
  }
  let { tipo = 'p', descricao }: Props = $props();

  // svelte-ignore state_referenced_locally
  let atual = $state(orbital(tipo).id);
  let vista = $state<'svg' | '3d'>('svg');
  const o = $derived(orbital(atual));
  const c = $derived(corte(atual));

  // escala: o quadro vai de −100 a 100 (unidades do SVG), qualquer que seja o tamanho do orbital
  const escala = $derived(100 / c.L);
  const eixos = $derived(c.plano === 'xz' ? ['x', 'z'] : c.plano === 'xy' ? ['x', 'y'] : ['y', 'z']);

  const grupos = [
    { nome: 'Atômicos', ids: ['1s', '2s', '2px', '2py', '2pz', '3dz2', '3dx2-y2', '3dxy', '3dxz', '3dyz'] },
    { nome: 'Moleculares (eixo z)', ids: ['σ1s', 'σ*1s', 'σ2s', 'σ*2s', 'σ2p', 'σ*2p', 'π2p', 'π*2p'] },
  ];

  // O 3D (Three.js + Threlte) só é baixado quando o aluno escolhe "3D".
  let carregar3D = $state<Promise<typeof import('./Orbital3DVisor.svelte')> | null>(null);
  function verEm(v: 'svg' | '3d') {
    vista = v;
    if (v === '3d' && !carregar3D) carregar3D = import('./Orbital3DVisor.svelte');
  }
</script>

<section class="orbital cartao" aria-labelledby="titulo-orbital">
  <header class="topo">
    <h3 id="titulo-orbital">Formas dos orbitais</h3>
    <div class="pilulas" role="group" aria-label="Versão (teste: SVG × 3D)">
      <span class="rotulo">Teste:</span>
      <button type="button" class="pilula" aria-pressed={vista === 'svg'} onclick={() => verEm('svg')}>Corte (SVG)</button>
      <button type="button" class="pilula" aria-pressed={vista === '3d'} onclick={() => verEm('3d')}>3D</button>
    </div>
  </header>

  {#each grupos as g}
    <div class="grupo" role="group" aria-label={`Orbitais ${g.nome.toLowerCase()}`}>
      <span class="rotulo">{g.nome}</span>
      <div class="pilulas">
        {#each g.ids as x}
          <button type="button" class="pilula mono" aria-pressed={atual === x} onclick={() => (atual = x)}>{ORBITAIS[x].nome}</button>
        {/each}
      </div>
    </div>
  {/each}

  <div class="palco">
    {#if vista === 'svg'}
      <svg viewBox="-112 -112 224 224" role="img" aria-label={`${descricao} Orbital ${o.nome}, corte no plano ${c.plano}. ${o.nos}`}>
        <!-- eixos do plano do corte -->
        <line x1="-105" y1="0" x2="105" y2="0" class="eixo" />
        <line x1="0" y1="105" x2="0" y2="-105" class="eixo" />
        <text x="104" y="-4" class="texto-eixo" text-anchor="end">{eixos[0]}</text>
        <text x="4" y="-98" class="texto-eixo">{eixos[1]}</text>
        <!-- as duas fases (evenodd: uma casca, como no 2s, vira anel) -->
        {#each c.fases as f}
          <path d={caminhoSVG(f, escala)} class={f.sinal > 0 ? 'fase-mais' : 'fase-menos'} fill-rule="evenodd" />
        {/each}
        {#each c.nucleos as [u, v]}
          <circle cx={u * escala} cy={-v * escala} r="2.6" class="nucleo" />
        {/each}
        {#each c.marcas as mk}
          <text x={mk.u * escala} y={-mk.v * escala} class="sinal" text-anchor="middle" dominant-baseline="central">{mk.sinal > 0 ? '+' : '−'}</text>
        {/each}
      </svg>
    {:else if carregar3D}
      {#await carregar3D}
        <p class="legenda" role="status">Carregando o 3D…</p>
      {:then mod}
        <mod.default tipo={atual} descricao={`${descricao} Orbital ${o.nome} em 3D. ${o.nos} Arraste para girar.`} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho. Use o corte (SVG).</p>
      {/await}
    {/if}
  </div>

  <p><strong class="mono">{o.nome}</strong> · {o.nos}</p>
  <p class="legenda">
    {vista === 'svg' ? `Corte no plano ${c.plano}. ` : 'Arraste para girar; role ou belisque para aproximar. '}
    Azul (+) e cinza (−) são o SINAL de ψ (a fase), não carga elétrica. Superfície em que |ψ| vale uma fração fixa do seu máximo (4% a 25%, conforme o orbital; não é a região de 90% de probabilidade), de funções hidrogenoides (Z = 1);
    nos orbitais moleculares a distância entre os núcleos foi escolhida para o desenho: forma qualitativa, não cálculo da molécula real.
  </p>
</section>

<style>
  .orbital {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .grupo {
    display: grid;
    gap: var(--espaco-1);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
    font-weight: 600;
  }
  .palco {
    width: 100%;
    max-width: 480px;
    aspect-ratio: 1;
    margin-inline: auto;
  }
  .palco svg {
    width: 100%;
    height: 100%;
  }
  .eixo {
    stroke: var(--borda);
    stroke-width: 0.8;
  }
  .texto-eixo {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 9px;
  }
  .fase-mais {
    fill: var(--destaque);
    fill-opacity: 0.35;
    stroke: var(--destaque);
    stroke-width: 1.2;
  }
  .fase-menos {
    fill: var(--texto-secundario);
    fill-opacity: 0.25;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 3 2;
  }
  .nucleo {
    fill: var(--texto);
  }
  .sinal {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 14px;
    font-weight: 700;
  }
  p {
    margin: 0;
  }
</style>
