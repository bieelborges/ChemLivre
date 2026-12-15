<script lang="ts">
  // ============================================================
  // CurvaRedoxNernstViva.svelte — âncora do módulo 9: curva E × V por Nernst exata.
  // O aluno escolhe o analito (Fe²⁺ ou U⁴⁺), o oxidante (Ce⁴⁺, MnO₄⁻, Cr₂O₇²⁻) e o meio; vê (a) a curva sem depender da diluição,
  // (b) o PE deslocado da média simples quando n_analito ≠ n_titulante e (c) a faixa de viragem de um indicador.
  // Exemplos do livro: 50,00 mL de Fe²⁺ 0,0500 M ou U⁴⁺ 0,02500 M com Ce⁴⁺ 0,1000 M em H₂SO₄ 1,0 M (Skoog et al., 8ª ed., Tab. 19.2, p. 551).
  // Química: src/lib/analitica-volumetria-redox.ts. Concentrações dos outros oxidantes são NOSSAS (escolhidas para dar Veq = 25,00 mL).
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    semirreacao, temDado, MEIOS, INDICADORES, curvaTitulacaoRedox, vEquivalencia, potencialEmVolume, potencialEquivalencia, mediaSimples,
    ehSimetrica, saltoDePotencial, faixaDoIndicador, indicadorServe, erroDeViragem, fmt, type EntradaTitulacao,
  } from '../../lib/analitica-volumetria-redox';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import GraficoE from './GraficoE.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const ANALITOS = [{ id: 'fe', rot: 'Fe²⁺', c: 0.05 }, { id: 'u', rot: 'U⁴⁺', c: 0.025 }];
  const TITULANTES = [{ id: 'ce', rot: 'Ce⁴⁺', c: 0.1 }, { id: 'mno4', rot: 'MnO₄⁻', c: 0.02 }, { id: 'cr2o7', rot: 'Cr₂O₇²⁻', c: 1 / 60 }];
  const MEIOS_USADOS = ['HClO4', 'H2SO4', 'H3PO4'];
  const INDS = [{ id: '', rot: 'sem indicador' }, { id: 'ferroina', rot: 'ferroína' }, { id: 'difenilamina-sulfonato', rot: 'ác. difenilaminossulfônico' }];
  const DILUICOES = [1, 0.1, 0.01];
  const PHS = [0, 1, 2, 3];
  const FRACOES = [0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 0.999, 1, 1.001, 1.01, 1.1, 1.5, 2];
  const V_ANALITO = 50;

  let analito = $state('fe');
  let titulante = $state('ce');
  let meio = $state('H2SO4');
  let indicador = $state('');
  let iDil = $state(0);
  let iPh = $state(0);
  let iF = $state(5);

  const rotMeio = (id: string) => MEIOS.find((m) => m.id === id)!.rotulo;
  const ok = (a: string, t: string, m: string) => temDado(a, m) && temDado(t, m);
  const pode = (a: string, t: string, m: string) => ok(a, t, m);

  const dil = $derived(DILUICOES[iDil]);
  const ph = $derived(PHS[iPh]);
  const A = $derived(ANALITOS.find((x) => x.id === analito)!);
  const T = $derived(TITULANTES.find((x) => x.id === titulante)!);
  const temH = $derived(semirreacao(analito).h > 0 || semirreacao(titulante).h > 0);
  const entrada = $derived<EntradaTitulacao>({ analito, titulante, cAnalito: A.c * dil, vAnalito: V_ANALITO, cTitulante: T.c * dil, ph: temH ? ph : 0, meio });
  const valido = $derived(ok(analito, titulante, meio));

  const veq = $derived(valido ? vEquivalencia(entrada) : 25);
  const curva = $derived(valido ? curvaTitulacaoRedox(entrada) : []);
  const ePe = $derived(valido ? potencialEquivalencia(entrada) : 0);
  const media = $derived(valido ? mediaSimples(analito, titulante, entrada.ph, meio) : 0);
  const salto = $derived(valido ? saltoDePotencial(entrada) : { antes: 0, depois: 0, largura: 0 });
  const simetrica = $derived(ehSimetrica(analito, titulante));
  const ind = $derived(INDICADORES.find((i) => i.id === indicador) ?? null);
  const faixa = $derived(ind ? faixaDoIndicador(ind.e_transicao) : null);
  const veredito = $derived(ind && valido ? indicadorServe(ind.e_transicao, salto) : null);
  const erro = $derived(ind && valido ? erroDeViragem(entrada, ind.e_transicao) : null);

  const f = $derived(FRACOES[iF]);
  const v = $derived(f * veq);
  const eAgora = $derived(valido ? (potencialEmVolume(entrada, v) as number) : 0);
  const yMin = $derived(valido ? Math.floor((Math.min(...curva.map((p) => p.E)) - 0.05) * 10) / 10 : 0);
  const yMax = $derived(valido ? Math.ceil((Math.max(...curva.map((p) => p.E)) + 0.05) * 10) / 10 : 1);

  const serie = $derived([{ id: 'c', rotulo: 'E do sistema', pontos: curva.map((p) => ({ x: p.v, y: p.E })), marca: { x: v, y: eAgora } }]);
  const faixas = $derived(faixa && ind ? [{ de: faixa[0], ate: faixa[1], rotulo: `viragem ${ind.id === 'ferroina' ? 'da ferroína' : 'do difenilaminossulfonato'}` }] : []);
  const NOME_VER = { dentro: 'faixa inteira dentro do salto', parcial: 'faixa só em parte dentro do salto', fora: 'faixa fora do salto' } as const;

  const cdesc = (c: number) => fmt(c, c < 0.01 ? 4 : 3);
  const leitura = $derived(
    !valido
      ? `O livro não traz o potencial do ${T.rot} em ${rotMeio(meio)}; escolha H₂SO₄ ou HClO₄.`
      : `${A.rot} ${cdesc(A.c * dil)} M (${fmt(V_ANALITO, 1)} mL) com ${T.rot} ${cdesc(T.c * dil)} M em ${rotMeio(meio)}${temH ? `, pH ${fmt(ph, 0)}` : ''}: ` +
        `V de equivalência ${fmt(veq, 2)} mL; E no PE ${fmt(ePe, 3)} V, média simples dos dois E°′ ${fmt(media, 3)} V (desvio ${fmt(ePe - media, 3)} V). ` +
        `Curva ${simetrica ? 'simétrica (reação 1:1)' : 'assimétrica (n_analito ≠ n_titulante): o PE se desloca para o par que troca mais elétrons'}. ` +
        `Com ${fmt(v, 2)} mL (${fmt(f * 100, 1)} % do PE): E = ${fmt(eAgora, 3)} V.` +
        (ind && veredito && erro !== null ? ` ${ind.nome} (${fmt(ind.e_transicao, 2)} V): ${NOME_VER[veredito]}; erro de volume ${fmt(erro, 2)} %.` : '')
  );
  const eligeAnalito = (id: string) => () => { if (pode(id, titulante, meio)) analito = id; };
  const eligeTit = (id: string) => () => { if (pode(analito, id, meio)) titulante = id; };
  const eligeMeio = (id: string) => () => { if (pode(analito, titulante, id)) meio = id; };
