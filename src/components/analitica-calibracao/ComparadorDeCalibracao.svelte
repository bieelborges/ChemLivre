<script lang="ts">
  // ============================================================
  // ComparadorDeCalibracao.svelte — âncora: qual calibração acerta o valor real?
  //
  // Quatro situações (água limpa, soro com matriz, injeção manual, os dois problemas) × três estratégias (curva externa,
  // adição de padrão, padrão interno). Tudo vem de simularEstrategia (src/lib/analitica-calibracao.ts): exemplo didático
  // com números nossos; a ideia vem de Skoog et al., 8ª ed., p. 211 (matriz), p. 214 (padrão interno), p. 214–217 (adição).
  // Cada aba mostra pontos, reta, valor real (◆) e estimado (▲) e, embaixo, o gráfico de resíduos acoplado.
  // Props: descricao (obrigatório)
  // ============================================================
  import { CENARIOS, fmt, simularEstrategia, type Estrategia } from '../../lib/analitica-calibracao';
  import { escala, marcas } from './escala';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const ESTRATEGIAS: { id: Estrategia; nome: string }[] = [
    { id: 'externa', nome: 'Curva externa' },
    { id: 'adicao', nome: 'Adição de padrão' },
    { id: 'interno', nome: 'Padrão interno' },
  ];
  let iSit = $state(1);
  let estrategia = $state<Estrategia>('externa');
  const sit = $derived(CENARIOS.sistemas[iSit]);
  const sims = $derived(Object.fromEntries(ESTRATEGIAS.map((e) => [e.id, simularEstrategia(e.id, sit)])) as Record<Estrategia, ReturnType<typeof simularEstrategia>>);
  const s = $derived(sims[estrategia]);
  const acerta = (erro: number) => Math.abs(erro) < 2;

  let largura = $state(600);
  const W = $derived(Math.max(280, largura));
  const ML = 44;
  const MR = 14;
  const H = 232;
  const MT = 12;
  const MB = 34;
  const HR = 96; // gráfico de resíduos

  const dom = $derived.by(() => {
    if (estrategia === 'adicao') return { x0: -10, x1: 10 };
    if (estrategia === 'interno') return { x0: 0, x1: 1.2 };
    return { x0: 0, x1: 12 };
  });
  const yMax = $derived.by(() => {
    const ys = s.pontos.map((p) => p.y).concat(s.yAmostra ?? 0);
    return Math.max(...ys) * 1.12;
  });
  const X = $derived(escala(dom.x0, dom.x1, ML, W - MR));
  const Y = $derived(escala(0, yMax, H - MB, MT));
  const xs = $derived(marcas(dom.x0, dom.x1, W < 480 ? 4 : 6));
  const ys = $derived(marcas(0, yMax, 4));
  // a reta é desenhada onde interessa: no adicional vai até o eixo x (y = 0), nos outros de x0 ao fim
  const xIni = $derived(estrategia === 'adicao' ? Math.min(dom.x0, s.xEstimado) : dom.x0);
  const retaY = (x: number) => s.modelo.b + s.modelo.m * x;
  const xFim = $derived(Math.min(dom.x1, (yMax - s.modelo.b) / s.modelo.m));
  const residuoMax = $derived(Math.max(0.05 * yMax, ...s.modelo.residuos.map((r) => Math.abs(r))) * 1.2);
  const YR = $derived(escala(-residuoMax, residuoMax, HR - 22, 10));
  const casasX = $derived(estrategia === 'interno' ? 1 : 0);

  const veredito = $derived(
    acerta(s.erroPct)
      ? `${ESTRATEGIAS.find((e) => e.id === estrategia)?.nome} acerta: estima ${fmt(s.cEstimado, 2)} ppm para um valor real de ${fmt(s.cReal, 2)} ppm.`
      : `${ESTRATEGIAS.find((e) => e.id === estrategia)?.nome} erra: estima ${fmt(s.cEstimado, 2)} ppm para um valor real de ${fmt(s.cReal, 2)} ppm (${fmt(s.erroPct, 0)}%).`,
  );
  const maxRes = $derived(Math.max(...s.modelo.residuos.map((r) => Math.abs(r))));
  const leituraRes = $derived(maxRes < 1e-9 ? 'Resíduos nulos: a reta passa por todos os pontos.' : `Maior resíduo: ${fmt(maxRes, 2)} (${fmt((100 * maxRes) / yMax, 1)}% da escala).`);
  const descricaoDesenho = $derived(`${descricao} Agora: situação ${sit.rotulo}, aba ${ESTRATEGIAS.find((e) => e.id === estrategia)?.nome}. ${veredito} ${leituraRes}`);

  function teclaAbas(ev: KeyboardEvent) {
    const i = ESTRATEGIAS.findIndex((e) => e.id === estrategia);
    let j = i;
    if (ev.key === 'ArrowRight') j = (i + 1) % 3;
    else if (ev.key === 'ArrowLeft') j = (i + 2) % 3;
    else return;
    estrategia = ESTRATEGIAS[j].id;
    ev.preventDefault();
    (ev.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role=tab]')[j]?.focus();
  }
</script>

