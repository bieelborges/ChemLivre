<script lang="ts">
  // ============================================================
  // OrbitaisF.svelte — cena "orbital f": os sete orbitais f (ℓ = 3), um de cada vez.
  //
  // Versão leve (sempre): o CONTORNO do orbital num plano escolhido para mostrar os lóbulos, em SVG.
  //   · z na vertical e x na horizontal sempre que o plano contém z (regra 8 de docs/regras/UX_VISUAL.md);
  //   · os dois orbitais m = ±3 não têm lóbulos fora do plano xy: aí a figura é "vista de cima"
  //     (z sai da tela) e diz isso;
  //   · fase + com contorno contínuo e fase − tracejada, além dos sinais escritos (a cor não é a única pista).
  // Versão 3D (só ao clicar em "Ver em 3D"): a isosuperfície girável, baixada sob demanda (import dinâmico).
  //
  // A forma angular é EXATA (harmônicos esféricos reais, src/lib/lantanideos.ts, normalização testada);
  // a parte radial é a 4f hidrogenoide, só para dar volume ao desenho (o tamanho não é o de nenhum íon real).
  // As curvas são geradas pelo marching squares de src/lib/tom-orbitais.ts (o mesmo do módulo 4).
  //
  // Teclado: seletor de orbitais com ← → (Home/End); botão do 3D com Enter.
  // Props: descricao (obrigatório).
  // ============================================================
  import { FONTE_ORBITAIS_F, MS_F, orbitalF } from '../../lib/lantanideos';
  import { caminhoSVG, contornoDeFuncao } from '../../lib/tom-orbitais';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const L = 32; // meia aresta da caixa (a₀): o 4f hidrogenoide tem o máximo radial em 16 a₀
  const FRACAO = 0.2; // contorno em 20% do maior |ψ|
  const TAM = 300; // lado do desenho (px do viewBox)
  const ESC = TAM / 2 / L;

  let m = $state<number>(0);
  const o = $derived(orbitalF(m));

  /** maior |ψ| numa grade 3D grosseira: o mesmo limite vale para o corte e para o 3D */
  function maiorPsi(f: (x: number, y: number, z: number) => number) {
    let max = 0;
    const N = 28;
    const h = (2 * L) / N;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let k = 0; k <= N; k++) max = Math.max(max, Math.abs(f(-L + i * h, -L + j * h, -L + k * h)));
    return max;
  }

  const desenho = $derived.by(() => {
    const iso = FRACAO * maiorPsi(o.psi);
    // o plano do corte vira o "xz" de contornoDeFuncao: (u, v) → mapa(u, v)
    const noPlano = (u: number, _y: number, v: number) => o.psi(...o.corte.mapa(u, v));
    const fases = contornoDeFuncao(noPlano, 'xz', L, iso, 110);
    // marcas + / −: um ponto de maior |ψ| por lóbulo no plano
    const n = 56;
    const h = (2 * L) / n;
    const val = (i: number, j: number) => noPlano(-L + i * h, 0, -L + j * h);
    const cand: { u: number; v: number; s: 1 | -1; a: number }[] = [];
    for (let i = 1; i < n; i++)
      for (let j = 1; j < n; j++) {
        const a = Math.abs(val(i, j));
        if (a < iso) continue;
        let max = true;
        for (let di = -1; di <= 1 && max; di++) for (let dj = -1; dj <= 1; dj++) if ((di || dj) && Math.abs(val(i + di, j + dj)) > a) max = false;
        if (max) cand.push({ u: -L + i * h, v: -L + j * h, s: val(i, j) > 0 ? 1 : -1, a });
      }
    cand.sort((p, q) => q.a - p.a);
    const marcas: typeof cand = [];
    for (const c of cand) if (marcas.every((k) => Math.hypot(k.u - c.u, k.v - c.v) > L * 0.3)) marcas.push(c);
    return { fases, marcas: marcas.slice(0, 8), iso };
  });

  function tecla(ev: KeyboardEvent, k: number) {
    let novo = k;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') novo = (k + 1) % MS_F.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') novo = (k - 1 + MS_F.length) % MS_F.length;
    else if (ev.key === 'Home') novo = 0;
    else if (ev.key === 'End') novo = MS_F.length - 1;
    else return;
    ev.preventDefault();
    m = MS_F[novo];
    const grupo = (ev.currentTarget as HTMLElement).parentElement;
    queueMicrotask(() => grupo?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }

  // ---------- 3D sob demanda ----------
  let carregar3D = $state<Promise<typeof import('./OrbitaisF3DVisor.svelte')> | null>(null);
  let ver3D = $state(false);
  function alternar3D() {
    ver3D = !ver3D;
    if (ver3D && !carregar3D) carregar3D = import('./OrbitaisF3DVisor.svelte');
  }
