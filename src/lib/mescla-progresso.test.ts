import { describe, expect, it } from 'vitest';
import { mesclarDias, mesclarProgresso } from './mescla-progresso';

const T1 = '2026-12-01T10:00:00.000Z';
const T2 = '2026-12-02T10:00:00.000Z';
const agora = new Date('2026-12-28T10:00:00.000Z');

describe('mescla do progresso', () => {
  it('mantém o que só existe de um dos lados e envia só o que falta no servidor', () => {
    const { lista, enviar } = mesclarProgresso([{ modulo: 'a', concluido: true, em: T1 }], [{ modulo: 'b', concluido: true, em: T2 }], agora);
    expect(lista.map((p) => p.modulo).sort()).toEqual(['a', 'b']);
    expect(enviar.map((p) => p.modulo)).toEqual(['a']);
  });
  it('nos dois lados, vale a ação mais recente, inclusive desmarcar', () => {
    const feito = { modulo: 'a', concluido: true, em: T1 };
    const desfeito = { modulo: 'a', concluido: false, em: T2 };
    expect(mesclarProgresso([desfeito], [feito], agora)).toEqual({ lista: [desfeito], enviar: [desfeito] });
    expect(mesclarProgresso([feito], [desfeito], agora)).toEqual({ lista: [desfeito], enviar: [] });
  });
  it('sem data (guardado antes da conta) ou no empate, "estudado" vence', () => {
    const antigo = mesclarProgresso([{ modulo: 'a', concluido: true }], [{ modulo: 'a', concluido: false, em: T2 }], agora);
    expect(antigo.lista).toEqual([{ modulo: 'a', concluido: true, em: T2 }]);
    expect(antigo.enviar).toHaveLength(1);
    expect(mesclarProgresso([{ modulo: 'a', concluido: false }], [{ modulo: 'a', concluido: true, em: T1 }], agora).lista[0].concluido).toBe(true);
    expect(mesclarProgresso([{ modulo: 'a', concluido: false, em: T1 }], [{ modulo: 'a', concluido: true, em: T1 }], agora).lista[0].concluido).toBe(true);
  });
  it('é idempotente, mesmo com a data no formato do Postgres', () => {
    const um = mesclarProgresso([{ modulo: 'a', concluido: true }, { modulo: 'b', concluido: false, em: T1 }], [], agora);
    const servidor = um.lista.map((p) => ({ ...p, em: p.em!.replace('Z', '+00:00') }));
    const dois = mesclarProgresso(um.lista, servidor, new Date('2027-01-01'));
    expect(dois).toEqual({ lista: um.lista, enviar: [] });
  });
});

describe('mescla dos dias', () => {
  it('une, ordena, não repete e envia só os que faltam', () => {
    const r = mesclarDias(['2026-12-28', '2026-12-26'], ['2026-12-27', '2026-12-26']);
    expect(r).toEqual({ lista: ['2026-12-26', '2026-12-27', '2026-12-28'], enviar: ['2026-12-28'] });
    expect(mesclarDias(r.lista, r.lista)).toEqual({ lista: r.lista, enviar: [] });
  });
});
