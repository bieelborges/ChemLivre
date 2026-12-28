<script lang="ts">
  // LeituraEAlgarismos.svelte — cena 4: o último algarismo da leitura é o duvidoso (casa da incerteza) e a paralaxe.
  // Incertezas: fonte no JSON (ISO 385/648/4788; Skoog 8ª ed., p. 40–41). Algarismos: Russell, vol. 1, p. 38–43.
  // Paralaxe: a linha de visada cruza a parede acima (olho alto) ou abaixo (olho baixo) do menisco; na bureta o zero fica
  // em cima, então o sentido do erro se inverte em relação à proveta (Skoog 8ª ed., Fig. 2.21, p. 43). Só qualitativo.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import VidrariaSvg from '../visuais/VidrariaSvg.svelte';
  import { PECAS, yDoVolume } from '../../lib/vidraria-svg';
  import { registrarLeitura } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  const VISTAS = [
    { id: 'cima', rotulo: 'Olhar de cima', dy: -27 },
    { id: 'frente', rotulo: 'Olhar de frente', dy: 0 },
    { id: 'baixo', rotulo: 'Olhar de baixo', dy: 27 },
  ] as const;
  type Vidro = 'proveta' | 'bureta' | 'pipeta';
  const EFEITO: Record<Vidro, { cima: string; baixo: string }> = {
    proveta: { cima: 'a visada cruza uma marca mais alta: a leitura sai maior que a real', baixo: 'a visada cruza uma marca mais baixa: a leitura sai menor que a real' },
    bureta: { cima: 'a visada cruza uma marca mais alta e, como o zero fica em cima, a leitura sai menor que a real', baixo: 'a visada cruza uma marca mais baixa e, como o zero fica em cima, a leitura sai maior que a real' },
    pipeta: { cima: 'o menisco parece acima do traço; ao acertá-lo, sobra menos líquido que o nominal', baixo: 'o menisco parece abaixo do traço; ao acertá-lo, fica mais líquido que o nominal' },
  };
  const ESCALA = 0.62, EIXO = 124, PE = 178; // peça inteira
  const YM = 90, DIV = 24; // lupa: altura do menisco e distância entre duas marcas
  let id = $state('bureta');
  let vista = $state<'cima' | 'frente' | 'baixo'>('frente');
  const inst = $derived(dados.vidrarias_e_instrumentos.find((x) => x.id === id)!);
  const leit = $derived(registrarLeitura(inst.leitura_exemplo, inst.incerteza));
  const v = $derived(VISTAS.find((x) => x.id === vista)!);
  const IV = ['cima', 'frente', 'baixo'] as const;
  let svgN: SVGSVGElement;
  let preso = false;
  const yParaVista = (e: PointerEvent) => {
    const m = svgN.getScreenCTM(); if (!m) return;
    const y = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y - YM;
    vista = y < -5 ? 'cima' : y > 5 ? 'baixo' : 'frente';
  };
  const baixo = (e: PointerEvent) => { preso = true; svgN.setPointerCapture(e.pointerId); yParaVista(e); };
  const move = (e: PointerEvent) => { if (preso) yParaVista(e); };
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return; e.preventDefault();
    vista = IV[Math.max(0, Math.min(2, IV.indexOf(vista) + d))];
  };
  const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  const vidro = $derived(id === 'balanca' ? null : (id as Vidro));
  const efeito = $derived(!vidro ? '' : vista === 'frente' ? 'a marca é lida na altura do menisco: leitura correta' : EFEITO[vidro][vista]);
  const yPeca = $derived(vidro ? PE + (yDoVolume(vidro, inst.leitura_exemplo) - PECAS[vidro].base) * ESCALA : 0);
  // marcas da lupa: de 1 em 1 mL na proveta e de 0,1 em 0,1 mL na bureta; a pipeta só tem o traço de aferição
  const marcasLupa = $derived.by(() => {
    if (vidro === 'pipeta') return [{ y: YM, texto: 'traço' }];
    if (!vidro) return [];
    const passo = vidro === 'proveta' ? 1 : 0.1, sentido = vidro === 'proveta' ? -1 : 1;
    const base = Math.floor(inst.leitura_exemplo / passo + 1e-9);
    return [-1, 0, 1, 2].map((k) => ({ y: YM + sentido * ((base + k) - inst.leitura_exemplo / passo) * DIV, texto: ((base + k) * passo).toLocaleString('pt-BR', { minimumFractionDigits: vidro === 'proveta' ? 0 : 1, maximumFractionDigits: 1 }) }));
  });
  const yCruza = $derived(YM + v.dy * (21 / 51)); // onde a visada corta a parede
  const leitura = $derived(`${inst.nome}: incerteza de ±${fmt(inst.incerteza)} ${inst.unidade}. Leitura ${leit.texto} ${inst.unidade}: ${leit.significativos} algarismos, os certos "${leit.certos}" e o duvidoso "${leit.duvidoso}". ${vidro ? `Paralaxe: ${efeito}.` : 'O visor já dá o número: aqui não há menisco nem paralaxe.'}`);
