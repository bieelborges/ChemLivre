<script lang="ts">
  // Cena 2: seis alcenos numa prateleira. O aluno ordena arrastando; a alavanca do catalisador mostra a queda até o alcano.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { calor, dados } from '../../lib/organica-05-alquenos';
  let { descricao }: { descricao: string } = $props();

  const INICIO = ['2-metil-2-buteno', 'propeno', 'trans-2-buteno', '2,3-dimetil-2-buteno', 'cis-2-buteno', '2-metilpropeno'];
  let fila = $state([...INICIO]);
  let puxada = $state(0); // 0 a 1
  const solto = $derived(puxada > 0.95);
  const X = (i: number) => 40 + i * 58, PRAT = 74, BASE = 262;
  // eixo cortado: a queda desenhada começa em 100 kJ/mol
  const topo = (id: string) => BASE - 20 - (calor(id) - 100) * 6;
  const mol = (id: string) => dados.moleculas.find((m) => m.id === id)!;
  const certa = $derived(fila.every((id, i) => !i || calor(fila[i - 1]) >= calor(id)));
  const fora = $derived(fila.filter((id, i) => i && calor(fila[i - 1]) < calor(id)).length);
  const grupos = (id: string) => dados.calores_hidrogenacao.find((c) => c.id === id)!.substituicao;
  function trocar(de: number, para: number) { const f = [...fila]; const [x] = f.splice(de, 1); f.splice(para, 0, x); fila = f; }
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const seg = (m: ReturnType<typeof mol>, [a, b]: number[], d = 0) => { const [x1, y1] = m.atomos[a], [x2, y2] = m.atomos[b], L = Math.hypot(x2 - x1, y2 - y1), nx = (-(y2 - y1) / L) * d, ny = ((x2 - x1) / L) * d; return `M ${x1 + nx} ${y1 + ny} L ${x2 + nx} ${y2 + ny}`; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Calor de hidrogenação">
  <svg viewBox="0 0 400 300" class="cena-svg" role="group" aria-label={descricao}>
    <text x="10" y="16" class="rot">guarda mais energia</text><text x="358" y="16" text-anchor="end" class="rot">guarda menos</text>
    <path d="M 156 12 H 250 m -6 -4 l 6 4 l -6 4" class="eixo" />
    {#if !solto}<line x1="8" y1={PRAT + 28} x2="360" y2={PRAT + 28} class="prat" />{/if}
    <line x1="8" y1={BASE} x2="360" y2={BASE} class="chao" /><text x="8" y={BASE + 16} class="rot">alcano correspondente + calor</text>
    <path d={`M 4 ${BASE - 12} l 8 -4 M 4 ${BASE - 7} l 8 -4`} class="eixo" />
    {#each fila as id, i (id)}
      {#if solto}
        <path d={`M ${X(i)} ${topo(id)} V ${BASE - 4} m -5 -7 l 5 7 l 5 -7`} class="queda" />
        <text x={X(i) + 6} y={(topo(id) + BASE) / 2 + 22} class="rot-b">{calor(id)}</text>
      {/if}
    {/each}
    {#each fila as id, i (id)}
      {@const m = mol(id)}
      {@const y = solto ? topo(id) - 26 : PRAT}
      <Peca casa={{ x: X(i), y }} w={54} h={62} raio={40} mostrarLugares={false} rotulo={`${m.id}, lugar ${i + 1} de 6`} alvos={fila.map((o, k) => ({ id: String(k), x: X(k), y: solto ? topo(o) - 26 : PRAT, nome: `lugar ${k + 1}` })).filter((o) => o.id !== String(i))} aomover={(q) => { if (q) puxada = 0; }} aoencaixar={(k) => { trocar(i, Number(k)); }}>
        <rect x="-27" y="-28" width="54" height="54" rx="8" class="cartao" />
        <g transform={`translate(${-(Math.max(...m.atomos.map((q) => q[0])) / 2)} ${id === '2-metilpropeno' ? 5 : 0})`}>
          {#each m.ligacoes as l, k (k)}<path d={seg(m, l)} class="lig" />{/each}
          <path d={seg(m, m.dupla, 2.4)} class="lig dupla" /><path d={seg(m, m.dupla, -2.4)} class="lig dupla" />
        </g>
      </Peca>
    {/each}
    <!-- alavanca do catalisador -->
    <line x1="382" y1="120" x2="382" y2="232" class="trilho" />
    <circle cx="382" cy={126 + puxada * 100} r="11" class="alca" /><path d={`M 377 ${123 + puxada * 100} l 5 6 l 5 -6`} class="bico" />
    <text x="392" y="106" text-anchor="end" class="rot-b">H₂, Pd</text>
    <Alca x={382} y={126 + puxada * 100} rotulo="Alavanca do catalisador" min={0} max={100} valor={Math.round(puxada * 100)} texto={solto ? 'baixada: hidrogenação feita' : 'levantada'} cursor="ns-resize"
      aomover={(q) => (puxada = lim((q.y - 126) / 100, 0, 1))} aoseta={(d) => (puxada = d < 0 ? 1 : 0)} aosoltar={() => (puxada = puxada > 0.6 ? 1 : 0)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !solto}Ordene os alcenos: à esquerda, o que guarda mais energia; à direita, o mais estável. Depois puxe a alavanca do catalisador para baixo. Dica: conte os carbonos presos à dupla.
    {:else if certa}Ordem certa. Quanto mais grupos na dupla (de {grupos(fila[0])} a {grupos(fila[5])}), menos calor sai: a ligação já estava mais estável. O trans-2-buteno solta 4 kJ/mol a menos que o cis.
    {:else}Os números são o calor liberado, em kJ/mol. {fora === 1 ? 'Há uma queda' : `Há ${fora} quedas`} fora de ordem: arraste os cartões até as setas diminuírem da esquerda para a direita e puxe de novo.{/if}
  </p>
</section>

<style>
  .prat { stroke: var(--texto-secundario); stroke-width: 5; }
  .chao { stroke: var(--texto); stroke-width: 2; }
  .cartao { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; }
  .dupla { stroke: var(--redox); }
  .queda { fill: none; stroke: var(--elementos); stroke-width: 3; }
  .trilho { stroke: var(--borda); stroke-width: 8; stroke-linecap: round; }
  .bico { fill: none; stroke: var(--superficie); stroke-width: 2; pointer-events: none; }
</style>
