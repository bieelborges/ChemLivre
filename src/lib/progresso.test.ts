import { describe, expect, it } from 'vitest';
import { estaConcluido, lerProgresso, marcarConcluido, sequenciaDeDias } from './progresso';

function armazem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe('progresso local', () => {
  it('começa vazio e guarda a conclusão', () => {
    const a = armazem();
    expect(lerProgresso(a)).toEqual([]);
    marcarConcluido('organica/x', true, a);
    expect(estaConcluido('organica/x', a)).toBe(true);
    marcarConcluido('organica/x', false, a);
    expect(estaConcluido('organica/x', a)).toBe(false);
    expect(lerProgresso(a)).toHaveLength(1);
  });
  it('conta dias seguidos e quebra quando falta um dia', () => {
    const a = armazem();
    marcarConcluido('a', true, a, new Date(2026, 11, 18));
    marcarConcluido('b', true, a, new Date(2026, 11, 19));
    marcarConcluido('c', true, a, new Date(2026, 11, 20));
    expect(sequenciaDeDias(a, new Date(2026, 11, 20))).toBe(3);
    expect(sequenciaDeDias(a, new Date(2026, 11, 21))).toBe(3); // hoje ainda sem atividade
    expect(sequenciaDeDias(a, new Date(2026, 11, 22))).toBe(0);
  });
  it('tolera dado corrompido', () => {
    const a = { getItem: () => '{lixo', setItem: () => {} };
    expect(lerProgresso(a)).toEqual([]);
  });
});
