// ============================================================
// espectrofotometro.ts — espectrofotômetro didático de FEIXE ÚNICO em 3D.
//
// De onde vem cada coisa (docs/moldes/ESPECIFICACOES.md):
//  • carcaça 41,3 × 21,6 × 34,3 cm: manual da linha Spectronic 20, Tab. 1-1
//    (o modelo do site é genérico, sem marca);
//  • controles e posições: compartimento com tampa no tampo, λ com janela de
//    escala (graduação de 5 nm), 0% T na frente à esquerda, 100% T na frente
//    à direita, alavanca de filtro na base (User Guide 20+/20D+, pp. 1–3);
//  • caminho óptico: lâmpada → lente condensadora → fenda de entrada → lente
//    objetiva → rede (girada pelo came do λ) → fenda de saída (a luz volta pela
//    MESMA lente objetiva: o Skoog desenha uma só) → controle de luz em V →
//    cubeta → bloqueador → filtro → fotocélula (Skoog, Fig. 13-17b e 13-18, p. 294).
// As distâncias INTERNAS não são publicadas: a ordem e o arranjo seguem o
// diagrama; as posições são aproximadas (a tela avisa).
// Unidade: cm. Origem no centro da base; +z = frente do aparelho.
// ============================================================
import * as THREE from 'three';
import { canvasTex, caixaArred, cilindroEntre, fosco, metal } from './base';

export interface DadosCarcaca {
  largura_cm: number;
  altura_cm: number;
  profundidade_cm: number;
}

/** Cores dos materiais REAIS do aparelho (não são cores da interface). */
const MAT = {
  carcaca: '#e6e9ee',
  painel: '#2b3038',
  botao: '#3a3f47',
  lcd: '#10140f',
  placa: '#2f5d3a',
  chassi: '#9aa3ae',
};

