<script lang="ts">
  // Cena 3: seis carbonos. Tocar nas ligações engrossa ou fecha o anel; cada gesto custa dois H.
  import '../figura-viva/estilo.css';
  import { cabe, hidrogenios } from '../../lib/organica-17-uv-iv-e-massas';
  let { descricao }: { descricao: string } = $props();
  const T = [{ h: 10, q: 2 }, { h: 6, q: 1 }], V = (k: number, r: number) => [180 + r * Math.cos((k * 60 - 60) * Math.PI / 180), 136 + r * Math.sin((k * 60 - 60) * Math.PI / 180)];
  let b = $state([1, 1, 1, 1, 1, 0]), k = $state(0), achou = $state<string[]>([]), aviso = $state(false), mexeu = $state(false);
  const hs = $derived(hidrogenios(b)), H = $derived(hs.reduce((a, x) => a + x, 0)), alvo = $derived(T[k]), pronto = $derived(achou.length >= alvo.q);
  const jeito = (v: number[]) => [v[5] ? 'um anel' : '', v.filter((x) => x === 2).length ? `${v.filter((x) => x === 2).length} ${v.filter((x) => x === 2).length === 1 ? 'dupla' : 'duplas'}` : '', v.filter((x) => x === 3).length ? `${v.filter((x) => x === 3).length} ${v.filter((x) => x === 3).length === 1 ? 'tripla' : 'triplas'}` : ''].filter(Boolean).join(' e ');
  function toca(i: number) {
    mexeu = true; const min = i === 5 ? 0 : 1, v = [...b]; v[i] = v[i] >= (i === 5 ? 2 : 3) ? min : v[i] + 1; aviso = false;
    if (!cabe(v)) { aviso = true; if (b[i] > min) { v[i] = min; b = v; } return; }
    b = v; if (hidrogenios(v).reduce((a, x) => a + x, 0) === alvo.h && !achou.includes(jeito(v))) achou = [...achou, jeito(v)];
  }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Faltam hidrogênios">
  <svg viewBox="0 0 360 286" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="24" class="rot-b">alvo: C₆H{alvo.h === 10 ? '₁₀' : '₆'}</text><text x="346" y="24" text-anchor="end" class="rot-b" class:ok={H === alvo.h}>agora: {H} H</text>
    {#each b as o, i (i)}{@const p = V(i, 62)}{@const q = V((i + 1) % 6, 62)}{@const nx = (p[1] - q[1]) / 62}{@const ny = (q[0] - p[0]) / 62}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={i === 5 ? 'Fechar ou abrir o anel' : `Ligação ${i + 1}, ordem ${o}`} onclick={() => toca(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(i); } }}><circle cx={(p[0] + q[0]) / 2} cy={(p[1] + q[1]) / 2} r="24" fill="transparent" />{#if o === 0}<path d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} class="vao" />{:else}{#each Array.from({ length: o }, (_, j) => (j - (o - 1) / 2) * 7) as d (d)}<path d={`M ${p[0] + nx * d} ${p[1] + ny * d} L ${q[0] + nx * d} ${q[1] + ny * d}`} class="li" class:alta={o > 1} />{/each}{/if}</g>{/each}
    {#each hs as h, i (i)}{@const p = V(i, 62)}<circle cx={p[0]} cy={p[1]} r="13" class="c" /><text x={p[0]} y={p[1] + 5} text-anchor="middle" class="bola-t">C</text>{#each Array.from({ length: h }, (_, j) => (j - (h - 1) / 2) * 24) as a (a)}{@const g = ((i * 60 - 60 + a) * Math.PI) / 180}<path d={`M ${180 + 76 * Math.cos(((i * 60 - 60) * Math.PI) / 180) + 0} ${136 + 76 * Math.sin(((i * 60 - 60) * Math.PI) / 180)} L ${180 + 96 * Math.cos(g)} ${136 + 96 * Math.sin(g)}`} class="lh" /><circle cx={180 + 102 * Math.cos(g)} cy={136 + 102 * Math.sin(g)} r="8.5" class="h" />{/each}{/each}
    {#each Array.from({ length: alvo.q }, (_, i) => i) as i (i)}<circle cx={24 + i * 20} cy="268" r="6" class="feito" class:sim={achou.length > i} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if pronto && k === 1}Quatro pares a menos: {achou[0]}. É o benzeno ou um parente dele. Quatro já faz suspeitar de um anel aromático.
    {:else if pronto}Dois jeitos: {achou.join('; ')}. A fórmula conta quantos pares de H faltam, e não onde. Outro aparelho decide.
    {:else if aviso}Não cabe: um carbono faz quatro ligações, e um anel de seis não aceita tripla nem duplas coladas.
    {:else if achou.length}Bateu com {achou[0]}. Agora ache outro jeito com a mesma fórmula.
    {:else if mexeu}{H > alvo.h ? `Sobram ${H - alvo.h} H. Cada ligação a mais, ou o anel, tira dois.` : H < alvo.h ? `Tirou demais: faltam ${alvo.h - H} H. Toque de novo numa ligação para voltar.` : 'Este jeito você já achou.'}
    {:else}Seis carbonos em cadeia seguram 14 H, mas a amostra tem {alvo.h}. Toque nas ligações, ou no vão, até a conta bater.{/if}
  </p>
  {#if pronto}<button type="button" class="recomecar" onclick={() => { k = 1 - k; b = [1, 1, 1, 1, 1, 0]; achou = []; mexeu = false; aviso = false; }}>{k ? 'Recomeçar' : 'Outra fórmula'}</button>{/if}
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 3.4; } .li.alta { stroke: var(--destaque); } .vao { stroke: var(--texto-secundario); stroke-width: 2.4; stroke-dasharray: 3 7; } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; pointer-events: none; } .c + text { pointer-events: none; } .h { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .lh { stroke: var(--texto-secundario); stroke-width: 1.8; } .ok { fill: var(--acidos); } .feito { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .feito.sim { fill: var(--acidos); stroke: var(--acidos); }
</style>
