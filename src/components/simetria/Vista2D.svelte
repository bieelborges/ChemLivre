<script lang="ts">
  // ============================================================
  // Vista2D.svelte — desenho plano (SVG) de uma molécula do módulo 3,
  // com os ELEMENTOS de simetria por cima (eixos, planos, centro).
  // É a "versão leve" das Operações de simetria e a figura do fluxograma.
  // Não sabe nada de simetria: recebe posições prontas do modelo
  // (src/lib/simetria.ts) e só desenha. Estilo do registro C
  // (docs/regras/ESTILO_ILUSTRACAO.md): cores dos tokens, contorno fino.
  // ============================================================
  import desenho from '../../data/elementos-desenho.json';
  import type { Vec } from '../../lib/simetria';
  import type { AtomoDesenho, ElementoDesenho } from './tipos';
  interface Props {
    atomos: AtomoDesenho[];
    ligacoes: [number, number][];
    centro: Vec;
    /** raio fixo da cena, em Å: a escala não muda durante a animação */
    raio: number;
    /** vista: giro em torno de z (azimute) e inclinação, em graus */
    az: number;
    inc: number;
    elementos?: ElementoDesenho[];
    /** lugares de partida (círculos tracejados): mostram se cada átomo caiu sobre um lugar ocupado */
    fantasmas?: Vec[];
    /** se existir, os átomos viram alvos de toque (prever para onde vai um átomo) */
    aoTocar?: (i: number) => void;
    /** índice de átomo a realçar (o átomo da pergunta de previsão) */
    realce?: number | null;
    descricao: string;
    pequeno?: boolean;
    /** caminhos percorridos pelos átomos na última operação (3D): desenhados como setas tracejadas = a OPERAÇÃO */
    trilhas?: Vec[][];
  }
  let { atomos, ligacoes, centro, raio, az, inc, elementos = [], fantasmas = [], aoTocar, realce = null, descricao, pequeno = false, trilhas = [] }: Props = $props();
  // id único da ponta de seta (cada figura na página tem a sua)
  const uid = $props.id();
  // cor opcional de cada elemento (σh, σv, σd em cores diferentes nas cenas)
  const corDe = (e: ElementoDesenho) => (e.cor ? `--cor-el: var(${e.cor})` : '');

  const L = 320; // largura do quadro (unidades do SVG)
  const A = 280; // altura
  const escala = $derived((Math.min(L, A) / 2 - 26) / Math.max(raio, 0.8));

  // Os dados trazem o eixo principal em z: aqui z aponta para CIMA na tela.
  // 1) gira em torno de z (azimute); 2) inclina a vista (olhar um pouco de cima).
  function projetar(p: Vec) {
    const a = (az * Math.PI) / 180;
    const e = (inc * Math.PI) / 180;
    const x0 = p[0] - centro[0];
    const y0 = p[1] - centro[1];
    const z0 = p[2] - centro[2];
    const x1 = x0 * Math.cos(a) - y0 * Math.sin(a);
    const y1 = x0 * Math.sin(a) + y0 * Math.cos(a);
    const cima = z0 * Math.cos(e) - y1 * Math.sin(e);
    const prof = y1 * Math.cos(e) + z0 * Math.sin(e); // maior = mais longe de quem olha
    return { x: L / 2 + x1 * escala, y: A / 2 - cima * escala, prof };
  }
  const projDir = (d: Vec) => projetar([centro[0] + d[0], centro[1] + d[1], centro[2] + d[2]]);

  // Elementos sem entrada no arquivo de desenho (o Br ainda não está lá): usam o do Cl.
  // [PENDENTE] pedir ao coordenador a entrada do Br em elementos-desenho.json.
  const estilo = (el: string) => desenho.elementos[el as keyof typeof desenho.elementos] ?? desenho.elementos.Cl;
  // raio do círculo: proporcional ao raio covalente, mas limitado (moléculas pequenas ficam com escala grande)
  const r = (el: string) => Math.min(24, Math.max(7, (estilo(el).raio_pm / 100) * escala * 0.3));

  const proj = $derived(atomos.map((a) => projetar(a.pos)));
  // ordem de pintura: de trás para a frente
  const ordem = $derived(proj.map((_, i) => i).sort((i, j) => proj[j].prof - proj[i].prof));
  const ligOrd = $derived([...ligacoes].sort((a, b) => (proj[b[0]].prof + proj[b[1]].prof) - (proj[a[0]].prof + proj[a[1]].prof)));

  // ----- desenho dos elementos -----
  const perpBase = (n: Vec): [Vec, Vec] => {
    const aux: Vec = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const u = norm(cross(n, aux));
    return [u, norm(cross(n, u))];
  };
  const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a: Vec): Vec => {
    const k = Math.hypot(...a);
    return [a[0] / k, a[1] / k, a[2] / k];
  };
  const esc = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
  function plano(n: Vec) {
    const [u, v] = perpBase(norm(n));
    const R = raio * 1.15;
    return [[1, 1], [1, -1], [-1, -1], [-1, 1]]
      .map(([a, b]) => projDir([u[0] * a * R + v[0] * b * R, u[1] * a * R + v[1] * b * R, u[2] * a * R + v[2] * b * R]))
      .map((p) => `${p.x},${p.y}`)
      .join(' ');
  }
  function eixo(d: Vec) {
    const u = norm(d);
    return { a: projDir(esc(u, raio * 1.3)), b: projDir(esc(u, -raio * 1.3)) };
  }
  const c0 = $derived(projetar(centro));

  function tecla(e: KeyboardEvent, i: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      aoTocar?.(i);
    }
  }
