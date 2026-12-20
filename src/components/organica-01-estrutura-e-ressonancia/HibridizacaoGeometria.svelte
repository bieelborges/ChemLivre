<script lang="ts">
  // Cena 1: metano, eteno e etino — geometria, comprimento e força da ligação (Tab. 1.2, p. 19).
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { inferirHibridizacao } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const MOL = [
    { id: 'metano', nome: 'Metano', n: 4, pi: 0, ch: 0 },
    { id: 'eteno', nome: 'Eteno', n: 3, pi: 1, ch: 1 },
    { id: 'etino', nome: 'Etino', n: 2, pi: 2, ch: 2 },
  ];
  let i = $state(0);
  const m = $derived(MOL[i]);
  const ref = $derived(dados.hibridizacoes_referencia.find((x) => x.id === m.id)!);
  const ch = $derived(dados.ligacoes_CH_por_hibridizacao[m.ch]);
  const h = $derived(inferirHibridizacao(m.n, m.pi));
  const fmt = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
  // desenho esquemático (um plano): braços do carbono central, com o ângulo ideal entre eles
  const ang = $derived(m.id === 'metano' ? 109.5 : m.id === 'eteno' ? 120 : 180);
  const pos = (graus: number, rotulo: string) => ({ x: 150 + 80 * Math.cos((graus * Math.PI) / 180), y: 80 - 60 * Math.sin((graus * Math.PI) / 180), rotulo });
  const pontas = $derived(
    m.id === 'metano' ? [pos(35.25, 'H'), pos(144.75, 'H'), pos(240, 'H'), pos(300, 'H')]
    : m.id === 'eteno' ? [pos(30, 'H'), pos(150, 'H'), pos(270, 'C')]
    : [pos(0, 'C'), pos(180, 'H')]
  );
  const barra = (x: number, max: number) => Math.round((x / max) * 100);
</script>

<section class="hib" data-area="estrutura" aria-label="Hibridização e geometria">
  <div class="grupo" role="group" aria-label="Molécula">
    {#each MOL as x, k}
      <button type="button" class="botao botao-secundario" aria-pressed={i === k} onclick={() => (i = k)}>{x.nome}</button>
    {/each}
  </div>
  <svg viewBox="0 0 300 160" role="img" aria-label={`${m.nome}: carbono ${h.hibridizacao}, geometria ${h.geometria}, ângulo de ${fmt(ang)} graus`}>
    {#each pontas as p, k}
      {#if m.id === 'metano' && k === 3}
        <!-- cunha: ligação que sai do plano, em direção a quem olha -->
        <polygon points={`150,80 ${p.x - 6},${p.y - 8} ${p.x + 6},${p.y - 7}`} fill="var(--area)" />
      {:else if m.id === 'metano' && k === 2}
        <!-- tracejado: ligação que vai para trás do plano -->
        <line x1="150" y1="80" x2={p.x} y2={p.y} stroke="var(--area)" stroke-width="3" stroke-dasharray="4 4" />
      {:else}
        <line x1="150" y1="80" x2={p.x} y2={p.y} stroke="var(--area)" stroke-width="3" />
      {/if}
      <circle cx={p.x} cy={p.y} r="9" fill="var(--superficie, #fff)" stroke="var(--area)" stroke-width="2" />
      <text x={p.x} y={p.y + 4} font-size="11" text-anchor="middle" fill="var(--texto)">{p.rotulo}</text>
    {/each}
    <circle cx="150" cy="80" r="12" fill="var(--area)" />
    <text x="150" y="84" font-size="12" text-anchor="middle" fill="#fff">C</text>
    <text x="8" y="16" font-size="11" fill="var(--texto)">{h.hibridizacao} · {fmt(ang)}°</text>
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>{ref.texto}: carbono {h.hibridizacao}, {h.geometria}, {fmt(h.percentualCaraterS)}% de caráter s</strong>
    {#if m.id === 'metano'}
      <span>Ligação C–H do metano: {ref.comprimento_pm} pm e {ref.forca_kJ_mol} kJ/mol. A C–H do etano, também sp³, tem {ch.forca_kJ_mol} kJ/mol (valores da Tab. 1.2).</span>
    {:else}
      <span>Ligação {ref.ligacao}: {ref.comprimento_pm} pm e {ref.forca_kJ_mol} kJ/mol. Ligação C–H deste carbono: {ch.comprimento_pm} pm e {ch.forca_kJ_mol} kJ/mol.</span>
    {/if}
    <span class="barra" aria-hidden="true"><i style={`width:${barra(ch.forca_kJ_mol, 600)}%`}></i></span>
    <span>Mais caráter s: ligação C–H mais forte (barra) e ligação carbono–carbono mais curta. No metano, a cunha sai do plano para você e o tracejado vai para trás: o arranjo é tetraédrico.</span>
  </div>
</section>

<style>
  .hib { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  svg { width: 100%; max-width: 32rem; height: auto; border: 2px solid var(--area); border-radius: var(--raio-md); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .barra { display: block; height: 8px; background: var(--borda); border-radius: 4px; overflow: hidden; }
  .barra i { display: block; height: 100%; background: var(--area); }
</style>
