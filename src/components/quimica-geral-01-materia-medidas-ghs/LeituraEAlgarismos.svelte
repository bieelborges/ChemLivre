<script lang="ts">
  // LeituraEAlgarismos.svelte — cena 4: o último algarismo da leitura é o duvidoso (casa da incerteza) e a paralaxe.
  // Incertezas: sem fonte conferida (ISO 385/648/4788; valores do contrato). Algarismos: Russell, vol. 1, p. 38–43. Esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { registrarLeitura } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  const VISTAS = [
    { id: 'cima', rotulo: 'Olhar de cima', efeito: 'a marca parece mais baixa: a leitura sai menor que a real', dy: -9 },
    { id: 'frente', rotulo: 'Olhar de frente', efeito: 'a marca é lida na altura do menisco: leitura correta', dy: 0 },
    { id: 'baixo', rotulo: 'Olhar de baixo', efeito: 'a marca parece mais alta: a leitura sai maior que a real', dy: 9 },
  ] as const;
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
    const y = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y - 84;
    vista = y < -5 ? 'cima' : y > 5 ? 'baixo' : 'frente';
  };
  const baixo = (e: PointerEvent) => { preso = true; svgN.setPointerCapture(e.pointerId); yParaVista(e); };
  const move = (e: PointerEvent) => { if (preso) yParaVista(e); };
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return; e.preventDefault();
    vista = IV[Math.max(0, Math.min(2, IV.indexOf(vista) + d))];
  };
  const fmt = (n: number) => n.toLocaleString('pt-BR');
  const leitura = $derived(`${inst.nome}: incerteza de ±${fmt(inst.incerteza)} ${inst.unidade}. Leitura ${leit.texto} ${inst.unidade}: ${leit.significativos} algarismos, os certos "${leit.certos}" e o duvidoso "${leit.duvidoso}". Paralaxe: ${v.efeito}.`);
</script>

<section role="group" class="leit" data-area="solidos" aria-label="Leitura de instrumentos e algarismos significativos">
  <svg bind:this={svgN} viewBox="0 0 340 170" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={move} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
    {#each dados.vidrarias_e_instrumentos as x, k (x.id)}
      <FichaSvg x={4} y={8 + k * 40} w={86} h={32} rotulo={x.nome.split(' ')[0]} sub={`±${fmt(x.incerteza)} ${x.unidade}`} aria={x.nome} ativa={id === x.id} onescolher={() => (id = x.id)} />
    {/each}
    <g transform="translate(120 20)">
      <rect x="40" y="10" width="60" height="120" class="tubo" />
      {#each [20, 40, 60, 80, 100, 120] as y (y)}<line x1="40" y1={y} x2="58" y2={y} class="marca" />{/each}
      <path d="M41 56 Q70 74 99 56 L99 129 L41 129 Z" class="liquido" />
      <line x1="0" y1={64 + v.dy * 2} x2="100" y2={64} class="visada" />
      <ellipse cx="-2" cy={64 + v.dy * 2} rx="10" ry="6" class="olho" /><circle cx="-2" cy={64 + v.dy * 2} r="3" class="pupila" />
    </g>
    <circle cx="118" cy={84 + v.dy * 2} r="20" class="toque" role="slider" tabindex="0" aria-label="Altura do olho: arraste para cima ou para baixo, ou use as setas" aria-valuemin={0} aria-valuemax={2} aria-valuenow={IV.indexOf(vista)} aria-valuetext={v.rotulo} onpointerdown={baixo} onkeydown={setas} />
    <text x="230" y="60" class="num">{leit.certos}<tspan class="duv">{leit.duvidoso}</tspan></text>
    <text x="230" y="76" class="rot">{inst.unidade} · sublinhado: algarismo duvidoso</text>
    <text x="230" y="100" class="rot forte">{v.rotulo}</text>
    <text x="230" y="114" class="rot">arraste o olho ↕</text>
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
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .liquido { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .olho { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .rot { font-size: 8px; fill: var(--texto-secundario); }
  .num { font-size: 22px; font-weight: 700; fill: var(--texto); }
  .duv { text-decoration: underline; fill: var(--area); }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
