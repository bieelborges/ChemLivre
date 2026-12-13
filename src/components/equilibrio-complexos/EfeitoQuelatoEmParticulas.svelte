<script lang="ts">
  // ============================================================
  // EfeitoQuelatoEmParticulas.svelte — cena do efeito quelato, lido em partículas e em energia.
  //
  // Dois quadros lado a lado: monodentado (metilamina ou amônia) × bidentado (en), para o mesmo metal
  // (Tab. 10.2 do Miessler, p. 351, valores CORRIGIDOS do JSON: o reagente da 2ª metade é Cu²⁺, não Cd²⁺).
  // Em cada quadro, o aluno alterna "antes" e "depois" da reação e CONTA as partículas livres:
  // com en saem mais águas do que entram ligantes, então o número de partículas aumenta (ΔS > 0).
  // Embaixo, barras de ΔH, −TΔS e ΔG (ΔG = ΔH − TΔS, T = 298,15 K) mostram que a diferença vem da entropia.
  //
  // Teclado: só botões. Desenhos são imagens (role="img") com descrição completa.
  // Props: descricao (obrigatório).
  // ============================================================
  import { PARES_QUELATO, cientifico, compararPar, deltaParticulas, num, type Linha102 } from '../../lib/equilibrio-complexos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let par = $state(PARES_QUELATO[0]);
  let depois = $state(false);
  const cmp = $derived(compararPar(par.mono, par.quelato));

  // ---------- partículas: complexo + ligantes livres (antes) ou complexo + águas livres (depois) ----------
  type Particula = { tipo: 'metal' | 'mono' | 'en' | 'agua'; x: number; y: number };
  /** posições fixas numa caixa 200 × 130, para o desenho não "pular" ao trocar */
  const VAGAS = [
    [40, 34], [100, 26], [160, 38], [30, 92], [80, 104], [130, 96], [176, 100], [64, 62], [150, 68],
  ];
  function particulas(l: Linha102, bidentado: boolean, apos: boolean): Particula[] {
    const lista: Particula[] = [{ tipo: 'metal', x: 104, y: 66 }];
    const livres = apos ? l.ligantes_saem_agua : l.ligantes_entram;
    const tipo = apos ? 'agua' : bidentado ? 'en' : 'mono';
    const vagas = VAGAS.filter(([x, y]) => !(x === 104 && y === 66)).filter((v) => Math.hypot(v[0] - 104, v[1] - 66) > 30);
    for (let i = 0; i < livres; i++) lista.push({ tipo, x: vagas[i][0], y: vagas[i][1] });
    return lista;
  }
  const livres = (l: Linha102, apos: boolean) => (apos ? l.ligantes_saem_agua : l.ligantes_entram);

  // ---------- barras de energia ----------
  const ESCALA_MAX = 80; // kJ/mol; todos os valores da Tab. 10.2 cabem (|ΔG| ≤ 61,1; |ΔH| ≤ 57,3)
  const barra = (v: number) => (Math.abs(v) / ESCALA_MAX) * 100;
  /** quanto da diferença de ΔG (quelato − mono) vem do termo entrópico: ~100% no Cd²⁺, ~50% no Cu²⁺ */
  const parteEntropica = $derived(Math.round((cmp.dmenosTdS / cmp.ddG) * 100));
</script>

