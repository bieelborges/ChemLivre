<script lang="ts">
  // Cena 6b: titule 100 mL de água até o azul e veja quanto CaCO₃ equivaleria em um litro.
  import '../figura-viva/estilo.css';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { DUREZA, durezaMgCaCO3PorLitro } from '../../lib/analitica-volumetria-complexacao';
  let { descricao }: { descricao: string } = $props();
  const X = DUREZA.exemplo_nosso, A = [{ n: 'água A', v: X.vEdta_mL }, { n: 'água B', v: 4.8 }, { n: 'água C', v: 27.3 }], MAX = 30;
  let k = $state(0), v = $state(0);
  const a = $derived(A[k]!), virou = $derived(v >= a.v), D = $derived(durezaMgCaCO3PorLitro(v, X.cEdta, X.vAmostra_mL)), certo = $derived(durezaMgCaCO3PorLitro(a.v, X.cEdta, X.vAmostra_mL)), h = $derived(virou ? D / 5 : 0);
</script>

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="A dureza da água">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <Titulador x={92} {v} vMax={MAX} nome="EDTA para a dureza" cor={virou ? '#2f5fc4' : '#8e2248'} opaco={0.85} aogotejar={(d) => (v = Math.min(MAX, v + d))} />
    <text x="114" y="38" class="rot-b">EDTA {fmt(X.cEdta, 4)} mol/L</text><text x="92" y="318" text-anchor="middle" class="rot-b">100 mL da {a.n}</text>
    <!-- jarra de 1 L com o CaCO₃ equivalente -->
    <path d="M 236 100 V 276 Q 236 288 248 288 H 336 Q 348 288 348 276 V 100 M 348 130 Q 380 134 378 180 Q 376 220 348 222" class="vidro-c" /><path d="M 237 120 H 347 V 276 Q 347 287 336 287 H 248 Q 237 287 237 276 Z" class="agua" />
    {#if virou}<path d={`M 237 ${286 - h * 0.7} Q 292 ${286 - h * 1.25} 347 ${286 - h * 0.7} V 276 Q 347 287 336 287 H 248 Q 237 287 237 276 Z`} class="cal" /><text x="292" y="170" text-anchor="middle" class="simb">{fmt(D, 0)} mg</text><text x="292" y="190" text-anchor="middle" class="rot">como CaCO₃</text>{/if}<text x="292" y="318" text-anchor="middle" class="rot-b">em 1 litro</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if v < 0.05}Pingue EDTA até o vinho virar azul. O EDTA conta Ca²⁺ e Mg²⁺ juntos.
    {:else if !virou}Ainda há Ca²⁺ ou Mg²⁺ solto.
    {:else}{v - a.v > 0.4 ? `Passou do ponto: com ${fmt(a.v)} mL já estava azul, e a dureza real é ${fmt(certo, 0)} mg/L.` : `Azul com ${fmt(v)} mL: ${fmt(D, 0)} mg de CaCO₃ por litro.`} Compare com outra água.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => (v = 0)}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % 3; v = 0; }}>Trocar a água</button></div>
</section>

<style>.agua { fill: var(--destaque-suave); opacity: 0.7; } .cal { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; }</style>