export function espectrofotometro(d: DadosCarcaca) {
  const W = d.largura_cm;
  const H = d.altura_cm;
  const D = d.profundidade_cm;
  const zF = D / 2; // frente
  const zT = -D / 2; // fundo
  const yQuebra = 8.5; // altura onde a frente vertical vira painel inclinado
  const zTopoFrente = zF - 7.65; // onde o painel inclinado encontra o tampo
  const Y = 19.3; // altura do plano óptico (o feixe atravessa a cubeta aqui)

  const grupo = new THREE.Group();
  const alvos: Record<string, THREE.Object3D> = {};

  // ---------------- carcaça (perfil lateral extrudado na largura) ----------------
  const b = 0.5; // chanfro arredondado
  const perfil = new THREE.Shape();
  perfil.moveTo(zT + b, b);
  perfil.lineTo(zF - b, b);
  perfil.lineTo(zF - b, yQuebra);
  perfil.lineTo(zTopoFrente, H - b);
  perfil.lineTo(zT + b, H - b);
  perfil.closePath();
  const geoCasca = new THREE.ExtrudeGeometry(perfil, { depth: W - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3 });
  geoCasca.rotateY(-Math.PI / 2);
  geoCasca.translate(W / 2 - b, 0, 0);
  const matCasca = new THREE.MeshStandardMaterial({ color: MAT.carcaca, roughness: 0.45, transparent: true, opacity: 1 });
  const casca = new THREE.Mesh(geoCasca, matCasca);
  casca.castShadow = true;
  casca.receiveShadow = true;
  const arestas = new THREE.LineSegments(new THREE.EdgesGeometry(geoCasca, 25), new THREE.LineBasicMaterial({ color: '#7d8794', transparent: true, opacity: 0 }));
  grupo.add(casca, arestas);
  alvos.aparelho = casca;

  // ---------------- painel inclinado: mostrador digital + teclas de modo ----------------
  const ang = Math.atan2(H - yQuebra, zF - zTopoFrente); // inclinação do painel
  const painel = new THREE.Group();
  painel.position.set(0, (yQuebra + H) / 2, (zF + zTopoFrente) / 2);
  painel.rotation.x = -(Math.PI / 2 - ang);
  painel.translateZ(0.7); // o chanfro da carcaça avança ≈ 0,5 cm sobre o plano inclinado
  const moldura = new THREE.Mesh(new THREE.PlaneGeometry(W - 6, 9), fosco(MAT.painel, 0.5));
  painel.add(moldura);
  const tela = canvasTex(512, 200, () => {});
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.1), new THREE.MeshBasicMaterial({ map: tela.tex, toneMapped: false }));
  lcd.position.set(-6, 0.6, 0.02);
  painel.add(lcd);
  alvos.mostrador = lcd;
  for (let i = 0; i < 4; i++) {
    const tecla = new THREE.Mesh(caixaArred(2.2, 0.5, 1.4, 0.3, 0.1), fosco(MAT.botao, 0.5));
    tecla.rotation.x = Math.PI / 2;
    tecla.position.set(5 + i * 3, 1.2, 0);
    painel.add(tecla);
  }
  grupo.add(painel);

  // ---------------- botões frontais (0% T à esquerda, 100% T à direita) ----------------
  function botaoGiratorio(r: number) {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 1.8, 32), fosco(MAT.botao, 0.45));
    corpo.rotation.x = Math.PI / 2;
    corpo.position.z = 0.9;
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, 0.1, 32), metal('#c9ced5', 0.35));
    tampa.rotation.x = Math.PI / 2;
    tampa.position.z = 1.82;
    const indice = new THREE.Mesh(new THREE.BoxGeometry(0.22, r * 0.8, 0.12), fosco('#f2f4f7', 0.4));
    indice.position.set(0, r * 0.45, 1.88);
    for (let k = 0; k < 24; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.6), fosco(MAT.botao, 0.6));
      const a = (k / 24) * Math.PI * 2;
      s.position.set(Math.cos(a) * r * 1.03, Math.sin(a) * r * 1.03, 0.9);
      g.add(s);
    }
    g.add(corpo, tampa, indice);
    return g;
  }
  const botaoZero = botaoGiratorio(1.7);
  botaoZero.position.set(-W / 2 + 5, 4.4, zF);
  const botaoCem = botaoGiratorio(1.7);
  botaoCem.position.set(W / 2 - 5, 4.4, zF);
  grupo.add(botaoZero, botaoCem);
  alvos.zero = botaoZero;
  alvos.cem = botaoCem;
  // legendas gravadas na frente
  const leg = canvasTex(1024, 64, (ctx, w, h) => {
    ctx.fillStyle = '#4a5260';
    ctx.font = '600 30px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('LIGA / 0% T', 40, h / 2);
    ctx.textAlign = 'right';
    ctx.fillText('100% T / 0 A', w - 40, h / 2);
  });
  const legenda = new THREE.Mesh(new THREE.PlaneGeometry(W - 4, 2.5), new THREE.MeshBasicMaterial({ map: leg.tex, transparent: true }));
  legenda.position.set(0, 7.3, zF + 0.02);
  grupo.add(legenda);

  // alavanca do filtro (base, frente): 340–599 nm ou 600–950 nm
  const alavanca = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 2.2), fosco(MAT.botao, 0.4));
  alavanca.position.set(-6, 0.6, zF + 0.8);
  grupo.add(alavanca);

  // ---------------- tampo: λ (botão + janela de escala) ----------------
  const botaoLambda = botaoGiratorio(2.1);
  botaoLambda.rotation.x = -Math.PI / 2;
  botaoLambda.position.set(13, H, -3);
  grupo.add(botaoLambda);
  alvos.lambda = botaoLambda;
  const janela = canvasTex(512, 160, () => {});
  const vidroJanela = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.8), new THREE.MeshBasicMaterial({ map: janela.tex, toneMapped: false }));
  vidroJanela.rotation.x = -Math.PI / 2;
  vidroJanela.position.set(12.5, H + 0.03, 2.2);
  grupo.add(vidroJanela);
  alvos.janela = vidroJanela;

  // ---------------- tampo: compartimento de amostra com tampa ----------------
  // a cubeta (12,5 mm) fica sobre o eixo do feixe; ver "linha de saída" abaixo
  const xAm = -10;
  const zSaida = (x: number) => -7 + (16 - x) * (4 / 22); // feixe de saída (rede → fotocélula)
  const zAm = zSaida(xAm);
  // tampo do compartimento: fica translúcido junto com a carcaça no modo "por dentro"
  const matCompartimento = new THREE.MeshStandardMaterial({ color: MAT.painel, roughness: 0.45, transparent: true, opacity: 1 });
  const colar = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.9, 40), matCompartimento);
  colar.position.set(xAm, H + 0.45, zAm);
  const boca = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.05, 1.45), fosco('#0b0d10', 0.9));
  boca.position.set(xAm, H + 0.92, zAm);
  grupo.add(colar, boca);
  alvos.compartimento = colar;
  const dobradica = new THREE.Group();
  dobradica.position.set(xAm, H + 0.9, zAm - 2.4);
  const tampaComp = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 2.0, 40, 1, false), matCompartimento);
  tampaComp.position.set(0, 1.0, 2.4);
  dobradica.add(tampaComp);
  grupo.add(dobradica);
  /** posição (no aparelho) onde a base da cubeta fica dentro do adaptador */
  const baseCubeta = new THREE.Vector3(xAm, Y - 1.3, zAm);

  // ---------------- por dentro: chassi óptico ----------------
  const dentro = new THREE.Group();
  dentro.visible = false;
  grupo.add(dentro);
  const chassi = new THREE.Mesh(caixaArred(38, 0.6, 18, 0.6, 0.15), metal(MAT.chassi, 0.5));
  chassi.position.set(0, Y - 3.2, -6.5);
  dentro.add(chassi);
  for (const [x, z] of [[-17, -14], [17, -14], [-17, 1], [17, 1]]) {
    const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, Y - 3.2, 10), metal(MAT.chassi, 0.5));
    coluna.position.set(x, (Y - 3.2) / 2, z);
    dentro.add(coluna);
  }
  // eletrônica (amplificador e leitura) sob o painel
  const placa = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 9), fosco(MAT.placa, 0.6));
  placa.position.set(-2, 6, 9);
  dentro.add(placa);
  for (let k = 0; k < 10; k++) {
    const ci = new THREE.Mesh(new THREE.BoxGeometry(1.6 + (k % 3) * 0.6, 0.35, 1.1), fosco('#15181d', 0.5));
    ci.position.set(-11 + (k % 5) * 4.5, 6.3, 6.6 + Math.floor(k / 5) * 4);
    dentro.add(ci);
  }
  const trafo = new THREE.Mesh(new THREE.BoxGeometry(6, 5, 5), metal('#7d8794', 0.5));
  trafo.position.set(14, 3.1, 8);
  dentro.add(trafo);

  const zEnt = (x: number) => -11 + (x + 12) * (4 / 28); // feixe de entrada (fenda → rede)
  const P = (x: number, z: number) => new THREE.Vector3(x, Y, z);
  const pos = {
    lampada: P(-17.5, zEnt(-17.5)),
    condensadora: P(-14.8, zEnt(-14.8)),
    fendaEntrada: P(-12, zEnt(-12)),
    objetiva: P(5, (zEnt(5) + zSaida(5)) / 2),
    rede: P(16, -7),
    fendaSaida: P(-6, zSaida(-6)),
    controleLuz: P(-7.8, zSaida(-7.8)),
    cubeta: P(xAm, zAm),
    bloqueador: P(-12.4, zSaida(-12.4)),
    filtro: P(-14.2, zSaida(-14.2)),
    fotocelula: P(-16.8, zSaida(-16.8)),
  };
  const dirEnt = new THREE.Vector3(28, 0, 4).normalize();
  const dirSai = new THREE.Vector3(-22, 0, 4).normalize();
  /** gira um objeto para que seu eixo local +z fique ao longo de dir */
  const alinhar = (o: THREE.Object3D, dir: THREE.Vector3) => o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);

  // lâmpada de tungstênio (bulbo + soquete + filamento que brilha)
  const lampada = new THREE.Group();
  const soquete = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 20), fosco('#d8d2c4', 0.6));
  soquete.position.y = -1.6;
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#fff6e0', transparent: true, opacity: 0.35, roughness: 0.05 }));
  const filamento = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 6, 16), new THREE.MeshBasicMaterial({ color: '#ffd27a' }));
  const luz = new THREE.PointLight('#ffd9a0', 0, 12);
  lampada.add(soquete, bulbo, filamento, luz);
  lampada.position.copy(pos.lampada);
  dentro.add(lampada);

  const lente = (r: number, dir: THREE.Vector3) => {
    const g = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12), new THREE.MeshPhysicalMaterial({ color: '#dff0ff', transparent: true, opacity: 0.45, roughness: 0.02, clearcoat: 1 }));
    g.scale.set(1, 1, 0.22);
    alinhar(g, dir);
    return g;
  };
  const condensadora = lente(0.9, dirEnt);
  condensadora.position.copy(pos.condensadora);
  const objetiva = lente(2.7, new THREE.Vector3(1, 0, 0));
  objetiva.position.copy(pos.objetiva);
  dentro.add(condensadora, objetiva);

  const fenda = (dir: THREE.Vector3) => {
    const g = new THREE.Group();
    const m = fosco('#1a1d22', 0.6, 0.3);
    const a = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 0.1), m);
    const c = a.clone();
    a.position.x = -0.62;
    c.position.x = 0.62;
    g.add(a, c);
    alinhar(g, dir);
    return g;
  };
  const fendaEntrada = fenda(dirEnt);
  fendaEntrada.position.copy(pos.fendaEntrada);
  const fendaSaida = fenda(dirSai);
  fendaSaida.position.copy(pos.fendaSaida);
  dentro.add(fendaEntrada, fendaSaida);

  // rede de reflexão no suporte giratório, ligada ao came do λ
  const suporteRede = new THREE.Group();
  suporteRede.position.copy(pos.rede);
  const rede = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 3, 3),
    new THREE.MeshPhysicalMaterial({ color: '#c8d0dc', metalness: 1, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 800] }),
  );
  suporteRede.add(rede);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 24), metal());
  base.position.y = -1.8;
  suporteRede.add(base);
  dentro.add(suporteRede);
  const eixoLambda = cilindroEntre(new THREE.Vector3(13, H, -3), new THREE.Vector3(13, Y - 2, -3), 0.2, metal());
  const came = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.5, 32), metal('#9aa3ae', 0.4));
  came.position.set(13.6, Y - 2, -3);
  const braco = cilindroEntre(new THREE.Vector3(14.8, Y - 2, -3.6), new THREE.Vector3(16, Y - 1.8, -6.2), 0.18, metal());
  dentro.add(eixoLambda, came, braco);

  // controle de luz em V (Skoog, Fig. 13-18): placa com corte em V que sobe/desce
  const controleLuz = new THREE.Group();
  {
    const s = new THREE.Shape();
    s.moveTo(-1.4, -1.6);
    s.lineTo(1.4, -1.6);
    s.lineTo(1.4, 1.6);
    s.lineTo(0.25, 1.6);
    s.lineTo(0, -0.6);
    s.lineTo(-0.25, 1.6);
    s.lineTo(-1.4, 1.6);
    s.closePath();
    const placaV = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), fosco('#2b3038', 0.5, 0.4));
    controleLuz.add(placaV);
    alinhar(controleLuz, dirSai);
  }
  controleLuz.position.copy(pos.controleLuz);
  dentro.add(controleLuz);

  // adaptador da cubeta (cilindro aberto) e bloqueador articulado
  const adaptador = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.4, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#3a3f47', roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.18, depthWrite: false }));
  adaptador.position.set(xAm, Y + 0.6, zAm);
  dentro.add(adaptador);
  const bloqueador = new THREE.Group();
  bloqueador.position.copy(pos.bloqueador).add(new THREE.Vector3(0, 1.6, 0));
  const lamina = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 2.0), fosco('#15181d', 0.5, 0.3));
  lamina.position.y = -1.1;
  bloqueador.add(lamina);
  dentro.add(bloqueador);

  const filtro = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 2), new THREE.MeshPhysicalMaterial({ color: '#c9b8ff', transparent: true, opacity: 0.45, roughness: 0.1 }));
  filtro.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dirSai.clone().negate());
  filtro.position.copy(pos.filtro);
  const fotocelula = new THREE.Group();
  const corpoFC = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.6, 24), metal('#7d8794', 0.4));
  corpoFC.rotation.z = Math.PI / 2;
  const janelaFC = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), new THREE.MeshStandardMaterial({ color: '#2c3a66', roughness: 0.2, metalness: 0.6 }));
  janelaFC.rotation.y = Math.PI / 2;
  janelaFC.position.x = 0.81;
  fotocelula.add(corpoFC, janelaFC);
  fotocelula.position.copy(pos.fotocelula);
  fotocelula.lookAt(pos.filtro.clone().setY(Y));
  fotocelula.rotateY(-Math.PI / 2);
  dentro.add(filtro, fotocelula);

  // ---------------- o feixe ----------------
  const matBranco = new THREE.MeshBasicMaterial({ color: '#fff1d2', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const feixeEntrada = new THREE.Group();
  feixeEntrada.add(
    cilindroEntre(pos.lampada, pos.condensadora, 0.32, matBranco),
    cilindroEntre(pos.condensadora, pos.fendaEntrada, 0.12, matBranco),
    cilindroEntre(pos.fendaEntrada, pos.objetiva.clone().setZ(zEnt(5)), 0.5, matBranco),
    cilindroEntre(pos.objetiva.clone().setZ(zEnt(5)), pos.rede, 0.7, matBranco),
  );
  dentro.add(feixeEntrada);
  // leque disperso pela rede: só a faixa do λ escolhido passa pela fenda de saída
  const leque = new THREE.Group();
  const OFFS = [-90, -60, -30, 30, 60, 90];
  dentro.add(leque);
  const matSaida = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const matTransmitido = matSaida.clone();
  const feixeSaida = new THREE.Group();
  feixeSaida.add(cilindroEntre(pos.rede, pos.objetiva.clone().setZ(zSaida(5)), 0.6, matSaida), cilindroEntre(pos.objetiva.clone().setZ(zSaida(5)), pos.fendaSaida, 0.3, matSaida));
  const aCubeta = cilindroEntre(pos.fendaSaida, pos.cubeta.clone().add(dirSai.clone().multiplyScalar(-0.62)), 0.14, matSaida);
  const depoisCubeta = cilindroEntre(pos.cubeta.clone().add(dirSai.clone().multiplyScalar(0.62)), pos.fotocelula, 0.14, matTransmitido);
  const ateBloqueador = cilindroEntre(pos.cubeta, pos.bloqueador, 0.14, matSaida);
  feixeSaida.add(aCubeta, depoisCubeta, ateBloqueador);
  dentro.add(feixeSaida);

  /** rótulos das peças internas (a cena transforma em etiquetas HTML) */
  const pecas: { n: number; texto: string; pos: THREE.Vector3 }[] = [
    { n: 1, texto: 'lâmpada de tungstênio', pos: pos.lampada.clone().add(new THREE.Vector3(0, 1.6, 0)) },
    { n: 2, texto: 'lente condensadora', pos: pos.condensadora.clone().add(new THREE.Vector3(0, 1.4, 0)) },
    { n: 3, texto: 'fenda de entrada', pos: pos.fendaEntrada.clone().add(new THREE.Vector3(0, 1.7, 0)) },
    { n: 4, texto: 'lente objetiva', pos: pos.objetiva.clone().add(new THREE.Vector3(0, 3.0, 0)) },
    { n: 5, texto: 'rede de difração (separa as cores)', pos: pos.rede.clone().add(new THREE.Vector3(0, 2.0, 0)) },
    { n: 6, texto: 'came do λ (gira a rede)', pos: came.position.clone().add(new THREE.Vector3(0, 0.6, 1.8)) },
    { n: 7, texto: 'fenda de saída (deixa passar λ ± 10 nm)', pos: pos.fendaSaida.clone().add(new THREE.Vector3(0, 1.7, 0)) },
    { n: 8, texto: 'controle de luz em V (100% T)', pos: pos.controleLuz.clone().add(new THREE.Vector3(0, -2.0, 0)) },
    { n: 9, texto: 'cubeta com a amostra', pos: pos.cubeta.clone().add(new THREE.Vector3(0, -1.9, 0)) },
    { n: 10, texto: 'bloqueador (cai sem cubeta: 0% T)', pos: pos.bloqueador.clone().add(new THREE.Vector3(0, 2.0, 0)) },
    { n: 11, texto: 'filtro', pos: pos.filtro.clone().add(new THREE.Vector3(0, -1.6, 0)) },
    { n: 12, texto: 'fotocélula (detector)', pos: pos.fotocelula.clone().add(new THREE.Vector3(0, 1.6, 0)) },
    { n: 13, texto: 'amplificador e leitura', pos: placa.position.clone().add(new THREE.Vector3(0, 1, 0)) },
  ];

  // ---------------- estado animado ----------------
  const est = { raioX: 0, alvoRaioX: 0, tampaAberta: 0, alvoTampa: 0, angZero: 0, alvoZero: 0, angCem: 0, alvoCem: 0, angLambda: 0, alvoLambda: 0, bloq: 1, alvoBloq: 1, v: 0, alvoV: 0, tempo: 0 };

  function desenharJanela(nm: number) {
    const { ctx, canvas, tex } = janela;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#f7f5ee';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2b3038';
    ctx.fillStyle = '#2b3038';
    ctx.font = '500 22px monospace';
    ctx.textAlign = 'center';
    const pxNm = 4; // escala: 4 px por nm
    for (let l = Math.ceil((nm - 60) / 5) * 5; l <= nm + 60; l += 5) {
      const x = w / 2 + (l - nm) * pxNm;
      const grande = l % 50 === 0;
      ctx.lineWidth = grande ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x, h - (grande ? 50 : l % 10 === 0 ? 34 : 22));
      ctx.stroke();
      if (grande) ctx.fillText(String(l), x, h - 60);
    }
    ctx.strokeStyle = '#d93025';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.font = '700 34px monospace';
    ctx.fillStyle = '#0e1116';
    ctx.textAlign = 'left';
    ctx.fillText(`${nm} nm`, 14, 40);
    tex.needsUpdate = true;
  }

  function desenharTela(linha1: string, linha2: string, modo: 'A' | 'T' | '') {
    const { ctx, canvas, tex } = tela;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = MAT.lcd;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff4a3d'; // LED vermelho (o 20D+ tem mostrador de LED)
    ctx.font = '700 104px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(linha1, w - 30, h * 0.46);
    ctx.font = '600 28px monospace';
    ctx.fillStyle = '#ff8a80';
    ctx.textAlign = 'left';
    ctx.fillText(linha2, 24, h - 26);
    ctx.textAlign = 'right';
    ctx.fillText(modo === 'A' ? '● ABS' : modo === 'T' ? '● %T' : '', w - 24, h - 26);
    tex.needsUpdate = true;
  }

  function setLambda(nm: number, rgb: [number, number, number]) {
    desenharJanela(nm);
    est.alvoLambda = ((nm - 340) / 285) * Math.PI * 1.6;
    const c = new THREE.Color(`rgb(${rgb.join(',')})`);
    matSaida.color.copy(c);
    matTransmitido.color.copy(c);
    // leque: cores vizinhas que a fenda de saída barra
    leque.clear();
    for (const o of OFFS) {
      const l = Math.min(780, Math.max(380, nm + o));
      const ponta = pos.fendaSaida.clone().add(new THREE.Vector3(0, 0, o * 0.035));
      const cor = espectro(l);
      leque.add(cilindroEntre(pos.objetiva.clone().setZ(zSaida(5) + o * 0.012), ponta, 0.12, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })));
    }
  }
  /** cor espectral injetada pela cena (vem do modelo de cor testado) */
  let espectro: (l: number) => string = () => '#ffffff';

  return {
    grupo,
    alvos,
    pecas,
    baseCubeta,
    alturaFeixe: Y,
    usarEspectro(f: (l: number) => string) {
      espectro = f;
    },
    setLambda,
    /** leitura no mostrador: null = sem leitura válida */
    setLeitura(l: { T: number; A: number } | null, aviso = '') {
      if (!l) desenharTela('- - - -', aviso || 'sem ajuste', '');
      else desenharTela(l.A.toFixed(3), `T = ${(l.T * 100).toFixed(1)}%`, 'A');
    },
    setRaioX(on: boolean) {
      est.alvoRaioX = on ? 1 : 0;
      if (on) dentro.visible = true;
    },
    setTampa(aberta: boolean) {
      est.alvoTampa = aberta ? 1 : 0;
    },
    /** cubeta no adaptador? T = transmitância da solução no λ */
    setCubeta(presente: boolean, T: number) {
      est.alvoBloq = presente ? 0 : 1;
      matTransmitido.opacity = 0.8 * Math.max(0.04, T);
      depoisCubeta.visible = presente;
      ateBloqueador.visible = !presente;
    },
    girarZero() {
      est.alvoZero -= Math.PI * 0.9;
    },
    girarCem() {
      est.alvoCem += Math.PI * 0.9;
      est.alvoV = est.alvoV > 0 ? 0 : 0.5;
    },
    setLuz(on: boolean) {
      luz.intensity = on ? 30 : 0;
    },
    atualizar(dt: number) {
      const k = Math.min(1, dt * 8);
      est.tempo += dt;
      est.raioX += (est.alvoRaioX - est.raioX) * k;
      matCasca.opacity = 1 - 0.86 * est.raioX;
      matCasca.depthWrite = est.raioX < 0.5;
      matCompartimento.opacity = 1 - 0.8 * est.raioX;
      matCompartimento.depthWrite = est.raioX < 0.5;
      (arestas.material as THREE.LineBasicMaterial).opacity = 0.8 * est.raioX;
      dentro.visible = est.raioX > 0.02;
      painel.visible = true;
      est.tampaAberta += (est.alvoTampa - est.tampaAberta) * k;
      dobradica.rotation.x = -est.tampaAberta * 1.9;
      est.angZero += (est.alvoZero - est.angZero) * k;
      botaoZero.rotation.z = est.angZero;
      est.angCem += (est.alvoCem - est.angCem) * k;
      botaoCem.rotation.z = est.angCem;
      est.angLambda += (est.alvoLambda - est.angLambda) * k;
      botaoLambda.rotation.z = -est.angLambda;
      came.rotation.y = est.angLambda;
      suporteRede.rotation.y = 0.18 + est.angLambda * 0.06; // rotação ilustrativa (sem dados de projeto)
      est.bloq += (est.alvoBloq - est.bloq) * k;
      bloqueador.rotation.z = (1 - est.bloq) * 1.4; // levanta quando a cubeta entra
      est.v += (est.alvoV - est.v) * k;
      controleLuz.position.y = Y + est.v;
      filamento.scale.setScalar(1 + 0.04 * Math.sin(est.tempo * 50));
    },
  };
}

export type Espectrofotometro = ReturnType<typeof espectrofotometro>;
