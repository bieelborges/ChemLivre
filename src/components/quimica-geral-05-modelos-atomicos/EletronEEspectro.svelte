<script lang="ts">
  // Cena 5: o elétron sobe e desce a escada de níveis do hidrogênio. Cada descida vira luz, cruza o prisma e marca uma linha.
  import './estilo.css';
  import { comprimentoRydberg, energiaNivel, energiaSalto, regiao } from '../../lib/quimica-geral-05-modelos-atomicos';
  import { corDoComprimentoDeOnda } from '../../lab/modelos/cor';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { lim, noSvg, seta } from './gesto';
  let { descricao }: { descricao: string } = $props();

  // n = 2 a 6 com distâncias em escala; o degrau até n = 1 (3 vezes maior que todo o resto) fica cortado.
  const NMAX = 6, YB = 176, YT = 36, Y1 = 226;
  const yn = (n: number) => (n === 1 ? Y1 : YB - ((energiaNivel(n) - energiaNivel(2)) / -energiaNivel(2)) * (YB - YT));
  let n = $state(1), yArr = $state<number | null>(null), modo: 'e' | 'chute' | null = null;
  let chute = $state<number | null>(null);
  let linhas = $state<{ a: number; b: number; nm: number }[]>([]);
  let foton = $state<{ nm: number; k: number } | null>(null);
  let msg = $state('Puxe o elétron para um degrau mais alto. Subir custa energia.');
  let svg: SVGSVGElement | undefined = $state();

  const cor = (nm: number) => (regiao(nm) === 'visível' ? `rgb(${corDoComprimentoDeOnda(nm).join(' ')})` : 'var(--texto-secundario)');
  // tira do espectro em três trechos com escalas próprias
  const SX0 = 30, V0 = 118, V1 = 328, SX1 = 386, SY = 262;
  const xl = (nm: number) => nm < 380 ? SX0 + ((lim(nm, 90, 125) - 90) / 35) * 72 : nm > 780 ? V1 + 14 + (Math.log(lim(nm, 1000, 8000) / 1000) / Math.log(8)) * (SX1 - V1 - 14) : V0 + ((nm - 380) / 340) * (V1 - V0);
  const nmDe = (x: number) => Math.round(380 + (lim((x - V0) / (V1 - V0), 0, 1)) * 340);
  const arco = Array.from({ length: 42 }, (_, i) => 380 + (340 * i) / 41);

  function ir(m: number) {
    if (m === n) return;
    if (m > n) { msg = `Subiu de n = ${n} para n = ${m}: o átomo absorveu ${fmt(energiaSalto(n, m), 2)} eV. Agora deixe o elétron cair.`; n = m; return; }
    if (m === 2 && chute === null) { msg = 'Antes de soltar em n = 2, leve o marcador da tira até a cor que você espera ver.'; return; }
    const nm = comprimentoRydberg(n, m), r = regiao(nm);
    foton = { nm, k: (foton?.k ?? 0) + 1 };
    if (!linhas.some((l) => l.a === n && l.b === m)) linhas = [...linhas, { a: n, b: m, nm }];
    const val = fmt(nm, 0);
    msg = `Caiu de n = ${n} para n = ${m}: saíram ${fmt(energiaSalto(n, m), 2)} eV num fóton de ${val} nm (${r}).` +
      (r === 'visível' && chute !== null ? ` Seu marcador estava em ${chute} nm.` : r === 'ultravioleta' ? ' O olho não vê esta linha.' : ' O olho também não vê esta linha.') +
      (r === 'visível' && linhas.filter((l) => l.b === 2).length === 4 ? ' Você tem as quatro linhas visíveis do hidrogênio.' : '');
    n = m;
  }
  const perto = (y: number) => [1, 2, 3, 4, 5, 6].reduce((b, m) => (Math.abs(yn(m) - y) < Math.abs(yn(b) - y) ? m : b), 1);
  function pegar(m: 'e' | 'chute', e: PointerEvent) { modo = m; svg?.setPointerCapture(e.pointerId); e.preventDefault(); mover(e); }
  function mover(e: PointerEvent) {
    if (!modo || !svg) return;
    const q = noSvg(svg, e);
    if (modo === 'e') yArr = lim(q.y, yn(NMAX) - 6, Y1); else chute = nmDe(q.x);
  }
  function soltar() { if (modo === 'e' && yArr !== null) ir(perto(yArr)); modo = null; yArr = null; }
  const EX = 84, ye = $derived(yArr ?? yn(n));
  const alvo = $derived(yArr === null ? null : perto(yArr));
  // onda do fóton: quanto mais curta, mais apertada (só dentro de cada faixa; não é a escala real)
  const onda = (nm: number) => { const p = regiao(nm) === 'ultravioleta' ? 7 : regiao(nm) === 'infravermelho' ? 30 : 9 + ((nm - 380) / 340) * 13; let d = 'M 0 0'; for (let x = 1; x <= 120; x++) d += ` L ${x} ${Math.round(Math.sin((x / p) * 2 * Math.PI) * 60) / 10}`; return d; };
  const recomecar = () => { n = 1; linhas = []; foton = null; chute = null; msg = 'Puxe o elétron para um degrau mais alto. Subir custa energia.'; };
</script>

