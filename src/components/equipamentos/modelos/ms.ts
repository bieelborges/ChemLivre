// Modelo ao vivo do espectrômetro de massas: sintonia m/z do quadrupolo e espectros reais de EI (70 eV) de cinco compostos.
// Passa o íon com |m/z − sintonia| ≤ janela. U = k·(m/z) e V = razão·U. Picos: NIST WebBook (dados.modelo.compostos); lógica em src/lib/ms-modelo.ts.
import type { Modelo } from './tipos';
import { fmt } from './formato';
import { escolha } from './escolhas';
import { criarBotao } from './botoes';
import { descrever, passa as picoQuePassa, texto as formulaTexto, type Composto, type Pico } from '../../../lib/ms-modelo';

const NS = 'http://www.w3.org/2000/svg';

export const ms: Modelo = (ctx) => {
  const { raiz, palco, geo, grupos } = ctx;
  const m = ctx.dados.modelo;
  const compostos: Composto[] = m.compostos;
  const botao = criarBotao(ctx);
  const texto2 = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  const grafico = raiz.querySelector<SVGGElement>('[data-espectro]');
  const info = raiz.querySelector<HTMLElement>('[data-info]');
  const nomeEl = raiz.querySelector<HTMLElement>('[data-composto-nome]');
  const feixe = grupos.find((g) => g.dataset.id === 'feixe_ions')!;
  const texto = palco.querySelector<SVGTextElement>('[data-saida="mz"]');
  const cascata = palco.querySelector<SVGGElement>('[data-cascata]');
  let comp = compostos[0];
  let mz: number = m.mz.inicial;

  const passa = (): Pico | undefined => picoQuePassa(comp, mz, m.janela_mz);
  const U = () => m.U_V_por_mz * mz;
  const V = () => m.razao_V_U * U();
  const sinal = () => passa()?.rel ?? 0;

  const textoPadrao = () => `${comp.nome} · m/z ${fmt(mz, 0)} · sinal ${fmt(sinal(), 0)} %`;
  const linha = (a: number[], b: number[], estilo: string, extra = '') => `<path class="iso-line" d="M${a.join(' ')}L${b.join(' ')}" style="${estilo}" ${extra}/>`;
  const desenharFeixe = () => {
    const c = geo.ion;
    const claro = 'stroke:var(--anatomy-lit);opacity:0.95';
    let s = linha(c.fonte, c.lente, claro, 'data-flow') + linha(c.lente, c.quadIni, claro, 'data-flow');
    if (passa()) {
      s += linha(c.quadIni, c.quadFim, claro, 'data-flow') + linha(c.quadFim, c.mult, claro, 'data-flow');
    } else {
      // íon instável: oscila até bater numa haste
      s += `<path class="iso-line" d="M${c.quadIni.join(' ')}L${c.colisao2.join(' ')}L${c.colisao.join(' ')}" style="stroke:var(--anatomy-mid);opacity:0.9" data-dashed/>`;
    }
    feixe.innerHTML = s;
    if (cascata) cascata.style.display = passa() ? '' : 'none';
  };

  // espectro clicável: cada pico é um botão (toque, Enter ou Espaço sintoniza o quadrupolo nele)
  const W = 360, A = 124, ALT = 92, x = (v: number) => 12 + ((v - m.mz.min) / (m.mz.max - m.mz.min)) * (W - 24);
  const construirEspectro = () => {
    if (!grafico) return;
    grafico.replaceChildren();
    const el = (tag: string, attrs: Record<string, string>, txt?: string) => {
      const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (txt) e.textContent = txt;
      return e;
    };
    grafico.append(el('line', { x1: '0', y1: String(A), x2: String(W), y2: String(A), class: 'eixo' }));
    for (let t = 20; t <= m.mz.max; t += 20) grafico.append(el('text', { x: String(x(t)), y: String(A + 11), class: 'rot' }, String(t)));
    for (const p of comp.picos) {
      const g = el('g', { class: 'pico', 'data-mz': String(p.mz), role: 'button', tabindex: '0', 'aria-label': `Pico m/z ${p.mz}, ${fmt(p.rel, 1)} por cento. Sintonizar o quadrupolo neste pico.` });
      const h = Math.max(2, p.rel * ALT / 100);
      g.append(el('rect', { x: String(x(p.mz) - 7), y: '0', width: '14', height: String(A), fill: 'transparent' }));
      g.append(el('line', { x1: String(x(p.mz)), y1: String(A), x2: String(x(p.mz)), y2: String(A - h), class: 'barra' }));
      g.append(el('rect', { x: String(x(p.mz) - 7), y: String(A - h - 12), width: '14', height: String(h + 14), class: 'foco', rx: '2', fill: 'none', stroke: 'none' }));
      g.append(el('text', { x: String(x(p.mz)), y: String(A - h - 4), class: 'rot' }, p.tipo === 'M' ? `${p.mz} M` : String(p.mz)));
      const ir = () => { mz = p.mz; atualizar(); };
      g.addEventListener('click', ir);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ir(); } });
      grafico.append(g);
    }
  };
  const marcarEspectro = () => {
    const p = passa();
    for (const g of grafico?.querySelectorAll<SVGGElement>('.pico') ?? []) g.classList.toggle('ativa', p !== undefined && Number(g.dataset.mz) === p.mz);
  };

  const atualizar = () => {
    botaoMz.mostrar(mz);
    if (texto) texto.textContent = passa() ? `m/z ${fmt(passa()!.mz, 0)} · ${fmt(sinal(), 0)} %` : `m/z ${fmt(mz, 0)} · 0 %`;
    const p = texto2('mzp');
    if (p) p.textContent = `m/z ${fmt(mz, 0)} · ${fmt(sinal(), 0)} %`;
    if (info) info.textContent = passa() ? descrever(comp, passa()!) : `Sintonia em m/z ${fmt(mz, 0)}: nenhum íon do ${comp.nome.toLowerCase()} tem essa razão; todos batem nas hastes (ou o pico é fraco demais para constar na lista).`;
    desenharFeixe();
    marcarEspectro();
    ctx.atualizar();
  };
  const botaoMz = botao('botao_mz', 'Sintonia do quadrupolo, razão massa carga', m.mz, (v) => { mz = v; atualizar(); }, (v) => `razão massa carga ${fmt(v, 0)}; ${picoQuePassa(comp, v, m.janela_mz) ? 'o íon passa' : 'nenhum íon passa'}`);
  escolha(palco, 'amostra', 'Amostra injetada', comp.id, (v) => {
    comp = compostos.find((c) => c.id === v)!;
    if (nomeEl) nomeEl.textContent = comp.nome;
    mz = comp.picos.reduce((a, b) => (b.rel > a.rel ? b : a)).mz; // sintoniza no pico-base
    construirEspectro();
    atualizar();
  });

  const extra = (id: string): string => {
    const p = passa();
    const estado = p
      ? `Sintonia em m/z ${fmt(mz, 0)}: passa o pico do ${comp.nome.toLowerCase()} (${fmt(p.rel, 1)} % do pico-base).`
      : `Sintonia em m/z ${fmt(mz, 0)}: nenhum pico listado do ${comp.nome.toLowerCase()} tem essa razão; os íons batem nas hastes.`;
    switch (id) {
      case 'filtro_quadrupolo':
        return `${estado} Tensões do modelo: U ≈ ${fmt(U(), 1)} V (contínua) e V ≈ ${fmt(V(), 0)} V (alternada), em razão V/U = ${fmt(m.razao_V_U, 1)} (ligeiramente menor que 6).`;
      case 'fonte_ionizacao_ei':
        return `Elétrons de ${m.energia_eV} eV (o padrão dos espectros de biblioteca) atingem a molécula ${formulaTexto(comp.formula)}: sobra energia para quebrá-la, e por isso há vários fragmentos além do íon molecular. O espectro desta página é o do ${comp.nome.toLowerCase()}.`;
      case 'sistema_admissao':
        return `Os frascos da bancada trocam o composto: ${compostos.map((c) => c.nome.toLowerCase()).join(', ')}. Agora: ${comp.nome.toLowerCase()} (M = ${comp.M}).`;
      case 'multiplicador_eletrons':
        return p ? `${estado} Cada íon que chega dispara a cascata de elétrons.` : `${estado} Sem íons chegando, o multiplicador não gera pulsos.`;
      case 'lentes_foco': case 'sistema_alto_vacuo':
        return estado;
      default: return '';
    }
  };

  construirEspectro();
  atualizar();
  return { textoPadrao, extra };
};
