import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { alternarSalva, chaveDaResposta, lerRespostas, registrarResposta, type Resposta } from './respostas';
import { estaConcluido, lerDias, lerProgresso, marcarConcluido, type ProgressoModulo } from './progresso';
import { CHAVE_GAVETA, donoAtual, encerrarDono, sincronizar, sincronizarCom, type Servidor } from './sincronizacao';
import { apagarTrilha, lerTodasAsTrilhas, lerTrilhas, salvarTrilha, type TrilhaSalva } from './trilhas-salvas';

function armazem() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

/** Banco de uma conta, em memória; `cai` simula falha por tabela. */
function servidor() {
  const progresso = new Map<string, ProgressoModulo>();
  const dias = new Set<string>();
  const respostas = new Map<string, Resposta>();
  const salvas = new Map<string, ProgressoModulo>();
  const trilhas = new Map<string, TrilhaSalva>();
  const cai = { progresso: false, dias: false, resto: false };
  const ou = (f: boolean) => { if (f) throw new Error('falha simulada'); };
  const s: Servidor = {
    async lerProgresso() { ou(cai.progresso); return [...progresso.values()]; },
    async gravarProgresso(p) { ou(cai.progresso); p.forEach((x) => progresso.set(x.modulo, x)); },
    async lerDias() { ou(cai.dias); return [...dias]; },
    async gravarDias(d) { ou(cai.dias); d.forEach((x) => dias.add(x)); },
    async lerRespostas() { ou(cai.resto); return [...respostas.values()]; },
    async gravarRespostas(r) { ou(cai.resto); r.forEach((x) => respostas.set(chaveDaResposta(x), x)); },
    async lerSalvas() { ou(cai.resto); return [...salvas.values()]; },
    async gravarSalvas(l) { ou(cai.resto); l.forEach((x) => salvas.set(x.modulo, x)); },
    async lerTrilhas() { ou(cai.resto); return [...trilhas.values()]; },
    async gravarTrilhas(l) { ou(cai.resto); l.forEach((x) => trilhas.set(x.id, x)); },
  };
  return { s, progresso, dias, respostas, salvas, trilhas, cai };
}

const dia = (d: number) => new Date(2026, 11, d, 12);

