<script lang="ts">
  // Âncora: a tesoura só corta a duas ligações do C=O. Mover o C=O do C1 para o C2 troca o corte 2 + 4 pelo 3 + 3.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { cortaEm, corte } from '../../lib/bioquimica-08-glicolise-e-pentoses';
  let { descricao }: { descricao: string } = $props();
  let c = $state(1), corta = $state(0), erro = $state(false), viu24 = $state(false);
  const Y = (i: number) => 34 + (i - 1) * 46, X = 130;
  const dx = (i: number) => (corta && i > corta ? 118 : 0), dy = (i: number) => (corta && i > corta ? -46 * corta + (corta === 3 ? 0 : 0) : 0);
  const C6 = [1, 2, 3, 4, 5, 6], tam = $derived(corte(c)), nome = $derived(c === 1 ? 'glicose' : 'frutose');
  const mudaC = (v: number) => { if (corta) return; c = v; erro = false; };
  function solta(id: string) { const l = +id; if (cortaEm(c, l)) { corta = l; erro = false; if (c === 1) viu24 = true; } else erro = true; }
  // carbono que ficou sem o vizinho vira aldeído no pedaço de baixo
  const temCO = (i: number) => i === c || (corta > 0 && i === corta + 1);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Preparar o corte">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    {#each C6.slice(0, 5) as i (i)}{#if corta !== i}<path d={`M ${X + dx(i)} ${Y(i) + dy(i) + 15} V ${Y(i + 1) + dy(i + 1) - 15}`} class="lig" class:alvo={cortaEm(c, i)} />{/if}{/each}
    {#each C6 as i (i)}<g class="car" style={`transform:translate(${X + dx(i)}px,${Y(i) + dy(i)}px)`}><circle r="15" class="bola c" class:lado={corta > 0 && i > corta} /><text y="4" text-anchor="middle" class="bola-t">{i}</text>
      {#if temCO(i)}<path d="M 16 -3 H 32 M 16 3 H 32" class="lig" /><text x="42" y="5" text-anchor="middle" class="bola-t ox">O</text>{:else}<text x="22" y="4" class="rot">OH</text>{/if}
      {#if i === 6 || (i === 1 && c === 2)}<circle cx="-34" r="12" class="fos" /><text x="-34" y="4" text-anchor="middle" class="bola-t">P</text><path d="M -22 0 H -15" class="lig" />{/if}</g>{/each}
    {#if corta}<text x={X} y={Y(corta) + 38} text-anchor="middle" class="rot-b">{tam[0]} C</text><text x={X + 118} y={Y(tam[1]) + 38} text-anchor="middle" class="rot-b">{tam[1]} C</text>
    {:else}<text x="20" y="22" class="rot">{nome}</text><circle cx={X + 42} cy={Y(c)} r="13" class="alca vazia" />
      <Alca x={X + 42} y={Y(c)} w={50} h={48} rotulo="Dupla ligação C=O" min={1} max={2} valor={c} texto={c === 1 ? 'no carbono 1, glicose' : 'no carbono 2, frutose'} cursor="ns-resize" aomover={(p) => mudaC(p.y > 57 ? 2 : 1)} aoseta={(d) => mudaC(d > 0 ? 2 : 1)} />
      <Peca casa={{ x: 300, y: 150 }} w={58} h={54} raio={34} alvos={[1, 2, 3, 4, 5].map((i) => ({ id: String(i), x: X, y: Y(i) + 23, nome: `ligação entre os carbonos ${i} e ${i + 1}` }))} rotulo="Tesoura" aoencaixar={solta}><circle r="24" class="etiq-c" /><path d="M -12 -11 L 10 7 M -12 11 L 10 -7" class="lig" /><circle cx="13" cy="9" r="5" class="cabo" /><circle cx="13" cy="-9" r="5" class="cabo" /></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if corta && c === 2}Três e três, um fosfato em cada metade. Os dois pedaços viram a mesma molécula, e uma só linha de enzimas cuida dos dois.
    {:else if corta}Dois e quatro: pedaços diferentes, cada um pediria enzimas próprias. Recomece e arraste o C=O antes de cortar.
    {:else if erro}Aqui não rompe. Os elétrons da ligação precisam de um C=O a um carbono de distância para se abrigar. Conte: C=O, vizinho, corte.
    {:else if c === 2}O C=O foi para o carbono 2 e o carbono 1 ganhou um fosfato. Onde a tesoura corta agora?
    {:else}A célula quer duas metades iguais. Corte o açúcar com a tesoura{viu24 ? ', mas primeiro arraste o C=O' : ' e veja o que sai'}.{/if}
  </p>
  {#if corta}<button type="button" class="recomecar" onclick={() => { corta = 0; c = 1; }}>Recomeçar</button>{/if}
</section>

<style>
  .c { fill: var(--superficie); } .c.lado { fill: var(--acidos-suave); } .car { transition: transform 0.5s ease-out; } .ox { fill: var(--erro); } .fos { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .cabo { fill: none; stroke: var(--texto); stroke-width: 2; }
  @media (prefers-reduced-motion: reduce) { .car { transition: none; } }
</style>
