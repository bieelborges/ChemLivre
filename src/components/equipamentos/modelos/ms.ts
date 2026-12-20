// Modelo ao vivo do espectrômetro de massas: sintonia m/z do quadrupolo e energia de ionização.
// Passa o íon com |m/z − sintonia| ≤ janela. U = k·(m/z) e V = razão·U. Íons e intensidades são didáticos (JSON, dados.modelo).
import type { Modelo } from './tipos';
import { fmt } from './formato';
import { escolha } from './escolhas';
import { criarBotao } from './botoes';

type Ion = { mz: number; rel: number; nome: string };

export const ms: Modelo = (ctx) => {
  const { raiz, palco, geo, grupos } = ctx;
  const m = ctx.dados.modelo;
  const botao = criarBotao(ctx);
  const texto2 = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  const grafico = raiz.querySelector<SVGGElement>('[data-espectro]');
  const feixe = grupos.find((g) => g.dataset.id === 'feixe_ions')!;
  const texto = palco.querySelector<SVGTextElement>('[data-saida="mz"]');
  const cascata = palco.querySelector<SVGGElement>('[data-cascata]');
  let mz: number = m.mz.inicial;
  let eV: number = m.energia_inicial_eV;

  const ions = (): Ion[] => m.ions[String(eV)];
  const passa = (): Ion | undefined => ions().find((i) => Math.abs(i.mz - mz) <= m.janela_mz);
  const U = () => m.U_V_por_mz * mz;
  const V = () => m.razao_V_U * U();
  const sinal = () => passa()?.rel ?? 0;

  const textoPadrao = () => `m/z ${fmt(mz, 0)} · ${eV} eV · sinal ${fmt(sinal(), 0)} %`;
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
  const desenharEspectro = () => {
    if (!grafico) return;
    const W = 300, A = 70, x = (v: number) => ((v - m.mz.min) / (m.mz.max - m.mz.min)) * W;
    let s = `<line x1="0" y1="${A}" x2="${W}" y2="${A}" class="eixo"/>`;
    for (const i of ions()) s += `<line x1="${x(i.mz)}" y1="${A}" x2="${x(i.mz)}" y2="${A - i.rel * 0.6}" class="${passa() === i ? 'barra ativa' : 'barra'}"/>`;
    s += `<line x1="${x(mz)}" y1="0" x2="${x(mz)}" y2="${A}" class="marca"/>`;
    grafico.innerHTML = s;
  };

  const atualizar = () => {
    botaoMz.mostrar(mz);
    if (texto) texto.textContent = passa() ? `m/z ${fmt(passa()!.mz, 0)} · ${fmt(sinal(), 0)} %` : `m/z ${fmt(mz, 0)} · 0 %`;
    const p = texto2('mzp'), e = texto2('ev');
    if (p) p.textContent = `m/z ${fmt(mz, 0)} · ${fmt(sinal(), 0)} %`;
    if (e) e.textContent = `${eV} eV`;
    desenharFeixe();
    desenharEspectro();
    ctx.atualizar();
  };
  const botaoMz = botao('botao_mz', 'Sintonia do quadrupolo, razão massa carga', m.mz, (v) => { mz = v; atualizar(); }, (v) => `razão massa carga ${fmt(v, 0)}; ${ions().some((i) => Math.abs(i.mz - v) <= m.janela_mz) ? 'o íon passa' : 'nenhum íon passa'}`);
  escolha(palco, 'energia', 'Energia dos elétrons na fonte, em elétron-volts', String(eV), (v) => { eV = Number(v); atualizar(); });

  const extra = (id: string): string => {
    const p = passa();
    const estado = p
      ? `Sintonia em m/z ${fmt(mz, 0)}: passa ${p.nome} (intensidade relativa ${fmt(p.rel, 0)} %).`
      : `Sintonia em m/z ${fmt(mz, 0)}: nenhum íon desta substância hipotética tem essa razão; todos batem nas hastes.`;
    switch (id) {
      case 'filtro_quadrupolo':
        return `${estado} Tensões do modelo: U ≈ ${fmt(U(), 1)} V (contínua) e V ≈ ${fmt(V(), 0)} V (alternada), em razão V/U = ${fmt(m.razao_V_U, 1)} (ligeiramente menor que 6).`;
      case 'fonte_ionizacao_ei':
        return eV === 70
          ? 'Com 70 eV (modelo): há muitos fragmentos. O espectro tem cinco picos, e o mais intenso é o fragmento C₇H₇⁺.'
          : 'Com 15 eV (modelo, didático): sobra menos energia para quebrar a molécula; o íon molecular fica como pico principal e quase não há fragmentos.';
      case 'multiplicador_eletrons':
        return p ? `${estado} Cada íon que chega dispara a cascata de elétrons.` : `${estado} Sem íons chegando, o multiplicador não gera pulsos.`;
      case 'lentes_foco': case 'sistema_admissao': case 'sistema_alto_vacuo':
        return estado;
      default: return '';
    }
  };

  atualizar();
  return { textoPadrao, extra };
};
