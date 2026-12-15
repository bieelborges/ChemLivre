<script lang="ts">
  // ============================================================
  // SaltoProtonicoECelulaCA.svelte — cena 2 do M11: λ° dos íons (H⁺ e OH⁻ anômalos), salto de próton (Grotthuss) e célula em corrente alternada.
  // Fontes: Atkins-FQ8, Tab. 21.5 (p. 763 e 1019); mecanismo de Grotthuss, p. 766; G = κA/l (Eq. 21.27, p. 762); Skoog-Inst5, p. 69 (Fig. 3-10a: fonte ca na célula condutimétrica).
  // A RAZÃO da corrente alternada (evitar eletrólise e acúmulo de íons nos eletrodos) é interpretação nossa, apoiada na polarização de concentração (Inst5, p. 520–521).
  // Interação: tocar numa barra compara com o Na⁺; passos movem o próton e escolhem l e A; dois botões trocam CC e CA. Sem animação (respeita prefers-reduced-motion).
  // Props: descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { IONS, condutividadeSolucao, constanteDeCelula, fmt, lambda0 } from '../../lib/instrumental-condutimetria-coulometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();

  const ordenados = [...IONS].sort((a, b) => b.lambda0 - a.lambda0);
  const maximo = ordenados[0].lambda0;
  let escolhido = $state('H');
  const ionEsc = $derived(IONS.find((i) => i.id === escolhido)!);
  const razao = $derived(ionEsc.lambda0 / lambda0('Na'));

  let pos = $state(0);
  const N_AGUAS = 5;
  const PASSOS_L = [0.5, 1, 2];
  const PASSOS_A = [0.5, 1, 2];
  let iL = $state(1);
  let iA = $state(1);
  const K = $derived(constanteDeCelula(PASSOS_L[iL], PASSOS_A[iA]));
  const medida = $derived(condutividadeSolucao([{ cMolL: 0.01, lambda0: lambda0('Na') }, { cMolL: 0.01, lambda0: lambda0('Cl') }], K));
  let corrente = $state<'ca' | 'cc'>('ca');
</script>

