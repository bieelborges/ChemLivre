// catalogo-laboratorio.ts — bancadas do laboratório virtual por área (usada pelo catálogo e pelo menu lateral).

export const gruposLaboratorio = [
  {
    area: 'Química Inorgânica',
    cor: 'coordenacao',
    bancadas: [
      { slug: 'co-acac3', fig: 'espectrofotometro', titulo: '[Co(acac)₃] + UV-Vis', resumo: 'Sintetize o complexo e meça a curva de calibração no espectrofotômetro.', usa: 'Espectrofotômetro' },
      { slug: 'oxalato-aluminato', fig: 'bureta', titulo: 'K₃[Al(C₂O₄)₃] + permanganometria', resumo: 'Sintetize, filtre, seque e titule até o rosa persistente.', usa: 'Bureta, chapa, estufa' },
      { slug: 'al-acac3', fig: 'phmetro', titulo: '[Al(acac)₃] e o efeito do pH', resumo: 'Goteje NH₃ vendo o pH e o precipitado surgirem.', usa: 'pHmetro, bureta' },
      { slug: 'carboxilatos-cobre', fig: 'mufla', titulo: 'Carboxilatos de cobre(II)', resumo: 'Água por perda de massa e cobre como CuO na mufla.', usa: 'Estufa, mufla, balança' },
    ],
  },
  {
    area: 'Química Analítica',
    cor: 'quimiometria',
    bancadas: [
      { slug: 'titulacao-acido-base', fig: 'bureta', titulo: 'Titulação ácido-base', resumo: 'Padronize o NaOH e titule o H₃PO₄ vendo V₁ e V₂.', usa: 'Bureta, pHmetro' },
      { slug: 'dureza-edta', fig: 'sintese', titulo: 'Dureza da água com EDTA', resumo: 'Titule a água de torneira até o EBT virar azul.', usa: 'Bureta' },
      { slug: 'ferro-fenantrolina', fig: 'espectrofotometro', titulo: 'Ferro com fenantrolina', resumo: 'Curva externa e adição de padrão no mesmo gráfico.', usa: 'Espectrofotômetro' },
      { slug: 'clae-analgesicos', fig: 'clae', titulo: 'Analgésicos por SPE e CLAE', resumo: 'Mude a % de acetonitrila e veja os picos andarem.', usa: 'CLAE' },
      { slug: 'fluoreto-ise', fig: 'eletrodo', titulo: 'Fluoreto com eletrodo seletivo', resumo: 'Descubra por que o TISAB faz parte do método.', usa: 'Eletrodo de LaF₃' },
      { slug: 'metais-asv', fig: 'voltametria', titulo: 'Metais-traço por voltametria', resumo: 'Deposite Cd, Pb e Cu e veja os picos a cada adição.', usa: 'Potenciostato' },
    ],
  },
  {
    area: 'Química Orgânica',
    cor: 'estrutura',
    bancadas: [
      { slug: 'sintese-aas', fig: 'ftir', titulo: 'Síntese do AAS', resumo: 'Acetile, recristalize e prove a pureza com FeCl₃, PF e IV.', usa: 'Banho-maria, PF, FTIR-ATR' },
      { slug: 'aldolica-cruzada', fig: 'sintese', titulo: 'Aldólica cruzada', resumo: 'Dois líquidos incolores, um sólido amarelo: meça, filtre e prove pelo RMN.', usa: 'Seringas, Büchner, PF, RMN', emBreve: true },
      { slug: 'acetato-de-isoamila', fig: 'sintese', titulo: 'Esterificação de Fischer', resumo: 'Faça o éster com cheiro de banana e descubra por que a reação para antes do fim.', usa: 'Refluxo, funil, destilação', emBreve: true },
      { slug: 'recristalizacao-acetanilida', fig: 'sintese', titulo: 'Recristalização', resumo: 'Limpe a acetanilida com água quente e paciência, e prove pelo ponto de fusão.', usa: 'Büchner, funil pregueado, PF', emBreve: true },
      { slug: 'extracao-acido-base', fig: 'sintese', titulo: 'Extração ácido-base', resumo: 'Separe três sólidos no funil mudando o pH da água.', usa: 'Funil de separação, CCD, PF' },
    ],
  },
  {
    area: 'Bioquímica',
    cor: 'acidos',
    bancadas: [
      { slug: 'titulacao-glicina', fig: 'phmetro', titulo: 'Titulação da glicina', resumo: 'Ache os dois pKa e o pH em que a carga some.', usa: 'Bureta, pHmetro, eletroforese' },
      { slug: 'cinetica-enzimatica', fig: 'espectrofotometro', titulo: 'Cinética enzimática', resumo: 'Siga a cor amarela e meça Kₘ, Vmáx e o efeito do fosfato.', usa: 'Espectrofotômetro, micropipeta', emBreve: true },
      { slug: 'caseina-do-leite', fig: 'phmetro', titulo: 'Caseína do leite', resumo: 'Pingue ácido até o leite talhar, separe a proteína e pese.', usa: 'pHmetro, Büchner, balança', emBreve: true },
      { slug: 'cromatografia-aminoacidos', fig: 'sintese', titulo: 'Cromatografia de aminoácidos', resumo: 'Seis manchas invisíveis: a ninidrina mostra e você descobre o desconhecido.', usa: 'Papel, cuba, ninidrina', emBreve: true },
      { slug: 'dosagem-de-proteinas', fig: 'espectrofotometro', titulo: 'Dosagem de proteínas', resumo: 'O corante fica azul com a proteína: trace a reta e ache a concentração.', usa: 'Espectrofotômetro, micropipeta', emBreve: true },
    ],
  },
  {
    area: 'Físico-Química',
    cor: 'redox',
    bancadas: [
      { slug: 'calorimetria-neutralizacao', fig: 'calorimetro', titulo: 'Calor da neutralização', resumo: 'Meça o que o copo absorve e o calor por mol de dois ácidos.', usa: 'Calorímetro de copos, termômetro', emBreve: true },
      { slug: 'corrosao-galvanica', fig: 'eletrodo', titulo: 'Corrosão galvânica', resumo: 'Três pregos num gel que muda de cor: onde o ferro se perde e o que o protege?', usa: 'Placas de Petri, chapa', emBreve: true },
      { slug: 'crioscopia', fig: 'calorimetro', titulo: 'Crioscopia', resumo: 'Congele um solvente com e sem soluto e ache a massa molar.', usa: 'Termômetro digital, balança, banho de gelo', emBreve: true },
      { slug: 'diagrama-ternario', fig: 'bureta', titulo: 'Diagrama ternário', resumo: 'Titule até turvar, desenhe o domo de duas fases e preveja a massa das camadas.', usa: 'Bureta, funil de separação', emBreve: true },
      { slug: 'cinetica-arrhenius', fig: 'sintese', titulo: 'Relógio de iodo', resumo: 'Pare o cronômetro no azul e ache as ordens e a energia de ativação.', usa: 'Banho termostático, cronômetro', emBreve: true },
    ],
  },
  {
    area: 'Química Geral',
    cor: 'elementos',
    bancadas: [
      { slug: 'precipitacao-condutividade', fig: 'bureta', titulo: 'Precipitação e condutividade', resumo: 'Junte ácido e base e veja a lâmpada apagar.', usa: 'Condutivímetro, bureta', emBreve: true },
      { slug: 'ciclo-do-cobre', fig: 'sintese', titulo: 'Ciclo do cobre', resumo: 'O cobre some, fica azul, vira pó preto e volta: quanto você recupera?', usa: 'Capela, chapa, balança', emBreve: true },
      { slug: 'medidas-e-densidade', fig: 'bureta', titulo: 'Medidas e densidade', resumo: 'Três cilindros, quase a mesma massa: descubra o metal lendo o menisco na altura certa.', usa: 'Pipeta, proveta, balança', emBreve: true },
      { slug: 'volume-molar-gas', fig: 'calorimetro', titulo: 'Volume molar de um gás', resumo: 'Uma fita de magnésio enche um tubo de hidrogênio: quanto espaço ocupa um mol?', usa: 'Tubo graduado, balança', emBreve: true },
      { slug: 'teste-de-chama', fig: 'espectrofotometro', titulo: 'Teste de chama e espectros de linhas', resumo: 'Duas chamas vermelhas: separe Li de Sr pelas linhas e ache K sob o Na.', usa: 'Bico de Bunsen, espectroscópio, vidro azul', emBreve: true },
    ],
  },
];
