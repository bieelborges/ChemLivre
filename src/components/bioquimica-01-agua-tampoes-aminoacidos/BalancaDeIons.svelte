<script lang="ts">
  // Cena 2: um Cl⁻ pendurado numa balança de ponteiro, puxado por um Na⁺ na água ou no interior de uma proteína. Força ∝ 1/(εd²).
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import dados from '../../data/bioquimica-01-agua-tampoes-aminoacidos.json';
  import { forcaRelativa } from '../../lib/bioquimica-01-figuras';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const CUBA = [{ x: 94, eps: dados.agua.epsilon_agua_aprox, nome: 'água' }, { x: 266, eps: dados.agua.epsilon_interior_proteina_aprox, nome: 'interior da proteína' }], K = 150, YA = 148;
  let onde = $state(0), arr = $state<number | null>(null), d = $state(0.6), viu = $state([true, false]), aproximou = $state(false);
  const cx = $derived(arr ?? CUBA[onde].x), ya = $derived(arr === null ? YA : 104), yc = $derived(YA + d * K);
  const F = $derived(arr === null ? forcaRelativa(d, CUBA[onde].eps) : 0), ang = $derived(-135 + (lim(F, 0, 20) / 20) * 270);
  const ir = (k: number) => { onde = lim(k, 0, 1); viu[onde] = true; };
  const dist = (v: number) => { d = Math.round(lim(v, 0.4, 0.8) * 20) / 20; if (d <= 0.45) aproximou = true; };
  // águas: o lado dos H aponta para o Cl⁻ e o do O, para o Na⁺ (dipolo alinhado ao campo das duas cargas)
  const LUG = [0, 1, 2, 3, 4].flatMap((l) => [0, 1, 2, 3, 4, 5].map((c) => ({ x: 26 + c * 27 + (l % 2 ? 6 : -4), y: 136 + l * 34 + (c % 2 ? 8 : 0) })));
  const aguas = $derived(LUG.filter((p) => Math.hypot(p.x - 94, p.y - yc) > 25 && (onde !== 0 || arr !== null || Math.hypot(p.x - 94, p.y - YA) > 27) && Math.abs(p.x - 94) < 76 && p.y < 284 && (onde !== 0 || arr !== null || p.x < 112 || Math.abs(p.y - (YA + yc) / 2) > 16)).map((p) => {
    const campo = (y: number, q: number) => { const dx = p.x - 94, dy = p.y - y, r = Math.hypot(dx, dy) ** 3; return { x: (q * dx) / r, y: (q * dy) / r }; };
    const a = campo(yc, 1), b = onde === 0 && arr === null ? campo(YA, -1) : { x: 0, y: 0 };
    return { ...p, g: (Math.atan2(a.y + b.y, a.x + b.x) * 180) / Math.PI };
  }));
  const RAMOS = [[196, 140], [312, 146], [198, 196], [314, 204], [206, 252], [300, 258]];
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Balança entre dois íons">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 14 14 H 346 M 20 14 V 4 M 340 14 V 4" class="trilho" />
    <!-- cubas -->
    <rect x="12" y="126" width="164" height="164" class="agua" /><path d="M 12 112 V 284 Q 12 292 20 292 H 168 Q 176 292 176 284 V 112" class="vidro-c" />
    {#each aguas as a (a.x + '-' + a.y)}<g style={`transform: translate(${a.x}px, ${a.y}px) rotate(${a.g}deg)`} class="mol"><circle cx="4.6" cy="5.6" r="3.4" class="hid" /><circle cx="4.6" cy="-5.6" r="3.4" class="hid" /><circle r="5.6" class="oxi" /></g>{/each}
    <path d="M 304 116 C 312 128 344 114 348 138 C 352 170 340 190 348 214 C 354 248 344 290 314 290 C 280 296 250 286 218 291 C 184 292 180 262 186 236 C 192 206 178 166 184 134 C 190 112 220 128 228 116" class="prot" />
    {#each RAMOS as [x, y], i (i)}<path d={`M ${x} ${y} l 10 -7 l 10 7 l 10 -7`} class="ramo" />{/each}
    <text x="94" y="310" text-anchor="middle" class="rot-b">água</text><text x="266" y="310" text-anchor="middle" class="rot-b">interior da proteína</text>
    <!-- Na⁺ em cada cuba, na mesma altura -->
    {#each CUBA as c, i (i)}<path d={`M ${c.x} 288 V ${yc + 14}`} class="pe" /><circle cx={c.x} cy={yc} r="14" class="na" /><text x={c.x} y={yc + 4} text-anchor="middle" class="bola-t cl">Na⁺</text>{/each}
    {#if arr === null}<path d={`M ${cx + 24} ${YA} V ${yc}`} class="guia-c" /><text x={cx + 30} y={(YA + yc) / 2 + 4} class="rot-b halo">{fmt(d, 2)} nm</text>{/if}
    <!-- balança no trilho -->
    <rect x={cx - 15} y="8" width="30" height="12" rx="4" class="carro" /><path d={`M ${cx} 20 V 28 M ${cx} 84 V ${ya - 16}`} class="fio" />
    <circle {cx} cy="56" r="30" class="mostrador" />{#each [0, 5, 10, 15, 20] as v (v)}{@const g = ((-135 + (v / 20) * 270 - 90) * Math.PI) / 180}<path d={`M ${cx + 29 * Math.cos(g)} ${56 + 29 * Math.sin(g)} L ${cx + 24 * Math.cos(g)} ${56 + 24 * Math.sin(g)}`} class="eixo" />{@const l = v === 10 ? 17 : 42}<text x={cx + l * Math.cos(g)} y={56 + l * Math.sin(g) + 3} text-anchor="middle" class="num">{v}</text>{/each}
    <g style={`transform: translate(${cx}px, 56px) rotate(${ang}deg)`} class="ponteiro"><path d="M -2 4 L 0 -26 L 2 4 Z" class="agulha" /></g><circle {cx} cy="56" r="3" class="carro" />
    <circle {cx} cy={ya} r="16" class="cloro" /><text x={cx} y={ya + 4} text-anchor="middle" class="bola-t cl">Cl⁻</text>
    <Alca x={cx} y={56} w={70} h={92} rotulo="Balança no trilho" min={0} max={1} valor={onde} texto={CUBA[onde].nome} cursor="ew-resize" aomover={(p) => (arr = lim(p.x, 94, 266))} aoseta={(n) => ir(onde + n)} aosoltar={() => { if (arr !== null) { ir(arr < 180 ? 0 : 1); arr = null; } }} />
    <Alca x={CUBA[onde].x} y={yc} w={64} h={48} rotulo="Altura do sódio" min={0.4} max={0.8} valor={d} texto={`${fmt(d, 2)} nm entre os íons`} cursor="ns-resize" aomover={(p) => dist((p.y - YA) / K)} aoseta={(n) => dist(d - n * 0.05)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !viu[1]}Na água, a {fmt(d, 2)} nm, o ponteiro marca {fmt(F, 1)}: quase nada. Quantas vezes ele vai subir dentro da proteína? Leve a balança pelo trilho.
    {:else if onde === 1 && !aproximou}{fmt(F, 1)}, ou {fmt(CUBA[0].eps / CUBA[1].eps, 0)} vezes a força na água, à mesma distância. Aqui não há dipolos que girem para enfraquecer a atração. Suba o sódio.
    {:else if onde === 1}A {fmt(d, 2)} nm, a força é {fmt(F, 1)}. Um par de cargas enterrado na proteína segura a estrutura; na superfície molhada, segura pouco.
    {:else}Na água, a {fmt(d, 2)} nm, a força é {fmt(F, 2)}. Cada molécula vira o oxigênio para o Na⁺ e os hidrogênios para o Cl⁻, e isso desconta quase toda a atração.{/if}
  </p>
</section>

<style>
  .trilho { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; fill: none; } .fio { stroke: var(--texto); stroke-width: 1.8; } .carro { fill: var(--texto); } .mostrador { fill: var(--superficie); stroke: var(--destaque); stroke-width: 3; } .agulha { fill: var(--destaque); } .num { font-size: 10px; fill: var(--texto); pointer-events: none; }
  .ponteiro { transition: transform 0.6s cubic-bezier(0.3, 1.5, 0.5, 1); } .mol { transition: transform 0.4s; }
  .agua { fill: var(--destaque-suave); } .oxi { fill: var(--erro); stroke: var(--superficie); stroke-width: 0.8; } .hid { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; }
  .prot { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.4; stroke-linejoin: round; } .ramo { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
  .na { fill: var(--redox); stroke: var(--texto); stroke-width: 1.4; } .cloro { fill: var(--acidos); stroke: var(--texto); stroke-width: 1.4; } .cl { fill: var(--superficie); } .pe { stroke: var(--texto-secundario); stroke-width: 3; }
  .halo { paint-order: stroke; stroke: var(--superficie); stroke-width: 4px; stroke-linejoin: round; }
  @media (prefers-reduced-motion: reduce) { .ponteiro, .mol { transition: none; } }
</style>
