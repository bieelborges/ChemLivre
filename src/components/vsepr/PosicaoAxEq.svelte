<script lang="ts">
  // ============================================================
  // PosicaoAxEq.svelte — figura da cena "Onde fica o par isolado: axial ou equatorial?" (módulo 2, VSEPR).
  // Bipirâmide trigonal (5 pares): 2 posições axiais (em cima e embaixo) e 3 equatoriais (no triângulo do meio).
  // O aluno clica numa posição para PÔR o(s) par(es) isolado(s) ali e vê, em linhas tracejadas, as repulsões a 90°
  // (as que mais pesam): par isolado × ligante (pi–pl) e par isolado × par isolado (pi–pi).
  // O critério é o do Miessler, 5ª ed., p. 53–54: evita-se pi–pi a 90°; depois, vence quem tem MENOS pi–pl a 90°.
  // A contagem é geometria pura (src/lib/vsepr-figuras.ts, testada); o nome do formato (gangorra, T, linear) vem de
  // src/data/vsepr.json. Teclado: Tab entre as 5 posições, Enter/Espaço para pôr o par isolado.
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { POSICOES_BPT, arranjosPossiveis, contagem90, ehOMelhor, formatoDaBPT, perfil, vizinhosA90, custo, type Vec } from '../../lib/vsepr-figuras';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let k = $state(1); // quantos pares isolados
  let isolados = $state<number[]>([0]); // começa no pior lugar (axial), para o aluno mover
  const INICIAL: Record<number, number[]> = { 1: [0], 2: [0, 2], 3: [0, 1, 2] };

  const formato = $derived(formatoDaBPT(k));
  const c = $derived(contagem90(isolados));
  const melhor = $derived(ehOMelhor(isolados));
  const p = $derived(perfil(isolados));
  const nMelhores = $derived(arranjosPossiveis(k).filter(ehOMelhor).length);
  const virgula = (x: number) => String(x).replace('.', ',');
  const subs = (a: string) => a.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);

  // projeção ortográfica: z vertical; gira 30° em torno de z e inclina 22° (vista de três quartos)
  const R = 92;
  function proj([x, y, z]: Vec) {
    const a = (30 * Math.PI) / 180;
    const b = (22 * Math.PI) / 180;
    const x1 = x * Math.cos(a) - y * Math.sin(a);
    const y1 = x * Math.sin(a) + y * Math.cos(a);
    return { sx: x1 * R, sy: -(z * Math.cos(b) - y1 * Math.sin(b)) * R, prof: z * Math.sin(b) + y1 * Math.cos(b) };
  }
  const pontos = POSICOES_BPT.map((q, i) => ({ i, ...proj(q.v), ...q }));

  // pares de posições a 90° em que há um par isolado: linhas tracejadas (pi–pl) ou cheias vermelhas (pi–pi)
  const linhas = $derived(
    isolados.flatMap((i) =>
      vizinhosA90(i)
        .filter((j) => !(isolados.includes(j) && j < i)) // pi–pi só uma vez
        .map((j) => ({ a: pontos[i], b: pontos[j], piPi: isolados.includes(j), chave: `${i}-${j}` })),
    ),
  );

  function mudaK(novo: number) {
    cartao?.fechar();
    k = novo;
    isolados = [...INICIAL[novo]];
  }
  function por(i: number) {
    if (isolados.includes(i)) return; // já é par isolado
    isolados = [...isolados.slice(1), i]; // o mais antigo sai: o total de pares isolados fica sempre igual a k
  }
  let cartao: CartaoItem | undefined = $state();
  let aberta = $state(0);
  function ativar(i: number, el: Element) {
    por(i);
    aberta = i;
    cartao?.abrir(el as HTMLElement);
  }
  function tecla(e: KeyboardEvent, i: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ativar(i, e.currentTarget as Element);
    }
  }
  const dadosAberta = $derived(
    (() => {
      const viz = vizinhosA90(aberta);
      return {
        tipo: POSICOES_BPT[aberta].tipo,
        a90: viz.length,
        isolado: isolados.includes(aberta),
        vizinhosIsolados: viz.filter((j) => isolados.includes(j)).length,
      };
    })(),
  );
</script>