</script>

<svg viewBox={`0 0 ${L} ${A}`} class:pequeno role={aoTocar ? "group" : "img"} aria-label={descricao}>
  {#if trilhas.length}
    <defs>
      <marker id={`${uid}-seta`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" class="ponta" />
      </marker>
    </defs>
  {/if}
  <!-- planos (atrás de tudo, translúcidos) -->
  {#each elementos as e}
    {#if e.op.tipo === 'sigma' && e.op.normal}
      <polygon class="plano" class:destaque={e.destaque} class:colorido={!!e.cor} style={corDe(e)} points={plano(e.op.normal)} />
    {/if}
    {#if e.op.tipo === 'Sn' && e.op.eixo}
      <polygon class="plano sn" class:destaque={e.destaque} class:colorido={!!e.cor} style={corDe(e)} points={plano(e.op.eixo)} />
    {/if}
  {/each}

  <!-- trilhas: o caminho de cada átomo na operação (o MOVIMENTO, que não existe parado na molécula) -->
  {#each trilhas as t}
    {#if t.length > 1}
      <polyline class="trilha" points={t.map((p) => { const q = projetar(p); return `${q.x},${q.y}`; }).join(' ')} marker-end={`url(#${uid}-seta)`} />
    {/if}
  {/each}

  <!-- lugares de partida -->
  {#each fantasmas as f}
    {@const p = projetar(f)}
    <circle class="fantasma" cx={p.x} cy={p.y} r="9" />
  {/each}

  <!-- ligações -->
  {#each ligOrd as [i, j]}
    <line class="ligacao" x1={proj[i].x} y1={proj[i].y} x2={proj[j].x} y2={proj[j].y} />
  {/each}

  <!-- átomos -->
  {#each ordem as i (i)}
    {@const a = atomos[i]}
    {@const p = proj[i]}
    {@const s = estilo(a.el)}
    {@const rr = r(a.el)}
    {#if aoTocar}
      <g
        class="alvo"
        role="button"
        tabindex="0"
        aria-label={`Lugar do ${a.rotulo ?? a.el}`}
        onclick={() => aoTocar?.(i)}
        onkeydown={(e) => tecla(e, i)}
      >
        <circle class="area-toque" cx={p.x} cy={p.y} r={Math.max(rr + 6, 16)} />
        <circle class="atomo" class:realce={realce === i} cx={p.x} cy={p.y} r={rr} style={`fill: var(${s.cor})`} />
      </g>
    {:else}
      <circle class="atomo" class:realce={realce === i} cx={p.x} cy={p.y} r={rr} style={`fill: var(${s.cor})`} />
    {/if}
    <text class="simbolo" x={p.x} y={p.y} style={`fill: var(${s.texto}); font-size: ${Math.min(rr * 0.95, 13)}px`}>{a.el}</text>
    {#if a.rotulo && a.rotulo !== a.el}
      <!-- o símbolo já está no círculo: ao lado, só o número (H1 → "1") -->
      <text class="numero" x={p.x + rr * 0.8} y={p.y - rr * 0.8}>{a.rotulo.slice(a.el.length)}</text>
    {/if}
  {/each}

  <!-- eixos e centro (por cima, para não sumirem atrás dos átomos) -->
  {#each elementos as e}
    {#if (e.op.tipo === 'Cn' || e.op.tipo === 'Sn') && e.op.eixo}
      {@const ln = eixo(e.op.eixo)}
      <line class="eixo" class:destaque={e.destaque} class:colorido={!!e.cor} style={corDe(e)} x1={ln.a.x} y1={ln.a.y} x2={ln.b.x} y2={ln.b.y} />
      {#if e.destaque}<text class="nome-el" class:colorido={!!e.cor} style={corDe(e)} x={ln.a.x + 4} y={ln.a.y - 4}>{e.nome}</text>{/if}
    {:else if e.op.tipo === 'i'}
      <circle class="centro" class:destaque={e.destaque} class:colorido={!!e.cor} style={corDe(e)} cx={c0.x} cy={c0.y} r={e.destaque ? 5 : 4} />
      {#if e.destaque}<text class="nome-el" class:colorido={!!e.cor} style={corDe(e)} x={c0.x + 6} y={c0.y - 6}>i</text>{/if}
    {:else if e.op.tipo === 'sigma' && e.destaque}
      {@const [u] = perpBase(norm(e.op.normal!))}
      {@const q = projDir(esc(u, raio * 1.15))}
      <text class="nome-el" class:colorido={!!e.cor} style={corDe(e)} x={q.x + 4} y={q.y}>{e.nome}</text>
    {/if}
  {/each}
</svg>

<style>
  svg {
    width: 100%;
    height: auto;
    max-height: 420px;
    touch-action: manipulation;
  }
  svg.pequeno {
    max-height: 240px;
  }
  .atomo {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .atomo.realce {
    stroke: var(--destaque);
    stroke-width: 4;
  }
  .simbolo {
    font-family: var(--fonte-mono);
    font-weight: 600;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }
  .numero {
    font-family: var(--fonte-mono);
    font-size: 11px;
    font-weight: 700;
    fill: var(--texto);
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
    pointer-events: none;
  }
  .ligacao {
    stroke: var(--texto-secundario);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .fantasma {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
  }
  .plano {
    fill: var(--destaque-suave);
    fill-opacity: 0.35;
    stroke: var(--borda);
    stroke-width: 1;
  }
  .plano.destaque {
    fill-opacity: 0.7;
    stroke: var(--destaque-texto);
    stroke-width: 1.5;
  }
  .plano.sn {
    stroke-dasharray: 5 4;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 6 4;
  }
  .eixo.destaque {
    stroke: var(--destaque-texto);
    stroke-width: 2.5;
  }
  .centro {
    fill: var(--texto-secundario);
  }
  .centro.destaque {
    fill: var(--destaque-texto);
  }
  .nome-el {
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-weight: 700;
    fill: var(--destaque-texto);
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
  }
  /* elementos com cor própria (σh, σv, σd nas cenas) */
  .plano.colorido {
    fill: var(--cor-el);
    fill-opacity: 0.16;
    stroke: var(--cor-el);
  }
  .plano.colorido.destaque {
    fill-opacity: 0.32;
  }
  .eixo.colorido,
  .eixo.colorido.destaque {
    stroke: var(--cor-el);
  }
  .centro.colorido {
    fill: var(--cor-el);
  }
  .nome-el.colorido {
    fill: var(--cor-el);
  }
  .trilha {
    fill: none;
    stroke: var(--destaque-texto);
    stroke-width: 1.75;
    stroke-dasharray: 4 3;
    opacity: 0.9;
  }
  .ponta {
    fill: var(--destaque-texto);
  }
  .alvo {
    cursor: pointer;
    outline: none;
  }
  .area-toque {
    fill: transparent;
  }
  .alvo:focus-visible .atomo,
  .alvo:hover .atomo {
    stroke: var(--destaque);
    stroke-width: 3;
  }
</style>