</script>

<section class="orbitais cartao" data-area="elementos" aria-label={descricao}>
  <div class="seletor" role="radiogroup" aria-label="Orbital f">
    {#each MS_F as mm, k}
      {@const of = orbitalF(mm)}
      <button type="button" role="radio" aria-checked={m === mm} tabindex={m === mm ? 0 : -1} onclick={() => (m = mm)} onkeydown={(ev) => tecla(ev, k)}>
        <span class="mono">{of.rotulo}</span>
        <span class="mm">m = {mm > 0 ? `+${mm}` : mm === 0 ? '0' : `−${-mm}`}</span>
      </button>
    {/each}
  </div>

  <div class="palco">
    {#if ver3D && carregar3D}
      {#await carregar3D}
        <p class="sec carregando">Carregando o 3D…</p>
      {:then mod}
        <div class="tela3d"><mod.default {m} descricao={`Orbital ${o.rotulo} em 3D; arraste para girar.`} /></div>
      {:catch}
        <p class="sec carregando">Não foi possível carregar o 3D; o contorno abaixo mostra o mesmo orbital.</p>
      {/await}
    {:else}
      <svg viewBox="{-TAM / 2 - 20} {-TAM / 2 - 20} {TAM + 40} {TAM + 40}" role="img" aria-label={`Contorno do orbital ${o.rotulo}, ${o.corte.vista}. ${o.nos}`}>
        <!-- eixos do plano: u na horizontal, v na vertical -->
        <line class="eixo" x1={-TAM / 2} x2={TAM / 2} y1="0" y2="0" />
        <line class="eixo" x1="0" x2="0" y1={-TAM / 2} y2={TAM / 2} />
        <text class="nome-eixo" x={TAM / 2 + 4} y="-6" text-anchor="end">{o.corte.u}</text>
        <text class="nome-eixo" x="6" y={-TAM / 2 + 12}>{o.corte.v}</text>
        {#each desenho.fases as fase}
          <path class="fase" class:menos={fase.sinal < 0} d={caminhoSVG(fase, ESC)} fill-rule="evenodd" />
        {/each}
        {#each desenho.marcas as k}
          <text class="sinal" x={k.u * ESC} y={-k.v * ESC + 6} text-anchor="middle">{k.s > 0 ? '+' : '−'}</text>
        {/each}
        <circle class="nucleo" r="3" />
      </svg>
    {/if}
  </div>

  <div class="rodape">
    <p class="nos"><strong>{o.rotulo}</strong> · {o.corte.vista}. {o.nos}</p>
    <button type="button" class="botao-3d" aria-pressed={ver3D} onclick={alternar3D}>{ver3D ? 'Voltar ao contorno' : 'Ver em 3D'}</button>
  </div>
  <p class="sec">Contínuo: fase +; tracejado: fase −. Todo orbital f tem 3 nós angulares; o 4f não tem nó radial. {FONTE_ORBITAIS_F}</p>
</section>

<style>
  .orbitais {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .seletor {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: var(--espaco-1);
  }
  @media (max-width: 640px) {
    .seletor {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .seletor button {
    display: grid;
    justify-items: center;
    gap: 2px;
    min-height: var(--altura-toque);
    padding: var(--espaco-1);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .mm {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .palco {
    display: grid;
    place-items: center;
    /* altura reservada: trocar de orbital ou de 2D para 3D não move os controles */
    height: min(70vw, 400px);
  }
  .palco svg {
    width: 100%;
    height: 100%;
    max-width: 400px;
  }
  .tela3d {
    width: 100%;
    height: 100%;
  }
  .carregando {
    text-align: center;
  }
  .eixo {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .nome-eixo {
    font-family: var(--fonte-mono);
    font-size: 13px;
    fill: var(--texto-secundario);
  }
  .fase {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .fase.menos {
    fill: var(--fundo);
    stroke: var(--texto-secundario);
    stroke-dasharray: 5 4;
  }
  .sinal {
    font-family: var(--fonte-mono);
    font-size: 18px;
    font-weight: 700;
    fill: var(--texto);
  }
  .nucleo {
    fill: var(--texto);
  }
  .rodape {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .nos {
    flex: 1 1 18rem;
    margin: 0;
    min-height: 2.8em;
    font-size: var(--tamanho-rotulo);
  }
  .botao-3d {
    min-height: var(--altura-toque);
    min-width: 11rem;
    padding: 0 var(--espaco-4);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    color: var(--area);
    background: var(--area-suave);
    border: var(--borda-fina) solid var(--area);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button:focus-visible,
  .botao-3d:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>
