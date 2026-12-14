// ============================================================
// demoPecas.ts — cena de DEMONSTRAÇÃO de todas as peças compartilhadas
// (Fase A). Serve só para o autor conferir tamanho, aparência e toque de
// cada peça antes de montar as bancadas. Rota: /laboratorio/pecas.
// ============================================================
import { criarFabricaDeCena, V } from './fabrica';
import { balancaAnalitica } from './balanca';
import { frascoReagente, espatula, vidroDeRelogio } from './frascoReagente';
import { bombonaResiduo } from './recipienteResiduo';
import { chapaAgitadora, termometro, banhoDeGelo } from './chapa';
import { suporteComBureta } from './bureta';
import { erlenmeyer, provetaGraduada } from './erlenmeyer';
import { conjuntoBuchner, pissetaEtanol } from './funilBuchner';
import { estufa, cadinho, pesaFiltro, dessecador } from './estufa';
import { mufla, pincaDeCadinho } from './mufla';
import a from '../../data/lab/pecas-balanca-frascos.json';
import b from '../../data/lab/pecas-chapa-bureta.json';
import c from '../../data/lab/pecas-filtracao-estufa.json';

export function criarCenaDemo(container: HTMLElement) {
  const f = criarFabricaDeCena(container, { tampo: { largura: 420, centroX: 70, centroZ: -7 } });
  const por = (p: any, x: number, z = 0) => {
    if (!p.alvos) p.alvos = {};
    f.adicionarPeca(p, [x, 0, z]);
    p.grupo.traverse((o: any) => {
      const pos = o.geometry?.attributes?.position;
      if (pos && pos.array.some((v: number) => Number.isNaN(v))) console.error('NaN em peça', Object.keys(p.alvos).join(','), o.name || o.geometry.type);
    });
    return p;
  };

  // fileira de trás (z = -14): aparelhos grandes
  const bal = por(balancaAnalitica(a.balanca as any), -150, -14);
  bal.setMassa(0.4821);
  bal.setPorta(true);
  por(estufa(c.estufa as any), -95, -14).setPorta(true);
  por(mufla(c.mufla as any), -35, -14).setPorta(true);
  const ch = por(chapaAgitadora(b.chapa as any), 20, -14);
  ch.setTemperatura(78);
  ch.setLigada(true);
  ch.setAgitacao(400);
  por(termometro(), 32, -10).setTemperatura(78);
  const er = erlenmeyer({ volume_mL: 250 });
  f.adicionarPeca(er as any, [20, 9.4, -14]);
  er.setNivel(0.5);
  er.setCor('#d9b4f2', 0.5);
  por(suporteComBureta({ volume_mL: 25 }), 70, -14).setVolume(8.4);
  por(banhoDeGelo(b.banho_de_gelo as any), 110, -10).setGelo(0.8);
  por(conjuntoBuchner({ ...c, buchner: c.buchner, kitassato: c.kitassato } as any), 150, -10);
  por(dessecador(c.dessecador as any), 185, -12);

  // fileira da frente (z = 12): vidraria, frascos, resíduos
  const frascos = [
    ['Hidróxido de potássio', 'KOH', ['GHS05', 'GHS07'], 'Perigo', 'sólido', '#f4f1ea'],
    ['Ácido oxálico', 'H₂C₂O₄', ['GHS05', 'GHS06'], 'Perigo', 'sólido', '#fbfbf8'],
    ['Permanganato de potássio', 'KMnO₄', ['GHS03', 'GHS05', 'GHS09'], 'Perigo', 'sólido', '#4b1a5e'],
    ['Ácido sulfúrico', 'H₂SO₄', ['GHS05'], 'Perigo', 'líquido', '#eef2f6'],
  ] as const;
  frascos.forEach(([nome, formula, pic, pal, forma, cor], i) => {
    por(frascoReagente({ formaFrasco: forma, altura_mm: forma === 'sólido' ? a.frascos.solido.altura_mm : a.frascos.liquido.altura_mm, diametro_mm: 60, rotulo: { nome, formula, pictogramas: [...pic], palavra: pal }, corConteudo: cor, alvo: `frasco-${i}` }), -150 + i * 11, 14);
  });
  por(espatula(), -95, 14);
  por(vidroDeRelogio(), -80, 14).setPo(0.5, '#fbfbf8');
  por(cadinho(c.cadinho as any) as any, -60, 14);
  por(pesaFiltro(c.pesa_filtro as any) as any, -48, 14);
  por(pincaDeCadinho(), -30, 14);
  por(provetaGraduada((b.proveta.variantes as any)['100']), -10, 14);
  por(pissetaEtanol(), 5, 14);
  (['metais pesados', 'orgânico não halogenado', 'orgânico halogenado', 'ácidos/bases aquosos', 'sólidos contaminados'] as const).forEach((t, i) => {
    const cores = ['#c9a227', '#e0702b', '#b23a3a', '#2f7bbf', '#6b7280'];
    por(bombonaResiduo({ tipo: t, cor: cores[i] }), 255 + i * 20, 4).setNivel(0.2);
  });

  f.controls.maxDistance = 420;
  f.registrarVisao('geral', () => (container.clientWidth < 700 ? V([60, 140, 300], [60, 8, -4]) : V([60, 110, 330], [60, 8, -4])));
  f.registrarVisao('esquerda', () => V([-100, 45, 90], [-100, 10, -6]));
  f.registrarVisao('centro', () => V([40, 40, 90], [40, 10, -6]));
  f.registrarVisao('direita', () => V([150, 45, 90], [150, 10, -4]));
  f.registrarVisao('bureta', () => V([70, 40, 55], [70, 30, -14]));
  f.registrarVisao('erlen', () => V([20, 22, 40], [20, 14, -14]));
  f.registrarVisao('residuos', () => V([300, 40, 80], [300, 10, 0]));
  f.iniciarCamera();
  f.aoTocar((alvo) => {
    const el = document.getElementById('demo-alvo');
    if (el) el.textContent = alvo;
  });
  return f;
}
