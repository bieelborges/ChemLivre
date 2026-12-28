import { describe, expect, it } from 'vitest';
import { obrasQmc } from './biblioteca';
import {
  chaveDe, combina, escreverEndereco, estadoInicial, filtrar, itensClassicos, itensTrilhas, itensUfsc, lerEndereco, normalizar,
} from './biblioteca-estante';

const classicos = itensClassicos();
const trilhas = itensTrilhas();
const ufsc = itensUfsc();

describe('busca', () => {
  it('ignora acento, caixa e a ordem das palavras', () => {
    expect(combina(normalizar('Lucrécio De Rerum Natura'), 'natura LUCRECIO')).toBe(true);
    expect(combina(normalizar('Lucrécio'), 'skoog')).toBe(false);
    expect(combina(normalizar('qualquer'), '   ')).toBe(true);
  });
  it('acha código de disciplina com ou sem espaço', () => {
    const a = filtrar(ufsc, estadoInicial('ufsc', 'QMC 5128'));
    expect(a.length).toBeGreaterThan(0);
    expect(a.every((i) => i.disciplinas.includes('QMC 5128'))).toBe(true);
    expect(filtrar(ufsc, estadoInicial('ufsc', 'qmc5128'))).toHaveLength(a.length);
  });
  it('acha autor e título de módulo', () => {
    expect(filtrar(ufsc, estadoInicial('ufsc', 'skoog')).length).toBeGreaterThan(0);
    expect(filtrar(trilhas, estadoInicial('trilhas', 'bioinorganica')).length).toBeGreaterThan(0);
  });
});

describe('listas das abas', () => {
  it('têm chaves únicas e não repetem obra ligada à estante', () => {
    expect(classicos).toHaveLength(37);
    expect(trilhas).toHaveLength(68);
    expect(new Set(ufsc.map((i) => i.chave)).size).toBe(ufsc.length);
    const ligadas = new Set(obrasQmc.filter((o) => o.estante).map((o) => o.estante));
    expect(ufsc.length).toBe(obrasQmc.filter((o) => !o.estante).length + trilhas.filter((t) => ligadas.has(t.obra.id)).length);
  });
});

describe('filtros', () => {
  it('clássicos: período e texto publicado', () => {
    const r = filtrar(classicos, { ...estadoInicial(), periodo: chaveDe('Revolução química') });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((i) => i.tipo === 'classico' && i.obra.periodo === 'Revolução química')).toBe(true);
    expect(filtrar(classicos, { ...estadoInicial(), texto: true })).toHaveLength(0);
    expect(filtrar(itensClassicos(new Set([classicos[0].chave])), { ...estadoInicial(), texto: true })).toHaveLength(1);
  });
  it('trilhas: prateleira, idioma e módulo combinam', () => {
    const r = filtrar(trilhas, { ...estadoInicial('trilhas'), prateleira: 'basica', idioma: 'pt', modulo: 10 });
    expect(r.length).toBeGreaterThan(0);
    for (const i of r) {
      expect(i.tipo === 'trilha' && i.obra.prateleira === 'basica' && i.obra.idioma === 'pt' && i.obra.modulos.includes(10)).toBe(true);
    }
  });
  it('UFSC: área, só básica e as três ordens', () => {
    const r = filtrar(ufsc, { ...estadoInicial('ufsc'), area: chaveDe('Química Analítica'), basica: true });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((i) => i.tipo !== 'classico' && i.basica && i.areas.includes('Química Analítica'))).toBe(true);
    const n = filtrar(ufsc, estadoInicial('ufsc')).map((i) => i.disciplinas.length);
    expect(n).toEqual([...n].sort((a, b) => b - a));
    const anos = filtrar(ufsc, { ...estadoInicial('ufsc'), ordem: 'ano' }).map((i) => i.ano);
    expect(anos).toEqual([...anos].sort((a, b) => b - a));
    const az = filtrar(ufsc, { ...estadoInicial('ufsc'), ordem: 'az' }).map((i) => i.titulo);
    expect(az).toEqual([...az].sort((a, b) => a.localeCompare(b, 'pt-BR')));
  });
});

describe('endereço', () => {
  it('página limpa não tem query', () => {
    expect(escreverEndereco(estadoInicial())).toBe('');
    expect(lerEndereco('')).toEqual(estadoInicial());
  });
  it('vai e volta sem perder nada', () => {
    for (const s of [
      '?aba=trilhas&q=Skoog&modulo=10',
      '?aba=trilhas&ver=grade&prateleira=artigo&idioma=en',
      '?aba=ufsc&q=QMC+5305&ver=estante&area=quimica-analitica&basica=1&ordem=az',
      '?periodo=flogisto-e-quimica-pneumatica&texto=1',
    ]) expect(escreverEndereco(lerEndereco(s))).toBe(s);
  });
  it('módulo sozinho abre as trilhas e valor desconhecido é ignorado', () => {
    expect(lerEndereco('?modulo=10').aba).toBe('trilhas');
    expect(lerEndereco('?aba=xx&ver=yy&modulo=99&periodo=zz')).toEqual(estadoInicial());
  });
});
