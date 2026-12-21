import { describe, expect, it } from 'vitest';
import { anoNumerico, estadoDeLeitura, obras, obrasPorPeriodo, periodos } from './biblioteca';

describe('biblioteca', () => {
  it('tem as 37 obras com slug único e número da planilha', () => {
    expect(obras).toHaveLength(37);
    expect(new Set(obras.map((o) => o.slug)).size).toBe(37);
    obras.forEach((o) => expect(o.slug.startsWith(String(o.n).padStart(2, '0'))).toBe(true));
  });
  it('lê anos e séculos', () => {
    expect(anoNumerico('séc. IV a.C.')).toBe(-350);
    expect(anoNumerico('séc. XIII')).toBe(1250);
    expect(anoNumerico('1774–86')).toBe(1774);
  });
  it('agrupa tudo por período, em ordem cronológica', () => {
    const g = obrasPorPeriodo();
    expect(g.map((x) => x.periodo)).toEqual(periodos);
    expect(g.flatMap((x) => x.obras)).toHaveLength(37);
    expect(g[0].obras[0].autor).toBe('Aristóteles');
  });
  it('Bohr fica em espera (domínio público só em 2033)', () => {
    const bohr = obras.find((o) => o.n === 35)!;
    expect(bohr.dominioPublicoBR).toBe(false);
    expect(estadoDeLeitura(bohr, false).rotulo).toBe('Aguarda domínio público');
    expect(estadoDeLeitura(obras[0], false).rotulo).toBe('Em breve');
    expect(estadoDeLeitura(obras[0], true).pronto).toBe(true);
  });
});

import { estantePorPrateleira, estanteTrilha, referencia } from './biblioteca';
describe('estante da trilha', () => {
  it('as 68 obras caem nas 5 prateleiras', () => {
    expect(estanteTrilha).toHaveLength(68);
    expect(estantePorPrateleira().flatMap((p) => p.obras)).toHaveLength(68);
  });
  it('monta a referência de livro e de artigo', () => {
    expect(referencia(estanteTrilha[0])).toContain('Pearson, 2014');
    expect(referencia(estanteTrilha.find((o) => o.tipo === 'artigo')!)).toMatch(/v\. \d+, n\. \d+/);
  });
});

import { obrasQmc, qmcPorArea, disciplinasDaEstante, nomeDisciplina } from './biblioteca';
describe('bibliografias QMC', () => {
  it('toda obra tem ficha conferida ou a referência como consta, com disciplinas', () => {
    for (const o of obrasQmc) {
      expect(Boolean(o.titulo) || Boolean(o.como_consta)).toBe(true);
      expect(o.disciplinas.length).toBeGreaterThan(0);
    }
  });
  it('as ligadas à estante não aparecem de novo nas prateleiras', () => {
    const ids = qmcPorArea().flatMap((p) => p.obras);
    expect(ids.some((o) => o.estante)).toBe(false);
  });
  it('a estante soma as disciplinas dos programas e o nome vem do mapa', () => {
    expect(disciplinasDaEstante(estanteTrilha.find((o) => o.id === 'huheey')!).length).toBeGreaterThan(10);
    expect(nomeDisciplina('QMC 5128')).toMatch(/Inorg/i);
  });
});
