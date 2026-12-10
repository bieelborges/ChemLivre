<script lang="ts">
  // ============================================================
  // DominioDaAgua.svelte — a faixa em que a água é estável, em função do pH (equação de Nernst, 298 K).
  //
  // Duas retas paralelas que caem 0,0592 V por unidade de pH: O₂/H₂O (em cima) e H⁺/H₂ (embaixo).
  // Entre elas a água convive com o par; acima, a forma oxidada OXIDA a água (sai O₂); abaixo, a forma reduzida
  // REDUZ a água (sai H₂). O aluno anda com o pH por botões ‹ › (degraus de 1) e lê a janela naquele pH.
  //
  // Os pares de N, Cl, Mn e Cr só aparecem onde há E° tabelado: pH 0 (meio ácido) e pH 14 (meio básico).
  // Entre os dois NÃO se interpola: muitos desses pares têm H⁺ e mudam com o pH com outra inclinação,
  // e isso não está nos dados. O Cl₂/Cl⁻ não tem H⁺ e é o mesmo nos dois meios: vira uma reta horizontal.
  // Forma do marcador + texto dizem o veredito (▲ oxida a água, ● convive, ▼ reduz a água): a cor nunca é a única pista.
  // É um veredito termodinâmico (a reação pode ser lenta: Miessler, p. 253).
  //
  // Química: janelaDaAgua, paresNaAgua, paresIndependentesDoPh (src/lib/redox.ts). Desenho: role="img", sem foco dentro.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  //   pH        (opcional) pH inicial, de 0 a 14 (padrão 7)
  // ============================================================
  import { untrack } from 'svelte';
  import {
    INCLINACAO_NERNST,
    faixaDoEixo,
    janelaDaAgua,
    paresIndependentesDoPh,
    paresNaAgua,
    volts,
    type ComportamentoNaAgua,
    type ParNaAgua,
  } from '../../lib/redox';

  interface Props {
    descricao: string;
    pH?: number;
  }
  let { descricao, pH: phInicial = 7 }: Props = $props();

  let pH = $state(untrack(() => Math.max(0, Math.min(14, Math.round(phInicial)))));
  const janela = $derived(janelaDaAgua(pH));
  /** setas do teclado também mudam o pH (com o foco em qualquer um dos dois botões) */
  function teclaPh(ev: KeyboardEvent) {
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') pH = Math.max(0, pH - 1);
    else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') pH = Math.min(14, pH + 1);
    else if (ev.key === 'Home') pH = 0;
    else if (ev.key === 'End') pH = 14;
    else return;
    ev.preventDefault();
  }

  const independentes = paresIndependentesDoPh();
  const ehIndependente = (p: ParNaAgua) => independentes.some((q) => q.oxidado.id === p.oxidado.id && q.reduzido.id === p.reduzido.id);
  // os pares do Cl₂/Cl⁻ viram reta; nos lados ficam só os que dependem do meio
  const acidos = paresNaAgua('acido').filter((p) => !ehIndependente(p));
  const basicos = paresNaAgua('basico').filter((p) => !ehIndependente(p));
  const ladoAtivo = $derived<ParNaAgua[] | null>(pH === 0 ? acidos : pH === 14 ? basicos : null);

  const SIMBOLO: Record<ComportamentoNaAgua, string> = { 'oxida-a-agua': '▲', estavel: '●', 'reduz-a-agua': '▼' };
  /** o veredito diz QUAL espécie do par age sobre a água: a oxidada oxida; a reduzida reduz */
  function texto(p: ParNaAgua) {
    const porPouco = p.margem < 0.05 ? ` (por ${Math.round(p.margem * 1000)} mV: no limite)` : '';
    if (p.comportamento === 'oxida-a-agua') return `${p.oxidado.formula} oxida a água (sai O₂)${porPouco}`;
    if (p.comportamento === 'reduz-a-agua') return `${p.reduzido.formula} reduz a água (sai H₂)${porPouco}`;
    return `o par convive com a água${porPouco}`;
  }
  const nomePar = (p: ParNaAgua) => `${p.oxidado.formula}/${p.reduzido.formula}`;
  const v = (x: number) => volts(x, 3);

  // ---------- geometria ----------
  let largura = $state(0);
  const estreita = $derived(largura > 0 && largura < 520);
  const ALTURA = $derived(estreita ? 300 : 340);
  const M_TOPO = 16;
  const M_BASE = 40;
  const M_ESQ = 44;
  const M_DIR = 16;
  const todos = [...acidos, ...basicos, ...independentes].map((p) => p.E);
  const faixa = faixaDoEixo([...todos, janelaDaAgua(0).superior, janelaDaAgua(14).inferior], 0.2);
  const x = (ph: number) => M_ESQ + (ph / 14) * (largura - M_ESQ - M_DIR);
  const y = (e: number) => M_TOPO + ((faixa.max - e) / (faixa.max - faixa.min)) * (ALTURA - M_TOPO - M_BASE);
  const marcasY: number[] = [];
  for (let e = Math.ceil(faixa.min * 2) / 2; e <= faixa.max + 1e-9; e += 0.5) marcasY.push(Math.round(e * 10) / 10);
  const marcasX = [0, 2, 4, 6, 8, 10, 12, 14];

  const sup0 = janelaDaAgua(0).superior;
  const sup14 = janelaDaAgua(14).superior;
  const inf0 = janelaDaAgua(0).inferior;
  const inf14 = janelaDaAgua(14).inferior;

  /** os nomes das regiões ficam do lado oposto ao cursor, para não brigar com os rótulos dos pares */
  const regiaoPh = $derived(pH <= 7 ? 10 : 4);

  /** Rótulos dos pares do lado ativo, empurrados para não se sobreporem (14 px entre linhas), com fio até o marcador. */
  const rotulos = $derived.by(() => {
    if (!ladoAtivo) return [];
    const ordem = [...ladoAtivo].sort((a, b) => b.E - a.E).map((p) => ({ p, yr: y(p.E) }));
    for (let k = 1; k < ordem.length; k++) if (ordem[k].yr - ordem[k - 1].yr < 14) ordem[k].yr = ordem[k - 1].yr + 14;
    return ordem;
  });

  /** marcador: triângulo para cima, círculo ou triângulo para baixo (forma = veredito) */
  function marcador(c: ComportamentoNaAgua, cx: number, cy: number) {
    const r = 6;
    if (c === 'oxida-a-agua') return `M ${cx} ${cy - r} L ${cx + r} ${cy + r * 0.8} L ${cx - r} ${cy + r * 0.8} Z`;
    if (c === 'reduz-a-agua') return `M ${cx} ${cy + r} L ${cx + r} ${cy - r * 0.8} L ${cx - r} ${cy - r * 0.8} Z`;
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;
  }

  const descricaoDesenho = $derived(
    `Domínio de estabilidade da água: E de 0 a 14 de pH. Limite superior O₂/H₂O de ${v(sup0)} V em pH 0 a ${v(sup14)} V em pH 14; ` +
      `limite inferior H⁺/H₂ de 0 a ${v(inf14)} V. Cursor em pH ${pH}: a água é estável entre ${v(janela.inferior)} e ${v(janela.superior)} V. ` +
      `Pares em pH 0: ${acidos.map((p) => `${nomePar(p)} ${v(p.E)} V, ${texto(p)}`).join('; ')}. ` +
      `Pares em pH 14: ${basicos.map((p) => `${nomePar(p)} ${v(p.E)} V, ${texto(p)}`).join('; ')}. ` +
      independentes.map((p) => `${nomePar(p)}: ${v(p.E)} V em qualquer pH`).join('; '),
  );
