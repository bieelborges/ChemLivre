<script lang="ts">
  // Cenas 4 e 5: quatro estereoisômeros de dois centros. modo="treonina" (Fig. 9.10, p. 303) ou "tartarico" (Tab. 9.3, p. 306).
  import dados from '../../data/organica-03-estereoquimica.json';
  import { classificarRelacao, ehMeso, type Config } from '../../lib/organica-03-estereoquimica';

  let { modo, descricao }: { modo: 'treonina' | 'tartarico'; descricao: string } = $props();
  const tart = modo === 'tartarico';
  const TODOS: Config[][] = [['R', 'R'], ['S', 'S'], ['R', 'S'], ['S', 'R']];
  const nome = (c: Config[]) => `(${modo === 'treonina' ? '2' : '2'}${c[0]},3${c[1]})`;
  let a = $state<number | null>(null);
  let b = $state<number | null>(null);
  function escolher(i: number) { if (a === null || b !== null) { a = i; b = null; } else b = i; }
  const rel = $derived(a !== null && b !== null ? classificarRelacao(TODOS[a], TODOS[b], tart) : null);
  const TEXTO = { identicos: 'idênticos (o mesmo composto)', enantiomeros: 'enantiômeros', diastereoisomeros: 'diastereoisômeros' };
  const fmt = (x: number) => String(x).replace('.', ',');
  // Fischer: cadeia na vertical (topo/base), lado do grupo principal em cada centro, deduzido pelas regras CIP
  // (H na horizontal inverte o sentido aparente). Conferido: L-treonina (2S,3R) = NH₂ à esquerda e OH à direita; meso-tartárico = os dois OH do mesmo lado.
  const LADO = (k: number, c: Config) => (tart ? (k === 0 ? c === 'R' : c === 'S') : (k === 0 ? c === 'R' : c === 'R')) ? 1 : -1;
  const TOPO = 'CO₂H', BASE = tart ? 'CO₂H' : 'CH₃';
  const GRUPO = tart ? ['OH', 'OH'] : ['NH₂', 'OH'];
  const POS = [[90, 102], [270, 102], [90, 280], [270, 280]];
  const ARESTAS = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]];
  const ativa = (i: number, j: number) => (a === i && b === j) || (a === j && b === i);
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
</script>

