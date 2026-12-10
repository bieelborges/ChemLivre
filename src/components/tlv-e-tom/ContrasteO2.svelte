<script lang="ts">
  // ============================================================
  // ContrasteO2.svelte — cena "O₂: a estrutura de Lewis prevê diamagnético, o ímã diz paramagnético".
  //
  // Três quadros lado a lado, todos lidos do modelo (nada digitado):
  //  1. Lewis (pares localizados): ligações e pares isolados de lewisDiatomica() → todos emparelhados → "diamagnético";
  //  2. TOM: o diagrama de OM preenchido pelas regras (DiagramaEnergia só leitura), com os elétrons sozinhos em realce;
  //  3. o ímã: um esquema geométrico (sem escala). "Ligar o ímã" puxa a gota se a espécie é paramagnética.
  // O botão N₂ mostra o caso em que os dois modelos concordam: o conflito é só do O₂.
  // Rigor (revisão de 28/11/2026, achado 3): quem prevê "diamagnético" é a estrutura de Lewis; versões mais elaboradas
  // da ligação de valência também descrevem o O₂ (Miessler, p. 128). A figura não diz que "a TLV está errada".
  // ============================================================
  import DiagramaEnergia from '../DiagramaEnergia.svelte';
  import { especie as buscarEspecie, niveis, preenchimentoCerto, magnetismo } from '../../lib/tom';
  import { lewisDiatomica, magnetismoComFonte } from '../../lib/tom-figuras';
  import { eletronsNoOrbital } from '../../lib/diagrama-energia';

  interface Props {
    /** espécie inicial: "O2" (o conflito) ou "N2" (os modelos concordam) */
    especie?: 'O2' | 'N2';
    descricao: string;
  }
  let { especie = 'O2', descricao }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  let id = $state<'O2' | 'N2'>(especie);
  let ima = $state(false);

  const esp = $derived(buscarEspecie(id));
  const lewis = $derived(lewisDiatomica(id)!);
  const oms = $derived(niveis(id));
  const ocupacao = $derived(preenchimentoCerto(id));
  const tom = $derived(magnetismo(ocupacao));
  const medido = $derived(magnetismoComFonte(id));
  // níveis com elétron sozinho: são eles que a figura realça
  const sozinhos = $derived(oms.filter((n) => (ocupacao[n.id] ?? []).some((o) => eletronsNoOrbital(o) === 1)).map((n) => n.id));
  const atraido = $derived(ima && medido.valor === 'para');
  const nomeMag = (t: 'para' | 'dia' | null) => (t === 'para' ? 'paramagnético' : t === 'dia' ? 'diamagnético' : 'sem dado');
  const simbolo = $derived(esp.formula.replace(/[₂⁺⁻]/g, ''));

  function trocar(x: 'O2' | 'N2') {
    id = x;
    ima = false;
  }

  // ---------- desenho de Lewis (coordenadas do SVG, 240 × 120) ----------
  const XA = 85;
  const XB = 155;
  const YC = 60;
  // pares isolados: distribuídos na metade de fora de cada átomo (ângulos de 90° a 270° para A, espelhados para B)
  function paresDe(lado: -1 | 1, n: number) {
    const lista: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let k = 0; k < n; k++) {
      const ang = ((n === 1 ? 180 : 120 + (120 * k) / (n - 1)) * Math.PI) / 180; // 120°..240°: lado de fora
      const cx = Math.cos(ang) * 26 * (lado === -1 ? 1 : -1);
      const cy = Math.sin(ang) * 26;
      const px = -Math.sin(ang) * 4;
      const py = Math.cos(ang) * 4;
      const x0 = (lado === -1 ? XA : XB) + cx;
      lista.push({ x1: x0 + px, y1: YC + cy + py, x2: x0 - px, y2: YC + cy - py });
    }
    return lista;
  }
  const linhasDaLigacao = $derived(Array.from({ length: lewis.ligacoes }, (_, k) => YC + (k - (lewis.ligacoes - 1) / 2) * 9));
</script>

