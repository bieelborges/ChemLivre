<script lang="ts">
  // Cena 2: Mn e Mw reagem de modo diferente a cadeias curtas e longas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, medias } from '../../lib/fisico-quimica-17-polimeros';
  let { descricao }: { descricao: string } = $props();
  const X = (m: number) => 36 + m * 4.9, br = (x: number, c = 1) => x.toFixed(c).replace('.', ',');
  let M = $state([...dados.amostra.inicio]), ult = $state('');
  const r = $derived(medias(M)), cheio = $derived(M.length >= 12);
  const poe = (t: string) => { if (cheio) return; M = [...M, t === 'longa' ? dados.amostra.longa : dados.amostra.curta]; ult = t; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Duas médias">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="22" y="8" width="326" height="158" rx="12" class="cx" />{#each M as m, i (i)}<path d={`M 36 ${21 + i * 12} ${Array.from({ length: Math.round(m / 2.5) }, (_, j) => `l 6.1 ${j % 2 ? 4 : -4} l 6.1 ${j % 2 ? -4 : 4}`).join(' ')}`} class="cd" class:lo={m > 30} class:cu={m < 10} />{/each}
    <path d="M 36 208 H 336" class="eixo" />{#each [0, 20, 40, 60] as q (q)}<path d={`M ${X(q)} 204 v 8`} class="eixo" />{#if Math.abs(q - r.n) > 6}<text x={X(q)} y="226" text-anchor="middle" class="rot">{q}</text>{/if}{/each}<g class="pt" style={`transform: translateX(${X(r.n)}px)`}><path d="M 0 210 l -8 14 h 16 Z" class="n" /><text y="242" text-anchor="middle" class="rot-b">M̄ₙ {br(r.n, 0)}</text></g><g class="pt" style={`transform: translateX(${X(r.w)}px)`}><path d="M 0 206 l -8 -14 h 16 Z" class="w" /><text y="186" text-anchor="middle" class="rot-b">M̄w {br(r.w, 0)}</text></g>
    <text x="346" y="250" text-anchor="end" class="rot-b" class:ok={r.d >= 2}>Đ = {br(r.d, 2)}</text>
    {#if !cheio}<Peca casa={{ x: 82, y: 284 }} w={70} h={50} raio={130} mostrarLugares={false} alvos={[{ id: 'c', x: 186, y: 90, nome: 'amostra' }]} rotulo="Cadeia curta" aoencaixar={() => poe('curta')}><path d="M -12 2 l 6 -4 l 6 4 l 6 -4 l 6 4" class="cd cu" /></Peca><Peca casa={{ x: 222, y: 284 }} w={130} h={50} raio={130} mostrarLugares={false} alvos={[{ id: 'c', x: 186, y: 90, nome: 'amostra' }]} rotulo="Cadeia longa" aoencaixar={() => poe('longa')}><path d={`M -60 2 ${Array.from({ length: 20 }, (_, j) => `l 6 ${j % 2 ? 4 : -4}`).join(' ')}`} class="cd lo" /></Peca>{/if}<text x="82" y="318" text-anchor="middle" class="rot">curta</text><text x="222" y="318" text-anchor="middle" class="rot">longa</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if r.d >= 2}Đ = {br(r.d, 2)}: a média em massa é o dobro da outra. Muitas curtas puxam uma média; uma longa segura a outra.
    {:else if cheio}A caixa encheu com Đ = {br(r.d, 2)}. Recomece: talvez uma só longa e muitas curtas.
    {:else if ult === 'longa'}A cadeia longa puxou mais a M̄w: ela é uma só entre {M.length}, mas carrega muita massa.
    {:else if ult}A cadeia curta puxou a M̄ₙ para baixo e quase não mexeu na M̄w: pesa pouco, mas conta como uma.
    {:else}Quatro cadeias iguais: as duas médias coincidem. Leve cadeias à caixa até uma média ser o dobro da outra.{/if}
  </p>
  {#if ult}<button type="button" class="recomecar" onclick={() => { M = [...dados.amostra.inicio]; ult = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .cx { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .cd { fill: none; stroke: var(--texto-secundario); stroke-width: 3; stroke-linejoin: round; } .cd.lo { stroke: var(--erro); } .cd.cu { stroke: var(--destaque); } .n { fill: var(--destaque); } .w { fill: var(--erro); } .pt { transition: transform 0.4s; } .ok { fill: var(--acidos); } @media (prefers-reduced-motion: reduce) { .pt { transition: none; } }
</style>
