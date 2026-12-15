<script lang="ts">
  // ============================================================
  // MascaramentoEDureza.svelte — cena 6 do módulo 8: mascaramento com CN⁻ (Skoog et al., 8ª ed., Seção 17D.8 e Recuadro 17.6, p. 488–489) e dureza da água (Seção 17D.9, p. 489–490).
  // Duas abas: "Mascarar" (as três titulações do Recuadro 17.6: Pb²⁺, Mg²⁺ e Zn²⁺) e "Dureza" (EDTA gasto → mg/L de CaCO₃; 100,0 mL e 0,01240 M são exemplo nosso).
  // SEGURANÇA: cianeto é muito tóxico; o procedimento de destinação não está nos textos locais [PENDENTE_FONTE]. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { mascaramentoSequencial, MASCARAMENTO, durezaMgCaCO3PorLitro, MM_CACO3, DUREZA, fmt } from '../../lib/analitica-volumetria-complexacao';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  type Aba = 'mascarar' | 'dureza';
  let aba = $state<Aba>('mascarar');
  let etapa = $state(0);
  let iE = $state(30); // 18,65 mL
  const R = mascaramentoSequencial();
  const REC = MASCARAMENTO.recuadro_17_6;

  // estado de cada metal em cada etapa (texto + símbolo, para não depender só de cor)
  const ETAPAS = [
    { titulo: 'CN⁻ em excesso', fala: `Titula-se Pb²⁺ + Mg²⁺ com EDTA: ${REC.titulacao1.vEdta_mL} mL de ${REC.titulacao1.cEdta} M.`, estados: { Pb: 'titulado (PbY²⁻)', Mg: 'titulado (MgY²⁻)', Zn: 'mascarado Zn(CN)₄²⁻' } },
    { titulo: 'BAL', fala: `O BAL toma o Pb²⁺ e solta Y⁴⁻; o Y⁴⁻ é titulado com Mg²⁺: ${REC.titulacao2.vMg_mL} mL de ${REC.titulacao2.cMg} M.`, estados: { Pb: 'preso ao BAL', Mg: 'MgY²⁻ (mais o do padrão)', Zn: 'mascarado Zn(CN)₄²⁻' } },
    { titulo: 'Formaldeído', fala: `O HCHO desmascara o Zn²⁺, titulado com EDTA: ${REC.titulacao3.vEdta_mL} mL de ${REC.titulacao3.cEdta} M.`, estados: { Pb: 'preso ao BAL', Mg: 'MgY²⁻', Zn: 'livre, depois ZnY²⁻' } },
  ];
  const E = $derived(ETAPAS[etapa]);
  const ESTADO_SIM: Record<string, string> = { Pb: '◆', Mg: '●', Zn: '▲' };

  const VS = Array.from({ length: 81 }, (_, i) => 5 + i * 0.25);
  const v = $derived(VS[iE]);
  const d = $derived(durezaMgCaCO3PorLitro(v, DUREZA.exemplo_nosso.cEdta, DUREZA.exemplo_nosso.vAmostra_mL));
  const larg = $derived(Math.min(100, (d / 500) * 100));
</script>

<section class="mas" data-area="coordenacao" aria-label="Mascaramento e dureza da água">
  <div class="botoes" role="group" aria-label="Painel">
    <button type="button" class="botao botao-secundario" aria-pressed={aba === 'mascarar'} onclick={() => (aba = 'mascarar')}>Mascarar com CN⁻</button>
    <button type="button" class="botao botao-secundario" aria-pressed={aba === 'dureza'} onclick={() => (aba = 'dureza')}>Dureza da água</button>
  </div>

  {#if aba === 'mascarar'}
    <Passo rotulo="Etapa" valor={`${etapa + 1} de 3: ${E.titulo}`} indice={etapa} total={3} aoMudar={(i) => (etapa = i)} />
    <ul class="metais" aria-label={descricao}>
      {#each ['Pb', 'Mg', 'Zn'] as m (m)}
        <li class="metal"><span class="sim" aria-hidden="true">{ESTADO_SIM[m]}</span><strong>{m}²⁺</strong><span>{E.estados[m as 'Pb' | 'Mg' | 'Zn']}</span></li>
      {/each}
    </ul>
    <p class="leitura" aria-live="polite">{E.fala}
      {#if etapa === 2}Resultado: {fmt(R.percent.Pb, 3)} % Pb, {fmt(R.percent.Mg, 3)} % Mg, {fmt(R.percent.Zn, 3)} % Zn em {fmt(REC.massa_amostra_g, 4)} g (p. 489).{/if}</p>
    <p class="aviso" role="note"><strong>Segurança.</strong> O cianeto é muito tóxico: nunca acidifique solução com CN⁻ (libera HCN), use só com orientação e segregue todo resíduo. O CN⁻ não prende Ca²⁺ nem Mg²⁺ (p. 488).</p>
  {:else}
    <Passo rotulo="EDTA gasto" valor={`${fmt(v, 2)} mL`} indice={iE} total={VS.length} aoMudar={(i) => (iE = i)} />
    <div class="barra" role="img" aria-label={`Dureza ${fmt(d, 1)} mg/L de CaCO₃`}>
      <div class="enche" style={`width:${larg}%`}></div>
      <span class="num">{fmt(d, 1)} mg/L CaCO₃</span>
    </div>
    <p class="leitura" aria-live="polite">
      Ca²⁺ + Mg²⁺ reagem 1:1 com o EDTA em pH 10: dureza = V × c × {fmt(MM_CACO3, 2)} g/mol ÷ V(amostra). Com {fmt(v, 2)} mL de EDTA {fmt(DUREZA.exemplo_nosso.cEdta, 5)} M em {fmt(DUREZA.exemplo_nosso.vAmostra_mL, 1)} mL de água: {fmt(d, 1)} mg/L.
    </p>
  {/if}
  <p class="rodape">Fonte: Skoog, Seções 17D.8–17D.9 e Recuadro 17.6. F⁻, trietanolamina e tioglicolato como mascarantes: [PENDENTE_FONTE] (não constam do Cap. 17 local).</p>
</section>

<style>
  .mas { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .metais { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--espaco-2); grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
  .metal { display: grid; grid-template-columns: auto auto 1fr; gap: var(--espaco-2); align-items: center; padding: var(--espaco-2) var(--espaco-3); border: 2px solid var(--area); border-radius: var(--raio-md); background: var(--area-suave); font-size: var(--tamanho-rotulo); }
  .sim { color: var(--area); }
  .barra { position: relative; height: 2.2rem; border: 1px solid var(--borda); border-radius: var(--raio-md); background: var(--superficie); overflow: hidden; }
  .enche { height: 100%; background: var(--area-suave); border-right: 3px solid var(--area); }
  .num { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--fonte-mono); font-weight: 700; }
  .leitura, .rodape, .aviso { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4.5em; }
  .aviso { padding: var(--espaco-2) var(--espaco-3); border: 2px solid var(--erro); border-radius: var(--raio-md); background: var(--erro-suave); }
  .rodape { color: var(--texto-secundario); }
</style>
