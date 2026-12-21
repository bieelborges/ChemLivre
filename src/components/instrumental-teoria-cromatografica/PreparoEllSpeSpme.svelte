<script lang="ts">
  // ============================================================
  // PreparoEllSpeSpme.svelte — cena 3 do M19: funil de separação (ELL) × cartucho de extração em fase sólida (SPE) × fibra de microextração (SPME)
  //   (Fund8, Seção 30C.3, p. 926–927, Fig. 30.4). Desenho esquemático. Condicionamento e lavagem da SPE e revestimentos/citação original da SPME
  //   (Arthur e Pawliszyn, Anal. Chem. 1990, 62, 2145–2148): Chemistry LibreTexts. Fator de pré-concentração: exemplo nosso.
  // Interação: três botões de método e um passo de etapa. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, fatorPreConcentracao } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const P = DADOS.preparo_moderno;
  type Metodo = 'ell' | 'spe' | 'spme';
  let metodo = $state<Metodo>('spe');
  let ie = $state(1);
  const etapas = $derived(metodo === 'spe' ? P.spe.etapas : metodo === 'spme' ? P.spme.etapas : []);
  const iEfetivo = $derived(Math.min(ie, Math.max(0, etapas.length - 1)));
  const et = $derived(etapas[iEfetivo]);
  const pendente = $derived(et ? et.fonte.includes('PENDENTE') : false);
  const fator = fatorPreConcentracao(P.spe.preconcentracao_exemplo.v_amostra_ml, P.spe.preconcentracao_exemplo.v_eluato_ml);
  const NOMES: Record<Metodo, string> = { ell: 'Funil (ELL)', spe: 'Cartucho (SPE)', spme: 'Fibra (SPME)' };
  const SOLVENTE: Record<Metodo, string> = {
    ell: 'Solvente orgânico: grande volume (resíduo a tratar).',
    spe: `Solvente orgânico: só na eluição, em pouco volume (exemplo nosso: ${fmt(P.spe.preconcentracao_exemplo.v_amostra_ml, 0)} mL de água para ${fmt(P.spe.preconcentracao_exemplo.v_eluato_ml, 0)} mL de eluato, ${fmt(fator, 0)} vezes mais concentrado).`,
    spme: 'Solvente orgânico: nenhum na extração; o calor do injetor tira o analito da fibra.',
  };
  const pts = (a: number[][]) => a.map((p) => p.join(',')).join(' ');
  const leitura = $derived(
    metodo === 'ell'
      ? `Funil de separação. ${P.ell_limitacoes.itens.join(' ')} (${P.ell_limitacoes.fonte}).`
      : `${NOMES[metodo]}, etapa ${iEfetivo + 1} de ${etapas.length}: ${et.nome}. ${et.texto} Fonte: ${et.fonte}.`,
  );
</script>

