// Modelo ao vivo da absorção atômica em chama: A = k·b·c; T = 10^−A.
// Sem chopper, a emissão da chama chega ao detector como sinal contínuo: T_lida = (T + e)/(1 + e).
// k e e vêm do JSON (dados.modelo) e estão como sem fonte conferida lá.
import type { Modelo } from './tipos';
import { escolha } from './escolhas';

const fmt = (v: number, casas: number) => {
  const f = 10 ** casas;
  const r = Math.round(v * f) / f || 0;
  return r.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−');
};

export const faas: Modelo = (ctx) => {
  const { palco } = ctx;
  const m = ctx.dados.modelo;
  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  let c = 1; // mg/L: um dos béqueres (0; 1; 2,5; 5)
  let b: number = m.fenda_inicial_cm;
  let chopper = true;

  const A = () => m.k_L_mg_cm * b * c;
  const T = () => 10 ** -A();
  const Tlida = () => (chopper ? T() : (T() + m.emissao_chama_relativa) / (1 + m.emissao_chama_relativa));
  const Alida = () => -Math.log10(Tlida());
  const textoPadrao = () => `${fmt(c, 1)} mg/L · b = ${fmt(b, 0)} cm · A = ${fmt(Alida(), 3)} · T = ${fmt(Tlida() * 100, 1)} %${chopper ? '' : ' (sem chopper)'}`;

  const atualizar = () => {
    const pos = palco.querySelector<SVGGElement>('.faas-pos');
    const dentro = palco.querySelector<SVGGElement>('.faas-dentro');
    if (pos) pos.style.opacity = String(0.15 + 0.85 * Tlida());
    if (dentro) dentro.style.opacity = String(0.5 + 0.5 * Math.sqrt(Tlida()));
    const ta = texto('abs'), tc = texto('chopper'), tf = texto('fenda');
    if (ta) ta.textContent = `A = ${fmt(Alida(), 3)}`;
    if (tc) tc.textContent = chopper ? 'lig.' : 'desl.';
    if (tf) tf.textContent = `${b} cm`;
    ctx.leitura.textContent = textoPadrao();
    ctx.atualizar();
  };
  escolha(palco, 'conc', 'Amostra aspirada, em miligramas por litro', String(c), (v) => { c = Number(v); atualizar(); });
  escolha(palco, 'fenda', 'Cabeça do queimador, comprimento da fenda em centímetros', String(b), (v) => { b = Number(v); atualizar(); });
  escolha(palco, 'chopper', 'Chopper', chopper ? 'on' : 'off', (v) => { chopper = v === 'on'; atualizar(); });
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
