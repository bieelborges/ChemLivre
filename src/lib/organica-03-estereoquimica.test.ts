import { describe, it, expect } from 'vitest';
import dados from '../data/organica-03-estereoquimica.json';
import {
  ordenarPrioridadesCIP, ehEstereocentro, determinarRS, rotacaoEspecifica, rotacaoObservada,
  excessoEnantiomerico, misturaParaRotacao, classificarRelacao, ehMeso, maximoEstereoisomeros,
  ESTEREOISOMEROS_TARTARICO, exemploLigantes, compararCIP, type Vec3, type LiganteCIP,
} from './organica-03-estereoquimica';

/** Geometria: ligante 4 atrás (−z); 1, 2, 3 à frente em ângulos dados (graus, sentido anti-horário visto de +z). */
const dir = (ang: number): Vec3 => [Math.cos((ang * Math.PI) / 180), Math.sin((ang * Math.PI) / 180), 0.33];

describe('prioridades CIP', () => {
  it('ácido láctico: OH > CO₂H > CH₃ > H', () => {
    const l = exemploLigantes('lactico').ligantes;
    const { ordem } = ordenarPrioridadesCIP(l);
    expect(ordem.map((i) => l[i].rotulo)).toEqual(['OH', 'CO₂H', 'CH₃', 'H']);
  });
  it('–CH=O vence –CH₂OH e –CH₃ no 2-hidroxipropanal; carbonila = (O,O,H)', () => {
    const l = exemploLigantes('hidroxipropanal').ligantes;
    expect(ordenarPrioridadesCIP(l).ordem.map((i) => l[i].rotulo)).toEqual(['OH', 'CH=O', 'CH₃', 'H']);
    const CH2OH: LiganteCIP = { rotulo: 'CH₂OH', Z: 6, vizinhos: [8, 1, 1] };
    expect(compararCIP(l[1], CH2OH)).toBeGreaterThan(0);
  });
  it('–C≡CH vence –CH=CH₂ pela duplicação', () => {
    expect(compararCIP(dados.alquinos_alquenos.etinil, dados.alquinos_alquenos.vinil)).toBeGreaterThan(0);
  });
  it('halogênios por Z: Br > Cl > F > H', () => {
    const l = exemploLigantes('clorofluorobromo').ligantes;
    expect(ordenarPrioridadesCIP(l).ordem.map((i) => l[i].rotulo)).toEqual(['Br', 'Cl', 'F', 'H']);
  });
  it('2-butanol: etil vence metil', () => {
    const l = exemploLigantes('butanol').ligantes;
    expect(ordenarPrioridadesCIP(l).ordem.map((i) => l[i].rotulo)).toEqual(['OH', 'CH₂CH₃', 'CH₃', 'H']);
  });
  it('estereocentro só com quatro ligantes diferentes', () => {
    expect(ehEstereocentro(exemploLigantes('lactico').ligantes)).toBe(true);
    expect(ehEstereocentro(exemploLigantes('isopropanol').ligantes)).toBe(false);
    expect(ordenarPrioridadesCIP(exemploLigantes('isopropanol').ligantes).empate).toBe(true);
  });
});

describe('R/S pela geometria', () => {
  it('1→2→3 em sentido horário com o 4 atrás é R, anti-horário é S', () => {
    expect(determinarRS(dir(90), dir(-30), dir(210))).toBe('R');
    expect(determinarRS(dir(90), dir(210), dir(-30))).toBe('S');
  });
  it('trocar dois ligantes sempre inverte R ↔ S', () => {
    const [a, b, c] = [dir(10), dir(130), dir(250)];
    const r = determinarRS(a, b, c);
    for (const s of [determinarRS(b, a, c), determinarRS(a, c, b), determinarRS(c, b, a)]) expect(s).not.toBe(r);
  });
  it('a imagem especular (x → −x) inverte a configuração', () => {
    const esp = (v: Vec3): Vec3 => [-v[0], v[1], v[2]];
    const [a, b, c] = [dir(40), dir(160), dir(280)];
    expect(determinarRS(esp(a), esp(b), esp(c))).not.toBe(determinarRS(a, b, c));
  });
});

