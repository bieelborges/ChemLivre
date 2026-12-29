<script lang="ts">
  // Cena 3: doze caudas de uma membrana de E. coli. Tocar dobra ou estica; conferir compara com a composição medida.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { dobradasEcoli } from '../../lib/bioquimica-05-lipideos';
  let { descricao }: { descricao: string } = $props();

  const TS = [10, 20, 30, 40];
  let i = $state(1), dob = $state(Array.from({ length: 12 }, (_, k) => k % 4 === 1)), conf = $state(false), feitas = $state<Record<number, number>>({});
  const T = $derived(TS[i]), n = $derived(dob.filter(Boolean).length), certo = $derived(dobradasEcoli(T)), dif = $derived(n - certo);
  const mudar = (k: number) => { dob = dob.map((v, j) => (j === k ? !v : v)); conf = false; };
  const irPara = (k: number) => { i = Math.max(0, Math.min(3, k)); conf = false; };
  function conferir() { conf = true; if (Math.abs(n - certo) <= 1) feitas = { ...feitas, [T]: certo }; }
  const X = (k: number) => 40 + (k % 6) * 42, cima = (k: number) => k < 6;
  const ty = (k: number) => 226 - k * 56;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A membrana no frio">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="14" y="20" width="262" height="224" rx="14" class="meio" style={`opacity:${0.35 + (3 - i) * 0.2}`} />
    {#each dob as v, k (k)}
      <g transform={`translate(${X(k)} ${cima(k) ? 62 : 202}) scale(1 ${cima(k) ? 1 : -1})`}>
        <path d={v ? 'M -5 8 V 30 L 12 56' : 'M -5 8 V 62'} class="cauda" class:torta={v} /><path d="M 6 8 V 30" class="cauda" style={v ? 'opacity:0.35' : ''} />{#if !v}<path d="M 6 30 V 62" class="cauda" />{/if}<circle r="12" class="cabeca" />
      </g>
      <rect x={X(k) - 21} y={cima(k) ? 46 : 134} width="42" height="86" class="toque" role="button" tabindex="0" aria-pressed={v} aria-label={`Cauda ${k + 1}, ${v ? 'dobrada: toque para esticar' : 'reta: toque para dobrar'}`} onclick={() => mudar(k)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mudar(k); } }} />
    {/each}
    <text x="145" y="264" text-anchor="middle" class="rot-b">{n} dobradas, {12 - n} retas</text>
    {#if conf}<text x="145" y="281" text-anchor="middle" class="rot">a bactéria usa {certo} de 12</text>{/if}
    <rect x="303" y="36" width="14" height="206" rx="7" class="vidro-c" /><rect x="306" y={ty(i)} width="8" height={240 - ty(i)} class="merc" />{#each TS as t, k (t)}<text x="296" y={ty(k) + 4} text-anchor="end" class="rot">{t}</text>{/each}<path d={`M 320 ${ty(i)} l 12 -8 v 16 Z`} class="alca" /><text x="312" y="26" text-anchor="middle" class="rot-b">{T} °C</text>
    <Alca x={326} y={ty(i)} rotulo="Temperatura da cultura" min={10} max={40} valor={T} texto={`${T} graus`} cursor="ns-resize" aomover={(p) => irPara(Math.round((226 - p.y) / 56))} aoseta={(s) => irPara(i + s)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !conf}Uma membrana dura demais trava; mole demais vaza. A {T} °C, quantas das 12 caudas a <em>E. coli</em> deixa dobradas? Toque nas caudas e confira. {Object.keys(feitas).length === 1 ? 'Agora outra temperatura.' : ''}
    {:else if dif > 1}Dobradas demais para {T} °C: a membrana ficaria fluida além da conta. Estique algumas.
    {:else if dif < -1}Retas demais para {T} °C: elas se empacotam e a membrana endurece. Dobre mais algumas.
    {:else}Isso: a {T} °C, a bactéria mantém perto de {certo} em cada 12. {Object.keys(feitas).length > 1 ? 'Quanto mais frio, mais dobras, e a fluidez fica quase a mesma.' : 'Mude a temperatura e ajuste de novo.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={conferir}>Conferir</button>
</section>

<style>
  .meio { fill: var(--destaque-suave); } .cauda { stroke: var(--solidos); stroke-width: 4; fill: none; stroke-linecap: round; stroke-linejoin: round; } .torta { stroke: var(--quimiometria); } .cabeca { fill: var(--redox); } .merc { fill: var(--erro); }
</style>
