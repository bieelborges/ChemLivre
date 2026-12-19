// Modelo ao vivo do CG-FID: retenção térmica e curva de van Deemter.
//   ln k = a + b/T    t0 = L/u    tR = t0(1 + k)    H = A + B/u + C·u    u_ót = √(B/C)    N = L/H
// Coeficientes vêm do JSON (dados.modelo) e são didáticos ([PENDENTE_FONTE] lá).
import type { Modelo } from './tipos';
import { fmt } from './formato';

export const cg: Modelo = (ctx) => {
  const { raiz, palco } = ctx;
  const m = ctx.dados.modelo;
  const campoT = raiz.querySelector<HTMLInputElement>('[data-forno]')!;
  const campoU = raiz.querySelector<HTMLInputElement>('[data-velocidade]')!;
  const saidaT = raiz.querySelector<HTMLOutputElement>('[data-forno-saida]')!;
  const saidaU = raiz.querySelector<HTMLOutputElement>('[data-velocidade-saida]')!;
  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  let tC: number = m.temperatura_C.inicial;
  let u: number = m.velocidade_cm_s.inicial;

  const k = () => Math.exp(m.a + m.b_K / (tC + 273.15));
  const t0 = () => m.L_cm / u / 60; // min
  const tR = () => t0() * (1 + k());
  const H = (v = u) => m.A_cm + m.B_cm2_s / v + m.C_s * v; // cm
  const uOtimo = () => Math.sqrt(m.B_cm2_s / m.C_s);
  const Hmin = () => m.A_cm + 2 * Math.sqrt(m.B_cm2_s * m.C_s);
  const N = () => m.L_cm / H();

  const textoPadrao = () => `${fmt(tC, 0)} °C · u = ${fmt(u, 0)} cm/s · tR ${fmt(tR(), 1)} min · H = ${fmt(H() * 10, 2)} mm`;
  const atualizar = () => {
    saidaT.textContent = `${fmt(tC, 0)} °C`;
    saidaU.textContent = `${fmt(u, 0)} cm/s`;
    campoT.setAttribute('aria-valuetext', `${fmt(tC, 0)} graus Celsius`);
    campoU.setAttribute('aria-valuetext', `${fmt(u, 0)} centímetros por segundo`);
    const a = texto('temp'), b = texto('tr');
    if (a) a.textContent = `${fmt(tC, 0)} °C`;
    if (b) b.textContent = `tR ${fmt(tR(), 1)} min`;
    ctx.atualizar();
  };
  campoT.addEventListener('input', () => { tC = Number(campoT.value); atualizar(); });
  campoU.addEventListener('input', () => { u = Number(campoU.value); atualizar(); });

  const extra = (id: string): string => {
    const retencao = `Substância hipotética a ${fmt(tC, 0)} °C: k = ${fmt(k(), 2)}; t₀ = L/u = ${fmt(t0(), 2)} min; tR = t₀(1 + k) = ${fmt(tR(), 1)} min.`;
    const prato = `Com u = ${fmt(u, 0)} cm/s, H = ${fmt(H() * 10, 3)} mm (N ≈ ${fmt(N(), 0)} pratos); o mínimo, H = ${fmt(Hmin() * 10, 3)} mm, ocorre em u ≈ ${fmt(uOtimo(), 0)} cm/s.`;
    switch (id) {
      case 'forno_termostatizado': return `${retencao} Subindo a temperatura, k e tR diminuem.`;
      case 'coluna_capilar': return `${retencao} ${prato}`;
      case 'regulador_gas_arraste': return `${prato} A velocidade do gás é a que o regulador fixa.`;
      case 'detector_fid': case 'eletrometro_registrador': return `${retencao} O pico aparece no cromatograma nesse tempo.`;
      case 'injetor_split_splitless': return retencao;
      default: return '';
    }
  };

  atualizar();
  return { textoPadrao, extra };
};
