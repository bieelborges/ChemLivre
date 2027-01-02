import { describe, expect, it } from 'vitest';
import { estaConcluido, lerProgresso, marcarConcluido, proximoModulo, sequenciaDeDias } from './progresso';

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

describe('continuar de onde parou', () => {
  const ordem = ['qg/1', 'qg/2', 'qg/3', 'org/1', 'org/2'];
  const f = (modulo: string, dia: number, concluido = true) => ({ modulo, concluido, em: new Date(2027, 0, dia).toISOString() });
  it('segue a trilha do último módulo marcado', () => {
    expect(proximoModulo(ordem, [f('org/1', 1), f('qg/1', 2)])).toBe('qg/2');
    expect(proximoModulo(ordem, [f('qg/1', 1), f('org/1', 2)])).toBe('org/2');
  });
  it('volta ao que ficou para trás e, com a trilha completa, passa à anterior', () => {
    expect(proximoModulo(ordem, [f('qg/3', 2)])).toBe('qg/1');
    expect(proximoModulo(ordem, [f('qg/1', 1), f('org/1', 2), f('org/2', 3)])).toBe('qg/2');
  });
  it('sem progresso, só com desmarcados ou com módulo que não existe mais: nada', () => {
    expect([proximoModulo(ordem, []), proximoModulo(ordem, [f('qg/1', 1, false)]), proximoModulo(ordem, [f('sumiu/1', 1)])]).toEqual([null, null, null]);
  });
});
