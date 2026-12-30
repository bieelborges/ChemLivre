<script lang="ts">
  // Cena 1 (âncora): encha o reator com moléculas, aposte em quem acaba primeiro e solte a faísca. Cada molécula vale 0,1 mol.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Molecula from './Molecula.svelte';
  import { correr, animar } from '../figura-viva/animar';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { REACOES, equacaoTexto, formulaParaTexto, massaMolarDe, reagirParticulas } from '../../lib/quimica-geral-02-mol-e-estequiometria';
  let { descricao }: { descricao: string } = $props();
  const LISTA = ['amonia', 'agua', 'propano'].map((id) => REACOES.find((r) => r.id === id)!), MAX = [6, 12];
  let k = $state(0), n = $state([1, 1]), aposta = $state<number | null>(null), t = $state(0), u = $state(0);
  const r = $derived(LISTA[k]!), rg = $derived(r.reagentes), res = $derived(reagirParticulas(rg.map((q, i) => ({ id: q.id, coef: q.coef, n: n[i]! })), r.produtos.map((q) => ({ id: q.id, coef: q.coef }))));
  const reagiu = $derived(u > 0), fim = $derived(u >= 1);
  $effect(() => animar((dt) => (t += dt)));
  $effect(() => { if (u > 0 && u < 1) return correr((dt) => (u = Math.min(1, u + dt * 0.8))); });
  // lugares fixos no reator (espalhados, sem sobreposição)
  const lugar = (i: number) => { const v = (i * 11 + 3) % 28, l = Math.floor(v / 7); return { x: 126 + (v % 7) * 25 + (l % 2) * 11, y: 78 + l * 41 + ((v * 3) % 4) * 3 }; };
  const antes = $derived([...Array(n[0]!)].map((_, i) => ({ id: rg[0]!.id, i, some: i < res.eventos * rg[0]!.coef })).concat([...Array(n[1]!)].map((_, i) => ({ id: rg[1]!.id, i: i + n[0]!, some: i < res.eventos * rg[1]!.coef }))));
  const novos = $derived(r.produtos.flatMap((q) => Array.from({ length: res.formados[q.id]! }, () => q.id)));
  // cada produto nasce no lugar de um reagente que sumiu; se faltar lugar, usa os seguintes
  const vagas = $derived([...antes.filter((a) => a.some).map((a) => a.i), ...Array.from({ length: 28 }, (_, i) => i).filter((i) => i >= antes.length)]);
  const sobra = $derived(rg.map((q) => res.restos[q.id]!));
  const lim = $derived(sobra[0]! < rg[0]!.coef && sobra[1]! < rg[1]!.coef && !sobra[0] && !sobra[1] ? -1 : rg.findIndex((q) => q.id === res.limitanteId));
  const dx = (i: number) => 3 * Math.sin(t * 1.3 + i * 2.1), dy = (i: number) => 3 * Math.cos(t * 1.1 + i * 1.7);
  function limpar(troca = false) { if (troca) k = (k + 1) % LISTA.length; n = [1, 1]; aposta = null; u = 0; }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Reator de moléculas">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="200" y="16" text-anchor="middle" class="simb">{equacaoTexto(r)}</text>
    <path d="M 100 62 Q 100 48 114 48 H 298 Q 312 48 312 62 V 214 Q 312 228 298 228 H 114 Q 100 228 100 214 Z" class="reator" />
    {#each antes as a (a.i)}{@const p = lugar(a.i)}<g opacity={a.some ? 1 - u : 1}><Molecula id={a.id} x={p.x + dx(a.i)} y={p.y + dy(a.i)} r={a.id === 'C3H8' ? 5.4 : 8} giro={a.i * 40} /></g>{/each}
    {#if reagiu}{#each novos as id, i (i)}{@const p = lugar(vagas[i]!)}<g opacity={u}><circle cx={p.x} cy={p.y} r={18 * Math.sin(Math.PI * u)} class="clarao" /><Molecula {id} x={p.x + dx(i)} y={p.y + dy(i)} r={8} giro={i * 50} /></g>{/each}{/if}
    {#each rg as q, i (q.id)}{@const x = i ? 356 : 48}
      <path d={`M ${x - 26} 108 Q ${x - 26} 88 ${x} 88 Q ${x + 26} 88 ${x + 26} 108 V 220 H ${x - 26} Z M ${x - 8} 88 V 74 H ${x + 8} V 88`} class="cil" /><text x={x} y="116" text-anchor="middle" class="simb">{formulaParaTexto(q.formula)}</text>
      <text x={x} y="240" text-anchor="middle" class="rot-b">{fmt((fim ? sobra[i]! : n[i]!) * 0.1, 1)} mol</text><text x={x} y="256" text-anchor="middle" class="rot">{fmt((fim ? sobra[i]! : n[i]!) * 0.1 * massaMolarDe(q.formula), 1)} g{fim ? ' sobram' : ''}</text>
      {#if aposta === i}<path d={`M ${x + 14} 70 V 34 L ${x + 36} 43 L ${x + 14} 52`} class="band" />{/if}
      {#if !reagiu && n[i]! < MAX[i]!}<Peca casa={{ x, y: 166 }} alvos={[{ id: 'r', x: 206, y: 138, nome: 'reator' }]} raio={104} w={50} h={70} rotulo={`Molécula de ${formulaParaTexto(q.formula)}`} mostrarLugares={false} aoencaixar={() => (n[i] = n[i]! + 1)}>{#snippet children()}<Molecula id={q.id} r={q.id === 'C3H8' ? 7.5 : 11} />{/snippet}</Peca>{/if}{/each}
    {#if fim}{#each r.produtos as q, i (q.id)}<text x={206 + (r.produtos.length > 1 ? (i ? 56 : -56) : 0)} y="248" text-anchor="middle" class="rot-b">{fmt(res.formados[q.id]! * 0.1, 1)} mol de {formulaParaTexto(q.formula)}</text><text x={206 + (r.produtos.length > 1 ? (i ? 56 : -56) : 0)} y="264" text-anchor="middle" class="rot">{fmt(res.formados[q.id]! * 0.1 * massaMolarDe(q.formula), 1)} g</text>{/each}{/if}
    {#if !reagiu}
      {#if aposta === null}<text x="140" y="318" text-anchor="middle" class="rot">acaba primeiro</text><Peca casa={{ x: 140, y: 286 }} alvos={rg.map((q, i) => ({ id: String(i), x: i ? 356 : 48, y: 150, nome: formulaParaTexto(q.formula) }))} raio={56} rotulo="Bandeira: quem acaba primeiro" aoencaixar={(id) => (aposta = +id)}>{#snippet children()}<path d="M -9 18 V -18 L 13 -9 L -9 0" class="band" />{/snippet}</Peca>{/if}
      <text x="262" y="318" text-anchor="middle" class="rot">faísca</text><Peca casa={{ x: 262, y: 286 }} alvos={[{ id: 'f', x: 206, y: 138, nome: 'reator' }]} raio={96} rotulo="Faísca" mostrarLugares={false} aoencaixar={() => { if (aposta !== null) u = 0.01; }}>{#snippet children()}<path d="M 4 -20 L -11 3 H -1 L -5 20 L 11 -5 H 1 Z" class="raio-f" />{/snippet}</Peca>
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !reagiu && n[0]! + n[1]! < 6}Arraste moléculas dos cilindros para o reator, na quantidade que quiser.
    {:else if !reagiu && aposta === null}{n[0]} de {formulaParaTexto(rg[0]!.formula)} e {n[1]} de {formulaParaTexto(rg[1]!.formula)}. Finque a bandeira no gás que vai acabar primeiro.
    {:else if !reagiu}Agora leve a faísca ao reator.
    {:else if !fim}Os átomos trocam de par…
    {:else if !res.eventos}Nada reagiu: falta gente para uma única rodada da equação. Recomece com mais moléculas.
    {:else if lim < 0}Proporção exata: os dois acabaram juntos, e ninguém limita sozinho.
    {:else}{aposta === lim ? 'Você acertou. ' : 'Não foi esse. '}{formulaParaTexto(rg[lim]!.formula)} limita: cada rodada gasta {rg[0]!.coef} de {formulaParaTexto(rg[0]!.formula)} e {rg[1]!.coef} de {formulaParaTexto(rg[1]!.formula)}, e só deu para {res.eventos}. {n[lim]! > n[1 - lim]! ? 'Havia mais dele, e mesmo assim faltou.' : ''}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => limpar()}>Recomeçar</button><button type="button" class="recomecar" onclick={() => limpar(true)}>Trocar a reação</button></div>
</section>

<style>
  .reator { fill: var(--superficie); stroke: var(--texto); stroke-width: 4; } .cil { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; stroke-linejoin: round; } .clarao { fill: var(--solidos-suave); }
  .band { fill: var(--destaque); stroke: var(--destaque); stroke-width: 3; stroke-linejoin: round; } .raio-f { fill: var(--solidos); stroke: var(--texto); stroke-width: 1.4; stroke-linejoin: round; }
</style>
