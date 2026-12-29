<script lang="ts">
  // Cena 4: o NH₂ serve de andaime: orienta os bromos e depois é retirado pelo diazônio.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Anel from '../figura-viva/Anel.svelte';
  import { passo, pronto, type Est, type Reag } from '../../lib/organica-12-aminas-diazonio-e-heterociclos';
  let { descricao }: { descricao: string } = $props();
  const INI: Est = { topo: 'NH2', br: 'nao' }, A = { x: 130, y: 128 }, R: { id: Reag; x: number }[] = [{ id: 'HNO₂', x: 66 }, { id: 'H₃PO₂', x: 180 }, { id: 'Br₂', x: 294 }];
  // vértices: 0 topo, em sentido horário
  const V = (k: number, r: number) => { const a = ((k * 60 - 90) * Math.PI) / 180; return { x: A.x + r * Math.cos(a), y: A.y + r * Math.sin(a) }; };
  let e = $state<Est>(INI), u = $state(''), nada = $state(false), gas = $state(false);
  const T = $derived([...(e.topo === 'H' ? [] : [{ k: 0, t: e.topo === 'NH2' ? 'NH₂' : 'N₂⁺', c: e.topo === 'NH2' ? 'n' : 'dz' }]), { k: 3, t: 'CH₃', c: 'me' }, ...(e.br === 'orto' ? [1, 5].map((k) => ({ k, t: 'Br', c: 'br' })) : e.br === 'errado' ? [0, 2].map((k) => ({ k, t: 'Br', c: 'br' })) : [])]);
  function usa(r: Reag) { u = r; const n = passo(e, r); nada = !n; gas = r === 'H₃PO₂' && !!n; if (n) e = n; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O andaime">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <Anel x={A.x} y={A.y} r={44} />{#each T as s (s.k + s.t)}{@const a = V(s.k, 44)}{@const b = V(s.k, 80)}<path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} class="lig" /><circle cx={b.x} cy={b.y} r="19" class={'g ' + s.c} /><text x={b.x} y={b.y + 4} text-anchor="middle" class="bola-t">{s.t}</text>{/each}
    {#if gas}<circle cx="214" cy="42" r="17" class="gas" /><text x="214" y="46" text-anchor="middle" class="bola-t">N₂</text>{/if}
    <!-- meta -->
    <rect x="246" y="52" width="108" height="142" rx="12" class="meta" /><text x="300" y="44" text-anchor="middle" class="rot-b">meta</text><g transform="translate(300 118)"><path d="M 0 -26 L 22 -13 V 13 L 0 26 L -22 13 V -13 Z M 0 -19 L 16 -9 M 16 9 L 0 19 M -16 9 V -9" class="lig" /><path d="M 0 26 V 40 M 22 -13 L 33 -20 M -22 -13 L -33 -20" class="lig" /><text y="54" text-anchor="middle" class="mini">CH₃</text><text x="40" y="-22" text-anchor="middle" class="mini">Br</text><text x="-40" y="-22" text-anchor="middle" class="mini">Br</text></g>
    {#each R as r (r.id)}<Peca casa={{ x: r.x, y: 262 }} w={96} h={50} raio={66} mostrarLugares={false} alvos={[{ id: 'm', ...A, nome: 'anel' }]} rotulo={r.id} aoencaixar={() => usa(r.id)}><path d="M -24 -14 V 14 Q -24 20 -18 20 H 18 Q 24 20 24 14 V -14 Z" class="fr" /><text y="8" text-anchor="middle" class="rot-b">{r.id}</text></Peca><text x={r.x} y="308" text-anchor="middle" class="rot">{r.id === 'HNO₂' ? 'faz N₂⁺' : r.id === 'Br₂' ? 'bromo' : 'troca N₂⁺ por H'}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if pronto(e)}Pronto: 3,5-dibromotolueno. O NH₂ chamou os bromos para perto e depois saiu como gás nitrogênio, sem deixar rastro.
    {:else if e.br === 'errado'}Sem o NH₂, quem orientou foi o CH₃, e os bromos foram a outros lugares. Recomece: quem deve orientar?
    {:else if nada}{u === 'H₃PO₂' ? (e.topo === 'NH2' ? 'O H₃PO₂ não arranca NH₂. Só N₂⁺, que sai como gás.' : 'Já não há N₂⁺ para trocar.') : u === 'HNO₂' ? 'Não há NH₂ para transformar.' : e.topo === 'N2' ? 'O N₂⁺ puxa elétrons, e o anel não aceita bromo assim.' : 'Os lugares já estão ocupados.'}
    {:else if u === 'Br₂'}Dois bromos de uma vez, ao lado do NH₂: ele ativa muito o anel. Os lugares são os da meta. E o NH₂, como tirar?
    {:else if u === 'HNO₂'}O NH₂ virou N₂⁺, pronto para sair como gás. {e.br === 'nao' ? 'Mas os bromos já entraram?' : 'Pelo que trocá-lo?'}
    {:else if u}O N₂ escapou, e sobrou tolueno. O orientador se foi antes da hora.
    {:else}Bromo direto no tolueno vai aos lugares errados. Comece deste anel, com um NH₂ emprestado, e chegue à meta em três frascos.{/if}
  </p>
  {#if u}<button type="button" class="recomecar" onclick={() => { e = INI; u = ''; nada = false; gas = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke-width: 2.6; stroke: var(--texto); } .g.n { fill: var(--redox-suave); stroke: var(--redox); } .g.dz { fill: var(--destaque-suave); stroke: var(--destaque); } .g.br { fill: var(--aviso-suave); stroke: var(--aviso); } .gas { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-dasharray: 4 3; } .meta { fill: none; stroke: var(--acidos); stroke-width: 2; stroke-dasharray: 5 4; } .fr { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .mini { font-size: 11px; font-weight: 800; fill: var(--texto); }
</style>
