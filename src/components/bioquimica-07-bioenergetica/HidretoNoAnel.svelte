<script lang="ts">
  // Cena 5: passar o hidreto do etanol ao anel da nicotinamida; cada NADH formado escurece a cubeta em 340 nm.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Anel from '../figura-viva/Anel.svelte';
  import { abs340 } from '../../lib/bioquimica-07-bioenergetica';
  let { descricao }: { descricao: string } = $props();
  const PASSO = 0.03, MAXN = 5; // mmol/L de NADH por hidreto levado
  let n = $state(0), feito = $state(false);
  const A = $derived(abs340(n * PASSO)), T = $derived(10 ** -A), gx = (l: number) => 208 + ((l - 230) / 170) * 138, gy = (a: number) => 304 - a * 84;
  const TOT = 0.15, band = (l: number, c: number, s: number) => Math.exp(-(((l - c) / s) ** 2)), conc = $derived(n * PASSO);
  const esp = $derived(Array.from({ length: 86 }, (_, i) => 230 + i * 2).map((l) => `${gx(l)},${gy(Math.min(1.35, (18 * TOT - 3.4 * conc) * 0.42 * band(l, 260, 20) + 6.2 * conc * band(l, 340, 30)))}`).join(' '));
  const passa = () => { n++; feito = true; };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="O hidreto muda de dono">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <!-- etanol ou acetaldeído -->
    <text x="78" y="22" text-anchor="middle" class="rot-b">{feito ? 'acetaldeído' : 'etanol'}</text>
    <text x="20" y="96" class="simb">H₃C</text><path d="M 52 90 H 72" class="lig" /><text x="84" y="96" text-anchor="middle" class="simb">C</text>
    {#if feito}<path d="M 81 78 V 58 M 87 78 V 58" class="lig" /><text x="84" y="52" text-anchor="middle" class="simb">O</text>{:else}<path d="M 84 78 V 58" class="lig" /><text x="84" y="52" text-anchor="middle" class="simb">OH</text><path d="M 96 90 H 112" class="lig" />{/if}
    <path d="M 84 102 V 118" class="lig" /><text x="84" y="134" text-anchor="middle" class="simb">H</text>
    <!-- nicotinamida -->
    <text x="262" y="22" text-anchor="middle" class="rot-b">{feito ? 'NADH' : 'NAD⁺'}</text>
    <Anel x={262} y={104} r={38} duplas={feito ? [1, 4] : [0, 2, 4]} />
    <path d="M 295 85 L 312 76" class="lig" /><text x="312" y="70" class="simb pq">CONH₂</text>
    {#if feito}<path d="M 262 66 L 248 50 M 262 66 L 276 50" class="lig" /><text x="243" y="48" text-anchor="middle" class="simb">H</text><text x="281" y="48" text-anchor="middle" class="simb novo">H</text>{:else}<path d="M 262 66 V 54" class="lig" /><text x="262" y="50" text-anchor="middle" class="simb">H</text>{/if}
    <circle cx="262" cy="142" r="12" class="fundo" /><text x="262" y="148" text-anchor="middle" class="simb">N</text>{#if !feito}<text x="277" y="140" class="simb carga">+</text>{/if}<path d="M 262 154 V 166" class="lig" /><text x="262" y="181" text-anchor="middle" class="rot">resto</text>
    <!-- cubeta -->
    <path d="M 14 236 H 62" class="feixe" /><path d="M 112 236 H 172" class="feixe" style={`opacity:${0.08 + 0.92 * T}`} /><path d="M 62 200 V 280 H 112 V 200" class="vidro-c" /><rect x="64" y="212" width="46" height="66" class="liq" style={`fill-opacity:${0.12 + n * 0.12}`} /><text x="14" y="224" class="rot">340 nm</text><text x="87" y="302" text-anchor="middle" class="rot-b">A = {A.toFixed(2).replace('.', ',')}</text>
    <!-- espectro -->
    <path d="M 208 196 V 304 H 350" class="eixo" /><polyline points={esp} class="curva-e" /><path d={`M ${gx(340)} 304 V ${gy(6.2 * conc)}`} class="guia-c" /><text x={gx(260)} y="322" text-anchor="middle" class="rot">260</text><text x={gx(340)} y="322" text-anchor="middle" class="rot">340 nm</text>
    {#if !feito}<Peca casa={{ x: 126, y: 90 }} w={50} h={48} raio={46} alvos={[{ id: 'c4', x: 262, y: 52, nome: 'carbono 4 do anel' }]} rotulo="Hidreto do etanol" aoencaixar={passa}><circle r="15" class="hid" /><text y="5" text-anchor="middle" class="bola-t">H</text><circle cx="13" cy="-9" r="3" class="ele" /><circle cx="13" cy="-1" r="3" class="ele" /></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n >= MAXN}Todo o NAD⁺ virou NADH. É assim que se mede uma desidrogenase: olhando a cubeta escurecer em 340 nm.
    {:else if feito}Um próton e dois elétrons foram juntos. O anel perdeu a carga e a aromaticidade, e ganhou uma faixa em 340 nm. Repita com outra molécula.
    {:else if n > 0}Novo etanol, novo NAD⁺. Já são {(n * PASSO).toFixed(2).replace('.', ',')} mmol/L de NADH.
    {:else}Este hidrogênio sai com os dois elétrons da ligação: é um hidreto. Leve-o ao topo do anel e olhe a cubeta.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { if (n >= MAXN || !feito) n = 0; feito = false; }}>{feito && n < MAXN ? 'Próxima molécula' : 'Recomeçar'}</button>
</section>

<style>
  .hid { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .ele { fill: var(--destaque); } .novo { fill: var(--destaque); } .carga { fill: var(--erro); } .fundo { fill: var(--superficie); } .pq { font-size: 13px; } .feixe { stroke: var(--redox); stroke-width: 7; } .liq { fill: var(--redox); }
</style>
