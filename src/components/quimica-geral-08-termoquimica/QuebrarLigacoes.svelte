<script lang="ts">
  // Cena 6: puxar átomos até quebrar H₂ e Cl₂ (custa) e juntá-los em HCl (devolve); a diferença estima ΔH.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/quimica-geral-08-termoquimica';
  let { descricao }: { descricao: string } = $props();
  const L = dados.ligacoes;
  let dedo = false;
  let a = $state(0), b = $state(0), qa = $state(false), qb = $state(false), par = $state<string[]>([]), ocupa = $state<string[]>([]);
  const custo = (p: number, D: number) => D * (1 - Math.exp(-3.2 * p)) / (1 - Math.exp(-3.2));
  const E = $derived((qa ? L.H2 : custo(a, L.H2)) + (qb ? L.Cl2 : custo(b, L.Cl2)) - par.length * L.HCl), Y = (v: number) => 212 - v * 0.24, fim = $derived(par.length === 2);
  const pa = (v: number) => { a = lim(v, 0, 1); if (a > 0.96) qa = true; }, pb = (v: number) => { b = lim(v, 0, 1); if (b > 0.96) qb = true; };
  const CL = [{ id: 'c1', x: 62, y: 196 }, { id: 'c2', x: 172, y: 196 }], HS = [{ id: 'h1', x: 62, y: 70 }, { id: 'h2', x: 172, y: 70 }];
  const xh = $derived(qa ? 172 : 90 + a * 82), xc = $derived(qb ? 172 : 114 + b * 58);
  const zera = () => { a = b = 0; qa = qb = false; par = []; ocupa = []; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Quebrar para juntar">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <text x="16" y="28" class="rot-b">{qa ? '2 H' : 'H₂'}</text><text x="16" y="150" class="rot-b">{fim ? '2 HCl' : qb ? '2 Cl' : 'Cl₂'}</text>
    {#if !qa}<line x1="62" y1="70" x2={xh} y2="70" class="mola" style={`stroke-width:${6 - a * 4.5}`} /><circle cx="62" cy="70" r="17" class="hh" /><circle cx={xh} cy="70" r="17" class="hh" /><text x="62" y="75" text-anchor="middle" class="bola-t">H</text><text x={xh} y="75" text-anchor="middle" class="bola-t">H</text>{/if}
    {#if !qb}<line x1="62" y1="196" x2={xc} y2="196" class="mola" style={`stroke-width:${6 - b * 4.5}`} />{/if}
    {#each CL as c, i (c.id)}<circle cx={i ? xc : 62} cy={c.y} r="26" class="cl" /><text x={i ? xc : 62} y={c.y + 5} text-anchor="middle" class="bola-t">Cl</text>{#if ocupa.includes(c.id)}<circle cx={c.x + 32} cy={c.y - 14} r="17" class="hh" /><text x={c.x + 32} y={c.y - 9} text-anchor="middle" class="bola-t">H</text>{/if}{/each}
    <!-- energia -->
    <path d={`M 268 40 V 276 M 262 ${Y(0)} H 346`} class="eixo" /><rect x="278" y={Math.min(Y(E), Y(0))} width="34" height={Math.abs(Y(E) - Y(0))} class="barra" class:neg={E < 0} /><text x="346" y={Y(0) - 6} text-anchor="end" class="rot">0</text><text x="295" y={E >= 0 ? Y(E) - 8 : Y(E) + 18} text-anchor="middle" class="rot-b">{E < -0.5 ? '−' : E > 0.5 ? '+' : ''}{Math.round(Math.abs(E))}</text><text x="352" y="24" text-anchor="end" class="rot">energia, kJ</text>
    {#if !qa}<Alca x={xh} y={70} w={52} h={52} rotulo="Átomo de hidrogênio preso" min={0} max={100} valor={Math.round(a * 100)} texto={`${Math.round(custo(a, L.H2))} de 436 quilojoules`} cursor="grab" aomover={(p) => { dedo = true; pa((p.x - 90) / 82); }} aoseta={(d) => pa(a + d * 0.25)} aosoltar={() => { if (dedo && !qa) a = 0; dedo = false; }} />{/if}
    {#if !qb}<Alca x={xc} y={196} w={58} h={58} rotulo="Átomo de cloro preso" min={0} max={100} valor={Math.round(b * 100)} texto={`${Math.round(custo(b, L.Cl2))} de 242 quilojoules`} cursor="grab" aomover={(p) => { dedo = true; pb((p.x - 114) / 58); }} aoseta={(d) => pb(b + d * 0.25)} aosoltar={() => { if (dedo && !qb) b = 0; dedo = false; }} />{/if}
    {#if qa}{#each HS as h, i (h.id)}{#if !par.includes(h.id)}<Peca casa={{ x: h.x, y: h.y }} w={50} h={50} raio={58} alvos={qb ? CL.filter((c) => !ocupa.includes(c.id)).map((c) => ({ id: c.id, x: c.x, y: c.y - 24, nome: `cloro da ${c.id === 'c1' ? 'esquerda' : 'direita'}` })) : []} rotulo={`Hidrogênio solto ${i + 1}`} aoencaixar={(id) => { par = [...par, h.id]; ocupa = [...ocupa, id]; }}><circle r="17" class="hh" /><text y="5" text-anchor="middle" class="bola-t">H</text></Peca>{/if}{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}Gastou 678, recebeu 862: saldo de −184 kJ. As ligações novas são mais fortes que a média das velhas, por isso a reação libera calor.
    {:else if par.length}Uma ligação H–Cl formada devolveu 431 kJ. Falta a outra.
    {:else if qa && qb}Quatro átomos soltos, e a conta está em +678 kJ. Agora leve cada H a um Cl.
    {:else if qa || qb}Quebrou: +{qa ? L.H2 : L.Cl2} kJ. Quebrar ligação sempre custa. Separe também a outra molécula.
    {:else if a > 0.05 || b > 0.05}Já custou {Math.round(E)} kJ, e a ligação ainda segura. Puxe mais.
    {:else}Puxe um átomo até a ligação arrebentar. Isso gasta ou libera energia? Olhe a barra.{/if}
  </p>
  <button type="button" class="recomecar" onclick={zera}>Recomeçar</button>
</section>

<style>
  .hh { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .mola { stroke: var(--texto); } .barra { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .barra.neg { fill: var(--acidos-suave); stroke: var(--acidos); }
</style>