<section class="axeq" aria-labelledby="titulo-axeq">
  <header class="topo">
    <h3 id="titulo-axeq">Bipirâmide trigonal: onde vai o par isolado?</h3>
    <div class="pilulas" role="group" aria-label="Quantos pares isolados">
      {#each [1, 2, 3] as x}
        <button type="button" class="pilula" aria-pressed={k === x} onclick={() => mudaK(x)}>{x} {x === 1 ? 'par isolado' : 'pares isolados'}</button>
      {/each}
    </div>
  </header>

  <div class="corpo">
    <svg viewBox="-125 -125 250 250" role="group" aria-label={`${descricao} Agora: ${k} par(es) isolado(s); ${p.axiais} axial(is) e ${p.equatoriais} equatorial(is); ${c.piPl} repulsões par isolado–ligante e ${c.piPi} par isolado–par isolado a 90°.`}>
      <!-- esqueleto: triângulo do equador e eixo -->
      <polygon points={pontos.slice(2).map((q) => `${q.sx},${q.sy}`).join(' ')} class="equador" />
      <line x1={pontos[0].sx} y1={pontos[0].sy} x2={pontos[1].sx} y2={pontos[1].sy} class="eixo" />
      {#each linhas as l (l.chave)}
        <line x1={l.a.sx} y1={l.a.sy} x2={l.b.sx} y2={l.b.sy} class={l.piPi ? 'rep pipi' : 'rep pipl'} />
      {/each}
      {#each pontos as q}
        {@const iso = isolados.includes(q.i)}
        <line x1="0" y1="0" x2={q.sx} y2={q.sy} class="haste" opacity={q.prof < 0 ? 0.45 : 1} />
        <g
          class="posicao"
          class:aberta={aberta === q.i}
          role="button"
          tabindex="0"
          aria-label={`Posição ${q.nome} (${q.tipo}): ${iso ? 'tem par isolado' : 'ligante'}. Enter para pôr o par isolado aqui`}
          aria-pressed={iso}
          aria-haspopup="dialog"
          onclick={(e) => ativar(q.i, e.currentTarget)}
          onkeydown={(e) => tecla(e, q.i)}
        >
          {#if iso}
            <circle cx={q.sx} cy={q.sy} r="22" class="nuvem" />
            <text x={q.sx} y={q.sy} text-anchor="middle" dominant-baseline="central" class="pontos">••</text>
          {:else}
            <circle cx={q.sx} cy={q.sy} r="11" class="ligante" />
            <text x={q.sx} y={q.sy} text-anchor="middle" dominant-baseline="central" class="simbolo">X</text>
          {/if}
          <text x={q.sx + (q.sx >= 0 ? 24 : -24)} y={q.sy + (q.tipo === 'axial' ? (q.sy < 0 ? -6 : 8) : 0)} text-anchor={q.sx >= 0 ? 'start' : 'end'} class="tag">{q.tipo === 'axial' ? 'ax' : 'eq'}</text>
        </g>
      {/each}
      <circle r="6" class="centro" />
    </svg>

    <div class="placar" aria-live="polite">
      <p class="formato"><span class="mono">{subs(formato.axe)}</span>: {formato.geometria}</p>
      <dl>
        <dt>par isolado × ligante a 90°</dt>
        <dd class="mono">{c.piPl}</dd>
        <dt>par isolado × par isolado a 90°</dt>
        <dd class="mono">{c.piPi}</dd>
      </dl>
      <p class="veredito" class:ok={melhor}>
        {melhor ? 'Menor repulsão a 90°: é este o arranjo real.' : 'Há arranjo com menos repulsão: mova o par isolado.'}
      </p>
    </div>
  </div>
  <p class="aviso">Esquema geométrico, sem escala. Linhas: vermelha tracejada = repulsão a 90° (par isolado × ligante); vermelha cheia = entre dois pares isolados. Toque numa posição para pôr o par isolado nela.</p>

  <CartaoItem bind:this={cartao} rotulo="Detalhe da posição" titulo={`Posição ${POSICOES_BPT[aberta].nome}`}>
    <p>Esta posição é <strong>{dadosAberta.tipo}</strong> e tem <strong class="mono">{dadosAberta.a90}</strong> vizinhos a 90° (Miessler, 5ª ed., p. 53: axial 3, equatorial 2).</p>
    <p>{dadosAberta.isolado ? `Aqui há um par isolado: ${dadosAberta.a90 - dadosAberta.vizinhosIsolados} vizinho(s) a 90° são ligantes e ${dadosAberta.vizinhosIsolados} é(são) par isolado.` : 'Aqui há um ligante.'}</p>
    <p>Custo no critério: {custo(isolados) >= 1000 ? 'há par isolado × par isolado a 90°' : `${c.piPl} repulsões pi–pl a 90°`}.</p>
  </CartaoItem>
</section>

<style>
  .axeq {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  h3 {
    margin: 0;
    font-size: var(--tamanho-corpo);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .pilula {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
    font-weight: 600;
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
  }
  @media (min-width: 640px) {
    .corpo {
      grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
      align-items: center;
    }
  }
  svg {
    width: 100%;
    max-width: 380px;
    margin-inline: auto;
  }
  .equador {
    fill: var(--destaque-suave);
    fill-opacity: 0.5;
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .eixo {
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .haste {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .rep {
    stroke: var(--erro);
    stroke-width: 2;
  }
  .rep.pipl {
    stroke-dasharray: 5 4;
  }
  .ligante {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .nuvem {
    fill: var(--destaque);
    fill-opacity: 0.28;
    stroke: var(--destaque);
    stroke-width: 1.5;
  }
  .pontos {
    fill: var(--texto);
    font-size: 13px;
    pointer-events: none;
  }
  .simbolo {
    fill: var(--texto);
    font-size: 11px;
    font-weight: 600;
    pointer-events: none;
  }
  .tag {
    fill: var(--texto-secundario);
    font-size: 10px;
    pointer-events: none;
  }
  .centro {
    fill: var(--texto);
  }
  .posicao {
    cursor: pointer;
  }
  .posicao:focus-visible {
    outline: none;
  }
  .posicao:focus-visible .ligante,
  .posicao:focus-visible .nuvem,
  .posicao.aberta .ligante,
  .posicao.aberta .nuvem {
    stroke: var(--destaque-texto);
    stroke-width: 3.5;
  }
  .placar {
    display: grid;
    gap: var(--espaco-2);
    color: var(--texto-corpo);
    font-size: var(--tamanho-rotulo);
  }
  .placar p,
  .placar dl,
  .placar dd {
    margin: 0;
  }
  .formato {
    color: var(--texto);
    font-weight: 600;
  }
  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--espaco-1) var(--espaco-3);
  }
  dd {
    font-weight: 700;
    color: var(--texto);
  }
  .veredito {
    min-height: 2.8em; /* reserva duas linhas */
    padding: var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .veredito.ok {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .aviso {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>
