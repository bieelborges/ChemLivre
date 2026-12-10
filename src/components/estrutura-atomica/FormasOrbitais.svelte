<script lang="ts">
  // ============================================================
  // FormasOrbitais.svelte — "onde estão os elétrons": as formas s, p e d em miniaturas 2D (leves) e, ao pedir, em 3D.
  // Cena "Níveis e orbitais" do módulo 1 (plano de figuras, cena 4).
  //
  // Reaproveita SEM MUDAR o que o módulo 4 já tem: as funções e os cortes de src/lib/tom-orbitais.ts (orbitais
  // hidrogenoides, Z = 1) e o visor 3D src/components/tlv-e-tom/Orbital3DVisor.svelte, que só é baixado ao tocar em
  // "Ver em 3D" (Three.js + Threlte, ~800 KB). A versão leve (SVG) funciona inteira sem ele.
  //
  // Props:
  //   orbitais   lista de ids do catálogo de tom-orbitais (padrão: 1s, 2s, 2pₓ, 2p_y, 2p_z e os cinco 3d)
  //   descricao  (obrigatório) frase para leitor de tela
  //
  // Interação: tocar numa miniatura (ou Enter) abre o cartão COLADO a ela: n, ℓ, nós radiais e angulares (calculados:
  // n − ℓ − 1 e ℓ), o mℓ e a frase sobre os nós; no cartão, "Ver em 3D" abre a superfície daquele orbital logo abaixo.
  //
  // Revisão de 09/12/2026 (achados 2, 3, 15, 17): todas as miniaturas na MESMA escala de distância (o 1s sai bem menor que
  // o 3d, como é), com uma barra de 5 a₀; eixos rotulados (é o que distingue 2pₓ de 2p_y e 3d_xy de 3d_xz); mℓ em cada
  // uma (p_z e d_z² são o próprio mℓ = 0; os outros, combinações de +mℓ e −mℓ); fase + na cor da área (não na de ação).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { caminhoSVG, corte, orbital } from '../../lib/tom-orbitais';

  interface Props {
    orbitais?: string[];
    descricao: string;
  }
  let { orbitais = ['1s', '2s', '2px', '2py', '2pz', '3dz2', '3dx2-y2', '3dxy', '3dxz', '3dyz'], descricao }: Props = $props();

  const LETRA = ['s', 'p', 'd', 'f'];
  // n e ℓ saem do próprio id ("3dxy" → n = 3, ℓ = 2)
  const numeros = (id: string) => ({ n: Number(id[0]), l: LETRA.indexOf(id[1]) });

  // Nome com índice de verdade (<sub>) e o mℓ de cada orbital real (Miessler, 5ª ed., p. 20: d_z² é mℓ = 0)
  const ROTULO: Record<string, { sub?: string; ml: string; combinacao: boolean }> = {
    '1s': { ml: '0', combinacao: false },
    '2s': { ml: '0', combinacao: false },
    '2px': { sub: 'x', ml: '±1', combinacao: true },
    '2py': { sub: 'y', ml: '±1', combinacao: true },
    '2pz': { sub: 'z', ml: '0', combinacao: false },
    '3dz2': { sub: 'z²', ml: '0', combinacao: false },
    '3dx2-y2': { sub: 'x²−y²', ml: '±2', combinacao: true },
    '3dxy': { sub: 'xy', ml: '±2', combinacao: true },
    '3dxz': { sub: 'xz', ml: '±1', combinacao: true },
    '3dyz': { sub: 'yz', ml: '±1', combinacao: true },
  };
  const rotuloDe = (id: string) => ROTULO[id] ?? { ml: '?', combinacao: false };
  const nomeTexto = (id: string) => `${id.slice(0, 2)}${rotuloDe(id).sub ? ` ${rotuloDe(id).sub}` : ''}`;
  // eixos de cada plano de corte: [horizontal, vertical]
  // z fica na vertical em xz e yz; o corte xy (d_xy e d_x²−y²) não contém z: x horizontal, y vertical e z sai da tela (⊙)
  const EIXOS: Record<string, [string, string]> = { xz: ['x', 'z'], xy: ['x', 'y'], yz: ['y', 'z'] };

  // os cortes (contornos) de cada orbital, calculados uma vez; N = 60 basta para a miniatura
  const cortes = $derived(orbitais.map((id) => ({ id, o: orbital(id), c: corte(id, 60), ...numeros(id) })));
  // ESCALA COMUM: o maior quadro (o do 3d) define quantas unidades do desenho vale 1 a₀ para todos
  const escala = $derived(44 / Math.max(...cortes.map((x) => x.c.L)));
  const minis = $derived(cortes.map((x) => ({ ...x, escala })));
  const grupos = $derived(
    LETRA.slice(0, 3)
      .map((l, k) => ({ l, nome: ['s (ℓ = 0): esfera', 'p (ℓ = 1): dois lóbulos', 'd (ℓ = 2): quatro lóbulos (ou dois e um anel)'][k], itens: minis.filter((m) => m.l === k) }))
      .filter((g) => g.itens.length),
  );

  let cartao: CartaoItem | undefined = $state();
  let escolhido = $state<(typeof minis)[number] | null>(null);
  function abrir(m: (typeof minis)[number], ev: MouseEvent) {
    escolhido = m;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }

  // ---------- 3D sob demanda ----------
  let em3D = $state<string | null>(null);
  let carregar3D = $state<Promise<typeof import('../tlv-e-tom/Orbital3DVisor.svelte')> | null>(null);
  function ver3D(id: string) {
    em3D = id;
    if (!carregar3D) carregar3D = import('../tlv-e-tom/Orbital3DVisor.svelte');
    cartao?.fechar();
  }
  const nomeL = ['s', 'p', 'd', 'f'];
