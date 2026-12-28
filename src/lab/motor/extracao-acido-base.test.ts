import { describe, expect, it } from 'vitest';
import { BancadaExtracao, ETAPAS, PROTO } from './extracao-acido-base.svelte';

type Opc = { solvente?: 'acetato' | 'dcm'; bic?: number; hcl?: number; conc?: number; secante?: boolean; banho?: number; gelo?: boolean; vHcl?: number };
function rodar(o: Opc = {}) {
  const b = new BancadaExtracao(7);
  b.trocarModo('livre');
  b.tararBalanca(); b.definirMassa(3); b.guardarMistura();
  b.girarTorneira(0); b.dissolver(o.solvente ?? 'acetato');
  for (let i = 0; i < (o.bic ?? 2); i++) b.repetirPorcao('bic');
  b.setConcHcl(o.conc ?? 6);
  for (let i = 0; i < (o.hcl ?? 3); i++) b.repetirPorcao('hcl');
  b.porRolha(false); b.porRecipiente('erl'); b.girarTorneira(1); b.drenar(200);
  b.secar(o.secante ?? true); b.ajustarBanho(o.banho ?? 82); b.evaporar();
  if (o.gelo ?? true) { b.porNoGelo('bq1', true); b.porNoGelo('bq2', true); }
  b.verter('bq1', o.vHcl ?? 10); b.verter('bq2', 80);
  b.filtrar('bq1'); b.filtrar('bq2'); b.pesarProdutos();
  b.correrPlaca(); b.correrPlaca(); b.revelar();
  [0, 1, 2].forEach((i) => b.medirPf(i));
  return b;
}
const raia = (b: BancadaExtracao, r: number) => b.manchas.filter((m) => m.raia === r).length;

describe('Motor da extração ácido-base (3D)', () => {
  it('demonstração completa: recuperação > 80%, pureza > 95% e uma mancha por produto', () => {
    const b = new BancadaExtracao(2026);
    for (const p of b.roteiroDemonstracao()) p();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.erros).toEqual([]);
    for (const i of [0, 1, 2]) {
      expect(b.recuperacao(i)!).toBeGreaterThan(80);
      expect(b.recuperacao(i)!).toBeLessThan(100);
      expect(b.pureza(i)!).toBeGreaterThan(95);
      expect(b.pfs[i]!.puro - b.pfs[i]!.fim).toBeLessThan(2);
    }
    expect([1, 2].map((r) => raia(b, r))).toEqual([1, 1]);
    expect(raia(b, 0)).toBe(3);
  });
  it('com diclorometano também funciona, e o resíduo é halogenado', () => {
    const b = rodar({ solvente: 'dcm', banho: 50 });
    expect(b.pureza(0)!).toBeGreaterThan(95);
    expect(b.erros).toEqual([]);
    expect(b.destinoCerto('solvente')).toBe('halogenado');
  });
  it('HCl fraco deixa a amina no naftaleno: duas manchas e PF baixo', () => {
    const b = rodar({ conc: 1 });
    expect(raia(b, 3)).toBeGreaterThan(1);
    expect(b.pfs[2]!.fim).toBeLessThan(75);
  });
  it('sem NaHCO3 suficiente, o ácido contamina o naftaleno', () => {
    expect(rodar({ bic: 0, hcl: 3 }).pureza(2)!).toBeLessThan(60);
  });
  it('pular o secante, esquentar demais e filtrar sem gelo deixam marca nos dados', () => {
    const ok = rodar();
    expect(rodar({ secante: false }).pfs[2]!.fim).toBeLessThan(ok.pfs[2]!.fim - 1);
    expect(rodar({ banho: 98 }).recuperacao(2)!).toBeLessThan(ok.recuperacao(2)! - 10);
    expect(rodar({ gelo: false }).recuperacao(0)!).toBeLessThan(ok.recuperacao(0)! - 5);
  });
  it('pouco HCl no béquer 1 perde benzoato', () => {
    const b = rodar({ vHcl: 4.4 });
    expect(b.erros).toContain('phErrado');
    expect(b.recuperacao(0)!).toBeLessThan(80);
  });
  it('erros do funil: torneira aberta, CO2 preso, rolha, sem agitar e camada errada (recuperável)', () => {
    const b = new BancadaExtracao(3);
    b.tararBalanca(); b.definirMassa(3); b.guardarMistura();
    b.dissolver('acetato');
    expect(b.erros).toContain('torneiraAberta');
    b.prever('cima');
    b.juntarPorcao('bic');
    expect(b.pressao).toBeGreaterThan(1);
    b.agitar();
    expect(b.erros).toContain('semAlivio');
    b.porRolha(true); b.girarTorneira(1);
    expect(b.abertura).toBe(0);
    expect(b.erros).toContain('comRolha');
    b.porRolha(false); b.girarTorneira(1); b.drenar(40);
    expect(b.erros).toContain('camadaErrada');
    expect(b.abertura).toBe(0);
    const V = b.volumeFunil + b.frascos.bq1.Vaq + b.frascos.bq1.Vorg;
    b.devolverAoFunil('bq1');
    expect(b.volumeFunil).toBeCloseTo(V, 6);
    b.separar('bq1');
    expect(b.frascos.bq1.Vorg).toBeCloseTo(0, 6);
    b.juntarPorcao('bic'); b.girarTorneira(1);
    expect(b.erros).toContain('semAgitar');
  });
  it('com uma só camada, escoar esvazia o funil', () => {
    const b = new BancadaExtracao(3);
    b.trocarModo('livre');
    b.tararBalanca(); b.definirMassa(3); b.guardarMistura(); b.girarTorneira(0); b.dissolver('acetato');
    b.porRolha(false); b.porRecipiente('erl'); b.escoarAteALinha();
    expect(b.volumeFunil).toBe(0);
    expect(b.frascos.erl.Vorg).toBeGreaterThan(25);
  });
  it('ordem guiada e resíduo na pia', () => {
    const b = new BancadaExtracao(1);
    b.tararBalanca(); b.definirMassa(3); b.guardarMistura(); b.girarTorneira(0); b.dissolver('acetato');
    expect(b.juntarPorcao('hcl')).toBe(false);
    b.destinar('aguas', 'pia');
    expect(b.cumprida('residuos')).toBe(false);
    expect(PROTO.porcoes_hcl).toBe(3);
  });
});
