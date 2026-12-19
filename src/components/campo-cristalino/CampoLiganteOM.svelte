<script lang="ts">
  // ============================================================
  // CampoLiganteOM.svelte — de onde vem Δo na teoria do campo ligante: o diagrama de OM do octaedro, montado pela SIMETRIA.
  // (Miessler, 5ª ed., 10.3.1, p. 357–363; Tab. 10.4, Fig. 10.5, 10.7 e 10.10.)
  //
  // Três camadas, de cima para baixo:
  //   1. a redução de Γσ (seis orbitais σ dos ligantes) com a tabela de caracteres de Oh → A1g + Eg + T1u (p. 357);
  //      nos modos π, também Γπ → T1g + T2g + T1u + T2u (p. 360). As contas são do modelo (reduzir), não desta tela;
  //   2. o diagrama de OM: metal (d, s, p) à esquerda, grupos de orbitais dos ligantes (GOL) à direita, complexo no meio.
  //      Tocar numa simetria (a1g, eg, t1u, t2g) acende as linhas que unem o orbital do metal e o GOL de MESMA simetria
  //      e abre, ao lado, o desenho do GOL (sinais dos lobos). t2g não tem GOL σ: fica não ligante;
  //   3. a chave σ / π-doador / π-receptor move t2g (Δo encolhe ou cresce) e a série espectroquímica embaixo.
  // Diagrama QUALITATIVO: só a ordem dos níveis vem do livro (niveisOM e ENERGIAS_DE_PARTIDA, em src/lib/campo-cristalino.ts).
  //
  // Teclado: só botões (Tab, Enter/Espaço); o desenho é imagem (role="img") com descrição que muda com o estado.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    COMPLEXOS_AOM,
    ENERGIAS_DE_PARTIDA,
    GAMMA_PI,
    GAMMA_SIGMA,
    ORBITAIS_DO_METAL,
    SERIE,
    TABELA_OH,
    cm,
    deltaAOM,
    niveisOM,
    reduzir,
    somaDeIrreps,
    type LiganteSerie,
    type NivelOM,
    type TipoLigante,
  } from '../../lib/campo-cristalino';
  import { url as caminho } from '../../lib/caminhos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const TIPOS: { id: TipoLigante; rotulo: string }[] = [
    { id: 'π-doador', rotulo: 'π-doador' },
    { id: 'σ-doador', rotulo: 'Só σ' },
    { id: 'π-receptor', rotulo: 'π-receptor' },
  ];
  let tipo = $state<TipoLigante>('σ-doador');
  const temPi = $derived(tipo !== 'σ-doador');

  // ---------- 1. redução das representações (modelo) ----------
  const REDUCAO_SIGMA = reduzir(GAMMA_SIGMA);
  const REDUCAO_PI = reduzir(GAMMA_PI);
  const opCurta = (o: string) => o.replace(/\(=.*\)/, '');

  // ---------- 2. simetria em foco ----------
  type Sim = 'A1g' | 'Eg' | 'T1u' | 'T2g';
  const SIMETRIAS: { id: Sim; rotulo: string; sub: string }[] = [
    { id: 'A1g', rotulo: 'a', sub: '1g' },
    { id: 'Eg', rotulo: 'e', sub: 'g' },
    { id: 'T1u', rotulo: 't', sub: '1u' },
    { id: 'T2g', rotulo: 't', sub: '2g' },
  ];
  let foco = $state<Sim>('Eg');
  const emSigma = (s: Sim) => (REDUCAO_SIGMA.find((r) => r.nome === s)?.n ?? 0) > 0;
  const emPi = (s: Sim) => (REDUCAO_PI.find((r) => r.nome === s)?.n ?? 0) > 0;

  // ---------- desenho (px; qualitativo) ----------
  const niveis = $derived(niveisOM(tipo));
  const W = 392;
  const H = 300;
  const E_MIN = -6.2;
  const E_MAX = 7.2;
  const yDe = (e: number) => 22 + ((E_MAX - e) / (E_MAX - E_MIN)) * (H - 44);
  const ORB = 13;
  const VAO = 4;
  const larg = (n: number) => n * ORB + (n - 1) * VAO;
  const X_M = 40; // começo da coluna do metal
  const X_C = 180; // CENTRO da coluna do complexo
  const X_L = 288; // começo da coluna dos ligantes
  const linhasDe = (x: number, y: number, n: number) => Array.from({ length: n }, (_, k) => ({ x1: x + k * (ORB + VAO), x2: x + k * (ORB + VAO) + ORB, y1: y, y2: y }));

  // orbitais de partida do metal: d (Eg + T2g), s (A1g), p (T1u) — Fig. 10.5, p. 359
  const METAL: { id: 'd' | 's' | 'p'; n: number; e: number; sims: Sim[] }[] = [
    { id: 'd', n: 5, e: ENERGIAS_DE_PARTIDA.d, sims: ['Eg', 'T2g'] },
    { id: 's', n: 1, e: ENERGIAS_DE_PARTIDA.s, sims: ['A1g'] },
    { id: 'p', n: 3, e: ENERGIAS_DE_PARTIDA.p, sims: ['T1u'] },
  ];
  const metalDe = (s: string) => METAL.find((m) => (m.sims as string[]).includes(s))!;
  const ySigma = yDe(ENERGIAS_DE_PARTIDA.sigma);
  const yPi = $derived(tipo === 'π-doador' ? yDe(ENERGIAS_DE_PARTIDA.piCheio) : yDe(ENERGIAS_DE_PARTIDA.piVazio));

  /** linhas de correlação de um nível do complexo: do orbital do metal e do GOL de mesma simetria */
  function correlacoes(nv: NivelOM) {
    const y = yDe(nv.energia);
    const xe = X_C - larg(nv.orbitais) / 2;
    const xd = X_C + larg(nv.orbitais) / 2;
    // t1g + t2u (só nos modos π): nenhum orbital do metal tem essa simetria; só a linha do GOL π (Fig. 10.7, p. 360–361)
    if (nv.id === 't1g-t2u') return [{ x1: X_L, y1: yPi, x2: xd, y2: y }];
    const m = metalDe(nv.simetria);
    const out: { x1: number; y1: number; x2: number; y2: number }[] = [{ x1: X_M + larg(m.n), y1: yDe(m.e), x2: xe, y2: y }];
    if (emSigma(nv.simetria as Sim)) out.push({ x1: X_L, y1: ySigma, x2: xd, y2: y });
    else if (nv.simetria === 'T2g' && temPi) out.push({ x1: X_L, y1: yPi, x2: xd, y2: y });
    return out;
  }
  const t2g = $derived(niveis.find((n) => n.id === 't2g')!);
  const egA = $derived(niveis.find((n) => n.id === 'eg*')!);

  const RESUMO: Record<TipoLigante, string> = {
    'σ-doador':
      'Só σ: os 12 elétrons dos ligantes vão para a1g, eg e t1u (ligantes, com caráter de ligante). t2g não tem GOL σ e fica não ligante; Δo vai de t2g a eg*.',
    'π-doador':
      'π-doador: os GOL π cheios (simetria T2g) ficam abaixo de t2g. O par ligante desce, com caráter de ligante; o t2g* dos elétrons d sobe e Δo encolhe. Os GOL π de simetria T1g e T2u não têm parceiro no metal e ficam não ligantes, cheios.',
    'π-receptor':
      'π-receptor: os GOL π* vazios (T2g) ficam acima. O t2g dos elétrons d vira ligante e desce (retrodoação); o t2g* vazio sobe além de eg*. Δo cresce. Os π* de simetria T1g e T2u ficam não ligantes e vazios.',
  };

  // ---------- GOL desenhado (um membro de cada conjunto), sinais dos lobos que casam com o orbital do metal ----------
  // posições: z na vertical, x na horizontal, y em perspectiva (docs/regras/UX_VISUAL.md, regra 8)
  const P = { '+z': [60, 14], '-z': [60, 106], '+x': [106, 60], '-x': [14, 60], '+y': [84, 42], '-y': [36, 78] } as const;
  type Pos = keyof typeof P;
  const GOL: Record<Sim, { sinais: Partial<Record<Pos, 1 | -1>>; parceiro: string } | null> = {
    A1g: { sinais: { '+z': 1, '-z': 1, '+x': 1, '-x': 1, '+y': 1, '-y': 1 }, parceiro: 's' },
    Eg: { sinais: { '+x': 1, '-x': 1, '+y': -1, '-y': -1 }, parceiro: 'dx²−y²' },
    T1u: { sinais: { '+z': 1, '-z': -1 }, parceiro: 'pz' },
    T2g: null,
  };
  const gol = $derived(GOL[foco]);

  const TEXTO_FOCO = $derived.by(() => {
    const metal = ORBITAIS_DO_METAL[foco];
    if (foco === 'A1g') return `Os seis σ em fase formam um GOL de simetria A1g, que casa com o s do metal: nascem a1g (ligante) e a1g* (antiligante).`;
    if (foco === 'Eg') return `Dois GOL de simetria Eg casam com ${metal}: nascem eg (ligante, cheio) e eg* (antiligante, de caráter do metal). Desenhado: o par do dx²−y², sinais iguais aos lobos do orbital.`;
    if (foco === 'T1u') return `Três GOL de simetria T1u casam com ${metal}: nascem t1u e t1u*. Desenhado: o par do pz (lobo + em cima, − embaixo).`;
    return temPi
      ? `Nenhum GOL σ tem simetria T2g, mas Γπ tem: os GOL π (${tipo === 'π-doador' ? 'cheios' : 'π*, vazios'}) casam com ${metal} e movem t2g.`
      : `Γσ não contém T2g: ${metal} não encontram GOL σ e ficam NÃO ligantes, na energia dos d do metal.`;
  });

  // ---------- série ----------
  const curto = (l: string) => l.replace(/\s*\(.*\)$/, '');
  const SIGLA: Record<TipoLigante, string> = { 'π-receptor': 'π-rec.', 'σ-doador': 'σ', 'π-doador': 'π-doa.' };
  let cartao: CartaoItem | undefined = $state();
  let aberto = $state<LiganteSerie | null>(null);
  const cr = $derived(aberto ? COMPLEXOS_AOM.find((c) => c.metal === 'Cr³⁺' && curto(aberto!.ligante) === c.ligante.replace(/\s*\(.*\)$/, '')) : undefined);
  function abrir(l: LiganteSerie, el: HTMLElement) {
    aberto = l;
    cartao?.abrir(el);
  }

  const descricaoDesenho = $derived(
    `Diagrama de orbitais moleculares qualitativo do octaedro, ligante ${tipo}. Metal à esquerda: d, s e p. Ligantes à direita: seis orbitais σ` +
      (tipo === 'π-doador' ? ' e orbitais π cheios' : tipo === 'π-receptor' ? ' e orbitais π* vazios' : '') +
      '. No complexo, de baixo para cima: ' +
      niveis.map((n) => `${n.rotulo} (${n.carater === 'nao-ligante' ? 'não ligante' : n.carater}${n.ocupacao === 'pares-dos-ligantes' ? ', cheio com pares dos ligantes' : n.ocupacao === 'eletrons-d' ? ', recebe os elétrons d' : ', vazio'})`).join(', ') +
      `. Em destaque, as linhas da simetria ${foco}.`,
  );
