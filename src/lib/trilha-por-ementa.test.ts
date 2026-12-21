import { describe, expect, it } from 'vitest';
import { casar, extrairTopicos, montarTrilha, type ModuloIndexado } from './trilha-por-ementa';

const mod = (rota: string, id: string, numero: number, titulo: string, resumo = '', termos: string[] = []): ModuloIndexado => ({
  chave: `${rota}/${id}`, rota, id, numero, titulo, resumo, disponivel: true, termos,
});
const indice = [
  mod('organica', 'estereoquimica', 3, 'Estereoquímica e quiralidade', 'Enantiômeros e centros quirais'),
  mod('organica', 'sn', 4, 'SN1, SN2, E1 e E2', 'Substituição e eliminação'),
  mod('fisico-quimica', 'gases', 1, 'Gases reais', 'Van der Waals e fator de compressibilidade'),
  mod('inorganica', 'simetria', 5, 'Simetria molecular', 'Grupos pontuais', ['operação de simetria']),
];

describe('trilha por ementa', () => {
  it('extrai tópicos e ignora numeração, bibliografia e datas', () => {
    const t = extrairTopicos('Ementa\n1. Estereoquímica\n2) Gases reais; Bibliografia\n12/03 prova\n- Eliminação E2');
    expect(t).toEqual(['Estereoquímica', 'Gases reais', 'Eliminação E2']);
  });
  it('casa tópicos com módulos existentes, tolerando acento e plural', () => {
    const r = casar(['Estereoquimica dos compostos', 'Gases reais e compressibilidade', 'Cinética enzimática'], indice);
    expect(r[0].modulos[0].id).toBe('estereoquimica');
    expect(r[1].modulos[0].id).toBe('gases');
    expect(r[2].modulos).toEqual([]); // sem módulo: nada é inventado
  });
  it('não confunde mecânica com mecanismos', () => {
    const i = [mod('organica', 'm', 1, 'Mecanismos de reação')];
    expect(casar(['Mecânica quântica'], i)[0].modulos).toEqual([]);
  });
  it('usa os conceitos do módulo', () => {
    expect(casar(['Operações de simetria'], indice)[0].modulos[0].id).toBe('simetria');
  });
  it('monta a trilha sem repetir e na ordem do site', () => {
    const c = casar(['Gases reais', 'Estereoquímica', 'Quiralidade'], indice);
    const t = montarTrilha(c, ['quimica-geral', 'organica', 'fisico-quimica']);
    expect(t.map((m) => m.id)).toEqual(['estereoquimica', 'gases']);
  });
});
