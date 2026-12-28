import { describe, expect, it } from 'vitest';
import { agrupar, GRUPOS_TRILHAS, SUBTITULOS } from './grupos-trilhas';

const textos = import.meta.glob<string>('../content/*/*.mdx', { query: '?raw', import: 'default', eager: true });
const numeros = (rota: string) =>
  Object.entries(textos).filter(([c]) => c.includes(`/${rota}/`)).map(([, t]) => Number(t.match(/^numero: (\d+)/m)![1])).sort((a, b) => a - b);

describe('grupos das trilhas', () => {
  it('todo módulo publicado está num grupo com nome, na ordem de estudo', () => {
    for (const rota of Object.keys(GRUPOS_TRILHAS)) {
      const n = numeros(rota);
      const grupos = agrupar(rota, n, (x) => x);
      expect(grupos.flatMap((g) => g.modulos)).toEqual(n);
      expect(grupos.map((g) => g.nome)).not.toContain('Outros módulos');
    }
  });
  it('trilha sem grupos vira uma fileira só e módulo novo não some', () => {
    expect(agrupar('organica', [1, 2], (x) => x)).toEqual([{ nome: '', modulos: [1, 2] }]);
    expect(agrupar('analitica', [9, 10], (x) => x).at(-1)).toEqual({ nome: 'Outros módulos', modulos: [10] });
  });
  it('toda trilha tem subtítulo', () => {
    const rotas = new Set(Object.keys(textos).map((c) => c.split('/')[2]));
    expect(Object.keys(SUBTITULOS).sort()).toEqual([...rotas].sort());
  });
});
