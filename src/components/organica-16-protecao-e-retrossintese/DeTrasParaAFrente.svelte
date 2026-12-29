<script lang="ts">
  // Cena 3: retrossíntese do 2-bromopentano (exemplo do livro). Escolher, a cada passo, a molécula anterior.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // desenho: 'n' carbonos em zigue-zague, dupla/tripla em i, Br em i
  type M = { t: string; n: number; d?: number; tr?: number; br?: number; extra?: string };
  const A: M = { t: '2-bromopentano', n: 5, br: 3 };
  const Q: { certo: M; falso: M; r: string; porque: string }[] = [
    { certo: { t: '1-penteno', n: 5, d: 3 }, falso: { t: '2-penteno', n: 5, d: 2 }, r: 'HBr', porque: 'O 2-penteno com HBr dá mistura: o bromo cai no carbono 2 ou no 3. Procure o alceno que só dá um produto.' },
    { certo: { t: '1-pentino', n: 5, tr: 3 }, falso: { t: 'pentano', n: 5 }, r: 'H₂, Lindlar', porque: 'O pentano não tem onde reagir: tirar dois H do lugar certo não é uma reação que conhecemos.' },
    { certo: { t: 'acetileno + 1-bromopropano', n: 3, br: 2, extra: 'HC≡C⁻' }, falso: { t: 'acetileno + propano', n: 3, extra: 'HC≡C⁻' }, r: 'NaNH₂', porque: 'O propano não tem grupo que saia. O acetileto precisa de um haleto para atacar.' },
  ];
  let k = $state(0), erro = $state(false), frente = $state(false);
  const fila = $derived([A, ...Q.slice(0, k).map((q) => q.certo)]), atual = $derived(Q[k]), troca = $derived(k === 1);
  const Yn = (i: number) => 38 + i * 50;
</script>

{#snippet mol(m: M, s: number)}{@const X = (i: number) => (i - (m.n - 1) / 2) * 19 * s + (m.extra ? 12 * s : 0)}{@const Y = (i: number) => (i % 2 ? -7 : 7) * s}<polyline points={Array.from({ length: m.n }, (_, i) => `${X(i)},${Y(i)}`).join(' ')} class="mm" />{#if m.d !== undefined}<path d={`M ${X(m.d)} ${Y(m.d) + 5} L ${X(m.d + 1)} ${Y(m.d + 1) + 5}`} class="mm" />{/if}{#if m.tr !== undefined}<path d={`M ${X(m.tr)} ${Y(m.tr) + 5} L ${X(m.tr + 1)} ${Y(m.tr + 1) + 5} M ${X(m.tr)} ${Y(m.tr) - 5} L ${X(m.tr + 1)} ${Y(m.tr + 1) - 5}`} class="mm" />{/if}{#if m.br !== undefined}<path d={m.extra ? `M ${X(m.br)} ${Y(m.br)} l 12 -10` : `M ${X(m.br)} ${Y(m.br)} v -12`} class="mm" /><text x={X(m.br) + (m.extra ? 24 : 0)} y={Y(m.br) - (m.extra ? 10 : 15)} text-anchor="middle" class="bola-t brt">Br</text>{/if}{#if m.extra}<text x={-44 * s} y="5" text-anchor="middle" class="bola-t">{m.extra}</text>{/if}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="De trás para a frente">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each fila as m, i (m.t)}<g transform={`translate(90 ${Yn(i)})`}>{@render mol(m, 1)}</g><text x="168" y={Yn(i) + 5} class={i ? 'rot' : 'rot-b'}>{m.t}</text>{#if i}<path d={frente ? `M 86 ${Yn(i) - 18} V ${Yn(i) - 32} M 80 ${Yn(i) - 28} l 6 -7 l 6 7` : `M 83 ${Yn(i) - 36} v 12 M 89 ${Yn(i) - 36} v 12 M 78 ${Yn(i) - 26} l 8 8 l 8 -8`} class="set" class:fr={frente} />{#if frente}<text x="168" y={Yn(i) - 20} class="rot-b">{k - i + 1}. {Q[i - 1].r}</text>{/if}{/if}{/each}
    {#if k < 3}<rect x="20" y={Yn(k + 1) - 22} width="140" height="44" rx="12" class="lugar" /><text x="168" y={Yn(k + 1) + 5} class="rot">o que vinha antes?</text>
      {#each [troca ? atual.falso : atual.certo, troca ? atual.certo : atual.falso] as m, i (m.t)}<Peca casa={{ x: 95 + i * 170, y: 262 }} w={160} h={62} raio={64} mostrarLugares={false} alvos={[{ id: 'l', x: 90, y: Yn(k + 1), nome: 'lugar da molécula anterior' }]} rotulo={m.t} aoencaixar={() => { if (m === atual.certo) { k++; erro = false; } else erro = true; }}><rect x="-78" y="-28" width="156" height="56" rx="12" class="fic" />{@render mol(m, 1.15)}</Peca><text x={95 + i * 170} y="312" text-anchor="middle" class="rot mini">{m.t}</text>{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if frente}Agora leia de baixo para cima: acetileno e bromopropano viram 2-bromopentano em quatro etapas de bancada, contando a base.
    {:else if k === 3}Chegamos a coisas que se compram. O plano foi feito de trás para a frente; a síntese corre no sentido contrário.
    {:else if erro}{atual.porque}
    {:else if k}Boa escolha. {k === 1 ? 'E o alceno, de onde vem?' : 'Resta uma tripla na ponta. Que duas peças a formam?'}
    {:else}Este é o alvo. Não pergunte o que fazer com ele, e sim o que vinha logo antes. Leve sua escolha ao lugar vazio.{/if}
  </p>
  {#if k === 3}<button type="button" class="recomecar" onclick={() => { if (frente) { k = 0; frente = false; } else frente = true; }}>{frente ? 'Recomeçar' : 'Ver a síntese'}</button>{/if}
</section>

<style>
  .mm { fill: none; stroke: var(--texto); stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; } .brt { fill: var(--erro); } .set { fill: none; stroke: var(--destaque); stroke-width: 2.6; } .set.fr { stroke: var(--acidos); stroke-width: 3.4; } .fic { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2; } .mini { font-size: 12px; }
</style>
