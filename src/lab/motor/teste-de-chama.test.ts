import { describe, expect, it } from 'vitest';
import { BancadaChama } from './teste-de-chama.svelte';

const pronta = (modo: 'tutorial' | 'livre' = 'livre') => {
  const b = new BancadaChama(); b.trocarModo(modo); b.lerFichas(); b.acender(); b.girarAr(1);
  for (let i = 0; i < 2; i++) { b.molhar('hcl'); b.levar(); }
  return b;
};

describe('motor do teste de chama', () => {
  it('a demonstração conclui sem erros e identifica as três amostras', () => {
    const b = new BancadaChama(); b.trocarModo('demonstracao');
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.concluido).toBe(true);
    expect(b.erros).toEqual([]);
    expect(b.respostas).toEqual({ A: ['li'], B: ['sr'], M: ['k', 'na'] });
    expect(b.gas).toBe(false);
    b.recomecar();
    expect(b.etapa).toBe(0);
    expect(b.vistos).toEqual({});
  });
  it('o sódio do fio pede duas limpezas', () => {
    const b = new BancadaChama(); b.lerFichas(); b.acender(); b.girarAr(1);
    b.molhar('hcl'); b.levar(); expect(b.suja).toBe(true);
    b.molhar('hcl'); b.levar(); expect(b.suja).toBe(false);
  });
  it('no modo guiado, fio sujo não toca nas amostras; no livre, a cor sai misturada', () => {
    const g = new BancadaChama(); g.lerFichas(); g.acender(); g.girarAr(1);
    expect(g.molhar('k')).toBe(false);
    const b = pronta(); b.molhar('na'); b.levar(); b.molhar('k'); b.levar();
    expect(b.erros).toContain('suja');
    const limpa = pronta(); limpa.molhar('k'); limpa.levar();
    expect(b.vistos.k!.cor).not.toBe(limpa.vistos.k!.cor);
  });
  it('chama amarela não registra a cor do sal', () => {
    const b = pronta(); b.girarAr(0.2); b.molhar('ba'); b.levar();
    expect(b.erros).toContain('amarela');
    expect(b.vistos.ba).toBeUndefined();
    b.girarAr(1);
    expect(b.vistos.ba).toBeDefined();
  });
  it('não aceita resposta sem espectro, nem o metal errado', () => {
    const b = pronta(); b.molhar('A'); b.levar();
    expect(b.casar('A', 'li')).toBe(false);
    expect(b.erros).toContain('chute');
    b.apontar();
    expect(b.casar('A', 'sr')).toBe(false);
    expect(b.casar('A', 'li')).toBe(true);
  });
  it('o vidro azul basta para achar o potássio na mistura', () => {
    const b = pronta(); b.molhar('M'); b.levar();
    expect(b.casar('M', 'k')).toBe(false);
    b.porVidro();
    b.casar('M', 'k'); b.casar('M', 'na');
    expect(b.resolvida('M')).toBe(true);
  });
  it('sobras na pia e tubo perto do fogo são erros', () => {
    const b = pronta(); b.aproximarTubo(); b.descartar('pia');
    expect(b.erros).toEqual(['tubo', 'destino']);
    expect(b.fora).toBe(false);
  });
});
