// ============================================================
// cor.ts — a COR de uma solução calculada a partir do espectro.
// 1) Beer–Lambert em cada λ: T(λ) = 10^(−ε(λ)·b·c).
// 2) Olho humano: funções de cor CIE 1931 (observador 2°), pelo ajuste
//    analítico "multilóbulo" de Wyman, Sloan e Shirley, JCGT 2013, 2(2),
//    Listing 1 (coeficientes copiados exatamente; larguras em 1/nm).
// 3) Tela: matriz XYZ → sRGB linear e codificação gama (IEC 61966-2-1,
//    como reproduzidas em https://en.wikipedia.org/wiki/SRGB).
// Luz de referência: espectro plano (iluminante E da CIE). O solvente puro
// é o "branco": a cor final é normalizada por ele, como no branco do aparelho.
// ============================================================

/** Lóbulo gaussiano por partes (Wyman et al. 2013): largura inversa à esquerda e à direita de μ. */
const lobo = (l: number, mu: number, invEsq: number, invDir: number) => {
  const t = (l - mu) * (l < mu ? invEsq : invDir);
  return Math.exp(-0.5 * t * t);
};

/** x̄, ȳ, z̄ da CIE 1931 (ajuste de Wyman et al. 2013, Listing 1). λ em nm. */
export function funcoesDeCor(l: number): [number, number, number] {
  const x = 0.362 * lobo(l, 442.0, 0.0624, 0.0374) + 1.056 * lobo(l, 599.8, 0.0264, 0.0323) - 0.065 * lobo(l, 501.1, 0.049, 0.0382);
  const y = 0.821 * lobo(l, 568.8, 0.0213, 0.0247) + 0.286 * lobo(l, 530.9, 0.0613, 0.0322);
  const z = 1.217 * lobo(l, 437.0, 0.0845, 0.0278) + 0.681 * lobo(l, 459.0, 0.0385, 0.0725);
  return [x, y, z];
}

export interface PontoEspectro {
  numero_de_onda_cm: number;
  log_epsilon: number;
}

/**
 * ε(λ) por interpolação linear de log ε em número de onda (cm⁻¹).
 * Fora da faixa lida, usa o valor da ponta mais próxima (sem extrapolar).
 */
export function epsilonEm(lambdaNm: number, curva: PontoEspectro[]): number {
  const w = 1e7 / lambdaNm;
  const p = [...curva].sort((a, b) => a.numero_de_onda_cm - b.numero_de_onda_cm);
  if (w <= p[0].numero_de_onda_cm) return 10 ** p[0].log_epsilon;
  if (w >= p[p.length - 1].numero_de_onda_cm) return 10 ** p[p.length - 1].log_epsilon;
  for (let k = 0; k < p.length - 1; k++) {
    const a = p[k];
    const b = p[k + 1];
    if (w >= a.numero_de_onda_cm && w <= b.numero_de_onda_cm) {
      const f = (w - a.numero_de_onda_cm) / (b.numero_de_onda_cm - a.numero_de_onda_cm);
      return 10 ** (a.log_epsilon + f * (b.log_epsilon - a.log_epsilon));
    }
  }
  return 10 ** p[p.length - 1].log_epsilon;
}

/** XYZ (relativo) da luz transmitida, integrando de 380 a 780 nm a cada 1 nm. */
export function xyzTransmitido(curva: PontoEspectro[], concentracaoMolL: number, caminhoCm: number): [number, number, number] {
  let X = 0;
  let Y = 0;
  let Z = 0;
  for (let l = 380; l <= 780; l++) {
    const T = 10 ** (-epsilonEm(l, curva) * caminhoCm * concentracaoMolL);
    const [x, y, z] = funcoesDeCor(l);
    X += T * x;
    Y += T * y;
    Z += T * z;
  }
  return [X, Y, Z];
}

/** XYZ → sRGB linear (matriz IEC 61966-2-1, 4 casas). */
function xyzParaRgbLinear([X, Y, Z]: [number, number, number]): [number, number, number] {
  return [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.204 * Y + 1.057 * Z,
  ];
}

/** Codificação gama do sRGB (de linear 0–1 para 0–1 de tela). */
function gama(c: number): number {
  const v = Math.min(1, Math.max(0, c));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

/**
 * Cor sRGB (0–255) da solução, vista contra a luz, com o solvente puro como branco.
 * A normalização canal a canal pelo branco faz o solvente aparecer branco
 * (ajuste do ponto branco do iluminante E para a tela).
 */
export function corDaSolucao(curva: PontoEspectro[], concentracaoMolL: number, caminhoCm: number): [number, number, number] {
  const branco = xyzParaRgbLinear(xyzTransmitido(curva, 0, caminhoCm));
  const amostra = xyzParaRgbLinear(xyzTransmitido(curva, concentracaoMolL, caminhoCm));
  return amostra.map((v, k) => Math.round(255 * gama(v / branco[k]))) as [number, number, number];
}

/** "#rrggbb" a partir de [r, g, b] em 0–255. */
export const hex = (c: [number, number, number]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

/**
 * Cor aproximada de uma luz MONOCROMÁTICA de λ (nm), para desenhar o feixe
 * depois da rede. Cores espectrais ficam fora do gamute do sRGB (algum canal
 * negativo): soma-se branco até o menor canal chegar a zero (dessaturação
 * mínima) e normaliza-se pelo maior canal. É uma cor de tela, não uma medida.
 */
export function corDoComprimentoDeOnda(lambdaNm: number): [number, number, number] {
  // acima de 665 nm o ajuste analítico perde precisão e daria laranja: o matiz do vermelho extremo já não muda
  const rgb = xyzParaRgbLinear(funcoesDeCor(Math.min(lambdaNm, 665)));
  const menor = Math.min(...rgb);
  const des = rgb.map((v) => v - Math.min(0, menor));
  const maior = Math.max(...des) || 1;
  return des.map((v) => Math.round(255 * gama(v / maior))) as [number, number, number];
}
