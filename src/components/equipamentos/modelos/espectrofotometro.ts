// Modelo ao vivo do espectrofotômetro (λ → botão, came, rede e feixe). Sai do motor genérico EquipamentoPorDentro.astro.
import { corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
import type { Modelo } from './tipos';

export const espectrofotometro: Modelo = (ctx) => {
  const { palco, geo, grupos, dados } = ctx;
  const grade = dados.grade_lambda;
  let lam = 550; // comprimento de onda inicial (nm): meio do visível; o equipamento é genérico, serve a vários experimentos

    // ---------- o aparelho: λ → botão, came, rede e feixe ----------
    const visivel = (nm: number) => nm >= 380 && nm <= 780; // a cor na tela só faz sentido no visível
    const textoPadrao = () => `λ = ${lam} nm`;

    const { sinA, cosA, sinE, cosE } = (() => {
      const a = (geo.P.azimuth * Math.PI) / 180, e = (geo.P.elevation * Math.PI) / 180;
      return { sinA: Math.sin(a), cosA: Math.cos(a), sinE: Math.sin(e), cosE: Math.cos(e) };
    })();
    const kP = geo.P.scale * Math.sqrt(1.6);
    const proj = ([x, y, z]: number[]) => [geo.P.origin[0] + (x * sinA - y * cosA) * kP, geo.P.origin[1] + ((x * cosA + y * sinA) * sinE - z * cosE) * kP];
    const caminho = (pts: number[][]) => 'M' + pts.map((p) => proj(p).map((v) => v.toFixed(2)).join(' ')).join('L');
    const noZ = (p: number[]) => [p[0], p[1], geo.z];
    const linha = (pts: number[][], estilo: string, extra = '') => `<path class="iso-line" d="${caminho(pts)}" style="${estilo}" ${extra}/>`;
    const ponto = (p: number[], cor: string) => { const [x, y] = proj(p); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="0.55" style="fill:${cor};stroke:none"/>`; };
    const feixe = grupos.find((g) => g.dataset.id === 'feixe')!;

    // o leque depois da lente objetiva: cada cor vai a um ponto do plano da fenda; só a do λ escolhido (±10 nm) passa
    const desenharFeixe = () => {
      const luz = 1;
      const vis = visivel(lam);
      const corLam = vis ? hex(corDoComprimentoDeOnda(lam)) : 'var(--anatomy-mid)';
      const neutro = 'stroke:var(--anatomy-mid)';
      const objV = noZ(geo.objVolta), fs = noZ(geo.fsai);
      let s = '';
      // luz que entra (da fonte até a rede) e volta à objetiva: sem cor própria (policromática, ou invisível no UV)
      const entrada = [geo.lamp, geo.cond, geo.fend, geo.objIda, geo.rede].map(noZ);
      s += linha(entrada, `${neutro};opacity:0.9`, 'data-flow');
      s += linha([noZ(geo.rede), objV], `${neutro};opacity:0.9`, 'data-flow');
      // leque: outras cores caem nas lâminas da fenda (param); a faixa ±10 nm passa
      for (const d of [-40, -20, 20, 40]) {
        const nm = lam + d;
        if (nm < grade.min_nm - 60 || nm > grade.max_nm + 60) continue;
        const cor = visivel(nm) ? hex(corDoComprimentoDeOnda(nm)) : 'var(--anatomy-lo)';
        const fim = [geo.fsai[0] - 1.2, geo.fsai[1] + d * geo.kk, geo.z];
        s += linha([objV, fim], `stroke:${cor};opacity:${0.55 * luz + 0.1};stroke-width:0.9`, 'data-dotted');
        s += ponto(fim, cor);
      }
      for (const d of [-10, 10]) {
        const nm = lam + d;
        const cor = visivel(nm) ? hex(corDoComprimentoDeOnda(nm)) : 'var(--anatomy-mid)';
        s += linha([objV, [fs[0], fs[1] + d * geo.kk, geo.z]], `stroke:${cor};opacity:${0.8 * luz};stroke-width:0.8`);
      }
      // o feixe escolhido atravessa a fenda, a cubeta e chega à fotocélula
      const saida = [objV, fs, geo.cluz, geo.cub, geo.bloq, geo.filt, geo.foto].map((p, i) => (i === 0 ? p : noZ(p)));
      s += linha(saida, `stroke:${corLam};opacity:${luz};stroke-width:1.5`, vis ? 'data-flow' : 'data-dashed');
      s += ponto(fs, corLam) + ponto(noZ(geo.foto), corLam);
      feixe.innerHTML = s;
    };

    const mostrarQuadro = (nome: string, i: number) => {
      for (const g of palco.querySelectorAll<SVGGElement>(`[data-frames="${nome}"] > [data-frame]`)) g.style.display = Number(g.dataset.frame) === i ? '' : 'none';
    };
    const definirLambda = (nm: number) => {
      lam = Math.min(grade.max_nm, Math.max(grade.min_nm, Math.round(nm / grade.passo_nm) * grade.passo_nm));
      const i = Math.round(((lam - grade.min_nm) / (grade.max_nm - grade.min_nm)) * (geo.nf - 1));
      for (const nome of ['rede', 'came', 'botao']) mostrarQuadro(nome, i);
      for (const g of grupos.filter((g) => g.dataset.id === 'botao_lambda')) { g.setAttribute('aria-valuenow', String(lam)); g.setAttribute('aria-valuetext', `${lam} nanômetros`); }
      desenharFeixe();
      const visor = palco.querySelector<SVGTextElement>('[data-saida="visor"]');
      if (visor) visor.textContent = textoPadrao();
      ctx.atualizar();
    };

    // texto que depende do estado atual (λ e fonte), somado à legenda da peça
    const extra = (id: string): string => {
      const alcance = `${lam - grade.largura_de_banda_nm / 2} a ${lam + grade.largura_de_banda_nm / 2} nm`;
      switch (id) {
        case 'botao_lambda': case 'came_lambda':
          return `Agora: λ = ${lam} nm. A janela do aparelho tem graduação de ${grade.passo_nm} em ${grade.passo_nm} nm. Gire o botão arrastando-o (ou use as setas com o botão em foco).`;
        case 'rede':
          return `Com λ = ${lam} nm a rede está desenhada numa inclinação ilustrativa: a densidade de ranhuras do Spectronic 20 não tem fonte, então o ângulo real não é calculado.`;
        case 'fenda_saida':
          return `Com λ = ${lam} nm passa a faixa de ${alcance} (banda de ${grade.largura_de_banda_nm} nm). As outras cores batem nas lâminas e param. A abertura está exagerada no desenho.`;
        case 'filtro': case 'alavanca_filtro':
          return `Para λ = ${lam} nm, a alavanca fica na posição ${lam < grade.filtro_troca_nm ? '340–599' : '600–950'} nm.`;
        case 'cubeta':
          return lam < 350 ? 'Abaixo de ≈350 nm a cubeta precisa ser de quartzo ou sílica fundida (Skoog p. 288): o vidro absorve o ultravioleta.' : '';
        default: return '';
      }
    };

    // ---------- girar o botão de λ arrastando (o clique simples continua abrindo a legenda) ----------
    let giro: { cx: number; cy: number; ang: number; lam: number; mexeu: boolean; id: number } | null = null;
    const anguloDe = (e: PointerEvent, cx: number, cy: number) => (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    for (const g of grupos.filter((g) => g.dataset.id === 'botao_lambda')) {
      g.setAttribute('role', 'slider');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', 'Botão de comprimento de onda, em nanômetros');
      g.setAttribute('aria-valuemin', String(grade.min_nm));
      g.setAttribute('aria-valuemax', String(grade.max_nm));
      g.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        definirLambda(lam + d * grade.passo_nm * 5);
      });
      g.addEventListener('pointerdown', (e) => {
        const r = g.getBoundingClientRect();
        giro = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, ang: anguloDe(e, r.left + r.width / 2, r.top + r.height / 2), lam, mexeu: false, id: e.pointerId };
        g.setPointerCapture(e.pointerId);
      });
      g.addEventListener('pointermove', (e) => {
        if (!giro || e.pointerId !== giro.id) return;
        let d = anguloDe(e, giro.cx, giro.cy) - giro.ang;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        if (!giro.mexeu && Math.abs(d) < 4) return;
        giro.mexeu = true;
        definirLambda(giro.lam + d * ((grade.max_nm - grade.min_nm) / 300)); // 300° de giro cobrem 340–950 nm
      });
      const soltar = () => { if (giro?.mexeu) ctx.ignorarProximoClique(); giro = null; };
      g.addEventListener('pointerup', soltar);
      g.addEventListener('pointercancel', soltar);
    }

  definirLambda(lam);
  return { textoPadrao, extra };
};
