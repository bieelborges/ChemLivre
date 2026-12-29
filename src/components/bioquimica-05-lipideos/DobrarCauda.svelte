<script lang="ts">
  // Cena 2: dobras cis encaixadas na cadeia de 18 carbonos; a panela mostra quando o bloco derrete.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { cauda, derretido } from '../../lib/bioquimica-05-lipideos';
  let { descricao }: { descricao: string } = $props();

  let d = $state(0), T = $state(25), vistos = $state<number[]>([]);
  const a = $derived(cauda(d)), mole = $derived(derretido(d, T));
  $effect(() => { if (mole && !vistos.includes(d)) vistos = [...vistos, d]; });
  // zigue-zague de 18 C; cada dobra cis (C9, C12, C15) vira a cadeia 26°
  function cadeia(dob: number, passo = 10, amp = 6) {
    const pts: [number, number][] = [[0, 0]]; let ang = 0, s = 1;
    for (let i = 2; i <= 18; i++) { const cis = (i === 10 && dob > 0) || (i === 13 && dob > 1) || (i === 16 && dob > 2); if (cis) ang += 28; const t = (ang * Math.PI) / 180, zz = cis ? 0 : s * amp; s = cis ? s : -s; const [x, y] = pts[pts.length - 1]; pts.push([x + passo * Math.cos(t) - (zz * Math.sin(t)), y + passo * Math.sin(t) + zz * Math.cos(t)]); }
    return pts;
  }
  const P = $derived(cadeia(d)), fio = (q: [number, number][]) => q.map((p) => p.join(',')).join(' ');
  const mini = $derived(fio(cadeia(d, 4, 2.4)));
  const DUPLAS = [8, 11, 14];
  const alvo = $derived(d < 3 ? [{ id: 'c', x: 76 + (P[DUPLAS[d]][0] + P[DUPLAS[d] + 1][0]) / 2, y: 46 + P[DUPLAS[d]][1], nome: `ligação entre C${DUPLAS[d] + 1} e C${DUPLAS[d] + 2}` }] : []);
  // blocos: ordenados (sólido) ou espalhados (líquido); dobras afastam as vizinhas
  const M = Array.from({ length: 9 }, (_, k) => k), jit = (k: number, s: number) => Math.sin(k * 7.3 + s * 3.1);
  const pos = (k: number) => (mole ? { x: 60 + (k % 3) * 54 + jit(k, 1) * 10, y: 218 + Math.floor(k / 3) * 17 + jit(k, 2) * 4, g: jit(k, 3) * 9 - d * 14 } : { x: 74 + (k % 2) * 80, y: 258 - [2, 16, 24, 28][d] - Math.floor(k / 2) * (8 + d * 4), g: 0 });
  const ty = (t: number) => 256 - ((t + 20) / 100) * 210;
  const g = (v: number) => String(v).replace('.', ',').replace('-', '−');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A dobra que derrete">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <text x="20" y="18" class="rot-b">{a.nome}, {a.sigla}</text>
    <g transform="translate(76 46)"><polyline points={fio(P)} class="cad" />{#each DUPLAS.slice(0, d) as i (i)}<line x1={P[i][0] + 1} y1={P[i][1] + 5} x2={P[i + 1][0] + 1} y2={P[i + 1][1] + 5} class="dupla" />{/each}</g>
    <circle cx="66" cy="46" r="13" class="cabeca" /><text x="66" y="50" text-anchor="middle" class="bola-t claro">CO₂H</text>
    <!-- panela -->
    <path d="M 40 186 V 262 q 0 8 8 8 H 232 q 8 0 8 -8 V 186" class="vidro-c" /><path d="M 240 204 h 28" class="cabo" />{#if mole}<path d="M 42 200 H 238 V 262 q 0 6 -6 6 H 48 q -6 0 -6 -6 Z" class="oleo" />{/if}
    {#each M.slice(0, 9 - d) as k (k)}{@const q = pos(k)}<g class="mol" style={`transform: translate(${q.x}px, ${q.y}px) rotate(${q.g}deg)`}><polyline points={mini} class="cad fina" /><circle r="4" class="cabeca" /></g>{/each}
    <text x="140" y="290" text-anchor="middle" class="rot">{mole ? 'líquido: óleo' : 'sólido: gordura'}</text>
    <!-- termômetro -->
    <rect x="303" y="40" width="14" height="224" rx="7" class="vidro-c" /><rect x="306" y={ty(T)} width="8" height={262 - ty(T)} class="merc" /><path d={`M 320 ${ty(T)} l 12 -8 v 16 Z`} class="alca" /><text x="310" y="30" text-anchor="middle" class="rot-b">{g(Math.round(T))} °C</text>
    {#each vistos as v (v)}<path d={`M 294 ${ty(cauda(v).fusao_C)} h 9`} class="lig" /><text x="290" y={ty(cauda(v).fusao_C) + (v === 3 ? 12 : v === 2 ? 0 : 4)} text-anchor="end" class="rot">{cauda(v).sigla}</text>{/each}
    <Alca x={326} y={ty(T)} rotulo="Temperatura da panela" min={-20} max={80} valor={Math.round(T)} texto={`${Math.round(T)} graus`} cursor="ns-resize" aomover={(p) => (T = lim(-20 + ((256 - p.y) / 210) * 100, -20, 80))} aoseta={(s) => (T = lim(T + s * 5, -20, 80))} />
    <Peca casa={{ x: 50, y: 140 }} raio={44} alvos={alvo} rotulo="Dobra cis" aoencaixar={() => d++}>{#if d < 3}<circle r="20" class="etiq-c" /><path d="M -12 -4 H 2 L 12 6 M -10 2 H 0" class="dupla" />{/if}</Peca>
    <text x="50" y="176" text-anchor="middle" class="rot">{d < 3 ? 'dobra cis' : ''}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !d && !mole}Cadeias retas se encostam de ponta a ponta. Aqueça a panela até derreter, ou encaixe uma dobra <em>cis</em> no meio da cadeia. A dobra vai facilitar ou dificultar a fusão?
    {:else if mole}Líquido a {g(Math.round(T))} °C. O {a.nome} funde em {g(a.fusao_C)} °C. {d < 3 ? 'Encaixe mais uma dobra e esfrie até endurecer.' : 'Com três dobras, ele é líquido até dentro da geladeira.'}
    {:else}Sólido a {g(Math.round(T))} °C. {d ? 'As dobras deixam vãos entre as cadeias: menos contato, fusão mais baixa. Aqueça devagar e ache o ponto.' : 'Aqueça mais.'}{/if}
  </p>
  {#if d}<button type="button" class="recomecar" onclick={() => { d = 0; }}>Tirar as dobras</button>{/if}
</section>

<style>
  .cad { fill: none; stroke: var(--solidos); stroke-width: 3.4; stroke-linejoin: round; stroke-linecap: round; } .fina { stroke-width: 2; } .dupla { stroke: var(--destaque); stroke-width: 2.6; fill: none; stroke-linecap: round; }
  .cabeca { fill: var(--redox); } .claro { fill: var(--superficie); font-size: 9px; } .cabo { stroke: var(--texto); stroke-width: 7; stroke-linecap: round; } .oleo { fill: var(--solidos-suave); } .merc { fill: var(--erro); }
  .mol { transition: transform 0.7s ease; } @media (prefers-reduced-motion: reduce) { .mol { transition: none; } }
</style>
