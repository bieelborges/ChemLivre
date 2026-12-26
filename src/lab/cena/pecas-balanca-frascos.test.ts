import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import dados from '../../data/lab/pecas-balanca-frascos.json';
import { alvoResiduo, arredondar4, ehGHS, formatarLeitura, leituraInstavel, quebrarLinhas, subscritos, TIPOS_RESIDUO } from './pecasLogica';

// canvas falso: o ambiente é node (sem DOM/WebGL); só a geometria importa aqui
beforeAll(() => {
  const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? (t: string) => ({ width: t.length * 10 }) : () => undefined), set: () => true });
  (globalThis as unknown as { document: unknown }).document = {
    createElement: () => ({ width: 0, height: 0, getContext: () => ctx }),
  };
});

const tamanho = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
const perto = (v: number, esperado: number) => expect(Math.abs(v - esperado) / esperado).toBeLessThan(0.05);

describe('display da balança (lógica pura)', () => {
  it('arredonda a 0,0001 g, sem "-0"', () => {
    expect(arredondar4(0.48214)).toBe(0.4821);
    expect(arredondar4(0.48216)).toBe(0.4822);
    expect(arredondar4(0.00005)).toBe(0.0001);
    expect(arredondar4(-0.00001)).toBe(0);
    expect(Object.is(arredondar4(-0.00001), -0)).toBe(false);
  });
  it('formata com vírgula, 4 casas e unidade', () => {
    expect(formatarLeitura(0.4821)).toBe('0,4821 g');
    expect(formatarLeitura(12.3)).toBe('12,3000 g');
    expect(formatarLeitura(null)).toBe('0,0000 g');
    expect(formatarLeitura(-0.0003)).toBe('-0,0003 g');
  });
  it('leitura instável oscila pouco e continua em 4 casas', () => {
    const m = 1.2345;
    for (let k = 0; k < 30; k++) {
      const v = leituraInstavel(m, k);
      expect(Math.abs(v - m)).toBeLessThanOrEqual(0.00041);
      expect(formatarLeitura(v)).toMatch(/^\d+,\d{4} g$/);
    }
    expect(new Set(Array.from({ length: 30 }, (_, k) => leituraInstavel(m, k))).size).toBeGreaterThan(3);
  });
});

describe('textos do rótulo', () => {
  it('subscritos só em índices de fórmula', () => {
    expect(subscritos('CuSO4·5H2O')).toBe('CuSO₄·5H₂O');
    expect(subscritos('Co(C5H7O2)3')).toBe('Co(C₅H₇O₂)₃');
    expect(subscritos('K3[Al(C2O4)3]')).toBe('K₃[Al(C₂O₄)₃]');
  });
  it('códigos GHS e alvos de resíduo', () => {
    expect(ehGHS('GHS05')).toBe(true);
    expect(ehGHS('GHS10')).toBe(false);
    expect(alvoResiduo('metais pesados')).toBe('residuo-metais pesados');
    expect(TIPOS_RESIDUO).toHaveLength(5);
    expect(quebrarLinhas('orgânico não halogenado', 12)).toEqual(['orgânico não', 'halogenado']);
  });
});

describe('JSON de medidas', () => {
  const ramos: [string, Record<string, unknown>][] = [];
  const coletar = (o: Record<string, unknown>, nome: string) => {
    if ('fonte' in o) ramos.push([nome, o]);
    else for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') coletar(v as Record<string, unknown>, k);
  };
  coletar(dados as unknown as Record<string, unknown>, 'raiz');
  it('toda peça tem fonte, revisão ia e declara proporção aproximada quando a fonte diz isso', () => {
    expect(ramos.length).toBeGreaterThanOrEqual(7);
    for (const [nome, r] of ramos) {
      expect(String(r.fonte).length, nome).toBeGreaterThan(10);
      expect(r.revisao, nome).toBe('ia');
      if (/proporção aproximada|catálogo/.test(String(r.fonte))) expect(r.proporcao_aproximada, nome).toBe(true);
    }
  });
});

describe('peças 3D contra o JSON (±5%)', () => {
  it('balança', async () => {
    const { balancaAnalitica } = await import('./balanca');
    const b = balancaAnalitica(dados.balanca);
    const s = tamanho(b.grupo);
    perto(s.y, dados.balanca.altura_cm);
    perto(s.x, dados.balanca.largura_cm);
    perto(s.z, dados.balanca.profundidade_cm);
    expect(Object.keys(b.alvos).sort()).toEqual(['balanca', 'display', 'porta', 'prato', 'tara']);
    expect(b.pratoPos.y).toBeCloseTo(dados.balanca.prato_altura_cm);
    const x0 = b.alvos.porta.position.z;
    b.setPorta(true);
    for (let i = 0; i < 60; i++) b.atualizar!(0.05);
    expect(b.alvos.porta.position.z).toBeLessThan(x0 - 8);
    b.setPorta(false);
    for (let i = 0; i < 60; i++) b.atualizar!(0.05);
    expect(b.alvos.porta.position.z).toBeCloseTo(x0);
    b.setMassa(0.48214);
    b.setEstavel(false);
    b.atualizar!(0.2);
  });

  it.each([
    ['sólido', dados.frascos.solido],
    ['líquido', dados.frascos.liquido],
    ['conta-gotas', dados.frascos.conta_gotas],
  ] as const)('frasco %s', async (forma, m) => {
    const { frascoReagente } = await import('./frascoReagente');
    const f = frascoReagente({
      formaFrasco: forma,
      altura_mm: m.altura_mm,
      diametro_mm: m.diametro_mm,
      rotulo: { nome: 'Sulfato de cobre(II) pentaidratado', formula: 'CuSO4·5H2O', pictogramas: ['GHS05', 'GHS07', 'GHS09', 'GHS06', 'GHS02', 'GHS03', 'GHS01', 'GHS04', 'GHS08'], palavra: 'Perigo' },
      corConteudo: '#2f6fd0',
      alvo: 'frasco-cuso4',
    });
    const s = tamanho(f.grupo);
    perto(s.y, m.altura_mm / 10);
    perto(Math.max(s.x, s.z), m.diametro_mm / 10);
    expect(Object.keys(f.alvos)).toEqual(['frasco-cuso4']);
    f.setNivel(0.5);
    f.setNivel(0);
  });

  it('espátula e vidro de relógio', async () => {
    const { espatula, vidroDeRelogio } = await import('./frascoReagente');
    const e = espatula(dados.espatula);
    perto(Math.max(tamanho(e.grupo).x, tamanho(e.grupo).z), dados.espatula.comprimento_mm / 10);
    const v = vidroDeRelogio(dados.vidro_de_relogio);
    perto(tamanho(v.grupo).x, dados.vidro_de_relogio.diametro_mm / 10);
    perto(tamanho(v.grupo).y, dados.vidro_de_relogio.profundidade_mm / 10 + 0.1);
    v.setPo(0.5, '#ffffff');
  });

  it.each(TIPOS_RESIDUO)('bombona %s', async (tipo) => {
    const { bombonaResiduo } = await import('./recipienteResiduo');
    const bo = bombonaResiduo({ tipo, cor: '#c77d00', ...dados.bombona_residuo });
    const s = tamanho(bo.grupo);
    perto(s.y, dados.bombona_residuo.altura_cm);
    perto(s.x, dados.bombona_residuo.largura_cm);
    expect(Object.keys(bo.alvos)).toEqual([alvoResiduo(tipo)]);
    bo.setNivel(0.4);
  });
});