<section class="painel" data-area="solidos" aria-label="Funil, cartucho e fibra para o preparo da amostra" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Método de preparo">
    {#each ['ell', 'spe', 'spme'] as m (m)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={metodo === m} onclick={() => { metodo = m as Metodo; ie = m === 'spe' ? 1 : 0; }}>{NOMES[m as Metodo]}</button>
    {/each}
  </div>
  {#if metodo !== 'ell'}
    <Passo rotulo="Etapa" valor={`${iEfetivo + 1} de ${etapas.length}: ${et.nome}`} indice={iEfetivo} total={etapas.length} aoMudar={(k) => (ie = k)} />
  {/if}
  <figure>
    <svg viewBox="0 0 330 196" role="img" aria-label={`Desenho esquemático: ${leitura}`}>
      {#if metodo === 'ell'}
        <defs><clipPath id={`${uid}-funil`}><polygon points={pts([[120, 40], [210, 40], [194, 120], [176, 148], [154, 148], [136, 120]])} /></clipPath></defs>
        <rect x="157" y="14" width="16" height="10" class="traco cheio" />
        <rect x="159" y="24" width="12" height="16" class="vidro" />
        <g clip-path={`url(#${uid}-funil)`}>
          <rect x="110" y="40" width="110" height="52" class="orgFase" />
          <rect x="110" y="92" width="110" height="60" class="aqFase" />
        </g>
        <polygon points={pts([[120, 40], [210, 40], [194, 120], [176, 148], [154, 148], [136, 120]])} class="vidro" />
        <line x1="115" x2="215" y1="92" y2="92" class="inter" />
        <rect x="157" y="148" width="16" height="6" class="traco cheio" /><line x1="140" x2="190" y1="154" y2="154" class="traco" />
        <rect x="160" y="160" width="10" height="12" class="vidro" />
        <text x="226" y="62" class="rot">fase orgânica</text><text x="226" y="76" class="rot">(solvente)</text>
        <text x="226" y="120" class="rot">fase aquosa</text><text x="226" y="134" class="rot">(amostra)</text>
        <text x="8" y="96" class="rot">emulsão pode</text><text x="8" y="110" class="rot">se formar aqui</text>
        <line x1="86" x2="118" y1="98" y2="92" class="ref" />
      {:else if metodo === 'spe'}
        <rect x="124" y="30" width="66" height="104" class="vidro" rx="3" />
        <rect x="138" y="8" width="38" height="22" class="traco cheio" /><rect x="152" y="2" width="10" height="8" class="vidro" />
        <rect x="124" y="98" width="66" height="26" class="leito" /><text x="157" y="115" text-anchor="middle" class="rot forte">C₁₈</text>
        <rect x="152" y="134" width="10" height="18" class="vidro" />
        {#if iEfetivo === 0}
          {#each [0, 1, 2] as i (i)}<ellipse cx={140 + i * 17} cy={50 + i * 8} rx="4" ry="6" class="gota" />{/each}
          <text x="205" y="52" class="rot">solvente</text><text x="205" y="66" class="rot">molhando a fase</text>
        {:else if iEfetivo === 1}
          <rect x="14" y="68" width="60" height="84" class="vidro" /><rect x="14" y="80" width="60" height="72" class="aqFase" />
          <text x="44" y="170" text-anchor="middle" class="rot">100 mL de amostra</text>
          <path d="M76 90 L124 70" class="seta" /><polygon points="124,70 114,70 118,79" class="cheio" />
          {#each [0, 1, 2, 3, 4, 5] as i (i)}<circle cx={132 + (i % 3) * 20} cy={102 + Math.floor(i / 3) * 12} r="3.4" class="mol" />{/each}
          {#each [0, 1] as i (i)}<ellipse cx="157" cy={160 + i * 12} rx="3" ry="4.4" class="gota" />{/each}
          <text x="205" y="100" class="rot">analitos presos</text><text x="205" y="114" class="rot">por van der Waals</text><text x="205" y="170" class="rot">água sai sem eles</text>
        {:else if iEfetivo === 2}
          {#each [0, 1, 2] as i (i)}<ellipse cx={140 + i * 17} cy={50 + i * 8} rx="4" ry="6" class="gota" />{/each}
          {#each [0, 1, 2, 3, 4, 5] as i (i)}<circle cx={132 + (i % 3) * 20} cy={102 + Math.floor(i / 3) * 12} r="3.4" class="mol" />{/each}
          {#each [0, 1] as i (i)}<rect x={152 + i * 4} y={158 + i * 14} width="6" height="6" class="mol quad" />{/each}
          <text x="205" y="52" class="rot">solvente fraco</text><text x="205" y="150" class="rot">sai o que estava</text><text x="205" y="164" class="rot">preso fraco</text>
        {:else}
          {#each [0, 1, 2] as i (i)}<ellipse cx={140 + i * 17} cy={50 + i * 8} rx="4" ry="6" class="gota" />{/each}
          <text x="205" y="52" class="rot">pouco metanol</text>
          <rect x="236" y="116" width="44" height="52" class="vidro" /><rect x="236" y="148" width="44" height="20" class="aqFase" />
          {#each [0, 1, 2, 3, 4, 5] as i (i)}<circle cx={244 + (i % 3) * 12} cy={153 + Math.floor(i / 3) * 8} r="3" class="mol" />{/each}
          <text x="258" y="184" text-anchor="middle" class="rot">1 mL, concentrado</text>
          <path d="M162 150 L232 160" class="seta" /><polygon points="232,160 222,155 222,165" class="cheio" />
        {/if}
      {:else}
        {#if iEfetivo === 0}
          <rect x="40" y="76" width="96" height="100" class="vidro" rx="4" /><rect x="42" y="112" width="92" height="62" class="aqFase" />
          <rect x="88" y="34" width="8" height="46" class="traco cheio" /><rect x="76" y="14" width="32" height="22" class="traco cheio" />
          <rect x="91" y="80" width="2.6" height="62" class="fibra" /><line x1="92" x2="92" y1="80" y2="142" class="traco" />
          {#each [0, 1, 2, 3, 4] as i (i)}<circle cx={70 + (i % 3) * 22} cy={128 + Math.floor(i / 3) * 24} r="3.4" class="mol" />{/each}
          <text x="150" y="98" class="rot">espaço de cabeça</text><text x="150" y="112" class="rot">(headspace)</text><text x="150" y="150" class="rot">amostra aquosa</text><text x="150" y="168" class="rot">analito vai à fibra</text>
        {:else}
          <rect x="190" y="52" width="120" height="104" class="vidro" rx="4" /><text x="250" y="72" text-anchor="middle" class="rot forte">injetor do CG</text>
          <rect x="94" y="40" width="96" height="10" class="traco cheio" /><rect x="190" y="98" width="62" height="2.6" class="fibra" />
          {#each [0, 1, 2] as i (i)}<path d={`M${206 + i * 28} 150 q6 -10 0 -20 q-6 -10 0 -20`} class="calor" />{/each}
          {#each [0, 1, 2, 3].map((x) => x) as i (i)}<circle cx={262 + i * 12} cy={96 + (i % 2) * 12} r="3.2" class="mol" />{/each}
          <text x="200" y="176" class="rot">calor tira o analito (dessorção)</text>
        {/if}
      {/if}
    </svg>
    <figcaption>Esquema fora de escala. Círculos: analitos; gotas: solvente; no cartucho, o leito C₁₈ está desenhado em cinza claro.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">
    {#if metodo === 'ell'}
      <strong>Funil de separação.</strong> {P.ell_limitacoes.itens.join(' ')} <span class="fonte">({P.ell_limitacoes.fonte})</span>
    {:else}
      <strong>{et.nome}.</strong> {et.texto} <span class="fonte">({et.fonte})</span>
    {/if}
  </p>
  <p class="leitura">{SOLVENTE[metodo]}</p>
  <p class="rodape">Resumo do livro: {metodo === 'ell' ? 'o funil usa a Eq. 30.3 da cena anterior' : metodo === 'spe' ? P.spe.resumo : P.spme.resumo} Revestimentos comuns de SPME (PDMS, poliacrilato) e citação original: Arthur &amp; Pawliszyn, <em>Anal. Chem.</em> 1990, 62, 2145–2148 (Chemistry LibreTexts).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .vidro { fill: var(--fundo); stroke: var(--texto); stroke-width: 2; }
  .traco { stroke: var(--texto); stroke-width: 2; fill: none; }
  .traco.cheio { fill: var(--texto-secundario); }
  .orgFase { fill: var(--area-suave); }
  .aqFase { fill: var(--borda); }
  .inter { stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 5 3; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .leito { fill: var(--borda); stroke: var(--texto); stroke-width: 1.6; }
  .gota { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.8; }
  .mol { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .mol.quad { fill: var(--fundo); stroke-width: 1.6; }
  .seta { stroke: var(--texto); stroke-width: 2; fill: none; }
  .cheio { fill: var(--texto); }
  .fibra { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .calor { fill: none; stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 4 3; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .fonte { color: var(--texto-secundario); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
