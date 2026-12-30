<script lang="ts">
  // Cena 4: o pH sobe como maré. Cada grupo fica na altura do seu pKa; quando a maré passa, ele perde o H⁺. A curva da carga usa a mesma altura.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import CadeiaLateral, { PONTA } from './CadeiaLateral.svelte';
  import { lim } from '../figura-viva/gesto';
  import { aminoacidoPorTres, gruposDoAminoacido, cargaLiquida, pontoIsoeletrico, fracaoProtonada, curvaCarga } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { fmt, polilinha } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const LISTA = ['Gly', 'Ala', 'Asp', 'Cys', 'Tyr', 'His', 'Lys', 'Arg'], CA = { x: 262, y: 88 };
  let r = $state('Ala'), pH = $state(1), min = $state(1), max = $state(1), sobre = $state(false), trocou = $state(false);
  const aa = $derived(aminoacidoPorTres(r)), g = $derived(gruposDoAminoacido(aa)), pI = $derived(pontoIsoeletrico(g)), Z = $derived(cargaLiquida(pH, g));
  const y = (v: number) => 244 - v * 15.4, x = (z: number) => 142 + z * 17;
  const visto = $derived(polilinha(curvaCarga(g, min, Math.max(max, min + 0.01), 0.1).map((p) => ({ x: p.Z, y: p.pH })), x, y));
  const f = $derived(g.map((q) => fracaoProtonada(pH, q.pKa))), q = $derived(g.map((k, i) => (k.tipo === 'base' ? f[i] : f[i] - 1)));
  const achou = $derived(min <= pI + 0.05 && max >= pI - 0.05);
  const COR = ['c-acido', 'c-amina', 'c-r'];
  const ponto = $derived([{ x: 322, y: CA.y }, { x: 200, y: CA.y }, PONTA[r] ? { x: CA.x + PONTA[r].x, y: CA.y + PONTA[r].y } : null]);
  const mudar = (v: number) => { pH = Math.round(lim(v, 0, 14) * 10) / 10; min = Math.min(min, pH); max = Math.max(max, pH); };
  const trocar = (n: string) => { r = n; min = max = pH; trocou = true; };
  const sinal = (z: number) => (Math.abs(z) < 0.005 ? '0,00' : `${z > 0 ? '+' : '−'}${fmt(Math.abs(z), 2)}`);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Maré de pH num aminoácido">
  <svg viewBox="-6 0 366 330" class="cena-svg" role="group" aria-label={descricao}>
    <!-- tanque: a altura é o pH -->
    <text x="38" y="14" text-anchor="middle" class="rot-b">pH</text>
    <rect x="16" y={y(pH)} width="44" height={y(0) - y(pH) + 8} class="mare" /><path d={`M 16 22 V 246 Q 16 252 22 252 H 54 Q 60 252 60 246 V 22`} class="vidro-c" />
    {#each [0, 2, 4, 6, 8, 10, 12, 14] as v (v)}<path d={`M 16 ${y(v)} h 6`} class="eixo" /><text x="12" y={y(v) + 4} text-anchor="end" class="rot">{v}</text>{/each}
    {#each g as k, i (k.rotulo)}<path d={`M 60 ${y(k.pKa)} H 172`} class="guia-c fina" /><circle cx="60" cy={y(k.pKa)} r="5.5" class={COR[i]} /><text x="70" y={y(k.pKa) - 4} class="rot p">{fmt(k.pKa, 2)}</text>{/each}
    <!-- curva da carga, revelada por onde a maré passou -->
    <path d={`M ${x(0)} 22 V 250`} class="eixo" />{#each [-2, -1, 1, 2] as z (z)}<path d={`M ${x(z)} 247 v 5`} class="eixo" />{/each}<text x={x(-2)} y="265" text-anchor="middle" class="rot">−2</text><text x={x(0)} y="265" text-anchor="middle" class="rot">carga 0</text><text x={x(2)} y="265" text-anchor="middle" class="rot">+2</text>
    <polyline points={visto} class="rastro" />
    {#if achou}<path d={`M 60 ${y(pI)} H ${x(0)}`} class="pi" /><circle cx={x(0)} cy={y(pI)} r="5" class="pi-p" /><text x={x(0) - 8} y={y(pI) + 14} text-anchor="end" class="rot-b">pI {fmt(pI, 2)}</text>{/if}
    <circle cx={x(Z)} cy={y(pH)} r="6" class="ponto" />
    <!-- molécula -->
    <g>
      {#each [0, 1] as i (i)}<ellipse cx={ponto[i]!.x + (i ? 6 : 2)} cy={CA.y} rx="28" ry="18" class="halo-q" class:pos={q[i] > 0} style={`opacity:${Math.abs(q[i])}`} />{/each}
      <path d={`M ${CA.x} ${CA.y} H 304 M ${CA.x} ${CA.y} H 230 M ${CA.x} ${CA.y} V 62`} class="lig" /><text x={CA.x} y="57" text-anchor="middle" class="simb">H</text>
      <text x="226" y={CA.y + 5} text-anchor="end" class="simb am">{f[1] > 0.5 ? 'H₃N⁺' : 'H₂N'}</text><text x="304" y={CA.y + 5} class="simb ac">{f[0] > 0.5 ? 'COOH' : 'COO⁻'}</text>
      <g style={`transform: translate(${CA.x}px, ${CA.y}px)`} class="cr"><CadeiaLateral {r} carga={q[2] ?? 0} protonado={(f[2] ?? 1) > 0.5} /></g>
      {#if sobre}<circle cx={CA.x} cy={CA.y + 40} r="24" class="lugar vivo" />{/if}
      <!-- H⁺ que sai: visível em torno do pKa -->
      {#each ponto as p, i (i)}{#if p && f[i] > 0.02 && f[i] < 0.98}<g style={`transform: translate(${p.x + (i === 2 ? 30 + (1 - f[i]) * 14 : i ? -4 : 6)}px, ${i === 2 ? p.y : p.y - 22 - (1 - f[i]) * 22}px); opacity:${Math.min(1, 5 * f[i] * (1 - f[i]))}`}><circle r="10" class="proton" /><text y="4" text-anchor="middle" class="bola-t cl">H⁺</text></g>{/if}{/each}
    </g>
    <text x="352" y="16" text-anchor="end" class="rot">{aa.nome.toLowerCase()} em pH {fmt(pH, 1)}</text><text x="352" y="38" text-anchor="end" class="simb">carga {sinal(Z)}</text>
    <Alca x={38} y={y(pH)} w={60} h={48} rotulo="Maré de pH" min={0} max={14} valor={pH} texto={`pH ${fmt(pH, 1)}, carga ${sinal(Z)}`} cursor="ns-resize" aomover={(p) => mudar((244 - p.y) / 15.4)} aoseta={(d) => mudar(pH + d * 0.2)} />
    <path d={`M 16 ${y(pH)} H 60`} class="nivel" /><rect x="29" y={y(pH) - 5} width="18" height="10" rx="5" class="alca" />
    <!-- cadeias laterais na bandeja -->
    <path d="M 4 276 H 356" class="prateleira" />
    {#each LISTA as n, i (n)}<Peca casa={{ x: 25 + i * 44.3, y: 302 }} alvos={[{ id: n, x: CA.x, y: CA.y + 40, nome: 'cadeia lateral da molécula' }]} raio={62} w={44} h={52} rotulo={`Cadeia lateral de ${aminoacidoPorTres(n).nome.toLowerCase()}`} mostrarLugares={false} aomover={(p) => (sobre = !!p)} aoencaixar={trocar}>{#snippet children()}<g class:atual={n === r}><rect x="-20" y="-23" width="40" height="46" rx="8" class="ficha-r" /><g transform={`translate(${n === 'Tyr' || n === 'His' ? 0 : -4} -19) scale(.25)`}><CadeiaLateral r={n} rotulo={false} /></g><text y="18" text-anchor="middle" class="rot-b">{n}</text></g>{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if max < 1.5 && !trocou}Em pH 1 todos os grupos seguram o seu H⁺, e a carga é +1. Puxe a maré para cima. Em que altura a carga chega a zero?
    {:else if r === 'His' && pH >= 6.8 && pH <= 7.6}No pH do sangue, o anel da histidina está perto do seu pKa ({fmt(6, 1)}): entrega e recebe H⁺ com facilidade.
    {:else if !achou}Carga {sinal(Z)}. Cada bolinha colorida no tanque é um grupo, na altura do seu pKa: quando a maré passa por ela, o H⁺ vai embora.
    {:else if Math.abs(pH - pI) < 0.16}Ponto isoelétrico: as cargas + e − existem, mas se cancelam. É o zwitterion. Troque a cadeia lateral: arraste outra da bandeja até a molécula.
    {:else if aa.tipoR}{aa.nome}: o terceiro grupo leva o pI para {fmt(pI, 2)}. Ele é a média dos dois pKa que cercam a carga zero.
    {:else}{aa.nome}: longe do pI ({fmt(pI, 2)}), a carga é {sinal(Z)}. Entre os dois pKa a curva fica quase em pé sobre o zero.{/if}
  </p>
</section>

<style>
  .mare { fill: var(--destaque-suave); } .nivel { stroke: var(--destaque); stroke-width: 3; pointer-events: none; } .fina { stroke-width: 0.8; opacity: 0.55; }
  .c-acido { fill: var(--erro); } .c-amina { fill: var(--quimiometria); } .c-r { fill: var(--redox); } .ac { fill: var(--erro); } .am { fill: var(--quimiometria); } .rot.p { paint-order: stroke; stroke: var(--superficie); stroke-width: 3px; }
  .rastro { fill: none; stroke: var(--acidos); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; } .pi { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 3 3; } .pi-p { fill: var(--texto); }
  .halo-q { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.4; } .halo-q.pos { fill: var(--quimiometria-suave); stroke: var(--quimiometria); }
  .proton { fill: var(--aviso); stroke: var(--texto); stroke-width: 1.2; } .cl { fill: var(--superficie); } .prateleira { stroke: var(--borda); stroke-width: 2; }
  .ficha-r { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.5; } .atual .ficha-r { stroke: var(--redox); stroke-width: 2.4; fill: var(--redox-suave); } .cr { pointer-events: none; }
</style>