<section class="comp" data-area="quimiometria" aria-label="Comparador de calibrações">
  <div class="linha" role="group" aria-label="Situação da amostra">
    <span class="nome">Amostra</span>
    <div class="botoes">
      {#each CENARIOS.sistemas as c, i (c.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={iSit === i} onclick={() => (iSit = i)}>{c.rotulo}</button>
      {/each}
    </div>
  </div>
  <p class="nota">{sit.nota}.</p>

  <div class="abas" role="tablist" aria-label="Estratégia de calibração" tabindex="-1" onkeydown={teclaAbas}>
    {#each ESTRATEGIAS as e (e.id)}
      {@const r = sims[e.id]}
      <button type="button" role="tab" class="aba" aria-selected={estrategia === e.id} tabindex={estrategia === e.id ? 0 : -1} onclick={() => (estrategia = e.id)}>
        <span class="aba-nome">{e.nome}</span>
        <span class="aba-valor">{fmt(r.cEstimado, 2)} ppm</span>
        <span class="aba-veredito">{acerta(r.erroPct) ? '✓ acerta' : `✗ erra ${fmt(r.erroPct, 0)}%`}</span>
      </button>
    {/each}
  </div>

  <div class="graficos" bind:clientWidth={largura}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricaoDesenho}>
      {#each ys as t (t)}
        <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
        <text x={ML - 6} y={Y(t) + 4} class="eixo" text-anchor="end">{fmt(t, t < 10 && yMax < 10 ? 1 : 0)}</text>
      {/each}
      {#each xs as t (t)}
        <line x1={X(t)} x2={X(t)} y1={H - MB} y2={H - MB + 5} class="eixo-linha" />
        <text x={X(t)} y={H - MB + 18} class="eixo" text-anchor="middle">{fmt(t, casasX).replace('−0', '0')}</text>
      {/each}
      <line x1={ML} x2={W - MR} y1={Y(0)} y2={Y(0)} class="eixo-linha" />
      {#if estrategia === 'adicao'}<line x1={X(0)} x2={X(0)} y1={MT} y2={H - MB} class="eixo-linha" />{/if}
      <text x={W - MR} y={H - 4} class="rotulo-eixo" text-anchor="end">{estrategia === 'adicao' ? 'padrão adicionado (ppm)' : estrategia === 'interno' ? 'c_A / c_PI' : 'concentração do padrão (ppm)'}</text>
      <text x={ML} y={MT - 1} class="rotulo-eixo">{s.rotuloY}</text>

      <line x1={X(xIni)} y1={Y(retaY(xIni))} x2={X(xFim)} y2={Y(retaY(xFim))} class="reta" />
      {#if s.yAmostra !== null}
        <!-- leitura da amostra: horizontal até a reta, vertical até o eixo -->
        <line x1={ML} x2={X(s.xEstimado)} y1={Y(s.yAmostra)} y2={Y(s.yAmostra)} class="leitura-linha" />
        <line x1={X(s.xEstimado)} x2={X(s.xEstimado)} y1={Y(s.yAmostra)} y2={Y(0)} class="leitura-linha" />
      {/if}
      {#each s.pontos as p, i (i)}
        <circle cx={X(p.x)} cy={Y(p.y)} r="5" class="ponto" />
      {/each}
      <!-- valor real (losango) e estimado (triângulo) no eixo x -->
      <path d={`M ${X(s.xReal)} ${Y(0) - 8} l 7 8 l -7 8 l -7 -8 z`} class="real"><title>valor real</title></path>
      <path d={`M ${X(s.xEstimado)} ${Y(0) - 9} l 7 14 h -14 z`} class="estimado"><title>estimado</title></path>
    </svg>
    <p class="chaves"><span>● padrões</span><span>◆ valor real ({fmt(s.cReal, 1)} ppm)</span><span>▲ estimado ({fmt(s.cEstimado, 2)} ppm)</span></p>

    <svg width={W} height={HR} viewBox={`0 0 ${W} ${HR}`} role="img" aria-label={`Resíduos do ajuste. ${leituraRes}`}>
      <line x1={ML} x2={W - MR} y1={YR(0)} y2={YR(0)} class="eixo-linha" />
      <text x={ML} y="9" class="rotulo-eixo">resíduos (y − ŷ)</text>
      {#each s.pontos as p, i (i)}
        <line x1={X(p.x)} x2={X(p.x)} y1={YR(0)} y2={YR(s.modelo.residuos[i])} class="haste" />
        <circle cx={X(p.x)} cy={YR(s.modelo.residuos[i])} r="4" class="ponto-res" />
      {/each}
    </svg>
  </div>
  <p class="leitura" aria-live="polite">{veredito} {leituraRes}</p>
</section>

<style>
  .comp {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome {
    min-width: 4.5rem;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .nota {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto-secundario);
    min-height: 1.5em;
  }
  .abas {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--espaco-2);
  }
  .aba {
    display: grid;
    gap: 2px;
    min-height: var(--altura-toque);
    padding: var(--espaco-2);
    text-align: left;
    background: var(--superficie);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: var(--raio, 8px);
    cursor: pointer;
    font: inherit;
  }
  .aba[aria-selected='true'] {
    background: var(--area-suave);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .aba-nome {
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
  }
  .aba-valor,
  .aba-veredito {
    font-family: var(--fonte-mono);
    font-size: 0.8125rem;
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible,
  .aba:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .graficos {
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 2 4;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .eixo,
  .rotulo-eixo {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo {
    font-family: var(--fonte-mono);
  }
  .rotulo-eixo {
    fill: var(--texto-secundario);
  }
  .reta {
    stroke: var(--area);
    stroke-width: 2;
  }
  .leitura-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }
  .ponto {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .real {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .estimado {
    fill: var(--texto);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .haste {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .ponto-res {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2;
  }
  .chaves {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
    margin: 0;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .leitura {
    margin: 0;
    min-height: 3.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  @media (max-width: 480px) {
    .abas {
      grid-template-columns: 1fr;
    }
    .aba {
      grid-template-columns: 1fr auto auto;
      align-items: center;
      gap: var(--espaco-2);
    }
  }
</style>
