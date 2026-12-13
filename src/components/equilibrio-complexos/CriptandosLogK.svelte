<script lang="ts">
  // ============================================================
  // CriptandosLogK.svelte — cena do encaixe cavidade × íon (criptandos) e do efeito macrocíclico.
  //
  // Parte 1 (GraficoSVG, reaproveitado): log K_c × raio do cátion alcalino, uma série por criptando
  // (Miessler 5ª ed., p. 257, Fig. 8.7; metanol:água 95:5). Escolher um criptando marca a faixa do raio da
  // sua cavidade no eixo x: o pico da curva cai perto dela (pré-organização: a cavidade já tem o tamanho certo).
  // O máximo de cada criptando (negrito no livro) aparece com anel. "<2,0" do livro NUNCA vira número:
  // o ponto fica como "sem dado" (× no pé do eixo) e o cartão diz o limite.
  //
  // Parte 2: efeito macrocíclico, log K₁ do Cu²⁺ com uma tetramina aberta × o macrociclo correspondente
  // (Housecroft e Sharpe, 2ª ed., p. 186). Dois números, duas barras.
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import GraficoSVG, { type SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    CATIONS,
    CRIPTANDOS,
    FONTES_EXTRAS,
    NOMES_CRIPTANDOS,
    logKc,
    logKcTexto,
    melhorCation,
    num,
    rotuloCriptando,
    type Criptando,
  } from '../../lib/equilibrio-complexos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let escolhido = $state<Criptando>('C222');

  const series: SerieGrafico[] = NOMES_CRIPTANDOS.map((c) => ({
    id: c,
    rotulo: `${rotuloCriptando(c)} · cavidade ${CRIPTANDOS.raio_cavidade_pm[c]} pm`,
    pontos: CATIONS.map((ion) => ({
      x: CRIPTANDOS.raios_ion_pm[ion],
      y: logKc(c, ion),
      rotulo: ion.replace('+', '⁺'),
      destaque: melhorCation(c) === ion,
      semDado: logKc(c, ion) === null ? `o livro dá só ${logKcTexto(c, ion)}` : undefined,
      nota:
        `${ion.replace('+', '⁺')}: raio ${CRIPTANDOS.raios_ion_pm[ion]} pm; cavidade de ${rotuloCriptando(c)}: ${CRIPTANDOS.raio_cavidade_pm[c]} pm.` +
        (melhorCation(c) === ion ? ' Maior log K deste criptando (negrito no livro).' : '') +
        (c === 'C221' && ion === 'Cs+' ? ' Nota do livro: podem existir complexos 2:1.' : ''),
    })),
  }));

  const raioCav = $derived(CRIPTANDOS.raio_cavidade_pm[escolhido]);
  const faixas = $derived([{ de: raioCav - 3, ate: raioCav + 3, rotulo: `cavidade ${rotuloCriptando(escolhido)}` }]);

  // ---------- macrociclo ----------
  const mac = FONTES_EXTRAS.macrociclico;
  const MAX_LOG = 30;
  const razao = 10 ** (mac.macrociclo.logK1 - mac.aberto.logK1);

  let notas: CartaoItem | undefined = $state();
</script>

<section class="criptandos cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="acoes">
    <div class="grupo" role="group" aria-label="Marcar a cavidade de um criptando">
      {#each NOMES_CRIPTANDOS as c (c)}
        <button type="button" class="botao chip" aria-pressed={escolhido === c} onclick={() => (escolhido = c)}>{rotuloCriptando(c)}</button>
      {/each}
    </div>
    <button type="button" class="botao botao-secundario" onclick={(e) => notas?.abrir(e.currentTarget)}>Notas da tabela</button>
  </div>

  <div class="corpo">
    <div class="graf">
      <GraficoSVG
        {series}
        eixoX={{ rotulo: 'raio do cátion', unidade: 'pm', min: 60, max: 195, marcas: CATIONS.map((i) => ({ valor: CRIPTANDOS.raios_ion_pm[i], rotulo: i.replace('+', '⁺') })) }}
        eixoY={{ rotulo: 'log K_c', min: 0, max: 11, casas: 2 }}
        descricao={`log K de complexação de Li⁺ a Cs⁺ por quatro criptandos. Cada criptando tem um cátion preferido: [2.1.1] prende melhor Li⁺, [2.2.1] Na⁺, [2.2.2] K⁺ e [3.2.2] Rb⁺; o pico cai perto do raio da cavidade. Faixa marcada: cavidade de ${rotuloCriptando(escolhido)}, ${raioCav} pm.`}
        fonte="Miessler, 5ª ed., p. 257 (Fig. 8.7)"
        rotulosNosPontos={false}
        faixasX={faixas}
        altura={300}
        area="coordenacao"
      />
    </div>

    <figure class="macro" aria-label="Efeito macrocíclico">
      <figcaption class="rotulo">Cu²⁺ com 4 N: aberto × anel</figcaption>
      <div class="barras" role="img" aria-label={`log K₁: ${num(mac.aberto.logK1)} para a cadeia aberta e ${num(mac.macrociclo.logK1)} para o macrociclo, cerca de ${num(razao / 1e4, 1)} × 10⁴ vezes mais estável.`}>
        {#each [{ r: mac.aberto.rotulo, v: mac.aberto.logK1, c: 'aberto' }, { r: mac.macrociclo.rotulo, v: mac.macrociclo.logK1, c: 'anel' }] as b (b.c)}
          <div class="bar">
            <span class="mono v">{num(b.v)}</span>
            <span class={`coluna ${b.c}`} style={`--h: ${(b.v / MAX_LOG) * 100}%`}></span>
            <span class="sec r">{b.r}</span>
          </div>
        {/each}
      </div>
      <p class="sec">log K₁ · {mac.nota}</p>
      <p class="sec fonte">Housecroft e Sharpe, 2ª ed., p. 186</p>
    </figure>
  </div>

  <CartaoItem bind:this={notas} rotulo="Notas da tabela de criptandos" titulo="Notas da tabela">
    {#each CRIPTANDOS.notas as n}<p>{n}</p>{/each}
    <p class="sec">{CRIPTANDOS.descricao}</p>
  </CartaoItem>
</section>

<style>
  .criptandos {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-3);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .chip {
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    font-family: var(--fonte-mono);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .graf {
    min-width: 0;
  }
  .macro {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  .macro p {
    margin: 0;
  }
  .barras {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--espaco-3);
    height: 200px;
  }
  .bar {
    display: grid;
    grid-template-rows: auto 1fr auto;
    justify-items: center;
    gap: var(--espaco-1);
    min-height: 0;
  }
  .coluna {
    align-self: end;
    width: 60%;
    height: var(--h);
    border-radius: var(--raio-sm) var(--raio-sm) 0 0;
  }
  .coluna.aberto {
    background: var(--area-suave);
    border: 2px dashed var(--area);
  }
  .coluna.anel {
    background: var(--area);
  }
  .r {
    text-align: center;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>