<section role="group" class="bloco qg5" aria-label="Elétron e espectro do hidrogênio">
  <svg bind:this={svg} viewBox="0 0 400 312" class="cena-svg" role="group" aria-label={descricao} onpointermove={mover} onpointerup={soltar} onpointercancel={() => { modo = null; yArr = null; }}>
    <!-- escada de níveis -->
    <line x1="42" y1={YT} x2="148" y2={YT} class="livre" /><text x="42" y={YT - 7} class="rot">elétron livre</text>
    {#each [1, 2, 3, 4, 5, 6] as m (m)}
      <line x1="42" y1={yn(m)} x2="148" y2={yn(m)} class="nivel" class:alvo={alvo === m} />
      {#if m < 5}<text x="36" y={yn(m) + 4} text-anchor="end" class="rot-b">{m}</text>{:else}<text x={m === 5 ? 154 : 168} y={yn(m) + 4} class="rot">{m}</text>{/if}
    {/each}
    <path d="M 42 196 l 8 5 l 8 -5 l 8 5 l 8 -5 l 8 5 l 8 -5 l 8 5 l 8 -5 l 8 5 l 8 -5 l 8 5 l 8 -5 l 2 1" class="corte" />
    <text x="154" y="203" class="rot">degrau cortado</text>

    <!-- fóton, prisma e raio até a tira -->
    <path d="M 296 96 L 326 152 H 266 Z" class="prisma" />
    {#if foton}{#key foton.k}
      <g transform="translate(150 126)"><path d={onda(foton.nm)} class="onda" style={`stroke:${cor(foton.nm)}`} class:tracejada={regiao(foton.nm) !== 'visível'} pathLength="1" /></g>
      <line x1="298" y1="136" x2={xl(foton.nm)} y2={SY - 14} class="raio" style={`stroke:${cor(foton.nm)}`} />
    {/key}{/if}

    <!-- tira do espectro -->
    <rect x={SX0 - 4} y={SY - 14} width="80" height="28" class="tira" /><rect x={V0 - 4} y={SY - 14} width={V1 - V0 + 8} height="28" class="tira" /><rect x={V1 + 10} y={SY - 14} width={SX1 - V1 - 6} height="28" class="tira" />
    {#each arco as w (w)}<rect x={xl(w)} y={SY + 14} width="5.6" height="4" fill={cor(lim(w, 415, 690))} />{/each}
    {#each linhas as l (`${l.a}-${l.b}`)}<line x1={xl(l.nm)} y1={SY - 12} x2={xl(l.nm)} y2={SY + 12} class="linha" style={`stroke:${regiao(l.nm) === 'visível' ? cor(l.nm) : '#c9cdd3'}`} />{/each}
    <text x={SX0 + 36} y={SY + 32} text-anchor="middle" class="rot">ultravioleta</text><text x={(V0 + V1) / 2} y={SY + 32} text-anchor="middle" class="rot">visível, 380 a 720 nm</text><text x={SX1 + 4} y={SY + 32} text-anchor="end" class="rot">infraverm.</text>
    <path d={`M ${xl(chute ?? 550)} ${SY - 16} l -7 -11 h 14 z`} class="alca" class:vazia={chute === null} />

    <!-- elétron -->
    <circle cx={EX} cy={ye} r="8" class="eletron" /><path d={`M ${EX - 4} ${ye} h 8`} class="menos" />

    <rect x="42" y={ye - 24} width="106" height="48" class="toque sobe" role="slider" tabindex="0" aria-label="Elétron: nível de energia (setas)" aria-valuemin={1} aria-valuemax={NMAX} aria-valuenow={n} aria-valuetext={`n = ${n}`}
      onpointerdown={(e) => pegar('e', e)} onkeydown={(e) => { const d = seta(e), k = Number(e.key); if (d) { e.preventDefault(); ir(lim(n + d, 1, NMAX)); } else if (k >= 1 && k <= NMAX) { e.preventDefault(); ir(k); } }} />
    <rect x={xl(chute ?? 550) - 26} y={SY - 40} width="52" height="50" class="toque lado" role="slider" tabindex="0" aria-label="Previsão: onde a linha vai cair (setas)" aria-valuemin={380} aria-valuemax={720} aria-valuenow={chute ?? 550} aria-valuetext={chute === null ? 'sem previsão' : `${chute} nanômetros`}
      onpointerdown={(e) => pegar('chute', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); chute = lim((chute ?? 550) + d * 10, 380, 720); } }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">{msg}</p>
  {#if linhas.length > 1}<button type="button" class="recomecar" onclick={recomecar}>Limpar as linhas</button>{/if}
</section>

<style>
  .nivel { stroke: var(--texto); stroke-width: 2; }
  .nivel.alvo { stroke: var(--destaque); stroke-width: 4; }
  .livre { stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 4 3; }
  .corte { fill: none; stroke: var(--texto-secundario); stroke-width: 1; }
  .prisma { fill: var(--destaque-suave); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; }
  .onda { fill: none; stroke-width: 2.6; stroke-dasharray: 1; animation: sair 0.8s linear both; }
  .onda.tracejada { opacity: 0.7; }
  .raio { stroke-width: 2.4; animation: surgir 0.3s 0.8s both; }
  .tira { fill: #14161a; stroke: var(--borda); }
  .linha { stroke-width: 3; }
  .eletron { fill: var(--quimiometria); }
  .menos { stroke: var(--superficie); stroke-width: 2; }
  .sobe { cursor: ns-resize; }
  .lado { cursor: ew-resize; }
  @keyframes sair { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  @keyframes surgir { from { opacity: 0; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .onda, .raio { animation: none; } }
</style>
