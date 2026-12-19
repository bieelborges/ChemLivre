// Modelo ao vivo da absorção atômica em chama: A = k·b·c; T = 10^−A.
// Sem chopper, a emissão da chama chega ao detector como sinal contínuo: T_lida = (T + e)/(1 + e).
// k e e vêm do JSON (dados.modelo) e estão como [PENDENTE_FONTE] lá.
import type { Modelo } from './tipos';

const fmt = (v: number, casas: number) => {
  const f = 10 ** casas;
  const r = Math.round(v * f) / f || 0;
  return r.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−');
};

export const faas: Modelo = (ctx) => {
  const { raiz, palco } = ctx;
  const m = ctx.dados.modelo;
  const campoC = raiz.querySelector<HTMLInputElement>('[data-conc]')!;
  const saidaC = raiz.querySelector<HTMLOutputElement>('[data-conc-saida]')!;
  const botoesB = [...raiz.querySelectorAll<HTMLButtonElement>('[data-fenda]')];
  const botoesCh = [...raiz.querySelectorAll<HTMLButtonElement>('[data-chopper]')];
  let c: number = m.concentracao_mg_L.inicial;
  let b: number = m.fenda_inicial_cm;
  let chopper = true;

  const A = () => m.k_L_mg_cm * b * c;
  const T = () => 10 ** -A();
  const Tlida = () => (chopper ? T() : (T() + m.emissao_chama_relativa) / (1 + m.emissao_chama_relativa));
  const Alida = () => -Math.log10(Tlida());
  const textoPadrao = () => `${fmt(c, 1)} mg/L · b = ${fmt(b, 0)} cm · A = ${fmt(Alida(), 3)} · T = ${fmt(Tlida() * 100, 1)} %${chopper ? '' : ' (sem chopper)'}`;

  const atualizar = () => {
    saidaC.textContent = `${fmt(c, 1)} mg/L`;
    campoC.setAttribute('aria-valuetext', `${fmt(c, 1)} miligramas por litro`);
    botoesB.forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.fenda) === b)));
    botoesCh.forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.chopper === 'on') === chopper)));
    palco.querySelectorAll<SVGGElement>('[data-b]').forEach((g) => { g.style.display = Number(g.dataset.b) === b ? '' : 'none'; });
    const pos = palco.querySelector<SVGGElement>('.faas-pos');
    const dentro = palco.querySelector<SVGGElement>('.faas-dentro');
    if (pos) pos.style.opacity = String(0.15 + 0.85 * Tlida());
    if (dentro) dentro.style.opacity = String(0.5 + 0.5 * Math.sqrt(Tlida()));
    ctx.leitura.textContent = textoPadrao();
    ctx.atualizar();
  };
  campoC.addEventListener('input', () => { c = Number(campoC.value); atualizar(); });
  botoesB.forEach((x) => x.addEventListener('click', () => { b = Number(x.dataset.fenda); atualizar(); }));
  botoesCh.forEach((x) => x.addEventListener('click', () => { chopper = x.dataset.chopper === 'on'; atualizar(); }));

  const extra = (id: string): string => {
    const estado = `Agora: ${fmt(c, 1)} mg/L e b = ${fmt(b, 0)} cm → A = ${fmt(Alida(), 3)} e T = ${fmt(Tlida() * 100, 1)} %.`;
    switch (id) {
      case 'queimador_fenda_laminar': return `${estado} Com a fenda de 5 cm a absorbância cai à metade para a mesma concentração.`;
      case 'chama_atomizadora': case 'fotomultiplicadora_pmt': case 'monocromador': return estado;
      case 'chopper_modulador':
        return chopper
          ? `${estado} Chopper ligado: só o sinal da lâmpada é lido; a emissão da chama é descartada.`
          : `${estado} Chopper desligado: a emissão da chama soma um sinal contínuo e a absorbância lida (A real = ${fmt(A(), 3)}) fica menor. O valor da emissão é ilustrativo.`;
      default: return '';
    }
  };
  atualizar();
  return { textoPadrao, extra };
};
