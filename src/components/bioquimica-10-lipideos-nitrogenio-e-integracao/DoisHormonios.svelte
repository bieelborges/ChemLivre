<script lang="ts">
  // Cena 5: a glicose do sangue sai da faixa; o aluno injeta insulina ou glucagon e vê para onde a glicose vai.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { semMovimento } from '../figura-viva/gesto';
  import { efeito, type Hormonio } from '../../lib/bioquimica-10-lipideos-nitrogenio-e-integracao';
  let { descricao }: { descricao: string } = $props();
  const YN: Record<string, number> = { '2': 60, '1': 82, '0': 122, '-1': 158, '-2': 182 };
  let g = $state(0), y = $state(122), h = $state<Hormonio | ''>(''), t = $state(0), ult = $state(''), feito = $state<string[]>([]);
  $effect(() => animar((dt) => { const a = YN[g]; if (Math.abs(a - y) > 0.4) y = semMovimento() ? a : y + (a - y) * Math.min(1, dt * 3); if (h) t += dt; }));
  function poe(id: string) { if (id === 'prato') { g = Math.min(2, g + 1); h = ''; } else if (id === 'horas') { g = Math.max(-2, g - 1); h = ''; } else { const a = g; h = id as Hormonio; g = efeito(g, h); if (a && !g && !feito.includes(id)) feito = [...feito, id]; } ult = id; }
  const PC = [{ id: 'prato', x: 46, n: 'refeição' }, { id: 'horas', x: 134, n: 'horas sem comer' }, { id: 'insulina', x: 226, n: 'insulina' }, { id: 'glucagon', x: 314, n: 'glucagon' }];
  const bol = $derived(h ? [0, 1, 2].map((i) => (t * 0.6 + i / 3) % 1) : []);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Dois hormônios">
  <svg viewBox="0 0 360 322" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="150" y="44" width="60" height="156" rx="16" class="vaso" /><rect x="153" {y} width="54" height={197 - y} rx="12" class="sang" /><rect x="150" y="104" width="60" height="34" class="faixa" /><text x="180" y="125" text-anchor="middle" class="rot-b">normal</text><text x="180" y="34" text-anchor="middle" class="rot">glicose no sangue</text>
    <g class="org" class:on={h === 'insulina'}><rect x="252" y="50" width="98" height="52" rx="14" /><text x="301" y="72" text-anchor="middle" class="rot-b">músculo</text><text x="301" y="91" text-anchor="middle" class="rot">{h === 'insulina' ? 'porta aberta' : 'porta fechada'}</text></g>
    <g class="org" class:on={h === 'insulina'} class:sai={h === 'glucagon'}><rect x="252" y="140" width="98" height="52" rx="14" /><text x="301" y="162" text-anchor="middle" class="rot-b">gordura</text><text x="301" y="181" text-anchor="middle" class="rot">{h === 'insulina' ? 'guarda' : h ? 'solta gordura' : 'parada'}</text></g>
    <g class="org" class:on={h === 'insulina'} class:sai={h === 'glucagon'}><rect x="8" y="86" width="100" height="72" rx="18" /><text x="58" y="116" text-anchor="middle" class="rot-b">fígado</text><text x="58" y="136" text-anchor="middle" class="rot">{h === 'insulina' ? 'faz glicogênio' : h ? 'solta glicose' : 'espera'}</text></g>
    {#each bol as q, i (i)}{#if h === 'insulina'}<circle cx={208 + q * 44} cy={78} r="5" class="gl" /><circle cx={208 + q * 44} cy={164} r="5" class="gl" /><circle cx={152 - q * 44} cy={122} r="5" class="gl" />{:else}<circle cx={108 + q * 44} cy={122} r="5" class="gl" />{/if}{/each}
    {#each PC as p (p.id)}<Peca casa={{ x: p.x, y: 258 }} w={80} h={54} raio={56} mostrarLugares={false} alvos={[{ id: 's', x: 180, y: 122, nome: 'sangue' }]} rotulo={p.n[0].toUpperCase() + p.n.slice(1)} aoencaixar={() => poe(p.id)}>{#if p.id === 'prato'}<circle r="21" class="pr" /><circle r="13" class="pr2" />{:else if p.id === 'horas'}<circle r="20" class="pr" /><path d="M 0 -12 V 0 L 9 6" class="lig" />{:else}<path d="M 0 -20 L 18 -10 V 10 L 0 20 L -18 10 V -10 Z" class={p.id} /><path d={p.id === 'insulina' ? 'M 0 -8 V 8 m -6 -6 l 6 6 l 6 -6' : 'M 0 8 V -8 m -6 6 l 6 -6 l 6 6'} class="lig" />{/if}</Peca><text x={p.x} y="300" text-anchor="middle" class="rot">{p.id === 'horas' ? 'passar horas' : p.n}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feito.length === 2 && !g}Os dois lados dominados: a insulina manda guardar, o glucagon manda soltar. O fígado obedece a ambos.
    {:else if g === -2}Baixo demais. Abaixo de 40 mg por 100 mL vêm confusão e depois coma. {ult === 'insulina' ? 'A insulina piorou.' : ''} Quem faz o fígado soltar glicose?
    {:else if g === 2}Muito alto. {ult === 'glucagon' ? 'O glucagon piorou.' : ''} Quem manda guardar?
    {:else if g === 1}Acima da faixa de 60 a 90 mg por 100 mL. Escolha um hormônio para trazer de volta.
    {:else if g === -1}Abaixo da faixa. O cérebro depende dessa glicose. Qual hormônio?
    {:else if ult}De volta à faixa. {feito.includes('insulina') ? 'Agora passe horas sem comer.' : 'Agora experimente uma refeição.'}
    {:else}Leve a refeição ao sangue. Depois, conserte o nível com o hormônio certo.{/if}
  </p>
  {#if ult}<button type="button" class="recomecar" onclick={() => { g = 0; h = ''; ult = ''; feito = []; }}>Recomeçar</button>{/if}
</section>

<style>
  .vaso { fill: var(--superficie); stroke: var(--erro); stroke-width: 3; } .sang { fill: var(--erro); opacity: 0.32; } .faixa { fill: var(--acidos); fill-opacity: 0.18; stroke: var(--acidos); stroke-width: 1.6; stroke-dasharray: 4 4; } .org rect { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .org.on rect { fill: var(--destaque-suave); stroke: var(--destaque); } .org.sai rect { fill: var(--aviso-suave); stroke: var(--aviso); } .gl { fill: var(--erro); } .pr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .pr2 { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .insulina { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .glucagon { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; }
</style>
