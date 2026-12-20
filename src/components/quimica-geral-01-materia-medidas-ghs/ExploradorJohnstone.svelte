<script lang="ts">
  // ExploradorJohnstone.svelte — âncora do módulo 1 de Química Geral: o mesmo sistema nos três níveis (Johnstone).
  // Dados: src/data/quimica-geral-01-materia-medidas-ghs.json (Russell, vol. 1, Seção 1.3, p. 22–28). Desenho esquemático, fora de escala.
  import { SISTEMAS, gerarParticulas, type EspecieParticulas } from '../../lib/quimica-geral-01-materia-medidas-ghs';
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';

  let { descricao }: { descricao: string } = $props();
  const NIVEIS = [
    { id: 'macro', rotulo: 'Macroscópico' },
    { id: 'sub', rotulo: 'Submicroscópico' },
    { id: 'simb', rotulo: 'Simbólico' },
  ] as const;
  const FORMA: Record<string, { r: number; rotulo: string }> = {
    H2O: { r: 5, rotulo: '' }, 'Na+': { r: 8, rotulo: 'Na⁺' }, 'Cl-': { r: 9, rotulo: 'Cl⁻' }, Cu: { r: 8, rotulo: 'Cu' }, Zn: { r: 8, rotulo: 'Zn' },
    SiO2: { r: 8, rotulo: 'SiO₂' }, N2: { r: 7, rotulo: 'N₂' }, O2: { r: 7, rotulo: 'O₂' },
  };
  const L = 300, A = 170;
  let idSistema = $state('agua-pura');
  let nivel = $state<'macro' | 'sub' | 'simb'>('macro');
  const s = $derived(SISTEMAS.find((x) => x.id === idSistema)!);
  const pontos = $derived(gerarParticulas(s.particulas as EspecieParticulas[], L, A));
  const classe = $derived((dados.classificacoes as Record<string, string>)[s.classificacao]);
  const especiesUsadas = $derived([...new Set(pontos.map((p) => p.especie))]);
  const texto = $derived(nivel === 'macro' ? s.macroscopico : nivel === 'sub' ? s.submicroscopico : s.simbolico);
  const nFases = $derived(s.fases);
</script>

<section class="expl" data-area="solidos" aria-label="Mesmo sistema em três níveis de descrição">
  <div class="botoes" role="group" aria-label="Sistema">
    {#each SISTEMAS as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={idSistema === x.id} onclick={() => (idSistema = x.id)}>{x.nome}</button>
    {/each}
  </div>
  <div class="botoes" role="group" aria-label="Nível de descrição">
    {#each NIVEIS as n (n.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={nivel === n.id} onclick={() => (nivel = n.id)}>{n.rotulo}</button>
    {/each}
  </div>

  <svg viewBox="0 0 {L} {A}" width="100%" role="img" aria-label={`${s.nome}, nível ${NIVEIS.find((n) => n.id === nivel)!.rotulo}: ${texto}`} class="fig">
    <rect x="1" y="1" width={L - 2} height={A - 2} rx="8" class="frasco" />
    {#if nivel === 'macro'}
      {#if s.id === 'suspensao-areia'}
        <rect x="2" y={A * 0.7} width={L - 4} height={A * 0.3 - 2} class="solido" />
        <rect x="2" y="30" width={L - 4} height={A * 0.7 - 30} class="liquido" />
      {:else if s.id === 'gelo-agua'}
        <rect x="2" y="50" width={L - 4} height={A - 52} class="liquido" />
        <rect x="70" y="40" width="50" height="34" rx="4" class="solido" /><rect x="150" y="46" width="44" height="30" rx="4" class="solido" />
      {:else if s.id === 'latao'}
        <rect x="60" y="50" width="180" height="70" rx="4" class="metal" />
      {:else if s.id === 'ar-n2-o2'}
        <rect x="2" y="2" width={L - 4} height={A - 4} rx="8" class="gas" />
      {:else}
        <rect x="2" y="30" width={L - 4} height={A - 32} class="liquido" />
      {/if}
    {:else if nivel === 'sub'}
      {#each pontos as p, i (i)}
        {@const f = FORMA[p.especie]}
        <circle cx={p.x} cy={p.y} r={f.r} class="sp sp-{p.especie.replace(/[^A-Za-z0-9]/g, '')}" />
        {#if f.rotulo}<text x={p.x} y={p.y + 3} text-anchor="middle" class="at">{f.rotulo}</text>{/if}
      {/each}
    {:else}
      <text x={L / 2} y={A / 2 + 6} text-anchor="middle" class="simb">{s.simbolico}</text>
    {/if}
  </svg>

  <p class="leitura" aria-live="polite">{texto}</p>
  <dl class="ficha">
    <div><dt>Fases</dt><dd>{nFases}</dd></div>
    <div><dt>Componentes</dt><dd>{s.componentes}</dd></div>
    <div><dt>Classificação</dt><dd>{classe}</dd></div>
  </dl>
  {#if nivel === 'sub' && especiesUsadas.includes('H2O')}<p class="nota">Círculos pequenos sem letra: moléculas de H₂O.</p>{/if}
</section>

<style>
  .expl { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .fig { max-width: 30rem; height: auto; }
  .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .liquido { fill: var(--area-suave); }
  .solido { fill: var(--texto-secundario); fill-opacity: 0.35; stroke: var(--texto); stroke-width: 1; }
  .metal { fill: var(--texto-secundario); fill-opacity: 0.5; stroke: var(--texto); stroke-width: 1.5; }
  .gas { fill: var(--area-suave); fill-opacity: 0.4; }
  .sp { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.2; }
  .sp-H2O { fill: var(--area-suave); stroke: var(--area); }
  .sp-Cu, .sp-SiO2 { fill: var(--area-suave); }
  .at { font-size: 7px; font-weight: 700; fill: var(--texto); }
  .simb { font-size: 22px; font-weight: 600; fill: var(--texto); }
  .leitura { margin: 0; min-height: 3em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .ficha { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; }
  .ficha div { display: grid; gap: 2px; }
  .ficha dt { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .ficha dd { margin: 0; font-weight: 600; }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
