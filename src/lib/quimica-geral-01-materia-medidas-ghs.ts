// ============================================================
// quimica-geral-01-materia-medidas-ghs.ts — modelo puro do módulo 1 de Química Geral (materia-medidas-e-seguranca).
// Algarismos significativos (Russell, vol. 1, p. 38–43), unidades SI (p. 43–46), densidade (Brady, vol. 1, p. 15–17),
// partículas do desenho de Johnstone e segregação de resíduos. Números: src/data/quimica-geral-01-materia-medidas-ghs.json.
// ============================================================
import dados from '../data/quimica-geral-01-materia-medidas-ghs.json';

// ---------- algarismos significativos ----------
export interface Significativos {
  significativos: number;
  casasDecimais: number;
  notacaoCientifica: string;
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sobrescrito = (n: number) => String(n).split('').map((c) => SUP[c]).join('');

/** Lê "0,00450", "2,700", "1200" ou "1,20e3" (vírgula ou ponto). Zeros finais sem vírgula não contam (ambíguos). */
function analisar(texto: string) {
  const t = texto.trim().replace(/^[+-]/, '').replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) throw new Error(`Número inválido: "${texto}"`);
  const [base, exp] = t.toLowerCase().split('e');
  const temPonto = base.includes('.');
  const [inteira, fracao = ''] = base.split('.');
  const digitos = inteira + fracao;
  const k = digitos.search(/[1-9]/);
  if (k < 0) return { sig: 1, casas: fracao.length, mantissa: '0', expoente: 0, zero: true };
  let sig = digitos.slice(k);
  if (!temPonto) sig = sig.replace(/0+$/, '');
  const expoente = inteira.length - 1 - k + Number(exp ?? 0);
  const casas = Math.max(0, fracao.length - Number(exp ?? 0));
  return { sig: sig.length, casas, mantissa: sig, expoente, zero: false };
}

export function contarAlgarismosSignificativos(valorTexto: string): Significativos {
  const a = analisar(valorTexto);
  const m = a.mantissa.length > 1 ? `${a.mantissa[0]},${a.mantissa.slice(1)}` : a.mantissa;
  return { significativos: a.sig, casasDecimais: a.casas, notacaoCientifica: a.zero ? '0' : `${m} × 10${sobrescrito(a.expoente)}` };
}

const meioParaCima = (x: number, casas: number) => {
  const f = 10 ** casas;
  return Math.sign(x) * Math.round(Math.abs(x) * f * (1 + Number.EPSILON)) / f;
};
const virgula = (n: number, casas: number) => n.toFixed(Math.max(0, casas)).replace('.', ',');

export type Operacao = 'soma' | 'subtracao' | 'multiplicacao' | 'divisao';
export interface ResultadoOperacao {
  resultadoExato: number;
  resultadoFormatado: string;
  significativos: number;
  casasDecimais: number;
}

export function arredondarOperacao(operacao: Operacao, valoresTexto: string[]): ResultadoOperacao {
  if (valoresTexto.length < 2) throw new Error('São precisos pelo menos dois valores');
  const lidos = valoresTexto.map((t) => ({ ...analisar(t), v: Number(t.trim().replace(',', '.')) }));
  const [primeiro, ...resto] = lidos.map((l) => l.v);
  let exato: number;
  if (operacao === 'soma') exato = lidos.reduce((s, l) => s + l.v, 0);
  else if (operacao === 'subtracao') exato = resto.reduce((s, v) => s - v, primeiro);
  else if (operacao === 'multiplicacao') exato = lidos.reduce((p, l) => p * l.v, 1);
  else {
    if (resto.some((v) => v === 0)) throw new Error('Divisão por zero');
    exato = resto.reduce((s, v) => s / v, primeiro);
  }
  if (operacao === 'soma' || operacao === 'subtracao') {
    const casas = Math.min(...lidos.map((l) => l.casas));
    const r = meioParaCima(exato, casas);
    return { resultadoExato: exato, resultadoFormatado: virgula(r, casas), significativos: contarAlgarismosSignificativos(virgula(r, casas)).significativos, casasDecimais: casas };
  }
  const sig = Math.min(...lidos.map((l) => l.sig));
  if (exato === 0) return { resultadoExato: 0, resultadoFormatado: '0', significativos: sig, casasDecimais: 0 };
  const e = Math.floor(Math.log10(Math.abs(exato)));
  const casas = sig - 1 - e;
  const r = casas >= 0 ? meioParaCima(exato, casas) : meioParaCima(exato / 10 ** -casas, 0) * 10 ** -casas;
  return { resultadoExato: exato, resultadoFormatado: virgula(r, casas), significativos: sig, casasDecimais: Math.max(0, casas) };
}

