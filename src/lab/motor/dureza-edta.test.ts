// Roda a demonstração do motor da bancada A-3 do início ao fim e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { BancadaDureza, DUREZA_VERDADEIRA, ETAPAS, SIM } from './dureza-edta.svelte';

function ate(b: BancadaDureza, id: string) {
  for (const p of b.roteiroNarrado()) { if (p.id === id) return; p.executar(); }
}
/** leva o aluno até o erlenmeyer do padrão, com bureta pronta e agitação ligada */
function padraoPronto(b: BancadaDureza) {
  ate(b, 'padronizar');
  b.pipetarPadrao();
}
function titularAteFim(b: BancadaDureza) {
  for (let i = 0; i < 2000 && !b.fimVisivel; i++) b.adicionarEdta(0.05);
}

describe('Motor da bancada A-3 (3D)', () => {
  it('demonstração completa: c(EDTA) e dureza com erro < 3%, sem erros de bancada', () => {
    const b = new BancadaDureza(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(Math.abs(b.cEdta! - SIM.c_edta_real_mol_L) / SIM.c_edta_real_mol_L).toBeLessThan(0.01);
    expect(b.resultado!.erroPct).toBeLessThan(SIM.erro_aceitavel_pct);
    expect(b.resultado!.classe).toBe('muito dura');
    expect(b.erros).toEqual([]);
    expect(b.estrelas).toBe(3);
    expect(DUREZA_VERDADEIRA).toBeCloseTo(215.2, 0);
  });
  it('sem tampão: nunca fica azul e registra o erro', () => {
    const b = new BancadaDureza(1);
    padraoPronto(b);
    b.juntarMgEdta(); b.juntarEbt();
    for (let i = 0; i < 600; i++) b.adicionarEdta(0.05);
    expect(b.erros).toContain('semTampao');
    expect(b.fimVisivel).toBe(false);
    b.anotarPadronizacao();
    expect(b.cEdta).toBeNull();
    expect(b.mensagem?.tipo).toBe('aviso');
  });
  it('padrão sem Mg-EDTA: a cor arrasta, V sai pequeno e c(EDTA) sai grande', () => {
    const b = new BancadaDureza(1);
    padraoPronto(b);
    b.juntarTampao(); b.juntarEbt();
    for (let i = 0; i < 2000 && b.cor.azul < 0.5; i++) b.adicionarEdta(0.05);
    b.anotarPadronizacao();
    expect(b.erros).toContain('semMg');
    expect(b.cEdta!).toBeGreaterThan(SIM.c_edta_real_mol_L * 1.02);
  });
  it('tampão em excesso: indicador alaranjado, não deixa anotar', () => {
    const b = new BancadaDureza(1);
    padraoPronto(b);
    b.juntarTampao(); b.juntarTampao(true); b.juntarMgEdta(); b.juntarEbt();
    for (let i = 0; i < 600; i++) b.adicionarEdta(0.05);
    expect(b.erros).toContain('excessoTampao');
    expect(b.cor.rotulo).toBe('alaranjado');
    b.anotarPadronizacao();
    expect(b.cEdta).toBeNull();
    b.refazerFrasco();
    expect(b.aliquota).toBe(false);
  });
  it('passar do ponto final, bolha e paralaxe superestimam V', () => {
    const b = new BancadaDureza(1);
    ate(b, 'bureta');
    b.encherBureta(); // sem soltar o ar
    b.ligarAgitacao(true);
    b.pipetarPadrao(); b.juntarTampao(); b.juntarMgEdta(); b.juntarEbt();
    for (let i = 0; i < 420; i++) b.adicionarEdta(0.05);
    b.olharDe('baixo');
    b.anotarPadronizacao();
    expect(b.erros).toEqual(expect.arrayContaining(['bolha', 'paralaxe', 'passou']));
    expect(b.cEdta!).toBeLessThan(SIM.c_edta_real_mol_L);
  });
  it('dosar sem condições e anotar antes da cor', () => {
    const b = new BancadaDureza(1);
    b.adicionarEdta(1);
    expect(b.vBase).toBe(0);
    expect(b.mensagem?.tipo).toBe('erro');
    const c = new BancadaDureza(1);
    padraoPronto(c);
    c.juntarTampao(); c.juntarMgEdta(); c.juntarEbt();
    c.adicionarEdta(2);
    c.anotarPadronizacao();
    expect(c.cEdta).toBeNull();
  });
  it('previsão qualquer avança; pipetar a água só depois de padronizar', () => {
    const b = new BancadaDureza(1);
    b.pipetarAmostra();
    expect(b.aliquota).toBe(false);
    b.prever('mole');
    expect(b.cumprida('previsao')).toBe(true);
  });
  it('só dá para avolumar depois de dissolver e esfriar', () => {
    const b = new BancadaDureza(1);
    ate(b, 'padrao');
    b.avolumar();
    expect(b.balaoPronto).toBe(false);
    b.juntarHcl(); b.aquecer(true); b.avolumar();
    expect(b.balaoPronto).toBe(false);
    b.aquecer(false); b.avolumar();
    expect(b.balaoPronto).toBe(true);
  });
  it('titulação da amostra no ponto: dosar sem agitação é recusado', () => {
    const b = new BancadaDureza(1);
    ate(b, 'agitar');
    b.pipetarPadrao();
    b.juntarTampao(); b.juntarMgEdta(); b.juntarEbt();
    b.adicionarEdta(1);
    expect(b.vBase).toBe(0);
    expect(b.motivoSemBase).toMatch(/agitação/);
    void titularAteFim;
  });
});
