<script lang="ts">
  // ============================================================
  // PropagadorDeIncerteza.svelte — como as incertezas de balança, balão, pipeta e bureta se combinam numa titulação.
  //
  // c(x) = m·V(bureta) / (M·V(balão)·V(pipeta)): um quociente de medidas. Pela Tab. 6.4 (Skoog, p. 130, Eq. 6.12) as
  // incertezas RELATIVAS somam-se em quadratura. O aluno troca a massa pesada e o volume gasto na bureta e vê qual
  // contribuição domina (a maior barra). Segundo modo: pH ± 0,02 → incerteza relativa de [H⁺] (Eq. 6.15, p. 134).
  //
  // Química: contribuicoesRelativas e incertezaDeH (src/lib/analitica-estatistica.ts). Tolerâncias: INSTRUMENTOS no JSON.
  // A tolerância de vidraria é limite do fabricante, usada aqui como estimativa de s (simplificação didática declarada).
  // Props: descricao (obrigatório)
  // ============================================================
  import { INSTRUMENTOS, contribuicoesRelativas, fmt, formatarMedida, incertezaDeH } from '../../lib/analitica-estatistica';
  import Passo from './Passo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const MASSAS = [0.05, 0.25, 1, 2]; // g (valores de exemplo escolhidos para a figura)
  const VOLUMES = [5, 10, 25, 40]; // mL gastos na bureta (idem)
  const PHS = [2, 4, 7, 10, 12];
  const SPHS = [0.01, 0.02, 0.05];

  let modo = $state<'titulacao' | 'ph'>('titulacao');
  let iM = $state(0);
  let iV = $state(1);
  let iPh = $state(2);
  let iS = $state(1);

  const massa = $derived(MASSAS[iM]);
  const volume = $derived(VOLUMES[iV]);
  const comb = $derived(
    contribuicoesRelativas([
      { nome: 'Balança', valor: massa, s: INSTRUMENTOS.balanca_analitica.s },
      { nome: 'Balão de 100 mL', valor: INSTRUMENTOS.balao_100_mL.capacidade, s: INSTRUMENTOS.balao_100_mL.tolerancia },
      { nome: 'Pipeta de 25 mL', valor: INSTRUMENTOS.pipeta_25_mL.capacidade, s: INSTRUMENTOS.pipeta_25_mL.tolerancia },
      { nome: 'Bureta de 50 mL', valor: volume, s: INSTRUMENTOS.bureta_50_mL.tolerancia },
    ]),
  );
  const ESCALA_MAX = 0.012; // 1,2 % (fixo: as barras não mudam de escala)
  const pct = (r: number) => (r * 100 < 0.1 ? fmt(r * 100, 3) : fmt(r * 100, 2)) + '%';
  const larg = (r: number) => `${Math.min(100, (r / ESCALA_MAX) * 100)}%`;

  const ph = $derived(PHS[iPh]);
  const sPh = $derived(SPHS[iS]);
  const h = $derived(incertezaDeH(ph, sPh));
  // [H⁺] relativo (centro = 100 %): extremos 10^(±s) → 95,5 % e 104,7 % para s = 0,02
  const hBaixo = $derived(10 ** -sPh * 100);
  const hAlto = $derived(10 ** sPh * 100);
  const posH = (v: number) => `${((v - 85) / 30) * 100}%`; // eixo de 85 % a 115 %
  const posPh = (v: number) => `${((v + 0.06) / 0.12) * 100}%`; // eixo de −0,06 a +0,06 unidades de pH

  const descricaoDesenho = $derived(
    modo === 'titulacao'
      ? `${descricao} Agora: massa ${fmt(massa, 3)} g e ${volume} mL na bureta; incerteza relativa total ${pct(comb.total)}; domina: ${comb.dominante.nome}.`
      : `${descricao} Agora: pH ${ph} com desvio ${fmt(sPh, 2)}; a incerteza relativa de [H⁺] é ${pct(h.sRelativo)}.`,
  );
</script>

