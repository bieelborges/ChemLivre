<script lang="ts">
  // Cena 6: câmara com mitocôndrias e eletrodo de O₂. Cada frasco pingado acrescenta um trecho às duas curvas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { camara, type Frasco } from '../../lib/bioquimica-09-ciclo-e-fosforilacao-oxidativa';
  let { descricao }: { descricao: string } = $props();
  const F: { id: Frasco; c: string }[] = [{ id: 'succinato', c: 'a' }, { id: 'ADP', c: 'b' }, { id: 'oligomicina', c: 'd' }, { id: 'DNP', c: 'e' }, { id: 'cianeto', c: 'f' }];
  let seq = $state<Frasco[]>([]), t = $state(0);
  $effect(() => { if (t < seq.length) return correr((dt) => (t = Math.min(seq.length, t + dt * 0.9))); });
  // pontos acumulados em cada fim de trecho
  const pts = $derived.by(() => { const o = [0], a = [0]; seq.forEach((_, i) => { const v = camara(seq.slice(0, i + 1)); o.push(o[i] + v.o2); a.push(a[i] + v.atp); }); return { o, a }; });
  const X = (q: number) => 30 + q * 41, Y = (q: number) => 176 - q * 32, v = $derived(camara(seq)), ult = $derived(seq[seq.length - 1]);
  const linha = (p: number[]) => { const u = Math.min(t, p.length - 1), n = Math.floor(u), f = u - n; const r = p.slice(0, n + 1).map((q, i) => `${X(i)},${Y(q)}`); if (f > 0 && p[n + 1] !== undefined) r.push(`${X(u)},${Y(p[n] + (p[n + 1] - p[n]) * f)}`); return r.join(' '); };
  const calor = $derived(v.o2 > 0.5 && !v.atp);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Queimar sem produzir">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 30 14 V 176 H 238" class="eixo" /><text x="36" y="24" class="rot-b co">O₂ gasto</text><text x="36" y="42" class="rot-b ca">ATP feito</text><text x="238" y="194" text-anchor="end" class="rot">tempo</text>{#each seq as s, i (s)}<path d={`M ${X(i)} 176 v -8`} class="eixo" />{/each}
    {#if seq.length}<polyline points={linha(pts.o)} class="lo" /><polyline points={linha(pts.a)} class="la" />{/if}
    <rect x="252" y="40" width="96" height="136" rx="12" class="vaso" /><rect x="256" y="66" width="88" height="106" rx="8" class="liq" class:quente={calor} />{#each [[278, 94], [320, 112], [284, 144]] as [x, y], i (i)}<ellipse cx={x} cy={y} rx="18" ry="10" class="mito" transform={`rotate(${i * 24 - 20} ${x} ${y})`} /><path d={`M ${x - 10} ${y} q 3 -7 6 0 t 6 0 t 6 0`} class="cri" />{/each}<text x="300" y="30" text-anchor="middle" class="rot">{calor ? 'esquentando' : 'mitocôndrias'}</text>
    {#each F as f, i (f.id)}{#if !seq.includes(f.id)}<g><Peca casa={{ x: 38 + i * 71, y: 262 }} w={66} h={76} raio={56} alvos={[{ id: 'v', x: 300, y: 112, nome: 'câmara' }]} rotulo={f.id === 'ADP' ? 'ADP e fosfato' : f.id} aoencaixar={() => (seq = [...seq, f.id])}><path d="M -8 -30 H 8 V -16 L 16 -6 V 22 Q 16 28 10 28 H -10 Q -16 28 -16 22 V -6 L -8 -16 Z" class={'fr ' + f.c} /><text y="46" text-anchor="middle" class="rot">{f.id === 'ADP' ? 'ADP + Pᵢ' : f.id}</text></Peca></g>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !seq.length}Meta: fazer as mitocôndrias gastarem O₂ sem produzir ATP. Elas precisam de comida: pingue um frasco por vez.
    {:else if seq.includes('cianeto')}Cianeto: a entrega ao O₂ parou, e com ela tudo o mais. {seq.includes('DNP') ? 'Nem o DNP ajuda.' : 'Recomece e tente outra ordem.'}
    {:else if calor}Conseguiu: O₂ gasto a toda, nenhum ATP. O DNP abre um atalho para os prótons, e a energia vira calor. A gordura marrom dos bebês faz isso de propósito.
    {:else if !seq.includes('succinato')}{ult === 'ADP' || ult === 'DNP' ? ult : ult[0].toUpperCase() + ult.slice(1)} sem comida: nada acontece. Falta o succinato.
    {:else if v.atp}As duas curvas sobem juntas: respirar e fazer ATP estão acoplados. Como separá-los?
    {:else if seq.includes('oligomicina')}A oligomicina tapou a ATP sintase, e a respiração parou junto. Sem saída, os prótons se acumulam e travam as bombas.
    {:else}Há comida, mas falta ADP: a respiração quase não anda. {seq.length > 1 ? '' : 'O que falta?'}{/if}
  </p>
  {#if seq.length}<button type="button" class="recomecar" onclick={() => { seq = []; t = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .co { fill: var(--erro); } .ca { fill: var(--acidos); } .lo, .la { fill: none; stroke-width: 3.6; stroke-linejoin: round; } .lo { stroke: var(--erro); } .la { stroke: var(--acidos); stroke-dasharray: 8 4; } .vaso { fill: none; stroke: var(--texto); stroke-width: 2.4; } .liq { fill: var(--destaque-suave); opacity: 0.6; } .liq.quente { fill: var(--erro-suave); opacity: 1; } .mito { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .cri { fill: none; stroke: var(--aviso); stroke-width: 1.6; } .fr { stroke: var(--texto); stroke-width: 1.8; } .a { fill: var(--aviso-suave); } .b { fill: var(--acidos-suave); } .d { fill: var(--redox-suave); } .e { fill: var(--solidos-suave); } .f { fill: var(--erro-suave); }
</style>
