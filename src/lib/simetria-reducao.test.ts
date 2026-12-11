// ============================================================
// simetria-reducao.test.ts — confere a fórmula de redução contra os exemplos TRABALHADOS no livro.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), seção 4.4.2 (p. 101–110).
// Página impressa = PDF − 15. As tabelas de caracteres vêm de src/data/simetria.json (Apêndice C).
// Controle plantado: esquecer o tamanho das classes (erro avisado na p. 106) e um Γ inventado têm de REPROVAR.
// ============================================================
import { describe, expect, it } from 'vitest';
import { tabelaDe } from './simetria';
import {
  EXEMPLOS_DE_REDUCAO,
  atividade,
  classificarMovimentos,
  contaDaReducao,
  reduzir,
  reduzirSemPeso,
  somaDasDimensoes,
  tabelaDoExemplo,
  textoDaSoma,
} from './simetria-reducao';

const tab = (g: string) => {
  const t = tabelaDe(g);
  if (!t) throw new Error(`${g} não está no JSON`);
  return t;
};

describe('reduzir: os exemplos do livro', () => {
  it('H₂O, todos os movimentos (C2v, Γ = 9 −1 3 1) → 3A1 + A2 + 3B1 + 2B2 (p. 102–103)', () => {
    expect(textoDaSoma(reduzir(tab('C2v'), [9, -1, 3, 1]))).toBe('3A1 + A2 + 3B1 + 2B2');
  });
  it('H₂O: a conta de n(A1) parcela por parcela é 1/4 [9 − 1 + 3 + 1] = 3 (p. 103)', () => {
    const c = contaDaReducao(tab('C2v'), [9, -1, 3, 1], 'A1');
    expect(c.parcelas.map((p) => p.produto)).toEqual([9, -1, 3, 1]);
    expect(c.soma).toBe(12);
    expect(c.h).toBe(4);
    expect(c.n).toBe(3);
  });
  it('H₂O: translação A1 + B1 + B2, rotação A2 + B1 + B2, vibração 2A1 + B1 (p. 103, Tabela 4.11)', () => {
    const t = tab('C2v');
    const m = classificarMovimentos(t, reduzir(t, [9, -1, 3, 1]), 'todos-os-movimentos');
    expect(textoDaSoma(m.translacao)).toBe('A1 + B1 + B2');
    expect(textoDaSoma(m.rotacao)).toBe('A2 + B1 + B2');
    expect(textoDaSoma(m.vibracao)).toBe('2A1 + B1');
  });
  it('H₂O: as três vibrações (2A1 + B1) são ativas no IV (p. 103, Tabela 4.12; regra na p. 107)', () => {
    const t = tab('C2v');
    expect(atividade(t, 'A1').iv).toBe(true);
    expect(atividade(t, 'B1').iv).toBe(true);
    expect(atividade(t, 'A2').iv).toBe(false); // A2 só tem Rz e xy
  });
  it('XeF₄ (D4h, Γ = 15 1 −1 −3 −1 −3 −1 5 3 1) → A1g + A2g + B1g + B2g + Eg + 2A2u + B2u + 3Eu (p. 104)', () => {
    expect(textoDaSoma(reduzir(tab('D4h'), [15, 1, -1, -3, -1, -3, -1, 5, 3, 1]))).toBe('A1g + A2g + B1g + B2g + Eg + 2A2u + B2u + 3Eu');
  });
  it('XeF₄: vibrações A1g + B1g + B2g + A2u + B2u + 2Eu (p. 106, Tabela 4.13)', () => {
    const t = tab('D4h');
    const m = classificarMovimentos(t, reduzir(t, [15, 1, -1, -3, -1, -3, -1, 5, 3, 1]), 'todos-os-movimentos');
    expect(textoDaSoma(m.vibracao)).toBe('A1g + B1g + B2g + A2u + B2u + 2Eu');
  });
  it('C2h, Γ = 4 0 2 2 → 2Ag + Bg + Bu (Exemplo 4.5, p. 106)', () => {
    expect(textoDaSoma(reduzir(tab('C2h'), [4, 0, 2, 2]))).toBe('2Ag + Bg + Bu');
  });
  it('C3v, Γ = 6 3 −2 → A1 + 3A2 + E (Exemplo 4.5, p. 106), com g = 2 e 3 nas classes', () => {
    expect(textoDaSoma(reduzir(tab('C3v'), [6, 3, -2]))).toBe('A1 + 3A2 + E');
  });
  it('cis-ML₂(CO)₂ (C2v, Γ = 2 0 2 0) → A1 + B1, as duas ativas no IV (p. 108)', () => {
    const t = tab('C2v');
    expect(textoDaSoma(reduzir(t, [2, 0, 2, 0]))).toBe('A1 + B1');
    expect(atividade(t, 'A1').funcoesIV).toEqual(['z']);
    expect(atividade(t, 'B1').funcoesIV).toEqual(['x']);
  });
  it('trans-ML₂(CO)₂ (D2h, Γ = 2 0 0 2 0 2 2 0) → Ag + B3u; Ag inativa e B3u ativa no IV (p. 108–109)', () => {
    const t = tab('D2h');
    expect(textoDaSoma(reduzir(t, [2, 0, 0, 2, 0, 2, 2, 0]))).toBe('Ag + B3u');
    expect(atividade(t, 'Ag').iv).toBe(false);
    expect(atividade(t, 'B3u').iv).toBe(true);
  });
  it('fac-Mo(CO)₃L₃ (C3v, Γ = 3 0 1) → A1 + E, as duas ativas no IV (Exemplo 4.6, p. 109)', () => {
    const t = tab('C3v');
    expect(textoDaSoma(reduzir(t, [3, 0, 1]))).toBe('A1 + E');
    expect(atividade(t, 'A1').iv && atividade(t, 'E').iv).toBe(true);
  });
  it('XeO₄ (Td, Γ = 4 1 0 0 2) → A1 + T2, as duas ativas no Raman (Exemplo 4.7, p. 110)', () => {
    const t = tab('Td');
    expect(textoDaSoma(reduzir(t, [4, 1, 0, 0, 2]))).toBe('A1 + T2');
    expect(atividade(t, 'A1').raman).toBe(true);
    expect(atividade(t, 'T2').raman).toBe(true);
    expect(atividade(t, 'T2').funcoesRaman).toEqual(['(xy, xz, yz)']);
  });
});