</script>

<section role="group" class="leit" data-area="solidos" aria-label="Leitura de instrumentos e algarismos significativos">
  <svg bind:this={svgN} viewBox="0 0 360 184" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={move} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
    {#each dados.vidrarias_e_instrumentos as x, k (x.id)}
      <FichaSvg x={4} y={8 + k * 40} w={86} h={32} rotulo={x.nome.split(' ')[0]} sub={`±${fmt(x.incerteza)} ${x.unidade}`} aria={x.nome} ativa={id === x.id} onescolher={() => (id = x.id)} />
    {/each}
    {#if vidro}
      <VidrariaSvg tipo={vidro} x={EIXO} y={PE} escala={ESCALA} volume={inst.leitura_exemplo} cor="var(--destaque)" opacidade={0.35} />
      <rect x={EIXO - 21} y={yPeca - 8} width="42" height="16" rx="3" class="alvo" />
      <path d={`M${EIXO + 21} ${yPeca - 8} L190 34 M${EIXO + 21} ${yPeca + 8} L190 146`} class="guia" />
      <rect x="190" y="34" width="42" height="112" class="tubo" />
      <path d={`M190 ${YM - 9} Q211 ${YM + 9} 232 ${YM - 9} V146 H190 Z`} class="liquido" />
      {#each marcasLupa as m (m.texto)}
        <line x1="190" x2={vidro === 'pipeta' ? 232 : 205} y1={m.y} y2={m.y} class="marca" />
        <text x="236" y={m.y + 3} class="rot mono">{m.texto}</text>
      {/each}
      <line x1="160" y1={YM + v.dy} x2="211" y2={YM} class="visada" />
      <circle cx="190" cy={yCruza} r="3" class="cruza" />
      <ellipse cx="160" cy={YM + v.dy} rx="10" ry="6" class="olho" /><circle cx="160" cy={YM + v.dy} r="3" class="pupila" />
      <circle cx="160" cy={YM + v.dy} r="22" class="toque" role="slider" tabindex="0" aria-label="Altura do olho: arraste para cima ou para baixo, ou use as setas" aria-valuemin={0} aria-valuemax={2} aria-valuenow={IV.indexOf(vista)} aria-valuetext={v.rotulo} onpointerdown={baixo} onkeydown={setas} />
    {:else}
      <rect x="112" y="58" width="138" height="56" rx="6" class="tubo" />
      <text x="181" y="94" text-anchor="middle" class="visor">{leit.texto} g</text>
      <text x="181" y="130" text-anchor="middle" class="rot">visor da balança</text>
    {/if}
    <text x="272" y="66" class="num">{leit.texto.slice(0, -1)}<tspan class="duv">{leit.duvidoso}</tspan></text>
    <text x="272" y="82" class="rot">{inst.unidade}; sublinhado:</text>
    <text x="272" y="93" class="rot">algarismo duvidoso</text>
    {#if vidro}
      <text x="272" y="118" class="rot forte">{v.rotulo}</text>
      <text x="272" y="131" class="rot">arraste o olho ↕</text>
    {/if}
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
</section>

<style>
  .leit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { max-width: 36rem; height: auto; overflow: visible; touch-action: none; user-select: none; }
  .visada { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 2; }
  .pupila { fill: var(--texto); }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: ns-resize; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .alvo { fill: none; stroke: var(--area); stroke-width: 1.5; }
  .guia { fill: none; stroke: var(--area); stroke-width: 1; stroke-dasharray: 3 3; }
  .cruza { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .mono, .visor { font-family: var(--fonte-mono); }
  .visor { font-size: 20px; fill: var(--texto); }
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .liquido { fill: var(--destaque); fill-opacity: 0.3; stroke: var(--destaque); stroke-width: 1.5; }
  .olho { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .num { font-size: 22px; font-weight: 700; fill: var(--texto); }
  .duv { text-decoration: underline; fill: var(--area); }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
