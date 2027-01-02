# Próximas tarefas do Claude (lista única, em ordem)

> Atualizada em 29/12/2026.
> Um item por sessão; ajustes pequenos podem ir em sequência. O que depende do Gabriel está em `COMECE_AQUI.md`.
> Marcas: `[ ]` aberta · `[~]` em andamento (com nota) · `[x]` feita (com o commit) · `[!]` travada (com o motivo).
> O que já foi feito até 26/12/2026: `docs/arquivo/planos/proximas-tarefas-ate-2026-12-26.md`.
> Bancadas: `docs/moldes/MOLDE_BANCADA.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md`; controles na própria cena (arrastar, com teclado), sem botões +/−; entram `em-breve`. Os briefings são escritos pelo Gabriel no app; sem briefing, passar ao item seguinte.
> Módulos: `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.

## 1. Fila (o script `ferramentas/rodar-fila.sh` lê só esta seção, de cima para baixo)
<!-- fila:inicio -->
**Até a inauguração (01/01/2027)**: a conta, parte 1, já tem o código pronto e espera os passos do Gabriel (seção 2); a fila segue daqui

**Bancadas, por equipamento em comum** (uma por sessão, nesta ordem; a primeira de cada grupo faz a peça nova num arquivo próprio de `src/lab/cena/`, e as seguintes só a importam; resolver antes a seção "Pendente de fonte" do briefing)

_2. Espectrofotômetro, cubetas e micropipeta (prontos: `src/lab/cena/micropipeta.ts` traz micropipetas, estante de cubetas e bloco frio)_
- [x] Bancada de dosagem de proteínas por Bradford, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas em `src/lab/cena/pecasBradford.ts` (ponteiras, microtubos, cronômetro)

_3. Temperatura (novo: termômetro com gráfico ao vivo, feito na calorimetria e reaproveitado; depois o banho termostático)_
- [x] Bancada de calorimetria, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas `src/lab/cena/termometroDigital.ts` (com gráfico ao vivo, para a crioscopia) e `calorimetro.ts`
- [x] Bancada de crioscopia, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas `src/lab/cena/tuboCrioscopia.ts` e `capela.ts`
- [x] Bancada de cinética e Arrhenius (relógio de iodo), em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peça nova `src/lab/cena/banhoTermostatico.ts`

_4. Filtração a vácuo, estufa e ponto de fusão (já prontos; novo: funil com papel pregueado e capela)_
- [x] Bancada de recristalização da acetanilida, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas em `src/lab/cena/funilPregueado.ts` (funil com papel pregueado, chaleira, bastão)
- [x] Bancada da caseína do leite, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas em `src/lab/cena/pecasCaseina.ts` (caixa, conta-gotas, flocos)
- [x] Bancada da condensação aldólica cruzada, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas em `src/lab/cena/pecasAldolica.ts` (seringa, tubo de RMN, papel indicador)
- [x] Bancada do ciclo do cobre, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas em `src/lab/cena/pecasCicloCobre.ts` (fio, NO₂, bolhas)

_5. Funil de separação e cuba de cromatografia (vêm da extração ácido-base; novo: montagem de refluxo e destilação)_
- [x] Bancada da cromatografia de aminoácidos, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peças novas em `src/lab/cena/pecasCroma.ts` (folha que se enrola, cuba, borrifador, secador, luvas)
- [x] Físico-Química: diagrama ternário, 28/12 (`docs/arquivo/briefings/bancada-fq-diagrama-ternario.md`)
- [x] Orgânica: esterificação de Fischer (acetato de isoamila), 28/12 (`docs/arquivo/briefings/bancada-organica-esterificacao-de-fischer.md`)

_6. Proveta e leitura de volume (novo: proveta e, depois, o tubo de coleta de gás)_
- [x] Química Geral: medidas, algarismos significativos e densidade, 28/12 (`docs/arquivo/briefings/bancada-quimica-geral-medidas-e-densidade.md`)
- [x] Química Geral: volume molar de gás (Mg + HCl com coleta de H₂), 28/12 (`docs/arquivo/briefings/bancada-quimica-geral-volume-molar-do-hidrogenio.md`)

_7. Peças próprias, sem reaproveitamento (placas de Petri; bico de Bunsen e espectroscópio)_
- [x] Físico-Química: corrosão galvânica, 28/12 (`docs/arquivo/briefings/bancada-fq-corrosao-galvanica.md`)
- [x] Química Geral: teste de chama e espectros de linhas, 29/12 (`docs/arquivo/briefings/bancada-quimica-geral-teste-de-chama.md`)

**Melhorias no que já existe**
- [!] Análise qualitativa: fonte da cor do FeS (preto). Procurado em 28/12 sem achar: CRC 84ª ed. só diz “col hex or tetr cry”; LibreTexts (Sulfide Ion; Separations with Thioacetamide) e Chemguide não dizem a cor. Falta um livro de análise qualitativa, como o Vogel
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: do átomo de Dalton à tabela periódica (`docs/contratos/quimica-geral-05-modelos-atomicos-e-periodicidade.md`)
- [x] (29/12, `disponivel`, conferido no navegador; gestos comuns em `src/components/figura-viva/`) Módulo de Orgânica: alcenos e adição eletrofílica (`docs/contratos/organica-05-alquenos-e-adicao-eletrofilica.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: misturas, soluções reais e propriedades coligativas (`docs/contratos/fisico-quimica-05-misturas-e-coligativas.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: carboidratos (`docs/contratos/bioquimica-04-carboidratos.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: ligações químicas e polaridade (`docs/contratos/quimica-geral-06-ligacoes-quimicas-e-polaridade.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: alcinos e reações radicalares (`docs/contratos/organica-06-alquinos-e-reacoes-radicalares.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: diagramas de fases (`docs/contratos/fisico-quimica-06-diagramas-de-fases.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: lipídeos, membranas e transporte (`docs/contratos/bioquimica-05-lipideos-e-membranas.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: conjugação e aromaticidade (`docs/contratos/organica-07-conjugacao-e-aromaticidade.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: equilíbrio químico (`docs/contratos/fisico-quimica-07-equilibrio-quimico.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: ácidos nucleicos (`docs/contratos/bioquimica-06-acidos-nucleicos.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: forças intermoleculares e estados físicos (`docs/contratos/quimica-geral-07-forcas-intermoleculares.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: substituição aromática (`docs/contratos/organica-08-substituicao-aromatica.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: origens da mecânica quântica (`docs/contratos/fisico-quimica-08-origens-quanticas.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: bioenergética, ATP e coenzimas (`docs/contratos/bioquimica-07-bioenergetica.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: termoquímica (`docs/contratos/quimica-geral-08-termoquimica.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: álcoois, fenóis, éteres e epóxidos (`docs/contratos/organica-09-alcoois-e-epoxidos.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: partícula na caixa e tunelamento (`docs/contratos/fisico-quimica-09-caixa-e-tunelamento.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: glicólise, gliconeogênese e pentoses (`docs/contratos/bioquimica-08-glicolise-e-pentoses.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: cinética introdutória (`docs/contratos/quimica-geral-09-cinetica.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: aldeídos e cetonas (`docs/contratos/organica-10-aldeidos-e-cetonas.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: oscilador, rotor e espectro rovibracional (`docs/contratos/fisico-quimica-10-oscilador-e-rotor.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: ciclo do ácido cítrico e fosforilação oxidativa (`docs/contratos/bioquimica-09-ciclo-e-fosforilacao-oxidativa.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: equilíbrio e pH (`docs/contratos/quimica-geral-10-equilibrio-e-ph.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: ácidos carboxílicos e derivados (`docs/contratos/organica-11-acidos-carboxilicos-e-derivados.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: átomos multieletrônicos e termos (`docs/contratos/fisico-quimica-11-atomos-e-termos.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Bioquímica: metabolismo de lipídeos, nitrogênio e integração (`docs/contratos/bioquimica-10-lipideos-nitrogenio-e-integracao.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Química Geral: pilhas e eletrólise (`docs/contratos/quimica-geral-11-pilhas-e-eletrolise.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: aminas, diazônio e heterociclos (`docs/contratos/organica-12-aminas-diazonio-e-heterociclos.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: estrutura eletrônica molecular (`docs/contratos/fisico-quimica-12-estrutura-eletronica-molecular.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: enóis e enolatos (`docs/contratos/organica-13-enois-e-enolatos.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: cinética integrada (`docs/contratos/fisico-quimica-13-cinetica-integrada.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: condensações e adição de Michael (`docs/contratos/organica-14-condensacoes-e-michael.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: dinâmica, Eyring e catálise (`docs/contratos/fisico-quimica-14-dinamica-eyring-e-catalise.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: paládio e pericíclicas (`docs/contratos/organica-15-acoplamentos-e-periciclicas.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: eletroquímica dinâmica e corrosão (`docs/contratos/fisico-quimica-15-eletroquimica-e-corrosao.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: grupos protetores e retrossíntese (`docs/contratos/organica-16-protecao-e-retrossintese.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: superfícies e coloides (`docs/contratos/fisico-quimica-16-superficies-e-coloides.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: elucidação por UV, IV e massas (`docs/contratos/organica-17-uv-iv-e-massas.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Físico-Química: polímeros (`docs/contratos/fisico-quimica-17-polimeros.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: elucidação por RMN (`docs/contratos/organica-18-rmn.md`)
- [x] (29/12, `disponivel`, conferido no navegador) Módulo de Orgânica: laboratório de elucidação integrada (`docs/contratos/organica-19-elucidacao-integrada.md`)

**Recursos genéricos: refazer por manipulação direta** (verificação de 30/12, com foto das figuras; pedido do Gabriel: nada genérico)
Defeito comum: botões e passos − e + acima de um gráfico, com parágrafo embaixo. Modelo a seguir: Análise qualitativa, Carnot (`CarnotMaquina.svelte`) e os módulos de 29/12; regras em `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`. Um módulo por sessão; modelos e dados de `src/lib` e `src/data` ficam, muda a figura.
_Refazer inteiro_
- [x] (30/12, conferido no navegador) Bioquímica: água, tampões e aminoácidos
- [x] (30/12, conferido no navegador) Físico-Química: potencial químico e fases puras
- [x] (30/12, conferido no navegador) Bioquímica: estrutura de proteínas
- [x] (30/12, conferido no navegador) Química Geral: mol e estequiometria
- [x] (30/12, conferido no navegador) Físico-Química: primeira lei e termoquímica
- [x] (30/12, conferido no navegador) Físico-Química: gases reais
- [x] (30/12, conferido no navegador) Analítica: volumetria ácido-base
- [x] (30/12, conferido no navegador) Analítica: volumetria de precipitação
- [x] (30/12, conferido no navegador) Analítica: volumetria de complexação
- [x] (30/12, conferido no navegador) Analítica: volumetria redox
- [x] (30/12, conferido no navegador) Analítica: gravimetria
- [ ] Analítica: atividade e equilíbrios (γ por cima da figura dos íons)
- [ ] Analítica: calibração e validação
- [ ] Analítica: estatística (a âncora arrasta; as outras são gráfico e botão)
- [ ] Instrumental: absorção atômica (chama e forno viraram retângulos; textos sobrepostos)
- [ ] Instrumental: emissão atômica, ICP e preparo (tocha e cones simplificados; rótulos cortados na escolha da técnica)
- [ ] Instrumental: espectrofotometria UV-Vis (aparelho em caixas de texto)
- [ ] Instrumental: sinais e instrumentação óptica (textos sobrepostos em quatro figuras)
- [ ] Instrumental: infravermelho e Raman
- [ ] Instrumental: luminescência molecular
- [ ] Instrumental: potenciometria (nenhum eletrodo desenhado)
- [ ] Instrumental: voltametria (rótulos sobrepostos na célula de três eletrodos)
- [ ] Instrumental: condutimetria e coulometria (equação por cima dos eletrodos no Karl Fischer)
- [ ] Instrumental: preparo e teoria cromatográfica
- [ ] Instrumental: cromatografia gasosa (a rampa arrastável fica; textos sobrepostos no injetor)
- [ ] Instrumental: CLAE, eletroforese e hifenados (pico desenhado por cima do capilar)
_Refazer em parte_
- [ ] Orgânica: substituição e eliminação (fica a âncora; saem as barras, a matriz de botões e o cicloexano plano com rótulos sobrepostos)
- [ ] Físico-Química: segunda lei (fica o Carnot; refazer as outras cinco)
- [ ] Orgânica: alcanos e conformação (ficam as projeções de Newman; a cadeira está desenhada como losango)
- [ ] Química Geral: reações em solução (fica a bureta; a figura da diluição aparece duas vezes)
- [ ] Química Geral: matéria, medidas e segurança (ficam a leitura do menisco e os pictogramas oficiais)
- [ ] Química Geral: gases (ficam os pistões; trocar botões de temperatura pelo termômetro que se arrasta)
- [ ] Orgânica: estrutura e ressonância (ficam as setas curvas)
- [ ] Orgânica: estereoquímica (fica a molécula que gira)
- [ ] Bioquímica: enzimas (fica a curva que se arrasta; conferir as outras quatro, que não saíram na foto)
_Conferir com o olho_
- [ ] Módulos de 29/12 e Inorgânica: medidos pelo código, vistos só por amostra (cinco e três); já notado: rótulo "corrente" sobre a curva em eletroquímica dinâmica e "glicose" sobre o degrau na glicólise

**Banco de questões oficiais** (`docs/briefings/banco-de-questoes-oficiais.md`; as questões interativas atuais continuam)
- [x] Localizar as provas: 39 com gabarito, 1.580 questões no índice (29/12; `ferramentas/provas-oficiais/`)
- [x] Transcrever as 39 provas, cada questão comparada com a imagem da página (29/12; `src/content/provas-oficiais/`)
- [x] Página "Provas oficiais" em `/questoes/provas`, com filtros por banca e ano, página das anuladas e teste automático (29/12, conferida no navegador)
- [ ] Redesenhar em SVG as 239 figuras que faltam (descrição de cada uma em `figurasPendentes`); as questões entram na página quando a figura fica pronta. Pictogramas GHS só os oficiais
- [ ] Marcar tema e módulo de cada questão, separar as que não são de Química, criar o filtro por tema e o "Como isso cai em prova" nos módulos
- [ ] Anuladas: escrever a discussão química, com livro, edição e página
- [ ] EUQ, com a seção de questões anuladas (falta o caderno das provas)
- [ ] Seleções de mestrado e mais concursos, uma banca por vez (depois de o Gabriel conferir a página)

**Depois da inauguração: questões e revisão** (`docs/briefings/plataforma-revisao-e-questoes.md`)
- [x] (30/12, conferido no navegador) Questões do tipo diagrama (43): fichas que se tocam ou se arrastam até a lacuna, no lugar do `<select>`; as fórmulas das opções agora aparecem desenhadas
- [ ] Dica socrática como primeiro passo das dicas
- [ ] Questões dos tipos `flashcard` e `lacuna`
- [ ] Selo "Cai em prova", com fonte e revisão

**Depois da inauguração: exploração** (`docs/briefings/plataforma-exploracao-e-conteudo.md`, uma por sessão)
- [ ] Prévia jogável do Montador de geometria na página inicial
- [ ] Formulário de equações por trilha
- [ ] Espectro de emissão na tabela periódica (NIST ASD)
- [ ] Galeria própria de grupos de ponto (simetria)
- [ ] Página "Para além da sala de aula"
<!-- fila:fim -->

## 2. Com o Gabriel por perto (o script não faz)
- [ ] Auditoria de UX do site inteiro e correção dos avisos moderados: só no fim, com todas as tarefas prontas (decisão do Gabriel, repetida em 28/12). A ferramenta já inclui as bancadas (antes e dentro do 3D) e a Biblioteca. Já visto na bancada da dureza: ordem dos títulos (`#t-met`), duas regiões com o mesmo nome ("Discussão do experimento") e botões de fórmula com 30 px no celular
- [~] Conta, parte 2, página `/equipe` e dados reais: no ar desde 02/01/2027 (`e19666c`), com as migrações `0005` e `0006`. Falta o teste do Gabriel com conta real e, se ele quiser, ligar a entrada com Google
- [ ] Dados reais, próximas etapas: ler o relatório (PDF ou DOCX) no navegador para preencher as massas, sem enviar o arquivo; incluir experimentos de titulação e de absorbância (`src/lib/dados-reais.ts`)
- [ ] Teste manual com leitor de tela

## 3. Esperam uma decisão ou um material do Gabriel (ver `COMECE_AQUI.md`)
- [ ] Mudar para `disponivel` os equipamentos, quando o Gabriel liberar (bancadas liberadas em 28/12)
- [ ] Defeitos pequenos anotados sem descrição: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demonstração do Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada do Co(acac)₃
- [ ] Orgânica: cromatografia em camada delgada na bancada do AAS (`docs/briefings/complemento-bancada-aas-camada-delgada.md`): espera a conferência dessa bancada; faltam os Rf do AAS e do ácido salicílico (procurados de novo em 28/12: só relatórios de aluno; PMC6320878 não abriu). A cuba, a placa e a lâmpada UV já existem (`src/lab/cena/funilSeparacao.ts` e `PlacaCcd.svelte`)
- [ ] Calibração com padrões arrastáveis
- [ ] Radar de eventos (`docs/planos/RADAR_DE_EVENTOS.md`): faltam os links oficiais
- [ ] Curadoria de pesquisas recentes (`docs/planos/CURADORIA_PESQUISAS.md`): falta o nome da página
- [!] (28/12: nenhuma tela pede hoje; vidrarias já redesenhadas, equipamentos e pictogramas fora; usar quando uma figura precisar) Imagens livres (`biblioteca-imagens/selecionadas/`, 81): ícones direto, as demais no estilo do site, com crédito em `/creditos`. Pular os pictogramas (usar os oficiais) e os equipamentos (precisam do aparelho real como referência)

## 4. Ideias (só com o OK do Gabriel)
- [ ] Entregas 4 a 8 de `docs/briefings/plataforma-praticar-e-desempenho.md`: meta do dia, estudar em cartões, percurso da trilha, folha para imprimir e processos seletivos com conteúdo
- [ ] Avaliar o BondSmith (MIT) para desenhar moléculas
- [ ] Perfil de professor (e-mail institucional, Lattes/ORCID) e materiais CC BY
- [ ] Vídeo curto por módulo com comentários moderados, depois da conta

## 5. Feito desde 26/12
- [x] Navegação e página inicial refeitas (02/01/2027): lista única em `src/lib/navegacao.ts`, quantidades em `src/lib/contagens.ts`; `navegacao.test.ts` reprova página principal fora do menu ou da inicial
- [x] Conta, parte 1, testada pelo Gabriel com uma conta real (02/01/2027)
- [x] Minha revisão (02/01/2027): questões erradas voltam em 1, 3, 7 e 14 dias, em `/progresso` e no filtro “Revisar hoje” de `/questoes`; calculada das respostas, sem usar a tabela `revisoes`
- [x] Bancada de cinética enzimática, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peça nova `src/lab/cena/micropipeta.ts`
- [x] Praticar e desempenho (28/12, entregas 1 a 3 de `docs/briefings/plataforma-praticar-e-desempenho.md`): `src/lib/respostas.ts`, `/questoes` com treino de 10, acertos e "Vale rever" em `/progresso`. As respostas ainda não vão para a conta (parte 2)
- [x] Ordem das alternativas embaralhada na construção, `src/lib/embaralhar.ts` (28/12): a certa era a primeira em 115 de 129
- [x] Questão da extração ácido-base no módulo de estrutura e ressonância (28/12), com fenol no lugar do 4-clorofenol, cujo pKa não foi confirmado no acervo
- [x] Bancada de precipitação e condutividade, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peça nova `src/lab/cena/condutivimetro.ts`
- [x] Push de 28/12 (`8c53fa3`): site atualizado com a busca, a estante, as bancadas liberadas e a correção da lei de Charles
- [x] Nove bancadas liberadas pelo Gabriel (28/12)
- [x] Réguas arrastáveis e controles na cena no Al(acac)₃ e nos carboxilatos de cobre (28/12)
- [x] Alvos de toque (28/12): nos módulos, `src/lib/toque-proximo.ts` aciona o botão mais próximo a até 22 px do dedo; a auditoria ainda lista esses botões porque mede só o desenho. Ficam estreitas as metades de caixa de orbital (26 px) e as casas do mapa do par inerte (24 px)
- [x] Trilha por ementa (28/12): sinônimos e agenda até as provas, com véspera de revisão
- [x] Busca no site inteiro (28/12): barra de vidro no topo que nasce da lupa (⌘K/Ctrl+K), sugestões, sinônimos e erros de digitação; índice `src/pages/busca.json.ts`, lógica `src/lib/busca.ts`
- [x] Referências dos módulos e trilha por ementa ligadas à ficha da obra na Biblioteca (28/12, `ferramentas/links-biblioteca.mjs`)
- [x] Barra lateral: o nome abre a página da seção e só a seta expande; tema dentro dela. Trilhas e laboratório em fileiras que deslizam (`src/components/Fileira.astro`), com o progresso abaixo do título (28/12)
- [x] Bancada da titulação da glicina, em breve (28/12): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`); peça nova `src/lab/cena/cubaEletroforese.ts`
- [x] Conta, parte 1, só o código (28/12, `ab2a8f4`)
- [x] Bancada da extração ácido-base, em breve (28/12, `dad2db2`): espera a conferência do Gabriel (`docs/revisoes/ROTEIRO_CONFERENCIA.md`)
- [x] Ficha das figuras responde ao toque mais próximo, lei de Charles não quebra mais a figura e ferramenta que toca nos controles de todos os módulos, `ferramentas/tocar-em-tudo.mjs` (28/12, `7eb4330`)
- [x] Biblioteca: estante virtual com abas, busca, filtros, grade e ficha (28/12, `21c758b`)
- [x] Ilustrações aprovadas no site (28/12): vidrarias em 12 figuras (`visuais/VidrariaSvg`, `BequerSvg`) e quatro esquemas de Inorgânica (`ilustracoes/EsquemasInorganica`: duro × mole, macrociclos, ferroceno, acoplamento vibrônico). As outras pranchas repetem figuras interativas que já estão nos módulos e não as substituem. Sem figura que os use ainda: Büchner, Liebig, balão de fundo redondo, estante de tubos e frasco
