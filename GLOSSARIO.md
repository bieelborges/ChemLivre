# Glossário — conceitos de programação do projeto

> Cada termo novo que aparecer no projeto entra aqui, com uma analogia.
> Use este arquivo como consulta rápida.

## Fase 0

**Git**
Programa que guarda o histórico de todas as versões dos arquivos do projeto.
*Analogia:* um caderno de laboratório em que cada página registra o que mudou, quando e por quê.
Dá para voltar a qualquer página anterior.

**Repositório (repo)**
A pasta do projeto acompanhada pelo Git, com todo o histórico guardado numa subpasta oculta `.git/`.
*Analogia:* o armário do laboratório com o caderno e todas as amostras catalogadas.

**Commit**
Uma "fotografia" registrada do projeto num momento, com uma mensagem explicando a mudança.
*Analogia:* uma entrada datada e assinada no caderno de laboratório ("adicionei 5 mL de HCl 0,1 mol L⁻¹").

**Staging (`git add`)**
A etapa de escolher quais mudanças entram no próximo commit.
*Analogia:* separar na bancada as amostras que vão para a análise antes de registrá-las no caderno.

**`.gitignore`**
Arquivo com a lista do que o Git deve ignorar (nunca guardar nem enviar).
*Analogia:* a etiqueta "NÃO RETIRAR DO LABORATÓRIO" em reagentes controlados. No nosso caso, a pasta `referencias/`.

**Branch (ramo)**
Uma linha paralela de trabalho. A principal se chama `main`.
*Analogia:* testar uma nova rota de síntese num balão separado, sem estragar a reação principal;
se der certo, você junta (*merge*) ao processo principal.

**Remoto (remote) / GitHub**
Uma cópia do repositório guardada na internet. O GitHub é o serviço que hospeda essa cópia; `origin` é o apelido dela.
*Analogia:* o arquivo central do departamento, onde fica a cópia oficial do caderno.

**Push / Pull**
`push` envia seus commits para o GitHub; `pull` traz para o seu Mac o que mudou lá.
*Analogia:* entregar e retirar páginas no arquivo central.

**Terminal**
Janela onde você digita comandos de texto para o computador.
*Analogia:* falar diretamente com o técnico do laboratório em vez de apertar botões no painel do equipamento.

**Gerador de site estático (Astro)**
Programa que transforma arquivos de texto (Markdown) e moldes de página em um site pronto (HTML),
antes de publicar. O site final não precisa de servidor ligado calculando nada.
*Analogia:* uma gráfica que recebe seu texto e um modelo de diagramação e entrega a apostila impressa.
O leitor só lê o resultado.

**Markdown**
Formato de texto simples com marcações leves (`# Título`, `**negrito**`, `- item`).
*Analogia:* a "taquigrafia" da formatação: você escreve rápido e o computador diagrama.

**JSON**
Formato de texto para dados estruturados (chave: valor). Vamos usá-lo para as questões.
*Analogia:* uma ficha de cadastro padronizada, com os mesmos campos preenchidos em cada ficha.

**Licença (MIT / CC BY 4.0)**
Documento que diz o que os outros podem fazer com seu trabalho. MIT vale para o código; CC BY 4.0 para o conteúdo
(qualquer um pode usar e adaptar, desde que dê o crédito).
*Analogia:* as regras de uso de um equipamento compartilhado ("use à vontade, mas registre no livro").

## Fase 0 — revisão (13/11/2026)

**Componente**
Peça de página reutilizável, que recebe parâmetros (chamados *props*). Ex.: `<Molecula3D arquivo="SF4" />`.
*Analogia:* uma função em Python: você escreve uma vez e chama com argumentos diferentes.

**MDX**
Markdown que aceita componentes no meio do texto.
*Analogia:* uma apostila em que, no meio do parágrafo, você cola um modelo molecular de verdade.

**Ilha (Astro) e `client:visible`**
Parte interativa de uma página estática. Com `client:visible`, o JavaScript dela só é baixado quando ela aparece na tela.
*Analogia:* a capela do laboratório só liga a exaustão quando alguém abre a janela dela, não o dia inteiro.

