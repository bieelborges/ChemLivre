// Modelo ao vivo do RMN: frequência de Larmor e deslocamento químico.
//   ν₀ = γ·B₀/(2π)      Δν (Hz) = δ (ppm) × ν₀ (MHz)
// γ de cada núcleo vem do JSON (dados.modelo, Skoog Tabela 19-1).
import type { Modelo } from './tipos';
import { fmt } from './formato';
import { escolha } from './escolhas';

export const rmn: Modelo = (ctx) => {
  const { palco, geo } = ctx;
  const m = ctx.dados.modelo;
  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  let B0: number = m.campo_inicial_T;
  let nuc: '1H' | '13C' = m.nucleo_inicial;
  let delta: number = m.nucleos[nuc].delta_inicial_ppm;

  const dadosN = () => m.nucleos[nuc];
  const nu0 = () => (dadosN().gamma_rad_s_T * B0) / (2 * Math.PI) / 1e6; // MHz
  const nuH = () => (m.nucleos['1H'].gamma_rad_s_T * B0) / (2 * Math.PI) / 1e6;
  const hz = () => delta * nu0();
  const nome = () => dadosN().nome as string;

  const textoPadrao = () => `${nome()} · ${fmt(B0, 2)} T · ν₀ ${fmt(nu0(), 1)} MHz · δ ${fmt(delta, 2)} ppm = ${fmt(hz(), 0)} Hz`;
  const aplicarNucleo = () => { delta = dadosN().delta_inicial_ppm; };
  const { p0, p1, q0 } = geo.tela as { p0: number[]; p1: number[]; q0: number[] };
  const pos = (v: number) => { const u = 1 - v / dadosN().delta_max_ppm; return [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u]; }; // δ cresce para a esquerda
  const regua = palco.querySelector<SVGGElement>('[data-regua-svg]');
  const marca = palco.querySelector<SVGPathElement>('[data-marca]');
  const desenharRegua = () => {
    if (!regua || !marca) return;
    const passo = nuc === '1H' ? 4 : 80;
    let s = '';
    for (let v = 0; v <= dadosN().delta_max_ppm + 0.001; v += passo) {
      const [x, y] = pos(v);
      s += `<path class="iso-line" d="M${x.toFixed(1)} ${y.toFixed(1)}l0 2.2" style="stroke:var(--anatomy-mid)"/><text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle" class="cl-mono" style="font-size:7px;fill:var(--anatomy-mid);pointer-events:none">${v}</text>`;
    }
    regua.innerHTML = s;
    const [x, y] = pos(delta);
    marca.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}l${(q0[0] - p0[0]).toFixed(1)} ${(q0[1] - p0[1]).toFixed(1)}`);
    marca.parentElement!.setAttribute('aria-valuenow', String(delta));
  };
  const atualizar = () => {
    marca?.parentElement?.setAttribute('aria-valuetext', `${fmt(delta, 2)} ppm, ${fmt(hz(), 0)} hertz a ${fmt(nu0(), 1)} megahertz`);
    const a = texto('nu0'), b = texto('hz'), n = texto('nuc');
    if (a) a.textContent = `${fmt(nu0(), 1)} MHz (${nome()})`;
    if (b) b.textContent = `${fmt(delta, 2)} ppm = ${fmt(hz(), 0)} Hz`;
    if (n) n.textContent = nome();
    desenharRegua();
    ctx.atualizar();
  };
  escolha(palco, 'campo', 'Campo do ímã em tesla', String(B0), (v) => { B0 = Number(v); atualizar(); });
  escolha(palco, 'nucleo', 'Núcleo observado', nuc, (v) => { nuc = v as '1H' | '13C'; aplicarNucleo(); atualizar(); });

  // arrastar o marcador sobre o espectro, no monitor (ou usar as setas)
  const tela = palco.querySelector<SVGGElement>('[data-arrastar="delta"]');
  if (tela) {
    tela.setAttribute('role', 'slider');
    tela.setAttribute('aria-label', 'Deslocamento químico, marcador no espectro do monitor');
    tela.setAttribute('aria-valuemin', '0');
    tela.style.cursor = 'ew-resize';
    tela.style.touchAction = 'none';
    let ativo = false, mexeu = false;
    const doPonteiro = (e: PointerEvent) => {
      const r = tela.getBoundingClientRect();
      const u = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const d = dadosN();
      delta = Math.round(((1 - u) * d.delta_max_ppm) / d.delta_passo) * d.delta_passo;
      atualizar();
    };
    tela.addEventListener('pointerdown', (e) => { ativo = true; mexeu = false; tela.setPointerCapture(e.pointerId); doPonteiro(e); });
    tela.addEventListener('pointermove', (e) => { if (ativo) { mexeu = true; doPonteiro(e); } });
    const soltar = () => { if (ativo) ctx.ignorarProximoClique(); ativo = false; void mexeu; };
    tela.addEventListener('pointerup', soltar);
    tela.addEventListener('pointercancel', soltar);
    tela.addEventListener('keydown', (e) => {
      const d = dadosN();
      const passo = d.delta_max_ppm / 40;
      const dv = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? passo : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? -passo : 0;
      if (!dv) return;
      e.preventDefault(); e.stopPropagation();
      delta = Math.min(d.delta_max_ppm, Math.max(0, Math.round((delta + dv) / d.delta_passo) * d.delta_passo));
      atualizar();
    });
    tela.setAttribute('aria-valuemax', String(dadosN().delta_max_ppm));
  }

  const extra = (id: string): string => {
    const larmor = `Agora: B₀ = ${fmt(B0, 2)} T → ν₀(${nome()}) = γB₀/2π = ${fmt(nu0(), 1)} MHz (o mesmo campo dá ${fmt(nuH(), 1)} MHz para ¹H).`;
    const J = m.J_exemplo_Hz as number;
    switch (id) {
      case 'solenoide_supercondutor': return `${larmor} Em ppm um pico não muda de lugar com o campo; em Hz, ${fmt(delta, 2)} ppm valem ${fmt(hz(), 0)} Hz.`;
      case 'sonda_rf_lock': case 'receptor_fft':
        return `${larmor} O pico em δ = ${fmt(delta, 2)} ppm fica ${fmt(hz(), 0)} Hz acima da referência. Um dupleto de J = ${J} Hz (exemplo didático) ocuparia ${fmt(J / nu0(), 3)} ppm: mais estreito, em ppm, quanto maior o campo.`;
      case 'bobinas_shim': case 'tubo_5mm_spinner': return larmor;
      default: return '';
    }
  };

  aplicarNucleo();
  atualizar();
  return { textoPadrao, extra };
};
