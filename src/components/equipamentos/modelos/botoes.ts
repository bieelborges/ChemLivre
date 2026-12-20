// Botões que giram desenhados no aparelho (quadros do ponteiro `data-frame`): arrastar (270°) ou setas; o clique simples continua abrindo a legenda.
import type { Contexto } from './tipos';

export function criarBotao(ctx: Contexto) {
  const { palco, geo } = ctx;
  return (nome: string, rotulo: string, faixa: { min: number; max: number; passo: number }, mudou: (v: number) => void, falado: (v: number) => string) => {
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
}
