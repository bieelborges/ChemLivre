// ============================================================
// demoUx.ts — mini-cena PROVISÓRIA para conferir foco com oclusão, anticolisão de rótulos,
// janela de ações e quadro na parede (rota /laboratorio/ux-componentes).
// ============================================================
import { criarFabricaDeCena, V } from './fabrica';
import { erlenmeyer } from './erlenmeyer';
import { bombonaResiduo } from './recipienteResiduo';
import { quadroNaParede } from './quadroParede';

export function criarCenaDemoUx(container: HTMLElement) {
  const f = criarFabricaDeCena(container);
  // objeto A (atrás): erlenmeyer; objeto B (na frente, alto): bureta no suporte
  const er = erlenmeyer({ volume_mL: 250 });
  f.adicionarPeca(er as any, [-6, 0, -20]);
  er.setNivel(0.5);
  er.setCor('#d9b4f2', 0.5);
  // peça larga NA FRENTE do erlenmeyer: obriga a câmera a subir/girar para vê-lo
  const bomb = bombonaResiduo({ tipo: 'metais pesados', cor: '#c9a227' });
  f.adicionarPeca(bomb as any, [-6, 0, 6]);
  bomb.setNivel(0.3);
  // dois rótulos que colidem de propósito
  f.rotulo(f.objetos['erlenmeyer'], new f.THREE.Vector3(0, 12, 0), 'cima').innerHTML = 'Erlenmeyer: <b>V = 50,0 mL</b>';
  f.rotulo(f.objetos['erlenmeyer'], new f.THREE.Vector3(0, 10, 0), 'cima').innerHTML = 'pH = <b>4,2</b>';
  f.rotulo(Object.values(bomb.alvos)[0], new f.THREE.Vector3(0, 30, 0), 'cima').innerHTML = 'resíduo: <b>3,0 L</b>';
  f.adicionarPeca(quadroNaParede({ titulo: 'Objetivo', texto: 'Sintetizar o complexo \\ce{[Al(C2O4)3]^3-} e conferir a fórmula pela massa.', largura: 44, altura: 30, posicao: [-45, 22], alvo: 'quadro-1' }));
  f.adicionarPeca(quadroNaParede({ titulo: 'Cálculo', texto: '$n = m/M$ e rendimento = real / teórico', largura: 44, altura: 30, posicao: [45, 22], alvo: 'quadro-2', tipo: 'branco' }));
  f.registrarVisao('geral', () => (container.clientWidth < 700 ? V([0, 55, 105], [0, 14, -12]) : V([0, 22, 78], [0, 12, -12])));
  f.registrarVisao('quadros', () => V([0, 30, 40], [0, 20, -40]));
  f.iniciarCamera();
  return f;
}
