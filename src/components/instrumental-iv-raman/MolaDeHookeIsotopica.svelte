<script lang="ts">
  // ============================================================
  // MolaDeHookeIsotopica.svelte — cena 3 do M16: oscilador diatômico ligado à fórmula ν̃ = (1/2πc)·√(k/μ) (Inst5, Eq. 16-14, p. 346).
  // Trocar a ligação (k) ou H → D (μ) desloca a banda na escala 4000 → 400 cm⁻¹. k: Inst5 p. 347 e CRC-84 p. 9-75 (ver JSON).
  // A vibração é só ilustração: frequência de tela ∝ ν̃ (ν̃/1500 ciclos por segundo); parada com prefers-reduced-motion ou no botão.
  // Interação: um passo (ligação), dois botões (H ou D), um botão (vibrar). Props: descricao.
  // ============================================================
  import { onMount, onDestroy } from 'svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import FormulaViva, { type TermoFormula } from '../visuais/FormulaViva.svelte';
  import { DADOS, LIGACOES, fmt, cientifico, escala, marcas, numeroDeOndaLigacao, massaReduzidaKg, massasDaLigacao, razaoIsotopica, ligacaoPorId, type Isotopo } from '../../lib/instrumental-iv-raman';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  let i = $state(5);
  let iso = $state<Isotopo>('H');
  let vibra = $state(true);
  let reduzido = $state(false);
  let fase = $state(0);
  let raf = 0;
  onMount(() => {
    reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) vibra = false;
    let t0 = performance.now();
    const passo = (t: number) => {
      const dt = (t - t0) / 1000; t0 = t;
      if (vibra) fase += 2 * Math.PI * (nu / 1500) * Math.min(dt, 0.1);
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  });
  onDestroy(() => { if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(raf); });

  const lig = $derived(LIGACOES[i]);
  const temH = $derived(Boolean(lig.tem_h));
  const isoEf = $derived<Isotopo>(temH ? iso : 'H');
  const nu = $derived(numeroDeOndaLigacao(lig.id, isoEf));
  const nuH = $derived(numeroDeOndaLigacao(lig.id, 'H'));
  const mu = $derived(massaReduzidaKg(lig.id, isoEf));
  const [mA, mB] = $derived(massasDaLigacao(lig.id, isoEf));

  const termos = $derived<TermoFormula[]>([
    { id: 'nu', simbolo: 'ν̃', nome: 'número de onda da banda', explicacao: 'Onde a banda de estiramento aparece no espectro, em cm⁻¹ (oscilador harmônico; a anarmonicidade abaixa um pouco o valor medido).', valor: `${fmt(nu, 0)} cm⁻¹`, fonte: 'Inst5, Eq. 16-14, p. 346' },
    '=',
    '1 / (2π',
    { id: 'c', simbolo: 'c', nome: 'velocidade da luz', explicacao: 'Em cm/s, para o resultado sair em cm⁻¹.', valor: '3,00 × 10¹⁰ cm/s' },
    ')  ×  √(',
    { id: 'k', simbolo: 'k', nome: 'constante de força', explicacao: 'A rigidez da ligação: ligações duplas e triplas são mais rígidas que a simples e elevam ν̃.', valor: `${fmt(lig.k_N_m, 0)} N/m`, fonte: lig.fonte },
    '/',
    { id: 'mu', simbolo: 'μ', nome: 'massa reduzida', explicacao: `μ = m₁·m₂/(m₁ + m₂), com ${fmt(mA, 3)} u e ${fmt(mB, 3)} u. Trocar H por D quase dobra μ e baixa ν̃ por cerca de √2.`, valor: `${cientifico(mu, 2)} kg`, fonte: 'Inst5, Eq. 16-8, p. 345–346' },
    ')',
  ]);

  // molécula
  const W = 330;
  const raio = (m: number) => 6 + 4 * Math.cbrt(m);
  const rA = $derived(raio(mA)), rB = $derived(raio(mB));
  const amp = 9;
  const dx = $derived(amp * Math.sin(fase));
  const xa = $derived(80 - dx * (mB / (mA + mB)) * 2), xb = $derived(250 + dx * (mA / (mA + mB)) * 2);
  const zig = $derived.by(() => {
    const x0 = xa + rA, x1 = xb - rB, n = 10;
    const pts = [`${x0},44`];
    for (let k = 1; k < n; k++) pts.push(`${(x0 + ((x1 - x0) * k) / n).toFixed(1)},${44 + (k % 2 ? -9 : 9)}`);
    pts.push(`${x1},44`);
    return pts.join(' ');
  });
  // escala 4000 → 400
  const xs = escala(4000, 400, 14, W - 12);
  const [f0, f1] = DADOS.ligacoes_lei_hooke.faixa_carbonila_cm1;
  const todas = LIGACOES.flatMap((l) => (l.tem_h ? [numeroDeOndaLigacao(l.id, 'H'), numeroDeOndaLigacao(l.id, 'D')] : [numeroDeOndaLigacao(l.id, 'H')]));
  const leitura = $derived(
    `${lig.rotulo}${temH && isoEf === 'D' ? ' com deutério' : ''}: k = ${fmt(lig.k_N_m, 0)} N/m e μ = ${cientifico(mu, 2)} kg dão ν̃ ≈ ${fmt(nu, 0)} cm⁻¹ (λ ≈ ${fmt(1e4 / nu, 1)} µm). ` +
      (temH && isoEf === 'D' ? `Com H seria ${fmt(nuH, 0)} cm⁻¹: a razão ${fmt(razaoIsotopica(lig.id), 2)} vem só da massa reduzida, com o mesmo k. ` : '') +
      (lig.id === 'c=o' ? `A carbonila medida fica entre ${f0} e ${f1} cm⁻¹ (Inst5, p. 347). ` : '') +
      (lig.ordem > 1 ? 'Ligação múltipla: k maior, banda mais alta. ' : ''),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Lei de Hooke molecular e deslocamento isotópico" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Ligação" valor={lig.rotulo} indice={i} total={LIGACOES.length} aoMudar={(k) => (i = k)} />
  <div class="grupo" role="group" aria-label="Isótopo do hidrogênio">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={isoEf === 'H'} aria-disabled={!temH} onclick={() => temH && (iso = 'H')}>Hidrogênio leve (H)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={isoEf === 'D'} aria-disabled={!temH} onclick={() => temH && (iso = 'D')}>Deutério (D)</button>
    {#if !reduzido}<button type="button" class="botao botao-secundario opcao" aria-pressed={vibra} onclick={() => (vibra = !vibra)}>{vibra ? 'Parar' : 'Vibrar'}</button>{/if}
  </div>
  <FormulaViva {termos} area="elementos" mostrarValores tamanho="normal" descricao={`Fórmula de Hooke para o número de onda: nu til igual a 1 sobre 2 pi c vezes a raiz de k sobre mu. Para ${lig.rotulo}: ${fmt(nu, 0)} por centímetro, com k de ${fmt(lig.k_N_m, 0)} newtons por metro.`} />
  <figure>
    <svg viewBox={`0 0 ${W} 150`} role="img" aria-label={`Dois átomos ligados por uma mola, ${lig.rotulo}${isoEf === 'D' ? ' com deutério' : ''}, e a escala de 4000 a 400 centímetros recíprocos com a banda calculada em ${fmt(nu, 0)}.`}>
      <polyline points={zig} class="mola" style={`stroke-width: ${1 + lig.k_N_m / 400}`} />
      <circle cx={xa} cy="44" r={rA} class="atomo" /><text x={xa} y="48" text-anchor="middle" class="t forte-t">{lig.a}</text>
      <circle cx={xb} cy="44" r={rB} class="atomo" class:leve={lig.b === 'H' && isoEf === 'H'} /><text x={xb} y="48" text-anchor="middle" class="t forte-t">{lig.b === 'H' && isoEf === 'D' ? 'D' : lig.b}</text>
      <line x1="14" x2={W - 12} y1="118" y2="118" class="eixo" />
      {#each marcas(400, 4000, 4) as v (v)}<line x1={xs(v)} x2={xs(v)} y1="118" y2="123" class="eixo" /><text x={xs(v)} y="136" text-anchor="middle" class="t">{v}</text>{/each}
      {#if lig.id === 'c=o'}<rect x={xs(f1)} y="96" width={xs(f0) - xs(f1)} height="22" class="faixa" />{/if}
      {#each todas as v (v)}<line x1={xs(v)} x2={xs(v)} y1="108" y2="118" class="fantasma" />{/each}
      {#if temH && isoEf === 'D'}<line x1={xs(nuH)} x2={xs(nuH)} y1="86" y2="118" class="ref" /><text x={xs(nuH)} y="82" text-anchor="middle" class="t">H</text>{/if}
      <line x1={xs(nu)} x2={xs(nu)} y1="86" y2="118" class="banda" /><text x={xs(nu)} y="82" text-anchor="middle" class="t forte-t">{temH && isoEf === 'D' ? 'D' : lig.rotulo}</text>
      <text x={W - 12} y="148" text-anchor="end" class="t">número de onda (cm⁻¹) ←</text>
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Modelo harmônico; k de Inst5 p. 347 e CRC-84 p. 9-75 (valores harmônicos ficam um pouco acima dos fundamentais medidos). Os traços cinzas são as outras ligações, com H e D.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .opcao[aria-disabled='true'] { opacity: 0.45; cursor: not-allowed; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .forte-t { font-weight: 700; }
  .mola { fill: none; stroke: var(--texto); stroke-linejoin: round; }
  .atomo { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .atomo.leve { fill: var(--area-suave); }
  .faixa { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 2; }
  .fantasma { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .ref { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 4 3; }
  .banda { stroke: var(--destaque); stroke-width: 3; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
