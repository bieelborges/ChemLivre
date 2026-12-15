<script lang="ts">
  // ============================================================
  // TituladorAcidoBaseVivo.svelte — âncora e cena 1 do módulo 7 da Analítica.
  // 25,00 mL de HCl, de um ácido fraco (pKa ajustável), de HCl + HA, de H₃PO₄ ou de Na₂CO₃ (titulado com HCl), com titulante da mesma concentração.
  // O aluno troca o sistema, a concentração e a vista (pH, 1ª derivada, 2ª derivada, β) e percorre o volume.
  // Química: src/lib/analitica-volumetria-acido-base.ts (balanço de carga exato; V(pH) em forma fechada; Skoog et al., 8ª ed., Recuadro 14.1, p. 380).
  // Os indicadores e a escolha entre eles ficam na cena 2 (para não repetir recurso). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    curvaTitulacaoExata, sistemaHCl, sistemaFraco, sistemaDeFamilia, sistemaNa2CO3, volumesDeLeitura, leituraEmVolume, inflexaoPorSegundaDerivada, fmt, cientifico,
    type Sistema,
  } from '../../lib/analitica-volumetria-acido-base';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPH from './CurvaPH.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  type Vista = 'ph' | 'd1' | 'd2' | 'beta';
  type Id = 'hcl' | 'fraco' | 'hcl-ha' | 'h3po4' | 'na2co3';
  const SISTEMAS: { id: Id; rotulo: string }[] = [
    { id: 'hcl', rotulo: 'HCl' },
    { id: 'fraco', rotulo: 'Ácido fraco HA' },
    { id: 'hcl-ha', rotulo: 'HCl + HA' },
    { id: 'h3po4', rotulo: 'H₃PO₄' },
    { id: 'na2co3', rotulo: 'Na₂CO₃' },
  ];
  const FRACOS: { rotulo: string; fazer: (comHCl: boolean) => Sistema }[] = [
    { rotulo: 'pKa 2,87 (cloroacético)', fazer: (h) => (h ? { ...sistemaFraco(2.87, true), familia: sistemaDeFamilia('cloroacetico').familia } : sistemaDeFamilia('cloroacetico')) },
    { rotulo: 'pKa 4,76 (acético)', fazer: (h) => (h ? { ...sistemaFraco(4.76, true), familia: sistemaDeFamilia('acetico').familia } : sistemaDeFamilia('acetico')) },
    { rotulo: 'pKa 7,0', fazer: (h) => sistemaFraco(7, h) },
    { rotulo: 'pKa 9,0', fazer: (h) => sistemaFraco(9, h) },
    { rotulo: 'pKa 10,0', fazer: (h) => sistemaFraco(10, h) },
  ];
  const VISTAS: { id: Vista; rotulo: string; eixo: string }[] = [
    { id: 'ph', rotulo: 'pH', eixo: 'pH' },
    { id: 'd1', rotulo: '1ª derivada', eixo: 'ΔpH/ΔV (1/mL)' },
    { id: 'd2', rotulo: '2ª derivada', eixo: 'Δ²pH/ΔV² (1/mL²)' },
    { id: 'beta', rotulo: 'β', eixo: 'β (mol/L por unidade de pH)' },
  ];
  const NIVEIS = [0.1, 0.01, 0.001];
  const V0 = 25;

  let id = $state<Id>('fraco');
  let vista = $state<Vista>('ph');
  let iConc = $state(0);
  let iPka = $state(1);
  let iV = $state(0);
  let iPe = $state(-1);

  const c = $derived(NIVEIS[iConc]);
  const sistema = $derived<Sistema>(
    id === 'hcl' ? sistemaHCl() : id === 'fraco' ? FRACOS[iPka].fazer(false) : id === 'hcl-ha' ? FRACOS[iPka].fazer(true) : id === 'h3po4' ? sistemaDeFamilia('fosforico') : sistemaNa2CO3()
  );
  const curva = $derived(curvaTitulacaoExata(sistema, c, V0, c));
  const veqs = $derived(curva.equivalencias.map((e) => e.v));
  const volumes = $derived(volumesDeLeitura(veqs, curva.vMax));
  const vIdx = $derived(Math.min(iV, volumes.length - 1));
  const v = $derived(volumes[vIdx]);
  const L = $derived(leituraEmVolume(curva, v));
  const nomeTit = $derived(sistema.titulante === 'base' ? 'NaOH' : 'HCl');
  const vistaInfo = $derived(VISTAS.find((x) => x.id === vista) ?? VISTAS[0]);

  const serie = $derived.by(() => {
    const ps = curva.pontos;
    const pts = vista === 'ph' ? ps.map((p) => ({ x: p.v, y: p.pH }))
      : vista === 'd1' ? ps.map((p) => ({ x: p.v, y: p.derivada1 }))
      : vista === 'd2' ? ps.map((p) => ({ x: p.v, y: p.derivada2 }))
      : ps.map((p) => ({ x: p.v, y: p.capacidadeTamponante }));
    const ym = vista === 'ph' ? L.pH : vista === 'd1' ? L.derivada1 : vista === 'd2' ? L.derivada2 : L.capacidadeTamponante;
    return [{ id: 'curva', rotulo: vistaInfo.rotulo, pontos: pts, marca: Number.isFinite(ym) ? { x: v, y: ym } : null }];
  });
  // 2ª derivada: limita o eixo para que o cruzamento em zero apareça (os picos do PE são enormes)
  const limD2 = $derived.by(() => {
    if (vista !== 'd2') return null;
    const a = curva.pontos.map((p) => Math.abs(p.derivada2)).filter(Number.isFinite).sort((x, y) => x - y);
    return a.length ? 4 * a[Math.floor(0.9 * (a.length - 1))] + 1e-9 : null;
  });

  const infl = $derived(inflexaoPorSegundaDerivada(curva, veqs[0] * 0.6, veqs[0] * 1.4));
  const leitura = $derived.by(() => {
    const pe = curva.equivalencias.findIndex((e) => Math.abs(e.v - v) < e.v * 1e-6);
    const nit = pe >= 0 ? curva.equivalencias[pe].nitidez : null;
    const txtPe = pe >= 0 ? ` Ponto de equivalência ${curva.equivalencias.length > 1 ? pe + 1 : ''} (${nit === 'nitido' ? 'salto nítido' : nit === 'marginal' ? 'salto pequeno' : 'sem salto útil'}).` : '';
    const d2 = Number.isFinite(L.derivada2) ? `; Δ²pH/ΔV² = ${cientifico(L.derivada2, 2)} mL⁻²` : '';
    return `${fmt(v, 2)} mL de ${nomeTit}: pH = ${fmt(L.pH, 2)}; ΔpH/ΔV = ${fmt(L.derivada1, 2)} mL⁻¹${d2}; β = ${fmt(L.capacidadeTamponante, 4)} mol L⁻¹.${txtPe}`;
  });
  const descCurva = $derived(`${descricao} Agora: ${leitura}`);

  function proximoPe() {
    const k = (iPe + 1) % curva.equivalencias.length;
    iPe = k;
    const alvo = curva.equivalencias[k].v;
    let m = 0;
    volumes.forEach((x, i) => { if (Math.abs(x - alvo) < Math.abs(volumes[m] - alvo)) m = i; });
    iV = m;
  }
  const escolher = (fn: () => void) => () => { fn(); iV = 0; iPe = -1; };
