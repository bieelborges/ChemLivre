<script lang="ts">
  // ============================================================
  // EspalhamentoRamanELaser.svelte — cena 5 do M16: Rayleigh, Stokes e anti-Stokes e o problema da fluorescência.
  // Fonte: Inst5, Cap. 18: Fig. 18-1 (CCl₄, 488,0 nm; linhas em 218, 314, 459 cm⁻¹) p. 386; Fig. 18-2 p. 387; intensidade ∝ ν⁴, Tab. 18-1 e
  // fluorescência com NIR (Fig. 18-5) p. 390–391. Alturas das linhas são ILUSTRATIVAS (iguais nas Stokes); o fator anti-Stokes/Stokes é
  // o de Boltzmann (dedução nossa; o livro diz só que a anti-Stokes é mais fraca e cresce com T). A categoria de fluorescência por laser: JSON.
  // Interação: um passo (laser) e um botão (amostra fluorescente). Sem animação. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, numeroDeOndaDeLambda, lambdaDaLinhaNm, intensidadeRamanRelativa, razaoPopulacaoAntiStokes, fluorescenciaDoLaser } from '../../lib/instrumental-iv-raman';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const R = DADOS.raman;
  let il = $state(0);
  let fluor = $state(false);
  const laser = $derived(R.lasers_nm[il]);
  const cat = $derived(fluorescenciaDoLaser(laser.nm));
  const amp = $derived(cat === 'forte' ? 1.8 : cat === 'reduzida' ? 0.35 : 0);

  const W = 330, XB = 14, XE = W - 12, YB = 120, YT = 20;
  const xs = escala(650, -650, XB, XE);
  const ys = escala(0, 1.2, YB, YT);
  const humpPath = $derived.by(() => {
    const p: string[] = [];
    for (let d = 650; d >= -650; d -= 10) {
      const h = Math.min(1.2, amp * (1 / (1 + Math.exp(-(d - 30) / 90))) * Math.exp(-0.5 * ((d - 250) / 520) ** 2));
      p.push(`${p.length ? 'L' : 'M'}${xs(d).toFixed(1)},${ys(h).toFixed(1)}`);
    }
    return p.join('') + `L${xs(-650).toFixed(1)},${YB}L${xs(650).toFixed(1)},${YB}Z`;
  });
  const stokes = R.ccl4_deslocamentos_cm1;
  const alturaStokes = 0.55;
  const f459 = $derived(razaoPopulacaoAntiStokes(459, R.temperatura_K));
  const leitura = $derived(
    `Laser de ${fmt(laser.nm, 1)} nm (${laser.tipo}; ${fmt(numeroDeOndaDeLambda(laser.nm), 0)} cm⁻¹). A linha de 459 cm⁻¹ do CCl₄ aparece em ${fmt(lambdaDaLinhaNm(laser.nm, 459), 1)} nm (Stokes) e em ${fmt(lambdaDaLinhaNm(laser.nm, -459), 1)} nm (anti-Stokes): o deslocamento é o mesmo com qualquer laser; só a posição absoluta muda. ` +
      `A intensidade Raman cresce com ν⁴: ${fmt(intensidadeRamanRelativa(laser.nm, 632.8), 2)} vezes a do He/Ne. A anti-Stokes sai ≈ ${fmt(100 * f459, 0)} % da Stokes pelo fator de Boltzmann a ${fmt(R.temperatura_K - 273.15, 0)} °C (459 cm⁻¹). ` +
      (fluor ? (cat === 'forte' ? 'Amostra fluorescente com laser visível: o fundo largo cobre o lado Stokes e esconde as linhas; no lado anti-Stokes não há fluorescência.' : cat === 'reduzida' ? 'Laser NIR de diodo: a fluorescência cai bastante na maioria dos casos, e as linhas reaparecem.' : 'Nd:YAG em 1064 nm: sem fundo de fluorescência (Fig. 18-5, antraceno).') : 'Sem fluorescência na amostra (CCl₄).'),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Espalhamento Raman e fluorescência" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Laser" valor={`${fmt(laser.nm, 1)} nm`} indice={il} total={R.lasers_nm.length} aoMudar={(k) => (il = k)} />
    <button type="button" class="botao botao-secundario opcao" aria-pressed={fluor} onclick={() => (fluor = !fluor)}>Amostra fluorescente</button>
  </div>
  <div class="figuras">
    <figure>
      <svg viewBox="0 0 190 150" role="img" aria-label="Níveis de energia: o estado vibracional fundamental v zero embaixo, v um logo acima e um estado virtual no alto. Rayleigh sobe de v zero ao virtual e volta a v zero, com seta grossa; Stokes volta a v um, com seta média; anti-Stokes parte de v um e volta a v zero, com seta fina.">
        <line x1="10" x2="180" y1="120" y2="120" class="nivel" /><text x="12" y="134" class="t">v = 0</text>
        <line x1="10" x2="180" y1="100" y2="100" class="nivel" /><text x="140" y="94" class="t">v = 1</text>
        <line x1="10" x2="180" y1="24" y2="24" class="nivel tracejado" /><text x="12" y="18" class="t">estado virtual</text>
        <line x1="36" x2="36" y1="118" y2="28" class="seta grossa" /><line x1="52" x2="52" y1="28" y2="118" class="seta grossa" />
        <line x1="86" x2="86" y1="118" y2="28" class="seta media" /><line x1="102" x2="102" y1="28" y2="98" class="seta media" />
        <line x1="136" x2="136" y1="98" y2="28" class="seta fina" /><line x1="152" x2="152" y1="28" y2="118" class="seta fina" />
        <text x="44" y="148" text-anchor="middle" class="t">Rayleigh</text><text x="94" y="148" text-anchor="middle" class="t">Stokes</text><text x="146" y="148" text-anchor="middle" class="t">anti-Stokes</text>
      </svg>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} 160`} role="img" aria-label={`Espectro Raman esquemático do tetracloreto de carbono em função do deslocamento, de mais 650 a menos 650 centímetros recíprocos: pico central de Rayleigh muito alto, três linhas Stokes à esquerda em 459, 314 e 218 e as anti-Stokes espelhadas à direita, mais baixas.${fluor ? ` Há um fundo de fluorescência ${cat} no lado Stokes.` : ''}`}>
        <line x1={XB} x2={XE} y1={YB} y2={YB} class="eixo" />
        {#each [600, 400, 200, 0, -200, -400, -600] as d (d)}<line x1={xs(d)} x2={xs(d)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(d)} y={YB + 16} text-anchor="middle" class="t">{d}</text>{/each}
        {#if fluor && amp > 0}<path d={humpPath} class="fundo" />{/if}
        <line x1={xs(0)} x2={xs(0)} y1={YB} y2={YT - 4} class="rayleigh" /><text x={xs(0) + 5} y={YT + 4} class="t">Rayleigh (fora de escala)</text>
        {#each stokes as d (d)}
          <line x1={xs(d)} x2={xs(d)} y1={YB} y2={ys(alturaStokes)} class="linha" />
          <line x1={xs(-d)} x2={xs(-d)} y1={YB} y2={ys(alturaStokes * razaoPopulacaoAntiStokes(d, R.temperatura_K))} class="linha fraca" />
          <text x={xs(d)} y={ys(alturaStokes) - 4} text-anchor="middle" class="t">{d}</text>
        {/each}
        <text x={XB} y="156" class="t">← Stokes</text><text x={XE} y="156" text-anchor="end" class="t">anti-Stokes →</text>
        <text x={W / 2} y="156" text-anchor="middle" class="t">Δν̃ (cm⁻¹)</text>
      </svg>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Posições: Inst5, Fig. 18-1, p. 386; lasers: Tab. 18-1, p. 390. Alturas ilustrativas (exemplo nosso); fator anti-Stokes/Stokes: Boltzmann (dedução nossa).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); justify-items: start; }
  .figuras { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); }
  @media (min-width: 640px) { .figuras { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); } }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .nivel { stroke: var(--texto); stroke-width: 2; }
  .tracejado { stroke-dasharray: 5 3; stroke: var(--texto-secundario); }
  .seta { stroke: var(--texto); }
  .seta.grossa { stroke-width: 4; } .seta.media { stroke-width: 2.5; } .seta.fina { stroke-width: 1.2; }
  .rayleigh { stroke: var(--texto); stroke-width: 3; }
  .linha { stroke: var(--area); stroke-width: 4; }
  .linha.fraca { stroke-width: 2.5; stroke: var(--texto-secundario); }
  .fundo { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
