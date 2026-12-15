<script lang="ts">
  // ============================================================
  // ExploradorDebyeHuckel.svelte — âncora (cena 1) e cena 3 do módulo 3 da Analítica.
  //
  // O aluno escolhe o sal (AgCl 1:1, Ba(IO₃)₂ 2:1, La(IO₃)₃ 3:1), o eletrólito inerte (KNO₃ ou MgSO₄) e a força iônica μ (0 a 0,1 M).
  // modo "ancora": atmosfera de contra-íons (esquema FORA DE ESCALA), curvas γ × √μ por carga e barras de solubilidade ideal × real.
  // modo "solubilidade": K⁰ps × K′ps = K⁰ps/(γM^m γA^n), as duas solubilidades e o íon comum.
  // Química: gammaDebyeHuckel e solubilidadeComAtividade (src/lib/analitica-atividade.ts; Skoog et al., 8ª ed., Eq. 10.1 a 10.6, p. 273–280).
  // Sem movimento (nada a reduzir em prefers-reduced-motion). Props: descricao (obrigatório), modo, sal, eletrolito
  // ============================================================
  import { ELETROLITOS, SAIS, cientifico, fmt, gammaDebyeHuckel, ionPorId, salPorId, solubilidadeComAtividade } from '../../lib/analitica-atividade';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';

  interface Props {
    descricao: string;
    modo?: 'ancora' | 'solubilidade';
    sal?: string;
    eletrolito?: string;
  }
  let { descricao, modo = 'ancora', sal = 'Ba(IO3)2', eletrolito = 'KNO3' }: Props = $props();

  const SAIS_TELA = SAIS.filter((s) => ['AgCl', 'Ba(IO3)2', 'La(IO3)3'].includes(s.id));
  const MUS = [0, 0.001, 0.005, 0.01, 0.02, 0.05, 0.1];
  const C_COMUM = 0.01; // íon comum do modo "solubilidade": 0,010 M do ânion do sal, como sal 1:1 de K⁺ (exemplo nosso)

  let idSal = $state(sal);
  let idEl = $state(eletrolito);
  let iMu = $state(5);
  let comum = $state(false);

  const s = $derived(salPorId(idSal));
  const el = $derived(ELETROLITOS.find((e) => e.id === idEl) ?? ELETROLITOS[0]);
  const mu = $derived(MUS[iMu]);
  const cEl = $derived(mu / el.fator_mu);
  const cat = $derived(ionPorId(s.cation));
  const ani = $derived(ionPorId(s.anion));
  const muTotal = $derived(mu + (comum && modo === 'solubilidade' ? C_COMUM : 0));
  const comumOpcoes = $derived(comum && modo === 'solubilidade' ? { cAnionComum: C_COMUM } : {});
  const r = $derived(solubilidadeComAtividade(s, muTotal, comumOpcoes));
  const rMax = $derived(solubilidadeComAtividade(s, 0.1 + (comum && modo === 'solubilidade' ? C_COMUM : 0), comumOpcoes));

  // ---- atmosfera iônica (esquema) ----
  const nOposto = $derived(mu === 0 ? 0 : Math.round(1 + 9 * Math.sqrt(mu / 0.1)));
  const nIgual = $derived(Math.round(nOposto / 3));
  function anel(n: number, raio: number, fase: number) {
    return Array.from({ length: n }, (_, k) => {
      const a = fase + (2 * Math.PI * k) / Math.max(1, n);
      return { x: Math.cos(a) * raio, y: Math.sin(a) * raio };
    });
  }
  const sinal = (z: number) => (z > 0 ? '+' : '−');
  const zAbs = (z: number) => Math.abs(z);

  // ---- curvas γ × √μ (um íon representativo por carga: K⁺ 0,3 nm, Ca²⁺ 0,6 nm, Fe³⁺ 0,9 nm; Tab. 10.2, p. 278) ----
  const CURVAS = [
    { z: 1, alfa: 0.3, nome: 'Z = 1 (K⁺)', traco: '' },
    { z: 2, alfa: 0.6, nome: 'Z = 2 (Ca²⁺)', traco: '7 4' },
    { z: 3, alfa: 0.9, nome: 'Z = 3 (Fe³⁺)', traco: '2 3' },
  ];
  const MARC = ['circle', 'square', 'triangle'];
  let larg = $state(560);
  const W = $derived(Math.max(280, larg));
  const ML = 40;
  const MR = 12;
  const HG = 190;
  const X = $derived(escala(0, Math.sqrt(0.1), ML, W - MR));
  const Y = escala(0, 1, HG - 30, 10);
  const pts = (z: number, alfa: number) =>
    Array.from({ length: 41 }, (_, i) => {
      const m = ((i / 40) * Math.sqrt(0.1)) ** 2;
      return `${X(Math.sqrt(m)).toFixed(1)},${Y(gammaDebyeHuckel(z, alfa, m).gamma).toFixed(1)}`;
    }).join(' ');
  const gAtual = (z: number, alfa: number) => gammaDebyeHuckel(z, alfa, mu).gamma;

  // ---- barras ----
  const escBarra = $derived(escala(0, rMax.sReal * 1.08, 0, 1));
  const bIdeal = $derived(Math.max(0.004, escBarra(r.sIdeal)));
  const bReal = $derived(Math.max(0.004, escBarra(r.sReal)));
  const kmax = $derived(Math.max(s.ksp, r.kpsAparente) * 1.05);

  const leitura = $derived(
    `${s.rotulo} em ${el.rotulo} com μ = ${fmt(mu, 3)} M${comum && modo === 'solubilidade' ? ` e ${fmt(C_COMUM, 2)} M de ${ani.rotulo} comum` : ''}: γ(${cat.rotulo}) = ${fmt(r.gammaCation, 2)}, γ(${ani.rotulo}) = ${fmt(r.gammaAnion, 2)}. ` +
      `Solubilidade ideal (K em concentração) ${cientifico(r.sIdeal, 2)} M; real (com atividade) ${cientifico(r.sReal, 2)} M, ${fmt(r.razaoAumento, 2)} vez${r.razaoAumento >= 2 ? 'es' : ''} a ideal. ` +
      (modo === 'solubilidade' ? `K′ps = ${cientifico(r.kpsAparente, 2)} contra K⁰ps = ${cientifico(s.ksp, 2)}. ` : '') +
      (r.acimaDoLimite ? 'Atenção: μ passou de 0,1 M, fora da faixa em que a equação de Debye–Hückel vale.' : '')
  );
  const descDesenho = $derived(`${descricao} Agora: ${leitura}`);
