<script lang="ts">
  // ============================================================
  // TituladorCondutimetricoDecomposto.svelte — ÂNCORA do M11: curva G × V com a soma e as retas tracejadas de cada íon (λ°·c).
  // Química: κ = Σ λ°_i·c_i (Atkins-FQ8, Eq. 21.30, p. 763; λ° da Tab. 21.5, p. 1019). O botão "Corrigir diluição" multiplica por (V₀+V)/V₀: a curva arqueada vira duas semirretas.
  // Curvas CALCULADAS (os livros do acervo não imprimem curva condutimétrica). Cálculo: src/lib/instrumental-condutimetria-coulometria.ts.
  // Interação: botões escolhem o sistema; passos mudam a concentração e o volume; tocar num ponto do gráfico também escolhe o volume.
  // Props: descricao (obrigatório)
  // ============================================================
  import GraficoSVG from '../visuais/GraficoSVG.svelte';
  import type { SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { CONCENTRACOES, cientifico, SISTEMAS, V_ANALITO_ML, curvaTitulacaoCondutimetrica, fmt, sistema, vEquivalencia } from '../../lib/instrumental-condutimetria-coulometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const PASSOS = 20;
  let id = $state('hcl-naoh');
  let iConc = $state(0);
  let corrigir = $state(false);
  let k = $state(5);

  const s = $derived(sistema(id));
  const c = $derived(CONCENTRACOES[iConc]);
  const veq = $derived(vEquivalencia(c, V_ANALITO_ML, c));
  const curva = $derived(curvaTitulacaoCondutimetrica(s, c, V_ANALITO_ML, c, PASSOS));
  const fator = (p: { vMl: number }) => (corrigir ? (V_ANALITO_ML + p.vMl) / V_ANALITO_ML : 1);
  const ids = $derived(curva[0].contribuicoes.map((x) => x.id));
  const MARC = ['quadrado', 'triangulo', 'losango', 'circulo'] as const;
  const TRACO = ['tracejado', 'pontilhado', 'tracejado', 'pontilhado'] as const;
  const series = $derived<SerieGrafico[]>([
    { id: 'total', rotulo: corrigir ? 'soma dos íons, G corrigida' : 'soma dos íons, G medida', traco: 'cheio', marcador: 'circulo', pontos: curva.map((p, j) => ({ x: p.vMl, y: corrigir ? p.GCorrigida : p.G, chave: String(j), destaque: j === k })) },
    ...ids.map((ionId, n): SerieGrafico => ({
      id: ionId,
      rotulo: curva[0].contribuicoes[n].rotulo,
      traco: TRACO[n % 4],
      marcador: MARC[n % 4],
      pontos: curva.map((p, j) => ({ x: p.vMl, y: p.contribuicoes[n].kappa_mS_cm * fator(p), chave: String(j) })),
    })),
  ]);
  const yMax = $derived(Math.ceil(Math.max(...curva.map((p) => p.GCorrigida)) * 1.05 * 10) / 10);
  const ponto = $derived(curva[k]);
  const total = $derived(corrigir ? ponto.GCorrigida : ponto.G);
  const fmtG = (g: number) => (g >= 10 ? fmt(g, 1) : g >= 0.1 ? fmt(g, 2) : g >= 0.001 ? fmt(g, 3) : '< 0,001');
  const fmtC = (x: number) => (x === 0 ? '0' : x >= 0.01 ? `${fmt(x, 3)} M` : `${cientifico(x, 1)} M`);
  const leitura = $derived(
    `${s.rotulo}, ${fmt(c, c < 0.01 ? 3 : 2)} M. Com ${fmt(ponto.vMl, 1)} mL de titulante (${ponto.vMl === veq ? 'exatamente o ponto de equivalência' : ponto.vMl < veq ? `${fmt(veq - ponto.vMl, 1)} mL antes do ponto de equivalência` : `${fmt(ponto.vMl - veq, 1)} mL depois do ponto de equivalência`}), a condutância ${corrigir ? 'corrigida' : 'medida'} é ${fmtG(total)} mS. ` +
      ponto.contribuicoes.map((x) => `${x.rotulo}: ${fmtG(x.kappa_mS_cm * fator(ponto))} mS (${fmtC(x.cMolL)})`).join('; ') + '.'
  );
  function escolher(novo: string) { id = novo; }
</script>

<section class="ancora" data-area="redox" aria-label="Titulação condutimétrica decomposta por íon">
  <div class="escolha" role="group" aria-label="Sistema titulado">
    {#each SISTEMAS as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={id === x.id} onclick={() => escolher(x.id)}>{x.rotulo}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="Concentração" valor={`${fmt(c, c < 0.01 ? 3 : 2)} M`} indice={iConc} total={CONCENTRACOES.length} aoMudar={(i) => (iConc = i)} />
    <Passo rotulo="Titulante" valor={`${fmt(ponto.vMl, 1)} mL`} indice={k} total={PASSOS + 1} aoMudar={(i) => (k = i)} />
    <button type="button" class="botao botao-secundario opcao" aria-pressed={corrigir} onclick={() => (corrigir = !corrigir)}>
      Corrigir diluição: G · (V₀ + V) / V₀ {corrigir ? '(ligado)' : '(desligado)'}
    </button>
  </div>

  <GraficoSVG
    {series}
    eixoX={{ rotulo: 'Titulante adicionado', unidade: 'mL', min: 0, max: 2 * veq, casas: 0 }}
    eixoY={{ rotulo: 'Condutância', unidade: 'mS', min: 0, max: yMax, casas: 1 }}
    descricao={`${descricao} Agora: ${s.rotulo}, ${corrigir ? 'com' : 'sem'} correção de diluição. Forma: ${s.forma}.`}
    rotulosNosPontos={false}
    faixasX={[{ de: veq - 0.01 * veq, ate: veq + 0.01 * veq, rotulo: 'PE' }]}
    altura={300}
    area="redox"
    fonte="calculado por κ = Σ λ°·c (Atkins-FQ8, Eq. 21.30, p. 763; Tab. 21.5, p. 1019)"
    aoEscolherPonto={(_s, p) => { const j = Number(p.chave); if (Number.isFinite(j)) k = j; }}
  >
    {#snippet cartao({ ponto: p })}
      {@const j = Number(p.chave)}
      {#if Number.isFinite(j)}<p>{fmt(curva[j].vMl, 1)} mL: soma {fmtG(corrigir ? curva[j].GCorrigida : curva[j].G)} mS.</p>{/if}
    {/snippet}
  </GraficoSVG>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">K da célula = 1 cm⁻¹ (G = κ), 25 °C, λ° de diluição infinita: a escala em mS é aproximada. Curva calculada, não medida. Titulante com a mesma concentração do analito (50,0 mL).</p>
</section>

<style>
  .ancora { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