<section role="group" class="me" data-area="estrutura" aria-label={tart ? 'Estereoisômeros do ácido tartárico' : 'Os quatro estereoisômeros da treonina'}>
  <svg viewBox="0 0 360 376" role="group" aria-label={descricao}>
    <rect x="2" y="2" width="356" height="372" rx="8" class="palco" />
    {#each ARESTAS as [i, j]}
      {@const [x1, y1] = POS[i]}{@const [x2, y2] = POS[j]}
      {@const on = ativa(i, j)}
      {@const r = classificarRelacao(TODOS[i], TODOS[j], tart)}
      <line x1={x1 + (x2 - x1) * 0.33} y1={y1 + (y2 - y1) * 0.33} x2={x1 + (x2 - x1) * 0.67} y2={y1 + (y2 - y1) * 0.67} class="aresta" class:on class:igual={on && r === 'identicos'} />
      {#if on}<text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} text-anchor="middle" class="etiqueta">{r === 'identicos' ? 'idênticos' : r === 'enantiomeros' ? 'enantiômeros' : 'diastereoisômeros'}</text>{/if}
    {/each}
    {#each TODOS as c, i}
      {@const [cx, cy] = POS[i]}
      <g class:marcada={a === i || b === i}>
        <rect x={cx - 58} y={cy - 78} width="116" height="152" rx="8" class="cartao" />
        <text x={cx} y={cy - 58} text-anchor="middle" class="rot">{TOPO}</text>
        <line x1={cx} y1={cy - 50} x2={cx} y2={cy + 50} class="cadeia" />
        <text x={cx} y={cy + 64} text-anchor="middle" class="rot">{BASE}</text>
        {#each [0, 1] as k}
          {@const y = cy - 18 + k * 36}
          {@const l = LADO(k, c[k])}
          <line x1={cx - 26} y1={y} x2={cx + 26} y2={y} class="cadeia" />
          <text x={cx + l * 40} y={y + 4} text-anchor="middle" class="rot grupo">{GRUPO[k]}</text>
          <text x={cx - l * 34} y={y + 4} text-anchor="middle" class="mini">H</text>
          <text x={cx + 9} y={y - 5} class="mini cfg">{c[k]}</text>
        {/each}
        <text x={cx} y={i < 2 ? cy - 84 : cy + 88} text-anchor="middle" class="mini forte">{nome(c)}{tart && ehMeso(c) ? ' · meso' : ''}{modo === 'treonina' && i === 3 ? ' · natural' : ''}</text>
      </g>
      <rect x={cx - 58} y={i < 2 ? cy - 96 : cy - 78} width="116" height="170" class="toque" role="button" tabindex="0" aria-label={`${nome(c)}${tart && ehMeso(c) ? ', meso' : ''}`} aria-pressed={a === i || b === i} onclick={() => escolher(i)} onkeydown={(e) => ativar(e, () => escolher(i))} />
    {/each}
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    {#if rel}
      <strong>{nome(TODOS[a!])} e {nome(TODOS[b!])}: {TEXTO[rel]}.</strong>
      <span>{rel === 'enantiomeros' ? 'Todos os centros estão invertidos: imagens especulares, mesmas propriedades físicas, rotações opostas.' : rel === 'diastereoisomeros' ? 'Só alguns centros estão invertidos e não são imagens especulares: propriedades físicas diferentes, e dá para separar por cristalização ou destilação comuns.' : 'Com os mesmos grupos nos dois centros, (R,S) e (S,R) são o mesmo composto meso (plano de simetria interno).'}</span>
      {#if modo === 'treonina' && (a === 3 || b === 3)}<span class="peq">A treonina natural é a (2S,3R), [α]D = {fmt(dados.treonina_fig_9_10.itens[3].alfa_D ?? 0)} (McMurry, Fig. 9.10, p. 303).</span>{/if}
    {:else if a !== null}<span>Agora toque no segundo estereoisômero.</span>
    {:else}<span>{tart ? 'Ácido tartárico: os dois centros têm os mesmos grupos.' : 'Treonina: os dois centros são diferentes.'} Toque em dois estereoisômeros (projeção de Fischer) para ver a relação entre eles.</span>{/if}
  </div>
  {#if tart}
    <table tabindex="0" aria-label="Relações entre os estereoisômeros (a tabela rola de lado; use as setas)">
      <caption>Propriedades medidas (McMurry, Tab. 9.3, p. 306)</caption>
      <thead><tr><th scope="col">Estereoisômero</th><th scope="col">PF (°C)</th><th scope="col">[α]D</th><th scope="col">Densidade (g/cm³)</th><th scope="col">Solub. a 20 °C (g/100 mL)</th></tr></thead>
      <tbody>{#each dados.acido_tartarico_tab_9_3.itens as t}
        <tr><th scope="row">{t.nome}</th><td>{t.pf_C}</td><td>{t.alfa_D > 0 ? '+' : ''}{t.alfa_D}</td><td>{fmt(t.densidade_g_cm3)}</td><td>{fmt(t.solubilidade_g_100mL)}</td></tr>
      {/each}</tbody>
    </table>
  {/if}
</section>

<style>
  .me { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 520px; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .cartao { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .cartao { stroke: var(--area); stroke-width: 3; }
  .cadeia { stroke: var(--texto); stroke-width: 2.5; }
  .aresta { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 3 4; }
  .aresta.on { stroke: var(--area); stroke-width: 4; stroke-dasharray: none; }
  .aresta.igual { stroke-dasharray: 2 3; }
  .etiqueta { font-size: 11px; font-weight: 700; fill: var(--area); paint-order: stroke; stroke: var(--area-suave); stroke-width: 4px; }
  .rot { font-size: 11px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .grupo { fill: var(--area); }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .cfg { font-weight: 700; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .peq { font-size: 0.85em; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  table:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  table { border-collapse: collapse; font-size: var(--tamanho-rotulo); width: 100%; display: block; overflow-x: auto; }
  th, td { padding: 4px 8px; border-bottom: 1px solid var(--texto-secundario); text-align: left; }
  caption { text-align: left; color: var(--texto-secundario); padding-bottom: 4px; }
</style>
