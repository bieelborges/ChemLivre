// Geometria das vidrarias aprovadas (docs/ilustracoes/lotes, 26/12/2026), nas coordenadas do desenho original.
// eixo e base servem de origem: VidrariaSvg põe o ponto (eixo, base) onde a figura pedir.
export type TipoVidraria = 'erlenmeyer' | 'balao' | 'proveta' | 'bureta' | 'pipeta' | 'funil' | 'funil-separacao';

export interface PecaVidraria { eixo: number; base: number; topo: number; contorno: string; reflexo: string; }

export const PECAS: Record<TipoVidraria, PecaVidraria> = {
  erlenmeyer: {
    eixo: 260, base: 350, topo: 110,
    contorno: 'M228 110 L292 110 Q296 110 296 115 L288 120 L288 172 L362 326 Q368 350 344 350 L176 350 Q152 350 158 326 L232 172 L232 120 L224 115 Q224 110 228 110 Z',
    reflexo: 'M237 182 L246 182 L184 334 L173 334 Z',
  },
  balao: {
    eixo: 220, base: 350, topo: 94,
    contorno: 'M206 118 L234 118 L232 126 L232 216 C232 238 294 254 294 300 C294 330 274 350 258 350 L182 350 C166 350 146 330 146 300 C146 254 208 238 208 216 L208 126 Z',
    reflexo: 'M164 278 C160 298 164 322 176 336 L186 336 C175 322 172 298 176 278 Z',
  },
  proveta: {
    eixo: 240, base: 353, topo: 96,
    contorno: 'M204 96 L212 104 L212 338 L268 338 L268 96 Z',
    reflexo: 'M219 108 H226 V328 H219 Z',
  },
  bureta: {
    eixo: 186, base: 346, topo: 88,
    contorno: 'M172 88 L200 88 L198 93 L198 292 L190 306 L190 334 L187 346 L185 346 L182 334 L182 306 L174 292 L174 93 Z',
    reflexo: 'M178 96 H181.5 V286 H178 Z',
  },
  pipeta: {
    eixo: 176, base: 358, topo: 86,
    contorno: 'M169.5 86 L182.5 86 L181 90 L181 174 C181 188 207 194 207 210 L207 266 C207 282 181 288 181 302 L181 336 L177.3 358 L174.7 358 L171 336 L171 302 C171 288 145 282 145 266 L145 210 C145 194 171 188 171 174 L171 90 Z',
    reflexo: 'M148.5 210 H153 V266 H148.5 Z',
  },
  funil: {
    eixo: 210, base: 354, topo: 106,
    contorno: 'M134 106 L286 106 L284 109 L218 223.3 L218 338 L202 354 L202 223.3 L136 109 Z',
    reflexo: 'M141 113 L147 113 L203 210 L198 210 Z',
  },
  'funil-separacao': {
    eixo: 212, base: 350, topo: 86,
    contorno: 'M198 104 L226 104 L224 109 L224 126 C258 132 284 156 284 184 L284 188 L220 286 L220 338 L208 350 L208 304 L204 286 L140 188 L140 184 C140 156 166 132 200 126 L200 109 Z',
    reflexo: 'M152 174 L160 174 L202 272 L196 272 Z',
  },
};

// Erlenmeyer de 250 mL: o corpo é um tronco de cone, então o volume até a altura y vai com o cubo da distância
// ao vértice. As marcas ficam mais espaçadas em cima, onde o frasco é mais estreito. 250 mL em y = 190.
const VERTICE = 172 - 28 / (74 / 154);
const cubo = (y: number) => (y - VERTICE) ** 3;
const POR_ML = (cubo(350) - cubo(190)) / 250;

/** Altura (y do desenho) do líquido para um volume em mL. */
export function yDoVolume(tipo: TipoVidraria, mL: number): number {
  switch (tipo) {
    case 'erlenmeyer': return VERTICE + Math.cbrt(cubo(350) - Math.min(250, Math.max(0, mL)) * POR_ML);
    case 'proveta': return 334 - 2 * mL; // 100 mL
    case 'bureta': return 104 + 3.5 * mL; // 50 mL; mL = volume LIDO (zero em cima)
    case 'balao': return mL > 0 ? 168 : 350; // só tem o traço de aferição
    case 'pipeta': return mL > 0 ? 136 : 358; // idem
    default: return PECAS[tipo].base;
  }
}

/** Meia largura interna na altura y, para desenhar o menisco. */
export function meiaLargura(tipo: TipoVidraria, y: number): number {
  switch (tipo) {
    case 'erlenmeyer': return y <= 172 ? 28 : Math.min(102, 28 + ((y - 172) * 74) / 154);
    case 'proveta': return 28;
    case 'bureta': return 12;
    case 'balao': return 12;
    case 'pipeta': return 5;
    default: return 0;
  }
}

export const MARCAS: Partial<Record<TipoVidraria, { volumes: number[]; numerar: number }>> = {
  erlenmeyer: { volumes: [50, 100, 150, 200], numerar: 50 },
  proveta: { volumes: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], numerar: 20 },
  bureta: { volumes: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50], numerar: 10 },
};
