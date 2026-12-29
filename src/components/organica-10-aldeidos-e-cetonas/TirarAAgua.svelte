<script lang="ts">
  // Cena 4: cetona + 2 ROH ⇌ acetal + H₂O. Sem ácido nada anda; tirar água puxa para o acetal, pôr água devolve a cetona.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { acetal } from '../../lib/organica-10-aldeidos-e-cetonas';
  let { descricao }: { descricao: string } = $props();
  let ac = $state(false), w = $state(2), f = $state(0), foi = $state<string[]>([]), parado = $state(false);
  const alvo = $derived(ac ? acetal(w) : f);
  $effect(() => { if (Math.abs(alvo - f) > 0.004) return correr((dt) => (f += (alvo - f) * Math.min(1, dt * 2.6))); });
  const n = $derived(Math.round(f * 9)), fora = $derived(4 - w);
  const marca = (k: string) => { if (!foi.includes(k)) foi = [...foi, k]; };
  function acido(id: string) { if (id === 'fr') { ac = true; parado = false; } }
  function base(id: string) { if (id === 'fr') { ac = false; parado = true; } }
  const tira = () => { if (w > 0) { w -= 1; if (ac && w === 0) marca('tirou'); } }, poe = () => { if (w < 4) { w += 1; if (ac && w >= 3) marca('pos'); } };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Tirar a água">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 128 20 V 64 A 88 88 0 1 0 172 64 V 20" class="vidro-c" /><path d="M 66 122 A 88 88 0 1 0 234 122 Z" class="liq" class:ac />
    {#each Array.from({ length: 9 }) as _, i (i)}{@const x = 96 + (i % 3) * 52 + (Math.floor(i / 3) % 2) * 4}{@const y = 140 + Math.floor(i / 3) * 28}{#if (i * 4) % 9 < n}<path d={`M ${x - 11} ${y + 6} L ${x} ${y} L ${x + 11} ${y + 6} M ${x} ${y} L ${x - 8} ${y - 11} M ${x} ${y} L ${x + 8} ${y - 11}`} class="ace" />{:else}<path d={`M ${x - 11} ${y + 6} L ${x} ${y} L ${x + 11} ${y + 6} M ${x - 2.5} ${y} V ${y - 13} M ${x + 2.5} ${y} V ${y - 13}`} class="cet" />{/if}{/each}
    <text x="150" y="262" text-anchor="middle" class="rot-b">{n} de 9 são acetal</text><text x="150" y="282" text-anchor="middle" class="rot">{ac ? 'com ácido' : parado ? 'neutralizado' : 'sem ácido'}</text>
    <rect x="272" y="26" width="64" height="112" rx="8" class="cx" /><text x="304" y="156" text-anchor="middle" class="rot">água fora</text>{#each Array.from({ length: Math.max(0, fora - 1) }) as _, i (i)}<path d="M 0 -11 Q 10 2 0 9 Q -10 2 0 -11 Z" transform={`translate(${290 + (i % 2) * 28} ${112 - Math.floor(i / 2) * 28})`} class="got" />{/each}
    {#each Array.from({ length: Math.max(0, w - 1) }) as _, i (i)}<path d="M 0 -11 Q 10 2 0 9 Q -10 2 0 -11 Z" transform={`translate(${132 + i * 20} 234)`} class="got" />{/each}
    {#if ac}<Peca casa={{ x: 280, y: 196 }} w={76} h={46} raio={78} alvos={[{ id: 'fr', x: 150, y: 170, nome: 'balão' }]} rotulo="Base, para neutralizar" aoencaixar={base}><rect x="-36" y="-17" width="72" height="34" rx="9" class="bas" /><text y="5" text-anchor="middle" class="bola-t">base</text></Peca>{:else}<Peca casa={{ x: 280, y: 196 }} w={76} h={46} raio={78} alvos={[{ id: 'fr', x: 150, y: 170, nome: 'balão' }]} rotulo="Gota de ácido" aoencaixar={acido}><rect x="-36" y="-17" width="72" height="34" rx="9" class="aci" /><text y="5" text-anchor="middle" class="bola-t">ácido H⁺</text></Peca>{/if}
    {#if fora > 0}<Peca casa={{ x: 304, y: 56 }} w={50} h={50} raio={90} alvos={[{ id: 'fr', x: 150, y: 170, nome: 'balão' }]} rotulo="Gota de água do recipiente" aoencaixar={poe}><path d="M 0 -16 Q 15 3 0 13 Q -15 3 0 -16 Z" class="got" /></Peca>{/if}
    {#if w > 0}<Peca casa={{ x: 108, y: 230 }} w={48} h={48} raio={62} alvos={[{ id: 'cx', x: 304, y: 84, nome: 'recipiente de fora' }]} rotulo="Gota de água do balão" aoencaixar={tira}><path d="M 0 -16 Q 15 3 0 13 Q -15 3 0 -16 Z" class="got" /></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if foi.length === 2}Ida e volta dominadas: tirar água faz o acetal, pôr água o desfaz. Com base, ele fica guardado.
    {:else if !ac && parado}Sem ácido, tudo parou. O acetal agora aguenta base, hidreto e Grignard. Pode mexer na água: nada muda.
    {:else if !ac}Cetona e álcool juntos, e nada acontece. Pingue o ácido.
    {:else if w === 0}Sem água, não há volta: quase tudo virou acetal. {foi.includes('pos') ? '' : 'Agora devolva a água.'}
    {:else if w >= 3}Muita água: ela ataca o acetal e a cetona reaparece.
    {:else}Com ácido a reação anda nos dois sentidos e empaca no meio. Arraste as gotas de água para fora.{/if}
  </p>
</section>

<style>
  .liq { fill: var(--destaque-suave); opacity: 0.5; } .liq.ac { fill: var(--erro-suave); opacity: 0.6; } .cet { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-linecap: round; } .ace { fill: none; stroke: var(--acidos); stroke-width: 3; stroke-linecap: round; } .cx { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .got { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.2; } .aci { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .bas { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2; }
</style>