<section class="propagador" data-area="quimiometria" aria-label="Propagação de incerteza">
  <div class="abas" role="group" aria-label="Escolha o exemplo">
    <button type="button" class="botao botao-secundario" aria-pressed={modo === 'titulacao'} onclick={() => (modo = 'titulacao')}>Titulação</button>
    <button type="button" class="botao botao-secundario" aria-pressed={modo === 'ph'} onclick={() => (modo = 'ph')}>pH e [H⁺]</button>
  </div>

  {#if modo === 'titulacao'}
    <p class="equacao" aria-label="concentração igual a massa vezes volume da bureta, dividido por massa molar, volume do balão e volume da pipeta">
      c = m · V<sub>bureta</sub> ÷ (M · V<sub>balão</sub> · V<sub>pipeta</sub>)
    </p>
    <div class="grade" role="group" aria-label={descricaoDesenho}>
      {#each comb.itens as it (it.nome)}
        {@const domina = it.nome === comb.dominante.nome}
        <div class="linha" class:domina>
          <span class="nome">{it.nome}{#if domina} <strong>(domina)</strong>{/if}</span>
          <span class="trilho"><span class="barra" class:forte={domina} style:width={larg(it.relativa)}></span></span>
          <span class="valor">{pct(it.relativa)}</span>
        </div>
      {/each}
      <div class="linha total">
        <span class="nome">Total (em quadratura)</span>
        <span class="trilho"><span class="barra soma" style:width={larg(comb.total)}></span></span>
        <span class="valor">{pct(comb.total)}</span>
      </div>
    </div>
    <p class="nota">
      Somar simplesmente daria {pct(comb.somaSimples)}; a raiz da soma dos quadrados dá {pct(comb.total)}, sempre pouco acima da maior contribuição.
    </p>
    <div class="controles">
      <Passo rotulo="Massa pesada" valor={`${fmt(massa, 2)} g`} indice={iM} total={MASSAS.length} aoMudar={(i) => (iM = i)} />
      <Passo rotulo="Volume na bureta" valor={`${volume} mL`} indice={iV} total={VOLUMES.length} aoMudar={(i) => (iV = i)} />
    </div>
    <p class="nota">Balança: s = 0,1 mg. Vidraria classe A: a tolerância do fabricante entra como estimativa de s (simplificação).</p>
  {:else}
    <p class="equacao">[H⁺] = 10<sup>−pH</sup> · s<sub>[H⁺]</sub>/[H⁺] = 2,303 · s<sub>pH</sub></p>
    <div class="grade" role="group" aria-label={descricaoDesenho}>
      <div class="faixa">
        <span class="nome">pH = {ph} ± {fmt(sPh, 2)}</span>
        <span class="regua">
          <span class="intervalo" style:left={posPh(-sPh)} style:width={`${(2 * sPh * 100) / 0.12}%`}></span>
          <span class="centro" style:left={posPh(0)}></span>
        </span>
        <span class="legenda-regua">eixo do pH: de −0,06 a +0,06 unidades</span>
      </div>
      <div class="faixa">
        <span class="nome">[H⁺] = {formatarMedida(h.resultado, h.sResultado)} mol/L</span>
        <span class="regua">
          <span class="intervalo conc" style:left={posH(hBaixo)} style:width={`${((hAlto - hBaixo) / 30) * 100}%`}></span>
          <span class="centro" style:left={posH(100)}></span>
        </span>
        <span class="legenda-regua">eixo da concentração: de 85% a 115% do valor central</span>
      </div>
    </div>
    <p class="leitura" aria-live="polite">Uma incerteza de ± {fmt(sPh, 2)} no pH vira ± {pct(h.sRelativo)} na concentração, em qualquer pH.</p>
    <div class="controles">
      <Passo rotulo="pH" valor={String(ph)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} />
      <Passo rotulo="s do pH" valor={fmt(sPh, 2)} indice={iS} total={SPHS.length} aoMudar={(i) => (iS = i)} />
    </div>
  {/if}
</section>

<style>
  .propagador {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
    max-width: 44rem;
  }
  .abas {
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
  .equacao {
    margin: 0;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
    line-height: var(--linha-formula);
    color: var(--texto);
  }
  .grade {
    display: grid;
    gap: var(--espaco-2);
  }
  .linha {
    display: grid;
    grid-template-columns: minmax(7rem, 11rem) 1fr 4rem;
    align-items: center;
    gap: var(--espaco-2);
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .linha.total {
    margin-top: var(--espaco-2);
    padding-top: var(--espaco-2);
    border-top: var(--borda-fina) solid var(--borda);
  }
  .trilho {
    display: block;
    height: 14px;
    background: var(--fundo);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    overflow: hidden;
  }
  .barra {
    display: block;
    height: 100%;
    min-width: 2px;
    background: var(--area-suave);
    border-right: 3px solid var(--area);
  }
  .barra.forte {
    background: var(--area);
  }
  .barra.soma {
    background: var(--area-suave);
    outline: 2px dashed var(--area);
    outline-offset: -2px;
  }
  .valor {
    font-family: var(--fonte-mono);
    text-align: right;
  }
  .nota,
  .leitura {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto-corpo);
    min-height: 2.5em;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .faixa {
    display: grid;
    gap: var(--espaco-1);
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
  }
  .regua {
    position: relative;
    display: block;
    height: 22px;
    background: var(--fundo);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  .intervalo {
    position: absolute;
    top: 4px;
    bottom: 4px;
    background: var(--area);
    border-radius: 2px;
  }
  .intervalo.conc {
    background: var(--area-suave);
    border: 2px solid var(--area);
  }
  .centro {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--texto);
  }
  .legenda-regua {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  @media (max-width: 420px) {
    .linha {
      grid-template-columns: 1fr 3.5rem;
    }
    .linha .nome {
      grid-column: 1 / -1;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .barra,
    .intervalo {
      transition: width 0.2s ease, left 0.2s ease;
    }
  }
</style>