</script>

<section class="expl" data-area="acidos" aria-label={modo === 'ancora' ? 'Explorador de força iônica e atividade' : 'Comparador de K termodinâmico e K aparente'}>
  <div class="linha">
    <span class="nome">Sal</span>
    <div class="botoes" role="group" aria-label="Sal pouco solúvel">
      {#each SAIS_TELA as x (x.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={idSal === x.id} onclick={() => (idSal = x.id)}>{x.rotulo} <span class="tipo">{x.tipo}</span></button>
      {/each}
    </div>
  </div>
  <div class="linha">
    <span class="nome">Eletrólito inerte</span>
    <div class="botoes" role="group" aria-label="Eletrólito inerte adicionado">
      {#each ELETROLITOS as e (e.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={idEl === e.id} onclick={() => (idEl = e.id)}>{e.rotulo} <span class="tipo">{e.tipo}</span></button>
      {/each}
      {#if modo === 'solubilidade'}
        <button type="button" class="botao botao-secundario" aria-pressed={comum} onclick={() => (comum = !comum)}>Com íon comum ({ani.rotulo} {fmt(C_COMUM, 2)} M)</button>
      {/if}
    </div>
  </div>
  <div class="controles">
    <Passo rotulo="Força iônica μ" valor={`${fmt(mu, 3)} M`} indice={iMu} total={MUS.length} aoMudar={(i) => (iMu = i)} />
    <p class="nota">{el.rotulo} a {fmt(cEl, 4)} M dá μ = {fmt(mu, 3)} M ({el.tipo}: μ = {el.fator_mu}c).</p>
  </div>

  <div class="figura" bind:clientWidth={larg}>
    <svg width="100%" viewBox="0 0 320 {modo === 'ancora' ? 150 : 96}" role="img" aria-label={descDesenho} class="esquema">
      {#if modo === 'ancora'}
        {#each [{ ion: cat, cx: 80 }, { ion: ani, cx: 240 }] as c (c.cx)}
          {@const opostos = anel(nOposto, 38, c.cx === 80 ? 0.4 : 1.1)}
          {@const iguais = anel(nIgual, 56, c.cx === 80 ? 1.3 : 0.2)}
          <g transform="translate({c.cx} 66)">
            <circle r="62" class="atmosfera" />
            {#each opostos as p, k (k)}
              <g transform="translate({p.x.toFixed(1)} {p.y.toFixed(1)})">
                <circle r="6.5" class={c.ion.z > 0 ? 'ion neg' : 'ion pos'} />
                <text y="3.6" text-anchor="middle" class="sinal">{sinal(-c.ion.z)}</text>
              </g>
            {/each}
            {#each iguais as p, k (k)}
              <g transform="translate({p.x.toFixed(1)} {p.y.toFixed(1)})">
                <circle r="6.5" class={c.ion.z > 0 ? 'ion pos' : 'ion neg'} />
                <text y="3.6" text-anchor="middle" class="sinal">{sinal(c.ion.z)}</text>
              </g>
            {/each}
            <circle r="15" class={c.ion.z > 0 ? 'ion pos centro' : 'ion neg centro'} />
            <text y="4.5" text-anchor="middle" class="centro-txt">{zAbs(c.ion.z) > 1 ? zAbs(c.ion.z) : ''}{sinal(c.ion.z)}</text>
          </g>
          <text x={c.cx} y="146" text-anchor="middle" class="rotulo">{c.ion.rotulo} · γ = {fmt(c.cx === 80 ? r.gammaCation : r.gammaAnion, 2)}</text>
        {/each}
        <line x1="145" x2="175" y1="66" y2="66" class="atracao" style:stroke-width={Math.max(1, 7 * r.gammaCation * r.gammaAnion)} />
        <text x="160" y="52" text-anchor="middle" class="rotulo">γ × γ = {fmt(r.gammaCation ** s.m * r.gammaAnion ** s.n, 2)}</text>
      {:else}
        <text x="10" y="22" class="eq">K⁰ps = a(M)^m · a(A)^n = [M]^m [A]^n · γM^m · γA^n</text>
        <text x="10" y="46" class="eq">K′ps = K⁰ps ÷ (γ cátion^{s.m} · γ ânion^{s.n})</text>
        <text x="10" y="70" class="eq forte">{cientifico(s.ksp, 2)} ÷ ({fmt(r.gammaCation, 2)}^{s.m} · {fmt(r.gammaAnion, 2)}^{s.n}) = {cientifico(r.kpsAparente, 2)}</text>
        <text x="10" y="90" class="rotulo">K′ps ÷ K⁰ps = {fmt(r.kpsAparente / s.ksp, 2)}</text>
      {/if}
    </svg>

    {#if modo === 'ancora'}
      <svg width={W} height={HG + 22} viewBox={`0 0 ${W} ${HG + 22}`} role="img" aria-label="Coeficiente de atividade contra a raiz da força iônica, para íons de carga 1, 2 e 3" class="curvas">
        <line x1={ML} x2={W - MR} y1={Y(0)} y2={Y(0)} class="eixo-linha" />
        <line x1={ML} x2={ML} y1={Y(0)} y2={Y(1)} class="eixo-linha" />
        {#each [0, 0.5, 1] as v (v)}
          <line x1={ML - 4} x2={ML} y1={Y(v)} y2={Y(v)} class="eixo-linha" />
          <text x={ML - 7} y={Y(v) + 4} text-anchor="end" class="eixo">{fmt(v, 1)}</text>
        {/each}
        {#each [0, 0.01, 0.05, 0.1] as m (m)}
          <line x1={X(Math.sqrt(m))} x2={X(Math.sqrt(m))} y1={Y(0)} y2={Y(0) + 4} class="eixo-linha" />
          <text x={X(Math.sqrt(m))} y={Y(0) + 17} text-anchor={m === 0 ? 'start' : m === 0.1 ? 'end' : 'middle'} class="eixo">{m === 0 ? 'μ = 0' : fmt(m, 2)}</text>
        {/each}
        <text x={W - MR} y={HG + 18} text-anchor="end" class="rotulo-eixo">raiz da força iônica (escala de μ em M); γ no eixo vertical</text>
        {#each CURVAS as c, k (c.z)}
          <polyline points={pts(c.z, c.alfa)} class="curva" stroke-dasharray={c.traco} />
          <g transform="translate({X(Math.sqrt(mu))} {Y(gAtual(c.z, c.alfa))})">
            {#if MARC[k] === 'circle'}<circle r="5" class="marca" />{:else if MARC[k] === 'square'}<rect x="-4.5" y="-4.5" width="9" height="9" class="marca" />{:else}<path d="M0 -6 L6 5 L-6 5 Z" class="marca" />{/if}
          </g>
          <text x={W - MR - 2} y={Y(gammaDebyeHuckel(c.z, c.alfa, 0.1).gamma) + (k === 0 ? -8 : 14)} text-anchor="end" class="rotulo">{c.nome}</text>
        {/each}
        <line x1={X(Math.sqrt(mu))} x2={X(Math.sqrt(mu))} y1={Y(0)} y2={Y(1)} class="atual" />
      </svg>
    {/if}

    <svg width={W} height="86" viewBox={`0 0 ${W} 86`} role="img" aria-label="Barras de solubilidade ideal e real" class="barras">
      {#each [{ nome: 'ideal (γ = 1)', v: r.sIdeal, b: bIdeal, y: 6, cls: 'b-ideal' }, { nome: 'real (com atividade)', v: r.sReal, b: bReal, y: 46, cls: 'b-real' }] as b (b.nome)}
        <text x="4" y={b.y + 10} class="rotulo">solubilidade {b.nome}</text>
        <rect x="4" y={b.y + 15} width={Math.max(2, b.b * (W - 130))} height="16" class={b.cls} />
        <text x={Math.min(W - 4, 4 + Math.max(2, b.b * (W - 130)) + 6)} y={b.y + 28} class="valor" text-anchor="start">{cientifico(b.v, 2)} M</text>
      {/each}
    </svg>
    {#if modo === 'solubilidade'}
      <svg width={W} height="62" viewBox={`0 0 ${W} 62`} role="img" aria-label="Barras de K de produto de solubilidade termodinâmico e aparente" class="barras">
        {#each [{ nome: 'K⁰ps (atividades)', v: s.ksp, y: 4, cls: 'b-ideal' }, { nome: "K′ps (concentrações)", v: r.kpsAparente, y: 32, cls: 'b-real' }] as b (b.nome)}
          <text x="4" y={b.y + 11} class="rotulo">{b.nome}</text>
          <rect x={150} y={b.y} width={Math.max(2, (b.v / kmax) * (W - 150 - 120))} height="16" class={b.cls} />
          <text x={150 + Math.max(2, (b.v / kmax) * (W - 150 - 120)) + 6} y={b.y + 13} class="valor">{cientifico(b.v, 2)}</text>
        {/each}
      </svg>
    {/if}
  </div>
  <p class="leitura" aria-live="polite">
    {leitura}
  </p>
  {#if r.acimaDoLimite}
    <p class="aviso" role="status">Acima de μ = 0,1 M a equação de Debye–Hückel perde a validade (Skoog et al., p. 276–277): o valor mostrado é só uma extrapolação.</p>
  {/if}
  <p class="rodape">Esquema fora de escala. A atmosfera de contra-íons é só ilustração; os números vêm da Eq. 10.5 (Skoog et al., p. 277) e dos Kps do Apêndice 2 (p. A-7, A-8) ou do CRC (La(IO₃)₃).</p>
</section>

<style>
  .expl {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome {
    min-width: 7.5rem;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .tipo {
    font-family: var(--fonte-mono);
    font-size: 0.75rem;
    margin-left: 0.25rem;
  }
  .controles {
    display: grid;
    gap: var(--espaco-1, 4px);
    max-width: 34rem;
  }
  .nota,
  .rodape {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto-secundario);
  }
  .figura {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
    max-width: 100%;
  }
  .esquema {
    height: auto;
    max-width: 34rem;
  }
  .atmosfera {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 3 4;
  }
  .ion.pos {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2;
  }
  .ion.neg {
    fill: var(--area-suave);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .ion.centro.pos {
    fill: var(--area);
  }
  .ion.centro.neg {
    fill: var(--texto);
  }
  .centro-txt {
    font-size: 13px;
    font-weight: 700;
    fill: var(--superficie);
  }
  .sinal {
    font-size: 11px;
    font-weight: 700;
    fill: var(--texto);
  }
  .atracao {
    stroke: var(--texto);
    stroke-dasharray: 5 3;
  }
  .rotulo,
  .eixo,
  .rotulo-eixo,
  .valor,
  .eq {
    font-size: 12px;
    fill: var(--texto);
  }
  .eq {
    font-family: var(--fonte-mono);
    font-size: 11px;
  }
  .eq.forte {
    font-weight: 700;
  }
  .eixo,
  .valor {
    font-family: var(--fonte-mono);
  }
  .rotulo-eixo {
    fill: var(--texto-secundario);
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .curva {
    fill: none;
    stroke: var(--area);
    stroke-width: 2;
  }
  .marca {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .atual {
    stroke: var(--texto);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }
  .b-ideal {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .b-real {
    fill: var(--area);
  }
  .leitura {
    margin: 0;
    min-height: 4.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .aviso {
    margin: 0;
    padding: var(--espaco-2);
    border-left: 4px solid var(--destaque);
    background: var(--superficie);
    font-size: var(--tamanho-rotulo);
  }
</style>