describe('os exemplos da tela batem com a resposta impressa', () => {
  for (const e of EXEMPLOS_DE_REDUCAO) {
    it(`${e.formula} (${e.grupo}) → ${e.respostaDoLivro} (${e.fonte})`, () => {
      const t = tabelaDoExemplo(e);
      const partes = reduzir(t, e.gama);
      expect(textoDaSoma(partes)).toBe(e.respostaDoLivro);
      // conferência de bolso: Σ n·dimensão = χ(E), o número de vetores da base
      expect(somaDasDimensoes(t, partes)).toBe(e.gama[0]);
      expect(e.fonte).toMatch(/p\. \d+/);
    });
  }
});

describe('controle plantado: o erro tem de aparecer', () => {
  it('esquecer o g das classes no C3v (Γ = 6 3 −2) dá número fracionário (aviso da p. 106; nota VIII, p. 102)', () => {
    const errado = reduzirSemPeso(tab('C3v'), [6, 3, -2]);
    expect(errado.some((p) => !Number.isInteger(p.n))).toBe(true);
    expect(textoDaSoma(errado)).not.toBe('A1 + 3A2 + E');
  });
  it('um Γ inventado (C2v, 9 −1 3 2) não é soma de irredutíveis: a redução reprova', () => {
    expect(() => reduzir(tab('C2v'), [9, -1, 3, 2])).toThrow(/não é inteiro/);
  });
  it('trocar o plano da água (B1 ↔ B2) muda a resposta: a convenção de eixos importa (p. 92, nota VI)', () => {
    expect(textoDaSoma(reduzir(tab('C2v'), [9, -1, 1, 3]))).not.toBe('3A1 + A2 + 3B1 + 2B2');
  });
  it('Γ com número errado de classes é recusado', () => {
    expect(() => reduzir(tab('C3v'), [3, 0])).toThrow();
  });
});
