<script lang="ts">
  // ============================================================
  // JanelaPhArgentometria.svelte — cena 3 do módulo 6 da Analítica (método de Mohr).
  // Barra de pH (1 a 13) e concentração do cromato: mostra a fração de CrO₄²⁻ livre (pKa2 = 6,49, CRC 84ª ed., PDF p. 1240), a [Ag⁺] que o Ag₂CrO₄ exige
  // e o excesso de AgNO₃ que isso custa na titulação de 50,00 mL de NaCl 0,0500 M com AgNO₃ 0,1000 M (Skoog et al., 8ª ed., p. 363: 6,6e-3 M, pH 7–10, branco).
  // Acima de pH 10 o livro NÃO dá limiar: a barra só marca "Ag₂O marrom" como explicação tradicional (sem fonte conferida para o número).
  // Química: fracaoCromato e erroMetodoMohr (src/lib/analitica-volumetria-precipitacao.ts). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { MOHR, sal, fracaoCromato, erroMetodoMohr, fmt, cientifico } from '../../lib/analitica-volumetria-precipitacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const PHS = Array.from({ length: 25 }, (_, i) => 1 + i * 0.5);
  const CROMATOS = [
    { rotulo: 'teórico (6,6 × 10⁻³ M)', valor: sal('Ag2CrO4').ksp / sal('AgCl').ksp },
    { rotulo: 'exemplo (2,5 × 10⁻³ M)', valor: MOHR.cromato_exemplo_nosso_M },
    { rotulo: 'baixo (5 × 10⁻⁴ M)', valor: 5e-4 },
  ];
  let iPh = $state(14); // pH 8
  let iCr = $state(1);
  const ph = $derived(PHS[iPh]);
  const cr = $derived(CROMATOS[iCr]);
  const alfa = $derived(fracaoCromato(ph));
  const vt = 75; // 50 mL + 25 mL no PE
  const e = $derived(erroMetodoMohr(cr.valor, sal('AgCl').ksp, sal('Ag2CrO4').ksp, vt, { fracaoLivre: alfa, cAg: 0.1, nEqMmol: 2.5 }));
  const zona = $derived(ph < MOHR.ph_min ? 'baixo' : ph > MOHR.ph_max ? 'alto' : 'janela');

  const W = 560;
  const ML = 10;
  const X = escala(1, 13, ML, W - ML);
  const leitura = $derived(
    `pH ${fmt(ph, 1)}, cromato ${cr.rotulo}: ${fmt(alfa * 100, alfa < 0.01 ? 2 : 1)} % do cromato fica como CrO₄²⁻ (o resto vira HCrO₄⁻). ` +
      `O Ag₂CrO₄ só precipita com [Ag⁺] = ${cientifico(e.agNecessario, 2)} M (no PE, ${cientifico(e.agNoPE, 2)} M); excesso de ${fmt(e.excessoMl ?? 0, e.excessoMl && e.excessoMl < 0.1 ? 3 : 2)} mL de AgNO₃ 0,1000 M, ` +
      `erro de ${fmt(e.erroRelativoPct ?? 0, (e.erroRelativoPct ?? 0) < 1 ? 3 : 1)} %. ` +
      (zona === 'baixo' ? 'Abaixo de pH 7 o indicador quase some: o ponto final atrasa muito (p. 363).' : zona === 'alto' ? 'Acima de pH 10 o livro não explica o teto; a explicação tradicional é Ag₂O marrom (limiar sem fonte conferida).' : 'Dentro da janela de pH 7–10 do livro (p. 363).')
  );
</script>

