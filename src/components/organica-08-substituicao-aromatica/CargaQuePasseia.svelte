<script lang="ts">
  // Cena 3: puxar a carga + pelos três carbonos do cátion e ver quando ela encontra o grupo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Anel, { vert } from '../figura-viva/Anel.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { cargas, relacao } from '../../lib/organica-08-substituicao-aromatica';
  let { descricao }: { descricao: string } = $props();
  type G = 'CH3' | 'OH' | 'NO2';
  const GR: { id: G; r: string }[] = [{ id: 'CH3', r: 'CH₃' }, { id: 'OH', r: 'OH' }, { id: 'NO2', r: 'NO₂' }], X = 124, Y = 136;
  let g = $state<G>('CH3'), p = $state<number | null>(null), c = $state(1), vistos = $state<number[]>([]), feito = $state<Record<string, boolean>>({});
  const onde = $derived(p === null ? [] : cargas(p)), noGrupo = $derived(p !== null && c === 0), rel = $derived(p === null ? '' : relacao(0, p)), todos = $derived(p !== null && onde.every((k) => vistos.includes(k)));
  const DU = $derived.by(() => { if (p === null) return [0, 2, 4]; const d = (c - p + 6) % 6, b = d === 1 ? [2, 4] : d === 3 ? [1, 4] : [1, 3]; return b.map((k) => (k + p!) % 6); });
  const vai = (k: number) => { c = k; if (!vistos.includes(k)) vistos = [...vistos, k]; if (p !== null && onde.every((q) => vistos.includes(q))) feito = { ...feito, [g + relacao(0, p)]: true }; };
  const entrar = (q: string) => { p = +q; vistos = []; vai(cargas(p).find((k) => k !== 0)!); };
  const perto = (q: { x: number; y: number }) => { let m = onde[0], d = 1e9; for (const k of onde) { const v = vert(X, Y, 48, k), e = Math.hypot(v.x - q.x, v.y - q.y); if (e < d) { d = e; m = k; } } if (m !== c) vai(m); };
  // alturas ilustrativas do cátion
  const ALT: Record<G, Record<string, number>> = { CH3: { orto: 56, meta: 84, para: 56 }, OH: { orto: 28, meta: 84, para: 28 }, NO2: { orto: 150, meta: 122, para: 150 } };
  const pos = $derived(p === null ? { x: 0, y: 0 } : vert(X, Y, 48, c));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A carga que passeia">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <Anel x={X} y={Y} subs={{ 0: g === 'OH' && noGrupo ? 'OH' : GR.find((x) => x.id === g)!.r, ...(p !== null ? { [p]: 'NO₂' } : {}) }} duplas={DU} quebrado={p !== null} />
    {#if p !== null}
      {#each onde as k (k)}{@const v = vert(X, Y, 48, k)}<circle cx={v.x} cy={v.y} r="15" class="lugar" />{/each}
      {#if noGrupo && g === 'OH'}<line x1={X + 5} y1={Y - 50} x2={X + 5} y2={Y - 62} class="lig" /><circle cx={X + 25} cy={Y - 88} r="10" class="mais bom" /><text x={X + 25} y={Y - 83} text-anchor="middle" class="simb">+</text>{/if}
      {#if noGrupo && g === 'NO2'}<circle cx={X + 28} cy={Y - 88} r="10" class="mais" /><text x={X + 28} y={Y - 83} text-anchor="middle" class="simb">+</text>{/if}
      {#if !(noGrupo && g === 'OH')}<circle cx={pos.x} cy={pos.y} r="12" class="mais" class:bom={noGrupo && g !== 'NO2'} /><text x={pos.x} y={pos.y + 5} text-anchor="middle" class="simb">+</text>{/if}
      <Alca x={pos.x} y={pos.y} w={48} h={48} rotulo="Carga positiva" min={0} max={2} valor={onde.indexOf(c)} texto={`no carbono ${relacao(0, c) === 'ipso' ? 'do grupo' : relacao(0, c)}`} aomover={perto} aoseta={(d) => vai(onde[(onde.indexOf(c) + d + 3) % 3])} />
    {/if}
    <!-- altura do cátion -->
    <path d="M 238 40 V 250 H 350" class="eixo" /><text x="234" y="30" class="rot">energia do cátion</text>
    {#each ['orto', 'meta', 'para'] as r, k (r)}<text x={262 + k * 34} y="268" text-anchor="middle" class="rot">{r}</text>{#if feito[g + r]}<line x1={248 + k * 34} x2={276 + k * 34} y1={250 - ALT[g][r]} y2={250 - ALT[g][r]} class="niv" class:on={r === rel} />{/if}{/each}
    {#each GR as q, k (q.id)}{#if q.id !== g}<Peca casa={{ x: 36 + k * 66, y: 308 }} w={60} h={46} raio={56} alvos={[{ id: q.id, x: X, y: 62, nome: 'topo do anel' }]} rotulo={`Grupo ${q.r}`} aoencaixar={(i) => { g = i as G; p = null; }}><rect x="-27" y="-15" width="54" height="30" rx="15" class="etiq-c" /><text y="5" text-anchor="middle" class="bola-t">{q.r}</text></Peca>{/if}{/each}
    <Peca casa={{ x: 296, y: 308 }} w={60} h={46} raio={44} alvos={[1, 2, 3].filter((k) => k !== p).map((k) => ({ id: String(k), ...vert(X, Y, 66, k), nome: relacao(0, k) }))} rotulo="Eletrófilo NO₂⁺" aoencaixar={entrar}><circle r="19" class="elet" /><text y="4" text-anchor="middle" class="bola-t">NO₂⁺</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if p === null}Leve o NO₂⁺ a uma posição do anel com {GR.find((x) => x.id === g)!.r}: orto, meta ou para.
    {:else if noGrupo && g === 'CH3'}A carga chegou ao carbono do CH₃: um cátion terciário, mais estável. Só acontece em orto e para.
    {:else if noGrupo && g === 'OH'}O oxigênio empresta um par e segura a carga: uma quarta forma, a melhor de todas. Só em orto e para.
    {:else if noGrupo}Carga + ao lado do N, que também é +: péssimo. É por isso que o NO₂ manda para meta, o caminho menos ruim.
    {:else if todos && rel === 'meta'}Entrando em meta, a carga nunca encosta no grupo. {g === 'NO2' ? 'Para o NO₂, isso é sorte.' : 'Ele não consegue ajudar.'} {Object.keys(feito).length < 3 ? 'Compare com outra posição.' : ''}
    {:else}Entrou em {rel}. Puxe a carga + pelos três carbonos marcados e veja se ela encontra o grupo.{/if}
  </p>
</section>

<style>
  .mais { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .mais.bom { fill: var(--acidos-suave); stroke: var(--acidos); } .elet { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; }
  .niv { stroke: var(--texto-secundario); stroke-width: 3.4; } .niv.on { stroke: var(--destaque); stroke-width: 5; }
</style>
