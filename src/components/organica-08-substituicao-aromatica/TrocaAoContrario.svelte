<script lang="ts">
  // Cena 5: SNAr. O HO⁻ entra pela face, a carga − precisa chegar ao NO2, e só então o Cl⁻ sai.
  import '../figura-viva/estilo.css';
  import Anel, { vert } from '../figura-viva/Anel.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { relacao, snar } from '../../lib/organica-08-substituicao-aromatica';
  let { descricao }: { descricao: string } = $props();
  const X = 180, Y = 142;
  let nitro = $state<number | null>(null), f = $state<'ini' | 'meis' | 'fim'>('ini'), aviso = $state(''), certos = $state<number[]>([]);
  const c0 = vert(X, Y, 50, 0);
  const DU: Record<number, number[]> = { 1: [2, 4], 3: [1, 4] };
  function oh(q: string) {
    if (q === 'tras') { aviso = 'Por trás da ligação C–Cl está o próprio anel. O ataque de SN2 não tem por onde passar.'; return; }
    if (!snar(nitro)) { aviso = nitro === null ? 'Nada. O anel já é rico em elétrons e não aceita mais dois. Prenda um NO₂ em alguma posição.' : 'Nada. Com o NO₂ em meta, a carga − passeia pelo anel sem nunca chegar a ele. Mude o NO₂ de lugar.'; return; }
    f = 'meis'; aviso = '';
  }
  const mudaN = (q: string) => { nitro = +q; aviso = ''; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A troca ao contrário">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <Anel x={X} y={Y} r={50} subs={{ ...(f === 'ini' ? { 0: 'Cl' } : f === 'fim' ? { 0: 'OH' } : {}), ...(nitro !== null ? { [nitro]: f === 'meis' ? 'NO₂⁻' : 'NO₂' } : {}) }} duplas={f === 'meis' ? DU[nitro!] : [0, 2, 4]} quebrado={f === 'meis'} />
    {#if f === 'meis'}<line x1={c0.x} y1={c0.y} x2={c0.x - 22} y2={c0.y - 22} class="lig" /><line x1={c0.x} y1={c0.y} x2={c0.x + 20} y2={c0.y - 20} class="lig" /><text x={c0.x - 34} y={c0.y - 26} text-anchor="middle" class="simb">HO</text>
      {@const v = vert(X, Y, 50, nitro!)}{@const w = vert(X, Y, 64, nitro!)}<line x1={v.x + 4} y1={v.y + 3} x2={w.x + 4} y2={w.y + 3} class="lig" />{/if}
    <text x="180" y="22" text-anchor="middle" class="rot-b">{f === 'meis' ? 'intermediário com carga −' : f === 'fim' ? 'nitrofenol' : nitro === null ? 'clorobenzeno' : `NO₂ em ${relacao(0, nitro)}`}</text>
    {#if f === 'ini'}
      <Peca casa={nitro === null ? { x: 300, y: 292 } : vert(X, Y, 92, nitro)} w={62} raio={46} alvos={[1, 2, 3].filter((k) => k !== nitro).map((k) => ({ id: String(k), ...vert(X, Y, 80, k), nome: relacao(0, k) }))} rotulo="Grupo NO₂" aoencaixar={mudaN}>{#if nitro === null}<rect x="-28" y="-16" width="56" height="32" rx="16" class="ni" /><text y="5" text-anchor="middle" class="simb">NO₂</text>{/if}</Peca>
      <Peca casa={{ x: 70, y: 292 }} w={62} raio={40} alvos={[{ id: 'c', x: c0.x, y: c0.y - 4, nome: 'carbono do cloro' }, { id: 'tras', x: X, y: Y + 14, nome: 'por trás, através do anel' }]} rotulo="Íon hidróxido" aoencaixar={oh}><circle r="19" class="oh" /><text y="5" text-anchor="middle" class="bola-t">HO⁻</text></Peca>
    {:else if f === 'meis'}
      <Peca casa={{ x: c0.x + 34, y: c0.y - 32 }} raio={60} alvos={[{ id: 'fora', x: 312, y: 70, nome: 'fora do anel' }]} rotulo="Íon cloreto que sai" aoencaixar={() => { f = 'fim'; if (!certos.includes(nitro!)) certos = [...certos, nitro!]; }}><circle r="16" class="cl" /><text y="4" text-anchor="middle" class="bola-t">Cl</text></Peca>
    {:else}<circle cx="312" cy="70" r="16" class="cl" /><text x="312" y="74" text-anchor="middle" class="bola-t">Cl⁻</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 'fim'}O Cl⁻ saiu e o anel voltou a ser aromático. Aqui o NO₂ ajuda, porque a carga é negativa. {certos.length < 2 ? 'Refaça com o NO₂ em outra posição.' : 'Orto e para funcionam; meta, não.'}
    {:else if f === 'meis'}O HO⁻ entrou, e a carga − foi parar nos oxigênios do NO₂. Agora puxe o Cl para fora.
    {:else if aviso}{aviso}
    {:else if nitro === null}Tente trocar o Cl por OH: leve o HO⁻ ao carbono do cloro.
    {:else}NO₂ em {relacao(0, nitro)}. Leve o HO⁻ ao carbono do cloro.{/if}
  </p>
  {#if f !== 'ini'}<button type="button" class="recomecar" onclick={() => { f = 'ini'; aviso = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .ni { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; } .oh { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.8; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.8; }
</style>
