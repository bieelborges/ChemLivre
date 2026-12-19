// Formato numérico pt-BR (vírgula decimal, sinal "−" e sem "−0,0"), comum aos adaptadores novos.
export const fmt = (v: number, casas: number) => {
  const f = 10 ** casas;
  const r = Math.round(v * f) / f || 0;
  return r.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−');
};
