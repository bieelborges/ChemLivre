// Modelo ao vivo do RMN: frequência de Larmor e deslocamento químico.
//   ν₀ = γ·B₀/(2π)      Δν (Hz) = δ (ppm) × ν₀ (MHz)
// γ de cada núcleo vem do JSON (dados.modelo, Skoog Tabela 19-1).
import type { Modelo } from './tipos';
import { fmt } from './formato';

export const rmn: Modelo = (ctx) => {
  const { raiz, palco } = ctx;
  const m = ctx.dados.modelo;
  const campo = raiz.querySelector<HTMLInputElement>('[data-delta]')!;
  const saida = raiz.querySelector<HTMLOutputElement>('[data-delta-saida]')!;
  const botoesB = [...raiz.querySelectorAll<HTMLButtonElement>('[data-b0]')];
  const botoesN = [...raiz.querySelectorAll<HTMLButtonElement>('[data-nucleo]')];
  const regua = raiz.querySelector<SVGGElement>('[data-regua]');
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
  const aplicarNucleo = () => {
    const d = dadosN();
    campo.max = String(d.delta_max_ppm);
    campo.step = String(d.delta_passo);
    delta = d.delta_inicial_ppm;
    campo.value = String(delta);
    campo.setAttribute('aria-label', `Deslocamento químico de ${nome()}, de 0 a ${d.delta_max_ppm} ppm`);
  };
  const desenharRegua = () => {
    if (!regua) return;
    const W = 300, x = (v: number) => W - (v / dadosN().delta_max_ppm) * W; // δ cresce para a esquerda
    let s = `<line x1="0" y1="26" x2="${W}" y2="26" class="eixo"/>`;
    const passo = nuc === '1H' ? 2 : 40;
    for (let v = 0; v <= dadosN().delta_max_ppm + 0.001; v += passo) s += `<line x1="${x(v)}" y1="26" x2="${x(v)}" y2="31" class="eixo"/><text x="${x(v)}" y="40" text-anchor="middle" class="num">${v}</text>`;
    s += `<line x1="${x(delta)}" y1="4" x2="${x(delta)}" y2="26" class="marca"/>`;
    regua.innerHTML = s;
  };
  const atualizar = () => {
    saida.textContent = `${fmt(delta, 2)} ppm`;
    campo.setAttribute('aria-valuetext', `${fmt(delta, 2)} ppm, ${fmt(hz(), 0)} hertz a ${fmt(nu0(), 1)} megahertz`);
    for (const b of botoesB) b.setAttribute('aria-pressed', String(Number(b.dataset.b0) === B0));
    for (const b of botoesN) b.setAttribute('aria-pressed', String(b.dataset.nucleo === nuc));
    const a = texto('nu0'), b = texto('hz');
    if (a) a.textContent = `${fmt(nu0(), 1)} MHz (${nome()})`;
    if (b) b.textContent = `${fmt(delta, 2)} ppm = ${fmt(hz(), 0)} Hz`;
    desenharRegua();
    ctx.atualizar();
  };
  campo.addEventListener('input', () => { delta = Number(campo.value); atualizar(); });
  for (const b of botoesB) b.addEventListener('click', () => { B0 = Number(b.dataset.b0); atualizar(); });
  for (const b of botoesN) b.addEventListener('click', () => { nuc = b.dataset.nucleo as '1H' | '13C'; aplicarNucleo(); atualizar(); });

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
