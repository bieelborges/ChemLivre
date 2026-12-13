<script lang="ts">
  // ============================================================
  // PerfilAD.svelte — cena "vias A, D e I": o perfil de energia de ML₅X + Y → ML₅Y + X.
  //
  // ESQUEMA QUALITATIVO (declarado na figura): as alturas não são medidas. D e A têm um intermediário
  // (NC 5 e NC 7) entre dois estados de transição; Id e Ia (troca) têm um só estado de transição
  // (Miessler 5ª ed., p. 430, Fig. 12.1; p. 433, Fig. 12.3; p. 434–436). As curvas de D e A são iguais de
  // propósito: o livro diz que os dois perfis se parecem e são difíceis de distinguir; o que muda é o NC do
  // intermediário e a lei de velocidade (mostrada abaixo, do JSON).
  // Tocar num ponto do perfil (reagentes, estado de transição, intermediário, produtos) abre o cartão colado.
  //
  // Teclado: botões das vias; os pontos do perfil formam um grupo com foco itinerante (← →, Enter abre).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { curvaDoPerfil, leiDeVelocidade, perfilDeEnergia, type PontoPerfil, type ViaPerfil } from '../../lib/mecanismos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const VIAS: { via: ViaPerfil; rotulo: string }[] = [
    { via: 'D', rotulo: 'D' },
    { via: 'Id', rotulo: 'Id' },
    { via: 'Ia', rotulo: 'Ia' },
    { via: 'A', rotulo: 'A' },
  ];
  let via = $state<ViaPerfil>('D');
  const perfil = $derived(perfilDeEnergia(via));
  const curva = $derived(curvaDoPerfil(perfil.pontos));
  const ficha = $derived(leiDeVelocidade(via === 'Id' || via === 'Ia' ? 'I' : via));

  /** "k-1" → "k₋₁", "k2" → "k₂", "ML5" → "ML₅" (a lei vem do JSON em ASCII) */
  const lei = (s: string) =>
    s
      .replace(/k-1/g, 'k₋₁')
      .replace(/k(\d)/g, (_, d: string) => 'k' + '₀₁₂₃₄₅₆₇₈₉'[Number(d)])
      .replace(/ML5/g, 'ML₅')
      .replace(/>>/g, '≫')
      .replace(/<->/g, '⇄')
      .replace(/->/g, '→');

  // ---------- escala ----------
  const ALT = 250;
  const M = { esq: 36, dir: 16, topo: 22, baixo: 34 };
  const E_MIN = -0.35;
  const E_MAX = 1.25;
  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const gx = (x: number) => M.esq + x * (W - M.esq - M.dir);
  const gy = (E: number) => M.topo + ((E_MAX - E) / (E_MAX - E_MIN)) * (ALT - M.topo - M.baixo);
  const caminho = $derived(curva.map((p, i) => `${i ? 'L' : 'M'}${gx(p.x).toFixed(1)} ${gy(p.E).toFixed(1)}`).join(' '));

  const NOME_TIPO: Record<PontoPerfil['tipo'], string> = {
    reagentes: 'Reagentes',
    'estado-de-transicao': 'Estado de transição',
    intermediario: 'Intermediário',
    produtos: 'Produtos',
  };
  let foco = $state(0);
  let escolhido = $state<number | null>(null);
  let cartao: CartaoItem | undefined = $state();
  const alvos: SVGGElement[] = $state([]);
  function abrir(i: number) {
    foco = i;
    escolhido = i;
    cartao?.abrir(alvos[i] as unknown as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, i: number) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(i);
      return;
    }
    const n = perfil.pontos.length;
    let k = i;
    if (ev.key === 'ArrowRight') k = Math.min(n - 1, i + 1);
    else if (ev.key === 'ArrowLeft') k = Math.max(0, i - 1);
    else if (ev.key === 'Home') k = 0;
    else if (ev.key === 'End') k = n - 1;
    else return;
    ev.preventDefault();
    foco = k;
    alvos[k]?.focus();
  }
  function trocar(v: ViaPerfil) {
    via = v;
    foco = 0;
    escolhido = null;
    cartao?.fechar();
  }
  const sel = $derived(escolhido === null ? null : perfil.pontos[escolhido]);
</script>

