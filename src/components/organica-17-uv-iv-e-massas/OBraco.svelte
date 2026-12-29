<script lang="ts">
  // Cena 6: 2-pentanona (massa 86). Cortar ao lado da C=O (α) ou levar um H até o O (McLafferty).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  const A = { me: [66, 142], c: [116, 112], o: [116, 58], a: [166, 142], b: [216, 112], g: [216, 60] } as Record<string, number[]>;
  const HS = [{ id: 'a', x: 166, y: 184, anel: 4 }, { id: 'b', x: 262, y: 126, anel: 5 }, { id: 'g', x: 176, y: 36, anel: 6 }], X = (m: number) => 40 + (m - 35) * 5.2;
  let q = $state(''), curto = $state(0), achou = $state<number[]>([]);
  const R: Record<string, { m: number; t: string }> = { esq: { m: 71, t: 'Saiu um CH₃: 86 − 15 = 71.' }, dir: { m: 43, t: 'Saiu um C₃H₇: 86 − 43 = 43.' }, mac: { m: 58, t: 'O H pulou para o O e saiu eteno inteiro: 86 − 28 = 58. Número par, sinal de que saiu uma molécula, e não um radical.' } };
  const faz = (k: string) => { q = k; curto = 0; if (!achou.includes(R[k].m)) achou = [...achou, R[k].m]; };
  const fora = (k: string) => (q === 'esq' ? k === 'me' : q === 'dir' ? 'abg'.includes(k) : q === 'mac' ? 'bg'.includes(k) : false), D = (k: string) => (fora(k) ? (q === 'esq' ? [-30, 14] : q === 'dir' ? [30, 14] : [46, 6]) : [0, 0]), P = (k: string) => [A[k][0] + D(k)[0], A[k][1] + D(k)[1]];
  const L: [string, string][] = [['me', 'c'], ['c', 'a'], ['a', 'b'], ['b', 'g']];
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O braço que alcança">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    {#each L as [i, j] (i + j)}{@const p = P(i)}{@const r = P(j)}{#if fora(i) === fora(j)}{#if !q && i !== 'a' && i !== 'b'}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={i === 'me' ? 'Cortar à esquerda da carbonila' : 'Cortar à direita da carbonila'} onclick={() => faz(i === 'me' ? 'esq' : 'dir')} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); faz(i === 'me' ? 'esq' : 'dir'); } }}><circle cx={(p[0] + r[0]) / 2} cy={(p[1] + r[1]) / 2} r="23" fill="transparent" /><path d={`M ${p[0]} ${p[1]} L ${r[0]} ${r[1]}`} class="li alvo" /></g>{:else}<path d={`M ${p[0]} ${p[1]} L ${r[0]} ${r[1]}`} class="li" />{#if q === 'mac' && i === 'b'}<path d={`M ${p[0] + 9} ${p[1]} L ${r[0] + 9} ${r[1]}`} class="li nova" />{/if}{/if}{/if}{/each}
    <path d={`M ${A.c[0] - 4} ${A.c[1]} V ${A.o[1]} M ${A.c[0] + 4} ${A.c[1]} V ${A.o[1]}`} class="lig" />{#if q === 'mac'}<path d="M 116 58 L 152 40" class="lig" /><circle cx="154" cy="39" r="11" class="h" /><text x="154" y="44" text-anchor="middle" class="bola-t">H</text>{/if}
    {#each Object.keys(A) as k (k)}{@const p = P(k)}<g opacity={fora(k) ? 0.5 : 1}><circle cx={p[0]} cy={p[1]} r="17" class="c" class:ox={k === 'o'} class:mais={(q === 'mac' ? 'o' : q ? 'c' : '') === k} /><text x={p[0]} y={p[1] + 5} text-anchor="middle" class="bola-t">{{ me: 'CH₃', c: q && q !== 'mac' ? 'C⁺' : 'C', o: q === 'mac' ? 'O⁺' : 'O', a: q === 'mac' ? '•CH₂' : 'CH₂', b: 'CH₂', g: q === 'mac' ? 'CH₂' : 'CH₃' }[k]}</text></g>{/each}
    <path d="M 30 262 H 344" class="eixo" />{#each [43, 58, 71, 86] as m (m)}{#if m === 86 || achou.includes(m)}<path d={`M ${X(m)} 262 V 222`} class="pico" class:mac={m === 58} />{/if}<text x={X(m)} y="280" text-anchor="middle" class="rot">{m}</text>{/each}<text x="344" y="296" text-anchor="end" class="rot">m/z (sem alturas)</text>
    {#if !q}{#each HS as h (h.id)}{@const c = A[h.id]}<path d={`M ${c[0] + (h.x - c[0]) * 0.4} ${c[1] + (h.y - c[1]) * 0.4} L ${h.x} ${h.y}`} class="lh" /><Peca casa={{ x: h.x, y: h.y }} w={44} h={44} raio={26} mostrarLugares={false} alvos={[{ id: 'o', x: 116, y: 58, nome: 'oxigênio' }]} rotulo={{ a: 'H do primeiro carbono', b: 'H do segundo carbono', g: 'H do terceiro carbono' }[h.id]!} aoencaixar={() => { if (h.id === 'g') faz('mac'); else curto = h.anel; }}><circle r="11" class="h" /><text y="5" text-anchor="middle" class="bola-t">H</text></Peca>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if achou.length === 3}{R[q]?.t ?? ''} Com 43, 58 e 71 na mão, a cadeia da cetona está decifrada.
    {:else if q}{R[q].t}
    {:else if curto}Não alcança: seria um anel de {curto} átomos, apertado demais. Qual H chega com folga?
    {:else}Cetona de massa 86. Toque numa ligação vizinha à C=O para cortar, ou leve um H até o oxigênio. {achou.length ? `Já achou ${achou.length} de 3.` : 'Há três picos a descobrir.'}{/if}
  </p>
  {#if q}<button type="button" class="recomecar" onclick={() => { q = ''; curto = 0; if (achou.length === 3) achou = []; }}>{achou.length === 3 ? 'Recomeçar' : 'Molécula inteira'}</button>{/if}
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 3.4; } .li.alvo { stroke: var(--destaque); stroke-width: 5; } .li.nova { stroke: var(--acidos); } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; pointer-events: none; } .c + text { pointer-events: none; font-size: 12px; } .c.ox { fill: var(--erro-suave); stroke: var(--erro); } .c.mais { fill: var(--aviso-suave); stroke: var(--aviso); } .h { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .lh { stroke: var(--texto-secundario); stroke-width: 2; } .pico { stroke: var(--destaque); stroke-width: 6; } .pico.mac { stroke: var(--erro); }
</style>
