// ============================================================
// cenaChama.ts — CENA 3D da bancada Teste de chama e espectros de linhas (Química Geral).
// Só desenha e anima; a física e regras ficam em src/lab/motor/teste-de-chama.svelte.ts.
// Unidade: cm. Tampo em y = 0.
// ============================================================
import * as THREE from 'three';
import { V } from './fabrica';
import { criarBancadaComum } from './bancadaComum';
import { estanteTubos } from './pecasAas';
import { quadroNaParede } from './quadroParede';
import { alcaNiquelCromo, bicoDeBunsen, espectroscopioDeMao, vidroAzulCobalto } from './pecasChama';
import dados from '../../data/lab/teste-de-chama.json';

export interface EstadoCena {
  gasLigado: boolean;
  ar: number;
  corChamaHex: string;
  alcaSuja: boolean;
  molhadaHcl: boolean;
  alcaNaChama: boolean;
  amostraRotulo: string | null;
  espectroscopioApontado: boolean;
  vidroCobalto: boolean;
  niveisBombonas: Record<string, number>;
}

const X_BUNSEN = -12;
const Z_BUNSEN = -4;

export function criarCenaChama(container: HTMLElement) {
  const comum = criarBancadaComum(container, { tampo: { largura: 244, centroX: 18, centroZ: -6 } });
  const { f, mobile, por, reg, setRot, residuos, painelPreso } = comum;
  const { rotulo } = f;

  // ---------------- frasco de HCl para limpeza da alça ----------------
  const seg = dados.reagentes_seguranca.lista;
  const frHcl = comum.frasco('frasco-hcl', seg[0], -56, 'líquido', '#eef5ff');
  frHcl.setNivel(0.72);

  // ---------------- bico de Bunsen + lupa presa à chama ----------------
  const bunsen = por(bicoDeBunsen(), [X_BUNSEN, 0, Z_BUNSEN]);
  const rotBunsen = reg('bunsen', rotulo(bunsen.grupo, new THREE.Vector3(0, 24, 0), 'cima'));
  const lupa = painelPreso(bunsen.grupo, [0, 19, 0]);
  f.raioFixo.add('bunsen-ar');

  // ---------------- alça de níquel-cromo ----------------
  const alca = por(alcaNiquelCromo(), [-34, 1.2, 10]);
  const rotAlca = reg('alca', rotulo(alca.grupo, new THREE.Vector3(0, 5, 0), 'cima'));

  // ---------------- vidro azul de cobalto ----------------
  const cobalto = por(vidroAzulCobalto(), [-28, 0, 14]);

  // ---------------- espectroscópio de mão ----------------
  const espec = por(espectroscopioDeMao(), [18, 0, 12]);
  const rotEspec = reg('espec', rotulo(espec.grupo, new THREE.Vector3(0, 8, 0), 'cima'));

  // ---------------- estante de amostras (7 padrões + 3 desafios) ----------------
  const estPadroes = estanteTubos(['Na', 'K', 'Li', 'Ca', 'Sr', 'Ba', 'Cu']);
  ['#dbeafe', '#e0e7ff', '#fce7f3', '#fef3c7', '#fee2e2', '#dcfce7', '#bae6fd'].forEach((c, i) => estPadroes.setTubo(i, c, 0.48));
  const estDesafios = estanteTubos(['A', 'B', 'M']);
  ['#fee2e2', '#fee2e2', '#fef9c3'].forEach((c, i) => estDesafios.setTubo(i, c, 0.5));
  estDesafios.grupo.position.x = 24;
  estPadroes.grupo.add(estDesafios.grupo);
  estPadroes.alvos = { estante: estPadroes.grupo };
  por(estPadroes, [44, 0, -2]);

  // ---------------- resíduos ----------------
  const res = residuos({
    bombonas: [
      { tipo: 'metais pesados', id: 'metais', x: 96, cor: '#7a5bb0' },
      { tipo: 'ácidos/bases aquosos', id: 'aquoso', x: 112, cor: '#2f7bbf' },
    ],
    pia: { dados: dados.cena.pia, pos: new THREE.Vector3(134, 0, 14) },
  });

  // ---------------- quadros e câmera ----------------
  const QX = [-64, -14, 34, 82];
  dados.quadros.itens.forEach((q, i) => {
    f.adicionarPeca(quadroNaParede({ titulo: q.titulo, texto: q.texto, largura: 36, altura: 24, posicao: [QX[i], 62], alvo: q.alvo, tipo: i % 2 ? 'branco' : 'negro' }));
  });

  f.registrarVisao('geral', () => (mobile() ? V([6, 72, 180], [6, 24, -6]) : V([14, 68, 174], [14, 26, -6])));
  f.registrarVisao('quadros', () => (mobile() ? V([8, 74, 180], [8, 56, -40]) : V([8, 66, 162], [8, 56, -40])));
  f.controls.maxDistance = 380;
  f.iniciarCamera();

  // ---------------- alvos de posição suave ----------------
  let est0: EstadoCena | null = null;
  const posAlcaAlvo = new THREE.Vector3(-34, 1.2, 10);
  const posEspecAlvo = new THREE.Vector3(18, 0, 12);
  const posCobAlvo = new THREE.Vector3(-28, 0, 14);

  f.aoQuadro((dt) => {
    if (!est0) return;
    bunsen.animar(dt, est0.gasLigado);
    const k = Math.min(1, dt * 7);
    alca.grupo.position.lerp(posAlcaAlvo, k);
    espec.grupo.position.lerp(posEspecAlvo, k);
    cobalto.grupo.position.lerp(posCobAlvo, k);
  });

  function aplicar(e: EstadoCena) {
    est0 = e;
    bunsen.setAr(e.ar);
    bunsen.setChama(e.gasLigado, e.corChamaHex, e.ar);

    // Posição da alça: na chama, no HCl ou em descanso
    if (e.alcaNaChama) {
      posAlcaAlvo.set(X_BUNSEN - 10.6, 18.8, Z_BUNSEN);
    } else if (e.molhadaHcl) {
      posAlcaAlvo.set(-56, 12.5, 4);
    } else {
      posAlcaAlvo.set(-34, 1.2, 10);
    }
    alca.setGota(Boolean(e.molhadaHcl || e.amostraRotulo), e.amostraRotulo ? '#f8fafc' : '#bae6fd');

    // Espectroscópio: apontado para a chama ou repousando
    if (e.espectroscopioApontado) {
      posEspecAlvo.set(X_BUNSEN + 16, 16.5, Z_BUNSEN);
    } else {
      posEspecAlvo.set(18, 0, 12);
    }

    // Vidro azul de cobalto: na frente da chama ou ao lado
    if (e.vidroCobalto) {
      posCobAlvo.set(X_BUNSEN, 14, Z_BUNSEN + 6.5);
    } else {
      posCobAlvo.set(-28, 0, 14);
    }

    setRot(rotBunsen, e.gasLigado ? (e.ar >= 0.7 ? 'chama <b>azul</b>' : 'chama <b>amarela</b> (pouco ar)') : 'gás fechado');
    setRot(rotAlca, e.amostraRotulo ? `alça: <b>${e.amostraRotulo}</b>` : e.alcaSuja ? 'alça <b>suja (Na⁺)</b>' : 'alça <b>limpa</b>');
    setRot(rotEspec, e.espectroscopioApontado ? 'espectroscópio <b>apontado</b>' : '');
    res.setNiveis(e.niveisBombonas);
  }

  return {
    ...comum.api,
    ancoraLupa: lupa.ancora,
    mostrarLupa: (v: boolean) => { lupa.obj.visible = v; },
    aplicar,
  };
}

export type CenaChama = ReturnType<typeof criarCenaChama>;
