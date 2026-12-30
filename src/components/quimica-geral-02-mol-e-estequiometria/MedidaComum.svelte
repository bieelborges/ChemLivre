<script lang="ts">
  // Cena 4: varas de massa viram varas de mol; ache a medida que cabe um número inteiro de vezes em todas. Depois, empilhe unidades até a massa molar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import dados from '../../data/quimica-geral-02-mol-e-estequiometria.json';
  import { calcularMassaMolar, determinarFormulaEmpiricaEMolecular, formulaParaTexto, MASSAS_ATOMICAS, type Formula } from '../../lib/quimica-geral-02-mol-e-estequiometria';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  let { descricao }: { descricao: string } = $props();
  const LISTA: { nome: string; f: Formula }[] = [...['acido-butirico', 'cloroformio', 'glicose', 'benzeno'].map((id) => { const c = dados.compostos_analise_elementar.find((x) => x.id === id)!; return { nome: c.nome, f: c.molecular as unknown as Formula }; }), { nome: 'Óxido de ferro(III)', f: { Fe: 2, O: 3 } }];
  let k = $state(0), contou = $state(false), u = $state(0), d = $state(0.62), m = $state(0);
  const c = $derived(LISTA[k]!), mm = $derived(calcularMassaMolar(c.f)), r = $derived(determinarFormulaEmpiricaEMolecular(mm.composicaoPercentual, MASSAS_ATOMICAS, mm.massaMolar_g_mol));
  const els = $derived(Object.keys(c.f)), maiorG = $derived(Math.max(...Object.values(mm.composicaoPercentual))), maiorN = $derived(Math.max(...Object.values(r.mols))), menorN = $derived(Math.min(...Object.values(r.mols)));
  $effect(() => { if (contou && u < 1) return correr((dt) => (u = Math.min(1, u + dt * 1.2))); });
  const X = 44, W = 300, comp = $derived(els.map((e) => W * ((1 - u) * (mm.composicaoPercentual[e]! / maiorG) + u * (r.mols[e]! / maiorN))));
  const passo = $derived(W * ((d * menorN) / maiorN)), vezes = $derived(els.map((e) => r.mols[e]! / (d * menorN)));
  const achou = $derived(contou && vezes.every((v) => Math.abs(v - Math.round(v)) < 0.03)), emp = $derived(achou ? (Object.fromEntries(els.map((e, i) => [e, Math.round(vezes[i]!)])) as Formula) : null);
  const menorRazao = $derived(emp && formulaParaTexto(emp) === formulaParaTexto(r.formulaEmpirica)), Me = $derived(r.massaMolarEmpirica), fechou = $derived(m === r.fatorMolecular);
  const mover = (v: number) => { d = lim(v, 0.2, 1); for (const q of [1, 1 / 2, 1 / 3, 1 / 4]) if (Math.abs(d - q) < 0.025) d = q; m = 0; };
  const COR: Record<string, string> = { C: 'v-c', H: 'v-h', O: 'v-o', Cl: 'v-cl', Fe: 'v-fe' };
  const trocar = (p = 1) => { k = (k + p) % LISTA.length; contou = false; u = 0; d = 0.62; m = 0; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A medida que cabe em todas">
  <svg viewBox="0 0 400 326" class="cena-svg" role="group" aria-label={descricao}>
    <text x="10" y="18" class="rot-b">{contou ? 'mols em 100 g' : `100 g de ${c.nome.toLowerCase()}`}</text>
    {#each els as e, i (e)}{@const y = 38 + i * 44}
      <text x="22" y={y + 19} text-anchor="middle" class="simb">{e}</text><rect x={X} y={y} width={comp[i]} height="26" rx="3" class={COR[e]} />
      {#if u === 1}{#each Array(Math.floor(vezes[i]! + 0.03)) as _, j (j)}<path d={`M ${X + (j + 1) * passo} ${y - 3} v 32`} class="corte" />{/each}{#if vezes[i]! - Math.floor(vezes[i]! + 0.03) > 0.03}<rect x={X + Math.floor(vezes[i]!) * passo} y={y} width={Math.max(0, comp[i]! - Math.floor(vezes[i]!) * passo)} height="26" class="resto" />{/if}{/if}
      <text x={X + comp[i]! + 6} y={y + 18} class="rot-b">{u === 1 ? (achou ? Math.round(vezes[i]!) : fmt(vezes[i]!, 1)) : `${fmt(mm.composicaoPercentual[e]!, 1)} g`}</text>{/each}
    {#if contou}
      <path d={`M ${X} 178 V 192 M ${X} 185 H ${X + passo}`} class="medida" class:achou /><circle cx={X + passo} cy="185" r="11" class="alca" />{#if passo > 80}<text x={X + 8} y="204" class="rot">medida</text>{/if}
      <Alca x={X + passo} y={185} rotulo="Tamanho da medida" min={20} max={100} valor={Math.round(d * 100)} texto={`cabe ${els.map((e, i) => `${fmt(vezes[i]!, 1)} vezes em ${e}`).join(', ')}`} cursor="ew-resize" aomover={(q) => mover(((q.x - X) / W) * (maiorN / menorN))} aoseta={(s) => mover(d + s * 0.04)} />
    {:else}<text x="150" y="240" text-anchor="end" class="rot">dividir pela massa do átomo</text><Peca casa={{ x: 186, y: 236 }} alvos={[{ id: 'v', x: 180, y: 95, nome: 'varas de massa' }]} raio={110} w={64} rotulo="Contador de átomos" mostrarLugares={false} aoencaixar={() => (contou = true)}>{#snippet children()}<circle r="20" class="conta-a" /><circle cx="-8" cy="-4" r="4" class="v-c" /><circle cx="5" cy="-7" r="4" class="v-o" /><circle cx="1" cy="8" r="4" class="v-h" /><path d="M 14 14 L 25 25" class="cabo" />{/snippet}</Peca>{/if}
    {#if menorRazao && emp}
      <!-- balança da massa molar -->
      <path d="M 40 296 H 250" class="prat" />{#each Array(m) as _, j (j)}<g transform={`translate(${44 + j * 34} 262)`}><rect width="31" height="32" rx="4" class="bloco-u" /><text x="15.500" y="20" text-anchor="middle" class="rot-u">{formulaParaTexto(emp)}</text></g>{/each}
      <text x="258" y="292" class="rot-b">{fmt(m * Me, 0)} de {fmt(mm.massaMolar_g_mol, 0)} g/mol</text><text x="10" y="318" class="rot">massa molar medida: {fmt(mm.massaMolar_g_mol, 1)} g/mol</text>
      {#if m < 6 && !fechou}<Peca casa={{ x: 330, y: 238 }} alvos={[{ id: 'b', x: 145, y: 278, nome: 'balança' }]} raio={110} w={72} h={48} rotulo={`Unidade ${formulaParaTexto(emp)}`} mostrarLugares={false} aoencaixar={() => m++}>{#snippet children()}<rect x="-30" y="-17" width="60" height="34" rx="5" class="bloco-u" /><text y="5" text-anchor="middle" class="rot-b">{formulaParaTexto(emp)}</text>{/snippet}</Peca>{/if}
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !contou}A análise dá gramas, e gramas não contam átomos: um O pesa dezesseis vezes um H. Arraste o contador até as varas.
    {:else if !achou}Estique ou encolha a medida até ela caber um número inteiro de vezes em todas as varas, sem sobra.
    {:else if !menorRazao}Cabe, mas há uma medida maior que também cabe. A fórmula empírica usa a maior delas.
    {:else if fechou}{r.fatorMolecular === 1 ? 'Uma unidade já dá a massa molar' : `${r.fatorMolecular} unidades dão a massa molar`}: a molécula{c.f.Fe ? ' (aqui, a fórmula unitária)' : ''} é {formulaParaTexto(c.f)}. {k < LISTA.length - 1 ? 'Tente outro composto.' : ''}
    {:else}{els.map((e) => r.formulaEmpirica[e]).join(' : ')}: a fórmula empírica é {formulaParaTexto(emp!)}. Empilhe unidades na balança até chegar à massa molar medida.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => trocar(0)}>Recomeçar</button><button type="button" class="recomecar" onclick={() => trocar()}>Trocar o composto</button></div>
</section>

<style>
  .v-c { fill: var(--texto-secundario); } .v-h { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; } .v-o { fill: var(--erro); } .v-cl { fill: var(--acidos); } .v-fe { fill: var(--elementos); }
  .corte { stroke: var(--texto); stroke-width: 2.4; } .resto { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2; stroke-dasharray: 4 3; } .medida { fill: none; stroke: var(--destaque); stroke-width: 6; } .medida.achou { stroke: var(--acidos); }
  .conta-a { fill: var(--superficie); stroke: var(--texto); stroke-width: 3; } .cabo { stroke: var(--texto); stroke-width: 6; stroke-linecap: round; } .prat { stroke: var(--texto-secundario); stroke-width: 5; stroke-linecap: round; } .bloco-u { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2; } .rot-u { font-size: 9px; font-weight: 600; fill: var(--texto); }
</style>