**Framework de componentes (Svelte, React)**
"Linguagem" para escrever componentes interativos. Escolheremos só um para o projeto inteiro.
*Analogia:* o padrão de juntas esmerilhadas da vidraria: qualquer um funciona, mas misturar padrões complica a montagem.

**SVG**
Formato de imagem feita de formas descritas em texto (linhas, círculos), que não perde qualidade ao ampliar
e pode reagir a cliques. Base dos nossos diagramas.
*Analogia:* um desenho técnico com régua e compasso, em vez de uma foto.

**WebGL / Three.js**
WebGL é o recurso do navegador para desenhar 3D usando a placa de vídeo; Three.js é a biblioteca que facilita usá-lo.
*Analogia:* WebGL é o espectrofotômetro "cru"; Three.js é o software que vem com ele e já traz os botões prontos.

**Versão simplificada (*fallback*)**
Alternativa mais leve exibida quando o aparelho não aguenta o recurso completo.
*Analogia:* quando falta o espectrofotômetro, você usa a escala de cor visual: menos precisa, mas funciona.

**Tokens de design**
Nomes para as cores, tamanhos e fontes da marca (ex.: `--cor-destaque`). Trocar o modo claro pelo escuro é trocar os valores dos tokens.
*Analogia:* rótulos padronizados das soluções estoque: a receita usa "solução A", e você decide o que há no frasco.

**Proveniência de dados**
Registro de onde veio cada número (referência, DOI) e se já foi revisado.
*Analogia:* a etiqueta da amostra com origem, data e responsável.

**Subsetting de fonte**
Recortar o arquivo de uma fonte tipográfica para levar só os caracteres usados (português), deixando-o mais leve.
*Analogia:* levar para a aula prática só os reagentes do roteiro, não o almoxarifado inteiro.

**Expressão regular (*regex*)**
Um "molde" de texto que o computador usa para achar padrões, como "8 dígitos seguidos" (matrícula) ou "algo@algo.com" (e-mail).
*Analogia:* um teste de identificação de íons: reconhece com segurança o que tem reação característica, mas não identifica
o que não tem (nomes de pessoas não têm "reação característica").

**Processamento no navegador (*client-side*)**
Quando o próprio computador ou celular do aluno faz o trabalho e nada é enviado pela internet.
*Analogia:* fazer a análise na própria bancada em vez de mandar a amostra para um laboratório externo: a amostra nunca sai da sua mão.

**Metadados**
Informações escondidas dentro de um arquivo: autor, data de criação, programa usado. Não aparecem na página, mas vão junto com ele.
*Analogia:* a etiqueta colada no fundo do frasco: você não vê de frente, mas quem pegar o frasco lê.

**npm e dependências**
O npm baixa as bibliotecas que o projeto usa (as *dependências*) para a pasta `node_modules/`. A lista fica no
`package.json`, e as versões exatas no `package-lock.json`.
*Analogia:* o `package.json` é a lista de reagentes do roteiro; o `package-lock.json` anota o lote e o fabricante
de cada um, para que o experimento dê o mesmo resultado em qualquer laboratório.

**Construção (*build*)**
O momento em que o Astro transforma textos e componentes em páginas HTML prontas, na pasta `dist/`.
*Analogia:* a síntese: dos reagentes (arquivos-fonte) sai o produto (o site), que é o que vai para o "frasco" público.

**Servidor de desenvolvimento (`npm run dev`)**
Uma versão do site que roda só no seu computador e se atualiza a cada mudança que você salva.
*Analogia:* a bancada de testes, antes de levar o resultado para a apresentação.

**Coleção de conteúdo e esquema**
Uma *coleção* é um grupo de arquivos do mesmo tipo (os 16 módulos). O *esquema* (`src/content.config.ts`) diz quais
campos cada arquivo precisa ter; se faltar um, a construção para e aponta o erro.
*Analogia:* o formulário padrão do caderno de laboratório: sem data, massa ou responsável, o registro não é aceito.

