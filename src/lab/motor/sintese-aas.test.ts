// Roda a demonstração do motor da bancada O-2 (AAS) e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { BancadaAas, ETAPAS, TEORICO } from './sintese-aas.svelte';

/** caminho completo, com trocas opcionais em alguns passos */
function rodar(b: BancadaAas, o: { seco?: boolean; capela?: boolean; gotas?: number; banho?: number; gelo?: boolean; quente?: boolean; ferver?: boolean } = {}) {
  b.lerFichas();
  b.escolherErlenmeyer(o.seco ?? true);
  b.tararBalanca();
  b.definirMassa(3);
  b.transferirSa();
  if (o.capela ?? true) b.ligarCapela(true);
  b.ajustarAnidrido(5);
  b.medirAnidrido();
  if ((o.gotas ?? 5) > 0) b.juntarCatalisador(o.gotas ?? 5);
  b.ajustarBanho(o.banho ?? 55);
  b.aquecer();
  b.adicionarAgua();
  if (o.gelo ?? true) b.resfriar();
  b.filtrar();
  b.lavar(o.quente ?? false);
  b.recristalizarProduto(o.ferver ?? false);
  b.secar();
  b.pesarProduto();
  b.prever('padrao');
  b.testarFeCl3();
  b.medirPf();
}

describe('Motor da bancada AAS (3D)', () => {
  it('demonstração completa: FeCl3 negativo no recristalizado e PF perto de 136 °C', () => {
    const b = new BancadaAas(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.erros).toEqual([]);
    expect(b.fracoesTubos[2]).toBeLessThan(0.005);
    expect(b.tubos[0]).not.toBe(b.tubos[2]);
    expect(b.pf!.fim).toBeGreaterThan(135);
    expect(b.pf!.fim - b.pf!.inicio).toBeLessThan(2);
    expect(b.rendimentoPct!).toBeGreaterThan(55);
    expect(b.rendimentoPct!).toBeLessThan(80);
    expect(TEORICO.limitante).toBe('ácido salicílico');
  });

  it('Erlenmeyer molhado deixa o recristalizado violeta', () => {
    const b = new BancadaAas(1);
    rodar(b, { seco: false });
    expect(b.erros).toContain('molhado');
    expect(b.fracoesTubos[2]).toBeGreaterThan(0.005);
  });

  it('ferver em água hidrolisa: FeCl3 positivo e PF mais baixo', () => {
    const ok = new BancadaAas(1);
    rodar(ok);
    const b = new BancadaAas(1);
    rodar(b, { ferver: true });
    expect(b.erros).toContain('fervura');
    expect(b.fracoesTubos[2]).toBeGreaterThan(0.005);
    expect(b.pf!.fim).toBeLessThan(ok.pf!.fim);
  });

  it('sem catalisador, banho frio, sem gelo e lavagem quente viram erros e baixam o rendimento', () => {
    const ok = new BancadaAas(3);
    rodar(ok);
    for (const [o, id] of [[{ gotas: 0 }, 'semCatalisador'], [{ banho: 35 }, 'banhoFrio'], [{ gelo: false }, 'semResfriar'], [{ quente: true }, 'lavagemQuente'], [{ capela: false }, 'semCapela']] as const) {
      const b = new BancadaAas(3);
      rodar(b, o);
      expect(b.erros).toContain(id);
      expect(b.massaProduto).not.toBeNull();
      if (id !== 'semCapela') expect(b.rendimentoPct!).toBeLessThan(ok.rendimentoPct!);
    }
  });

  it('ATR com o braço erguido só dá ruído e não conclui a etapa', () => {
    const b = new BancadaAas(4);
    rodar(b);
    b.ajustarBraco(0);
    b.registrarIV();
    expect(b.espectroOk).toBe(false);
    expect(b.erros).toContain('semContato');
    b.ajustarBraco(1);
    b.registrarIV();
    expect(b.espectroOk).toBe(true);
  });

  it('fora de ordem não avança; resíduo na pia não conta', () => {
    const b = new BancadaAas(5);
    b.lerFichas();
    b.escolherErlenmeyer(true);
    b.tararBalanca();
    b.definirMassa(3);
    b.transferirSa();
    b.filtrar();
    expect(b.passosFeitos).toEqual([]);
    expect(b.mensagem?.tipo).toBe('erro');
    b.destinar('filtrado', 'pia');
    expect(b.cumprida('residuos')).toBe(false);
  });
});