/** Casas decimais da incerteza (0,05 → 2): onde fica o algarismo duvidoso da leitura. */
export function casasDaIncerteza(incerteza: number): number {
  if (!(incerteza > 0)) throw new Error('A incerteza deve ser positiva');
  let c = 0;
  while (Math.abs(incerteza * 10 ** c - Math.round(incerteza * 10 ** c)) > 1e-9 && c < 12) c++;
  return c;
}

/** Leitura escrita com o último algarismo na casa da incerteza (o algarismo duvidoso). */
export function registrarLeitura(valor: number, incerteza: number) {
  const casas = casasDaIncerteza(incerteza);
  const texto = virgula(meioParaCima(valor, casas), casas);
  const c = contarAlgarismosSignificativos(texto);
  const partes = texto.split(',');
  return { texto, significativos: c.significativos, certos: partes[0].replace(/^0+(?=\d)/, '') + (partes[1] ? ',' + partes[1].slice(0, -1) : '').replace(/,$/, ''), duvidoso: texto.slice(-1) };
}

// ---------- unidades ----------
type Dimensao = 'volume' | 'massa' | 'densidade' | 'temperatura';
const UNIDADES: Record<string, { dim: Dimensao; fator: number; si: string }> = {
  m3: { dim: 'volume', fator: 1, si: 'm3' }, dm3: { dim: 'volume', fator: 1e-3, si: 'm3' }, L: { dim: 'volume', fator: 1e-3, si: 'm3' },
  cm3: { dim: 'volume', fator: 1e-6, si: 'm3' }, mL: { dim: 'volume', fator: 1e-6, si: 'm3' },
  kg: { dim: 'massa', fator: 1, si: 'kg' }, g: { dim: 'massa', fator: 1e-3, si: 'kg' }, mg: { dim: 'massa', fator: 1e-6, si: 'kg' },
  'kg/m3': { dim: 'densidade', fator: 1, si: 'kg/m3' }, 'g/cm3': { dim: 'densidade', fator: 1000, si: 'kg/m3' }, 'g/mL': { dim: 'densidade', fator: 1000, si: 'kg/m3' },
  K: { dim: 'temperatura', fator: 1, si: 'K' }, C: { dim: 'temperatura', fator: 1, si: 'K' },
};
export const UNIDADES_ACEITAS = Object.keys(UNIDADES);

export function converterUnidadeDimensional(valor: number, unidadeOrigem: string, unidadeDestino: string) {
  const o = UNIDADES[unidadeOrigem];
  const d = UNIDADES[unidadeDestino];
  if (!o || !d) throw new Error(`Unidade desconhecida: ${!o ? unidadeOrigem : unidadeDestino}`);
  if (o.dim !== d.dim) throw new Error(`Unidades incompatíveis: ${unidadeOrigem} e ${unidadeDestino}`);
  if (o.dim === 'temperatura') {
    const kelvin = unidadeOrigem === 'C' ? valor + 273.15 : valor;
    if (kelvin < 0) throw new Error('Temperatura abaixo do zero absoluto');
    return { valorConvertido: unidadeDestino === 'C' ? kelvin - 273.15 : kelvin, fatorAplicado: 1, unidadeSI: 'K' };
  }
  const fator = o.fator / d.fator;
  return { valorConvertido: valor * fator, fatorAplicado: fator, unidadeSI: o.si };
}

// ---------- densidade ----------
export function calcularDensidadeOuVolume(p: { massa_g?: number; volume_cm3?: number; densidade_g_cm3?: number }) {
  const vals = [p.massa_g, p.volume_cm3, p.densidade_g_cm3];
  if (vals.filter((v) => v === undefined).length !== 1) throw new Error('Informe exatamente duas das três grandezas');
  if (vals.some((v) => v !== undefined && !(Number.isFinite(v) && v > 0))) throw new Error('Massa, volume e densidade devem ser positivos');
  const { massa_g: m, volume_cm3: v, densidade_g_cm3: d } = p;
  if (d === undefined) return { massa_g: m!, volume_cm3: v!, densidade_g_cm3: m! / v!, resolvido: 'densidade' as const };
  if (m === undefined) return { massa_g: d * v!, volume_cm3: v!, densidade_g_cm3: d, resolvido: 'massa' as const };
  return { massa_g: m, volume_cm3: m / d, densidade_g_cm3: d, resolvido: 'volume' as const };
}