<section class="contraste cartao" aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`}>
  <header class="topo">
    <h3 id={`${uid}-t`}>Lewis × OM × ímã</h3>
    <p id={`${uid}-d`} class="so-leitor">{descricao}</p>
    <div class="pilulas" role="group" aria-label="Escolha a molécula">
      <button type="button" class="pilula" aria-pressed={id === 'O2'} onclick={() => trocar('O2')}>O₂</button>
      <button type="button" class="pilula" aria-pressed={id === 'N2'} onclick={() => trocar('N2')}>N₂</button>
    </div>
  </header>

  <div class="quadros">
    <!-- 1. Lewis -->
    <figure class="quadro">
      <figcaption class="rotulo">Lewis</figcaption>
      <svg viewBox="0 0 240 120" role="img" aria-label={`Estrutura de Lewis do ${esp.formula}: ligação ${lewis.ligacoes === 3 ? 'tripla' : 'dupla'} e ${lewis.paresIsolados} par(es) isolado(s) em cada átomo; todos os elétrons em pares.`}>
        {#each linhasDaLigacao as y}
          <line x1={XA + 14} y1={y} x2={XB - 14} y2={y} class="ligacao" />
        {/each}
        <text x={XA} y={YC} class="atomo" text-anchor="middle" dominant-baseline="central">{simbolo}</text>
        <text x={XB} y={YC} class="atomo" text-anchor="middle" dominant-baseline="central">{simbolo}</text>
        {#each [...paresDe(-1, lewis.paresIsolados), ...paresDe(1, lewis.paresIsolados)] as p}
          <circle cx={p.x1} cy={p.y1} r="3" class="eletron" />
          <circle cx={p.x2} cy={p.y2} r="3" class="eletron" />
        {/each}
      </svg>
      <p class="veredito">Prevê <strong>diamagnético</strong></p>
    </figure>

    <!-- 2. TOM -->
    <figure class="quadro">
      <figcaption class="rotulo">Orbitais moleculares</figcaption>
      <DiagramaEnergia
        niveis={oms}
        {ocupacao}
        realce={sozinhos.length ? sozinhos : null}
        descricao={`Diagrama de orbitais moleculares do ${esp.formula}, só leitura.${sozinhos.length ? ` Elétrons sozinhos em ${sozinhos.join(', ')}.` : ' Nenhum elétron sozinho.'}`}
      />
      <p class="veredito">
        {tom.desemparelhados} sozinho(s) → prevê <strong>{nomeMag(tom.tipo)}</strong>
      </p>
    </figure>

    <!-- 3. o ímã (esquema geométrico, sem escala) -->
    <figure class="quadro">
      <figcaption class="rotulo">Ímã (esquema)</figcaption>
      <svg viewBox="0 0 240 150" role="img" aria-label={`Ímã ${ima ? 'ligado' : 'desligado'}. ${ima ? (atraido ? `A gota de ${esp.formula} líquido é puxada para entre os polos.` : `A gota de ${esp.formula} não é atraída.`) : 'Ligue o ímã para ver.'}`}>
        <!-- ímã em U, polos N e S -->
        <path d="M60 20 h40 v70 h40 v-70 h40 v110 h-120 Z" class="ima" />
        <rect x="60" y="20" width="40" height="22" class="polo-n" />
        <rect x="140" y="20" width="40" height="22" class="polo-s" />
        <text x="80" y="31" class="letra-polo" text-anchor="middle" dominant-baseline="central">N</text>
        <text x="160" y="31" class="letra-polo" text-anchor="middle" dominant-baseline="central">S</text>
        {#if ima}
          <!-- linhas de campo entre os polos (tracejadas: indicam o campo, não um objeto) -->
          {#each [14, 22, 30] as y}<line x1="100" y1={y + 12} x2="140" y2={y + 12} class="campo" />{/each}
        {/if}
        <!-- a gota: sai do lado e vai para o vão entre os polos quando é atraída -->
        <g class="gota" class:puxada={atraido}>
          <path d="M0 -12 C 7 -2 9 4 9 8 A 9 9 0 0 1 -9 8 C -9 4 -7 -2 0 -12 Z" class="liquido" />
          <text x="0" y="22" class="nome-gota" text-anchor="middle">{esp.formula}(l)</text>
        </g>
      </svg>
      <button type="button" class="pilula" aria-pressed={ima} onclick={() => (ima = !ima)}>{ima ? 'Desligar o ímã' : 'Ligar o ímã'}</button>
      <p class="veredito" aria-live="polite">
        {#if !ima}
          
        {:else if atraido}
          Atraído: <strong>paramagnético</strong>.
        {:else}
          Não é atraído: <strong>diamagnético</strong>.
        {/if}
      </p>
    </figure>
  </div>

  <p class="placar" aria-live="polite">
    Lewis: <strong>diamagnético</strong> · TOM: <strong>{nomeMag(tom.tipo)}</strong> · medido: <strong>{nomeMag(medido.valor)}</strong>
    — {nomeMag(tom.tipo) === 'diamagnético' ? 'os dois modelos concordam.' : 'só a TOM acerta, sem ajuste.'}
  </p>
  <details class="fonte">
    <summary>Fontes</summary>
    <p class="legenda">
      O₂ líquido entre os polos de um ímã e a previsão de Lewis: Miessler, 5ª ed., p. 122 e 128; para e diamagnético: p. 125; medido: {medido.fonte}.
    </p>
  </details>
</section>

<style>
  .fonte summary {
    cursor: pointer;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .contraste {
    container-type: inline-size; /* as colunas dependem da largura do CARTÃO, não da tela */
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
  .topo h3 {
    margin: 0;
  }
  .pilulas {
    display: flex;
    gap: var(--espaco-1);
  }
  .pilula {
    min-width: 7.5rem;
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
    justify-self: start;
  }
  .pilula[aria-pressed='true'] {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
    font-weight: 600;
  }
  .quadros {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  /* três colunas só com o cartão largo (≥ 900 px), e a do diagrama mais larga (os rótulos "π*2p antiligante" precisam de espaço;
     revisão de 09/12/2026, achado 8: a 1280 px eles cobriam o botão do ímã) */
  @container (min-width: 640px) {
    .quadros {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr);
    }
  }
  .quadro {
    margin: 0;
    display: grid;
    align-content: start;
    gap: var(--espaco-2);
    padding: var(--espaco-2) 0;
    border-top: var(--borda-fina) solid var(--borda);
    min-width: 0;
  }
  @container (min-width: 640px) {
    .quadro {
      padding: var(--espaco-3);
      border: var(--borda-fina) solid var(--borda);
      border-radius: var(--raio-sm);
    }
  }
  .quadro svg {
    width: 100%;
    max-width: 200px;
    margin-inline: auto;
  }
  .veredito,
  .placar {
    margin: 0;
  }
  .placar {
    padding: var(--espaco-2) var(--espaco-3);
    border-left: var(--contorno-foco) solid var(--destaque);
    background: var(--fundo);
  }
  .ligacao {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .atomo {
    fill: var(--texto);
    font-family: var(--fonte-texto); /* na fonte mono o O parece um zero */
    font-size: 26px;
    font-weight: 700;
  }
  .eletron {
    fill: var(--texto);
  }
  .ima {
    fill: var(--fundo);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .polo-n {
    fill: var(--erro-suave);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .polo-s {
    fill: var(--destaque-suave);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .letra-polo {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-weight: 700;
    font-size: 14px;
  }
  .campo {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 4 3;
  }
  .gota {
    transform: translate(30px, 120px);
  }
  .gota.puxada {
    transform: translate(120px, 44px);
  }
  @media (prefers-reduced-motion: no-preference) {
    .gota {
      transition: transform 600ms ease-in;
    }
  }
  .liquido {
    fill: var(--destaque);
    fill-opacity: 0.55;
    stroke: var(--destaque-texto);
    stroke-width: 1.5;
  }
  .nome-gota {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 11px;
  }
</style>
