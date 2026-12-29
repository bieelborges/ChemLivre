<script lang="ts">
  // Cena 2: em solução. Quem limita: o encontro (depende do solvente) ou a barreira?
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { kSol } from '../../lib/fisico-quimica-14-dinamica-eyring-e-catalise';
  let { descricao }: { descricao: string } = $props();
  let Ea = $state(4), v = $state(0.5), v0 = $state(0.5), viu = $state<string[]>([]);
  const s = $derived(kSol(Ea, v)), n = $derived(Math.round(s.chance * 10)), ref = $derived(kSol(Ea, v0)), raz = $derived(s.k / ref.k), mudou = $derived(Math.max(v / v0, v0 / v) >= 1.8), quem = $derived(s.chance > 0.9 ? 'encontro' : s.chance < 0.1 ? 'barreira' : 'ambos');
  const xv = (a: number) => 22 + ((a - 0.3) / 2.7) * 136, xk = (k: number) => 30 + (lim(Math.log10(k), 2, 11) - 2) * 33;
  const marca = () => { if (mudou && quem !== 'ambos' && !viu.includes(quem)) viu = [...viu, quem]; };
  const poeE = (e: number) => { Ea = lim(Math.round(e), 0, 60); v0 = v; }, poeV = (a: number) => { v = lim(Math.round(a * 10) / 10, 0.3, 3); marca(); };
  const passo = $derived(16 - v * 3.6), zig = $derived(Array.from({ length: 13 }, (_, i) => `${28 + Math.min(i * passo * 0.62, 66)},${56 + (i % 2 ? passo : -passo) * 0.8}`).join(' '));
  const G = Array.from({ length: 48 }, (_, i) => ({ x: 24 + (i % 8) * 18.6, y: 32 + Math.floor(i / 8) * 21 })).filter((p) => Math.hypot(p.x - 104, p.y - 88) > 26 && !(p.y < 70 && p.x < 100));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A gaiola">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="10" y="16" width="160" height="142" rx="12" class="sol" style={`fill-opacity:${0.15 + v * 0.25}`} />{#each G as p, i (i)}<circle cx={p.x} cy={p.y} r={5 + v * 0.9} class="mol" />{/each}<polyline points={zig} class="cam" /><circle cx="96" cy="88" r="11" class="pa" /><circle cx="115" cy="88" r="11" class="pb" /><text x="96" y="93" text-anchor="middle" class="bola-t">A</text><text x="115" y="93" text-anchor="middle" class="bola-t">B</text>
    <path d="M 22 184 H 158" class="eixo" /><circle cx={xv(v)} cy="184" r="12" class="pega" /><text x="90" y="214" text-anchor="middle" class="rot">solvente: {v.toFixed(1).replace('.', ',')} mPa·s</text>
    <path d={`M 192 150 H 214 C 236 150 246 ${146 - Ea * 1.7} 266 ${146 - Ea * 1.7} S 300 184 324 184 H 348`} class="curva-e" /><circle cx="266" cy={146 - Ea * 1.7} r="12" class="pega" /><text x="348" y="214" text-anchor="end" class="rot">barreira: {Ea} kJ/mol</text><text x="200" y="168" text-anchor="middle" class="rot-b">A·B</text><text x="336" y="176" text-anchor="middle" class="rot-b">P</text>
    <text x="14" y="246" class="rot">de 10 encontros</text>{#each Array.from({ length: 10 }) as _, i (i)}<circle cx={134 + i * 22} cy="241" r="8" class="enc" class:sim={i < n} />{/each}
    <path d="M 30 296 H 327" class="eixo" />{#if v !== v0}<circle cx={xk(ref.k)} cy="296" r="8" class="fant" />{/if}<circle cx={xk(s.k)} cy="296" r="8" class="ponto" />{#each [2, 5, 8, 11] as e (e)}<text x={30 + (e - 2) * 33} y="320" text-anchor="middle" class="rot">10{['²', '⁵', '⁸', '¹¹'][(e - 2) / 3]}</text>{/each}<text x="30" y="280" class="rot">velocidade (k)</text>
    <Alca x={xv(v)} y={184} rotulo="Viscosidade do solvente" min={0.3} max={3} valor={v} texto={`${v} mPa·s`} aomover={(p) => poeV(0.3 + ((p.x - 22) / 136) * 2.7)} aoseta={(d) => poeV(v + d * 0.3)} />
    <Alca x={266} y={146 - Ea * 1.7} rotulo="Topo da barreira" min={0} max={60} valor={Ea} texto={`${Ea} quilojoules por mol`} cursor="ns-resize" aomover={(p) => poeE((146 - p.y) / 1.7)} aoseta={(d) => poeE(Ea + d * 4)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 2}Os dois casos vistos. Mexer no solvente é o teste: se a velocidade responde, quem limita é o encontro; se não, é a barreira.
    {:else if mudou && quem === 'encontro'}A velocidade ficou {raz < 1 ? `${(1 / raz).toFixed(1).replace('.', ',')} vezes menor` : `${raz.toFixed(1).replace('.', ',')} vezes maior`}. Todo encontro reage: o limite é a viagem. E com barreira alta?
    {:else if mudou && quem === 'barreira'}A velocidade nem se mexeu. O solvente grosso atrasa o encontro, mas também prende o par por mais tempo. E com barreira baixa?
    {:else if mudou}Aqui viagem e barreira pesam juntas. Vá a um dos extremos.
    {:else if quem === 'encontro'}Barreira baixa: {n} de 10 encontros reagem. Engrosse ou afine o solvente. A velocidade vai mudar?
    {:else if quem === 'barreira'}Barreira alta: quase todo par se separa sem reagir. Agora mude o solvente. A velocidade vai mudar?
    {:else}De cada 10 encontros, {n} {n === 1 ? 'reage' : 'reagem'}. Leve a barreira a um extremo e depois mude o solvente.{/if}
  </p>
</section>

<style>
  .sol { fill: var(--aviso-suave); stroke: var(--borda); stroke-width: 2; } .mol { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; opacity: 0.7; } .cam { fill: none; stroke: var(--redox); stroke-width: 2; } .pa { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .pb { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .pega { fill: var(--destaque); } .enc { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .enc.sim { fill: var(--acidos); stroke: var(--acidos); } .fant { fill: none; stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 3 3; }
</style>
