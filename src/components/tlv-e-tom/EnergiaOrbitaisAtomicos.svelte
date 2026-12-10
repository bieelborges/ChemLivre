<script lang="ts">
  // ============================================================
  // EnergiaOrbitaisAtomicos.svelte — gráfico "mapa de valores" das energias dos orbitais 2s e 2p, de Li a Ne.
  // Dados: Miessler, 5ª ed., Tabela 5.2, p. 133 (via src/data/tlv-e-tom.json); nada digitado aqui.
  //
  // Mostra por que a mistura s–p enfraquece de N₂ para O₂: a LACUNA 2s–2p cresce ao longo do período (p. 128).
  // Três modos combináveis (botões, como na Tabela periódica viva do módulo 1):
  //  - Tamanho: raio do ponto ∝ |energia| (de 6 a 30 px: o menor valor é o menor ponto);
  //  - Cor: a lacuna 2s–2p do elemento, numa escala de cor com legenda em espectro (Li e Be: sem 2p, "sem dado" tracejado);
  //  - Valor: o número escrito junto do ponto.
  // Tocar num ponto abre um cartão colado a ele. Teclado: Tab entra; ← → trocam de elemento; ↑ ↓ trocam 2s/2p; Enter abre.
  // ============================================================
  import '../estrutura-atomica/escala.css';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import EspectroLegenda from '../visuais/EspectroLegenda.svelte';
  import { pontosDosOrbitaisAtomicos, raiosDosPontos, FONTE_ENERGIAS_OA, RAIO_MINIMO, RAIO_MAXIMO } from '../../lib/tom-figuras';
  import { diferenca2s2p } from '../../lib/tom';
  import { celulasDeEscala, legendaDaEscala, variaveisDaEscala, formatar } from '../../lib/estrutura-atomica';

  type Modo = 'tamanho' | 'cor' | 'valor';
  const MODOS: Modo[] = ['tamanho', 'cor', 'valor'];
  interface Props {
    descricao: string;
    /** modos ligados ao abrir (padrão: tamanho e cor) */
    modo?: Modo[];
    /** família de cor da área (data-area) */
    area?: string;
  }
  let { descricao, modo = ['tamanho', 'cor'], area = 'estrutura' }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  let ligados = $state<Modo[]>([...modo]);
  const ligado = (m: Modo) => ligados.includes(m);
  const alternar = (m: Modo) => (ligados = ligado(m) ? ligados.filter((x) => x !== m) : MODOS.filter((x) => x === m || ligados.includes(x)));

  // ---------- dados ----------
  const pontos = pontosDosOrbitaisAtomicos();
  const simbolos = [...new Set(pontos.map((p) => p.simbolo))];
  const lacunas = simbolos.map((s) => diferenca2s2p(s)); // null para Li e Be (sem 2p na tabela)
  const celulas = celulasDeEscala(lacunas, 'sequencial');
  const faixas = legendaDaEscala(lacunas);
  const raios = raiosDosPontos(pontos.map((p) => Math.abs(p.eV)));
  const lacunaDe = (s: string) => lacunas[simbolos.indexOf(s)];
  const corDe = (s: string) => celulas[simbolos.indexOf(s)];

  // ---------- escalas do desenho (calculadas dos dados) ----------
  // A largura do desenho acompanha a do cartão (no celular, ~340 px), para o texto não encolher e F e Ne não
  // ficarem escondidos numa rolagem (revisão de 09/12/2026, achado 9). Os raios encolhem na mesma proporção.
  let larguraMedida = $state(640);
  const LARGURA = $derived(Math.max(320, Math.min(760, larguraMedida)));
  const encolhe = $derived(Math.min(1, LARGURA / 640));
  const ALTURA = 400;
  const M = $derived({ esq: LARGURA < 500 ? 40 : 56, dir: LARGURA < 500 ? 56 : 84, topo: 36, baixo: 44 }); // à direita cabe o valor do ponto maior
  const eMax = 0;
  const eMin = Math.floor(Math.min(...pontos.map((p) => p.eV)) / 10) * 10; // arredonda para baixo, de 10 em 10 eV
  const x = $derived((s: string) => M.esq + ((simbolos.indexOf(s) + 0.5) * (LARGURA - M.esq - M.dir)) / simbolos.length);
  const y = (e: number) => M.topo + ((eMax - e) * (ALTURA - M.topo - M.baixo)) / (eMax - eMin);
  const marcasY = Array.from({ length: (eMax - eMin) / 10 + 1 }, (_, k) => eMax - k * 10);
  const linha = (orb: '2s' | '2p') =>
    pontos
      .filter((p) => p.orbital === orb)
      .map((p, k) => `${k ? 'L' : 'M'}${x(p.simbolo).toFixed(1)} ${y(p.eV).toFixed(1)}`)
      .join('');
  const extremosLacuna = (() => {
    const v = lacunas.map((l, k) => ({ l, s: simbolos[k] })).filter((o): o is { l: number; s: string } => o.l !== null);
    v.sort((a, b) => a.l - b.l);
    return { menor: v[0], maior: v[v.length - 1] };
  })();

  // ---------- foco (tabindex móvel) e cartão ----------
  let foco = $state(0);
  let aberto = $state<number | null>(null);
  let svg: SVGSVGElement | undefined = $state();
  let cartao: CartaoItem | undefined = $state();
  function abrir(i: number, el: Element) {
    aberto = i;
    foco = i;
    cartao?.abrir(el as HTMLElement);
  }
  function tecla(e: KeyboardEvent, i: number) {
    const p = pontos[i];
    let alvo: number | undefined;
    const doElemento = (s: string, orb: string) => pontos.findIndex((q) => q.simbolo === s && q.orbital === orb);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const k = simbolos.indexOf(p.simbolo) + (e.key === 'ArrowRight' ? 1 : -1);
      if (k >= 0 && k < simbolos.length) {
        const j = doElemento(simbolos[k], p.orbital);
        alvo = j >= 0 ? j : doElemento(simbolos[k], '2s');
      }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const j = doElemento(p.simbolo, e.key === 'ArrowUp' ? '2p' : '2s');
      if (j >= 0) alvo = j;
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrir(i, e.currentTarget as Element);
      return;
    } else return;
    e.preventDefault();
    if (alvo !== undefined) {
      foco = alvo;
      svg?.querySelector<SVGGElement>(`[data-i="${alvo}"]`)?.focus();
    }
  }
  const pa = $derived(aberto !== null ? pontos[aberto] : null);
  const nomeModos = $derived(ligados.length ? ligados.join(' + ') : 'só os pontos');
