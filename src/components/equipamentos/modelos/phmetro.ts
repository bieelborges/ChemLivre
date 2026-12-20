// Modelo ao vivo do pHmetro: resposta ideal de Nernst do eletrodo de vidro.
//   S(T) = 2,303·R·T/F  (mV por unidade de pH)      E = −S(T)·(pH − pH_iso)
// R, F e os limites vêm do JSON (dados.modelo, com fonte); pH_iso = 7,00 é convenção didática ([PENDENTE_FONTE] no JSON).
import type { Modelo } from './tipos';
import { escolha } from './escolhas';
import { criarBotao } from './botoes';

const fmt = (v: number, casas: number) => {
  const f = 10 ** casas;
  const r = Math.round(v * f) / f || 0; // evita "−0,0"
  return r.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−');
};

export const phmetro: Modelo = (ctx) => {
  const { palco } = ctx;
  const m = ctx.dados.modelo;
  const botao = criarBotao(ctx);
  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  let ph = 7; // um dos frascos (2, 4, 7, 10, 12)
  let tC: number = m.temperatura_C.inicial;

  const inclinacao = () => (Math.LN10 * m.R_J_mol_K * (tC + 273.15)) / m.F_C_mol * 1000; // mV por unidade de pH
  const tensao = () => -inclinacao() * (ph - m.ph_iso); // mV
  const textoPadrao = () => `pH ${fmt(ph, 2)} · ${fmt(tensao(), 1)} mV · ${fmt(tC, 1)} °C`;

  const atualizar = () => {
    botaoT.mostrar(tC);
    const a = texto('ph'), b = texto('mv'), c = texto('t');
    if (a) a.textContent = fmt(ph, 2);
    if (b) b.textContent = `${fmt(tensao(), 1)} mV`;
    if (c) c.textContent = `${fmt(tC, 1)} °C`;
    ctx.atualizar();
  };
  const botaoT = botao('botao_temp', 'Temperatura da solução', m.temperatura_C, (v) => { tC = v; atualizar(); }, (v) => `${fmt(v, 1)} graus Celsius`);
  escolha(palco, 'ph', 'Solução do béquer, pH', String(ph), (v) => { ph = Number(v); atualizar(); });

  const extra = (id: string): string => {
    const estado = `Agora: pH ${fmt(ph, 2)} a ${fmt(tC, 1)} °C → inclinação de ${fmt(inclinacao(), 2)} mV por unidade de pH e tensão de ${fmt(tensao(), 1)} mV (resposta ideal).`;
    switch (id) {
      case 'bulbo_vidro': {
        const aviso = ph > 9
          ? ' Em pH acima de ≈ 9 o vidro comum começa a responder também ao Na⁺ (erro alcalino): o pH lido ficaria mais baixo que o real. O modelo desta página não inclui esse erro.'
          : ph < 0.5 ? ' Abaixo de pH ≈ 0,5 há o erro ácido, de sinal contrário e pouco reprodutível. O modelo não inclui esse erro.' : '';
        return estado + aviso;
      }
      case 'sonda_temperatura':
        return `Com ${fmt(tC, 1)} °C, a inclinação ideal é ${fmt(inclinacao(), 2)} mV por unidade de pH (a 25,0 °C seria 59,16). O medidor usa a temperatura para corrigir essa inclinação.`;
      case 'amplificador_alta_impedancia': case 'mostrador_calibracao': case 'cabo_bnc_blindado': case 'bequer_amostra':
        return estado;
      default: return '';
    }
  };

  atualizar();
  return { textoPadrao, extra };
};
