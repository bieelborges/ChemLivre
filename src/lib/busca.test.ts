import { describe, expect, it } from 'vitest';
import { criarBusca, criarSugestoes, distancia, limpar, variantes, type ItemBusca } from './busca';

const itens: ItemBusca[] = [
  { t: 'modulo', n: 'CLAE, eletroforese e técnicas hifenadas', c: 'Instrumental · Módulo 11', u: '/a/' },
  { t: 'equipamento', n: 'Cromatógrafo a líquido', c: 'Cromatografia líquida (CLAE)', u: '/b/' },
  { t: 'bancada', n: 'Síntese da aspirina', c: 'Orgânica', u: '/c/', x: 'ácido acetilsalicílico' },
  { t: 'conceito', n: 'Produto de solubilidade (Kps)', c: 'Analítica', u: '/d/#kps' },
  { t: 'conceito', n: 'Centro estereogênico', c: 'Orgânica', u: '/e/' },
  { t: 'cena', n: 'R ou S: ordenar os grupos', c: 'Estereoquímica', u: '/e/#cip' },
  { t: 'equipamento', n: 'Espectrômetro de absorção atômica', c: 'FAAS', u: '/f/' },
  { t: 'obra', n: 'Química orgânica', c: 'McMurry, J.', u: '/g/' },
];
const buscar = criarBusca(itens);
const urls = (q: string) => buscar(q).flatMap((g) => g.itens.map((i) => i.u));

describe('busca do site', () => {
  it('ignora acento, maiúscula e índice', () => {
    expect(limpar('  Água: CO₂ ')).toBe('agua co2');
    expect(urls('ESTEREOGENICO')).toEqual(['/e/']);
  });
  it('entende sinônimos nos dois sentidos', () => {
    expect(urls('HPLC')).toEqual(expect.arrayContaining(['/a/', '/b/']));
    expect(urls('ácido acetilsalicílico')).toContain('/c/');
    expect(urls('Kps')[0]).toBe('/d/#kps');
    expect(urls('aas')).toEqual(expect.arrayContaining(['/c/', '/f/']));
  });
  it('troca o sinônimo só em palavra inteira', () => {
    expect(variantes('molar')).toEqual(['molar']);
    expect(variantes('curva hplc')).toContain('curva clae');
  });
  it('aceita erros pequenos quando nada combina exatamente', () => {
    expect(distancia('solubildiade', 'solubilidade', 2)).toBe(1);
    expect(urls('solubildiade')).toContain('/d/#kps');
    expect(urls('esterogenico')).toContain('/e/');
    expect(urls('mcmury')).toContain('/g/');
  });
  it('exige todas as palavras e ignora as de ligação', () => {
    expect(urls('síntese de aspirina')).toEqual(['/c/']);
    expect(urls('aspirina xyzw')).toEqual([]);
    expect(buscar(' de ')).toEqual([]);
  });
  it('agrupa por tipo, com o melhor tipo primeiro', () => {
    expect(buscar('estereoquimica')[0].tipo).toBe('cena');
    expect(buscar('química orgânica')[0]).toMatchObject({ tipo: 'obra', nome: 'Biblioteca' });
  });
  it('sugere como completar, com o que já foi procurado no aparelho primeiro', () => {
    const sugerir = criarSugestoes(itens);
    expect(sugerir('solu')).toContain('Solubilidade');
    expect(sugerir('hp')).toEqual(['HPLC']);
    expect(sugerir('cromatografia').slice().sort()).toEqual(['Cromatografia gasosa', 'Cromatografia líquida']);
    expect(sugerir('cromatografia', { 'cromatografia gasosa': 2 })[0]).toBe('Cromatografia gasosa');
    expect(sugerir('Kps')).toEqual([]);
    expect(sugerir('')).toEqual([]);
  });
});