describe('rotação óptica', () => {
  it('Ex. 9.2 do McMurry: cocaína, 1,20 g em 7,50 mL, 5,00 cm → −1,3°', () => {
    const e = dados.exemplo_9_2_cocaina;
    const c = e.massa_g / e.volume_mL;
    expect(c).toBeCloseTo(0.16, 10);
    expect(rotacaoObservada(e.alfa_D_especifica, e.caminho_cm / 10, c)).toBeCloseTo(-1.28, 2);
    expect(Math.round(rotacaoObservada(-16, 0.5, 0.16) * 10) / 10).toBe(e.alfa_observada_graus);
  });
  it('rotação específica é o inverso da observada', () => {
    expect(rotacaoEspecifica(rotacaoObservada(66.47, 2, 0.1), 2, 0.1)).toBeCloseTo(66.47, 10);
  });
  it('enantiômeros da Tab. 9.1 têm rotações iguais e opostas', () => {
    const t = dados.rotacoes_especificas_tab_9_1.itens;
    expect(t.find((x) => x.id === 'lactico-mais')!.alfa_D).toBe(-t.find((x) => x.id === 'lactico-menos')!.alfa_D);
  });
  it('ee: +9,0 contra +12,0 dá 75% (87,5% e 12,5%)', () => {
    const r = excessoEnantiomerico(9, 12);
    expect(r.eePct).toBeCloseTo(75, 10);
    expect(r.fracaoMaiorPct).toBeCloseTo(87.5, 10);
    expect(r.fracaoMenorPct).toBeCloseTo(12.5, 10);
  });
  it('racêmica não gira; puro gira o valor total; ida e volta com ee', () => {
    expect(misturaParaRotacao(0.5, 12)).toBeCloseTo(0, 12);
    expect(misturaParaRotacao(1, 12)).toBe(12);
    expect(misturaParaRotacao(0, 12)).toBe(-12);
    expect(excessoEnantiomerico(misturaParaRotacao(0.875, 12), 12).eePct).toBeCloseTo(75, 10);
  });
});

describe('relações entre estereoisômeros', () => {
  it('treonina (Fig. 9.10): RR/SS e RS/SR enantiômeros; RR/RS diastereoisômeros', () => {
    expect(classificarRelacao(['R', 'R'], ['S', 'S'])).toBe('enantiomeros');
    expect(classificarRelacao(['R', 'S'], ['S', 'R'])).toBe('enantiomeros');
    expect(classificarRelacao(['R', 'R'], ['R', 'S'])).toBe('diastereoisomeros');
    expect(classificarRelacao(['S', 'R'], ['S', 'S'])).toBe('diastereoisomeros');
    expect(classificarRelacao(['R', 'R'], ['R', 'R'])).toBe('identicos');
  });
  it('tartárico: (R,S) e (S,R) são o mesmo composto meso', () => {
    expect(classificarRelacao(['R', 'S'], ['S', 'R'], true)).toBe('identicos');
    expect(classificarRelacao(['R', 'R'], ['S', 'S'], true)).toBe('enantiomeros');
    expect(classificarRelacao(['R', 'R'], ['R', 'S'], true)).toBe('diastereoisomeros');
    expect(ehMeso(['R', 'S'])).toBe(true);
    expect(ehMeso(['R', 'R'])).toBe(false);
  });
  it('2ⁿ no máximo; tartárico tem 3 (e não 4)', () => {
    expect(maximoEstereoisomeros(2)).toBe(4);
    expect(maximoEstereoisomeros(3)).toBe(8);
    expect(ESTEREOISOMEROS_TARTARICO).toBe(3);
  });
  it('Tab. 9.3: os enantiômeros têm as mesmas propriedades; o meso difere', () => {
    const [mais, menos, meso] = dados.acido_tartarico_tab_9_3.itens;
    expect(mais.pf_C).toBe(menos.pf_C);
    expect(mais.densidade_g_cm3).toBe(menos.densidade_g_cm3);
    expect(mais.solubilidade_g_100mL).toBe(menos.solubilidade_g_100mL);
    expect(mais.alfa_D).toBe(-menos.alfa_D);
    expect(meso.alfa_D).toBe(0);
    expect(meso.densidade_g_cm3).not.toBe(mais.densidade_g_cm3);
  });
});