beforeEach(() => void vi.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe('sincronização', () => {
  it('dois aparelhos da mesma conta terminam iguais', async () => {
    const [pc, celular, conta] = [armazem(), armazem(), servidor()];
    marcarConcluido('a', true, pc, dia(27));
    marcarConcluido('b', true, celular, dia(28));
    expect(await sincronizarCom(conta.s, 'ana', pc)).toBe('ok');
    expect(await sincronizarCom(conta.s, 'ana', celular)).toBe('ok');
    await sincronizarCom(conta.s, 'ana', pc);
    for (const a of [pc, celular]) {
      expect(estaConcluido('a', a) && estaConcluido('b', a)).toBe(true);
      expect(lerDias(a)).toEqual(['2026-12-27', '2026-12-28']);
    }
  });

  it('desmarcar em um aparelho vale no outro', async () => {
    const [pc, celular, conta] = [armazem(), armazem(), servidor()];
    marcarConcluido('a', true, pc, dia(26));
    await sincronizarCom(conta.s, 'ana', pc);
    await sincronizarCom(conta.s, 'ana', celular);
    marcarConcluido('a', false, celular, dia(27));
    await sincronizarCom(conta.s, 'ana', celular);
    await sincronizarCom(conta.s, 'ana', pc);
    expect(estaConcluido('a', pc)).toBe(false);
  });

  it('falha de rede não apaga nada e a próxima tentativa envia', async () => {
    const [a, conta] = [armazem(), servidor()];
    marcarConcluido('a', true, a, dia(28));
    conta.cai.progresso = conta.cai.dias = conta.cai.resto = true;
    expect(await sincronizarCom(conta.s, 'ana', a)).toBe('falhou');
    expect(estaConcluido('a', a)).toBe(true);
    expect(lerDias(a)).toHaveLength(1);
    conta.cai.progresso = conta.cai.dias = conta.cai.resto = false;
    expect(await sincronizarCom(conta.s, 'ana', a)).toBe('ok');
    expect(conta.progresso.has('a')).toBe(true);
  });

  it('sem a tabela dias_estudo, os módulos sincronizam mesmo assim', async () => {
    const [a, conta] = [armazem(), servidor()];
    marcarConcluido('a', true, a, dia(28));
    conta.cai.dias = true;
    expect(await sincronizarCom(conta.s, 'ana', a)).toBe('parcial');
    expect(conta.progresso.has('a')).toBe(true);
    expect(lerDias(a)).toEqual(['2026-12-28']);
  });

  it('o que é marcado durante a espera não se perde', async () => {
    const [a, conta] = [armazem(), servidor()];
    const ler = conta.s.lerProgresso;
    conta.s.lerProgresso = async () => { const r = await ler(); marcarConcluido('novo', true, a, dia(28)); return r; };
    await sincronizarCom(conta.s, 'ana', a);
    expect(estaConcluido('novo', a)).toBe(true);
    expect(conta.progresso.has('novo')).toBe(true);
  });

  it('sem chaves, sincronizar() não faz nada', async () => {
    expect(await sincronizar()).toBe('sem-sessao');
  });
});

describe('duas pessoas no mesmo navegador', () => {
  it('entrar com outra conta sem sair da primeira não mistura; a primeira recupera o que faltava enviar', async () => {
    const [a, ana, bia] = [armazem(), servidor(), servidor()];
    await sincronizarCom(ana.s, 'ana', a);
    marcarConcluido('da-ana', true, a, dia(28)); // ainda não enviado
    await sincronizarCom(bia.s, 'bia', a);
    expect(lerProgresso(a)).toEqual([]);
    expect(bia.progresso.size + bia.dias.size).toBe(0);
    marcarConcluido('da-bia', true, a, dia(29));
    await sincronizarCom(ana.s, 'ana', a);
    expect([...ana.progresso.keys()]).toEqual(['da-ana']);
    expect(estaConcluido('da-bia', a)).toBe(false);
    expect(a.getItem(CHAVE_GAVETA + 'ana')).toBeNull();
  });

  it('sair limpa o aparelho; só guarda na gaveta o que não chegou à conta', async () => {
    const [a, ana] = [armazem(), servidor()];
    marcarConcluido('x', true, a, dia(28));
    await sincronizarCom(ana.s, 'ana', a);
    encerrarDono('ana', a, true);
    expect([lerProgresso(a), lerDias(a), donoAtual(a), a.getItem(CHAVE_GAVETA + 'ana')]).toEqual([[], [], null, null]);

    await sincronizarCom(ana.s, 'ana', a);
    marcarConcluido('y', true, a, dia(28));
    encerrarDono('ana', a, false);
    expect(lerProgresso(a)).toEqual([]);
    await sincronizarCom(ana.s, 'ana', a);
    expect(ana.progresso.has('y')).toBe(true);
  });

  it('se a pessoa sai durante a espera, a resposta não volta para o aparelho', async () => {
    const [a, ana] = [armazem(), servidor()];
    ana.progresso.set('x', { modulo: 'x', concluido: true, em: '2026-12-01T00:00:00Z' });
    const ler = ana.s.lerProgresso;
    ana.s.lerProgresso = async () => { const r = await ler(); encerrarDono('ana', a, true); return r; };
    await sincronizarCom(ana.s, 'ana', a);
    expect(lerProgresso(a)).toEqual([]);
  });

  it('se a gaveta não couber, nada é apagado', async () => {
    const [a, ana, bia] = [armazem(), servidor(), servidor()];
    marcarConcluido('x', true, a, dia(28));
    await sincronizarCom(ana.s, 'ana', a);
    const cheio = { ...a, setItem: (k: string, v: string) => { if (k.startsWith(CHAVE_GAVETA)) throw new Error('cheio'); a.setItem(k, v); } };
    expect(await sincronizarCom(bia.s, 'bia', cheio)).toBe('falhou');
    expect(estaConcluido('x', a)).toBe(true);
    expect(donoAtual(a)).toBe('ana');
  });
});

describe('respostas das questões e troca de conta', () => {
  it('ao sair, as respostas somem do aparelho e voltam só para a mesma pessoa', async () => {
    const [a, ana, bia] = [armazem(), servidor(), servidor()];
    registrarResposta('q1', false, 0, a, dia(27));
    alternarSalva('q1', a);
    expect(await sincronizarCom(ana.s, 'ana', a)).toBe('ok');
    encerrarDono('ana', a, true);
    expect(lerRespostas(a)).toEqual({ log: [], salvas: [] });
    await sincronizarCom(bia.s, 'bia', a);
    expect(lerRespostas(a).log).toEqual([]);
    registrarResposta('q2', true, 0, a, dia(28));
    await sincronizarCom(ana.s, 'ana', a);
    expect(lerRespostas(a).log.map((r) => r.q)).toEqual(['q1']);
    expect(lerRespostas(a).salvas).toEqual(['q1']);
  });
});

describe('conta, parte 2: respostas, questões salvas e trilhas', () => {
  it('chegam ao outro aparelho, e tirar da lista também', async () => {
    const [pc, celular, conta] = [armazem(), armazem(), servidor()];
    registrarResposta('q1', false, 2, pc, dia(27));
    alternarSalva('q1', pc, dia(27));
    salvarTrilha('Orgânica', ['organica/a'], pc, dia(27), 't1');
    await sincronizarCom(conta.s, 'ana', pc);
    await sincronizarCom(conta.s, 'ana', celular);
    expect(lerRespostas(celular).log).toMatchObject([{ q: 'q1', c: false, d: 2 }]);
    expect(lerRespostas(celular).salvas).toEqual(['q1']);
    expect(lerTrilhas(celular)).toMatchObject([{ id: 't1', modulos: ['organica/a'] }]);

    alternarSalva('q1', celular, dia(28));
    apagarTrilha('t1', celular, dia(28));
    await sincronizarCom(conta.s, 'ana', celular);
    await sincronizarCom(conta.s, 'ana', pc);
    expect(lerRespostas(pc).salvas).toEqual([]);
    expect(lerTrilhas(pc)).toEqual([]);
    expect(lerTodasAsTrilhas(pc)).toMatchObject([{ nome: '', modulos: [], apagada: true }]);
  });

  it('a data no formato do banco não duplica a resposta', async () => {
    const [a, conta] = [armazem(), servidor()];
    registrarResposta('q1', true, 0, a, new Date('2026-12-28T12:00:00.120Z'));
    conta.respostas.set('x', { q: 'q1', c: true, em: '2026-12-28T12:00:00.12+00:00' });
    await sincronizarCom(conta.s, 'ana', a);
    expect(lerRespostas(a).log).toHaveLength(1);
    expect(conta.respostas.size).toBe(1);
  });

  it('com tudo na conta, sair não deixa gaveta; com falha, deixa', async () => {
    const [a, conta] = [armazem(), servidor()];
    registrarResposta('q1', false, 0, a, dia(27));
    salvarTrilha('T', ['x/y'], a, dia(27), 't1');
    await sincronizarCom(conta.s, 'ana', a);
    encerrarDono('ana', a, true);
    expect([a.getItem(CHAVE_GAVETA + 'ana'), lerRespostas(a).log, lerTodasAsTrilhas(a)]).toEqual([null, [], []]);
    await sincronizarCom(conta.s, 'ana', a);
    expect(lerRespostas(a).log).toHaveLength(1);

    conta.cai.resto = true;
    salvarTrilha('U', ['x/z'], a, dia(28), 't2');
    expect(await sincronizarCom(conta.s, 'ana', a)).toBe('parcial');
    encerrarDono('ana', a, false);
    conta.cai.resto = false;
    await sincronizarCom(conta.s, 'ana', a);
    expect(conta.trilhas.has('t2')).toBe(true);
  });
});
