<script lang="ts">
  // Cena 6: proteger uma chapa de aço e depois riscá-la. Quem perde elétrons é o metal de menor potencial.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados } from '../../lib/fisico-quimica-15-eletroquimica-e-corrosao';
  let { descricao }: { descricao: string } = $props();
  const P = dados.potenciais, O = [{ id: 'tinta', n: 'tinta', E: null }, { id: 'zinco', n: 'zinco', E: P.Zn }, { id: 'estanho', n: 'estanho', E: P.Sn }, { id: 'mg', n: 'magnésio', E: P.Mg }] as const;
  let sel = $state(-1), risco = $state(false), viu = $state<string[]>([]);
  const o = $derived(O[sel]), salva = $derived(sel >= 0 && o.E !== null && o.E < P.Fe), bl = $derived(sel === 3);
  const poe = (i: number) => { sel = i; risco = false; }, risca = () => { risco = true; if (!viu.includes(o.id)) viu = [...viu, o.id]; };
  const fe = (v: number) => v.toFixed(2).replace('.', ',').replace('-', '−');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O risco">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 118 70 C 128 34 212 34 222 70 Z" class="gota" class:some={sel < 0} /><text x="170" y="28" text-anchor="middle" class="rot">{sel < 0 ? '' : 'água e ar'}</text><rect x="16" y="86" width="328" height="70" class="aco" /><text x="34" y="128" class="rot-b">aço</text>
    {#if sel >= 0 && !bl}<rect x="16" y="70" width={risco ? 138 : 328} height="16" class={'cap ' + o.id} />{#if risco}<rect x="186" y="70" width="158" height="16" class={'cap ' + o.id} />{/if}{/if}{#if bl}<rect x="272" y="156" width="60" height="40" rx="4" class="cap mg" /><text x="302" y="181" text-anchor="middle" class="rot-b">Mg</text>{/if}
    {#if risco}{#if salva}{#each [0, 1, 2] as i (i)}<circle cx={(bl ? 262 : 206) + i * (bl ? -4 : 20)} cy={bl ? 166 + i * 14 : 58 - i * 6} r="6" class={'ion ' + (bl ? 'mg' : 'zn')} />{/each}<path d={bl ? 'M 292 146 C 280 106 230 100 186 100' : 'M 226 104 C 214 116 196 112 184 100'} class="seta-f-c" /><path d={bl ? 'M 178 100 l 12 -7 v 14 z' : 'M 178 94 l 13 2 l -8 10 z'} class="pt" /><text x="238" y={bl ? 136 : 112} class="rot-b">e⁻</text>
      {:else}<path d={sel === 0 ? 'M 150 86 H 190 L 214 98 C 200 120 140 120 126 98 Z' : 'M 154 86 H 186 L 180 134 L 170 146 L 160 134 Z'} class="furo" />{#each [0, 1, 2] as i (i)}<circle cx={158 + i * 12} cy={76 - (i % 2) * 12} r="5" class="ion fe" />{/each}{#if sel === 2}<path d="M 190 116 C 214 116 224 106 230 94" class="seta-f-c" /><path d="M 233 86 l -9 9 l 13 3 z" class="pt" /><text x="238" y="124" class="rot-b">e⁻</text>{/if}{/if}{/if}
    {#if sel >= 0 && o.E !== null}<text x="16" y="182" class="rot">{o.n}: {fe(o.E)} V</text><text x="16" y="200" class="rot">ferro: {fe(P.Fe)} V</text>{/if}
    {#each O as q, i (q.id)}<Peca casa={{ x: 50 + i * 87, y: 248 }} w={78} h={56} raio={90} mostrarLugares={false} alvos={[{ id: 'c', x: 170, y: 110, nome: 'chapa de aço' }]} rotulo={`Proteger com ${q.n}`} aoencaixar={() => poe(i)}><rect x="-32" y="-20" width="64" height="40" rx="6" class={'cap ' + q.id} class:sim={viu.includes(q.id)} /></Peca><text x={50 + i * 87} y="292" text-anchor="middle" class="rot">{q.n}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 4 && risco}Quatro testes. Zinco e magnésio se gastam no lugar do ferro. Tinta só tampa. Estanho, riscado, piora: puxa elétrons do ferro.
    {:else if risco && sel === 0}A tinta é só uma tampa. No risco o ferro fica exposto, e a corrosão avança por baixo dela.
    {:else if risco && sel === 1}Mesmo riscado, o aço resiste. O zinco perde elétrons com mais facilidade e os empresta ao ferro.
    {:else if risco && sel === 2}O furo é fundo: o estanho segura elétrons melhor que o ferro, e agora todos saem do pequeno ponto exposto.
    {:else if risco}O magnésio nem cobre a chapa. Basta tocar nela: ele se dissolve e manda os elétrons. Trocar o bloco é mais barato que trocar o navio.
    {:else if sel >= 0}{bl ? 'Bloco preso à chapa, que continua descoberta.' : 'Chapa coberta.'} Aposte: quem vai se dissolver depois do risco?
    {:else}Escolha uma proteção para a chapa de aço. Depois vem o risco.{/if}
  </p>
  {#if sel >= 0 && !risco}<button type="button" class="recomecar" onclick={risca}>Riscar a chapa</button>{/if}
</section>

<style>
  .aco { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .gota { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .gota.some { opacity: 0; } .cap { stroke-width: 2.4; } .cap.tinta { fill: var(--erro-suave); stroke: var(--erro); } .cap.zinco { fill: var(--acidos-suave); stroke: var(--acidos); } .cap.estanho { fill: var(--redox-suave); stroke: var(--redox); } .cap.mg { fill: var(--aviso-suave); stroke: var(--aviso); } .cap.sim { stroke-width: 5; } .furo { fill: var(--aviso); stroke: var(--aviso); } .ion.fe { fill: var(--aviso); } .ion.zn { fill: var(--acidos); } .ion.mg { fill: var(--aviso); } .pt { fill: var(--destaque); }
</style>
