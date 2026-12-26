// Modelo ao vivo do CG-FID: retenção térmica e curva de van Deemter.
//   ln k = a + b/T    t0 = L/u    tR = t0(1 + k)    H = A + B/u + C·u    u_ót = √(B/C)    N = L/H
// Coeficientes vêm do JSON (dados.modelo) e são didáticos (sem fonte conferida lá).
import type { Modelo } from './tipos';
import { fmt } from './formato';

export const cg: Modelo = (ctx) => {
  const { palco, geo } = ctx;
  const m = ctx.dados.modelo;
  // Botões desenhados no aparelho: girar arrastando (270°) ou com as setas; o clique simples continua abrindo a legenda da peça.
  const botao = (nome: string, rotulo: string, faixa: { min: number; max: number; passo: number }, mudou: (v: number) => void, falado: (v: number) => string) => {
    const nq: number = geo.nq;
    const alvos = [...palco.querySelectorAll<SVGGElement>(`[data-botao="${nome}"]`)];
    let valor = faixa.min;
    const ajustar = (v: number) => Math.min(faixa.max, Math.max(faixa.min, Math.round(v / faixa.passo) * faixa.passo));
    const mostrar = (v: number) => {
      valor = v;
      const i = Math.round(((v - faixa.min) / (faixa.max - faixa.min)) * (nq - 1));
      for (const g of alvos) {
        for (const f of g.querySelectorAll<SVGGElement>(':scope > [data-frame]')) f.style.display = Number(f.dataset.frame) === i ? '' : 'none';
        g.setAttribute('aria-valuenow', String(v));
        g.setAttribute('aria-valuetext', falado(v));
      }
    };
    let giro: { cx: number; cy: number; ang: number; v: number; mexeu: boolean; id: number } | null = null;
    const anguloDe = (e: PointerEvent, cx: number, cy: number) => (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    for (const g of alvos) {
      g.setAttribute('role', 'slider');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', rotulo);
      g.setAttribute('aria-valuemin', String(faixa.min));
      g.setAttribute('aria-valuemax', String(faixa.max));
      g.style.cursor = 'grab';
      g.style.touchAction = 'none';
      g.addEventListener('pointerdown', (e) => {
        const r = g.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        giro = { cx, cy, ang: anguloDe(e, cx, cy), v: valor, mexeu: false, id: e.pointerId };
        g.setPointerCapture(e.pointerId);
      });
      g.addEventListener('pointermove', (e) => {
        if (!giro || e.pointerId !== giro.id) return;
        let d = anguloDe(e, giro.cx, giro.cy) - giro.ang;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        if (!giro.mexeu && Math.abs(d) < 4) return;
        giro.mexeu = true;
        const novo = ajustar(giro.v + d * ((faixa.max - faixa.min) / 270));
        if (novo !== valor) mudou(novo);
      });
      const soltar = () => { if (giro?.mexeu) ctx.ignorarProximoClique(); giro = null; };
      g.addEventListener('pointerup', soltar);
      g.addEventListener('pointercancel', soltar);
      g.addEventListener('keydown', (e) => {
        const passo = (faixa.max - faixa.min) / 20;
        const delta = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? passo : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -passo : 0;
        if (!delta) return;
        e.preventDefault();
        e.stopPropagation();
        mudou(ajustar(valor + delta));
      });
    }
    return { mostrar };
  };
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
    botaoT.mostrar(tC);
    botaoU.mostrar(u);
    const a = texto('temp'), b = texto('tr');
    if (a) a.textContent = `${fmt(tC, 0)} °C`;
    if (b) b.textContent = `tR ${fmt(tR(), 1)} min`;
    ctx.atualizar();
  };
  const botaoT = botao('botao_temp', 'Temperatura do forno', m.temperatura_C, (v) => { tC = v; atualizar(); }, (v) => `${fmt(v, 0)} graus Celsius`);
  const botaoU = botao('botao_vazao', 'Velocidade do gás de arraste', m.velocidade_cm_s, (v) => { u = v; atualizar(); }, (v) => `${fmt(v, 0)} centímetros por segundo`);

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
