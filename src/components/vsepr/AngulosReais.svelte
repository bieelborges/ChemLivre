<script lang="ts">
  // ============================================================
  // AngulosReais.svelte — figura da cena "Pares isolados comprimem os ângulos" (módulo 2, VSEPR).
  // Série de número estéreo 4: CH₄ (0 pares isolados), NH₃ (1) e H₂O (2). O desenho mostra o ângulo H–A–H REAL
  // (traço cheio) sobre o IDEAL do tetraedro (tracejado). Todos os números vêm de src/data/vsepr.json pelo modelo
  // src/lib/vsepr-figuras.ts (CRC Handbook, 84ª ed., e NIST CCCBDB); nada é digitado aqui.
  // O desenho é um ESQUEMA PLANO: os quatro pares reais estão em 3D; só o ângulo medido H–A–H é fiel.
  // Clique (ou Tab + Enter) no ângulo, no átomo central ou no par isolado: abre o cartão colado ao item.
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { SERIE_ESTEREO_4, anguloReal, type AnguloReal } from '../../lib/vsepr-figuras';

  interface Props {
    descricao: string;
    inicial?: (typeof SERIE_ESTEREO_4)[number];
  }
  let { descricao, inicial = 'NH3' }: Props = $props();

  const serie: AnguloReal[] = SERIE_ESTEREO_4.map(anguloReal);
  const CENTRO: Record<string, string> = { CH4: 'C', NH3: 'N', H2O: 'O' };
  const nome = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  const axeTela = (a: string) => a.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  const virgula = (x: number) => String(x).replace('.', ',');

  // svelte-ignore state_referenced_locally
  let escolhida = $state<string>(inicial);
  const m = $derived(serie.find((s) => s.formula === escolhida)!);

  // geometria do desenho: eixo "para cima"; os dois H do ângulo medido ficam em cima
  const L = 95; // comprimento das hastes (px, esquemático)
  const rad = (g: number) => (g * Math.PI) / 180;
  const ponta = (graus: number, c = L) => ({ x: Math.sin(rad(graus)) * c, y: -Math.cos(rad(graus)) * c });
  const hReal = $derived([ponta(-m.real / 2), ponta(m.real / 2)]);
  const hIdeal = $derived([ponta(-m.ideal / 2), ponta(m.ideal / 2)]);
  // os outros dois domínios ficam embaixo: ligantes (H) primeiro, isolados depois; 4 − 2 = 2 posições
  // com 1 par isolado: o da esquerda é H e o da direita é par; com 2: ambos pares; com 0: ambos H
  const dominioBaixo = $derived(
    [0, 1].map((k) => {
      const p = ponta(180 + (k === 0 ? -55 : 55), L * 0.85);
      const isolado = m.isolados === 2 || (m.isolados === 1 && k === 1);
      return { ...p, isolado };
    }),
  );
  const arco = $derived(() => {
    const r = 38;
    const a = ponta(-m.real / 2, r);
    const b = ponta(m.real / 2, r);
    return `M ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`;
  });
  const posRotulo = ponta(0, 58);

  // régua 100–112° com os três valores reais e o ideal
  const MIN = 100;
  const MAX = 112;
  const xr = (g: number) => 20 + ((g - MIN) / (MAX - MIN)) * 260;
  const ideal = serie[0].ideal;

  let cartao: CartaoItem | undefined = $state();
  let item = $state<'angulo' | 'centro' | 'isolado' | 'ligante'>('angulo');
  function abrir(qual: typeof item, el: Element) {
    item = qual;
    cartao?.abrir(el as HTMLElement);
  }
  function tecla(e: KeyboardEvent, qual: typeof item) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrir(qual, e.currentTarget as Element);
    }
  }
  function trocar(f: string) {
    cartao?.fechar();
    escolhida = f;
  }
</script>

