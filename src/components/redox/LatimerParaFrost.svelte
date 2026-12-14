<script lang="ts">
  // ============================================================
  // LatimerParaFrost.svelte — a CONSTRUÇÃO do diagrama de Frost, uma etapa de cada vez (Miessler, p. 251–252).
  //
  // Uma escada pequena (não repete a âncora): começa com a espécie de estado 0 em (0; 0). A cada etapa do Latimer,
  // o aluno PREVÊ se o novo ponto sobe ou desce, e o ponto aparece com a conta:
  //     indo para o lado oxidado:  nE°(A) = nE°(B) + Δox · E°(A/B)
  //     indo para o lado reduzido: nE°(C) = nE°(B) − Δox · E°(B/C)
  // A armadilha que o desenho ensina: E° negativo faz o ponto DESCER quando se vai para o lado oxidado
  // (ex.: Cr → Cr²⁺) e SUBIR quando se vai para o lado reduzido (ex.: N₂ → NH₃OH⁺, −1,87 V). O erro mostra o porquê.
  //
  // A química (os pontos e as contas) vem de src/lib/redox.ts; aqui só se escolhe a ordem e se desenha.
  // Teclado: só botões. O desenho é imagem (role="img"), sem nada focável dentro.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  //   elemento  (opcional) 'Cr' (padrão, 3 etapas e duas surpresas de sinal) | 'Cl' | 'N' | 'Mn' | 'O'
  //   meio      (opcional) 'acido' (padrão) | 'basico'
  // ============================================================
  import { untrack } from 'svelte';
  import { NOME_DO_ELEMENTO, eCurto, faixaDoEixo, frostDeLatimer, latimer, volts, type IdElemento, type Meio } from '../../lib/redox';

  interface Props {
    descricao: string;
    elemento?: IdElemento;
    meio?: Meio;
  }
  let { descricao, elemento = 'Cr', meio = 'acido' }: Props = $props();

  // o diagrama é fixo enquanto o componente vive (é uma figura de uma cena); se faltar, cai no Cr em ácido
  const lat = untrack(() => latimer(elemento, meio) ?? latimer('Cr', 'acido')!);
  const frost = frostDeLatimer(lat);
  const ref = lat.especies.findIndex((s) => s.id === lat.referencia);

  /** As etapas na ordem da construção: da referência para o lado oxidado, depois para o reduzido. */
  interface Passo {
    /** índice da espécie que ganha o ponto */
    novo: number;
    /** índice da espécie de onde se parte (já no gráfico) */
    de: number;
    E: number | null;
    dox: number;
    paraOxidado: boolean;
    /** variação de nE° (com sinal) */
    delta: number | null;
  }
  const passos: Passo[] = [];
  for (let i = ref - 1; i >= 0; i--) {
    const E = lat.etapas[i].E;
    const dox = lat.especies[i].estado_de_oxidacao - lat.especies[i + 1].estado_de_oxidacao;
    passos.push({ novo: i, de: i + 1, E, dox, paraOxidado: true, delta: E === null ? null : dox * E });
  }
  for (let i = ref + 1; i < lat.especies.length; i++) {
    const E = lat.etapas[i - 1].E;
    const dox = lat.especies[i - 1].estado_de_oxidacao - lat.especies[i].estado_de_oxidacao;
    passos.push({ novo: i, de: i - 1, E, dox, paraOxidado: false, delta: E === null ? null : -dox * E });
  }
  // uma etapa sem fonte interrompe a construção (nunca se inventa o degrau)
  const ultimoPossivel = (() => {
    const k = passos.findIndex((p) => p.E === null);
    return k < 0 ? passos.length : k;
  })();

  let feitos = $state(0);
  let mensagem = $state('');
  let acertos = $state<(boolean | null)[]>([]);
  const proximo = $derived(feitos < ultimoPossivel ? passos[feitos] : undefined);
  const visiveis = $derived(new Set([ref, ...passos.slice(0, feitos).map((p) => p.novo)]));

  const f = (s: number) => lat.especies[s].formula;
  const fmtOx = (o: number) => (o > 0 ? `+${o}` : o < 0 ? `−${-o}` : '0');

  function prever(sobe: boolean) {
    const p = proximo;
    if (!p || p.delta === null) return;
    const certo = p.delta > 0 === sobe;
    acertos = [...acertos, certo];
    feitos += 1;
    const sinal = p.paraOxidado ? '+' : '−';
    const conta = `nE°(${f(p.novo)}) = ${volts(frost.pontos[p.de].nE, 3)} ${sinal} ${p.dox} × (${eCurto(p.E!)}) = ${volts(frost.pontos[p.novo].nE, 3)} V`;
    if (certo) {
      mensagem = `Isso: o ponto ${p.delta > 0 ? 'sobe' : 'desce'}. ${conta}.`;
    } else if (p.paraOxidado) {
      mensagem = `O ponto ${p.delta > 0 ? 'sobe' : 'desce'}: indo para o lado oxidado soma-se Δox × E°, e E° ${p.E! < 0 ? 'negativo puxa para baixo' : 'positivo empurra para cima'}. ${conta}.`;
    } else {
      mensagem = `O ponto ${p.delta > 0 ? 'sobe' : 'desce'}: indo para o lado reduzido subtrai-se Δox × E°, e E° ${p.E! < 0 ? 'negativo faz subir' : 'positivo faz descer'}. ${conta}.`;
    }
  }
  function desfazer() {
    if (feitos === 0) return;
    feitos -= 1;
    acertos = acertos.slice(0, -1);
    mensagem = 'Última etapa desfeita.';
  }
  function recomecar() {
    feitos = 0;
    acertos = [];
    mensagem = '';
  }

  // ---------- geometria (escala fixa com todos os pontos: o gráfico não "pula" a cada etapa) ----------
  let largura = $state(0);
  const ALTURA = 230;
  const M_TOPO = 18;
  const M_BASE = 30;
  const M_ESQ = 40;
  const M_DIR = 28;
  const oxMax = Math.max(...lat.especies.map((s) => s.estado_de_oxidacao));
  const oxMin = Math.min(...lat.especies.map((s) => s.estado_de_oxidacao));
  const faixa = faixaDoEixo(frost.pontos.filter((p) => p.segmento === frost.pontos[ref].segmento).map((p) => p.nE), 0.6);
  const passoX = $derived((largura - M_ESQ - M_DIR) / Math.max(1, oxMax - oxMin));
  const x = (ox: number) => M_ESQ + (oxMax - ox) * passoX;
  const y = (v: number) => M_TOPO + ((faixa.max - v) / (faixa.max - faixa.min)) * (ALTURA - M_TOPO - M_BASE);
  const passoY = faixa.max - faixa.min > 8 ? 2 : 1;
  const marcasY: number[] = [];
  for (let v = Math.ceil(faixa.min / passoY) * passoY; v <= faixa.max + 1e-9; v += passoY) marcasY.push(v);
  const marcasX: number[] = [];
  for (let o = oxMax; o >= oxMin; o--) marcasX.push(o);

  /** nas pontas do eixo o rótulo cresce para dentro do gráfico (não cobre os números do eixo y nem sai do quadro) */
  const ancora = (ox: number) => (ox === oxMax ? 'start' : ox === oxMin ? 'end' : 'middle');

  // trechos desenhados: só entre vizinhas que já estão no gráfico
  const trechos = $derived(lat.etapas.map((_, i) => i).filter((i) => visiveis.has(i) && visiveis.has(i + 1)));

  const descricaoDesenho = $derived(
    `Construção do diagrama de Frost do ${NOME_DO_ELEMENTO[lat.elemento]}: ` +
      [...visiveis]
        .sort((a, b) => a - b)
        .map((i) => `${f(i)} em (${fmtOx(lat.especies[i].estado_de_oxidacao)}; ${volts(frost.pontos[i].nE, 2)})`)
        .join(', ') +
      '.',
  );
