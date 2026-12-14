// Roda a demonstração do motor da bancada I-1 ([Al(acac)3]) do início ao fim e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { BancadaAlAcac, ETAPAS, PH_99, SIM, TEORICO, V_EQ_mL, phSalDeAl } from './al-acac.svelte';

/** leva a bancada até "pronta para pingar a amônia" (com pHmetro calibrado e eletrodo na solução) */
function prepararParaBase(b: BancadaAlAcac, calibrar = true) {
  b.lerFichas();
  if (calibrar) b.calibrarPhmetro();
  b.tararBalanca();
  b.colherSal(3);
  b.transferirSal();
  b.adicionarAgua();
  b.ligarAgitacao(true);
  b.imergirEletrodo(true);
  b.prever('cai');
  b.ajustarHacac(0.5);
  b.juntarHacac();
  b.encherBureta();
}

describe('Motor da bancada [Al(acac)3] (3D)', () => {
  it('demonstração completa: salto com erro < 5%, rendimento dentro do esperado', () => {
    const b = new BancadaAlAcac(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(Math.abs(b.saltoMedido! - V_EQ_mL) / V_EQ_mL).toBeLessThan(0.05);
    expect(b.rendimentoPct!).toBeGreaterThan(75);
    expect(b.rendimentoPct!).toBeLessThan(81);
    expect(TEORICO.limitante).toBe('Al(NO₃)₃·9H₂O');
    expect(PH_99).toBeGreaterThan(3);
    expect(b.estrelas).toBe(3);
    expect(b.erros).toEqual([]);
    expect(b.testePureza).toBe(true);
    expect(SIM.rendimento_didatico).toBe(0.78);
  });
  it('previsão errada não avança; o Hacac não entra sem prever (modo guiado)', () => {
    const b = new BancadaAlAcac(1);
    b.prever('sobe');
    expect(b.cumprida('previsao')).toBe(false);
    expect(b.mensagem?.tipo).toBe('erro');
    const c = new BancadaAlAcac(1);
    c.tararBalanca(); c.colherSal(3); c.transferirSal(); c.adicionarAgua(); c.ligarAgitacao(true);
    c.juntarHacac();
    expect(c.vHacacAdic).toBeNull();
  });
  it('passo fora de ordem é recusado; base antes do Hacac também', () => {
    const b = new BancadaAlAcac(1);
    b.fazerPasso('base');
    expect(b.passosFeitos).toEqual([]);
    b.adicionarBase(1);
    expect(b.vBase).toBe(0);
  });
  it('sem tara não pesa; a massa pesada entra no limitante', () => {
    const b = new BancadaAlAcac(1);
    b.colherSal(1);
    expect(b.massaNaBalanca).toBe(0);
    b.tararBalanca(); b.colherSal(3.5); b.transferirSal();
    expect(b.salPesado).toBeCloseTo(3.5, 4);
    b.adicionarAgua(); b.ligarAgitacao(true); b.prever('cai'); b.ajustarHacac(0.5); b.juntarHacac();
    expect(b.teoricoReal.limitante).toBe('acetilacetona'); // 3,5 g de sal pedem mais Hacac que 2,5 mL
    expect(b.teoricoReal.teorico_g).toBeGreaterThan(TEORICO.teorico_g); // o Hacac limita o produto
  });
  it('pHmetro: sem calibrar desloca a leitura; fora da solução não lê', () => {
    const b = new BancadaAlAcac(1);
    b.tararBalanca(); b.colherSal(3); b.transferirSal();
    b.imergirEletrodo(true);
    expect(b.eletrodoImerso).toBe(false); // sem água, sem solução
    b.adicionarAgua();
    expect(phSalDeAl(TEORICO.nAl)).toBeGreaterThan(2); expect(phSalDeAl(TEORICO.nAl)).toBeLessThan(4);
    expect(b.phNoVisor).toBeNull();
    b.imergirEletrodo(true);
    const sem = b.phNoVisor!;
    b.calibrarPhmetro();
    expect(sem - b.phNoVisor!).toBeCloseTo(SIM.desvio_phmetro_sem_calibrar, 5);
  });
  it('passar de pH 8 pede para refazer; ácido demais impede o passo da base', () => {
    const b = new BancadaAlAcac(1);
    prepararParaBase(b);
    b.adicionarBase(5);
    b.fazerPasso('base');
    expect(b.passosFeitos).not.toContain('base');
    b.adicionarBase(8); // 13 mL: passou do salto
    b.fazerPasso('base');
    expect(b.passosFeitos).not.toContain('base');
    expect(b.erros).toContain('phAlto');
    b.refazerBase();
    expect(b.vBase).toBe(0);
    expect(b.erros).not.toContain('phAlto');
  });
  it('jorro perto do salto forma gel e derruba o rendimento; sem agitação ou bureta vazia recusa', () => {
    const b = new BancadaAlAcac(1);
    prepararParaBase(b);
    b.adicionarBase(9, true); // longe do salto: ainda sem gel
    expect(b.erros).not.toContain('gel');
    b.adicionarBase(2.5, true); // 11,5 mL (> 70% do salto) em jorro
    expect(b.erros).toContain('gel');
    const c = new BancadaAlAcac(1);
    prepararParaBase(c);
    c.ligarAgitacao(false);
    c.adicionarBase(1);
    expect(c.vBase).toBe(0);
    const e = new BancadaAlAcac(1);
    for (const passo of e.roteiroDemonstracao()) passo();
    const limpo = e.fatorDePerdas;
    b.passosFeitos = ['dissolver', 'hacac', 'base', 'resfriar', 'filtrar', 'lavar', 'secar'];
    expect(b.fatorDePerdas).toBeCloseTo(limpo * SIM.perda_gel_localizado, 6);
  });
  it('filtrar sem resfriar e secar quente demais são erros com perda', () => {
    const b = new BancadaAlAcac(1);
    prepararParaBase(b);
    b.adicionarBase(10);
    while (b.phReal < 7) b.adicionarBase(0.1);
    b.fazerPasso('base');
    b.filtrar();
    expect(b.erros).toContain('semResfriar');
    expect(b.passosFeitos).toContain('filtrar');
    b.lavar();
    b.secar(120);
    expect(b.erros).toContain('secagemQuente');
    expect(b.passosFeitos).toContain('secar');
    b.pesarProduto();
    expect(b.rendimentoPct!).toBeLessThan(70);
  });
  it('destino errado de resíduo não conclui a etapa final', () => {
    const b = new BancadaAlAcac(1);
    b.destinar('filtrado', 'pia');
    expect(b.cumprida('residuos')).toBe(false);
  });
  it('recristalização só no modo livre; sem capela vira erro', () => {
    const b = new BancadaAlAcac(1);
    b.massaProduto = 2;
    b.recristalizarProduto();
    expect(b.massaRecristalizada).toBeNull();
    b.trocarModo('livre');
    b.ligarCapela(true);
    b.recristalizarProduto();
    expect(b.massaRecristalizada).toBeCloseTo(1.7, 3);
    expect(b.erros).not.toContain('semCapela');
    b.ligarCapela(false);
    b.recristalizarProduto();
    expect(b.erros).toContain('semCapela');
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new BancadaAlAcac(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });
});
