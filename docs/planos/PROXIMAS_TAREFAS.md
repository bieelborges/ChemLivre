# Próximas tarefas do Claude (lista única, em ordem)

> Atualizada em 28/12/2026.
> Um item por sessão; ajustes pequenos podem ir em sequência. O que depende do Gabriel está em `COMECE_AQUI.md`.
> Marcas: `[ ]` aberta · `[~]` em andamento (com nota) · `[x]` feita (com o commit) · `[!]` travada (com o motivo).
> O que já foi feito até 26/12/2026: `docs/arquivo/planos/proximas-tarefas-ate-2026-12-26.md`.
> Bancadas: `docs/moldes/MOLDE_BANCADA.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md`; controles na própria cena (arrastar, com teclado), sem botões +/−; entram `em-breve`. Sem briefing? Escrever antes, por `docs/briefings/_modelo.md`, com livro e página.
> Módulos: `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.

## 1. Fila (o script `ferramentas/rodar-fila.sh` lê só esta seção, de cima para baixo)
<!-- fila:inicio -->
**Até a inauguração (01/01/2027)**: a conta, parte 1, vem antes de tudo, com o Gabriel (seção 2)
- [ ] Busca no site inteiro, com índice próprio e leve feito no build (sem Pagefind por enquanto): conceitos, cenas, módulos, bancadas, equipamentos, Biblioteca e processos seletivos. Lupa no cabeçalho (no celular, tela cheia) e atalho ⌘K/Ctrl+K; resultados por tipo, com link direto para a cena; aceita falta de acento, erros pequenos e sinônimos (HPLC/CLAE, aspirina/AAS, Kps). O índice só carrega ao abrir a busca
- [x] (28/12; faltam os links que apontam para ela, vindos dos módulos e da trilha por ementa) Estante virtual com abas, busca, filtros, grade e filtros no endereço (`docs/briefings/plataforma-estante-virtual.md`)
- [~] Alvos de toque pequenos e avisos moderados de `docs/revisoes/auditoria-ux.md`: trilhas de Química Geral, Orgânica, Físico-Química e Bioquímica feitas em 28/12 (de 201 para 76); faltam as peças comuns `TermometroSvg` e `PistaoSvg` (a maioria do que sobrou), as demais trilhas e os avisos moderados

**Bancadas, por equipamento em comum** (uma por sessão, nesta ordem; a primeira de cada grupo faz a peça nova num arquivo próprio de `src/lab/cena/`, e as seguintes só a importam; resolver antes a seção "Pendente de fonte" do briefing)

_Em andamento_
- [x] (28/12; `em-breve`, falta a conferência do Gabriel) Orgânica: extração ácido-base (`docs/briefings/bancada-organica-extracao-acido-base.md`), copiando a da síntese do AAS

_1. Bureta, agitador e pHmetro (já prontos; novo: condutivímetro)_
- [ ] Bioquímica: titulação da glicina (pKa e pI) (`docs/briefings/bancada-bioquimica-titulacao-da-glicina.md`)
- [ ] Química Geral: reações em solução (precipitação e condutividade) (`docs/briefings/bancada-quimica-geral-precipitacao-e-condutividade.md`)

_2. Espectrofotômetro e cubetas (já prontos; novo: micropipeta, que serve às duas)_
- [ ] Bioquímica: cinética enzimática (`docs/briefings/bancada-bioquimica-cinetica-enzimatica.md`)
- [ ] Bioquímica: dosagem de proteínas por Bradford com curva de calibração (`docs/briefings/bancada-bioquimica-dosagem-de-proteinas-bradford.md`)

_3. Temperatura (novo: termômetro com gráfico ao vivo, feito na calorimetria e reaproveitado; depois o banho termostático)_
- [ ] Físico-Química: calorimetria (constante do calorímetro e entalpia de neutralização) (`docs/briefings/bancada-fq-calorimetria-de-neutralizacao.md`)
- [ ] Físico-Química: crioscopia (massa molar), depois da calorimetria (`docs/briefings/bancada-fq-crioscopia-massa-molar.md`)
- [ ] Físico-Química: cinética e Arrhenius (`docs/briefings/bancada-fq-cinetica-arrhenius.md`)

_4. Filtração a vácuo, estufa e ponto de fusão (já prontos; novo: funil com papel pregueado e capela)_
- [ ] Orgânica: recristalização da acetanilida e ponto de fusão (`docs/briefings/bancada-organica-recristalizacao-da-acetanilida.md`)
- [ ] Bioquímica: isolamento da caseína do leite no ponto isoelétrico, depois da glicina (`docs/briefings/bancada-bioquimica-caseina-do-leite.md`)
- [ ] Orgânica: condensação aldólica cruzada (`docs/briefings/bancada-organica-aldolica-cruzada.md`)
- [ ] Química Geral: ciclo do cobre (estequiometria e rendimento) (`docs/briefings/bancada-quimica-geral-ciclo-do-cobre.md`)

_5. Funil de separação e cuba de cromatografia (vêm da extração ácido-base; novo: montagem de refluxo e destilação)_
- [ ] Bioquímica: cromatografia de aminoácidos em papel com ninidrina (`docs/briefings/bancada-bioquimica-cromatografia-de-aminoacidos.md`)
- [ ] Físico-Química: diagrama ternário (`docs/briefings/bancada-fq-diagrama-ternario.md`)
- [ ] Orgânica: esterificação de Fischer (acetato de isoamila), depois da extração ácido-base (`docs/briefings/bancada-organica-esterificacao-de-fischer.md`)

_6. Proveta e leitura de volume (novo: proveta e, depois, o tubo de coleta de gás)_
- [ ] Química Geral: medidas, algarismos significativos e densidade (`docs/briefings/bancada-quimica-geral-medidas-e-densidade.md`)
- [ ] Química Geral: volume molar de gás (Mg + HCl com coleta de H₂) (`docs/briefings/bancada-quimica-geral-volume-molar-do-hidrogenio.md`)

_7. Peças próprias, sem reaproveitamento (placas de Petri; bico de Bunsen e espectroscópio)_
- [ ] Físico-Química: corrosão galvânica (`docs/briefings/bancada-fq-corrosao-galvanica.md`)
- [ ] Química Geral: teste de chama e espectros de linhas (`docs/briefings/bancada-quimica-geral-teste-de-chama.md`)

**Melhorias no que já existe**
- [ ] Controles na cena também nas bancadas antigas (espátula e estufa do Al(acac)₃ etc.)
- [ ] Análise qualitativa: achar a fonte da cor do FeS
- [ ] Trilha por ementa: sinônimos, conceitos de todas as trilhas e datas de prova virando agenda de revisão
- [ ] Módulos seguintes das trilhas de Orgânica, Físico-Química, Química Geral e Bioquímica, um por sessão (`docs/planos/PLANO_*.md`)

**Depois da inauguração: questões e revisão** (`docs/briefings/plataforma-revisao-e-questoes.md`)
- [ ] Dica socrática como primeiro passo das dicas
- [ ] Questões dos tipos `flashcard` e `lacuna`
- [ ] Caderno de erros / "Minha revisão" em `/progresso`
- [ ] Selo "Cai em prova", com fonte e revisão

**Depois da inauguração: exploração** (`docs/briefings/plataforma-exploracao-e-conteudo.md`, uma por sessão)
- [ ] Prévia jogável do Montador de geometria na página inicial
- [ ] Formulário de equações por trilha
- [ ] Espectro de emissão na tabela periódica (NIST ASD)
- [ ] Galeria própria de grupos de ponto (simetria)
- [ ] Página "Para além da sala de aula"
<!-- fila:fim -->

## 2. Com o Gabriel por perto (o script não faz)
- [~] **Prioridade até 01/01:** conta, parte 1 (`docs/briefings/plataforma-conta-e-lancamento.md`): código pronto em 28/12 (sincronização, código de 6 dígitos, contato privado, arquivo da migration `0003`); faltam os passos do Gabriel em `COMECE_AQUI.md` e, por último, as chaves no build
- [ ] Conta, parte 2 (mesmo briefing): trilhas salvas, revisão espaçada sincronizada, nome de exibição, exportar dados e login com Google
- [ ] Página `/equipe`: fila de conferência, só para quem tem papel de equipe
- [ ] Teste manual com leitor de tela

## 3. Esperam uma decisão ou um material do Gabriel (ver `COMECE_AQUI.md`)
- [ ] Mudar para `disponivel` as bancadas e os equipamentos liberados
- [ ] Defeitos pequenos anotados sem descrição: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demonstração do Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada do Co(acac)₃
- [ ] Orgânica: cromatografia em camada delgada na bancada do AAS (`docs/briefings/complemento-bancada-aas-camada-delgada.md`): espera a conferência dessa bancada; faltam os Rf do AAS e do ácido salicílico
- [ ] Calibração com padrões arrastáveis
- [ ] Radar de eventos (`docs/planos/RADAR_DE_EVENTOS.md`): faltam os links oficiais
- [ ] Curadoria de pesquisas recentes (`docs/planos/CURADORIA_PESQUISAS.md`): falta o nome da página
- [!] (28/12: nenhuma tela pede hoje; vidrarias já redesenhadas, equipamentos e pictogramas fora; usar quando uma figura precisar) Imagens livres (`biblioteca-imagens/selecionadas/`, 81): ícones direto, as demais no estilo do site, com crédito em `/creditos`. Pular os pictogramas (usar os oficiais) e os equipamentos (precisam do aparelho real como referência)

## 4. Ideias (só com o OK do Gabriel)
- [ ] Avaliar o BondSmith (MIT) para desenhar moléculas
- [ ] Perfil de professor (e-mail institucional, Lattes/ORCID) e materiais CC BY
- [ ] Vídeo curto por módulo com comentários moderados, depois da conta

## 5. Feito desde 26/12
- [x] Ilustrações aprovadas no site (28/12): vidrarias em 12 figuras (`visuais/VidrariaSvg`, `BequerSvg`) e quatro esquemas de Inorgânica (`ilustracoes/EsquemasInorganica`: duro × mole, macrociclos, ferroceno, acoplamento vibrônico). As outras pranchas repetem figuras interativas que já estão nos módulos e não as substituem. Sem figura que os use ainda: Büchner, Liebig, balão de fundo redondo, estante de tubos e frasco