**GitHub Actions**
Robôs do GitHub que executam tarefas sozinhos quando algo acontece no repositório. O nosso constrói e publica o site
a cada envio (`push`).
*Analogia:* o técnico do laboratório que, toda vez que chega uma amostra, já faz a análise de rotina.

**Overrides (npm)**
Uma regra no `package.json` que obriga todas as bibliotecas a usarem a mesma versão de uma dependência. Usamos para
haver um só KaTeX no projeto.
*Analogia:* padronizar uma solução estoque para todo o laboratório, em vez de cada bancada preparar a sua.

## Fase 1 — arrumação antes de fechar a fase (24/11/2026)

**Curinga (`*`) no `.gitignore`**
Um `*` numa regra vale por "qualquer sequência de caracteres". `Chem Livre*Esbo*o do site.html` pega o arquivo mesmo
que o macOS tenha gravado o "ç" ou o travessão de um jeito diferente por dentro.
*Analogia:* procurar no inventário do almoxarifado por "sulfato de *" em vez de digitar o nome exato de cada frasco.

**Permissões de arquivo e `core.fileMode`**
Cada arquivo tem "permissões" (quem pode ler, gravar ou executar). Ao mover a pasta entre lugares (OneDrive, home),
o macOS mudou essas permissões, e o Git passou a achar que 160 arquivos tinham mudado, sem nenhuma letra diferente.
`git config core.fileMode false` manda o Git ignorar só as permissões.
*Analogia:* trocar a etiqueta de "uso restrito" de um frasco: o reagente dentro é o mesmo.

**Hash (impressão digital de um arquivo)**
Um código curto calculado a partir de todos os bytes do arquivo (usamos o MD5). Dois arquivos com o mesmo hash são
cópias exatas, mesmo com nomes diferentes. Foi assim que achamos as duplicatas do acervo.
*Analogia:* o espectro de uma substância: dois frascos com espectros idênticos têm o mesmo conteúdo, seja qual for o rótulo.

**rₑ, r₀ e μₑ, μ₀ (definições de distância e de dipolo)**
A molécula vibra o tempo todo, então "o comprimento da ligação" depende de como se mede. rₑ é a distância no
**equilíbrio**, no fundo do poço de energia potencial (um valor extrapolado); r₀ é a média no estado vibracional
fundamental. O mesmo vale para o dipolo (μₑ, μ₀). Por isso CRC e NIST diferem na terceira casa decimal.
*Analogia:* medir a altura de uma criança que não para de pular: você pode estimar a altura "parada" (rₑ) ou tirar
a média durante os pulos (r₀). Os dois números estão certos; só respondem a perguntas diferentes.

**Carregamento sob demanda (*import* dinâmico)**
Em vez de baixar uma biblioteca quando a página abre, o código só a busca quando o aluno pede (ex.: "Ativar 3D").
*Analogia:* deixar o espectrofotômetro desligado na bancada e só ligá-lo na hora da medida: ninguém espera a lâmpada
aquecer se não for usar.

**Projeção (3D → 2D)**
Transformar as coordenadas x, y, z de cada átomo num desenho plano, como uma foto: gira-se a molécula para um
bom ângulo e "achata-se" o eixo de profundidade. Os átomos de trás são desenhados primeiro.
*Analogia:* a sombra de um modelo de bolas e varetas na parede: a forma 3D vira um desenho 2D que ainda a revela.

**Validação ao vivo**
O componente confere a resposta a cada clique, e não só no botão "Verificar": se o aluno coloca ↑↑ num orbital, a
mensagem de Pauli aparece na hora.
*Analogia:* o professor que, passando pela bancada, avisa "esse béquer está sem rótulo" no momento, e não só na
correção do relatório.

**Momento de dipolo (convenção IUPAC)**
Vetor que mede a separação de cargas numa ligação ou molécula. Pela IUPAC, ele aponta do polo negativo (δ−) para o
positivo (δ+). Muitos livros de Química Geral desenham a seta ao contrário, para o δ−; o Chem Livre usa a IUPAC e avisa.
*Analogia:* uma bússola cujo ponteiro sempre indica onde está o "lado positivo" da molécula.

