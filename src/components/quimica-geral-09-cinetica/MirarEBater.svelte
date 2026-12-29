<script lang="ts">
  // Âncora: puxar o átomo de Cl como num estilingue e soltar contra o HI. Só reage com energia e lado certos.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { batida, dados } from '../../lib/quimica-geral-09-cinetica';
  let { descricao }: { descricao: string } = $props();
  const O = { x: 180, y: 134 }, RM = 128; // alvo; ângulo 180° = lado do H
  let ang = $state(55), r = $state(86), fase = $state<'mira' | 'vai' | 'fim'>('mira'), t = $state(0), res = $state(''), tent = $state(0), deu = $state(false);
  const E = $derived((r / RM) ** 2 * 1.7), desvio = $derived(Math.abs(((ang - 180 + 540) % 360) - 180));
  const ux = $derived(Math.cos((ang * Math.PI) / 180)), uy = $derived(Math.sin((ang * Math.PI) / 180));
  const d = $derived(fase === 'mira' ? r : fase === 'vai' ? Math.max(38, r - t * (60 + r * 1.6)) : res === 'reage' ? 38 : 38 + t * (30 + r * 0.6));
  const cl = $derived(fase === 'fim' && res === 'reage' ? { x: O.x - 52 - t * 60, y: O.y + uy * 8 } : { x: O.x + ux * Math.min(d, 150), y: O.y + uy * Math.min(d, 118) });
  $effect(() => { if (fase === 'vai') return correr((dt) => { t += dt; if (r - t * (60 + r * 1.6) <= 38) { res = batida(E, desvio); fase = 'fim'; t = 0; tent += 1; if (res === 'reage') deu = true; } }); if (fase === 'fim') return correr((dt) => { t = Math.min(1.3, t + dt); }); });
  const mira = (p: { x: number; y: number }) => { const dx = p.x - O.x, dy = p.y - O.y; mexeu = true; r = lim(Math.hypot(dx, dy), 48, RM); ang = (Math.atan2(dy, dx) * 180) / Math.PI; if (fase !== 'mira') { fase = 'mira'; t = 0; } dedo = true; };
  let dedo = false, mexeu = $state(false);
  const solta = () => { if (dedo) { dedo = false; atira(); } };
  const atira = () => { t = 0; res = ''; fase = 'vai'; };
  const reg = $derived(fase === 'fim' && res === 'reage');
  const bx = (e: number) => 40 + (e / 1.7) * 280;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Mirar e bater">
  <svg viewBox="0 0 360 322" class="cena-svg" role="group" aria-label={descricao}>
    {#if deu}<path d={`M ${O.x - 20} ${O.y} L ${O.x - 150} ${O.y - 104} M ${O.x - 20} ${O.y} L ${O.x - 150} ${O.y + 104}`} class="guia-c" />{/if}
    {#if fase === 'mira'}<path d={`M ${O.x + ux * r} ${O.y + uy * r} L ${O.x + ux * 42} ${O.y + uy * 42}`} class="seta-f-c" stroke-dasharray="6 5" />{/if}
    <g style={`transform:translate(${reg ? t * 46 : 0}px,0)`}><circle cx={O.x + 14} cy={O.y} r="25" class="i" /><text x={O.x + 14} y={O.y + 5} text-anchor="middle" class="simb">I</text></g>
    <g style={`transform:translate(${reg ? -t * 60 : 0}px,0)`}><circle cx={O.x - 20} cy={O.y} r="13" class="h" /><text x={O.x - 20} y={O.y + 4} text-anchor="middle" class="bola-t">H</text></g>
    <circle cx={cl.x} cy={cl.y} r="19" class="cl" /><text x={cl.x} y={cl.y + 5} text-anchor="middle" class="simb">Cl</text>
    {#if fase !== 'vai'}<Alca x={fase === 'mira' ? O.x + ux * r : lim(cl.x, 30, 330)} y={fase === 'mira' ? O.y + uy * r : lim(cl.y, 30, 240)} w={54} h={54} rotulo="Átomo de cloro: direção" min={0} max={360} valor={Math.round((ang + 360) % 360)} texto={desvio <= 40 ? 'do lado do H' : desvio > 130 ? 'do lado do I' : 'de lado'} aomover={mira} aoseta={(k) => { mexeu = true; fase = 'mira'; t = 0; ang = (ang + k * 15 + 540) % 360 - 180; }} aosoltar={solta} />{/if}
    <!-- energia -->
    <text x="40" y="272" class="rot">energia da batida</text><rect x="40" y="282" width="280" height="10" rx="5" class="tr" /><rect x="40" y="282" width={bx(E) - 40} height="10" rx="5" class:ok={E >= 1} class="en" /><path d={`M ${bx(1)} 274 V 300`} class="min" /><text x={bx(1)} y="316" text-anchor="middle" class="rot-b">mínima</text><circle cx={bx(E)} cy="287" r="9" class="alca" />
    <Alca x={bx(E)} y={287} w={46} h={44} rotulo="Energia da batida" min={24} max={170} valor={Math.round(E * 100)} texto={E >= 1 ? 'acima da mínima' : 'abaixo da mínima'} cursor="ew-resize" aomover={(p) => { fase = 'mira'; t = 0; r = lim(Math.sqrt(lim((p.x - 40) / 280, 0, 1)) * RM, 48, RM); }} aoseta={(k) => { mexeu = true; fase = 'mira'; t = 0; r = lim(r + k * 8, 48, RM); }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fase === 'vai'}Lá vai ele...
    {:else if fase === 'fim'}{#if res === 'reage'}Reagiu! Saíram HCl e I. {tent === 1 ? 'De primeira.' : `Foram ${tent} batidas.`} O leque tracejado mostra por onde dá certo.{:else if res === 'fraca'}Lado certo, força de menos. Ele só ricocheteou. Puxe de mais longe.{:else if res === 'lado'}Força não faltou, mas bateu no lado errado. De qual átomo o cloro precisa chegar perto?{:else}Fraco e do lado errado: ricocheteou. A maioria das batidas é assim.{/if}
    {:else if mexeu}Mira {desvio <= 40 ? 'no lado do H' : desvio > 130 ? 'no lado do I' : `de lado, a ${Math.round(desvio)}° do H`}, com {Math.round(E * 100)}% da energia mínima. Solte ou toque em Lançar.
    {:else}Puxe o cloro como num estilingue e solte. Quanto mais longe, mais forte. Consegue arrancar o H do iodo?{/if}
  </p>
  <button type="button" class="recomecar" onclick={atira}>Lançar</button>
</section>

<style>
  .i { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; } .h { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .tr { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .en { fill: var(--aviso); } .en.ok { fill: var(--acidos); } .min { stroke: var(--texto); stroke-width: 2.6; }
</style>