<section class="jan" data-area="solidos" aria-label="Janela de pH do método de Mohr">
  <div class="controles">
    <Passo rotulo="pH da amostra" valor={fmt(ph, 1)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} />
    <Passo rotulo="Cromato na solução" valor={cr.rotulo} indice={iCr} total={CROMATOS.length} aoMudar={(i) => (iCr = i)} />
  </div>

  <svg viewBox={`0 0 ${W} 120`} width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    <rect x={X(1)} y="24" width={X(MOHR.ph_min) - X(1)} height="28" class="z baixo" />
    <rect x={X(MOHR.ph_min)} y="24" width={X(MOHR.ph_max) - X(MOHR.ph_min)} height="28" class="z janela" />
    <rect x={X(MOHR.ph_max)} y="24" width={X(13) - X(MOHR.ph_max)} height="28" class="z alto" />
    <text x={(X(1) + X(MOHR.ph_min)) / 2} y="43" text-anchor="middle" class="rot">HCrO₄⁻</text>
    <text x={(X(MOHR.ph_min) + X(MOHR.ph_max)) / 2} y="43" text-anchor="middle" class="rot forte">CrO₄²⁻ · Ag₂CrO₄ vermelho-tijolo</text>
    <text x={(X(MOHR.ph_max) + X(13)) / 2} y="43" text-anchor="middle" class="rot">Ag₂O? marrom</text>
    {#each [1, 3, 5, 7, 9, 10, 11, 13] as t (t)}
      <line x1={X(t)} x2={X(t)} y1="52" y2="58" class="eixo-linha" />
      <text x={X(t)} y="72" text-anchor="middle" class="eixo">{t}</text>
    {/each}
    <text x={X(MOHR.ph_min) - 4} y="14" text-anchor="end" class="rot-peq">pH 7</text>
    <text x={X(MOHR.ph_max) + 4} y="14" class="rot-peq">pH 10</text>
    <path d={`M ${X(ph) - 7} 82 L ${X(ph) + 7} 82 L ${X(ph)} 62 Z`} class="seta" />
    <text x={X(ph)} y="100" text-anchor={ph > 11 ? 'end' : ph < 3 ? 'start' : 'middle'} class="rot forte">pH {fmt(ph, 1)}</text>
    <text x={W - ML} y="116" text-anchor="end" class="rot-peq">pKa₂ do ácido crômico = 6,49 (CRC, comparação)</text>
  </svg>

  <div class="barras" role="img" aria-label={`CrO₄²⁻ livre ${fmt(alfa * 100, 1)} por cento; excesso de ${fmt(e.excessoMl ?? 0, 3)} mL`}>
    <div class="linha">
      <span class="nome">CrO₄²⁻ livre</span>
      <span class="trilho"><span class="cheio" style={`width: ${alfa * 100}%`}></span></span>
      <span class="valor">{fmt(alfa * 100, alfa < 0.01 ? 2 : 1)} %</span>
    </div>
    <div class="linha">
      <span class="nome">Erro (+)</span>
      <span class="trilho"><span class="cheio erro" style={`width: ${Math.min(100, ((e.erroRelativoPct ?? 0) / 5) * 100)}%`}></span></span>
      <span class="valor">{fmt(e.erroRelativoPct ?? 0, (e.erroRelativoPct ?? 0) < 1 ? 2 : 1)} %</span>
    </div>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Escala do erro: 0 a 5 %. Cromato de 2,5 × 10⁻³ M e 5 × 10⁻⁴ M são exemplos nossos; o livro só diz que se usam concentrações menores que 6,6 × 10⁻³ M (p. 363). Ignora a dimerização a Cr₂O₇²⁻.</p>
</section>

<style>
  .jan { display: grid; gap: var(--espaco-3); min-width: 0; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .fig { max-width: 38rem; height: auto; overflow: visible; }
  .z { stroke: var(--texto-secundario); stroke-width: 1; }
  .z.baixo { fill: var(--superficie); stroke-dasharray: 4 3; }
  .z.janela { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .z.alto { fill: var(--superficie); stroke-dasharray: 1 3; }
  .rot, .rot-peq, .eixo { font-size: 12px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .rot-peq { fill: var(--texto-secundario); }
  .eixo { font-family: var(--fonte-mono); }
  .eixo-linha { stroke: var(--texto-secundario); stroke-width: 1; }
  .seta { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .barras { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .linha { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr) 4.5rem; align-items: center; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); }
  .trilho { display: block; height: 14px; border: 1px solid var(--texto-secundario); background: var(--superficie); }
  .cheio { display: block; height: 100%; background: var(--area); }
  .cheio.erro { background: var(--erro); }
  .valor { font-family: var(--fonte-mono); text-align: right; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 6.5em; }
  .rodape { color: var(--texto-secundario); }
</style>