<section class="painel" data-area="redox" aria-label="Condutividade iônica, salto de próton e célula em corrente alternada" aria-describedby={`${uid}-d`}>
  <ul class="barras" aria-label="Condutividade molar iônica limite, em S cm² por mol, a 25 °C">
    {#each ordenados as i (i.id)}
      <li>
        <button type="button" class="linha" aria-pressed={escolhido === i.id} onclick={() => (escolhido = i.id)} aria-label={`${i.rotulo}: ${fmt(i.lambda0, 1)}${i.grotthuss ? ', mecanismo de salto de próton' : ''}`}>
          <span class="nome">{i.rotulo}</span>
          <span class="trilho"><span class="barra" class:salto={i.grotthuss} style={`width:${(100 * i.lambda0) / maximo}%`}></span></span>
          <span class="valor">{fmt(i.lambda0, 1)}{i.grotthuss ? ' (salto)' : ''}</span>
        </button>
      </li>
    {/each}
  </ul>
  <p class="leitura" aria-live="polite">{ionEsc.rotulo}: λ° = {fmt(ionEsc.lambda0, 1)} S cm²/mol, {fmt(razao, 1)} vez(es) o do Na⁺ (50,1).{ionEsc.grotthuss ? ' A carga anda por salto entre moléculas de água.' : ''}</p>

  <div class="bloco">
    <Passo rotulo="Próton extra" valor={`molécula ${pos + 1} de ${N_AGUAS}`} indice={pos} total={N_AGUAS} aoMudar={(i) => (pos = i)} />
    <svg viewBox="0 0 320 70" role="img" aria-label={`Cinco moléculas de água em fila ligadas por pontes de hidrogênio; o próton extra, que forma o H₃O⁺, está na molécula ${pos + 1}. Ao mudar de molécula, a carga positiva avança sem que as moléculas se desloquem.`} class="grot">
      {#each Array.from({ length: N_AGUAS }, (_, k) => k) as k (k)}
        {#if k < N_AGUAS - 1}<line x1={32 + k * 64 + 20} x2={32 + (k + 1) * 64 - 20} y1="35" y2="35" class="ponte" />{/if}
        <circle cx={32 + k * 64} cy="35" r="18" class="o" class:carregada={k === pos} />
        <text x={32 + k * 64} y="40" text-anchor="middle" class="t" class:forte={k === pos}>{k === pos ? 'H₃O⁺' : 'H₂O'}</text>
      {/each}
    </svg>
    <p class="nota">Pelo mecanismo de Grotthuss a carga anda por rearranjo rápido de ligações num grupo de moléculas, sem um próton viajando sozinho; o livro diz que o mecanismo exato ainda é muito discutido (Atkins-FQ8, p. 766).</p>
  </div>

  <div class="bloco">
    <div class="escolha" role="group" aria-label="Tipo de corrente na célula">
      <button type="button" class="botao botao-secundario opcao" aria-pressed={corrente === 'cc'} onclick={() => (corrente = 'cc')}>Corrente contínua</button>
      <button type="button" class="botao botao-secundario opcao" aria-pressed={corrente === 'ca'} onclick={() => (corrente = 'ca')}>Corrente alternada</button>
    </div>
    <svg viewBox="0 0 320 130" role="img" aria-label={corrente === 'cc'
      ? 'Célula com dois eletrodos: com corrente contínua os cátions se acumulam junto ao eletrodo negativo e os ânions junto ao positivo, e a eletrólise forma bolhas nos eletrodos.'
      : 'Célula com dois eletrodos: com corrente alternada a polaridade troca o tempo todo, os íons vão e voltam e ficam espalhados na solução, sem acúmulo nem eletrólise.'}>
      <rect x="40" y="14" width="240" height="96" class="sol" />
      <rect x="28" y="10" width="12" height="104" class="el" />
      <rect x="280" y="10" width="12" height="104" class="el" />
      <text x="34" y="128" text-anchor="middle" class="t">{corrente === 'cc' ? '−' : '±'}</text>
      <text x="286" y="128" text-anchor="middle" class="t">{corrente === 'cc' ? '+' : '±'}</text>
      {#each [0, 1, 2, 3, 4, 5] as k (k)}
        {@const xc = corrente === 'cc' ? 50 + (k % 2) * 14 : 70 + k * 18}
        {@const xa = corrente === 'cc' ? 270 - (k % 2) * 14 : 80 + k * 30}
        <circle cx={xc} cy={26 + Math.floor(k) * 14} r="5.5" class="cat" />
        <rect x={xa - 5.5} y={32 + k * 14 - 5.5} width="11" height="11" class="ani" />
      {/each}
      {#if corrente === 'cc'}
        <circle cx="34" cy="50" r="3" class="bolha" /><circle cx="286" cy="76" r="3" class="bolha" />
        <line x1="120" x2="200" y1="62" y2="62" class="seta" />
      {:else}
        <line x1="120" x2="200" y1="55" y2="55" class="seta" /><line x1="200" x2="120" y1="70" y2="70" class="seta" />
      {/if}
    </svg>
    <p class="nota">{corrente === 'cc'
      ? 'Em corrente contínua os íons se acumulam nos eletrodos e a eletrólise muda a solução: a leitura deriva.'
      : 'O circuito do livro alimenta a célula com fonte alternada, retifica e filtra o sinal (Inst5, p. 69). Evitar eletrólise e acúmulo nos eletrodos é a razão usual (interpretação nossa).'}</p>
  </div>

  <div class="bloco">
    <Passo rotulo="Distância l" valor={`${fmt(PASSOS_L[iL], 1)} cm`} indice={iL} total={PASSOS_L.length} aoMudar={(i) => (iL = i)} />
    <Passo rotulo="Área A" valor={`${fmt(PASSOS_A[iA], 1)} cm²`} indice={iA} total={PASSOS_A.length} aoMudar={(i) => (iA = i)} />
    <p class="leitura" aria-live="polite">K da célula = l/A = {fmt(K, 2)} cm⁻¹. Para NaCl 0,0100 M, κ = {fmt(medida.kappa_mS_cm, 4)} mS/cm e a célula mede G = κ/K = {fmt(medida.G_mS, 3)} mS. O aparelho lê G; K converte em κ.</p>
  </div>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .barras { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
  .linha { display: grid; grid-template-columns: 4.6rem minmax(0, 1fr) 6.2rem; align-items: center; gap: var(--espaco-2); width: 100%; min-height: var(--altura-toque); padding: 0 var(--espaco-2); background: transparent; border: 1px solid transparent; border-radius: 6px; color: var(--texto); cursor: pointer; font: inherit; text-align: left; }
  .linha[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); }
  .nome { font-size: var(--tamanho-rotulo); }
  .trilho { height: 14px; background: var(--superficie); border: 1px solid var(--borda); border-radius: 3px; overflow: hidden; }
  .barra { display: block; height: 100%; background: var(--area); }
  .barra.salto { background: repeating-linear-gradient(135deg, var(--area) 0 6px, var(--area-suave) 6px 10px); outline: 2px solid var(--area); outline-offset: -2px; }
  .valor { font-family: var(--fonte-mono); font-size: var(--tamanho-rotulo); }
  .bloco { display: grid; gap: var(--espaco-2); max-width: 36rem; min-width: 0; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  svg { display: block; width: 100%; height: auto; }
  .o { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .o.carregada { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .ponte { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .t { font-size: 12px; fill: var(--texto); }
  .t.forte { font-weight: 700; }
  .sol { fill: var(--superficie); stroke: var(--borda); }
  .el { fill: var(--texto-secundario); }
  .cat { fill: var(--area); }
  .ani { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .bolha { fill: none; stroke: var(--texto); stroke-width: 1.5; }
  .seta { stroke: var(--texto); stroke-width: 2; stroke-dasharray: 5 3; }
  .leitura { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
