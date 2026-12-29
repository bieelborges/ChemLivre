<script lang="ts">
  // Cena 4: levar um fosfato de degrau em degrau; só desce, e as enzimas quase sempre usam o ATP como parceiro.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, passar } from '../../lib/bioquimica-07-bioenergetica';
  let { descricao }: { descricao: string } = $props();
  const X: Record<string, number> = { pep: 70, bpg: 180, pcr: 290, atp: 180, g6p: 80, g3p: 280 }, y = (g: number) => 44 + (61.9 + g) * 4.5;
  const T = dados.fosfatos.itens.map((f) => ({ ...f, x: X[f.id], y: y(f.dG) }));
  let em = $state('pep'), erro = $state<'' | 'sobe' | 'enzima'>(''), alvo = $state(''), saiu = $state(0), via = $state(false);
  const at = $derived(T.find((t) => t.id === em)!), quer = $derived(T.find((t) => t.id === alvo));
  function leva(id: string) {
    const d = passar(em, id); alvo = id;
    if (d > 0) { erro = 'sobe'; return; }
    if (em !== 'atp' && id !== 'atp') { erro = 'enzima'; return; }
    erro = ''; saiu = d; if (id === 'atp') via = true; em = id;
  }
  const v = (n: number) => Math.abs(n).toFixed(1).replace('.', ',');
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="A escada dos fosfatos">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each T as t (t.id)}<g class="deg" class:moeda={t.id === 'atp'}><rect x={t.x - 58} y={t.y + 16} width="116" height="8" rx="3" /><text x={t.x} y={t.y + 40} text-anchor="middle" class="rot-b">{em === t.id ? t.sigla : t.sem}</text>{#if em !== t.id}<circle cx={t.x} cy={t.y} r="13" class="vaga" />{/if}<text x={t.x + 22} y={t.y + 8} class="rot">−{v(t.dG)}</text></g>{/each}
    <Peca casa={{ x: at.x, y: at.y }} w={52} h={48} raio={44} alvos={T.filter((t) => t.id !== em).map((t) => ({ id: t.id, x: t.x, y: t.y, nome: t.sem }))} rotulo="Fosfato" mostrarLugares={false} aoencaixar={leva}><circle r="15" class="fosf" /><text y="5" text-anchor="middle" class="bola-t">P</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if erro === 'sobe' && quer}Para {quer.sem} seria subir {v(passar(em, alvo))} kJ/mol. O fosfato volta. Procure um degrau mais baixo.
    {:else if erro === 'enzima' && quer}A energia permitiria, mas a enzima que põe fosfato em {quer.sem} só aceita ATP. Passe pelo ADP.
    {:else if em === 'g6p' || em === 'g3p'}{at.nome[0].toUpperCase() + at.nome.slice(1)}: chegou! O ATP fica no meio da escada de propósito: recebe de cima e entrega embaixo.
    {:else if em === 'atp'}ADP virou ATP: desceu {v(saiu)} kJ/mol. Agora entregue o fosfato à glicose ou ao glicerol.
    {:else}Cada degrau mostra quanto se libera ao soltar o fosfato, em kJ/mol. Leve o fosfato do PEP até a glicose.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { em = em === 'g6p' || em === 'g3p' ? 'bpg' : 'pep'; erro = ''; alvo = ''; }}>{em === 'g6p' || em === 'g3p' ? 'Outro doador' : 'Recomeçar'}</button>
</section>

<style>
  .deg rect { fill: var(--acidos); } .deg.moeda rect { fill: var(--aviso); } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 4 4; } .fosf { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.2; }
</style>
