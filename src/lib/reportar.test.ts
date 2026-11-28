import { describe, expect, it } from 'vitest';
import { EMAIL_CONTATO, REPOSITORIO, montarRelato, relatoValido, urlDaIssue, urlDoEmail } from './reportar';

const r = { categoria: 'fonte' as const, texto: 'A página citada está errada: é a 152, não a 125.', pagina: 'https://exemplo.org/ChemLivre/equipamentos/' };

describe('relato de erro', () => {
  it('leva a página, a categoria e o texto, sem dado pessoal', () => {
    const { titulo, corpo } = montarRelato(r);
    expect(titulo).toBe('[Fonte] /ChemLivre/equipamentos/');
    expect(corpo).toContain(r.pagina);
    expect(corpo).toContain('Fonte ou referência');
    expect(corpo).toContain('é a 152');
  });
  it('monta a issue do GitHub com a codificação certa', () => {
    const u = urlDaIssue({ ...r, texto: 'ε & "aspas" # linha\nnova' });
    expect(u.startsWith(`${REPOSITORIO}/issues/new?title=`)).toBe(true);
    expect(u).not.toContain('\n');
    const corpo = new URL(u).searchParams.get('body')!;
    expect(corpo).toContain('ε & "aspas" # linha\nnova');
  });
  it('monta o e-mail para o endereço de contato', () => {
    const u = urlDoEmail(r);
    expect(u.startsWith(`mailto:${EMAIL_CONTATO}?subject=`)).toBe(true);
    expect(decodeURIComponent(u)).toContain('Chem Livre [Fonte]');
  });
  it('corta textos enormes para a URL não estourar', () => {
    const grande = urlDaIssue({ ...r, texto: 'x'.repeat(20000) });
    expect(grande.length).toBeLessThan(8000);
  });
  it('só aceita relato com texto de verdade', () => {
    expect(relatoValido('   ')).toBe(false);
    expect(relatoValido('curto')).toBe(false);
    expect(relatoValido('A constante está errada.')).toBe(true);
  });
});