<section class="angulos" aria-labelledby="titulo-ang">
  <header class="topo">
    <h3 id="titulo-ang">Ângulo H–{CENTRO[m.formula]}–H real × ideal</h3>
    <div class="pilulas" role="group" aria-label="Escolha a molécula">
      {#each serie as s}
        <button type="button" class="pilula" aria-pressed={escolhida === s.formula} onclick={() => trocar(s.formula)}>{nome(s.formula)}</button>
      {/each}
    </div>
  </header>

  <div class="corpo">
    <svg viewBox="-130 -125 260 235" role="group" aria-label={`${descricao} Agora: ${nome(m.formula)}, ${m.isolados} par(es) isolado(s), ângulo medido ${virgula(m.real)}° contra ${virgula(m.ideal)}° ideal.`}>
      <!-- ideal: tracejado -->
      {#each hIdeal as p}
        <line x1="0" y1="0" x2={p.x} y2={p.y} class="ideal" />
      {/each}
      <!-- ligações da parte de baixo (H) e pares isolados -->
      {#each dominioBaixo as d}
        {#if d.isolado}
          <g class="isolado" role="button" tabindex="0" aria-label="Par isolado do átomo central: abrir detalhes" aria-haspopup="dialog" onclick={(e) => abrir('isolado', e.currentTarget)} onkeydown={(e) => tecla(e, 'isolado')}>
            <ellipse cx={d.x * 0.62} cy={d.y * 0.62} rx="30" ry="22" class="nuvem-isolada" transform={`rotate(${(Math.atan2(d.y, d.x) * 180) / Math.PI} ${d.x * 0.62} ${d.y * 0.62})`} />
            <text x={d.x * 0.62} y={d.y * 0.62} text-anchor="middle" dominant-baseline="central" class="pontos">••</text>
          </g>
        {:else}
          <line x1="0" y1="0" x2={d.x} y2={d.y} class="haste" />
          <circle cx={d.x} cy={d.y} r="11" class="atomo" />
          <text x={d.x} y={d.y} text-anchor="middle" dominant-baseline="central" class="simbolo">H</text>
        {/if}
      {/each}
      <!-- ligações do ângulo medido -->
      {#each hReal as p}
        <line x1="0" y1="0" x2={p.x} y2={p.y} class="haste real" />
        <circle cx={p.x} cy={p.y} r="11" class="atomo" />
        <text x={p.x} y={p.y} text-anchor="middle" dominant-baseline="central" class="simbolo">H</text>
      {/each}
      <g role="button" tabindex="0" class="centro" aria-label="Átomo central: abrir detalhes" aria-haspopup="dialog" onclick={(e) => abrir('centro', e.currentTarget)} onkeydown={(e) => tecla(e, 'centro')}>
        <circle r="14" class="atomo central" />
        <text text-anchor="middle" dominant-baseline="central" class="simbolo">{CENTRO[m.formula]}</text>
      </g>
      <g role="button" tabindex="0" class="arco-g" aria-label={`Ângulo medido ${virgula(m.real)} graus: abrir detalhes`} aria-haspopup="dialog" onclick={(e) => abrir('angulo', e.currentTarget)} onkeydown={(e) => tecla(e, 'angulo')}>
        <path d={arco()} class="arco" />
        <path d={arco()} class="arco-area" />
        <text x={posRotulo.x} y={posRotulo.y} text-anchor="middle" class="valor">{virgula(m.real)}°</text>
      </g>
    </svg>

    <!-- régua: onde cada molécula cai entre 100° e 112° -->
    <svg viewBox="0 0 300 76" class="regua" role="img" aria-label={`Régua de 100 a 112 graus: H₂O em ${virgula(serie[2].real)}°, NH₃ em ${virgula(serie[1].real)}° e o ideal do tetraedro em ${virgula(ideal)}°.`}>
      <line x1="20" y1="34" x2="280" y2="34" class="eixo" />
      {#each [100, 104, 108, 112] as t}
        <line x1={xr(t)} y1="30" x2={xr(t)} y2="38" class="eixo" />
        <text x={xr(t)} y="52" text-anchor="middle" class="tique">{t}°</text>
      {/each}
      <line x1={xr(ideal)} y1="12" x2={xr(ideal)} y2="34" class="marca-ideal" />
      <text x={xr(ideal)} y="9" text-anchor="middle" class="tique">ideal {virgula(ideal)}°</text>
      {#each serie as s}
        <circle cx={xr(s.real)} cy="34" r={s.formula === escolhida ? 7 : 4.5} class="ponto" class:atual={s.formula === escolhida} />
        {#if s.formula !== 'CH4'}<text x={xr(s.real)} y="68" text-anchor="middle" class="tique">{nome(s.formula)}</text>{/if}
      {/each}
    </svg>
  </div>
  <p class="aviso">Esquema plano: os quatro pares reais estão em 3D; só o ângulo H–{CENTRO[m.formula]}–H é medido. Tracejado = ideal do tetraedro.</p>

  <CartaoItem bind:this={cartao} rotulo="Detalhe da figura" titulo={item === 'angulo' ? `Ângulo ${m.nomeAngulo}` : item === 'isolado' ? 'Par isolado' : item === 'centro' ? `Átomo central (${axeTela(m.axe)})` : 'Ligante'}>
    {#if item === 'angulo'}
      <p><strong class="mono">{virgula(m.real)}°</strong> medido, contra {virgula(m.ideal)}° do tetraedro ideal ({virgula(m.desvio)}°).</p>
      <p class="pequeno">Fonte: {m.pagina}. {m.fonte}</p>
    {:else if item === 'isolado'}
      <p>O par isolado é atraído por um só núcleo, se espalha e ocupa mais espaço; por isso empurra as ligações e fecha o ângulo (Miessler, 5ª ed., p. 53). Ordem das repulsões: pi–pi &gt; pi–pl &gt; pl–pl.</p>
    {:else if item === 'centro'}
      <p>{nome(m.formula)} é {axeTela(m.axe)}: 4 pares ao redor do átomo central, {m.isolados} isolado(s). O arranjo dos pares é tetraédrico nos três casos.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .angulos {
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
    min-width: 14rem; /* largura fixa: o título troca de letra, os botões não andam */
  }
  .pilulas {
    display: flex;
    gap: var(--espaco-2);
  }
  .pilula {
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
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    justify-items: center;
  }
  svg {
    width: 100%;
    max-width: 380px;
  }
  .regua {
    max-width: 420px;
  }
  .ideal {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }
  .haste {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .atomo {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .atomo.central {
    fill: var(--destaque-suave);
    stroke: var(--destaque);
  }
  .simbolo {
    fill: var(--texto);
    font-size: 12px;
    font-weight: 600;
    pointer-events: none;
  }
  .nuvem-isolada {
    fill: var(--destaque);
    fill-opacity: 0.22;
    stroke: var(--destaque);
    stroke-width: 1.5;
  }
  .pontos {
    fill: var(--texto);
    font-size: 13px;
    pointer-events: none;
  }
  .arco {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
  .arco-area {
    fill: none;
    stroke: transparent;
    stroke-width: 16; /* área de toque maior que o traço */
  }
  .valor {
    fill: var(--destaque-texto);
    font-family: var(--fonte-mono);
    font-size: 14px;
    font-weight: 700;
  }
  [role='button'] {
    cursor: pointer;
  }
  [role='button']:focus-visible {
    outline: none;
  }
  [role='button']:focus-visible .nuvem-isolada,
  [role='button']:focus-visible .atomo,
  [role='button']:focus-visible .arco {
    stroke: var(--destaque-texto);
    stroke-width: 4;
  }
  [role='button']:hover .nuvem-isolada {
    fill-opacity: 0.4;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .tique {
    fill: var(--texto-secundario);
    font-size: 9px;
  }
  .marca-ideal {
    stroke: var(--texto-secundario);
    stroke-dasharray: 3 3;
  }
  .ponto {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .ponto.atual {
    fill: var(--destaque);
    stroke: var(--destaque-texto);
  }
  .aviso,
  .pequeno {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>
