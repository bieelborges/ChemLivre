<script lang="ts">
  // ============================================================
  // VetorTransformado.svelte — mini figura "antes → depois" de um vetor (x, y ou z) sob uma operação.
  // É o porquê de cada caractere: se o vetor continua igual, conta +1; se inverte, −1; se vira outro, 0
  // (nos pares, o caractere é a soma do que sobra de cada um na própria direção: o traço da matriz).
  // Desenho em perspectiva simples: z para cima, y para a direita, x saindo da tela (para baixo e à esquerda).
  // Esquemático: os eixos não estão em escala com a molécula.
  // ============================================================
  import type { Matriz, Operacao, Vec } from '../../lib/simetria';
  import { imagemDoVetor } from '../../lib/simetria-visual';

  interface Props {
    matriz: Matriz;
    op: Operacao;
    componentes: ('x' | 'y' | 'z')[];
    giro?: boolean;
    descricao: string;
  }
  let { matriz, op, componentes, giro = false, descricao }: Props = $props();
  const uid = $props.id();

  const L = 200;
  const A = 170;
  const S = 58; // comprimento de um vetor unitário na tela
  const cx = L / 2;
  const cy = A / 2 + 6;
  /** projeção: x sai da tela (desce à esquerda), y vai para a direita, z sobe */
  const P = (v: Vec) => ({ x: cx + S * (v[1] - 0.55 * v[0]), y: cy + S * (-v[2] + 0.38 * v[0]) });
  const E: Record<string, Vec> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

  const pares = $derived(
    componentes.map((c) => {
      const antes = E[c];
      const depois = imagemDoVetor(matriz, c, giro);
      const proj = depois[{ x: 0, y: 1, z: 2 }[c]]; // o que sobra na própria direção (entra no traço)
      return { c, antes, depois, proj };
    }),
  );
  // elemento da operação: eixo (Cn, Sn), plano (σ) ou ponto (i)
  const eixo = $derived(op.eixo ? [P(op.eixo.map((v) => v * 1.25) as Vec), P(op.eixo.map((v) => -v * 1.25) as Vec)] : null);
  const plano = $derived.by(() => {
    if (op.tipo !== 'sigma' || !op.normal) return '';
    const n = op.normal;
    const aux: Vec = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const u: Vec = [n[1] * aux[2] - n[2] * aux[1], n[2] * aux[0] - n[0] * aux[2], n[0] * aux[1] - n[1] * aux[0]];
    const ku = Math.hypot(...u);
    const uu = u.map((x) => x / ku) as Vec;
    const v: Vec = [n[1] * uu[2] - n[2] * uu[1], n[2] * uu[0] - n[0] * uu[2], n[0] * uu[1] - n[1] * uu[0]];
    const R = 1.05;
    return [[1, 1], [1, -1], [-1, -1], [-1, 1]]
      .map(([a, b]) => P([uu[0] * a * R + v[0] * b * R, uu[1] * a * R + v[1] * b * R, uu[2] * a * R + v[2] * b * R]))
      .map((p) => `${p.x},${p.y}`)
      .join(' ');
  });
  const igual = (a: Vec, b: Vec) => a.every((x, i) => Math.abs(x - b[i]) < 1e-3);
  const classe = (p: { antes: Vec; depois: Vec }) => (igual(p.antes, p.depois) ? 'mais' : igual(p.antes, p.depois.map((x) => -x) as Vec) ? 'menos' : 'outro');
  const o = P([0, 0, 0]);
</script>

<svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label={descricao}>
  <defs>
    <marker id={`${uid}-p`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ponta" /></marker>
  </defs>
  <!-- eixos de referência -->
  {#each ['x', 'y', 'z'] as c}
    {@const q = P(E[c].map((v) => v * 1.3) as Vec)}
    <line class="ref" x1={o.x} y1={o.y} x2={q.x} y2={q.y} />
    <text class="ref-rot" x={q.x + (c === 'x' ? -10 : 4)} y={q.y + (c === 'z' ? -2 : 4)}>{c}</text>
  {/each}
  <!-- o elemento da operação -->
  {#if plano}<polygon class="plano" points={plano} />{/if}
  {#if eixo}<line class="eixo" x1={eixo[0].x} y1={eixo[0].y} x2={eixo[1].x} y2={eixo[1].y} />{/if}
  {#if op.tipo === 'i'}<circle class="centro" cx={o.x} cy={o.y} r="4" />{/if}
  <!-- antes (tracejado) e depois (cheio) -->
  {#each pares as p}
    {@const a = P(p.antes)}
    {@const d = P(p.depois)}
    <line class="antes" x1={o.x} y1={o.y} x2={a.x} y2={a.y} marker-end={`url(#${uid}-p)`} />
    <line class={`depois ${classe(p)}`} x1={o.x} y1={o.y} x2={d.x} y2={d.y} marker-end={`url(#${uid}-p)`} />
    <text class={`rot ${classe(p)}`} x={d.x + (d.x < o.x ? -18 : 5)} y={d.y + (d.y < o.y ? -4 : 12)}>{giro ? `R${p.c}` : p.c}′</text>
  {/each}
</svg>

<style>
  svg {
    width: 100%;
    max-width: 240px;
    height: auto;
  }
  .ref {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .ref-rot {
    font-family: var(--fonte-mono);
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .plano {
    fill: var(--destaque-suave);
    fill-opacity: 0.8;
    stroke: var(--destaque-texto);
    stroke-width: 1;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 5 3;
  }
  .centro {
    fill: var(--texto);
  }
  .antes {
    stroke: var(--texto-secundario);
    stroke-width: 2;
    stroke-dasharray: 4 3;
  }
  .depois {
    stroke-width: 3;
  }
  .depois.mais {
    stroke: var(--destaque-texto);
  }
  .depois.menos {
    stroke: var(--elementos);
  }
  .depois.outro {
    stroke: var(--redox);
  }
  .ponta {
    fill: context-stroke;
  }
  .rot {
    font-family: var(--fonte-mono);
    font-size: 12px;
    font-weight: 700;
  }
  .rot.mais {
    fill: var(--destaque-texto);
  }
  .rot.menos {
    fill: var(--elementos);
  }
  .rot.outro {
    fill: var(--redox);
  }
</style>