</script>

<div class="formas" data-area="estrutura" role="group" aria-label={descricao}>
  <div class="barra3d">
    <button type="button" class="botao botao-secundario" aria-expanded={em3D !== null} onclick={() => (em3D ? (em3D = null) : ver3D(orbitais.includes('2pz') ? '2pz' : orbitais[0]))}>
      {em3D ? 'Fechar o 3D' : 'Girar em 3D'}
    </button>
    <span class="legenda">A versão 3D só é baixada ao clicar; as miniaturas funcionam sem ela.</span>
  </div>

  {#if em3D && carregar3D}
    <div class="palco3d">
      <div class="troca" role="group" aria-label="Escolher o orbital em 3D">
        {#each orbitais as id (id)}
          {@const r = rotuloDe(id)}
          <button type="button" class="pilula" aria-pressed={em3D === id} onclick={() => (em3D = id)}>
            <span class="mono">{id.slice(0, 2)}{#if r.sub}<sub>{r.sub}</sub>{/if}</span>
          </button>
        {/each}
      </div>
      {#await carregar3D}
        <p class="legenda" role="status">Carregando o 3D…</p>
      {:then mod}
        <div class="tela3d">
          <mod.default tipo={em3D} descricao={`Orbital ${nomeTexto(em3D)} em 3D, com z na vertical e x para a direita. ${orbital(em3D).nos} Arraste para girar.`} />
        </div>
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho; as miniaturas mostram o mesmo orbital em corte.</p>
      {/await}
    </div>
  {/if}

  {#each grupos as g (g.l)}
    <div class="grupo">
      <span class="rotulo">{g.nome}</span>
      <div class="linha">
        {#each g.itens as m (m.id)}
          {@const r = rotuloDe(m.id)}
          {@const [eh, ev] = EIXOS[m.c.plano]}
          <button type="button" class="mini" aria-label={`Orbital ${nomeTexto(m.id)}, mℓ ${r.ml}, corte no plano ${m.c.plano}: toque para ver n, ℓ e os nós`} onclick={(e) => abrir(m, e)}>
            <svg viewBox="-50 -50 100 100" aria-hidden="true">
              <line x1="-46" y1="0" x2="46" y2="0" class="eixo" />
              <line x1="0" y1="-46" x2="0" y2="46" class="eixo" />
              <text x="47" y="-3" class="texto-eixo" text-anchor="end">{eh}</text>
              <text x="4" y="-38" class="texto-eixo">{ev}</text>
              {#each m.c.fases as f}
                <path d={caminhoSVG(f, m.escala)} class={f.sinal > 0 ? 'fase-mais' : 'fase-menos'} fill-rule="evenodd" />
              {/each}
              <circle r="1.8" class="nucleo" />
              {#if m.c.plano === 'xy'}<text x="-46" y="-36" class="texto-eixo">z ⊙</text>{/if}
              <!-- barra de escala: 5 a₀ (igual em todas as miniaturas) -->
              <line x1="-46" x2={-46 + 5 * m.escala} y1="45" y2="45" class="barra-escala" />
            </svg>
            <span class="mono nome">{m.id.slice(0, 2)}{#if r.sub}<sub>{r.sub}</sub>{/if}</span>
            <span class="ml">mℓ {r.ml} · corte {m.c.plano}</span>
          </button>
        {/each}
      </div>
    </div>
  {/each}

  <p class="legenda nota">
    Mesma escala em todas (barra = 5 a₀). Cheio = fase +, tracejado = fase −: é o sinal de ψ, não carga. Toque numa forma para os detalhes.
  </p>
</div>

<CartaoItem bind:this={cartao} rotulo={escolhido ? `Orbital ${nomeTexto(escolhido.id)}` : 'Orbital'}>
  {#if escolhido}
    {@const r = rotuloDe(escolhido.id)}
    <strong class="titulo-cartao">Orbital <span class="mono">{escolhido.id.slice(0, 2)}{#if r.sub}<sub>{r.sub}</sub>{/if}</span></strong>
    <p class="legenda">Corte no plano {escolhido.c.plano}{escolhido.c.plano === 'xy' ? ' (vista de cima: z sai da tela; os lóbulos deste orbital estão fora do eixo z, por isso o 3D mostra melhor)' : ' (z na vertical)'}. Funções hidrogenoides (Z = 1); orbital não é trajetória: a linha marca onde |ψ| vale uma fração do máximo.</p>
    <p class="mono">n = {escolhido.n} · ℓ = {escolhido.l} ({nomeL[escolhido.l]}) · mℓ {r.combinacao ? `= combinação de ${r.ml.replace('±', '+')} e ${r.ml.replace('±', '−')}` : '= 0'}</p>
    <p>
      Nós: {escolhido.n - escolhido.l - 1} radia{escolhido.n - escolhido.l - 1 === 1 ? 'l' : 'is'} (n − ℓ − 1) e {escolhido.l} angula{escolhido.l === 1 ? 'r' : 'res'} (ℓ);
      {escolhido.n - 1} no total (n − 1).
    </p>
    <p>{escolhido.o.nos}</p>
    {#if escolhido.l > 0}
      <p class="legenda">Quase todos os orbitais reais são combinações de +mℓ e −mℓ; p<sub>z</sub> e d<sub>z²</sub> correspondem ao próprio mℓ = 0 (Miessler, 5ª ed., p. 20).</p>
    {/if}
    <button type="button" class="botao botao-secundario" onclick={() => ver3D(escolhido!.id)}>Ver em 3D</button>
  {/if}
</CartaoItem>

<style>
  .formas {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: grid;
    gap: var(--espaco-1);
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .mini {
    display: grid;
    justify-items: center;
    gap: 2px;
    width: 92px;
    padding: var(--espaco-1);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .mini:hover {
    border-color: var(--area);
  }
  .mini:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .mini svg {
    width: 80px;
    height: 80px;
  }
  .nome {
    font-size: var(--tamanho-rotulo);
  }
  .eixo {
    stroke: var(--borda);
    stroke-width: 0.8;
  }
  .fase-mais {
    fill: var(--area);
    fill-opacity: 0.35;
    stroke: var(--area);
    stroke-width: 1.4;
  }
  .fase-menos {
    fill: var(--texto-secundario);
    fill-opacity: 0.25;
    stroke: var(--texto-secundario);
    stroke-width: 1.4;
    stroke-dasharray: 3 2;
  }
  .nucleo {
    fill: var(--texto);
  }
  .texto-eixo {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-style: italic;
  }
  .barra-escala {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .ml {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
    text-align: center;
  }
  .titulo-cartao {
    color: var(--texto);
  }
  .palco3d {
    display: grid;
    gap: var(--espaco-2);
    max-width: 420px;
  }
  .tela3d {
    width: 100%;
    aspect-ratio: 1;
  }
  .barra3d {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .barra3d button {
    min-width: 9rem; /* o rótulo troca (Girar/Fechar) sem mudar a largura */
  }
  .troca {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
    font-weight: 600;
  }
  .nota {
    margin: 0;
  }
</style>
