<script lang="ts">
  // Cena E2: grupo abandonador e H β precisam ser trans-diaxiais. Anel esquemático (hexágono), não cadeira em perspectiva.
  import { avaliarE2Cicloexano } from '../../lib/organica-04-sn1-sn2-e1-e2';
  let { descricao }: { descricao: string } = $props();
  type Iso = 'neomentila' | 'mentila';
  let iso = $state<Iso>('neomentila');
  let invertido = $state(false);
  let palpite = $state<Iso | null>(null);

  // Posições (axial=true) na conformação inicial estável, por carbono (1 = Cl, 2 = isopropila, 5 = metila).
  const SUBS: Record<Iso, { c: number; g: string; ax: boolean }[]> = {
    neomentila: [{ c: 1, g: 'Cl', ax: true }, { c: 2, g: 'iPr', ax: false }, { c: 5, g: 'CH₃', ax: false }],
    mentila: [{ c: 1, g: 'Cl', ax: false }, { c: 2, g: 'iPr', ax: false }, { c: 5, g: 'CH₃', ax: false }],
  };
  const R = 62, CX = 160, CY = 85;
  const pos = (c: number) => { const a = ((c - 1) * 60 - 90) * Math.PI / 180; return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), a }; };
  const cima = (c: number) => c % 2 === 1; // axial para cima nos ímpares, para baixo nos pares
  function bond(c: number, axial: boolean) {
    const p = pos(c);
    if (axial) return { x: p.x, y: p.y + (cima(c) ? -34 : 34) };
    return { x: p.x + 30 * Math.cos(p.a), y: p.y + 30 * Math.sin(p.a) + (cima(c) ? 6 : -6) };
  }
  const ocupa = (c: number, axial: boolean) => SUBS[iso].find((s) => s.c === c && (s.ax !== invertido) === axial);
  const av = $derived(avaliarE2Cicloexano(iso));
  const clAxial = $derived(SUBS[iso][0].ax !== invertido);
  // H β nas posições axiais livres de C2 e C6
  const hAx = $derived([2, 6].filter((c) => !ocupa(c, true)));
  const anti = $derived(clAxial ? hAx : []);
  const nAnti = $derived(anti.length);
  function trocar(i: Iso) { iso = i; invertido = false; }
</script>

<section role="group" class="e2" data-area="estrutura" aria-label="E2 em cloretos de mentila e neomentila">
  <div class="grupo" role="group" aria-label="Escolher o isômero"><span class="et">Isômero</span>
    <button type="button" class="botao botao-secundario" aria-pressed={iso === 'neomentila'} onclick={() => trocar('neomentila')}>Neomentila</button>
    <button type="button" class="botao botao-secundario" aria-pressed={iso === 'mentila'} onclick={() => trocar('mentila')}>Mentila</button>
    <button type="button" class="botao botao-secundario" onclick={() => (invertido = !invertido)}>Inverter o anel</button>
  </div>
  <svg viewBox="0 0 320 170" role="img" aria-label={descricao}>
    <polygon points={[1,2,3,4,5,6].map((c) => `${pos(c).x},${pos(c).y}`).join(' ')} class="anel" />
    {#each [1,2,3,4,5,6] as c}<text x={pos(c).x} y={pos(c).y + 4} text-anchor="middle" class="num">C{c}</text>{/each}
    {#each SUBS[iso] as s}
      {@const ax = s.ax !== invertido}
      {@const b = bond(s.c, ax)}
      <line x1={pos(s.c).x} y1={pos(s.c).y} x2={b.x} y2={b.y} class="lig" /><text x={b.x} y={b.y + (ax ? (cima(s.c) ? -4 : 12) : 4)} text-anchor="middle" class="grp">{s.g}</text>
    {/each}
    {#each hAx as c}
      {@const b = bond(c, true)}
      <line x1={pos(c).x} y1={pos(c).y} x2={b.x} y2={b.y} class="lig h" /><text x={b.x} y={b.y + (cima(c) ? -4 : 12)} text-anchor="middle" class="grp h">H</text>
    {/each}
    {#each anti as c}
      <line x1={bond(1, true).x} y1={bond(1, true).y} x2={bond(c, true).x} y2={bond(c, true).y} class="anti" />
    {/each}
  </svg>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever qual reage mais rápido"><span class="et">Antes de ver: qual elimina HCl mais rápido com etóxido?</span>
      <button type="button" class="botao botao-secundario" onclick={() => (palpite = 'neomentila')}>Neomentila</button>
      <button type="button" class="botao botao-secundario" onclick={() => (palpite = 'mentila')}>Mentila</button>
    </div>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'neomentila' ? 'Acertou. ' : 'Não era isso. '}A neomentila é cerca de 200 vezes mais rápida (McMurry, p. 390).</strong>
      <span>Agora: Cl {clAxial ? 'axial' : 'equatorial'}; H β anti-periplanares nesta conformação: {nAnti}.{!clAxial && av.requerInversaoDoAnel ? ' Sem H anti-periplanar: o anel precisa inverter antes.' : ''}</span>
      <span>Produto principal: {av.produto}. {iso === 'mentila' ? 'Depois da inversão o isopropila fica axial, só sobra um H anti e o produto é anti-Zaitsev.' : 'Dois H anti disponíveis: o mais substituído (Zaitsev) vence.'}</span>
      <span class="peq">Desenho esquemático: o hexágono mostra só axial (vertical) e equatorial (inclinado). Fonte: McMurry, Figs. 11.19–11.20, p. 390–391.</span>
    </div>
  {/if}
</section>

<style>
  .e2 { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; height: auto; max-height: 260px; }
  .anel { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .lig { stroke: var(--texto); stroke-width: 2; }
  .lig.h { stroke: var(--texto-secundario); }
  .anti { stroke: var(--destaque); stroke-width: 2.5; stroke-dasharray: 5 4; }
  .num { font-size: 10px; fill: var(--texto-secundario); }
  .grp { font-size: 12px; fill: var(--texto); font-weight: 600; }
  .grp.h { fill: var(--texto-secundario); font-weight: 400; }
  .peq { font-size: 0.85em; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