/** Em líquidos imiscíveis (ou sólido em líquido), o mais denso fica embaixo: compara com a água (d = 0,998 g/cm³). */
export function posicaoNaAgua(densidade_g_cm3: number, miscivel = false): 'afunda' | 'flutua' | 'mistura-se' {
  if (miscivel) return 'mistura-se';
  const agua = dados.densidades_referencia.find((x) => x.id === 'agua')!.densidade_g_cm3;
  return densidade_g_cm3 > agua ? 'afunda' : 'flutua';
}

// ---------- partículas do desenho de Johnstone ----------
export interface EspecieParticulas { arranjo: 'ordenado' | 'desordenado' | 'gas'; n: number; regiao: 'toda' | 'esquerda' | 'direita' | 'base' | 'topo'; padrao: string[] }
export interface Particula { x: number; y: number; especie: string }

const REGIOES = {
  toda: [0, 0, 1, 1], esquerda: [0, 0, 0.5, 1], direita: [0.5, 0, 1, 1], base: [0, 0.65, 1, 1], topo: [0, 0, 1, 0.65],
} as const;

/** Posições determinísticas (sem Math.random): mesmo sistema, mesmo desenho. */
export function gerarParticulas(specs: EspecieParticulas[], largura: number, altura: number): Particula[] {
  const saida: Particula[] = [];
  const margem = 12;
  specs.forEach((s, bloco) => {
    const [x0, y0, x1, y1] = REGIOES[s.regiao];
    const ax = x0 * largura + margem, ay = y0 * altura + margem, w = (x1 - x0) * largura - 2 * margem, h = (y1 - y0) * altura - 2 * margem;
    const escolher = (i: number) => s.padrao[(i * 5 + Math.floor(i / 6) * 3) % s.padrao.length];
    if (s.arranjo === 'ordenado') {
      const cols = Math.max(1, Math.round(Math.sqrt((s.n * w) / h)));
      const lin = Math.ceil(s.n / cols);
      for (let i = 0; i < s.n; i++) {
        const c = i % cols, l = Math.floor(i / cols);
        saida.push({ x: ax + (cols === 1 ? w / 2 : (c * w) / (cols - 1)), y: ay + (lin === 1 ? h / 2 : (l * h) / (lin - 1)), especie: escolher(i) });
      }
      return;
    }
    // desordenado e gás: pontos de baixa discrepância (ângulo áureo) com leve ruído fixo
    const g = 0.6180339887;
    const afast = s.arranjo === 'gas' ? 1 : 0.35;
    for (let i = 0; i < s.n; i++) {
      const u = (((i + 1 + bloco * 7) * g) % 1), v = (((i + 1 + bloco * 3) * g * g * 1.3 + 0.17 * i) % 1);
      saida.push({ x: ax + u * w * (1 - 0.1 + 0.1 * afast), y: ay + v * h, especie: escolher(i) });
    }
  });
  return saida;
}

export const SISTEMAS = dados.niveis_johnstone;
export const sistemaPorId = (id: string) => {
  const s = SISTEMAS.find((x) => x.id === id);
  if (!s) throw new Error(`Sistema desconhecido: ${id}`);
  return s;
};

// ---------- segregação de resíduos ----------
export interface AvaliacaoResiduo { compativel: boolean; risco: string; orientacao: string }

export function avaliarSegregacaoResiduo(reagenteA: string, reagenteB: string, frasco: string): AvaliacaoResiduo {
  const busca = (id: string) => {
    const r = dados.reagentes_residuo.find((x) => x.id === id);
    if (!r) throw new Error(`Reagente desconhecido: ${id}`);
    return r;
  };
  const a = busca(reagenteA), b = busca(reagenteB);
  const f = dados.frascos_residuo.find((x) => x.id === frasco);
  if (!f) throw new Error(`Frasco desconhecido: ${frasco}`);
  const certo = (classe: string) => dados.frascos_residuo.find((x) => x.aceita.includes(classe))!;
  const orient = `${a.nome}: frasco "${certo(a.classe).nome}". ${b.nome}: frasco "${certo(b.classe).nome}".`;
  if (f.id === 'pia') return { compativel: false, risco: 'Resíduo de laboratório não vai para a rede de esgoto.', orientacao: orient };
  const par = dados.incompatibilidades.find((i) => i.classes.includes(a.classe) && i.classes.includes(b.classe) && a.classe !== b.classe);
  if (par) return { compativel: false, risco: par.risco, orientacao: `Não misture: ${orient}` };
  const errado = [a, b].find((r) => !f.aceita.includes(r.classe));
  if (errado) return { compativel: false, risco: `${errado.nome} não pertence ao frasco "${f.nome}" (classe ${errado.classe}).`, orientacao: orient };
  return { compativel: true, risco: 'Nenhuma incompatibilidade nesta combinação.', orientacao: orient };
}
