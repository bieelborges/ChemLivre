// Lógica pura (sem THREE/DOM) das peças balança, frascos e resíduos. Testável em node.

export const mm = (v: number) => v / 10;

/** Arredonda a 0,0001 g (4 casas), meio para longe do zero; evita "-0". */
export function arredondar4(g: number): number {
  const s = g < 0 ? -1 : 1;
  const r = (Math.round(Math.abs(g) * 1e4 * (1 + 1e-12)) / 1e4) * s;
  return r === 0 ? 0 : r;
}

/** Texto do display: "0,4821 g". null = prato vazio/tarado (0,0000 g). */
export function formatarLeitura(g: number | null, unidade = 'g'): string {
  const v = arredondar4(g ?? 0);
  return `${v.toFixed(4).replace('.', ',')} ${unidade}`;
}

/** Leitura que "vibra" enquanto não estabiliza (determinística: k = contador de quadros). */
export function leituraInstavel(g: number, k: number): number {
  return arredondar4(g + Math.sin(k * 12.9898) * 0.0004);
}

/** Dígitos de fórmula viram subscritos (CuSO4·5H2O → CuSO₄·5H₂O; coeficiente após "·" fica normal). */
export function subscritos(f: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  let out = '';
  let emSub = false;
  let prev = '';
  for (const c of f) {
    if (/[0-9]/.test(c)) {
      if (emSub || /[A-Za-z)\]]/.test(prev)) {
        emSub = true;
        out += sub[Number(c)];
      } else out += c;
    } else {
      emSub = false;
      out += c;
    }
    prev = c;
  }
  return out;
}

export const GHS_CODIGOS = ['GHS01', 'GHS02', 'GHS03', 'GHS04', 'GHS05', 'GHS06', 'GHS07', 'GHS08', 'GHS09'] as const;
export type CodigoGHS = (typeof GHS_CODIGOS)[number];
export const ehGHS = (c: string): c is CodigoGHS => (GHS_CODIGOS as readonly string[]).includes(c);

export const TIPOS_RESIDUO = ['metais pesados', 'orgânico não halogenado', 'orgânico halogenado', 'ácidos/bases aquosos', 'sólidos contaminados'] as const;
export type TipoResiduo = (typeof TIPOS_RESIDUO)[number];
export const alvoResiduo = (t: TipoResiduo) => `residuo-${t}`;

/** Quebra um texto em linhas de no máximo n caracteres (para rótulos). */
export function quebrarLinhas(t: string, n: number): string[] {
  const out: string[] = [];
  let l = '';
  for (const p of t.split(/\s+/)) {
    if (l && (l + ' ' + p).length > n) {
      out.push(l);
      l = p;
    } else l = l ? l + ' ' + p : p;
  }
  if (l) out.push(l);
  return out;
}
