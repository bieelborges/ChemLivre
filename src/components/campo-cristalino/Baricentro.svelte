<script lang="ts">
// ============================================================
// Baricentro.svelte — figura ESTÁTICA (sem estado; vira ilha só porque o molde visual exige figura com client:) da cena "baricentro" do módulo 10.
// Três colunas, como a Fig. 10.2 do Miessler (5ª ed., p. 356), redesenhada com código:
//   íon livre (5 orbitais d juntos) → campo esférico (todos sobem igual) → campo octaédrico (eg sobe, t2g desce).
// A linha tracejada é o BARICENTRO (a energia média no campo esférico). As distâncias são EXATAS na razão 3 : 2:
// eg fica +0,6 Δo acima e t2g fica −0,4 Δo abaixo (3 × (−0,4) + 2 × (+0,6) = 0). Os números vêm do modelo
// (E_EG e E_T2G de src/lib/campo-cristalino.ts), não estão escritos à mão aqui.
// O deslocamento do campo esférico é qualitativo (o livro não dá valor). Cor: a da área (coordenação), nunca --destaque.
//
// Props:
//   descricao (obrigatório) frase para leitor de tela
// ============================================================
import { E_EG, E_T2G, num } from '../../lib/campo-cristalino';

interface Props {
  descricao: string;
}
let { descricao }: Props = $props();

const DELTA = 110; // Δo desenhado, em px
const Y_LIVRE = 182; // íon livre
const Y_BARI = 112; // baricentro = nível do campo esférico (deslocamento qualitativo)
const Y_EG = Y_BARI - E_EG * DELTA; // +0,6 Δo → 66 px acima
const Y_T2G = Y_BARI - E_T2G * DELTA; // −0,4 Δo → 44 px abaixo
const ORB = 14;
const VAO = 5;
const linhas = (x: number, y: number, n: number) => Array.from({ length: n }, (_, k) => ({ x1: x + k * (ORB + VAO), x2: x + k * (ORB + VAO) + ORB, y }));
const fim = (x: number, n: number) => x + n * (ORB + VAO) - VAO;
const X_LIVRE = 34;
const X_ESF = 150;
const X_EG = 290;
const X_T2G = 281;
</script>


<figure class="baricentro" data-area="coordenacao">
  <svg viewBox="0 0 445 230" role="img" aria-label={descricao}>
    <!-- seta de energia -->
    <line class="eixo" x1="14" y1="212" x2="14" y2="20" />
    <path class="eixo" d="M9 28 14 20 19 28" />
    <text class="sec" x="20" y="24">E</text>

    <!-- baricentro: do campo esférico até o octaédrico -->
    <line class="bari" x1={X_ESF - 6} x2={fim(X_T2G, 3) + 8} y1={Y_BARI} y2={Y_BARI} />
    <text class="sec" x={fim(X_T2G, 3) + 12} y={Y_BARI + 4}>baricentro</text>

    <!-- ligações tracejadas entre colunas -->
    <path class="guia" d={`M${fim(X_LIVRE, 5) + 4} ${Y_LIVRE} L${X_ESF - 4} ${Y_BARI}`} />
    <path class="guia" d={`M${fim(X_ESF, 5) + 4} ${Y_BARI} L${X_EG - 4} ${Y_EG} M${fim(X_ESF, 5) + 4} ${Y_BARI} L${X_T2G - 4} ${Y_T2G}`} />

    <!-- níveis -->
    {#each linhas(X_LIVRE, Y_LIVRE, 5) as l, k (k)}<line class="nivel" x1={l.x1} x2={l.x2} y1={l.y} y2={l.y} />{/each}
    {#each linhas(X_ESF, Y_BARI, 5) as l, k (k)}<line class="nivel" x1={l.x1} x2={l.x2} y1={l.y} y2={l.y} />{/each}
    {#each linhas(X_EG, Y_EG, 2) as l, k (k)}<line class="nivel area" x1={l.x1} x2={l.x2} y1={l.y} y2={l.y} />{/each}
    {#each linhas(X_T2G, Y_T2G, 3) as l, k (k)}<line class="nivel area" x1={l.x1} x2={l.x2} y1={l.y} y2={l.y} />{/each}
    <text class="rot" x={fim(X_EG, 2) + 6} y={Y_EG + 4}>e<tspan dy="3" class="ind">g</tspan></text>
    <text class="rot" x={fim(X_T2G, 3) + 6} y={Y_T2G + 4}>t<tspan dy="3" class="ind">2g</tspan></text>

    <!-- cotas: +0,6 Δo e −0,4 Δo a partir do baricentro -->
    <line class="cota" x1={X_EG - 14} x2={X_EG - 14} y1={Y_EG} y2={Y_BARI} />
    <text class="rot" x={X_EG - 18} y={(Y_EG + Y_BARI) / 2 + 4} text-anchor="end">+{num(E_EG)} Δo</text>
    <line class="cota" x1={X_EG - 14} x2={X_EG - 14} y1={Y_BARI} y2={Y_T2G} />
    <text class="rot" x={X_EG - 18} y={(Y_BARI + Y_T2G) / 2 + 4} text-anchor="end">{num(E_T2G)} Δo</text>

    <!-- nomes das colunas -->
    <text class="sec" x={(X_LIVRE + fim(X_LIVRE, 5)) / 2} y="222" text-anchor="middle">íon livre</text>
    <text class="sec" x={(X_ESF + fim(X_ESF, 5)) / 2} y="222" text-anchor="middle">campo esférico</text>
    <text class="sec" x={(X_T2G + fim(X_T2G, 3)) / 2} y="222" text-anchor="middle">octaédrico</text>
  </svg>
  <figcaption class="nota">Esquema qualitativo; só a razão 3 : 2 em torno do baricentro está em escala. Miessler, 5ª ed., p. 356 (Fig. 10.2).</figcaption>
</figure>

<style>
  .baricentro {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  svg {
    width: 100%;
    max-width: 34rem;
    height: auto;
  }
  .eixo,
  .cota {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    fill: none;
  }
  .bari {
    stroke: var(--texto-secundario);
    stroke-dasharray: 5 4;
  }
  .guia {
    stroke: var(--borda);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
    fill: none;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .nivel.area {
    stroke: var(--area);
  }
  text {
    font-family: var(--fonte-mono);
    font-size: 13px;
    fill: var(--texto);
  }
  .sec {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
  }
  .ind {
    font-size: 10px;
  }
  .nota {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
</style>
