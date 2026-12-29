<script lang="ts">
  // Cena 3: a base disputa o próton do etino numa balança de pKa; o acetileto formado ataca um brometo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { base, dados, logK, tiraProton } from '../../lib/organica-06-alquinos-radicais';
  let { descricao }: { descricao: string } = $props();

  let tentou = $state<string | null>(null), anion = $state(false), fim = $state<'cadeia' | 'elimina' | null>(null);
  const incl = $derived(tentou ? Math.max(-16, Math.min(16, logK(tentou) * 1.4)) : 0);
  const X0 = 96, Y = 70;
  function usar(id: string) { tentou = id; if (tiraProton(id)) anion = true; }
  const deNovo = () => { tentou = null; anion = false; fim = null; };
  const b = $derived(tentou ? base(tentou) : null);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Roubar o próton do alcino">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <!-- etino ou acetileto -->
    {#if fim !== 'elimina'}
      <line x1={X0 - 42} y1={Y} x2={X0} y2={Y} class="lig" />{#each [-7, 0, 7] as d (d)}<line x1={X0} y1={Y + d} x2={X0 + 62} y2={Y + d} class="lig" />{/each}
      <circle cx={X0 - 42} cy={Y} r="12" class="bola" /><text x={X0 - 42} y={Y + 4} text-anchor="middle" class="bola-t">H</text>
      {#if fim === 'cadeia'}<line x1={X0 + 62} y1={Y} x2={X0 + 138} y2={Y} class="lig" /><rect x={X0 + 112} y={Y - 16} width="62" height="32" rx="16" class="bola grupo" /><text x={X0 + 143} y={Y + 5} text-anchor="middle" class="bola-t">C₄H₉</text>
      {:else if !anion}<line x1={X0 + 62} y1={Y} x2={X0 + 108} y2={Y} class="lig" /><circle cx={X0 + 108} cy={Y} r="13" class="bola novo" /><text x={X0 + 108} y={Y + 4} text-anchor="middle" class="bola-t">H</text>{/if}
      {#each [X0, X0 + 62] as x (x)}<circle cx={x} cy={Y} r="13" class="bola carb" /><text {x} y={Y + 4} text-anchor="middle" class="bola-t claro">C</text>{/each}
    {/if}
    {#if !anion}
      <!-- balança: cada prato é um ácido; o que sobe perde o próton -->
      <g style={`transform: rotate(${incl}deg)`} class="trave"><line x1="-82" y1="0" x2="82" y2="0" class="lig" />
        <text x="-82" y="-12" text-anchor="middle" class="rot-b">H–C≡C–H</text><text x="-82" y="22" text-anchor="middle" class="rot">pKa {dados.pka.etino}</text>
        <text x="82" y="-12" text-anchor="middle" class="rot-b">{b?.acido ?? '?'}</text>{#if b}<text x="82" y="22" text-anchor="middle" class="rot">pKa {String(b.pka).replace('.', ',')}</text>{/if}</g>
      <path d="M 180 156 l -12 26 h 24 Z" class="apoio" />
      {#each dados.pka.bases as q, k (q.id)}
        <Peca casa={{ x: 72 + k * 108, y: 250 }} w={92} h={46} raio={60} alvos={[{ id: 'h', x: X0 + 108, y: Y, nome: 'hidrogênio do etino' }]} rotulo={`Base ${q.formula}`} aoencaixar={() => usar(q.id)}><rect x="-42" y="-17" width="84" height="34" rx="17" class="bola base" class:usada={tentou === q.id} /><text y="5" text-anchor="middle" class="bola-t">{q.formula}</text></Peca>
      {/each}
    {:else if !fim}
      <g transform="translate(76 222)"><text y="42" text-anchor="middle" class="rot">1-bromobutano</text><rect x="-52" y="-16" width="58" height="32" rx="16" class="bola grupo" /><text x="-23" y="5" text-anchor="middle" class="bola-t">C₄H₉</text><line x1="6" y1="0" x2="30" y2="0" class="lig" /><circle cx="42" r="15" class="bola bromo" /><text x="42" y="5" text-anchor="middle" class="bola-t">Br</text></g>
      <g transform="translate(276 222)"><text y="42" text-anchor="middle" class="rot">bromociclo-hexano</text><path d="M 0 -26 L 22 -13 L 22 13 L 0 26 L -22 13 L -22 -13 Z" class="lig" /><line x1="22" y1="-13" x2="40" y2="-24" class="lig" /><circle cx="50" cy="-28" r="14" class="bola bromo" /><text x="50" y="-23" text-anchor="middle" class="bola-t">Br</text></g>
      <Peca casa={{ x: X0 + 90, y: Y }} raio={66} w={54} alvos={[{ id: 'cadeia', x: 82, y: 218, nome: '1-bromobutano' }, { id: 'elimina', x: 282, y: 214, nome: 'bromociclo-hexano' }]} rotulo="Par de elétrons do acetileto" aoencaixar={(i) => (fim = i as 'cadeia' | 'elimina')}><circle r="16" class="bola par-e" /><text y="5" text-anchor="middle" class="bola-t claro">:⁻</text></Peca>
    {:else if fim === 'elimina'}
      <path d="M 120 90 L 150 107 L 150 141 L 120 158 L 90 141 L 90 107 Z M 144 111 V 137" class="lig" /><text x="120" y="186" text-anchor="middle" class="rot">ciclo-hexeno</text>
      <text x="255" y="124" text-anchor="middle" class="rot-b">H–C≡C–H</text><text x="255" y="146" text-anchor="middle" class="rot">de volta ao começo</text>
    {:else}<text x="180" y="130" text-anchor="middle" class="rot-b">1-hexino: quatro carbonos a mais</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim === 'cadeia'}O par atacou o carbono do brometo e o Br⁻ saiu: nasceu uma ligação C–C. O 1-hexino ainda tem um H na ponta, então dá para crescer do outro lado também.
    {:else if fim === 'elimina'}O carbono do anel é impedido demais. O acetileto é também uma base forte: tirou um H vizinho e saiu ciclo-hexeno. Alongar só funciona com brometo ou iodeto primário.
    {:else if anion}O amideto levou o próton: K = 10¹¹. Restou o acetileto, um carbono com par de elétrons e carga negativa. Leve esse par a um dos brometos.
    {:else if b}{b.formula} não consegue: {b.acido} (pKa {String(b.pka).replace('.', ',')}) é mais ácido que o etino, e o próton volta. A base precisa vir de um ácido com pKa acima de {dados.pka.etino}.
    {:else}O H da ponta de um alcino pode sair. Qual base consegue levá-lo? Arraste uma até ele.{/if}
  </p>
  <button type="button" class="recomecar" onclick={deNovo}>Recomeçar</button>
</section>

<style>
  .bola { fill: var(--superficie); } .carb.bola { fill: var(--texto-secundario); } .claro { fill: var(--superficie); } .grupo.bola { fill: var(--borda); }
  .novo.bola { fill: var(--destaque-suave); stroke: var(--destaque); } .bromo.bola { fill: var(--redox-suave); stroke: var(--redox); } .par-e.bola { fill: var(--quimiometria); }
  .base.bola { fill: var(--acidos-suave); stroke: var(--acidos); } .base.usada { stroke-dasharray: 4 3; }
  .trave { transform-origin: 0 0; translate: 180px 156px; transition: transform 0.6s; } .apoio { fill: var(--texto-secundario); }
  @media (prefers-reduced-motion: reduce) { .trave { transition: none; } }
</style>
