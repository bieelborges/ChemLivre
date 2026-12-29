<script lang="ts">
  // Cena 2: esticar o eixo vertical até a curva virar reta; a régua que endireita diz a ordem.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { conc, curvatura, regua } from '../../lib/fisico-quimica-13-cinetica-integrada';
  let { descricao }: { descricao: string } = $props();
  const RE: { o: 0 | 1 | 2; q: number; nome: string }[] = [{ o: 1, q: 0, nome: 'primeira' }, { o: 2, q: -1, nome: 'segunda' }, { o: 0, q: 1, nome: 'zero' }];
  let k = $state(0), q = $state(1), mexeu = $state(false), ok = $state(false);
  const r = $derived(RE[k]), y1 = $derived(regua(1, q)), y0 = $derived(regua(0.15, q)), Y = (a: number) => 40 + ((y1 - regua(a, q)) / (y1 - y0)) * 200, X = (t: number) => 96 + t * 240, c = $derived(curvatura(r.o, q));
  const poe = (n: number) => { q = lim(Math.round(n * 4) / 4, -1, 1); mexeu = true; ok = false; }, solta = () => { if (c < 0.001) ok = true; };
  const HY = $derived(60 + (1 - q) * 80);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Endireitar a curva">
  <svg viewBox="0 0 360 296" class="cena-svg" role="group" aria-label={descricao}>
    {#each [1, 0.8, 0.6, 0.4, 0.2, 0.15] as a (a)}<path d={`M 88 ${Y(a)} H 340`} class="gr" /><text x="84" y={Y(a) + 4} text-anchor="end" class="mini">{String(a).replace('.', ',')}</text>{/each}
    <path d="M 96 36 V 240 H 344" class="eixo" /><text x="344" y="260" text-anchor="end" class="rot">tempo</text><text x="344" y="24" text-anchor="end" class="rot-b">reação {k + 1} de 3</text>
    <path d="M 96 40 L 336 240" class="guia-c" /><polyline points={Array.from({ length: 41 }, (_, i) => `${X(i / 40)},${Y(conc(r.o, i / 40))}`).join(' ')} class="curva-e" />{#each Array.from({ length: 9 }) as _, i (i)}<circle cx={X(i / 8)} cy={Y(conc(r.o, i / 8))} r="6" class="pt" class:ok />{/each}
    <path d="M 26 60 V 220" class="eixo" />{#each [{ q: 1, t: '[A]' }, { q: 0, t: 'ln' }, { q: -1, t: '1/[A]' }] as m (m.q)}<path d={`M 20 ${60 + (1 - m.q) * 80} h 12`} class="eixo" />{/each}<circle cx="26" cy={HY} r="14" class="pu" /><text x="26" y="34" text-anchor="middle" class="rot">[A]</text><text x="26" y="252" text-anchor="middle" class="rot">1/[A]</text>
    <Alca x={26} y={HY} w={52} h={52} rotulo="Régua do eixo" min={-4} max={4} valor={Math.round(q * 4)} texto={q === 1 ? 'eixo normal' : q === 0 ? 'eixo logarítmico' : q === -1 ? 'eixo inverso' : 'eixo intermediário'} aomover={(p) => poe(1 - (p.y - 60) / 80)} aoseta={(d) => poe(q + d * 0.25)} aosoltar={solta} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}Reta! Com {q === 1 ? 'o eixo normal, a ordem é zero: some sempre a mesma quantidade' : q === 0 ? 'o eixo logarítmico, a ordem é um: some sempre a mesma fração' : 'o eixo do inverso, a ordem é dois: arranca depressa e se arrasta no fim'}.
    {:else if mexeu}{q === 1 ? 'Eixo normal' : q === 0 ? 'Eixo logarítmico' : q === -1 ? 'Eixo do inverso' : 'Entre duas réguas'}: {c < 0.001 ? 'os pontos caíram na reta. Solte.' : c < 0.08 ? 'quase reta.' : 'ainda curva.'}
    {:else}Estes pontos são a concentração ao longo do tempo. Puxe a régua da esquerda para esticar o eixo até tudo virar uma reta.{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { k = (k + 1) % 3; ok = false; mexeu = false; }}>{k < 2 ? 'Próxima reação' : 'Recomeçar'}</button>{/if}
</section>

<style>
  .gr { stroke: var(--borda); stroke-width: 1.2; } .mini { font-size: 10px; fill: var(--texto-secundario); } .pt { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.8; } .pt.ok { fill: var(--acidos); stroke: var(--acidos); } .pu { fill: var(--destaque); }
</style>
