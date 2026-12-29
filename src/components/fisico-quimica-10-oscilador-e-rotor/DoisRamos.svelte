<script lang="ts">
  // Cena 6 (âncora): levar moléculas do nível de baixo ao de cima. Só ΔJ = ±1 vale; as linhas montam os ramos P e R.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { linha, lotacao } from '../../lib/fisico-quimica-10-oscilador-e-rotor';
  let { descricao }: { descricao: string } = $props();
  const P = lotacao(298), M = Math.max(...P), JS = [0, 1, 2, 3, 4, 5], YB = (J: number) => 204 - J * (J + 1) * 1.55 - J * 4, YC = (J: number) => 88 - J * (J + 1) * 1.15 - J * 5;
  let J = $state(2), l = $state<{ a: number; b: number }[]>([]), erro = $state<'' | 'q' | 'longe'>(''), ult = $state<{ a: number; b: number } | null>(null), todas = $state(false);
  const X = (d: number) => 180 + d * 1.02, xj = (j: number) => 62 + j * 47;
  function sobe(id: string) { const b = +id; if (linha(J, b) === null) { erro = b === J ? 'q' : 'longe'; return; } erro = ''; ult = { a: J, b }; if (!l.some((q) => q.a === J && q.b === b)) l = [...l, { a: J, b }]; }
  const R = $derived(l.filter((q) => q.b > q.a).length), Pn = $derived(l.length - R), pronto = $derived(todas || (R >= 3 && Pn >= 3));
  const TOD = Array.from({ length: 11 }, (_, j) => [{ a: j, b: j + 1 }, ...(j ? [{ a: j, b: j - 1 }] : [])]).flat();
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Dois ramos e um buraco">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <text x="352" y="20" text-anchor="end" class="rot-b">v = 1</text><text x="352" y="122" text-anchor="end" class="rot-b">v = 0</text>
    {#each JS as j (j)}<path d={`M ${xj(j) - 19} 88 H ${xj(j) + 19}`} class="niv" /><text x={xj(j)} y="106" text-anchor="middle" class="rot">{j}</text><path d={`M ${xj(j) - 19} 190 H ${xj(j) + 19}`} class="niv" class:eu={j === J} /><text x={xj(j)} y="209" text-anchor="middle" class="rot">{j}</text>{#if j !== J}<rect x={xj(j) - 23} y="146" width="46" height="66" class="toque" role="button" tabindex="0" aria-label={`Escolher moléculas do nível J = ${j}`} onclick={() => { J = j; erro = ''; }} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); J = j; erro = ''; } }} />{/if}{/each}<text x="12" y="92" class="rot">J′</text><text x="12" y="194" class="rot">J</text>
    {#if ult}<path d={`M ${xj(ult.a)} 172 L ${xj(ult.b)} 98`} class={ult.b > ult.a ? 'ar' : 'ap'} />{/if}
    <!-- espectro -->
    <path d="M 14 304 H 346" class="eixo" /><path d="M 180 232 V 310" class="guia-c" />{#each todas ? TOD : l as q (`${q.a}-${q.b}`)}{@const d = linha(q.a, q.b)!}{#if Math.abs(d) < 162}<path d={`M ${X(d)} 303 V ${303 - (P[q.a] / M) * 62}`} class={q.b > q.a ? 'lr' : 'lp'} />{/if}{/each}<text x="60" y="326" text-anchor="middle" class="rot-b cp">ramo P</text><text x="180" y="328" text-anchor="middle" class="rot">centro</text><text x="300" y="326" text-anchor="middle" class="rot-b cr">ramo R</text>
    <Peca casa={{ x: xj(J), y: 176 }} w={50} h={56} raio={34} alvos={JS.map((j) => ({ id: String(j), x: xj(j), y: 74, nome: `J = ${j} do nível vibracional 1` }))} rotulo={`Molécula em J = ${J}`} aoencaixar={sobe}><circle cx="-7" r="10" class="cl" /><circle cx="9" r="7" class="h" /></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if pronto && !erro}Dois ramos e um buraco no meio. O fóton faz a molécula vibrar e, junto, girar um degrau a mais ou a menos. Nunca o mesmo: por isso o centro fica vazio.
    {:else if erro === 'q'}J não mudou, e isso é proibido no HCl: o fóton traz rotação e precisa entregá-la. Tente o vizinho.
    {:else if erro === 'longe'}Só um degrau por vez: J pode ir para {J ? `${J - 1} ou ` : ''}{J + 1}.
    {:else if ult}{ult.b > ult.a ? `J subiu de ${ult.a} para ${ult.b}: linha à direita, ramo R.` : `J caiu de ${ult.a} para ${ult.b}: linha à esquerda, ramo P.`} Leve outras. {R} em R, {Pn} em P; faltam para três de cada.
    {:else}Leve a molécula do andar de baixo para um nível J do andar de cima. Quais saltos a luz permite? Toque noutro J para mudar de molécula.{/if}
  </p>
  <div class="linha">{#if pronto && !todas}<button type="button" class="recomecar" onclick={() => (todas = true)}>Ver o espectro completo</button>{/if}{#if l.length}<button type="button" class="recomecar" onclick={() => { l = []; ult = null; erro = ''; todas = false; }}>Recomeçar</button>{/if}</div>
</section>

<style>
  .niv { stroke: var(--texto-secundario); stroke-width: 2.4; } .niv.eu { stroke: var(--destaque); } .ar, .ap { stroke-width: 2.6; stroke-dasharray: 5 4; } .ar, .lr { stroke: var(--acidos); } .ap, .lp { stroke: var(--redox); } .lr, .lp { stroke-width: 4; } .cp { fill: var(--redox); } .cr { fill: var(--acidos); } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .h { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
</style>