</script>

<section class="escada cartao" data-area="redox" aria-label={descricao}>
  <!-- o Latimer de partida, numa linha -->
  <p class="latimer">
    {#each lat.especies as s, i (s.id)}
      <span class="sp" class:feito={visiveis.has(i)}>{s.formula}</span>
      {#if i < lat.etapas.length}<span class="e"><span>{lat.etapas[i].E === null ? 'sem fonte' : eCurto(lat.etapas[i].E!) + (lat.etapas[i].tipo === 'derivada' ? '*' : '')}</span><span aria-hidden="true">→</span></span>{/if}
    {/each}
  </p>

  <div class="corpo">
    <div class="quadro" bind:clientWidth={largura}>
      {#if largura > 0}
        <svg width={largura} height={ALTURA} viewBox={`0 0 ${largura} ${ALTURA}`} role="img" aria-label={descricaoDesenho}>
          {#each marcasY as v (v)}
            <line x1={M_ESQ} x2={largura - M_DIR} y1={y(v)} y2={y(v)} class={v === 0 ? 'zero' : 'grade'} />
            <text x={M_ESQ - 6} y={y(v) + 4} class="eixo" text-anchor="end">{v < 0 ? `−${-v}` : v}</text>
          {/each}
          {#each marcasX as o (o)}
            <text x={x(o)} y={ALTURA - 10} class="eixo" text-anchor="middle">{fmtOx(o)}</text>
          {/each}
          {#each trechos as i (i)}
            <line x1={x(frost.pontos[i].estado)} y1={y(frost.pontos[i].nE)} x2={x(frost.pontos[i + 1].estado)} y2={y(frost.pontos[i + 1].nE)} class="linha" />
          {/each}
          {#if proximo}
            <!-- de onde sai o próximo ponto: um anel em volta -->
            <circle cx={x(frost.pontos[proximo.de].estado)} cy={y(frost.pontos[proximo.de].nE)} r="11" class="partida" />
            <line x1={x(lat.especies[proximo.novo].estado_de_oxidacao)} x2={x(lat.especies[proximo.novo].estado_de_oxidacao)} y1={M_TOPO} y2={ALTURA - M_BASE} class="coluna" />
          {/if}
          {#each [...visiveis] as i (i)}
            {@const p = frost.pontos[i]}
            <g class="ponto" class:ref={i === ref}>
              <circle cx={x(p.estado)} cy={y(p.nE)} r="6" class="marca" class:calc={p.calculado} />
              <text x={x(p.estado) + (p.estado === oxMax ? -4 : p.estado === oxMin ? 4 : 0)} y={y(p.nE) - 11} class="rotulo" text-anchor={ancora(p.estado)}>{p.formula}</text>
            </g>
          {/each}
        </svg>
      {/if}
      <p class="nota">x: estado de oxidação (decresce para a direita, como no Miessler); y: nE° (V). Referência: {f(ref)} em (0; 0).</p>
      {#if lat.etapas.some((e) => e.tipo === 'derivada')}
        <p class="nota">* deduzido por nós (não vem direto do CRC): etapa obtida de duas semirreações do CRC, que não traz o par direto (ponto vazado).</p>
      {/if}
    </div>

    <div class="lado">
      {#if proximo}
        <p class="pergunta">
          Próxima etapa: de {f(proximo.de)} para <strong>{f(proximo.novo)}</strong> ({proximo.paraOxidado ? 'lado oxidado' : 'lado reduzido'}),
          Δox = {proximo.dox}, E° = <span class="mono">{eCurto(proximo.E!)}{lat.etapas[proximo.de < proximo.novo ? proximo.de : proximo.novo].tipo === 'derivada' ? '*' : ''} V</span>. O ponto sobe ou desce?
        </p>
        <div class="grupo" role="group" aria-label="Seu palpite">
          <button type="button" class="botao botao-area" onclick={() => prever(true)}>Sobe</button>
          <button type="button" class="botao botao-area" onclick={() => prever(false)}>Desce</button>
        </div>
      {:else if ultimoPossivel < passos.length}
        <p class="pergunta">A próxima etapa não tem E° com fonte: o diagrama para aqui (não inventamos o degrau).</p>
      {:else}
        <p class="pergunta">Pronto: o Latimer virou o Frost. O E° de cada etapa é a inclinação do trecho, Δ(nE°) ÷ Δ(estado de oxidação); com o eixo x decrescente, E° positivo desce para a direita.</p>
      {/if}
      <p class="mensagem" aria-live="polite">{mensagem}</p>
      <div class="grupo">
        <button type="button" class="botao opcao" onclick={desfazer} disabled={feitos === 0}>Desfazer</button>
        <button type="button" class="botao opcao" onclick={recomecar} disabled={feitos === 0}>Recomeçar</button>
      </div>
    </div>
  </div>
</section>

<style>
  .escada {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .latimer {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px var(--espaco-1);
    color: var(--texto-secundario);
  }
  .sp {
    font-weight: 600;
  }
  .sp.feito {
    color: var(--texto);
  }
  .e {
    display: inline-grid;
    justify-items: center;
    line-height: 1.1;
    font-family: var(--fonte-mono);
    font-size: 12px;
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      align-items: start;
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
  .zero {
    stroke: var(--texto-secundario);
  }
  .eixo,
  .rotulo {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo {
    font-family: var(--fonte-mono);
  }
  .rotulo {
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .linha {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .coluna {
    stroke: var(--area);
    stroke-width: 1;
    stroke-dasharray: 3 4;
  }
  .partida {
    fill: none;
    stroke: var(--area);
    stroke-width: 2;
  }
  .marca {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .marca.calc {
    fill: var(--superficie);
    stroke: var(--area);
  }
  .ref .marca {
    fill: var(--texto);
  }
  .ponto {
    animation: surgir 250ms ease-out;
  }
  @keyframes surgir {
    from {
      opacity: 0;
    }
  }
  .nota {
    margin: var(--espaco-1) 0 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .lado {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
  }
  .lado p {
    margin: 0;
  }
  .pergunta {
    color: var(--texto);
    min-height: 4.5em;
  }
  .mensagem {
    min-height: 4.5em;
    color: var(--texto-corpo);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .grupo .botao {
    min-width: 6.5rem;
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .botao:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .ponto {
      animation: none;
    }
  }
</style>
