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
</script>

<section class="me" data-area="estrutura" aria-label={tart ? 'Estereoisômeros do ácido tartárico' : 'Os quatro estereoisômeros da treonina'}>
  <p class="msg">{tart ? 'Ácido 2,3-di-hidroxibutanodioico (tartárico): os dois centros têm os mesmos grupos.' : 'Ácido 2-amino-3-hidroxibutanoico (treonina): os dois centros são diferentes.'} Clique em dois estereoisômeros para comparar.</p>
  <div class="grade" role="group" aria-label="Estereoisômeros">
    {#each TODOS as c, i}
      <button type="button" class="cartao" aria-pressed={a === i || b === i} onclick={() => escolher(i)} aria-label={`${nome(c)}${tart && ehMeso(c) ? ', meso' : ''}`}>
        <svg viewBox="0 0 60 70" aria-hidden="true">
          <line x1="30" y1="10" x2="30" y2="60" class="eixo" />
          {#each [0, 1] as k}
            <circle cx="30" cy={26 + k * 24} r="5" class="centro" />
            <line x1="30" y1={26 + k * 24} x2={c[k] === 'R' ? 8 : 52} y2={26 + k * 24} class="lado" />
            <text x={c[k] === 'R' ? 8 : 52} y={22 + k * 24} text-anchor="middle" class="rot">{c[k]}</text>
          {/each}
        </svg>
        <span>{nome(c)}</span>
        {#if modo === 'treonina' && i === 3}<span class="peq">natural, [α]D = {fmt(dados.treonina_fig_9_10.itens[3].alfa_D ?? 0)}</span>{/if}
        {#if tart && ehMeso(c)}<span class="peq">meso</span>{/if}
      </button>
    {/each}
  </div>
  <div class="resultado" role="status" aria-live="polite">
    {#if rel}
      <strong>{nome(TODOS[a!])} e {nome(TODOS[b!])}: {TEXTO[rel]}.</strong>
      <span>{rel === 'enantiomeros' ? 'Todos os centros estão invertidos: imagens especulares, mesmas propriedades físicas, rotações opostas.' : rel === 'diastereoisomeros' ? 'Só alguns centros estão invertidos e não são imagens especulares: propriedades físicas diferentes, e dá para separar por cristalização ou destilação comuns.' : 'Com os mesmos grupos nos dois centros, (R,S) e (S,R) são o mesmo composto meso (plano de simetria interno).'}</span>
    {:else}<span>Escolha o primeiro e o segundo.</span>{/if}
  </div>
  {#if tart}
    <table>
      <caption>Propriedades medidas (McMurry, Tab. 9.3, p. 306)</caption>
      <thead><tr><th scope="col">Estereoisômero</th><th scope="col">PF (°C)</th><th scope="col">[α]D</th><th scope="col">Densidade (g/cm³)</th><th scope="col">Solub. a 20 °C (g/100 mL)</th></tr></thead>
      <tbody>{#each dados.acido_tartarico_tab_9_3.itens as t}
        <tr><th scope="row">{t.nome}</th><td>{t.pf_C}</td><td>{t.alfa_D > 0 ? '+' : ''}{t.alfa_D}</td><td>{fmt(t.densidade_g_cm3)}</td><td>{fmt(t.solubilidade_g_100mL)}</td></tr>
      {/each}</tbody>
    </table>
  {/if}
  <span class="sr" >{descricao}</span>
</section>

<style>
  .me { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grade { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--espaco-2); }
  @media (max-width: 520px) { .grade { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .cartao { display: grid; justify-items: center; gap: 2px; padding: var(--espaco-2); border: 2px solid var(--borda, var(--texto-secundario)); border-radius: var(--raio-md); background: var(--fundo); color: var(--texto); font: inherit; cursor: pointer; min-height: 44px; }
  .cartao[aria-pressed="true"] { border-color: var(--area); background: var(--area-suave); }
  .cartao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 60px; height: 70px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 3; }
  .centro { fill: var(--texto); }
  .lado { stroke: var(--area); stroke-width: 3; }
  .rot { font-size: 12px; fill: var(--texto); font-weight: 600; }
  .peq { font-size: 0.8em; color: var(--texto-secundario); }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  table { border-collapse: collapse; font-size: var(--tamanho-rotulo); width: 100%; display: block; overflow-x: auto; }
  th, td { padding: 4px 8px; border-bottom: 1px solid var(--texto-secundario); text-align: left; }
  caption { text-align: left; color: var(--texto-secundario); padding-bottom: 4px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
