<script lang="ts">
  // Cena 2: empurre uma partícula contra a outra. Dupla camada grossa repele; fina deixa colar. A lavagem muda a espessura.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  let e = $state(30), alvo = $state(30), x = $state(292), preso = $state(false), colada = $state(false), ult = $state<string | null>(null), soltou = $state(false);
  const CX = 104, R = 34, junto = CX + 2 * R + 4, min = $derived(junto + Math.max(0, 2 * e - 22) * 1.15);
  $effect(() => { if (Math.abs(e - alvo) > 0.5) return correr((dt) => { e += (alvo - e) * Math.min(1, dt * 3); }); });
  $effect(() => { if (colada && min > junto + 4) { colada = false; soltou = true; x = Math.max(x, min); } });
  $effect(() => { if (!colada && !preso && x < Math.max(min, 230)) return correr((dt) => { x = Math.min(x + dt * 90, Math.max(min, 230)); }); });
  const mv = (q: number) => { const p = lim(q, min, 320); x = p; if (min <= junto + 1 && p < junto + 8) { x = junto; colada = true; soltou = false; } };
  function lavar(q: string) { ult = q; alvo = q === 'a' ? 32 : 9; }
</script>

{#snippet part(cx: number)}<circle {cx} cy="120" r={R + e} class="nuv" />{#each Array(12) as _, i (i)}{@const a = i * 0.5236}<circle cx={cx + (R + e * (0.45 + 0.4 * (i % 2))) * Math.cos(a)} cy={120 + (R + e * (0.45 + 0.4 * (i % 2))) * Math.sin(a)} r="6" class="con" /><text x={cx + (R + e * (0.45 + 0.4 * (i % 2))) * Math.cos(a)} y={123 + (R + e * (0.45 + 0.4 * (i % 2))) * Math.sin(a)} text-anchor="middle" class="mn">−</text>{/each}<circle {cx} cy="120" r={R} class="nuc" />{#each Array(9) as _, i (i)}{@const a = i * 0.698}<circle cx={cx + (R - 2) * Math.cos(a)} cy={120 + (R - 2) * Math.sin(a)} r="6.500" class="ags" /><text x={cx + (R - 2) * Math.cos(a)} y={123.500 + (R - 2) * Math.sin(a)} text-anchor="middle" class="mn">+</text>{/each}<text x={cx} y="125" text-anchor="middle" class="rot-b">AgCl</text>{/snippet}

<section role="group" class="bloco fv" data-area="solidos" aria-label="Colar as partículas do coloide">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="8" y="16" width="384" height="206" rx="14" class="sol" />
    {@render part(CX)}{@render part(x)}
    {#if !colada && x - min < 6 && e > 14 && preso}<path d={`M ${(CX + x) / 2 - 7} 96 l -12 24 l 12 24 M ${(CX + x) / 2 + 7} 96 l 12 24 l -12 24`} class="rep" />{/if}
    <text x="200" y="212" text-anchor="middle" class="rot-b">{colada ? 'coagulado: fica no papel' : e > 14 ? 'disperso: atravessa o papel' : 'soltas, mas já podem colar'}</text>
    <Alca {x} y={120} w={76} h={76} rotulo="Empurrar a partícula da direita" min={junto} max={320} valor={Math.round(x)} texto={colada ? 'coladas' : 'afastadas'} aomover={(q) => { preso = true; mv(q.x); }} aoseta={(d) => mv(x + d * 14)} aosoltar={() => (preso = false)} />
    {#each [{ id: 'a', x: 120, n: 'água pura' }, { id: 'h', x: 280, n: 'HNO₃ diluído' }] as f (f.id)}<text x={f.x} y="324" text-anchor="middle" class="rot-b">{f.n}</text><Peca casa={{ x: f.x, y: 270 }} alvos={[{ id: f.id, x: 200, y: 120, nome: 'partículas' }]} raio={130} h={66} rotulo={`Lavar com ${f.n}`} mostrarLugares={false} aoencaixar={lavar}>{#snippet children()}<path d="M -17 -6 V 24 Q -17 30 -11 30 H 11 Q 17 30 17 24 V -6 Q 17 -16 6 -18 H -6 Q -17 -16 -17 -6 Z" class="pis" /><rect x="-16" y="4" width="32" height="25" class={f.id} /><path d="M 0 -18 V -28 Q 0 -33 -7 -32 L -24 -26" class="bico" />{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if colada}Colaram. {ult === 'h' ? 'Agora lave com água pura e veja o que acontece.' : ''}
    {:else if soltou}Peptização: sem eletrólito, a nuvem de NO₃⁻ inchou e as partículas se soltaram. O filtrado sairia turvo.
    {:else if e > 14}Empurre uma partícula contra a outra. {ult === 'a' ? 'As nuvens grossas continuam se repelindo.' : 'As nuvens de contra-íons se repelem. Um eletrólito resolve: leve HNO₃.'}
    {:else}O eletrólito encolheu a nuvem. Empurre de novo.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { alvo = 30; colada = soltou = false; ult = null; x = 292; }}>Recomeçar</button>
</section>

<style>.sol { fill: var(--destaque-suave); opacity: 0.55; } .nuv { fill: var(--solidos); opacity: 0.14; } .con { fill: var(--superficie); stroke: var(--erro); stroke-width: 1.4; } .nuc { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .ags { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 1.2; } .mn { font-size: 10px; font-weight: 700; fill: var(--texto); } .rep { fill: none; stroke: var(--erro); stroke-width: 3; } .pis { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .bico { fill: none; stroke: var(--texto); stroke-width: 2.4; } .a { fill: var(--destaque-suave); } .h { fill: var(--aviso-suave); }</style>
