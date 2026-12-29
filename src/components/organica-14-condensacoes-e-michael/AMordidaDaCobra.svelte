<script lang="ts">
  // Cena 3: aldólica dentro da mesma molécula. O anel tenso se desfaz; o de cinco ou seis lados fica.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { anel, firme } from '../../lib/organica-14-condensacoes-e-michael';
  let { descricao }: { descricao: string } = $props();
  const M = [{ n: 6, co: [2, 5], nome: '2,5-hexanodiona', p: '3-metil-2-ciclopentenona' }, { n: 7, co: [2, 6], nome: '2,6-heptanodiona', p: '3-metil-2-ciclo-hexenona' }];
  let k = $state(0), lados = $state(0), t = $state(0), abriu = $state(0);
  const q = $derived(M[k]), dx = $derived(k ? 44 : 52), X = (i: number) => 180 + (i - (q.n + 1) / 2) * dx, Y = (i: number) => (i % 2 ? 122 : 94), ok = $derived(firme(lados));
  $effect(() => { if (lados && !ok) return correr((dt) => { t += dt; if (t > 1.8) { abriu = lados; lados = 0; t = 0; } }); });
  const poe = (de: number) => { lados = anel(de, q.co[1]); t = 0; };
  const R = $derived(26 + lados * 6), V = (i: number, r = R) => { const a = (2 * Math.PI * i) / lados - Math.PI / 2; return { x: 180 + r * Math.cos(a), y: 138 + r * Math.sin(a) }; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A cadeia que morde o rabo">
  <svg viewBox="0 0 360 270" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="22" text-anchor="middle" class="rot-b">{ok && lados ? q.p : q.nome}</text>
    {#if lados}<polygon points={Array.from({ length: lados }, (_, i) => `${V(i).x},${V(i).y}`).join(' ')} class="an" class:ok />{#if ok}<path d={`M ${V(0).x - 4} ${V(0).y} v -26 M ${V(0).x + 4} ${V(0).y} v -26 M ${V(1, R - 9).x} ${V(1, R - 9).y} L ${V(2, R - 9).x} ${V(2, R - 9).y} M ${V(2).x} ${V(2).y} L ${V(2, R + 26).x} ${V(2, R + 26).y}`} class="lig" /><circle cx={V(0).x} cy={V(0).y - 34} r="14" class="g o" /><text x={V(0).x} y={V(0).y - 29} text-anchor="middle" class="bola-t">O</text><circle cx={V(2, R + 38).x} cy={V(2, R + 38).y} r="16" class="g" /><text x={V(2, R + 38).x} y={V(2, R + 38).y + 5} text-anchor="middle" class="bola-t">CH₃</text><circle cx="306" cy="70" r="18" class="agua" /><text x="306" y="75" text-anchor="middle" class="bola-t">H₂O</text>{/if}<text x="180" y="258" text-anchor="middle" class="rot-b">{lados} lados</text>
    {:else}<polyline points={Array.from({ length: q.n }, (_, i) => `${X(i + 1)},${Y(i + 1)}`).join(' ')} class="lig" />{#each q.co as c (c)}<path d={`M ${X(c) - 4} ${Y(c)} V ${Y(c) + (c % 2 ? 42 : -42)} M ${X(c) + 4} ${Y(c)} V ${Y(c) + (c % 2 ? 42 : -42)}`} class="lig" /><circle cx={X(c)} cy={Y(c) + (c % 2 ? 48 : -40)} r="14" class="g o" /><text x={X(c)} y={Y(c) + (c % 2 ? 53 : -35)} text-anchor="middle" class="bola-t">O</text>{/each}{#each Array.from({ length: q.n }) as _, i (i)}<circle cx={X(i + 1)} cy={Y(i + 1)} r="12" class="g" class:alvo={i + 1 === q.co[1]} /><text x={X(i + 1)} y={Y(i + 1) + 5} text-anchor="middle" class="bola-t">{i + 1}</text>{/each}
      {#each [1, 3] as d (k + '-' + d)}<Peca casa={{ x: X(d), y: Y(d) }} w={46} h={50} raio={30} mostrarLugares={false} alvos={[{ id: 'c', x: X(q.co[1]), y: Y(q.co[1]), nome: `carbonila ${q.co[1]}` }]} rotulo={`Carbono ${d}`} aoencaixar={() => poe(d)}><circle r="16" class="g n" /><text y="5" text-anchor="middle" class="bola-t">{d}</text></Peca>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if lados && ok}Anel de {lados} lados, sem tensão: perde água e fica. {k ? 'A cadeia maior deu um anel maior, e de novo só o folgado.' : 'Experimente uma cadeia mais longa.'}
    {:else if lados}Fechou com só {lados} lados, muito apertado…
    {:else if abriu}O anel de {abriu} lados se abriu: cada passo tem volta, e a molécula procura o arranjo mais estável. Tente o outro carbono.
    {:else}A mesma molécula doa e recebe. Os carbonos 1 e 3, em azul, podem atacar a carbonila {q.co[1]}. Aposte qual anel dura.{/if}
  </p>
  {#if lados && ok}<button type="button" class="recomecar" onclick={() => { k = 1 - k; lados = 0; abriu = 0; }}>{k ? 'Voltar à primeira' : 'Cadeia mais longa'}</button>{/if}
</section>

<style>
  .an { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 3.4; stroke-linejoin: round; } .an.ok { fill: var(--acidos-suave); stroke: var(--texto); stroke-width: 2.6; } .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.alvo { fill: var(--aviso-suave); stroke: var(--aviso); } .g.n { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.8; } .agua { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-dasharray: 4 3; }
</style>
