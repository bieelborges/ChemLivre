<script lang="ts">
  // Cena 4: elástico com peso, a temperatura variável. ν = tanh(Fl/kT).
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { extensao } from '../../lib/fisico-quimica-17-polimeros';
  let { descricao }: { descricao: string } = $props();
  const NE = 14, S = 13.4, YT = (t: number) => 230 - ((t - 250) / 150) * 170;
  let W = $state(1), T = $state(300), fez = $state(''), quente = $state(false);
  const v = $derived(extensao(W, T)), H = $derived(40 + v * 140), dy = $derived(H / NE), dx = $derived(Math.sqrt(Math.max(0, S * S - dy * dy)));
  const fio = (x: number, f: number) => { let a = `M ${x} 30`, h = 0; for (let i = 0; i < NE; i++) { h = [1, 1, -1, -1, 1, -1, -1, 1, 1, -1, 1, -1, 1, -1][(i + f) % NE]; a += ` l ${(h * dx).toFixed(1)} ${dy.toFixed(1)}`; } return a; };
  const muda = (t: number) => { const n = lim(Math.round(t), 250, 400); if (n === T) return; fez = n > T ? 'sobe' : 'desce'; T = n; if (T > 370) quente = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Esquentar encolhe">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 60 26 H 220" class="sup" /><g class="mv">{#each [[110, 0], [140, 5], [170, 9]] as [x, f] (x)}<path d={fio(x, f)} class="fio" class:q={T > 340} />{/each}<path d={`M 100 ${32 + H} H 180 M 140 ${32 + H} v 12`} class="sup" />{#each Array.from({ length: W }, (_, i) => i) as i (i)}<rect x="116" y={44 + H + i * 18} width="48" height="16" rx="4" class="peso" />{/each}</g>
    <path d={`M 212 30 V ${32 + H} M 206 30 h 12 M 206 ${32 + H} h 12`} class="cota" /><text x="222" y={34 + H / 2} class="rot-b">{Math.round(H)}</text>
    <path d="M 306 50 V 236" class="tub" /><path d={`M 306 ${YT(T)} V 236`} class="mer" /><circle cx="306" cy="246" r="15" class="bul" /><circle cx="306" cy={YT(T)} r="11" class="pega" /><text x="334" y="48" text-anchor="middle" class="rot-b">{T} K</text>
    <Alca x={306} y={YT(T)} rotulo="Temperatura" min={250} max={400} valor={T} texto={`${T} kelvins, elástico com ${Math.round(H)}`} cursor="ns-resize" aomover={(p) => muda(250 + ((230 - p.y) / 170) * 150)} aoseta={(d) => muda(T + d * 15)} />
    {#if W < 3}<Peca casa={{ x: 46, y: 290 }} w={64} h={50} raio={90} mostrarLugares={false} alvos={[{ id: 'e', x: 140, y: 60 + H, nome: 'elástico' }]} rotulo="Peso" aoencaixar={() => { W++; fez = 'peso'; }}><rect x="-24" y="-10" width="48" height="20" rx="5" class="peso" /></Peca><text x="46" y="322" text-anchor="middle" class="rot">peso</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fez === 'sobe'}Esquentou e {quente ? 'encolheu, levantando o peso' : 'encolheu'}. O calor agita as cadeias, e há muito mais jeitos de estar enrolada que esticada.
    {:else if fez === 'desce'}Esfriou e cedeu: com menos agitação, o peso vence. Um arame faria o contrário.
    {:else if fez}Mais peso, cadeias mais retas. E agora, se esquentar?
    {:else}Um elástico segura um peso. Esquentando, ele estica ou encolhe? Aposte e puxe o termômetro.{/if}
  </p>
  {#if fez}<button type="button" class="recomecar" onclick={() => { W = 1; T = 300; fez = ''; quente = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .sup { stroke: var(--texto-secundario); stroke-width: 5; stroke-linecap: round; } .fio { fill: none; stroke: var(--destaque); stroke-width: 3; stroke-linejoin: round; } .fio.q { stroke: var(--erro); } .peso { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; } .cota { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; } .tub { stroke: var(--borda); stroke-width: 13; stroke-linecap: round; } .mer { stroke: var(--erro); stroke-width: 7; } .bul { fill: var(--erro); } .pega { fill: var(--destaque); }
</style>
