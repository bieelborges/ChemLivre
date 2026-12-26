// Modelo ao vivo do FTIR: interferômetro de Michelson.
//   δ = 2Δx (retardo)   e   I/I₀ = [1 + cos(2π·ν̃·δ)] / 2   (um só ν̃; no modo multifrequência, média de vários ν̃)
// Os números de onda e o curso vêm do JSON (dados.modelo); são escolhas didáticas (sem fonte conferida no JSON).
import type { Modelo } from './tipos';
import { fmt } from './formato';
import { escolha } from './escolhas';

type Modo = 'mono' | 'multi';

export const ftir: Modelo = (ctx) => {
  const { raiz, palco, geo, grupos, svg } = ctx;
  const m = ctx.dados.modelo;
  const curva = raiz.querySelector<SVGPathElement>('[data-interf-curva]');
  const marca = raiz.querySelector<SVGLineElement>('[data-interf-marca]');
  const feixe = grupos.find((g) => g.dataset.id === 'feixe')!;
  const carro = palco.querySelector<SVGGElement>('[data-mov]');
  let dx: number = m.deslocamento_mm.inicial; // Δx em mm
  let modo: Modo = 'mono';

  const numeros = (): number[] => (modo === 'mono' ? [m.numero_onda_mono_cm] : m.numeros_onda_multi_cm);
  const retardoMm = (x = dx) => 2 * x;
  const intensidade = (x = dx) => {
    const d_cm = retardoMm(x) / 10;
    const n = numeros();
    return n.reduce((s, nu) => s + (1 + Math.cos(2 * Math.PI * nu * d_cm)) / 2, 0) / n.length;
  };

  const textoPadrao = () => `Δx = ${fmt(dx, 4)} mm · δ = ${fmt(retardoMm() * 1000, 1)} µm · I/I₀ = ${fmt(intensidade(), 2)}`;
  const fase = () => {
    if (modo === 'multi') return Math.abs(dx) < 0.0006
      ? 'Em δ ≈ 0 todos os números de onda estão em fase: é o pico central do interferograma. Longe dele, as fases se espalham e o sinal oscila ao redor da média.'
      : 'Com vários números de onda ao mesmo tempo, as fases se espalham e o sinal já não chega a 0 nem a 1 com a nitidez do modo monocromático.';
    const n = m.numero_onda_mono_cm * (retardoMm() / 10); // ν̃·δ = número de comprimentos de onda de retardo
    const f = n - Math.round(n);
    const tipo = Math.abs(f) < 0.05 ? 'interferência construtiva (δ é múltiplo inteiro do comprimento de onda)'
      : Math.abs(Math.abs(f) - 0.5) < 0.05 ? 'interferência destrutiva (δ é meio comprimento de onda a mais)' : 'interferência parcial';
    return `ν̃·δ = ${fmt(n, 2)} comprimentos de onda de retardo → ${tipo}.`;
  };

  // curva do interferograma (SVG no slot de controles), de −δ_max a +δ_max
  const LARG = 300, ALT = 60;
  const dmax = 2 * m.deslocamento_mm.max;
  const xDe = (d: number) => ((d + dmax) / (2 * dmax)) * LARG;
  const desenharCurva = () => {
    if (!curva) return;
    const N = 1600;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const x = -m.deslocamento_mm.max + (2 * m.deslocamento_mm.max * i) / N;
      d += `${i ? 'L' : 'M'}${xDe(2 * x).toFixed(1)} ${(ALT - 4 - intensidade(x) * (ALT - 8)).toFixed(1)}`;
    }
    curva.setAttribute('d', d);
  };

  const linha = (a: number[], b: number[], estilo: string, extra = '') => `<path class="iso-line" d="M${a.join(' ')}L${b.join(' ')}" style="${estilo}" ${extra}/>`;
  const desenharFeixe = () => {
    const [mx, my] = geo.movPorMm as number[];
    const deslocar = (p: number[]) => [p[0] + mx * dx, p[1] + my * dx];
    const ir = geo.ir, la = geo.laser;
    const brilho = 0.18 + 0.82 * intensidade();
    const claro = 'stroke:var(--anatomy-lit);opacity:0.95';
    let s = '';
    s += linha(ir.fonte, ir.colim, claro, 'data-flow') + linha(ir.colim, ir.div, claro, 'data-flow');
    s += linha(ir.div, deslocar(ir.mov), claro, 'data-flow') + linha(ir.div, ir.fixo, claro, 'data-flow');
    s += linha(ir.div, ir.atr, `stroke:var(--anatomy-lit);opacity:${brilho.toFixed(2)};stroke-width:1.6`, 'data-flow');
    s += linha(ir.atr, ir.det, `stroke:var(--anatomy-lit);opacity:${brilho.toFixed(2)};stroke-width:1.6`, 'data-flow');
    const tra = 'stroke:var(--anatomy-mid);opacity:0.9';
    s += linha(la.fonte, la.div, tra, 'data-dashed') + linha(la.div, deslocar(la.mov), tra, 'data-dashed') + linha(la.div, la.fixo, tra, 'data-dashed');
    feixe.innerHTML = s;
  };

  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  const atualizar = () => {
    if (carro) {
      carro.setAttribute('transform', `translate(${((geo.movPorMm[0] as number) * dx).toFixed(2)} ${((geo.movPorMm[1] as number) * dx).toFixed(2)})`);
      carro.setAttribute('aria-valuenow', String(dx));
      carro.setAttribute('aria-valuetext', `Deslocamento do espelho ${fmt(dx, 4)} milímetros; retardo ${fmt(retardoMm() * 1000, 1)} micrômetros`);
    }
    if (marca) { const x = xDe(retardoMm()); marca.setAttribute('x1', String(x)); marca.setAttribute('x2', String(x)); }
    const t = texto('delta');
    if (t) t.textContent = `δ = ${fmt(retardoMm() * 1000, 1)} µm`;
    desenharFeixe();
    ctx.atualizar();
  };
  escolha(palco, 'modo', 'Radiação na fonte: um só número de onda ou vários', modo, (v) => { modo = v as Modo; desenharCurva(); atualizar(); });

  // arrastar o espelho móvel ao longo do trilho (ou setas): Δx em mm
  if (carro) {
    carro.setAttribute('role', 'slider');
    carro.setAttribute('tabindex', '0');
    carro.setAttribute('aria-label', 'Espelho móvel, deslocamento em milímetros');
    carro.setAttribute('aria-valuemin', String(m.deslocamento_mm.min));
    carro.setAttribute('aria-valuemax', String(m.deslocamento_mm.max));
    carro.style.cursor = 'ew-resize';
    carro.style.touchAction = 'none';
    const limitar = (v: number) => Math.min(m.deslocamento_mm.max, Math.max(m.deslocamento_mm.min, Math.round(v / m.deslocamento_mm.passo) * m.deslocamento_mm.passo));
    let arr: { x0: number; dx0: number; id: number; mexeu: boolean } | null = null;
    carro.addEventListener('pointerdown', (e) => { arr = { x0: e.clientX, dx0: dx, id: e.pointerId, mexeu: false }; carro.setPointerCapture(e.pointerId); });
    carro.addEventListener('pointermove', (e) => {
      if (!arr || e.pointerId !== arr.id) return;
      const k = svg.getScreenCTM()?.a ?? 1; // pixels de tela por unidade do desenho
      const pxPorMm = Math.abs(geo.movPorMm[0] as number) * k;
      if (!arr.mexeu && Math.abs(e.clientX - arr.x0) < 3) return;
      arr.mexeu = true;
      dx = limitar(arr.dx0 + (e.clientX - arr.x0) / pxPorMm * Math.sign(geo.movPorMm[0] as number));
      atualizar();
    });
    const soltar = () => { if (arr?.mexeu) ctx.ignorarProximoClique(); arr = null; };
    carro.addEventListener('pointerup', soltar);
    carro.addEventListener('pointercancel', soltar);
    carro.addEventListener('keydown', (e) => {
      const passo = (m.deslocamento_mm.max - m.deslocamento_mm.min) / 50;
      const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? passo : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -passo : 0;
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      dx = limitar(dx + d);
      atualizar();
    });
  }

  const extra = (id: string): string => {
    const estado = `Agora: Δx = ${fmt(dx, 4)} mm → δ = 2Δx = ${fmt(retardoMm() * 1000, 1)} µm; I/I₀ = ${fmt(intensidade(), 2)}. ${fase()}`;
    switch (id) {
      case 'espelho_movel_mancal': case 'divisor_feixe_kbr': case 'espelho_fixo': case 'detector_dtgs':
        return estado + (id === 'espelho_movel_mancal' ? ' O curso do espelho está muito exagerado no desenho (1 mm = 24 cm na figura). Arraste o espelho ao longo do trilho.' : '');
      case 'processador_fft':
        return `${estado} O computador registra o valor de I a cada marca do laser (λ = 632,8 nm, ν̃ ≈ ${fmt(m.laser_numero_onda_cm, 0)} cm⁻¹) e calcula o espectro a partir da curva inteira.`;
      case 'laser_hene':
        return `O laser percorre o mesmo caminho do infravermelho (linha tracejada). Com Δx = ${fmt(dx, 4)} mm, ele já deu ${fmt(m.laser_numero_onda_cm * (retardoMm() / 10), 1)} franjas de retardo desde δ = 0.`;
      default: return '';
    }
  };

  desenharCurva();
  atualizar();
  return { textoPadrao, extra };
};