**Esquema (com união discriminada)**
O "formulário obrigatório" de cada questão: o campo `tipo` decide quais outros campos ela precisa ter (múltipla
escolha precisa de `alternativas`; slider, de `min`, `max` e `resposta`). Se faltar algo, o site não é construído.
*Analogia:* a ficha de cadastro de um reagente que muda conforme a classe: um ácido pede concentração; um sólido, pureza.

**Teste automático (Vitest)**
Um pequeno programa que confere se uma função dá a resposta esperada (ex.: "com c = 1,0 × 10⁻³ mol/L, A ≈ 0,126").
Rodando `npm run testar`, todos os testes são conferidos em segundos; se alguém mudar o modelo e quebrar a química, o
teste avisa.
*Analogia:* a solução-padrão que você mede antes das amostras: se o padrão não dá o valor certo, algo está errado no
aparelho, e você descobre antes de confiar nos resultados.

**Função pura**
Uma função cuja resposta depende só do que ela recebe (mesma entrada, mesma saída), sem mexer na tela nem guardar
estado. É por isso que dá para testá-la sozinha.
*Analogia:* uma equação no caderno: A = ε·b·c dá sempre o mesmo A para os mesmos ε, b e c.

**Motor e tela (estado separado da interface)**
O "motor" (`src/lab/motor/bancada.svelte.ts`) guarda tudo o que acontece no experimento (padrões, ajustes, leituras) e
decide quando uma etapa está cumprida; a tela só mostra o estado e chama os métodos. Por isso o motor tem testes próprios.
*Analogia:* o caderno de laboratório e o aparelho, de um lado, e a bancada onde você trabalha, do outro: quem confere o
resultado é o caderno, não a bancada.

**Gerador aleatório com semente**
Gera um "ruído" que parece aleatório mas se repete sempre que a semente é a mesma. Assim a demonstração e os testes dão
sempre os mesmos números, e o ruído continua realista (desvio de 0,3% em T).
*Analogia:* uma tabela de números aleatórios impressa: começando na mesma linha, você lê sempre a mesma sequência.

**Rótulo vivo (CSS2D)**
Uma etiqueta HTML "presa" a um objeto 3D: quando a câmera gira, ela acompanha o objeto. É assim que os balões mostram a
concentração e a lupa fica ao lado da cubeta.
*Analogia:* a etiqueta colada no balão volumétrico: você gira o balão e a etiqueta gira junto.

**Cadeia de cálculo**
Uma sequência de fórmulas em que o resultado de uma vira a entrada da próxima (M → n → c → diluição).
*Analogia:* a marcha analítica: cada etapa entrega o material pronto para a seguinte.

**Isolar uma grandeza**
Reescrever a fórmula para que a grandeza procurada fique sozinha de um lado (n·M = m → n = m/M ou M = m/n).
*Analogia:* girar a bureta para ler o menisco de frente: a informação é a mesma, só muda o ponto de vista.

**Projeção isométrica**
Desenho de um objeto 3D em que os três eixos aparecem com a mesma escala e ângulos fixos (aqui, elevação de 30°), sem ponto de fuga.
*Analogia:* a planta de uma maquete vista de cima e de lado ao mesmo tempo: nada encolhe com a distância, então dá para medir no desenho.

**Vista explodida**
Desenho em que as peças de um aparelho são afastadas ao longo do eixo por onde realmente saem, mantendo a ordem de montagem.
*Analogia:* abrir uma boneca russa e deixar cada metade ao lado da outra, na ordem.

