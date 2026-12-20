// Modelo ao vivo do pHmetro: Nernst + condutividade de eletrólito forte; a leitura chega ao valor aos poucos (src/lib/phmetro-modelo.ts).
// Controles no aparelho: frascos (solução), botão de temperatura, teclas pH / mV / µS/cm e CAL.
import type { Modelo } from './tipos';
import { escolha } from './escolhas';
import { criarBotao } from './botoes';
import { SOLUCOES, alvo, estavel, inclinacaoCal, inclinacao_mV, relaxar, tensao_mV, type Modo } from '../../../lib/phmetro-modelo';

const fmt = (v: number, casas: number) => {
  const f = 10 ** casas;
  const r = Math.round(v * f) / f || 0; // evita "−0,0"
  return r.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−');
};
const TAU = { ph: 1.0, mv: 1.0, cond: 0.4 }; // s; didáticos, sem fonte
const UNID: Record<Modo, string> = { ph: 'pH', mv: 'mV', cond: 'µS/cm' };
const CASAS: Record<Modo, number> = { ph: 2, mv: 1, cond: 0 };
const casasDe = (md: Modo, a: number | null) => (md === 'cond' && a !== null && a < 10 ? 2 : CASAS[md]); // água ideal: 0,05 µS/cm

export const phmetro: Modelo = (ctx) => {
  const { palco, raiz } = ctx;
  const m = ctx.dados.modelo;
  const botao = criarBotao(ctx);
  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sol = SOLUCOES.find((s) => s.id === '7')!;
  let modo: Modo = 'ph';
  let tC: number = m.temperatura_C.inicial;
  const lido: Record<Modo, number> = { ph: 7, mv: 0, cond: 0 }; // o que a tela mostra agora, em cada modo
  const pontos: { ph: number; mV: number }[] = [];
  let aviso = '';
  let avisoAte = 0;

  const alvoDe = (md: Modo) => alvo(md, sol, tC);
  const estaveis = () => (['ph', 'mv', 'cond'] as Modo[]).every((md) => { const a = alvoDe(md); return a === null || estavel(lido[md], a, casasDe(md, a)); });
  const textoPadrao = () => `${sol.rotulo} · pH ${fmt(lido.ph, 2)} · ${fmt(lido.mv, 1)} mV · ${fmt(tC, 1)} °C`;

  // ---------- tela do aparelho ----------
  const pintar = () => {
    const a = alvoDe(modo);
    const principal = texto('ph'), unid = texto('unid'), mv = texto('mv'), t = texto('t'), est = texto('estado');
    if (principal) principal.textContent = a === null ? '—' : fmt(lido[modo], casasDe(modo, a));
    if (unid) unid.textContent = UNID[modo];
    if (mv) mv.textContent = modo === 'mv' ? `pH ${fmt(lido.ph, 2)}` : `${fmt(lido.mv, 1)} mV`;
    if (t) t.textContent = `${fmt(tC, 1)} °C`;
    if (est) {
      const agora = performance.now();
      est.textContent = agora < avisoAte ? aviso : a === null ? 'sem dado' : estavel(lido[modo], a, casasDe(modo, a)) ? 'estável' : 'estabilizando…';
    }
    ctx.leitura.textContent = textoPadrao();
  };

  // relaxação: a leitura persegue o valor da solução (requestAnimationFrame só enquanto há diferença)
  let raf = 0, ultimo = 0;
  const passo = (agora: number) => {
    const dt = Math.min(0.1, (agora - ultimo) / 1000);
    ultimo = agora;
    for (const md of ['ph', 'mv', 'cond'] as Modo[]) {
      const a = alvoDe(md);
      if (a !== null) lido[md] = estavel(lido[md], a, casasDe(md, a) + 1) ? a : relaxar(lido[md], a, dt, TAU[md]);
    }
    pintar();
    raf = !estaveis() || performance.now() < avisoAte ? requestAnimationFrame(passo) : 0;
  };
  const mexer = () => {
    if (reduzido) { for (const md of ['ph', 'mv', 'cond'] as Modo[]) { const a = alvoDe(md); if (a !== null) lido[md] = a; } pintar(); return; }
    if (!raf) { ultimo = performance.now(); raf = requestAnimationFrame(passo); }
  };

  // ---------- lupa molecular do bulbo ----------
  const lupa = raiz.querySelector<SVGSVGElement>('[data-lupa]');
  const camada = lupa?.querySelector<SVGGElement>('[data-lupa-ions]') ?? null;
  type Ion = { el: SVGGElement; x: number; y: number; vx: number; vy: number };
  const ions: Ion[] = [];
  const NS = 'http://www.w3.org/2000/svg';
  const novoIon = (tipo: 'H' | 'Na', x: number, y: number) => {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `ion ion-${tipo}`);
    g.innerHTML = tipo === 'H'
      ? '<circle r="6"/><text y="2.6" text-anchor="middle">+</text>'
      : '<rect x="-5.2" y="-5.2" width="10.4" height="10.4" transform="rotate(45)"/><text y="2.6" text-anchor="middle">+</text>';
    return { el: g, x, y, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14 } as Ion;
  };
  const desenharLupa = () => {
    if (!lupa || !camada) return;
    camada.replaceChildren();
    ions.length = 0;
    const sitios = 10;
    const ocupH = Math.min(sitios, Math.round(sol.lupa.H * 0.9));
    const ocupNa = Math.min(sitios - ocupH, Math.round(sol.lupa.Na * 0.8));
    for (let i = 0; i < sitios; i++) {
      const x = 20 + i * 29;
      const tipo = i < ocupH ? 'H' : i < ocupH + ocupNa ? 'Na' : null;
      if (!tipo) continue;
      const ion = novoIon(tipo, x, 74);
      ion.el.setAttribute('transform', `translate(${x} 74)`);
      camada.append(ion.el);
    }
    for (const [tipo, n] of [['H', sol.lupa.H], ['Na', sol.lupa.Na]] as const) {
      for (let i = 0; i < n; i++) {
        const ion = novoIon(tipo, 12 + Math.random() * 276, 10 + Math.random() * 40);
        ion.el.setAttribute('transform', `translate(${ion.x} ${ion.y})`);
        camada.append(ion.el);
        ions.push(ion);
      }
    }
    lupa.setAttribute('aria-label', `Lupa do vidro do bulbo na solução ${sol.rotulo}: ${sol.lupa.H} íons H⁺ e ${sol.lupa.Na} íons Na⁺ desenhados (contagem didática, sem escala); ${ocupH} sítios da camada hidratada com H⁺ e ${ocupNa} com Na⁺.`);
    if (sol.lupa.Na > 0) lupa.dataset.alcalino = ''; else delete lupa.dataset.alcalino;
  };
  let rafLupa = 0, ultLupa = 0;
  const animarLupa = (agora: number) => {
    const dt = Math.min(0.05, (agora - ultLupa) / 1000);
    ultLupa = agora;
    for (const i of ions) {
      i.vx += (Math.random() - 0.5) * 60 * dt; i.vy += (Math.random() - 0.5) * 60 * dt;
      i.vx = Math.max(-18, Math.min(18, i.vx)); i.vy = Math.max(-18, Math.min(18, i.vy));
      i.x += i.vx * dt; i.y += i.vy * dt;
      if (i.x < 10 || i.x > 290) { i.vx *= -1; i.x = Math.min(290, Math.max(10, i.x)); }
      if (i.y < 10 || i.y > 52) { i.vy *= -1; i.y = Math.min(52, Math.max(10, i.y)); }
      i.el.setAttribute('transform', `translate(${i.x.toFixed(1)} ${i.y.toFixed(1)})`);
    }
    rafLupa = requestAnimationFrame(animarLupa);
  };
  if (lupa && !reduzido) {
    // só anima enquanto a lupa está na tela
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !rafLupa) { ultLupa = performance.now(); rafLupa = requestAnimationFrame(animarLupa); }
      else if (!e.isIntersecting && rafLupa) { cancelAnimationFrame(rafLupa); rafLupa = 0; }
    }).observe(lupa);
  }

  // ---------- controles no aparelho ----------
  const botaoT = botao('botao_temp', 'Temperatura da solução', m.temperatura_C, (v) => { tC = v; mexer(); pintar(); ctx.atualizar(); }, (v) => `${fmt(v, 1)} graus Celsius`);
  botaoT.mostrar(tC);
  escolha(palco, 'ph', 'Solução do béquer', sol.id, (v) => { sol = SOLUCOES.find((s) => s.id === v)!; desenharLupa(); mexer(); ctx.atualizar(); });
  escolha(palco, 'modo', 'Modo de leitura', modo, (v) => { modo = v as Modo; mexer(); pintar(); });
  escolha(palco, 'cal', 'Tecla CAL: registra o tampão do béquer', 'a', () => {
    if ([4, 7, 10].includes(sol.ph) && sol.id !== 'agua' && sol.kappa === null) {
      if (!pontos.some((p) => p.ph === sol.ph)) pontos.push({ ph: sol.ph, mV: tensao_mV(sol.ph, tC) });
      const inc = inclinacaoCal(pontos, tC);
      aviso = inc === null ? `CAL pH ${sol.ph} ok` : `CAL ok · incl. ${fmt(inc, 1)} %`;
    } else aviso = 'CAL: use um tampão';
    avisoAte = performance.now() + 3000;
    mexer(); pintar();
  });
  desenharLupa();
  mexer();
  pintar();

  const extra = (id: string): string => {
    const S = fmt(inclinacao_mV(tC), 2);
    const estado = `Agora: ${sol.rotulo} (pH ${fmt(sol.ph, 2)}) a ${fmt(tC, 1)} °C → inclinação de ${S} mV por unidade de pH e tensão de ${fmt(tensao_mV(sol.ph, tC), 1)} mV (resposta ideal).`;
    switch (id) {
      case 'bulbo_vidro': {
        const aviso = sol.ph > 9
          ? ' Em pH acima de ≈ 9 o vidro comum começa a responder também ao Na⁺ (erro alcalino): o pH lido ficaria mais baixo que o real. Na lupa, o Na⁺ ocupa sítios que seriam do H⁺; o modelo desta página não inclui esse erro na leitura.'
          : sol.ph < 0.5 ? ' Abaixo de pH ≈ 0,5 há o erro ácido, de sinal contrário e pouco reprodutível. O modelo não inclui esse erro.' : '';
        return estado + aviso;
      }
      case 'sonda_temperatura':
        return `Com ${fmt(tC, 1)} °C, a inclinação ideal é ${S} mV por unidade de pH (a 25,0 °C seria 59,16). O medidor usa a temperatura para corrigir essa inclinação.`;
      case 'mostrador_calibracao':
        return `${estado} Teclas: pH, mV e µS/cm trocam o que a tela mostra; CAL registra o tampão (4, 7 ou 10) que estiver no béquer e, com dois tampões, mostra a inclinação medida em % da ideal (100 % no modelo ideal). A leitura chega ao valor aos poucos; o tempo de resposta do desenho é didático. Condutividade só para as soluções de eletrólito forte e água ideal, a 25 °C; os tampões não têm valor por falta de fonte.`;
      case 'amplificador_alta_impedancia': case 'cabo_bnc_blindado': case 'bequer_amostra':
        return estado;
      default: return '';
    }
  };

  return { textoPadrao, extra };
};
