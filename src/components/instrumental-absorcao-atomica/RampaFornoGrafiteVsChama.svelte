<script lang="ts">
  // ============================================================
  // RampaFornoGrafiteVsChama.svelte — cena 4 do M17: programa térmico do forno de grafite e comparação com a chama.
  //   Etapas e temperaturas: Fund8, p. 865 (secagem 110 °C; 300–1200 °C; atomização 2000–3000 °C) e Inst5, p. 198; tempos de secagem e de
  //   incineração (20 e 60 s): Fig. 9-7, p. 199. Limpeza (2200–2700 °C) e parada de fluxo: Chemistry LibreTexts (GFAAS) e Thermo iCE 3500 Manual (p. 7-13). Residência: Inst5, p. 197. LOD: Tab. 9-3, p. 211.
  //   Largura de cada degrau no desenho: igual (NÃO está em escala). Duração da atomização e da limpeza: exemplos nossos.
  // Interação: dois botões de aba e passos (etapa; elemento). Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, cientifico, escala, programaDoForno, razaoDeResidencia, razaoDeLOD } from '../../lib/instrumental-absorcao-atomica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const F = DADOS.forno_grafite;
  const PROG = programaDoForno();
  const ITENS = DADOS.comparativo_faas_gfaa.itens;
  let aba = $state<'rampa' | 'chama'>('rampa');
  let ie = $state(2);
  let il = $state(ITENS.findIndex((x) => x.id === 'pb'));
  const etapa = $derived(F.etapas[ie]);
  const item = $derived(ITENS[il]);

  // aba da rampa
  const W = 330, H = 230, X0 = 44, X1 = 322, YT = 12, YB = 140, YS0 = 150, YS1 = 206;
  const col = (X1 - X0) / PROG.length;
  const yT = escala(0, 3000, YB, YT);
  const pico = (k: number) => { const x = (k - 0.35) / 0.12; return Math.exp(-0.5 * x * x) * (YS1 - YS0 - 6); };
  const sinal = Array.from({ length: 61 }, (_, k) => { const f = k / 60; const x = X0 + col * 2 + f * col; return `${k === 0 ? 'M' : 'L'}${x.toFixed(1)},${(YS1 - pico(f)).toFixed(1)}`; }).join(' ');
  const textoEtapa = $derived(
    `${etapa.rotulo}: ${etapa.t_min_c === null ? 'sem temperatura nos livros do acervo' : etapa.t_min_c === etapa.t_max_c ? `cerca de ${etapa.t_min_c} °C` : `${etapa.t_min_c} a ${etapa.t_max_c} °C`}. ${ie === 0 ? 'A amostra evapora. No exemplo do suco de laranja, 20 s.' : ie === 1 ? 'A matéria orgânica vira cinzas e vapores que o gás interno leva embora; o analito fica. No exemplo, 60 s.' : ie === 2 ? 'Salto rápido de temperatura: a amostra vaporiza e atomiza em milissegundos a segundos (fluxo interno parado — gas stop); o sinal é medido aqui, em um pico que dura menos de 1 s.' : 'Etapa térmica alta (2200 a 2700 °C) para eliminar resíduos do tubo antes da próxima amostra (Chemistry LibreTexts, GFAAS).'}`,
  );

  // aba chama × forno (escalas logarítmicas)
  const CW = 330, CH = 230, CX0 = 40, CX1 = 318;
  const lx = (v: number, a: number, b: number) => escala(Math.log10(a), Math.log10(b), CX0, CX1)(Math.log10(v));
  const razao = $derived(razaoDeLOD(item));
  const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵' };
  const pot = (e: number) => '10' + String(e).split('').map((c) => SUP[c] ?? c).join('');
  const ex = [-5, -3, -1, 1];
  const lodTicks = [-5, -3, -1, 1, 3];
  const leituraChama = $derived(
    `Tempo de residência dos átomos na zona óptica: cerca de ${cientifico(F.residencia_chama_s, 0)} s na chama contra ${fmt(F.residencia_forno_s, 0)} s ou mais no forno, ${fmt(razaoDeResidencia(), 0)} vezes mais. Limite de detecção de ${item.elemento}: ${fmt(item.faas, item.faas < 0.01 ? 5 : 2)} ng/mL na chama e ${fmt(item.gfaa, item.gfaa < 0.001 ? 5 : 4)} ng/mL no forno, ${fmt(razao, 0)} vezes menor.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Forno de grafite contra chama" aria-describedby={`${uid}-d`}>
  {#if aba === 'rampa'}
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 36}`} role="group" aria-label={`Programa de temperatura do forno de grafite em quatro etapas de largura igual. Secagem: cerca de 110 graus Celsius. Pirólise: 300 a 1200. Atomização: 2000 a 3000, com o sinal de absorbância em pico. Limpeza: 2200 a 2700. A etapa escolhida é ${etapa.rotulo}.`}>
      <FichaSvg x={2} y={2} w={150} h={28} rotulo="Rampa do forno" ativa={aba === 'rampa'} aria="Painel: rampa do forno" onescolher={() => (aba = 'rampa')} />
      <FichaSvg x={158} y={2} w={150} h={28} rotulo="Forno contra chama" ativa={aba === 'chama'} aria="Painel: forno contra chama" onescolher={() => (aba = 'chama')} />
      <g transform="translate(0,36)">
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each [0, 1000, 2000, 3000] as t (t)}<line x1={X0 - 4} x2={X0} y1={yT(t)} y2={yT(t)} class="eixo" /><text x={X0 - 7} y={yT(t) + 4} text-anchor="end" class="t">{t}</text>{/each}
        {#each PROG as p, k (p.id)}
          <rect x={X0 + col * k + 3} y={p.tMin === null ? yT(3000) : yT(p.tMax ?? 0)} width={col - 6} height={p.tMin === null ? yT(0) - yT(3000) : Math.max(5, yT(p.tMin) - yT(p.tMax ?? 0))} class={`banda ${p.tMin === null ? 'vazia' : ''} ${ie === k ? 'sel' : ''}`} />
          <text x={X0 + col * k + col / 2} y={YB + 15} text-anchor="middle" class="t">{k + 1}</text>
          <text x={X0 + col * k + col / 2} y={YS1 + 18} text-anchor="middle" class="t">{p.rotulo.split(' ')[0]}</text>
        {/each}
        {#each PROG as p, k (p.id)}
          <rect x={X0 + col * k} y={YT} width={col} height={YB - YT} class="toque" role="button" tabindex="0" aria-label={`Etapa ${k + 1}: ${p.rotulo}`} aria-pressed={ie === k} onclick={() => (ie = k)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ie = k; } }} />
        {/each}
        <text x={X0 + col * 3 + col / 2} y={yT(2450)} text-anchor="middle" class="t">2200–2700</text>
        <line x1={X0} x2={X1} y1={YS1} y2={YS1} class="eixo" />
        <path d={sinal} class="pico" />
        <text x={X0 + 4} y={YS0 + 10} class="t">sinal de absorbância</text>
        <text x={X0 + 4} y={YT + 8} class="t">T (°C)</text>
            </g>
      </svg>
      <figcaption>Largura dos degraus sem escala de tempo. Faixas = intervalo de temperatura do livro.</figcaption>
    </figure>
    <p class="leitura" role="status">{textoEtapa}</p>
  {:else}
    <div><span class="rot-regua">Elemento: <strong>{item.elemento}</strong></span>
      <Regua rotulo="Elemento" min={0} max={ITENS.length - 1} marcas={Array.from({ length: ITENS.length }, (_, i) => i)} valor={il} onmudou={(v) => (il = v)} /></div>
    <figure>
      <svg viewBox={`0 0 ${CW} ${CH + 36}`} role="group" aria-label={`Duas comparações em escala logarítmica. Tempo de residência: chama cerca de 10 elevado a menos 4 segundos, forno 1 segundo ou mais. Limite de detecção do ${item.elemento}: ${item.faas} nanogramas por mililitro na chama e ${item.gfaa} no forno, ${fmt(razao, 0)} vezes menor.`}>
      <FichaSvg x={2} y={2} w={150} h={28} rotulo="Rampa do forno" ativa={aba === 'rampa'} aria="Painel: rampa do forno" onescolher={() => (aba = 'rampa')} />
      <FichaSvg x={158} y={2} w={150} h={28} rotulo="Forno contra chama" ativa={aba === 'chama'} aria="Painel: forno contra chama" onescolher={() => (aba = 'chama')} />
      <g transform="translate(0,36)">
        <text x={CX0} y="16" class="t">Tempo de residência (s)</text>
        <line x1={CX0} x2={CX1} y1="90" y2="90" class="eixo" />
        {#each ex as e (e)}<line x1={lx(10 ** e, 1e-5, 1e1)} x2={lx(10 ** e, 1e-5, 1e1)} y1="90" y2="94" class="eixo" /><text x={lx(10 ** e, 1e-5, 1e1)} y="107" text-anchor="middle" class="t">{pot(e)}</text>{/each}
        <rect x={CX0} y="26" width={lx(F.residencia_chama_s, 1e-5, 1e1) - CX0} height="20" class="barra" /><text x={lx(F.residencia_chama_s, 1e-5, 1e1) + 6} y="40" class="t">chama</text>
        <rect x={CX0} y="54" width={lx(F.residencia_forno_s, 1e-5, 1e1) - CX0} height="20" class="barra forte" /><text x={lx(F.residencia_forno_s, 1e-5, 1e1) + 6} y="68" class="t">forno</text>

        <text x={CX0} y="136" class="t">Limite de detecção de {item.elemento} (ng/mL)</text>
        <line x1={CX0} x2={CX1} y1="212" y2="212" class="eixo" />
        {#each lodTicks as e (e)}<line x1={lx(10 ** e, 1e-5, 1e3)} x2={lx(10 ** e, 1e-5, 1e3)} y1="212" y2="216" class="eixo" /><text x={lx(10 ** e, 1e-5, 1e3)} y="229" text-anchor="middle" class="t">{pot(e)}</text>{/each}
        <rect x={CX0} y="146" width={lx(item.faas, 1e-5, 1e3) - CX0} height="22" class="barra" /><text x={Math.min(lx(item.faas, 1e-5, 1e3) + 6, CX1 - 54)} y="161" class="t">chama</text>
        <rect x={CX0} y="176" width={lx(item.gfaa, 1e-5, 1e3) - CX0} height="22" class="barra forte" /><text x={lx(item.gfaa, 1e-5, 1e3) + 6} y="191" class="t">forno</text>
            </g>
      </svg>
      <figcaption>Escala logarítmica: cada marca é 100 vezes a anterior.</figcaption>
    </figure>
    <p class="leitura" role="status">{leituraChama}</p>
  {/if}
  <p class="rodape">Livro: tubo de grafite de cerca de 5 cm, plataforma de L'vov e fluxo de gás inerte (p. 198); precisão de 5 a 10 % no forno contra 1 % ou melhor na chama; vários minutos por elemento (p. 199). Temperaturas de secagem e pirólise: Fund8, p. 865. Durações da atomização e da limpeza no desenho: exemplo nosso. Limites de detecção: Tab. 9-3, p. 211, lidos do OCR.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .banda { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .banda.sel { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.6; }
  .vazia { stroke-dasharray: 5 4; fill: none; }
  .pico { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .barra { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .forte { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.4; }
  .leitura { margin: 0; min-height: 6.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
</style>
