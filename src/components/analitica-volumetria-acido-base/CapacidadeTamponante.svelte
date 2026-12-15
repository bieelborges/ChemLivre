<script lang="ts">
  // ============================================================
  // CapacidadeTamponante.svelte — cena 3 do módulo 7 da Analítica.
  // Ácido acético (Ka do Apêndice 3, p. A-9) titulado com NaOH: à esquerda a curva pH × V com a meia-equivalência; à direita β × pH, que
  // tem o máximo em pH = pKa (Skoog et al., 8ª ed., Cap. 9, Seção 9C.2, p. 260–261 e Fig. 9.6; Cap. 14, p. 386). A diluição pelo titulante encolhe o sino.
  // Química: src/lib/analitica-volumetria-acido-base.ts. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    curvaTitulacaoExata, sistemaDeFamilia, volumesDeLeitura, leituraEmVolume, capacidadeTamponante, alfasEmPh, familia, pKa, fmt,
  } from '../../lib/analitica-volumetria-acido-base';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPH from './CurvaPH.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const NIVEIS = [0.1, 0.01, 0.001];
  const V0 = 25;
  const s = sistemaDeFamilia('acetico');
  const pka = pKa(familia('acetico').kas[0]);
  let iConc = $state(0);
  let iV = $state(0);

  const c = $derived(NIVEIS[iConc]);
  const curva = $derived(curvaTitulacaoExata(s, c, V0, c));
  const veq = $derived(curva.equivalencias[0].v);
  const volumes = $derived(volumesDeLeitura([veq / 2, veq], curva.vMax));
  const vIdx = $derived(Math.min(iV, volumes.length - 1));
  const v = $derived(volumes[vIdx]);
  const L = $derived(leituraEmVolume(curva, v));
  const alfas = $derived(alfasEmPh(familia('acetico').kas, L.pH));
  const meia = $derived(Math.abs(v - veq / 2) < 1e-6);

  const faixaPh = Array.from({ length: 121 }, (_, i) => 2 + i * 0.05);
  const betaSem = $derived(faixaPh.map((ph) => ({ x: ph, y: capacidadeTamponante(s, c, V0, 0, ph) })));
  const betaAgora = $derived(faixaPh.map((ph) => ({ x: ph, y: capacidadeTamponante(s, c, V0, v, ph) })));

  const serieV = $derived([{ id: 'ph', rotulo: 'pH', pontos: curva.pontos.map((p) => ({ x: p.v, y: p.pH })), marca: { x: v, y: L.pH } }]);
  const serieB = $derived([
    { id: 'b0', rotulo: 'sem diluição', pontos: betaSem, traco: 'tracejado' as const, rotuloEm: 6.4 },
    { id: 'b1', rotulo: 'no volume atual', pontos: betaAgora, marca: { x: L.pH, y: L.capacidadeTamponante }, rotuloEm: 3.1 },
  ]);
  const leitura = $derived(
    `${fmt(v, 2)} mL de NaOH: pH = ${fmt(L.pH, 2)}; α(HA) = ${fmt(alfas[0], 3)} e α(A⁻) = ${fmt(alfas[1], 3)}; β = ${fmt(L.capacidadeTamponante, 4)} mol L⁻¹.` +
      (meia ? ` Meia-equivalência: [HA] = [A⁻] e pH = pKa = ${fmt(pka, 2)}.` : '')
  );
  function irMeia() {
    let m = 0;
    volumes.forEach((x, i) => { if (Math.abs(x - veq / 2) < Math.abs(volumes[m] - veq / 2)) m = i; });
    iV = m;
  }
</script>

<section class="tam" data-area="acidos" aria-label="Capacidade tamponante">
  <div class="controles">
    <Passo rotulo="Concentração do ácido acético" valor={`${fmt(c, c < 0.01 ? 4 : 3)} M`} indice={iConc} total={NIVEIS.length} aoMudar={(i) => { iConc = i; iV = 0; }} />
    <Passo rotulo="Volume de NaOH" valor={`${fmt(v, 2)} mL`} indice={vIdx} total={volumes.length} aoMudar={(i) => (iV = i)} />
    <div class="botoes"><button type="button" class="botao botao-secundario" onclick={irMeia}>Ir à meia-equivalência</button></div>
  </div>

  <div class="duas">
    <CurvaPH
      series={serieV}
      xMax={curva.vMax}
      verticais={[{ v: veq / 2, rotulo: '½ PE' }, { v: veq, rotulo: 'PE' }]}
      horizontais={[{ v: pka, rotulo: `pKa = ${fmt(pka, 2)}` }]}
      yMin={0}
      yMax={14}
      yRotuloEixo="pH"
      xRotuloEixo="volume de NaOH (mL)"
      altura={240}
      descricao={`Curva de titulação do ácido acético com a meia-equivalência marcada em ${fmt(veq / 2, 2)} mL, onde o pH é igual ao pKa.`}
    />
    <CurvaPH
      series={serieB}
      xMin={2}
      xMax={8}
      horizontais={[]}
      verticais={[{ v: pka, rotulo: 'pKa' }]}
      yMin={0}
      yRotuloEixo="β (mol/L por unidade de pH)"
      xRotuloEixo="pH"
      casasY={2}
      altura={240}
      descricao={`${descricao} Agora: ${leitura}`}
    />
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">
    Ka = 1,75 × 10⁻⁵ (Apêndice 3 do Skoog, p. A-9). β usa a concentração já diluída; volume e concentrações são exemplos nossos.
  </p>
</section>

<style>
  .tam { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .duas { display: grid; gap: var(--espaco-3); grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 760px) { .duas { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4em; }
  .rodape { color: var(--texto-secundario); }
</style>
