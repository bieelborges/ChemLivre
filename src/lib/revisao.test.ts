// Testa os estados de revisão e confere os arquivos de dados: todo `revisao` é válido e todo dado tem fonte
// (no próprio item ou num item "pai"). É a "conferência automática" que vale mais que a opinião de uma IA.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ESTADOS_DE_REVISAO, estadoDoConjunto } from './revisao';

describe('estadoDoConjunto', () => {
  it('é o estado do item menos revisado', () => {
    expect(estadoDoConjunto(['autor', 'ia', 'comunidade'])).toBe('ia');
    expect(estadoDoConjunto(['autor', 'comunidade'])).toBe('comunidade');
    expect(estadoDoConjunto(['autor'])).toBe('autor');
    expect(estadoDoConjunto([])).toBe('ia');
  });
});

function arquivosJson(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivosJson(p) : p.endsWith('.json') ? [p] : [];
  });
}
// Uma fonte pode vir como `fonte`, `fontes`, `_fonte`, `fonte_raios`..., como `url` (link oficial) ou como marca explícita de
// pendência (`a_conferir`, [PENDENTE_FONTE]). Vale se estiver no item, num item acima (herdada) ou num item abaixo (ex.: `crc.fonte`).
const ehChaveDeFonte = (k: string) => /^_?fontes?($|_)/.test(k) || k === 'url' || k === 'a_conferir';
function temFonte(no: unknown): boolean {
  if (Array.isArray(no)) return no.some(temFonte);
  if (typeof no === 'string') return no.includes('[PENDENTE_FONTE]');
  if (typeof no !== 'object' || no === null) return false;
  return Object.entries(no as Record<string, unknown>).some(([k, v]) => {
    if (ehChaveDeFonte(k)) return typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) ? v.length > 0 : v != null;
    return typeof v === 'object' && temFonte(v);
  });
}

function percorrer(no: unknown, caminho: string, herdaFonte: boolean, falhas: string[]) {
  if (Array.isArray(no)) return no.forEach((v, i) => percorrer(v, `${caminho}[${i}]`, herdaFonte, falhas));
  if (typeof no !== 'object' || no === null) return;
  const o = no as Record<string, unknown>;
  const fonteAqui = herdaFonte || Object.keys(o).some((k) => ehChaveDeFonte(k) && o[k] != null && o[k] !== '');
  if ('revisado' in o) falhas.push(`${caminho}: usa o campo antigo 'revisado' (troque por 'revisao')`);
  if ('revisao' in o) {
    if (!(ESTADOS_DE_REVISAO as readonly string[]).includes(String(o.revisao))) falhas.push(`${caminho}: estado '${String(o.revisao)}' inválido`);
    if (!fonteAqui && !temFonte(o)) falhas.push(`${caminho}: dado sem fonte (nem marca de pendência)`);
  }
  for (const [k, v] of Object.entries(o)) percorrer(v, `${caminho}/${k}`, fonteAqui, falhas);
}

describe('o próprio teste de fontes (controles plantados)', () => {
  const rodar = (o: unknown) => { const f: string[] = []; percorrer(o, '', false, f); return f; };
  it('reprova dado sem fonte', () => expect(rodar({ x: { valor: 1, revisao: 'ia' } })).toHaveLength(1));
  it('reprova estado inválido', () => expect(rodar({ x: { fonte: 'livro', revisao: 'talvez' } })).toHaveLength(1));
  it('reprova o campo antigo', () => expect(rodar({ x: { fonte: 'livro', revisado: true } })).toHaveLength(1));
  it('aceita fonte no item, acima, abaixo ou marca de pendência', () => {
    expect(rodar({ x: { fonte: 'livro', revisao: 'ia' } })).toEqual([]);
    expect(rodar({ fonte_geral: 'livro', x: { revisao: 'ia' } })).toEqual([]);
    expect(rodar({ x: { revisao: 'ia', crc: { fonte: 'livro' } } })).toEqual([]);
    expect(rodar({ x: { revisao: 'ia', a_conferir: 'falta a solubilidade' } })).toEqual([]);
  });
});

describe('arquivos de dados (src/data e src/content/questoes)', () => {
  for (const arquivo of [...arquivosJson('src/data'), ...arquivosJson('src/content/questoes')]) {
    it(`${arquivo}: estados válidos e dados com fonte`, () => {
      const falhas: string[] = [];
      percorrer(JSON.parse(readFileSync(arquivo, 'utf8')), '', false, falhas);
      expect(falhas).toEqual([]);
    });
  }
});
