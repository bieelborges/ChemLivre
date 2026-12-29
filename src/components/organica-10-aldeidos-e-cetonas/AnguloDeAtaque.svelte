<script lang="ts">
  // Âncora: levar o nucleófilo ao carbono da carbonila vista de perfil. Só o caminho por cima (ou por baixo), inclinado para longe do O, dá certo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { chegada, dados } from '../../lib/organica-10-aldeidos-e-cetonas';
  let { descricao }: { descricao: string } = $props();
  const C = { x: 172, y: 168 };
  let a = $state(38), r = $state(122), p = $state(0), feito = $state(false), erro = $state(''), dedo = false;
  $effect(() => { if (feito && p < 1) return animar((dt) => (p = Math.min(1, p + dt * 2))); });
  const s = $derived(a < 0 ? -1 : 1), rad = $derived((a * Math.PI) / 180), alvoA = $derived(s * dados.ataque.angulo_com_CO);
  const rr = $derived(feito ? r + (46 - r) * p : r), aa = $derived(feito ? a + (alvoA - a) * p : a), N = $derived({ x: C.x + rr * Math.cos((aa * Math.PI) / 180), y: C.y - rr * Math.sin((aa * Math.PI) / 180) });
  // ao virar sp³, O e grupos se afastam do nucleófilo
  const dob = $derived(feito ? p * 34 * s : 0), O = $derived({ x: C.x + 76 * Math.cos((dob * Math.PI) / 180), y: C.y + 76 * Math.sin((dob * Math.PI) / 180) });
  const g = (base: number, d: number) => { const t = ((base + (feito ? -p * 30 * s : 0)) * Math.PI) / 180; return { x: C.x + d * Math.cos(t), y: C.y + d * Math.sin(t) }; };
  const R1 = $derived(g(172, 70)), R2 = $derived(g(190, 62));
  function vai(na: number, nr: number) { feito = false; p = 0; erro = ''; a = na > 180 ? na - 360 : na < -180 ? na + 360 : na; r = lim(nr, 52, 138); const q = chegada(a); if (r < 66) { if (q === 'ok') { feito = true; } else { erro = q; r = 78; } } }
  const move = (q: { x: number; y: number }) => { if (feito) return; dedo = true; vai((Math.atan2(C.y - q.y, q.x - C.x) * 180) / Math.PI, Math.hypot(q.x - C.x, q.y - C.y)); };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O ângulo do ataque">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <!-- lóbulos do π* no carbono, tombados para longe do O -->
    <ellipse cx={C.x - 9} cy={C.y - 36} rx="15" ry="32" transform={`rotate(-15 ${C.x} ${C.y})`} class="lob" style={`opacity:${1 - p}`} /><ellipse cx={C.x - 9} cy={C.y + 36} rx="15" ry="32" transform={`rotate(15 ${C.x} ${C.y})`} class="lob" style={`opacity:${1 - p}`} />
    <ellipse cx={C.x + 80} cy={C.y - 24} rx="11" ry="20" class="lob2" style={`opacity:${1 - p}`} /><ellipse cx={C.x + 80} cy={C.y + 24} rx="11" ry="20" class="lob2" style={`opacity:${1 - p}`} />
    <path d={`M ${C.x} ${C.y} L ${O.x} ${O.y}`} class="lig dup" style={`stroke-width:${8 - p * 5}`} />{#if p < 0.5}<path d={`M ${C.x} ${C.y} L ${O.x} ${O.y}`} class="meio" />{/if}
    <path d={`M ${C.x} ${C.y} L ${R1.x} ${R1.y + 9} L ${R1.x} ${R1.y - 1} Z`} class="cunha" /><path d={`M ${C.x} ${C.y} L ${R2.x} ${R2.y}`} class="traco" /><text x={R1.x - 6} y={R1.y + 16} text-anchor="end" class="simb">R</text><text x={R2.x - 6} y={R2.y - 2} text-anchor="end" class="simb">R′</text>
    {#if feito}<path d={`M ${C.x} ${C.y} L ${N.x} ${N.y}`} class="lig nova" style={`opacity:${p}`} />{/if}
    <circle cx={C.x} cy={C.y} r="15" class="cc" /><text x={C.x} y={C.y + 5} text-anchor="middle" class="bola-t">C</text><circle cx={O.x} cy={O.y} r="19" class="oo" /><text x={O.x} y={O.y + 5} text-anchor="middle" class="simb">{p > 0.6 ? 'O⁻' : 'O'}</text>
    {#if !feito}<path d={`M ${C.x + 40} ${C.y} A 40 40 0 0 ${s > 0 ? 0 : 1} ${C.x + 40 * Math.cos(rad)} ${C.y - 40 * Math.sin(rad)}`} class="arco" /><path d={`M ${C.x} ${C.y} L ${N.x} ${N.y}`} class="guia-c" />{/if}
    <circle cx={N.x} cy={N.y} r="19" class="nu" class:ok={feito} /><text x={N.x} y={N.y + 5} text-anchor="middle" class="bola-t">{feito && p > 0.6 ? 'Nu' : 'Nu⁻'}</text><text x="352" y="24" text-anchor="end" class="simb">{Math.round(Math.abs(aa))}°</text><text x="352" y="42" text-anchor="end" class="rot">Nu–C–O</text>
    {#if !feito}<Alca x={N.x} y={N.y} w={56} h={56} rotulo="Nucleófilo: ângulo" min={-180} max={180} valor={Math.round(a)} texto={`${Math.round(Math.abs(a))} graus em relação ao oxigênio`} aomover={move} aoseta={(d) => vai(a + d * 8, r)} />{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feito}Entrou por {Math.round(Math.abs(alvoA))}°. O carbono dobrou e virou tetraédrico, e o par da dupla subiu para o oxigênio.
    {:else if erro === 'oxigenio'}Por aí os elétrons do oxigênio repelem os do nucleófilo. Suba por cima do carbono e incline para trás.
    {:else if erro === 'grupos'}Por trás só há R e R′ no caminho. Procure o espaço vazio onde está o orbital.
    {:else if Math.abs(a) > 89 && Math.abs(a) < 121}{Math.round(Math.abs(a))}°: caminho livre, bem em cima do orbital vazio. {dedo ? 'Chegue perto.' : 'Toque em Aproximar.'}
    {:else}A carbonila está de perfil, com dois orbitais vazios tombados. {Math.round(Math.abs(a))}° do oxigênio: por aqui dá? Leve o nucleófilo até o carbono.{/if}
  </p>
  {#if feito}<button type="button" class="recomecar" onclick={() => { feito = false; p = 0; a = 38; r = 122; erro = ''; }}>Recomeçar</button>{:else}<button type="button" class="recomecar" onclick={() => vai(a, 60)}>Aproximar</button>{/if}
</section>

<style>
  .lob { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.6; stroke-dasharray: 3 3; } .lob2 { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.2; stroke-dasharray: 3 3; } .dup { stroke-linecap: butt; } .meio { stroke: var(--superficie); stroke-width: 3; } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .nu { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .nu.ok { fill: var(--acidos-suave); stroke: var(--acidos); } .nova { stroke: var(--acidos); stroke-width: 4; } .arco { fill: none; stroke: var(--aviso); stroke-width: 2.4; }
</style>
