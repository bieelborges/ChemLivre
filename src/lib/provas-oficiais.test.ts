// Confere as provas oficiais: crédito, link, gabarito definitivo, anulada fora do treino, adaptada com aviso e texto que vira HTML sem sobras.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { PROVAS, alternativasDe, linkDaProva, linkDoGabarito, questoesDaProva, type Transcricao } from './provas-oficiais';
import { linhaDeProva, textoDeProva } from './texto-prova';

const PASTA = 'src/content/provas-oficiais';
const T = new Map(readdirSync(PASTA).map((f) => JSON.parse(readFileSync(`${PASTA}/${f}`, 'utf8')) as Transcricao).map((t) => [t.prova, t]));
const todas = PROVAS.flatMap((p) => questoesDaProva(p.id, T));
const nome = (q: { prova: string; numero: number }) => `${q.prova}#${q.numero}`;
const visiveis = todas.filter((q) => !q.espera);

describe('texto da prova', () => {
  it('desenha índice, fórmula, tabela, lista e dinheiro', () => {
    expect(linhaDeProva('SO_{4}^{2−} e H_{2}O_{(l)}')).toBe('SO<sub>4</sub><sup>2−</sup> e H<sub>2</sub>O<sub>(l)</sub>');
    expect(linhaDeProva('custa R$ 2,00 e R$ 3,00')).toBe('custa R$ 2,00 e R$ 3,00');
    expect(linhaDeProva('a < b')).toBe('a &lt; b');
    expect(linhaDeProva('$x^2$')).toContain('katex');
    expect(textoDeProva('| A | B\n| 1 |\n• um\n• dois\nfim')).toMatch(/<table>.*<td><\/td>.*<ul><li>um<\/li><li>dois<\/li><\/ul><p>fim<\/p>/);
  });
});

describe('provas oficiais', () => {
  it('tem as 39 provas e as 1.580 questões', () => {
    expect(PROVAS).toHaveLength(39);
    expect([...T.keys()].sort()).toEqual(PROVAS.map((p) => p.id).sort());
    expect(todas).toHaveLength(1580);
    expect(new Set(todas.map(nome)).size).toBe(1580);
  });
  it('toda prova tem crédito completo e links oficiais', () => {
    for (const p of PROVAS) {
      expect(p.banca && p.prova && p.ano && p.cargo, p.id).toBeTruthy();
      expect(linkDaProva(p), p.id).toMatch(/^https?:\/\//);
      expect(linkDoGabarito(p), p.id).toMatch(/^https?:\/\//);
    }
  });
  it('só a anulada fica sem gabarito, e o gabarito é uma das alternativas', () => {
    const ruins = todas.filter((q) => (q.situacao === 'anulada' ? q.gabarito !== null : q.espera !== 'copia' && !alternativasDe(q).some((a) => a.letra === q.gabarito)));
    expect(ruins.map(nome)).toEqual([]);
  });
  it('questão com figura ainda não desenhada não aparece', () => {
    const ruins = visiveis.filter((q) => [q.apoio, q.enunciado, ...q.alternativas.map((a) => a.texto)].some((t) => t.includes('[figura]')));
    expect(ruins.map(nome)).toEqual([]);
  });
  it('questão visível tem enunciado e alternativas preenchidos', () => {
    expect(visiveis.filter((q) => !q.enunciado.trim() || alternativasDe(q).some((a) => !a.texto.trim())).map(nome)).toEqual([]);
  });
  it('adaptação e nota dizem o que mudou e apontam para questão ou texto que existe', () => {
    for (const t of T.values())
      for (const [mapa, minimo] of [[t.adaptacoes, 30], [t.notas, 10], [t.figurasPendentes, 3]] as const)
        for (const [alvo, texto] of Object.entries(mapa ?? {})) {
          expect(texto.trim().length, `${t.prova} ${alvo}`).toBeGreaterThan(minimo);
          expect(alvo in t.textos || t.questoes.some((q) => String(q.numero) === alvo), `${t.prova} ${alvo}`).toBe(true);
        }
  });
  it('a justificativa da banca aprova a mesma alternativa do gabarito', () => {
    const ruins = todas.filter((q) => q.comentarios && Object.keys(q.comentarios).filter((l) => /^(corret|cert)/i.test(q.comentarios![l])).join() !== q.gabarito);
    expect(ruins.map(nome)).toEqual([]);
  });
  it('nenhuma questão da mesma prova saiu repetida', () => {
    for (const p of PROVAS) {
      const textos = questoesDaProva(p.id, T).map((q) => q.enunciado + JSON.stringify(q.alternativas));
      expect(textos.length - new Set(textos).size, p.id).toBe(0);
    }
  });
  it('o texto vira HTML sem erro de fórmula nem marca sobrando', () => {
    const ruins: string[] = [];
    for (const q of visiveis)
      for (const t of [q.apoio, q.enunciado, ...q.alternativas.map((a) => a.texto), ...Object.values(q.comentarios ?? {})]) {
        const semFormula = textoDeProva(t).replace(/<span class="katex[\s\S]*?<\/math><\/span>/g, '');
        const m = /katex-error/.exec(textoDeProva(t)) ?? /[_^]\{|\\[a-z]+/.exec(semFormula.replace(/<annotation[\s\S]*?<\/annotation>/g, ''));
        if (m) ruins.push(`${nome(q)}: ${m[0]} … ${t.slice(0, 60)}`);
      }
    expect(ruins).toEqual([]);
  });
});