**Ordem de pintura (painter's order)**
Regra de desenhar do mais distante para o mais próximo, para que o que está na frente cubra o que está atrás.
*Analogia:* pintar uma paisagem começando pelo céu e deixando as árvores do primeiro plano por último.

**Contrato (entre agentes)**
Documento que fixa, antes do trabalho em paralelo, os nomes dos dados, das funções e dos componentes que cada agente vai entregar ou usar (`docs/contratos/`).
*Analogia:* o projeto de uma ponte construída por duas equipes, uma de cada margem: se o encontro no meio não estiver desenhado antes, as metades não se encontram.

**Agente (subagente)**
Um assistente de IA com um papel fixo e arquivos próprios, acionado pelo Claude principal para uma tarefa específica (`.claude/agents/`).
*Analogia:* um técnico de laboratório especialista numa só técnica: faz a sua parte e devolve o relatório, em vez de tocar no experimento dos outros.

**Revisão independente**
Conferência feita por quem **não escreveu** o conteúdo: só lê, compara com a fonte e relata os problemas (`docs/revisoes/`).
*Analogia:* o revisor cego de um artigo científico: quem escreveu não se revisa, porque enxerga o que quis dizer e não o que escreveu.

**Controle plantado (em teste)**
Um caso errado de propósito, que o teste precisa reprovar; se não reprovar, o teste não vale nada.
*Analogia:* o branco de uma análise: uma amostra em que você sabe que não há analito; se o aparelho acusar algum, o aparelho está errado.

**Carga nuclear efetiva (Z_ef) e blindagem**
Z_ef é a carga positiva que um elétron realmente "sente": a carga do núcleo menos a parte cancelada (blindada) pelos outros elétrons. As regras de Slater estimam essa blindagem.
*Analogia:* uma lâmpada atrás de uma cortina: o núcleo é a lâmpada, os elétrons internos são camadas de cortina, e quem está do outro lado enxerga só uma luz fraca.

**Grupo de ponto**
O conjunto de todas as operações de simetria (giros, reflexões, inversão) que deixam uma molécula igual a ela mesma; classifica a molécula (C₂ᵥ, T_d, O_h...).
*Analogia:* o "sobrenome" de simetria de uma molécula: moléculas com o mesmo sobrenome se comportam de modo parecido em muitas propriedades.

**Orbital molecular (OM) e ordem de ligação**
OM é uma região de uma molécula, formada pela combinação de orbitais atômicos, onde os elétrons ficam. A ordem de ligação é (elétrons ligantes − antiligantes) ÷ 2.
*Analogia:* duas ondas na água que se somam (ligante) ou se cancelam (antiligante); contar quantas ajudam e quantas atrapalham diz se a ligação se sustenta.

**Paramagnetismo e diamagnetismo**
Paramagnética é a espécie com elétrons desemparelhados, atraída por um ímã; diamagnética tem todos emparelhados e é levemente repelida.
*Analogia:* pequenas bússolas soltas (desemparelhados) que se alinham ao campo, contra pares de bússolas que se anulam (emparelhados).

## Fase 5 — visual primeiro (09/12/2026)

**Popover (atributo `popover`)**
Recurso nativo do navegador que abre uma pequena caixa colada a um botão, sem precisar de código próprio para mostrar e esconder. Fecha com Esc e com clique fora, e o foco volta ao botão que a abriu.
*Analogia:* a etiqueta presa no frasco do reagente: você a lê sem tirar o frasco da bancada, e ela some quando você a afasta.

**Componente compartilhado**
Peça de interface escrita uma vez e usada em vários lugares, como o `CartaoItem` (cartão colado ao item). Corrigir a peça corrige todos os usos de uma vez.
*Analogia:* a tomada padrão do laboratório: você troca o adaptador na tomada, e não em cada aparelho ligado nela.

**Glossário clicável (`Termo`)**
Palavra do texto que, ao tocar, abre um cartão com a definição curta, a fonte e o link para o módulo onde o conceito é tratado a fundo. Os termos moram em `src/data/conceitos.json`; um termo que não existe nesse arquivo impede a construção do site.
*Analogia:* o índice remissivo de um livro-texto: a palavra leva você à página certa, e o mesmo conceito pode aparecer em mais de um capítulo.


## Fase 5 — layout da cena e equipe enxuta (11/12/2026)

**`order` (CSS)**
Propriedade que muda a ordem em que os elementos aparecem **na tela** sem mudar a ordem em que estão escritos no arquivo. Foi o que permitiu subir a legenda e o botão "Entenda melhor" para cima da figura nos 10 módulos sem editar nenhum MDX.
*Analogia:* o roteiro de aula prática lista os reagentes numa ordem, mas na bancada você os arruma na ordem em que vai usar; o roteiro (o arquivo) não muda.