</script>

<section class="energias escala-viva cartao" data-area={area} style={variaveisDaEscala()} aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`}>
  <header class="topo">
    <h3 id={`${uid}-t`}>Energia dos orbitais 2s e 2p, de Li a Ne</h3>
    <p id={`${uid}-d`} class="so-leitor">{descricao}</p>
    <div class="pilulas" role="group" aria-label="Mostrar como (pode ligar vários juntos)">
      <span class="rotulo">Mostrar</span>
      {#each MODOS as m}
        <button type="button" class="pilula" aria-pressed={ligado(m)} onclick={() => alternar(m)}>{m === 'tamanho' ? 'Tamanho' : m === 'cor' ? 'Cor' : 'Valor'}</button>
      {/each}
    </div>
  </header>

  <div class="rolagem" bind:clientWidth={larguraMedida}>
    <svg bind:this={svg} viewBox={`0 0 ${LARGURA} ${ALTURA}`} role="group" aria-label={`Gráfico de energia dos orbitais 2s e 2p de Li a Ne, mostrando ${nomeModos}. Setas para andar entre os pontos, Enter para abrir.`}>
      <!-- eixo e grade horizontal -->
      {#each marcasY as e}
        <line x1={M.esq} x2={LARGURA - M.dir} y1={y(e)} y2={y(e)} class="grade" />
        <text x={M.esq - 8} y={y(e)} class="marca" text-anchor="end" dominant-baseline="central">{formatar(e, 0)}</text>
      {/each}
      <text x="12" y={M.topo - 18} class="titulo-eixo">energia (eV)</text>
      {#each simbolos as s}
        <text x={x(s)} y={ALTURA - 16} class="simbolo" text-anchor="middle">{s}</text>
      {/each}
      <!-- linhas de tendência (finas) e a lacuna 2s–2p de cada elemento (tracejada) -->
      <path d={linha('2s')} class="tendencia" />
      <path d={linha('2p')} class="tendencia p" />
      {#each simbolos as s}
        {@const p2 = pontos.find((p) => p.simbolo === s && p.orbital === '2p')}
        {@const s2 = pontos.find((p) => p.simbolo === s && p.orbital === '2s')}
        {#if p2 && s2}<line x1={x(s)} x2={x(s)} y1={y(p2.eV)} y2={y(s2.eV)} class="lacuna" />{/if}
      {/each}
      <!-- nomes das séries no começo de cada linha (o 1º ponto de cada uma) -->
      {#each ['2s', '2p'] as const as orb}
        {@const p0 = pontos.find((p) => p.orbital === orb)!}
        <text x={x(p0.simbolo) - 14} y={y(p0.eV) + (orb === '2s' ? 22 : -18)} class="nome-serie" text-anchor="end">{orb}</text>
      {/each}

      <!-- os pontos: cada um é um botão -->
      {#each pontos as p, i}
        {@const r = (ligado('tamanho') ? raios[i]! : 9) * encolhe}
        {@const c = corDe(p.simbolo)}
        {@const semCor = ligado('cor') && lacunaDe(p.simbolo) === null}
        <g
          class="ponto"
          class:aberto={aberto === i}
          data-i={i}
          role="button"
          tabindex={foco === i ? 0 : -1}
          aria-haspopup="dialog"
          aria-label={`${p.simbolo} ${p.orbital}: ${formatar(p.eV, 2)} eV${lacunaDe(p.simbolo) !== null ? `; lacuna 2s–2p ${formatar(lacunaDe(p.simbolo)!, 2)} eV` : '; sem 2p na tabela'}`}
          onclick={(e) => abrir(i, e.currentTarget)}
          onkeydown={(e) => tecla(e, i)}
          onfocus={() => (foco = i)}
        >
          <circle
            cx={x(p.simbolo)}
            cy={y(p.eV)}
            {r}
            class={semCor ? 'bola sem-dado' : 'bola'}
            style={ligado('cor') && !semCor ? `fill: ${c.fundo}` : ''}
          />
          <text x={x(p.simbolo)} y={y(p.eV)} class="orb" text-anchor="middle" dominant-baseline="central" style={ligado('cor') && !semCor && r > 14 ? `fill: ${c.texto}` : ''}>{r > 14 ? p.orbital : ''}</text>
          {#if ligado('valor')}
            <text x={x(p.simbolo) + r + 4} y={y(p.eV)} class="valor" dominant-baseline="central">{formatar(p.eV, 2)}</text>
          {/if}
        </g>
      {/each}
    </svg>
  </div>

  <div class="legenda bloco-legenda">
    {#if ligado('cor')}
      <p>Cor = lacuna 2s–2p do elemento (energia do 2p − energia do 2s):</p>
      <EspectroLegenda {faixas} casas={LARGURA < 500 ? 0 : 1} unidade="eV" />
    {/if}
    {#if ligado('tamanho')}<p>Ponto maior = orbital mais preso (energia mais negativa).</p>{/if}
    <p>Toque num ponto para ver o valor e a fonte.</p>
  </div>

  <CartaoItem bind:this={cartao} rotulo={pa ? `${pa.simbolo} ${pa.orbital}` : 'Ponto'} titulo={pa ? `${pa.simbolo} · ${pa.orbital}` : ''}>
    {#if pa}
      <p><span class="mono">{formatar(pa.eV, 2)} eV</span>: energia potencial média do orbital (negativa: o elétron está preso ao núcleo).</p>
      {#if lacunaDe(pa.simbolo) !== null}
        <p>Lacuna 2s–2p do {pa.simbolo}: <span class="mono">{formatar(lacunaDe(pa.simbolo)!, 2)} eV</span>.</p>
      {:else}
        <p>O {pa.simbolo} não tem elétron 2p no estado fundamental: a tabela não traz energia de 2p ("sem dado", nunca zero).</p>
      {/if}
      <p class="legenda">Fonte: Miessler, 5ª ed., Tabela 5.2, p. 133 (valores de Mann, Meek e Allen, 2000).</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .energias {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .topo h3 {
    margin: 0;
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .pilula {
    min-width: 5.5rem;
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
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
    font-weight: 600;
  }
  .rolagem {
    overflow-x: auto;
  }
  svg {
    display: block;
    width: 100%;
    min-width: 0;
    max-width: 520px;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .marca,
  .simbolo,
  .titulo-eixo,
  .nome-serie {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .simbolo {
    fill: var(--texto);
    font-size: 15px;
    font-weight: 700;
  }
  .nome-serie {
    fill: var(--texto);
    font-weight: 700;
  }
  .tendencia {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .tendencia.p {
    stroke-dasharray: 6 4;
  }
  .lacuna {
    stroke: var(--area);
    stroke-width: 2;
    stroke-dasharray: 2 3;
  }
  .ponto {
    cursor: pointer;
  }
  .ponto:focus-visible {
    outline: none;
  }
  .bola {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .bola.sem-dado {
    fill: var(--fundo);
    stroke: var(--texto-secundario);
    stroke-dasharray: 4 3;
  }
  .ponto:focus-visible .bola,
  .ponto.aberto .bola,
  .ponto:hover .bola {
    stroke: var(--destaque-texto);
    stroke-width: 3.5;
  }
  .orb {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 12px;
    pointer-events: none;
  }
  .valor {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 12px;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
  }
  .bloco-legenda {
    display: grid;
    gap: var(--espaco-1);
  }
  .bloco-legenda p {
    margin: 0;
  }
</style>
