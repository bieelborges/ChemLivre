<script lang="ts">
  // Cena 6: roldana. A descida do Na⁺ (concentração + voltagem) levanta a glicose; a altura está em kJ/mol.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dGt, dados, naEntra, razaoGlicose } from '../../lib/bioquimica-05-lipideos';
  let { descricao }: { descricao: string } = $props();

  const C = dados.celula, UMA = dGt(C.Na_fora_mM, C.Na_dentro_mM), VOLT = naEntra - UMA;
  let n = $state(0), chute = $state(6), vistos = $state<number[]>([0]);
  const E = $derived(-n * naEntra), r = $derived(razaoGlicose(n));
  const ESC = 7, base = 236, yg = $derived(base - E * ESC), yc = $derived(base - chute * ESC);
  const por = () => { if (n < 2) { n++; if (!vistos.includes(n)) vistos = [...vistos, n]; } };
  const f1 = (v: number) => v.toFixed(1).replace('.', ',');
  const arred = (v: number) => (v < 1000 ? Math.round(v) : Math.round(v / 100) * 100).toLocaleString('pt-BR');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A carona do sódio">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <!-- escada de energia da glicose -->
    <line x1="296" x2="296" y1={base - 26 * ESC} y2={base} class="eixo" />{#each [0, 5, 10, 15, 20, 25] as e (e)}<path d={`M 292 ${base - e * ESC} h 8`} class="eixo" /><text x="306" y={base - e * ESC + 4} class="rot">{e}</text>{/each}<text x="296" y="46" text-anchor="middle" class="rot">kJ/mol</text>
    <path d={`M 286 ${yc} l -11 -7 v 14 Z`} class="alca vazia" /><line x1="196" x2="274" y1={yc} y2={yc} class="guia-c" />
    <!-- roldana -->
    <path d="M 60 24 H 250 M 100 24 V 34 M 230 24 V 34" class="lig" /><circle cx="100" cy="42" r="10" class="roda" /><circle cx="230" cy="42" r="10" class="roda" />
    <path d={`M 90 42 V ${84 + E * 4.6} M 100 32 H 230 M 240 42 V ${yg - 20}`} class="corda" />
    <!-- gancho com os Na⁺ -->
    <g class="vai" style={`transform: translate(90px, ${98 + E * 4.6}px)`}><path d="M 0 -14 V -4 M -26 -4 H 26" class="lig" />{#each Array(2) as _, j (j)}<circle cx={j ? 15 : -15} cy="12" r="14" class={j < n ? 'Na' : 'vaga'} />{#if j < n}<text x={j ? 15 : -15} y="16" text-anchor="middle" class="bola-t claro">Na⁺</text>{/if}{/each}</g>
    <!-- glicose -->
    <g class="vai" style={`transform: translate(240px, ${yg}px)`}><path d="M -30 0 L -18 -16 H 18 L 30 0 L 18 16 H -18 Z" class="glic" /><text y="4" text-anchor="middle" class="bola-t">glicose</text></g>
    <text x="252" y="264" text-anchor="middle" class="rot">dentro/fora, no máximo</text><text x="252" y="284" text-anchor="middle" class="simb">{arred(r)} : 1</text>
    <!-- o que puxa cada Na⁺ -->
    <text x="14" y="254" class="rot-b">cada Na⁺ solta</text><text x="14" y="270" class="rot">{f1(-UMA)} da concentração</text><text x="14" y="286" class="rot">+ {f1(-VOLT)} da voltagem</text>
    <Alca x={280} y={yc} w={44} rotulo="Previsão: até onde sobe a glicose com um sódio" min={0} max={25} valor={Math.round(chute)} texto={`${Math.round(chute)} quilojoules por mol`} cursor="ns-resize" aomover={(p) => (chute = lim((base - p.y) / ESC, 0, 25))} aoseta={(d) => (chute = lim(chute + d, 0, 25))} />
    {#if n < 2}<Peca casa={{ x: 30, y: 62 }} raio={60} alvos={[{ id: 'g', x: 90, y: 110 + E * 4.6, nome: 'gancho' }]} rotulo="Sódio de fora da célula" aoencaixar={por}><circle r="16" class="Na" /><text y="4" text-anchor="middle" class="bola-t claro">Na⁺</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n === 0}Sem Na⁺, a glicose só se iguala dos dois lados. Marque com a seta até onde um Na⁺ consegue erguê-la e pendure o primeiro.
    {:else if n === 1}Um Na⁺ que entra solta {f1(E)} kJ/mol{Math.abs(chute - E) < 1.5 ? ', bem o que você marcou' : `, e você marcou ${f1(chute)}`}. Dá para juntar até {arred(r)} vezes mais glicose dentro. E com dois: o dobro?
    {:else}A energia dobrou, {f1(E)} kJ/mol, mas a razão foi a cerca de {arred(r)} para 1: ela é uma exponencial. O transportador do intestino usa dois.{/if}
  </p>
  {#if n}<button type="button" class="recomecar" onclick={() => (n = 0)}>Tirar os pesos</button>{/if}
</section>

<style>
  .roda { fill: var(--borda); stroke: var(--texto); stroke-width: 2; } .corda { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .Na { fill: var(--solidos); stroke: var(--superficie); } .vaga { fill: none; stroke: var(--texto-secundario); stroke-dasharray: 3 3; } .claro { fill: var(--superficie); }
  .glic { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2; } .vai { transition: transform 0.7s ease; } @media (prefers-reduced-motion: reduce) { .vai { transition: none; } }
</style>
