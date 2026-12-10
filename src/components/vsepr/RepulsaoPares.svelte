<script lang="ts">
  // ============================================================
  // RepulsaoPares.svelte — figura da cena "Os pares se afastam" (módulo 2, VSEPR).
  // Cada nuvem é um PAR DE ELÉTRONS ao redor do átomo central (ponto no meio). Sorteamos posições amontoadas
  // e, ao tocar em "Soltar", as nuvens se repelem e escorregam sobre a esfera até o equilíbrio; as setas mostram a
  // força de repulsão que ainda sobra em cada nuvem e somem quando tudo se equilibra.
  // Modelo de pontos (esquemático, não é cálculo quântico): a regra "os pares se afastam o máximo possível" é do
  // VSEPR (Miessler, 5ª ed., p. 51); os ângulos ideais vêm de src/data/vsepr.json pelo modelo src/lib/vsepr-figuras.ts.
  // Teclado: Tab até uma nuvem + Enter abre o cartão com os ângulos dela; botões "girar" fazem o papel do arrastar.
  // Movimento só ao clicar em "Soltar"; com "reduzir movimento" o resultado aparece direto.
  // ============================================================
  import { onDestroy } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    anguloEntre,
    arranjoIdeal,
    forcasTangenciais,
    passo,
    posicoesIniciais,
    relaxar,
    type Vec,
  } from '../../lib/vsepr-figuras';

  interface Props {
    /** texto para leitor de tela (obrigatório) */
    descricao: string;
    pares?: number;
  }
  let { descricao, pares = 4 }: Props = $props();

  const NS = [2, 3, 4, 5, 6];
  // svelte-ignore state_referenced_locally
  let n = $state(pares);
  let semente = $state(1);
  // svelte-ignore state_referenced_locally
  let pos = $state<Vec[]>(posicoesIniciais(pares, 1));
  let rodando = $state(false);
  let yaw = $state(25); // giro em torno do eixo vertical, em graus
  let quadro = 0;

  const ideal = $derived(arranjoIdeal(n));
  const forcas = $derived(forcasTangenciais(pos));
  const maxF = $derived(Math.max(0, ...forcas.map((f) => Math.hypot(f[0], f[1], f[2]))));
  const equilibrado = $derived(!rodando && maxF < 0.01);
  const virgula = (x: number) => String(x).replace('.', ',');

  function reinicia(novoN: number, novaSemente: number) {
    parar();
    n = novoN;
    semente = novaSemente;
    pos = posicoesIniciais(n, semente);
    cartao?.fechar();
    aberta = null;
  }

  const reduz = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function parar() {
    rodando = false;
    if (quadro) cancelAnimationFrame(quadro);
    quadro = 0;
  }
  function soltar() {
    parar();
    // depois de equilibrar, "Soltar" sorteia um novo amontoado: a figura sempre tem o que mostrar
    if (equilibrado) pos = posicoesIniciais(n, ++semente);
    if (reduz()) {
      pos = relaxar(pos).pos;
      return;
    }
    rodando = true;
    const tick = () => {
      let r = { pos, forcaMaxima: 1 };
      for (let k = 0; k < 3; k++) r = passo(r.pos, 0.05); // 3 passos por quadro
      pos = r.pos;
      if (r.forcaMaxima < 0.005) return parar();
      quadro = requestAnimationFrame(tick);
    };
    quadro = requestAnimationFrame(tick);
  }
  onDestroy(parar);

  // projeção ortográfica: gira em y (yaw) e inclina 20° em x; z = profundidade (maior = mais perto de quem olha)
  const R = 100;
  function proj([x, y, z]: Vec) {
    const a = (yaw * Math.PI) / 180;
    const b = (-20 * Math.PI) / 180;
    const x1 = x * Math.cos(a) + y * Math.sin(a);
    const y1 = -x * Math.sin(a) + y * Math.cos(a);
    const sy = z * Math.cos(b) - y1 * Math.sin(b);
    const prof = z * Math.sin(b) + y1 * Math.cos(b);
    return { sx: x1 * R, sy: -sy * R, prof };
  }
  const nuvens = $derived(
    pos
      .map((p, i) => ({ i, ...proj(p), f: forcas[i] }))
      .sort((a, b) => a.prof - b.prof),
  );

  // ---------- cartão ----------
  let cartao: CartaoItem | undefined = $state();
  let aberta = $state<number | null>(null);
  function abrir(i: number, el: Element) {
    aberta = i;
    cartao?.abrir(el as HTMLElement);
  }
  function tecla(e: KeyboardEvent, i: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrir(i, e.currentTarget as Element);
    }
  }
  const angulosDaAberta = $derived(
    aberta === null || !pos[aberta] ? [] : pos.map((q, j) => ({ j, g: j === aberta ? 0 : anguloEntre(pos[aberta!], q) })).filter((x) => x.j !== aberta),
  );
</script>

