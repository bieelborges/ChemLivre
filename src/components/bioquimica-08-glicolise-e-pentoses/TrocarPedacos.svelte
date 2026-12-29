<script lang="ts">
  // Cena 6: quebra-cabeça dos carbonos. Pegar 2 ou 3 carbonos do alto de uma cetose e pôr numa aldose.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { transfere, type Acucar } from '../../lib/bioquimica-08-glicolise-e-pentoses';
  let { descricao }: { descricao: string } = $props();
  const INI: Acucar[] = [{ n: 5, ceto: true }, { n: 5, ceto: false }, { n: 5, ceto: true }];
  let l = $state<Acucar[]>(INI), aviso = $state(''), jog = $state(0), ult = $state(0);
  const X = (i: number) => 64 + i * 116, BASE = 284, Y = (i: number, j: number) => BASE - (l[i].n - 1 - j) * 34; // j = 0 no topo
  const ganhou = $derived(l.filter((x) => x.n === 6).length === 2);
  const NOME = (a: Acucar) => ({ 3: 'triose', 4: 'tetrose', 5: 'pentose', 6: 'hexose', 7: 'heptose' })[a.n];
  function solta(de: number, k: 2 | 3, para: string) { const r = transfere(l, de, +para, k); if (r.ok) { l = r.l; jog += 1; ult = k; aviso = ''; } else aviso = r.motivo!; }
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Trocar pedaços">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    {#each l as a, i (i)}<path d={`M ${X(i)} ${Y(i, 0)} V ${BASE}`} class="lig" /><text x={X(i)} y="318" text-anchor="middle" class="rot-b" class:bom={a.n === 6}>{NOME(a)}</text>
      {#each Array.from({ length: a.n }) as _, j (j)}<circle cx={X(i)} cy={Y(i, j)} r="13" class="bola" class:p1={a.ceto && j < 2} class:p2={a.ceto && j === 2} class:hex={a.n === 6} />{#if j === (a.ceto ? 1 : 0)}<path d={`M ${X(i) + 14} ${Y(i, j) - 3} h 13 m -13 6 h 13`} class="lig" /><text x={X(i) + 35} y={Y(i, j) + 5} text-anchor="middle" class="bola-t ox">O</text>{/if}{/each}{/each}
    {#each l as a, i (`p${i}`)}{#if a.ceto && !ganhou}
      <Peca casa={{ x: X(i), y: Y(i, 2) }} w={50} h={34} raio={64} mostrarLugares={false} alvos={l.map((_, j) => ({ id: String(j), x: X(j), y: Y(j, 0) - 12, nome: `açúcar ${j + 1}, ${NOME(l[j])}` })).filter((_, j) => j !== i)} rotulo={`Três carbonos do açúcar ${i + 1}`} aoencaixar={(p) => solta(i, 3, p)}><path d="M 0 -68 V 0" class="lig" />{#each [0, 1, 2] as j (j)}<circle cy={-j * 34} r="13" class="bola" class:p2={j === 0} class:p1={j > 0} />{/each}<text y="4" text-anchor="middle" class="bola-t">3</text></Peca>
      <Peca casa={{ x: X(i), y: Y(i, 0) + 17 }} w={50} h={66} raio={64} mostrarLugares={false} alvos={l.map((_, j) => ({ id: String(j), x: X(j), y: Y(j, 0) - 34, nome: `açúcar ${j + 1}, ${NOME(l[j])}` })).filter((_, j) => j !== i)} rotulo={`Dois carbonos do açúcar ${i + 1}`} aoencaixar={(p) => solta(i, 2, p)}><path d="M 0 -17 V 17" class="lig" /><circle cy="-17" r="13" class="bola p1" /><circle cy="17" r="13" class="bola p1" /><text y="-13" text-anchor="middle" class="bola-t">2</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ganhou}Conseguiu em {jog} trocas: duas hexoses e uma triose, 15 carbonos sem perder nenhum. As hexoses voltam ao começo da via.
    {:else if aviso === 'aceptor'}Esse açúcar já tem o C=O no carbono 2. Só uma aldose, com o C=O na ponta, recebe carbonos.
    {:else if aviso === 'curto'}Sobraria um pedaço com menos de três carbonos, e as enzimas não fazem isso. Tente levar só dois.
    {:else if aviso === 'longo'}Ficaria com mais de sete carbonos. Tente outro caminho.
    {:else if jog}Foi: {ult === 2 ? 'a transcetolase leva sempre dois' : 'a transaldolase leva sempre três'}. Quem perdeu carbonos virou aldose; quem ganhou, cetose. Continue.
    {:else}Três açúcares de cinco carbonos. Transforme-os em dois de seis e um de três. Pegue pelo alto: no 2 vêm dois carbonos, no 3 vêm três.{/if}
  </p>
  {#if jog}<button type="button" class="recomecar" onclick={() => { l = INI; jog = 0; aviso = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .bola { fill: var(--superficie); } .p1 { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.2; } .p2 { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .hex { fill: var(--acidos-suave); stroke: var(--acidos); } .ox { fill: var(--erro); } .bom { fill: var(--acidos); }
</style>
