<script lang="ts">
  // ============================================================
  // PainelIsomero.svelte — desenha UM arranjo octaédrico em SVG (projeção da câmera de vista3d.ts).
  // Não sabe química: recebe o arranjo (rótulo de cada sítio e as pontes dos quelatos) e o giro atual.
  // Cada ligante é um botão (toque ou Enter abre o cartão do ligante); por isso o SVG é role="group", não "img".
  // Ordem de pintura: de trás para a frente (o que está mais longe é desenhado primeiro e fica por baixo).
  // A letra dentro do círculo é a pista principal; a cor só reforça (cor nunca é a única pista).
  // ============================================================
  import { SITIOS, NOME_DO_SITIO, type Arranjo, type Matriz, type Vec } from '../../lib/isomeria';
  import { projetar } from './vista3d';

  interface Props {
    arranjo: Arranjo;
    giro: Matriz;
    /** nome do painel para leitor de tela (ex.: "Isômero da esquerda") */
    rotulo: string;
    /** frase com o que o painel mostra (vai para o aria-label do desenho) */
    descricao: string;
    /** sítio realçado (o ligante cujo cartão está aberto) */
    realce?: number | null;
    /** toque num ligante: devolve o sítio e o elemento clicado (para colar o cartão nele) */
    aoTocar?: (sitio: number, alvo: HTMLElement) => void;
  }
  let { arranjo, giro, rotulo, descricao, realce = null, aoTocar }: Props = $props();

  const L = 240;
  const C: [number, number] = [L / 2, L / 2];
  const R = 82; // raio do octaedro no desenho (px do viewBox)

  // posição na tela de cada sítio
  const pos = $derived(SITIOS.map((v) => projetar(v, giro, C, R)));
  // as 12 arestas do octaedro (pares cis): ajudam o olho a ler a profundidade
  const arestas: [number, number][] = [];
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (Math.abs(SITIOS[i][0] * SITIOS[j][0] + SITIOS[i][1] * SITIOS[j][1] + SITIOS[i][2] * SITIOS[j][2]) < 1e-9) arestas.push([i, j]);

  /** Classe de cor por rótulo: A, B, C (e minúsculas) — sempre com a letra escrita dentro. */
  const classe = (r: string) => `l-${r.toUpperCase()}`;

  // arco do quelato: curva que sai de um doador, passa por fora da aresta e chega ao outro
  function arco(i: number, j: number): string {
    const a = SITIOS[i];
    const b = SITIOS[j];
    const meio: Vec = [((a[0] + b[0]) / 2) * 1.55, ((a[1] + b[1]) / 2) * 1.55, ((a[2] + b[2]) / 2) * 1.55];
    const pm = projetar(meio, giro, C, R);
    return `M${pos[i].x},${pos[i].y} Q${pm.x},${pm.y} ${pos[j].x},${pos[j].y}`;
  }

  // Camadas, de baixo para cima: arestas → ligações e quelatos (de trás para a frente) → metal → ligantes (de trás
  // para a frente). Os círculos dos ligantes ficam sempre por cima das linhas: nenhuma linha risca uma letra.
  const linhas = $derived.by(() => {
    type Linha = { tipo: 'ligacao'; i: number; prof: number } | { tipo: 'ponte'; i: number; j: number; prof: number };
    const lista: Linha[] = [];
    for (let i = 0; i < 6; i++) lista.push({ tipo: 'ligacao', i, prof: pos[i].prof / 2 });
    for (const [i, j] of arranjo.pontes) lista.push({ tipo: 'ponte', i, j, prof: (pos[i].prof + pos[j].prof) / 2 });
    return lista.sort((a, b) => b.prof - a.prof);
  });
  const ordemLigantes = $derived([0, 1, 2, 3, 4, 5].sort((a, b) => pos[b].prof - pos[a].prof));
  // raio do círculo: um pouco maior na frente (perspectiva leve, só como pista de profundidade)
  const raio = (prof: number) => 15 - prof * 2.5;

  function tecla(e: KeyboardEvent, i: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      aoTocar?.(i, e.currentTarget as HTMLElement);
    }
  }
</script>

<svg viewBox={`0 0 ${L} ${L}`} role="group" aria-label={`${rotulo}: ${descricao}`}>
  {#each arestas as [i, j]}
    <line class="aresta" x1={pos[i].x} y1={pos[i].y} x2={pos[j].x} y2={pos[j].y} />
  {/each}
  {#each linhas as it (it.tipo === 'ponte' ? `p${it.i}-${it.j}` : `l${it.i}`)}
    {#if it.tipo === 'ligacao'}
      <line class="ligacao" x1={C[0]} y1={C[1]} x2={pos[it.i].x} y2={pos[it.i].y} />
    {:else}
      <path class="ponte" d={arco(it.i, it.j)} />
    {/if}
  {/each}
  <circle class="metal" cx={C[0]} cy={C[1]} r="13" />
  <text class="letra-metal" x={C[0]} y={C[1]}>M</text>
  {#each ordemLigantes as i (i)}
    {@const r = arranjo.rotulos[i]}
    {@const p = pos[i]}
    <g
      class="ligante {classe(r)}"
      class:realce={realce === i}
      role="button"
      tabindex="0"
      aria-label={`Ligante ${r} no sítio ${NOME_DO_SITIO[i]}${arranjo.pontes.some((q) => q.includes(i)) ? ', parte de um quelato' : ''}: abrir ficha`}
      onclick={(e) => aoTocar?.(i, e.currentTarget as unknown as HTMLElement)}
      onkeydown={(e) => tecla(e, i)}
    >
      <circle class="toque" cx={p.x} cy={p.y} r="22" />
      <circle class="bola" cx={p.x} cy={p.y} r={raio(p.prof)} />
      <text class="letra" x={p.x} y={p.y}>{r}</text>
    </g>
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    max-width: 320px;
    height: auto;
    margin-inline: auto;
    touch-action: manipulation;
  }
  .aresta {
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .ligacao {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .ponte {
    fill: none;
    stroke: var(--coordenacao);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .metal {
    fill: var(--texto);
  }
  .letra-metal {
    fill: var(--superficie);
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }
  .toque {
    fill: transparent;
  }
  .bola {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .letra {
    font-family: var(--fonte-mono);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }
  /* A: cheio na cor da área; B: claro com contorno da área; C: cinza-escuro. A letra garante a leitura sem cor. */
  .l-A .bola {
    fill: var(--coordenacao);
  }
  .l-A .letra {
    fill: var(--superficie);
  }
  .l-B .bola {
    fill: var(--coordenacao-suave);
    stroke: var(--coordenacao);
    stroke-width: 2.5;
  }
  .l-B .letra {
    fill: var(--texto);
  }
  .l-C .bola {
    fill: var(--texto-secundario);
  }
  .l-C .letra {
    fill: var(--superficie);
  }
  .ligante {
    cursor: pointer;
  }
  /* foco do teclado: contorno do próprio grupo (o navegador desenha em volta do círculo de toque) + anel no círculo */
  .ligante:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 1px;
  }
  .ligante:hover .bola,
  .ligante.realce .bola {
    stroke: var(--destaque);
    stroke-width: 3;
  }
  .ligante:focus-visible .toque {
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
</style>
