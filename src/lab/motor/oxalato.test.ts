// Roda a demonstração do motor da bancada 2 do início ao fim.
import { describe, expect, it } from 'vitest';
import { ALVO_PESO, BancadaOxalato, ETAPAS, FICHAS, LIM, SIM, TEORICO } from './oxalato.svelte';

describe('Motor da bancada 2', () => {
  it('demonstração completa: R² > 0,99, erro < 5%, fórmula confere', () => {
    const b = new BancadaOxalato(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.padronizadoPorReta!.reta.r2).toBeGreaterThan(0.99);
    expect(b.erroPadronizacaoPct!).toBeLessThan(5);
    expect(b.formulaOk).toBe(true);
    const wReal = 0.571;
    expect(Math.abs(b.wOxalatoMedida! - wReal) / wReal).toBeLessThan(0.05);
    expect(b.rendimentoPct!).toBeGreaterThan(70);
    expect(b.rendimentoPct!).toBeLessThan(74);
    expect(TEORICO.limitante).toBe('KOH');
    expect(SIM.hidratacao_verdadeira).toBe(3);
    expect(b.estrelas).toBe(3);
  });
  it('sintese fora de ordem é recusada', () => {
    const b = new BancadaOxalato(1);
    b.fazerPasso('oxalico');
    expect(b.passosFeitos).toEqual([]);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('a frio não titula; sem rosa não há ponto final', () => {
    const b = new BancadaOxalato(1);
    b.iniciarTitulacao('padrao', 0.125);
    b.adicionar(5);
    expect(b.tit!.vol_mL).toBe(0);
    b.aquecer();
    b.adicionar(5);
    b.anotarPontoFinal();
    expect(b.padroes).toHaveLength(0);
    expect(b.rosa).toBe(false);
  });
  it('destino errado de resíduo não conclui a etapa final', () => {
    const b = new BancadaOxalato(1);
    b.lerFichas();
    b.destinar('acida', 'pia');
    expect(b.cumprida('seguranca')).toBe(false);
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new BancadaOxalato(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });

  // ---------- bancada física (3D) ----------
  const ferverEFiltrar = (b: BancadaOxalato) => {
    b.pesarReagente('KOH', ALVO_PESO.KOH); b.despejarNoBequer('KOH');
    b.pesarReagente('Al', ALVO_PESO.Al); b.despejarNoBequer('Al');
    b.moverBequer('chapa'); b.ligarChapa(true, 105); b.passarTempo(60);
  };
  it('a síntese só avança com o relógio: sem tempo a ferver o Al não dissolve', () => {
    const b = new BancadaOxalato(1);
    ferverEFiltrar(b);
    expect(b.bq.dissolvido).toBe(true);
    const c = new BancadaOxalato(1);
    c.pesarReagente('KOH', 3); c.despejarNoBequer('KOH'); c.pesarReagente('Al', 0.5); c.despejarNoBequer('Al');
    c.moverBequer('chapa'); c.ligarChapa(true, 105); c.passarTempo(10);
    c.filtrarQuente();
    expect(c.passosFeitos).toEqual([]);
    expect(c.mensagem?.tipo).toBe('erro');
  });
  it('erro: pesar muito Al muda o limitante e o teórico', () => {
    const b = new BancadaOxalato(1);
    b.pesarReagente('KOH', 1.0);
    expect(b.mensagem?.tipo).toBe('aviso');
    expect(b.teoricoReal.teorico_g).toBeLessThan(TEORICO.teorico_g);
  });
  it('erro: filtrar a frio perde produto; etanol quente também', () => {
    const b = new BancadaOxalato(1);
    ferverEFiltrar(b);
    b.ligarChapa(false); b.moverBequer('mesa'); b.passarTempo(120); // esfria
    expect(b.bq.T).toBeLessThan(LIM.T_filtrar_quente_C);
    b.filtrarQuente();
    expect(b.fatorProcesso).toBeLessThan(1);
    const c = new BancadaOxalato(1);
    ferverEFiltrar(c);
    c.filtrarQuente();
    c.pesarReagente('acido', ALVO_PESO.acido); c.despejarNoBequer('acido');
    c.adicionarEtanol(); // béquer ainda a ~100 °C
    expect(c.fatorProcesso).toBeLessThan(1);
  });
  it('erro: filtrar sem resfriar reduz o rendimento (e o ideal não)', () => {
    const feito = (gelo: number) => {
      const b = new BancadaOxalato(1);
      ferverEFiltrar(b);
      b.filtrarQuente();
      b.pesarReagente('acido', ALVO_PESO.acido); b.despejarNoBequer('acido');
      b.ligarChapa(false); b.moverBequer('mesa'); b.passarTempo(120);
      b.adicionarEtanol();
      b.moverBequer('gelo'); b.passarTempo(gelo);
      b.filtrarFinal(); b.secarAoAr(); b.pesarProduto();
      return b;
    };
    const bom = feito(70), mau = feito(8);
    expect(bom.fatorProcesso).toBe(1);
    expect(mau.rendimentoPct!).toBeLessThan(bom.rendimentoPct! - 10);
  });
  it('titular a frio dá falso ponto final; a quente descora lento só na 1ª gota', () => {
    const b = new BancadaOxalato(1);
    b.encherBureta();
    b.iniciarTitulacao('padrao', 0.125);
    b.adicionarAcidoErlenmeyer();
    b.adicionar(1);
    expect(b.tit!.vol_mL).toBe(1);
    expect(b.rosaFalso).toBe(true);
    b.anotarPontoFinal();
    expect(b.padroes).toHaveLength(0);
    expect(b.mensagem?.texto).toMatch(/Falso ponto final/);
    expect(b.tauDescorar_s).toBeGreaterThan(30);
    const q = new BancadaOxalato(1);
    q.encherBureta();
    q.iniciarTitulacao('padrao', 0.125);
    q.aquecer();
    expect(q.tauDescorar_s).toBe(6); // 1ª gota: sem Mn²⁺, demora
    q.adicionar(5);
    expect(q.tauDescorar_s).toBeLessThan(1); // depois o Mn²⁺ catalisa
  });
  it('erro: amostra antes de padronizar é recusada; bureta vazia e sem ácido também', () => {
    const b = new BancadaOxalato(1);
    b.iniciarTitulacao('amostra', 0.2);
    expect(b.tit).toBeNull();
    expect(b.mensagem?.tipo).toBe('erro');
    b.iniciarTitulacao('padrao', 0.125);
    b.adicionar(1);
    expect(b.mensagem?.texto).toMatch(/H₂SO₄/);
    b.adicionarAcidoErlenmeyer(); b.aquecer();
    b.adicionar(1);
    expect(b.mensagem?.texto).toMatch(/bureta está vazia/);
  });
  it('o Erlenmeyer esfria devagar fora da chapa e a bureta de 50 mL acaba', () => {
    const b = new BancadaOxalato(1);
    b.iniciarTitulacao('padrao', 0.125); b.aquecer(); b.encherBureta();
    b.moverErlenmeyer('bureta');
    b.passarTempo(5);
    expect(b.tit!.aquecido).toBe(true);
    b.passarTempo(1000);
    expect(b.tit!.aquecido).toBe(false);
    b.adicionar(60);
    expect(b.buretaRestante).toBe(0);
  });
  it('erro: estufa fria não seca; chapa e Erlenmeyer não dividem o lugar', () => {
    const b = new BancadaOxalato(1);
    b.iniciarSecagem(1.0);
    b.aquecerCiclo();
    expect(b.pesagens).toHaveLength(1);
    expect(b.mensagem?.tipo).toBe('erro');
    b.moverBequer('chapa');
    b.moverErlenmeyer('chapa');
    expect(b.erl.local).toBe('mesa');
  });
  it('as fichas só valem depois de abrir todas', () => {
    const b = new BancadaOxalato(1);
    for (const f of FICHAS.slice(0, -1)) b.abrirFicha(f);
    expect(b.fichasLidas).toBe(false);
    b.abrirFicha(FICHAS[FICHAS.length - 1]);
    expect(b.fichasLidas).toBe(true);
  });
});