</script>

<section class="cl cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Tipo de ligante">
    {#each TIPOS as t (t.id)}
      <button type="button" class="botao chip" aria-pressed={tipo === t.id} onclick={() => (tipo = t.id)}>{t.rotulo}</button>
    {/each}
  </div>

  <!-- 1. redução de Γ com a tabela de Oh -->
  <div class="reducao">
    <div class="rolagem" role="region" aria-label="Representações redutíveis dos orbitais dos ligantes em Oh" tabindex="0">
      <table>
        <thead>
          <tr><th scope="col">O<sub>h</sub></th>{#each TABELA_OH.operacoes as o (o)}<th scope="col">{opCurta(o)}</th>{/each}</tr>
        </thead>
        <tbody>
          <tr><th scope="row">Γ<sub>σ</sub></th>{#each GAMMA_SIGMA as c, k (k)}<td>{c}</td>{/each}</tr>
          {#if temPi}<tr><th scope="row">Γ<sub>π</sub></th>{#each GAMMA_PI as c, k (k)}<td>{c}</td>{/each}</tr>{/if}
        </tbody>
      </table>
    </div>
    <p class="resultado">
      Reduzindo: Γ<sub>σ</sub> = <span class="mono">{somaDeIrreps(REDUCAO_SIGMA)}</span>{#if temPi}; Γ<sub>π</sub> = <span class="mono">{somaDeIrreps(REDUCAO_PI)}</span>{/if}.
      <a href={caminho('/inorganica/simetria#reducao-de-representacao')}>Como reduzir a representação (módulo 3)</a>
    </p>
  </div>

  <!-- 2. simetria em foco -->
  <div class="grupo" role="group" aria-label="Simetria em destaque no diagrama">
    {#each SIMETRIAS as s (s.id)}
      <button type="button" class="botao chip sim" aria-pressed={foco === s.id} onclick={() => (foco = s.id)}>
        {s.rotulo}<sub>{s.sub}</sub>
      </button>
    {/each}
  </div>

  <div class="corpo">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricaoDesenho}>
      <text class="cab" x={X_M + 40} y="12" text-anchor="middle">metal</text>
      <text class="cab" x={X_C} y="12" text-anchor="middle">complexo</text>
      <text class="cab" x={X_L + 45} y="12" text-anchor="middle">GOL</text>

      <!-- correlações: a simetria em foco acesa, as outras apagadas -->
      {#each niveis as nv (nv.id)}
        {#each correlacoes(nv) as c, k (k)}
          <line class="corr" class:acesa={nv.simetria === foco} {...c} />
        {/each}
      {/each}

      <!-- metal -->
      {#each METAL as m (m.id)}
        {#each linhasDe(X_M, yDe(m.e), m.n) as l, k (k)}<line class="nivel" class:acesa={(m.sims as string[]).includes(foco)} {...l} />{/each}
        <text class="rot" x={X_M - 6} y={yDe(m.e) + 4} text-anchor="end">{m.id}</text>
      {/each}

      <!-- ligantes: 6 σ cheios; π cheios (doador) ou π* vazios (receptor), só o conjunto T2g que encontra o metal -->
      {#each linhasDe(X_L, ySigma, 6) as l, k (k)}<line class="nivel" class:acesa={emSigma(foco)} {...l} />{/each}
      <text class="rot" x={X_L + 50} y={ySigma + 16} text-anchor="middle">σ ×6</text>
      {#if temPi}
        {#each linhasDe(X_L + 8, yPi, 3) as l, k (k)}<line class="nivel" class:vazio={tipo === 'π-receptor'} class:acesa={foco === 'T2g'} {...l} />{/each}
        <text class="rot" x={X_L + 33} y={yPi - 7} text-anchor="middle">{tipo === 'π-doador' ? 'π (T2g)' : 'π* (T2g)'}</text>
      {/if}

      <!-- complexo -->
      {#each niveis as nv (nv.id)}
        {@const y = yDe(nv.energia)}
        {@const x0 = X_C - larg(nv.orbitais) / 2}
        {#each linhasDe(x0, y, nv.orbitais) as l, k (k)}
          <line class="nivel" class:metal-d={nv.ocupacao === 'eletrons-d'} class:vazio={nv.ocupacao === 'vazio'} class:acesa={nv.simetria === foco} {...l} />
          {#if nv.ocupacao === 'pares-dos-ligantes'}
            <path class="e" d={`M${l.x1 + 4} ${y + 2} v-10 m-2.5 3.5 2.5 -3.5 2.5 3.5 M${l.x1 + 9} ${y - 8} v10 m-2.5 -3.5 2.5 3.5 2.5 -3.5`} />
          {/if}
        {/each}
        <!-- rótulo com índice: "t2g*" vira t + ₂g + * -->
        {#if nv.id === 't1g-t2u'}
          <text class="rot" x={X_C + larg(nv.orbitais) / 2 + 4} y={y + 4}>t<tspan class="ind" dy="3">1g</tspan><tspan dy="-3"> + t</tspan><tspan class="ind" dy="3">2u</tspan></text>
        {:else}
        <text class="rot" x={X_C + larg(3) / 2 + 6} y={y + 4}>{nv.rotulo[0]}<tspan class="ind" dy="3">{nv.rotulo.slice(1).replace('*', '')}</tspan><tspan dy="-3">{nv.rotulo.endsWith('*') ? '*' : ''}{nv.ocupacao === 'eletrons-d' ? ' (e⁻ d)' : ''}</tspan></text>
        {/if}
      {/each}

      <!-- Δo -->
      <line class="cota" x1={X_C - larg(3) / 2 - 10} x2={X_C - larg(3) / 2 - 10} y1={yDe(egA.energia)} y2={yDe(t2g.energia)} />
      <text class="rot forte" x={X_C - larg(3) / 2 - 14} y={(yDe(egA.energia) + yDe(t2g.energia)) / 2 + 4} text-anchor="end">Δo</text>
    </svg>

    <div class="lado">
      {#if gol}
        <svg class="gol" viewBox="0 0 120 120" role="img" aria-label={`GOL de simetria ${foco} desenhado para o ${gol.parceiro}: ` + Object.entries(gol.sinais).map(([p, s]) => `lobo ${s > 0 ? 'positivo' : 'negativo'} em ${p}`).join(', ')}>
          <line class="eixo" x1="60" y1="14" x2="60" y2="106" />
          <line class="eixo" x1="14" y1="60" x2="106" y2="60" />
          <line class="eixo" x1="36" y1="78" x2="84" y2="42" />
          <circle class="centro" cx="60" cy="60" r="4" />
          {#each Object.entries(gol.sinais) as [pos, s] (pos)}
            {@const [x, y] = P[pos as Pos]}
            <circle class="lobo" class:neg={s < 0} cx={x} cy={y} r="10" />
            <text class="sinal" class:neg={s < 0} x={x} y={y + 4} text-anchor="middle">{s > 0 ? '+' : '−'}</text>
          {/each}
          <text class="ax" x="66" y="12">z</text>
          <text class="ax" x="108" y="80">x</text>
        </svg>
      {/if}
      <p aria-live="polite">{TEXTO_FOCO}</p>
      <p class="resumo" aria-live="polite">{RESUMO[tipo]}</p>
      <p class="nota">Qualitativo: só a ordem dos níveis vem do livro. Barras com setas: pares dos ligantes; "(e⁻ d)": onde ficam os elétrons d do metal; tracejado: vazio. Miessler, 5ª ed., p. 357–363 (Tab. 10.4; Fig. 10.5, 10.10).</p>
    </div>
  </div>

  <div class="serie">
    <p class="eixo-serie"><span>maior Δo · campo forte</span><span>menor Δo · campo fraco</span></p>
    <ol class="ligantes">
      {#each SERIE as l (l.ligante)}
        <li>
          <button type="button" class="botao lig" class:realce={l.tipo === tipo} aria-label={`${l.ligante}: ${l.tipo}. Abrir ficha`} onclick={(e) => abrir(l, e.currentTarget)}>
            <span class="mono">{curto(l.ligante)}</span><span class="sigla">{SIGLA[l.tipo]}</span>
          </button>
        </li>
      {/each}
    </ol>
    <p class="nota">Série espectroquímica (Miessler, p. 379–380). Em realce: os ligantes do tipo escolhido acima. CO e CN⁻ empatam no topo.</p>
  </div>

  <CartaoItem bind:this={cartao} rotulo="Ficha do ligante" titulo={aberto ? aberto.ligante : ''}>
    {#if aberto}
      <p>Tipo: {aberto.tipo}.</p>
      {#if aberto.observacao}<p>{aberto.observacao}.</p>{/if}
      {#if aberto.empate_com}<p>Empata com {aberto.empate_com} na série.</p>{/if}
      {#if cr}
        <p>
          No {cr.complexo}: eσ = {cm(cr.e_sigma_cm)}, eπ = {cr.e_pi_cm === null ? '0' : (cr.e_pi_cm < 0 ? '−' : '') + cm(Math.abs(cr.e_pi_cm))} cm⁻¹;
          Δo = 3eσ − 4eπ = <span class="mono">{cm(deltaAOM(cr.e_sigma_cm, cr.e_pi_cm))} cm⁻¹</span> (Tab. 10.12, p. 382).
        </p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .cl {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .chip {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip.sim {
    min-width: 4rem; /* posição fixa: o rótulo não muda a largura */
    gap: 0;
  }
  .chip.sim sub {
    font-size: 12px;
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .reducao {
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .rolagem {
    overflow-x: auto;
    min-width: 0;
  }
  .rolagem:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  /* .rolagem na frente: vence a regra global das tabelas do texto (que as faz rolar sozinhas); quem rola é o .rolagem */
  .rolagem table {
    display: table;
    max-width: none;
    overflow: visible;
    border-collapse: collapse;
    font-family: var(--fonte-mono);
    font-size: 12px;
    color: var(--texto);
  }
  .rolagem th,
  .rolagem td {
    padding: 2px 5px;
    text-align: center;
    border-bottom: var(--borda-fina) solid var(--borda);
    white-space: nowrap;
  }
  thead th {
    color: var(--texto-secundario);
    font-weight: 400;
  }
  .resultado {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .resultado a {
    color: var(--destaque-texto);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  svg {
    width: 100%;
    max-width: 32rem;
    height: auto;
  }
  .nivel {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .nivel.metal-d {
    stroke: var(--texto);
    stroke-width: 3.5;
  }
  .nivel.vazio {
    stroke-dasharray: 3 3;
  }
  .nivel.acesa {
    stroke: var(--area);
  }
  .corr {
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .corr.acesa {
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .e {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    fill: none;
  }
  .cota {
    stroke: var(--area);
    stroke-width: 2;
  }
  .rot,
  .cab {
    font-size: 13px;
    font-family: var(--fonte-mono);
    fill: var(--texto);
  }
  .cab {
    fill: var(--texto-secundario);
  }
  .forte {
    font-weight: 700;
    fill: var(--area);
    paint-order: stroke; /* contorno da cor do fundo: o Δo fica legível sobre as linhas tracejadas */
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .ind {
    font-size: 10px;
  }
  .gol {
    max-width: 8.5rem;
  }
  .eixo {
    stroke: var(--borda);
  }
  .centro {
    fill: var(--texto);
  }
  .lobo {
    fill: var(--area);
    stroke: var(--area);
  }
  .lobo.neg {
    fill: var(--superficie);
  }
  .sinal {
    font-size: 14px;
    font-weight: 700;
    fill: var(--superficie);
  }
  .sinal.neg {
    fill: var(--area);
  }
  .ax {
    font-size: 12px;
    font-style: italic;
    fill: var(--texto-secundario);
  }
  .lado {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .lado p,
  .serie p {
    margin: 0;
  }
  .lado p[aria-live] {
    min-height: 4.5em; /* reserva espaço: os botões não pulam quando o texto muda */
  }
  .resumo {
    color: var(--texto-corpo);
  }
  .serie {
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .eixo-serie {
    display: flex;
    justify-content: space-between;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .ligantes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .lig {
    flex-direction: column;
    gap: 0;
    padding: var(--espaco-1) var(--espaco-2);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    line-height: 1.2;
  }
  .lig.realce {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  @media (pointer: coarse) {
    .lig {
      min-width: var(--altura-toque);
    }
  }
  .sigla {
    font-size: 12px;
    font-weight: 400;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .nota {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
    }
  }
</style>