</script>

<section class="ancora" data-area="redox" aria-label="Curva de titulação redox por Nernst">
  <div class="grupos">
    <div class="grupo" role="group" aria-label="Analito (redutor)">
      <span class="nome">Analito</span>
      {#each ANALITOS as a (a.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={analito === a.id} aria-disabled={!pode(a.id, titulante, meio)} onclick={eligeAnalito(a.id)}>{a.rot}</button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Titulante (oxidante)">
      <span class="nome">Titulante</span>
      {#each TITULANTES as t (t.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={titulante === t.id} aria-disabled={!pode(analito, t.id, meio)} onclick={eligeTit(t.id)}>{t.rot}</button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Meio ácido">
      <span class="nome">Meio</span>
      {#each MEIOS_USADOS as m (m)}
        <button type="button" class="botao botao-secundario" aria-pressed={meio === m} aria-disabled={!pode(analito, titulante, m)} onclick={eligeMeio(m)}>{rotMeio(m)}</button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Indicador redox">
      <span class="nome">Indicador</span>
      {#each INDS as i (i.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={indicador === i.id} onclick={() => (indicador = i.id)}>{i.rot}</button>
      {/each}
    </div>
  </div>
  <div class="controles">
    <Passo rotulo="Diluição das duas soluções" valor={`× ${fmt(dil, dil < 1 ? (dil < 0.1 ? 2 : 1) : 0)}`} indice={iDil} total={DILUICOES.length} aoMudar={(i) => (iDil = i)} />
    <Passo rotulo="pH (pares com H⁺)" valor={temH ? fmt(ph, 0) : 'sem efeito'} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} desativado={!temH} />
    <Passo rotulo="Volume de titulante" valor={`${fmt(v, 2)} mL`} indice={iF} total={FRACOES.length} aoMudar={(i) => (iF = i)} desativado={!valido} />
  </div>

  {#if valido}
    <GraficoE series={serie} xMax={2 * veq} veqs={[veq]} {yMin} {yMax} {faixas} linhas={[{ y: media, rotulo: 'média simples dos E°′' }]} pe={{ x: veq, y: ePe }} {descricao} />
  {:else}
    <p class="vazio" role="img" aria-label={descricao}>Sem dado no livro para esta combinação.</p>
  {/if}

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Exemplo do livro: 50,00 mL de Fe²⁺ 0,0500 M ou U⁴⁺ 0,02500 M com Ce⁴⁺ 0,1000 M em H₂SO₄ 1 M (Tab. 19.2, p. 551). Os outros oxidantes têm concentração nossa.</p>
</section>

<style>
  .ancora { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .grupos { display: grid; gap: var(--espaco-2); }
  .grupo { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-2); }
  .nome { min-width: 5.5rem; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao[aria-disabled='true'] { opacity: 0.45; cursor: not-allowed; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura, .rodape, .vazio { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 7em; }
  .vazio { min-height: 12rem; display: grid; place-items: center; border: 1px dashed var(--borda); color: var(--texto-secundario); }
  .rodape { color: var(--texto-secundario); }
</style>