</script>

<section class="agua cartao" data-area="redox" aria-label={descricao}>
  <div class="ph" role="group" aria-label="pH">
    <button type="button" class="botao opcao seta" aria-label="Diminuir o pH" aria-disabled={pH === 0} onclick={() => (pH = Math.max(0, pH - 1))} onkeydown={teclaPh}>‹</button>
    <output class="leitura" aria-live="polite">
      <strong>pH {pH}</strong>
      <span>água estável de <span class="mono">{v(janela.inferior)}</span> a <span class="mono">{v(janela.superior)}</span> V</span>
    </output>
    <button type="button" class="botao opcao seta" aria-label="Aumentar o pH" aria-disabled={pH === 14} onclick={() => (pH = Math.min(14, pH + 1))} onkeydown={teclaPh}>›</button>
  </div>

  <div class="quadro" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={largura} height={ALTURA} viewBox={`0 0 ${largura} ${ALTURA}`} role="img" aria-label={descricaoDesenho}>
        {#each marcasY as e (e)}
          <line x1={M_ESQ} x2={largura - M_DIR} y1={y(e)} y2={y(e)} class="grade" />
          <text x={M_ESQ - 6} y={y(e) + 4} class="eixo" text-anchor="end">{e < 0 ? `−${(-e).toFixed(1).replace('.', ',')}` : e.toFixed(1).replace('.', ',')}</text>
        {/each}
        {#each marcasX as ph (ph)}
          <text x={x(ph)} y={ALTURA - M_BASE + 16} class="eixo" text-anchor="middle">{ph}</text>
        {/each}
        <text x={(M_ESQ + largura - M_DIR) / 2} y={ALTURA - 6} class="titulo-eixo" text-anchor="middle">pH</text>
        <text x={12} y={M_TOPO + (ALTURA - M_TOPO - M_BASE) / 2} class="titulo-eixo" text-anchor="middle" transform={`rotate(-90 12 ${M_TOPO + (ALTURA - M_TOPO - M_BASE) / 2})`}>E (V)</text>

        <!-- a faixa da água -->
        <path d={`M ${x(0)} ${y(sup0)} L ${x(14)} ${y(sup14)} L ${x(14)} ${y(inf14)} L ${x(0)} ${y(inf0)} Z`} class="faixa" />
        <line x1={x(0)} y1={y(sup0)} x2={x(14)} y2={y(sup14)} class="limite" />
        <line x1={x(0)} y1={y(inf0)} x2={x(14)} y2={y(inf14)} class="limite" />
        <text x={x(regiaoPh)} y={y(janelaDaAgua(regiaoPh).superior) - 8} class="regiao" text-anchor="middle">O₂/H₂O: acima, oxida a água</text>
        <text x={x(regiaoPh)} y={y(janelaDaAgua(regiaoPh).inferior) + 18} class="regiao" text-anchor="middle">H⁺/H₂: abaixo, reduz a água</text>
        <text x={x(regiaoPh)} y={y((janelaDaAgua(regiaoPh).superior + janelaDaAgua(regiaoPh).inferior) / 2) + 4} class="regiao forte" text-anchor="middle">água estável</text>

        <!-- pares sem H⁺: reta horizontal em todos os pH -->
        {#each independentes as p (nomePar(p))}
          <line x1={x(0)} x2={x(14)} y1={y(p.E)} y2={y(p.E)} class="independente" />
          <text x={pH === 14 ? x(0) + 4 : x(14)} y={y(p.E) - 6} class="rotulo" text-anchor={pH === 14 ? 'start' : 'end'}>{nomePar(p)} {v(p.E)} V (todo pH)</text>
        {/each}

        <!-- pares tabelados: pH 0 (ácido) e pH 14 (básico) -->
        {#each acidos as p (nomePar(p))}
          <path d={marcador(p.comportamento, x(0), y(p.E))} class="marcador" class:apagado={pH !== 0} />
        {/each}
        {#each basicos as p (nomePar(p))}
          <path d={marcador(p.comportamento, x(14), y(p.E))} class="marcador" class:apagado={pH !== 14} />
        {/each}
        {#each rotulos as r (nomePar(r.p))}
          {@const ladoX = pH === 0 ? x(0) + 10 : x(14) - 10}
          <line x1={pH === 0 ? x(0) + 6 : x(14) - 6} y1={y(r.p.E)} x2={ladoX} y2={r.yr - 4} class="fio" />
          <text x={ladoX + (pH === 0 ? 2 : -2)} y={r.yr} class="rotulo" text-anchor={pH === 0 ? 'start' : 'end'}>{nomePar(r.p)}</text>
        {/each}

        <!-- cursor do pH -->
        <line x1={x(pH)} x2={x(pH)} y1={M_TOPO} y2={ALTURA - M_BASE} class="cursor" />
        <circle cx={x(pH)} cy={y(janela.superior)} r="5" class="ponto-cursor" />
        <circle cx={x(pH)} cy={y(janela.inferior)} r="5" class="ponto-cursor" />
      </svg>
    {/if}
    <p class="nota">
      As duas retas caem {volts(INCLINACAO_NERNST, 4)} V por unidade de pH (Nernst, 298 K; CRC). Os pares só têm E° tabelado em pH 0 e pH 14; entre eles não
      interpolamos. Veredito termodinâmico: a reação pode ser lenta.
    </p>
  </div>

  <div class="pares">
    {#if ladoAtivo}
      <p class="titulo-lista">Pares em pH {pH} ({pH === 0 ? 'meio ácido' : 'meio básico'})</p>
      <ul class="lista">
        {#each ladoAtivo as p (nomePar(p))}
          <li>
            <span class="simbolo" aria-hidden="true">{SIMBOLO[p.comportamento]}</span>
            <span class="formula">{nomePar(p)}</span>
            <span class="mono">{v(p.E)} V{p.calculado ? '*' : ''}</span>
            <span class="veredito">{texto(p)}</span>
          </li>
        {/each}
      </ul>
      {#if ladoAtivo.some((p) => p.calculado)}<p class="nota">* E° somado de duas ou mais etapas do Latimer (Σ nE°/Σ n).</p>{/if}
    {:else}
      <p class="titulo-lista">Leve o pH a 0 ou a 14 para ler os pares de N, Cl, Mn e Cr; é onde há E° tabelado.</p>
    {/if}
  </div>
</section>

<style>
  .agua {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .ph {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .seta {
    min-width: var(--altura-toque);
    font-size: 1.25rem;
    padding: 0;
  }
  /* aria-disabled (e não disabled): o botão continua com o foco do teclado no fim da escala */
  .botao[aria-disabled='true'] {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .leitura {
    display: grid;
    min-width: 15rem;
    color: var(--texto);
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  @media (max-width: 420px) {
    .leitura {
      min-width: 0;
      flex: 1;
    }
  }
  .quadro {
    min-width: 0;
  }
  .quadro svg {
    display: block;
    overflow: visible;
  }
  .grade {
    stroke: var(--borda);
  }
  .eixo,
  .titulo-eixo,
  .regiao,
  .rotulo {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo {
    font-family: var(--fonte-mono);
  }
  .titulo-eixo,
  .regiao {
    fill: var(--texto-secundario);
  }
  .regiao.forte {
    fill: var(--area);
    font-weight: 700;
  }
  .rotulo {
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .faixa {
    fill: var(--area-suave);
  }
  .limite {
    stroke: var(--area);
    stroke-width: 2;
  }
  .independente {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 1 4;
    stroke-linecap: round;
  }
  .marcador {
    fill: var(--texto);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .marcador.apagado {
    fill: var(--texto-secundario);
    opacity: 0.6;
  }
  .fio {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .cursor {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 4 4;
  }
  .ponto-cursor {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .nota {
    margin: var(--espaco-1) 0 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .pares {
    min-height: 6rem;
  }
  .titulo-lista {
    margin: 0 0 var(--espaco-2);
    color: var(--texto);
  }
  .lista {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: var(--espaco-1) var(--espaco-4);
  }
  .lista li {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 var(--espaco-2);
    color: var(--texto);
  }
  .simbolo {
    width: 1em;
  }
  .formula {
    font-weight: 600;
  }
  .mono {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
  }
  .veredito {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>