<section class="quelato cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="acoes">
    <div class="grupo" role="group" aria-label="Metal">
      {#each PARES_QUELATO as p (p.id)}
        <button type="button" class="botao chip" aria-pressed={par.id === p.id} onclick={() => (par = p)}>{p.metal}</button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Momento da reação">
      <button type="button" class="botao chip" aria-pressed={!depois} onclick={() => (depois = false)}>Antes</button>
      <button type="button" class="botao chip" aria-pressed={depois} onclick={() => (depois = true)}>Depois</button>
    </div>
  </div>

  <div class="quadros">
    {#each [{ l: par.mono, bi: false, titulo: par.nomeMono }, { l: par.quelato, bi: true, titulo: 'etilenodiamina (en)' }] as q (q.titulo)}
      {@const ps = particulas(q.l, q.bi, depois)}
      <figure class="quadro">
        <figcaption>
          <span class="rotulo">{q.titulo}</span>
          <span class="mono eq">{depois ? q.l.produto : q.l.reagente}</span>
        </figcaption>
        <svg
          viewBox="0 0 208 136"
          width="100%"
          role="img"
          aria-label={`${q.titulo}, ${depois ? 'depois' : 'antes'}: 1 complexo e ${livres(q.l, depois)} ${depois ? 'moléculas de água' : 'ligantes'} livres. Na reação, ${q.l.ligantes_entram} ligantes entram e ${q.l.ligantes_saem_agua} águas saem: variação de ${deltaParticulas(q.l)} partículas.`}
        >
          <rect class="caixa" x="2" y="2" width="204" height="132" rx="10" />
          {#each ps as p, i (i)}
            {#if p.tipo === 'metal'}
              <circle class="metal" cx={p.x} cy={p.y} r="15" />
              <text class="letra" x={p.x} y={p.y + 4} text-anchor="middle">M</text>
            {:else if p.tipo === 'en'}
              <!-- bidentado: dois N ligados por uma ponte (C–C) -->
              <line class="ponte" x1={p.x - 9} y1={p.y} x2={p.x + 9} y2={p.y} />
              <circle class="lig" cx={p.x - 9} cy={p.y} r="6" />
              <circle class="lig" cx={p.x + 9} cy={p.y} r="6" />
            {:else if p.tipo === 'mono'}
              <circle class="lig" cx={p.x} cy={p.y} r="6" />
            {:else}
              <!-- água: quadradinho (forma diferente da do ligante, para não depender de cor) -->
              <rect class="agua" x={p.x - 6} y={p.y - 6} width="12" height="12" rx="2" />
            {/if}
          {/each}
        </svg>
        <p class="conta">
          <span class="mono">{livres(q.l, depois) + 1}</span> partículas
          <span class="sec">(Δn = {deltaParticulas(q.l) > 0 ? '+' : ''}{deltaParticulas(q.l)})</span>
        </p>
        <p class="sec k">K = <span class="mono">{cientifico(q.l.K)}</span></p>
      </figure>
    {/each}
  </div>
  <p class="sec legenda-mini">Círculo pequeno: N doador do ligante (en = dois ligados). Quadrado: H₂O liberada. As águas que ficam no complexo não aparecem.</p>

  <div class="energia" role="img" aria-label={`Energias a 298,15 K. ${par.nomeMono}: ΔH ${num(cmp.mono.dH)}, −TΔS ${num(cmp.mono.menosTdS)}, ΔG ${num(cmp.mono.dG)} kJ/mol. en: ΔH ${num(cmp.quelato.dH)}, −TΔS ${num(cmp.quelato.menosTdS)}, ΔG ${num(cmp.quelato.dG)} kJ/mol. O termo −TΔS responde por ${parteEntropica}% da diferença de ΔG.`}>
    {#each [{ nome: par.nomeMono, d: cmp.mono, l: par.mono }, { nome: 'en', d: cmp.quelato, l: par.quelato }] as lado (lado.nome)}
      <div class="lado">
        <p class="rotulo">{lado.nome}</p>
        {#each [{ r: 'ΔH', v: lado.d.dH, c: 'h' }, { r: '−TΔS', v: lado.d.menosTdS, c: 's' }, { r: 'ΔG', v: lado.d.dG, c: 'g' }] as b (b.r)}
          <div class="linha">
            <span class="nome mono">{b.r}</span>
            <span class="trilho">
              <span class="zero"></span>
              <span class={`barra ${b.c}`} class:positiva={b.v > 0} style={`--w: ${barra(b.v)}%`}></span>
            </span>
            <span class="mono val">{num(b.v)}</span>
          </div>
        {/each}
        <p class="sec livro">livro: ΔG = {num(lado.l.dG_kJ_mol)} kJ/mol</p>
      </div>
    {/each}
  </div>
  <p class="sec legenda-mini">
    kJ/mol, T = 298,15 K. Barra à esquerda do zero favorece a reação. Δ(ΔG) = {num(cmp.ddG)}; Δ(ΔH) = {num(cmp.ddH)}; Δ(−TΔS) = {num(cmp.dmenosTdS)} kJ/mol ({parteEntropica}% da diferença vem da entropia).
    Valores da Tab. 10.2 (Miessler, p. 351), com o reagente da 2ª metade corrigido para Cu²⁺ (erro de impressão do livro).
  </p>
</section>

<style>
  .quelato {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .grupo {
    display: flex;
    gap: var(--espaco-1);
  }
  .chip {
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
  .quadros {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: var(--espaco-3);
  }
  .quadro {
    margin: 0;
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  figcaption {
    display: grid;
    gap: 2px;
    min-height: 3.2em; /* reserva: a fórmula muda de tamanho entre antes e depois */
  }
  .eq {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  svg {
    display: block;
  }
  .caixa {
    fill: var(--fundo);
    stroke: var(--borda);
  }
  .metal {
    fill: var(--area);
  }
  .letra {
    fill: var(--superficie);
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-weight: 700;
  }
  .lig {
    fill: var(--texto);
  }
  .ponte {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .agua {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .conta,
  .k,
  .livro,
  .lado .rotulo,
  .legenda-mini {
    margin: 0;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .energia {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: var(--espaco-3);
  }
  .lado {
    display: grid;
    gap: var(--espaco-1);
  }
  .linha {
    display: grid;
    grid-template-columns: 3.5rem 1fr 3.5rem;
    align-items: center;
    gap: var(--espaco-2);
  }
  .val {
    text-align: right;
  }
  /* trilho com o zero no meio: negativo cresce para a esquerda, positivo para a direita */
  .trilho {
    position: relative;
    height: 14px;
  }
  .zero {
    position: absolute;
    left: 50%;
    top: -2px;
    bottom: -2px;
    border-left: 2px solid var(--texto);
  }
  .barra {
    position: absolute;
    top: 0;
    height: 100%;
    right: 50%;
    width: calc(var(--w) / 2);
    border-radius: var(--raio-sm) 0 0 var(--raio-sm);
  }
  .barra.positiva {
    right: auto;
    left: 50%;
    border-radius: 0 var(--raio-sm) var(--raio-sm) 0;
  }
  .barra.h {
    background: var(--texto-secundario);
  }
  .barra.s {
    background: var(--area-suave);
    border: 2px dashed var(--area);
  }
  .barra.g {
    background: var(--area);
  }
  @media (prefers-reduced-motion: no-preference) {
    .barra {
      transition: width 200ms ease-out;
    }
  }
</style>