<section class="repulsao" aria-labelledby="titulo-rep">
  <header class="topo">
    <h3 id="titulo-rep">Pares de elétrons ao redor do átomo central</h3>
    <div class="pilulas" role="group" aria-label="Número de pares">
      {#each NS as k}
        <button type="button" class="pilula mono" aria-pressed={n === k} onclick={() => reinicia(k, 1)}>{k} pares</button>
      {/each}
    </div>
  </header>

  <svg viewBox="-150 -125 300 250" role="group" aria-label={`${descricao} Agora: ${n} pares, arranjo ${ideal.arranjo}${equilibrado ? ', em equilíbrio' : rodando ? ', se afastando' : ', ainda amontoados'}.`}>
    <circle r={R} class="esfera" />
    <ellipse rx={R} ry={R * 0.34} class="esfera" transform="rotate(0)" />
    {#each nuvens as c (c.i)}
      <!-- haste do átomo central até a nuvem -->
      <line x1="0" y1="0" x2={c.sx} y2={c.sy} class="haste" opacity={c.prof < 0 ? 0.35 : 0.8} />
    {/each}
    <circle r="5" class="centro" />
    {#each nuvens as c (c.i)}
      {@const raio = 17 + c.prof * 4}
      <g
        class="nuvem"
        class:aberta={aberta === c.i}
        role="button"
        tabindex="0"
        aria-label={`Par de elétrons ${c.i + 1} de ${n}: abrir os ângulos`}
        aria-haspopup="dialog"
        opacity={c.prof < -0.1 ? 0.6 : 1}
        onclick={(e) => abrir(c.i, e.currentTarget)}
        onkeydown={(e) => tecla(e, c.i)}
      >
        <circle cx={c.sx} cy={c.sy} r={raio} class="corpo-nuvem" />
        <text x={c.sx} y={c.sy} class="menos" text-anchor="middle" dominant-baseline="central">••</text>
      </g>
    {/each}
    <!-- setas de repulsão: a força que ainda empurra cada nuvem (somem no equilíbrio) -->
    {#if !equilibrado}
      {#each nuvens as c (c.i)}
        {@const s = proj([pos[c.i][0] + c.f[0] * 0.6, pos[c.i][1] + c.f[1] * 0.6, pos[c.i][2] + c.f[2] * 0.6])}
        {@const comp = Math.hypot(s.sx - c.sx, s.sy - c.sy)}
        {#if comp > 3}
          <line x1={c.sx} y1={c.sy} x2={s.sx} y2={s.sy} class="seta" marker-end="url(#ponta-rep)" />
        {/if}
      {/each}
    {/if}
    <defs>
      <marker id="ponta-rep" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0 0 L8 4 L0 8 z" class="ponta" />
      </marker>
    </defs>
  </svg>

  <div class="comandos">
    <button type="button" class="principal" onclick={soltar} disabled={rodando}>{rodando ? 'Se afastando…' : equilibrado ? 'Soltar de novo' : 'Soltar'}</button>
    <button type="button" class="pilula" onclick={() => (yaw -= 20)} aria-label="Girar para a esquerda">◀</button>
    <button type="button" class="pilula" onclick={() => (yaw += 20)} aria-label="Girar para a direita">▶</button>
    <span class="estado" aria-live="polite">
      {#if equilibrado}Equilíbrio: {ideal.arranjo}, ângulos {ideal.angulosIdeais.map(virgula).join('°, ')}°.{:else if rodando}Setas = repulsão que ainda empurra.{:else}Toque em "Soltar" e veja as nuvens se afastarem.{/if}
    </span>
  </div>
  <p class="aviso">Modelo esquemático: pontos que se repelem numa esfera. Não é escala nem cálculo quântico.</p>

  <CartaoItem bind:this={cartao} rotulo="Ângulos do par de elétrons" titulo={aberta === null ? '' : `Par ${aberta + 1} de ${n}`}>
    <p>Ângulo entre este par e cada um dos outros:</p>
    <p class="mono">{angulosDaAberta.map((x) => `${virgula(Math.round(x.g * 10) / 10)}°`).join(' · ')}</p>
    <p>No equilíbrio de {n} pares ({ideal.arranjo}): {ideal.angulosIdeais.map(virgula).join('°, ')}° (geometria ideal, não medida; Miessler, p. 51).</p>
  </CartaoItem>
</section>

<style>
  .repulsao {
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
  .pilulas,
  .comandos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .pilula,
  .principal {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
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
  .principal {
    min-width: 8.5rem; /* largura fixa: o texto do botão muda, a posição não */
    background: var(--destaque);
    border-color: var(--destaque);
    color: var(--destaque-contraste);
    font-weight: 600;
  }
  .principal:disabled {
    opacity: 0.7;
    cursor: default;
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  svg {
    width: 100%;
    max-width: 440px;
    margin-inline: auto;
  }
  .esfera {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 3 4;
  }
  .haste {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .centro {
    fill: var(--texto);
  }
  .corpo-nuvem {
    fill: var(--destaque);
    fill-opacity: 0.28;
    stroke: var(--destaque);
    stroke-width: 1.5;
  }
  .menos {
    fill: var(--texto);
    font-size: 12px;
    pointer-events: none;
  }
  .nuvem {
    cursor: pointer;
  }
  .nuvem:hover .corpo-nuvem {
    fill-opacity: 0.45;
  }
  .nuvem:focus-visible {
    outline: none;
  }
  .nuvem:focus-visible .corpo-nuvem,
  .nuvem.aberta .corpo-nuvem {
    stroke: var(--destaque-texto);
    stroke-width: 3;
  }
  .seta {
    stroke: var(--erro);
    stroke-width: 2;
  }
  .ponta {
    fill: var(--erro);
  }
  .estado {
    flex: 1 1 14rem;
    min-height: 2.6em; /* reserva duas linhas: nada pula quando o texto troca */
    color: var(--texto-corpo);
    font-size: var(--tamanho-rotulo);
  }
  .aviso {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>
