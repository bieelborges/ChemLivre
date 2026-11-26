<script lang="ts">
  // Montagem2D.svelte — "versão leve" da montagem, em SVG (plano, estilo registro C).
  // O aluno coloca os elétrons do átomo central, traz os ligantes e
  // clica para formar ligações e pares isolados. As regras estão em
  // src/lib/montagem.svelte.ts (as mesmas da Montagem3D).
  import type { Montagem, Ref } from '../../lib/montagem.svelte';
  import desenho from '../../data/elementos-desenho.json';
  import Quadro from './Quadro.svelte';

  let { m }: { m: Montagem } = $props();
  // svelte-ignore state_referenced_locally
  const ex = m.ex;

  const C = 200; // centro do desenho
  const el = (s: string) => desenho.elementos[s as keyof typeof desenho.elementos];
  const rCentral = el(ex.central).raio_pm * 0.4;
  const rLigante = el(ex.ligante).raio_pm * 0.4;
  const rEletron = rCentral + 12; // anel onde ficam os elétrons do central
  const rLig = 150; // distância dos ligantes ao centro

  // Vagas dos elétrons do central: espalhadas antes de encher (como em Hund).
  const ordemVagas = [0, 4, 2, 6, 1, 5, 3, 7];
  const ang = (k: number) => ((-90 + k * 45) * Math.PI) / 180;
  const noAnel = (a: number) => ({ x: C + Math.cos(a) * rEletron, y: C + Math.sin(a) * rEletron, a });
  // ---------- "Organizar pela repulsão": animação de 0 (montagem) a 1 (VSEPR) ----------
  let t = $state(0);
  let quadro = 0;
  $effect(() => {
    if (!m.organizado) {
      t = 0;
      return;
    }
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (parado) {
      t = 1;
      return;
    }
    const inicio = performance.now();
    const passo = (agora: number) => {
      const x = Math.min((agora - inicio) / 900, 1);
      t = 1 - Math.pow(1 - x, 3); // desacelera no fim
      if (x < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  });
  // (a limpeza da animação fica no retorno do $effect: ele só roda no navegador)

  // Projeta uma direção 3D no plano da tela (vista de três quartos, como
  // a imagem estática do Molecula3D): o desenho plano sugere a forma 3D.
  const projetar = ([x, y, z]: [number, number, number]) => {
    const ry = (20 * Math.PI) / 180;
    const rx = (25 * Math.PI) / 180;
    const x1 = x * Math.cos(ry) + z * Math.sin(ry);
    const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
    const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    return { x: x1, y: -y2, z: z2 }; // no SVG o y cresce para baixo
  };
  // Menor caminho entre dois ângulos (para não dar a volta inteira).
  const mistura = (a: number, b: number, s: number) => {
    let d = ((b - a + Math.PI) % (2 * Math.PI)) - Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    return a + d * s;
  };

  // Ligantes: na montagem, espalhados em volta; depois, nas direções do VSEPR.
  const angLigAntes = (j: number) => ((-90 + 22.5 + (j * 360) / ex.n) * Math.PI) / 180;
  const posLigante = (j: number) => {
    const a0 = { x: C + Math.cos(angLigAntes(j)) * rLig, y: C + Math.sin(angLigAntes(j)) * rLig, z: 0 };
    if (t === 0) return { ...a0, a: angLigAntes(j), escala: 1, z: 0 };
    const d = m.arranjoFinal.ligantes[j] ?? [0, 0, 0];
    const p = projetar(d);
    const a1 = { x: C + p.x * rLig, y: C + p.y * rLig, z: p.z };
    const x = a0.x + (a1.x - a0.x) * t;
    const y = a0.y + (a1.y - a0.y) * t;
    // o que fica "atrás" diminui um pouco: pista de profundidade
    return { x, y, a: Math.atan2(y - C, x - C), escala: 1 + 0.18 * a1.z * t, z: a1.z * t };
  };
  const angLig = (j: number) => posLigante(j).a;

  // Ângulo de cada par isolado: no MAIOR espaço livre entre os ligantes
  // (prévia do VSEPR: os pares se afastam uns dos outros).
  const angulosAntes = $derived.by(() => {
    const ocupados = Array.from({ length: m.ligantes }, (_, j) => angLigAntes(j));
    const out: number[] = [];
    for (let k = 0; k < m.isolados.length; k++) {
      const todos = [...ocupados, ...out].map((a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).sort((x, y) => x - y);
      if (todos.length === 0) {
        out.push(-Math.PI / 2);
        continue;
      }
      let melhor = { meio: 0, tam: -1 };
      todos.forEach((a, idx) => {
        const prox = idx + 1 < todos.length ? todos[idx + 1] : todos[0] + 2 * Math.PI;
        if (prox - a > melhor.tam) melhor = { meio: (a + prox) / 2, tam: prox - a };
      });
      out.push(melhor.meio);
    }
    return out;
  });
  // Depois de organizar, cada par isolado vai para a direção do VSEPR.
  const angulosIsolados = $derived(
    angulosAntes.map((a0, k) => {
      if (t === 0) return a0;
      const d = m.arranjoFinal.isolados[k];
      if (!d) return a0;
      const p = projetar(d);
      return mistura(a0, Math.atan2(p.y, p.x), t);
    }),
  );

  // Posição de cada elétron do central: ligado → virado para o seu ligante;
  // em par isolado → no espaço livre do par; livre → na sua vaga.
  const posEletron = (i: number) => {
    const l = m.ligacoes.find((x) => x.i === i);
    if (l) return noAnel(angLig(l.j));
    const k = m.isolados.findIndex((p) => p.includes(i));
    if (k >= 0) {
      const lado = m.isolados[k][0] === i ? -1 : 1;
      return noAnel(angulosIsolados[k] + lado * 0.22);
    }
    return noAnel(ang(ordemVagas[i]));
  };
  // Elétron desemparelhado do ligante (virado para o centro) e os pares dele (esmaecidos).
  const eLigante = (j: number) => {
    const p = posLigante(j);
    const a = p.a + Math.PI;
    return { x: p.x + Math.cos(a) * (rLigante + 9), y: p.y + Math.sin(a) * (rLigante + 9) };
  };
  const paresLigante = (j: number) => {
    const p = posLigante(j);
    const pontos: { x: number; y: number }[] = [];
    const nPares = (m.Vligante - 1) / 2;
    for (let k = 1; k <= nPares; k++) {
      const a = p.a + Math.PI + (k * 2 * Math.PI) / (nPares + 1);
      for (const d of [-0.22, 0.22]) {
        pontos.push({ x: p.x + Math.cos(a + d) * (rLigante + 9), y: p.y + Math.sin(a + d) * (rLigante + 9) });
      }
    }
    return pontos;
  };
  // Lóbulo do par isolado: elipse para fora, no espaço livre do par.
  const lobuloIsolado = (k: number) => {
    const a = angulosIsolados[k];
    const d = rEletron + 4;
    return { cx: C + Math.cos(a) * d, cy: C + Math.sin(a) * d, rot: (a * 180) / Math.PI };
  };

  const teclado = (e: KeyboardEvent, r: Ref) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      m.clicar(r);
    }
  };
  const nomeEstado = (i: number) => ({ livre: 'livre', ligado: 'em ligação', isolado: 'em par isolado' })[m.estadoEletron(i)];
</script>

<div class="prototipo">
  <svg viewBox="0 0 400 400" role="group" aria-label={`Montagem do ${m.formula}: átomo central ${ex.central} com ${m.eletrons} elétrons e ${m.ligantes} ligantes`}>
    <defs>
      <marker id="ponta-dipolo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" class="ponta" />
      </marker>
    </defs>
    <!-- ligações (desenhadas antes dos átomos) -->
    {#each m.ligacoes as l}
      {@const a = posEletron(l.i)}
      {@const b = eLigante(l.j)}
      <line class="ligacao" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
    {/each}
    <!-- setas de dipolo (convenção IUPAC: do δ− para o δ+), ao lado de cada ligação -->
    {#if m.previsao}
      {#each m.ligacoes as l}
        {@const p = posLigante(l.j)}
        {@const ux = (p.x - C) / Math.hypot(p.x - C, p.y - C)}
        {@const uy = (p.y - C) / Math.hypot(p.x - C, p.y - C)}
        {@const ox = -uy * 12}
        {@const oy = ux * 12}
        {@const perto = { x: C + ux * (rCentral + 6) + ox, y: C + uy * (rCentral + 6) + oy }}
        {@const longe = { x: p.x - ux * (rLigante * p.escala + 6) + ox, y: p.y - uy * (rLigante * p.escala + 6) + oy }}
        {@const de = m.deltaNegativo === 'ligante' ? longe : perto}
        {@const ate = m.deltaNegativo === 'ligante' ? perto : longe}
        <line class="dipolo" x1={de.x} y1={de.y} x2={ate.x} y2={ate.y} marker-end="url(#ponta-dipolo)" />
      {/each}
    {/if}
    <!-- pares isolados -->
    {#each m.isolados as _, k}
      {@const lb = lobuloIsolado(k)}
      <ellipse class="lobulo" cx={lb.cx} cy={lb.cy} rx="22" ry="15" transform={`rotate(${lb.rot} ${lb.cx} ${lb.cy})`} />
    {/each}

    {#snippet ligante(j: number)}
      {@const p = posLigante(j)}
      {@const e = eLigante(j)}
      <circle class="atomo" cx={p.x} cy={p.y} r={rLigante * p.escala} style={`fill: var(${el(ex.ligante).cor})`} />
      <text class="simbolo" x={p.x} y={p.y} style={`fill: var(${el(ex.ligante).texto}); font-size: ${rLigante * p.escala}px`}>{ex.ligante}</text>
      {#each paresLigante(j) as q}<circle class="eletron apagado" cx={q.x} cy={q.y} r="3.5" />{/each}
      <g
        class="alvo"
        role="button"
        tabindex="0"
        aria-label={`Elétron desemparelhado do ${ex.ligante} ${j + 1}${m.liganteLigado(j) ? ', já em ligação' : ''}`}
        aria-pressed={m.estaSelecionado({ tipo: 'ligante', j })}
        onclick={() => m.clicar({ tipo: 'ligante', j })}
        onkeydown={(ev) => teclado(ev, { tipo: 'ligante', j })}
      >
        <circle class="area" cx={e.x} cy={e.y} r="14" />
        {#if m.estaSelecionado({ tipo: 'ligante', j })}<circle class="anel" cx={e.x} cy={e.y} r="10" />{/if}
        <circle class={`eletron ${m.liganteLigado(j) ? 'ligado' : 'destaque'}`} cx={e.x} cy={e.y} r="5" />
      </g>
        {/snippet}

    <!-- ligantes ATRÁS do central (profundidade negativa) são desenhados antes dele -->
    {#each Array(m.ligantes) as _, j}{#if posLigante(j).z < 0}{@render ligante(j)}{/if}{/each}

    <!-- átomo central -->
    <circle class="atomo" cx={C} cy={C} r={rCentral} style={`fill: var(${el(ex.central).cor})`} />
    <text class="simbolo" x={C} y={C} style={`fill: var(${el(ex.central).texto}); font-size: ${rCentral}px`}>{ex.central}</text>

    <!-- ligantes na frente (ou no plano) do central -->
    {#each Array(m.ligantes) as _, j}{#if posLigante(j).z >= 0}{@render ligante(j)}{/if}{/each}

    <!-- elétrons do central -->
    {#each Array(m.eletrons) as _, i}
      {@const p = posEletron(i)}
      <g
        class="alvo"
        role="button"
        tabindex="0"
        aria-label={`Elétron ${i + 1} do ${ex.central}, ${nomeEstado(i)}`}
        aria-pressed={m.estaSelecionado({ tipo: 'central', i })}
        onclick={() => m.clicar({ tipo: 'central', i })}
        onkeydown={(ev) => teclado(ev, { tipo: 'central', i })}
      >
        <circle class="area" cx={p.x} cy={p.y} r="14" />
        {#if m.estaSelecionado({ tipo: 'central', i })}<circle class="anel" cx={p.x} cy={p.y} r="10" />{/if}
        <circle class={`eletron ${m.estadoEletron(i)}`} cx={p.x} cy={p.y} r="5" />
      </g>
    {/each}
  </svg>
  <Quadro {m} />
</div>

<style>
  .prototipo {
    display: grid;
    gap: var(--espaco-4);
  }
  @media (min-width: 768px) {
    .prototipo {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  svg {
    width: 100%;
    height: auto;
    touch-action: manipulation;
  }
  .atomo {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .simbolo {
    font-family: var(--fonte-mono);
    font-weight: 600;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }
  .ligacao {
    stroke: var(--texto);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .dipolo {
    stroke: var(--aviso);
    stroke-width: 2.5;
  }
  .ponta {
    fill: var(--aviso);
  }
  .lobulo {
    fill: var(--destaque-suave);
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .eletron {
    fill: var(--texto);
  }
  .eletron.destaque {
    fill: var(--destaque);
  }
  .eletron.ligado {
    fill: var(--destaque);
  }
  .eletron.isolado {
    fill: var(--texto-secundario);
  }
  .eletron.apagado {
    fill: var(--texto-secundario);
    opacity: 0.35;
  }
  .alvo {
    cursor: pointer;
  }
  .alvo:focus-visible {
    outline: none;
  }
  .alvo:focus-visible .area {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .area {
    fill: transparent;
  }
  .anel {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 3;
  }
</style>
