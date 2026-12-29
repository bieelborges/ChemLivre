<script lang="ts">
  // Cena 2: caminhar pelos dez passos sobre o próprio gráfico do saldo de ATP; embaixo, carbonos e fosfatos.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { nadh, passos, saldo } from '../../lib/bioquimica-08-glicolise-e-pentoses';
  let { descricao }: { descricao: string } = $props();
  let k = $state(0), max = $state(0);
  const X = (i: number) => 34 + i * 30, Y = (s: number) => 96 - s * 27;
  const muda = (v: number) => { k = lim(Math.round(v), 0, 10); max = Math.max(max, k); };
  const trilha = $derived(Array.from({ length: max + 1 }, (_, i) => (i ? `H ${X(i) - 15} V ${Y(saldo(i))} H ${X(i)}` : `M ${X(0)} ${Y(0)}`)).join(' '));
  const p = $derived(k ? passos[k - 1] : null), dois = $derived(k >= 4), P = $derived(p?.p ?? 0);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Investir e receber">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="16" class="rot">saldo de ATP</text>{#each [-2, 0, 2] as s (s)}<path d={`M ${X(0)} ${Y(s)} H ${X(10)}`} class={s ? 'guia-c' : 'eixo'} /><text x="22" y={Y(s) + 5} text-anchor="end" class="rot">{s < 0 ? '−2' : s ? '+2' : '0'}</text>{/each}
    <path d={trilha} class="curva-e gros" />{#each Array.from({ length: 10 }) as _, i (i)}<text x={X(i + 1)} y="180" text-anchor="middle" class="rot" class:agora={i + 1 === k}>{i + 1}</text>{/each}
    <circle cx={X(k)} cy={Y(saldo(k))} r="11" class="alca" />
    <Alca x={X(k)} y={Y(saldo(k))} w={46} h={60} rotulo="Passo da glicólise" min={0} max={10} valor={k} texto={p ? `passo ${k}: ${p.nome}, saldo ${saldo(k)} ATP` : 'glicose, antes do passo 1'} cursor="ew-resize" aomover={(q) => muda((q.x - 34) / 30)} aoseta={(d) => muda(k + d)} />
    <!-- molécula -->
    {#each dois ? [0, 1] : [0] as m (m)}{@const n = dois ? 3 : 6}{@const x0 = dois ? 62 + m * 170 : 105}<path d={`M ${x0} 244 H ${x0 + (n - 1) * 30}`} class="lig" />{#each Array.from({ length: n }) as _, i (i)}<circle cx={x0 + i * 30} cy="244" r="11" class="bola c" />{/each}
      {#each (dois ? (P / 2 >= 2 ? [0, n - 1] : P / 2 === 1 ? [n - 1] : []) : P === 2 ? [0, n - 1] : P === 1 ? [n - 1] : []) as j (j)}<circle cx={x0 + j * 30 + (j ? 24 : -24)} cy="244" r="11" class="fos" /><text x={x0 + j * 30 + (j ? 24 : -24)} y="248" text-anchor="middle" class="bola-t">P</text>{/each}{/each}
    <text x="180" y="216" text-anchor="middle" class="rot-b">{p ? p.nome : 'glicose'}</text><text x="180" y="284" text-anchor="middle" class="rot">{p ? p.enzima : 'arraste o ponto azul'}</text>
    {#each Array.from({ length: nadh(k) }) as _, i (i)}<rect x={292 - i * 56} y="292" width="52" height="20" rx="10" class="nad" /><text x={318 - i * 56} y="306" text-anchor="middle" class="bola-t">NADH</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if k === 0}Dez passos para partir uma glicose. Arrisque: o saldo de ATP sobe desde o começo?
    {:else if k < 4}{k === 2 ? 'O C=O mudou de lugar, sem custo.' : `Gastou ATP: agora ${k === 1 ? 'há um fosfato preso ao açúcar, e ele não escapa mais da célula' : 'há um fosfato em cada ponta'}.`} Saldo: {k === 3 ? '−2' : '−1'}.
    {:else if k < 6}Cortou em dois. Daqui para a frente, tudo acontece em dobro.
    {:else if k === 6}Entraram dois fosfatos que não vieram do ATP: eram do meio. A energia veio de uma oxidação, que também encheu dois NADH.
    {:else if k === 7}Dois ATP de volta: empatou. O lucro ainda está por vir.
    {:else if k < 10}Só arrumação: o fosfato muda de lugar e sai água, até ele ficar pronto para ser doado.
    {:else}Mais dois ATP. Gastou 2, recebeu 4: sobram 2 ATP e 2 NADH.{/if}
  </p>
</section>

<style>
  .gros { stroke-width: 4; } .c { fill: var(--superficie); } .fos { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .nad { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.6; } .agora { font-weight: 700; fill: var(--texto); }
</style>