</script>

<section class="tit" data-area="acidos" aria-label="Titulador ácido-base">
  <div class="faixa">
    <div class="botoes" role="group" aria-label="Sistema titulado">
      {#each SISTEMAS as s (s.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={id === s.id} onclick={escolher(() => (id = s.id))}>{s.rotulo}</button>
      {/each}
    </div>
    <div class="botoes" role="group" aria-label="Vista do gráfico">
      {#each VISTAS as x (x.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={vista === x.id} onclick={() => (vista = x.id)}>{x.rotulo}</button>
      {/each}
    </div>
  </div>

  <div class="controles">
    <Passo rotulo="Concentração" valor={`${fmt(c, c < 0.01 ? 4 : 3)} M`} indice={iConc} total={NIVEIS.length} aoMudar={(i) => { iConc = i; iV = 0; }} />
    <Passo rotulo="pKa do ácido fraco" valor={FRACOS[iPka].rotulo} indice={iPka} total={FRACOS.length} desativado={id !== 'fraco' && id !== 'hcl-ha'} aoMudar={(i) => { iPka = i; iV = 0; }} />
    <Passo rotulo={`Volume de ${nomeTit}`} valor={`${fmt(v, 2)} mL`} indice={vIdx} total={volumes.length} aoMudar={(i) => (iV = i)} />
    <div class="botoes">
      <button type="button" class="botao botao-secundario" onclick={proximoPe}>Ir ao próximo ponto de equivalência</button>
    </div>
  </div>

  <CurvaPH
    series={serie}
    xMax={curva.vMax}
    verticais={veqs.map((x, i) => ({ v: x, rotulo: curva.equivalencias[i].rotulo }))}
    yRotuloEixo={vistaInfo.eixo}
    xRotuloEixo={`volume de ${nomeTit} (mL)`}
    yMin={vista === 'ph' ? 0 : vista === 'd2' && limD2 ? -limD2 : undefined}
    yMax={vista === 'ph' ? 14 : vista === 'd2' && limD2 ? limD2 : undefined}
    linhaZero={vista === 'd2' || vista === 'd1'}
    casasY={vista === 'ph' ? 0 : vista === 'beta' ? 2 : 0}
    descricao={descCurva}
  />

  <p class="leitura" aria-live="polite">{leitura}{#if vista === 'd2' && infl} A 2ª derivada cruza o zero em {fmt(infl, 2)} mL; o PE nominal é {fmt(veqs[0], 2)} mL.{/if}</p>
  <p class="rodape">
    Ka: Apêndice 3 do Skoog (p. A-9). Volume, concentrações e pKa hipotéticos são exemplos nossos.
  </p>
</section>

<style>
  .tit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .faixa { display: flex; flex-wrap: wrap; gap: var(--espaco-3); }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4.5em; color: var(--texto); }
  .rodape { color: var(--texto-secundario); }
</style>