<section class="perfil cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="barra" role="group" aria-label="Via">
    {#each VIAS as v}
      <button type="button" class="botao chip" aria-pressed={via === v.via} onclick={() => trocar(v.via)}>{v.rotulo}</button>
    {/each}
    <span class="etiqueta-esquema">Esquema: energias sem escala</span>
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={ALT} viewBox={`0 0 ${W} ${ALT}`} role="group" aria-label={`Perfil de energia da via ${via}`}>
        <line class="eixo" x1={M.esq} x2={M.esq} y1={M.topo - 8} y2={ALT - M.baixo} />
        <line class="eixo" x1={M.esq} x2={W - M.dir} y1={ALT - M.baixo} y2={ALT - M.baixo} />
        <text class="rot-eixo" transform={`translate(14 ${(M.topo + ALT - M.baixo) / 2}) rotate(-90)`} text-anchor="middle">energia</text>
        <text class="rot-eixo" x={(M.esq + W - M.dir) / 2} y={ALT - 10} text-anchor="middle">coordenada de reação →</text>
        <path class="curva" d={caminho} />

        {#each perfil.pontos as p, i}
          {@const x = gx(p.x)}
          {@const y = gy(p.E)}
          {@const acima = p.tipo !== 'intermediario'}
          <g
            class="ponto"
            role="button"
            tabindex={foco === i ? 0 : -1}
            aria-label={`${NOME_TIPO[p.tipo]}: ${p.rotulo}, NC ${p.nc}`}
            bind:this={alvos[i]}
            onclick={() => abrir(i)}
            onkeydown={(ev) => tecla(ev, i)}
            onfocus={() => (foco = i)}
          >
            <circle class="alvo" cx={x} cy={y} r="18" />
            {#if p.tipo === 'estado-de-transicao'}
              <text class="ddag" x={x} y={y - 10} text-anchor="middle">‡</text>
              <circle class="m et" cx={x} cy={y} r="5" />
            {:else if p.tipo === 'intermediario'}
              <rect class="m int" x={x - 6} y={y - 6} width="12" height="12" />
              <text class="nc" x={x} y={y + 22} text-anchor="middle">NC {p.nc}</text>
            {:else}
              <circle class="m ext" cx={x} cy={y} r="5" />
              <text class="nc" x={p.x < 0.5 ? x + 8 : x - 8} y={y + (acima ? -10 : 18)} text-anchor={p.x < 0.5 ? 'start' : 'end'}>{p.rotulo}</text>
            {/if}
          </g>
        {/each}
      </svg>
    {/if}
  </div>

  <div class="lei">
    <p class="mono">{lei(ficha.lei)}</p>
    {#if ficha.limites}
      <ul class="sec">
        {#each ficha.limites as l}<li>{lei(l.condicao)}: {lei(l.lei)}</li>{/each}
      </ul>
    {/if}
    <p class="sec">{perfil.nota} Lei: {ficha.fonte}.</p>
  </div>

  <CartaoItem bind:this={cartao} rotulo={sel ? NOME_TIPO[sel.tipo] : 'Ponto do perfil'} titulo={sel ? NOME_TIPO[sel.tipo] : ''}>
    {#if sel}
      <p><strong>{sel.rotulo}</strong> · número de coordenação {sel.nc}{sel.tipo === 'estado-de-transicao' ? ' (aproximado: ligações parciais)' : ''}</p>
      {#if sel.tipo === 'intermediario'}
        <p>Espécie de vida curta, mas real: em princípio pode ser detectada. É o que separa {via} de uma troca (I).</p>
      {:else if sel.tipo === 'estado-de-transicao'}
        <p>Máximo de energia: não se isola. Na troca, Id e Ia dizem qual ligação pesa mais aqui (p. 435).</p>
      {/if}
      <p class="sec">Altura qualitativa (esquema), não medida.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .perfil {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .barra {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .chip {
    min-width: 3.5rem;
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .etiqueta-esquema {
    margin-left: auto;
    padding: var(--espaco-1) var(--espaco-2);
    border: var(--borda-fina) dashed var(--borda);
    border-radius: var(--raio-sm);
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .rot-eixo,
  .nc {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .curva {
    fill: none;
    stroke: var(--area);
    stroke-width: 3;
  }
  .ddag {
    fill: var(--texto);
    font-size: 15px;
    font-weight: 700;
  }
  .m {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .m.et {
    fill: var(--texto);
  }
  .m.int {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .m.ext {
    fill: var(--superficie);
  }
  .alvo {
    fill: transparent;
  }
  .ponto {
    cursor: pointer;
    outline: none;
  }
  .ponto:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque); /* anel no próprio elemento */
    outline-offset: 2px;
  }
  .ponto:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .lei {
    min-height: 6.5em; /* reserva: trocar de via não empurra a página (regra 5) */
  }
  .lei p,
  .lei ul {
    margin: 0 0 var(--espaco-1);
  }
  .lei ul {
    padding-left: var(--espaco-4);
  }
  .mono {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  @media (prefers-reduced-motion: no-preference) {
    .curva {
      transition: d 200ms ease-out;
    }
  }
</style>
