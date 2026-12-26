# Próximas tarefas do Claude (lista única, em ordem)

> Um item por sessão; ajustes pequenos podem ir em sequência. O que depende do Gabriel está em `COMECE_AQUI.md`.
> Marcas: `[ ]` aberta · `[~]` em andamento (com nota) · `[x]` feita (com o commit) · `[!]` travada (com o motivo).
> O que já foi feito até 26/12/2026: `docs/arquivo/planos/proximas-tarefas-ate-2026-12-26.md`.
> Bancadas: `docs/moldes/MOLDE_BANCADA.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md`; controles na própria cena (arrastar, com teclado), sem botões +/−; entram `em-breve`. Sem briefing? Escrever antes, por `docs/briefings/_modelo.md`, com livro e página.
> Módulos: `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.

## 1. Fila (o script `ferramentas/rodar-fila.sh` lê só esta seção, de cima para baixo)
<!-- fila:inicio -->
**Bancadas com briefing pronto**
- [ ] Orgânica: extração ácido-base (`docs/briefings/bancada-organica-extracao-acido-base.md`), copiando a da síntese do AAS
- [ ] Orgânica: condensação aldólica cruzada (`docs/briefings/bancada-organica-aldolica-cruzada.md`)
- [ ] Físico-Química: cinética e Arrhenius (`docs/briefings/bancada-fq-cinetica-arrhenius.md`)
- [ ] Físico-Química: corrosão galvânica (`docs/briefings/bancada-fq-corrosao-galvanica.md`)
- [ ] Físico-Química: diagrama ternário (`docs/briefings/bancada-fq-diagrama-ternario.md`)
- [ ] Bioquímica: cinética enzimática (`docs/briefings/bancada-bioquimica-cinetica-enzimatica.md`)

**Bancadas que ainda precisam de briefing** (meta: 5 por trilha)
- [ ] Química Geral: medidas, algarismos significativos e densidade
- [ ] Química Geral: ciclo do cobre (estequiometria e rendimento)
- [ ] Química Geral: volume molar de gás (Mg + HCl com coleta de H₂)
- [ ] Química Geral: reações em solução (precipitação e condutividade)
- [ ] Química Geral: teste de chama e espectros de linhas
- [ ] Orgânica: esterificação de Fischer (acetato de isoamila), refluxo e destilação
- [ ] Orgânica: recristalização da acetanilida e ponto de fusão
- [ ] Orgânica: cromatografia em camada delgada (CCD) na bancada do AAS
- [ ] Físico-Química: calorimetria (constante do calorímetro e entalpia de neutralização)
- [ ] Físico-Química: crioscopia (massa molar)
- [ ] Bioquímica: titulação da glicina (pKa e pI)
- [ ] Bioquímica: isolamento da caseína do leite no ponto isoelétrico
- [ ] Bioquímica: dosagem de proteínas (biureto ou Bradford) com curva de calibração
- [ ] Bioquímica: cromatografia de aminoácidos em papel com ninidrina

**Melhorias no que já existe**
- [ ] Controles na cena também nas bancadas antigas (espátula e estufa do Al(acac)₃ etc.)
- [ ] Alvos de toque pequenos (387 itens) e avisos moderados de `docs/revisoes/auditoria-ux.md`
- [ ] Análise qualitativa: achar a fonte da cor do FeS
- [ ] Trilha por ementa: sinônimos, conceitos de todas as trilhas e datas de prova virando agenda de revisão
- [ ] Busca no site inteiro (Pagefind e atalho ⌘K): módulo, bancada, equipamento e termo
- [ ] Módulos seguintes das trilhas de Orgânica, Físico-Química, Química Geral e Bioquímica, um por sessão (`docs/planos/PLANO_*.md`)
<!-- fila:fim -->

## 2. Com o Gabriel por perto (o script não faz)
- [ ] Conta: sincronizar o progresso entre navegador e conta, sem perder nada, e a revisão espaçada; depois pôr as chaves `PUBLIC_SUPABASE_*` como secrets e no build (`.github/workflows/publicar.yml`). Guia: `docs/planos/SUPABASE.md`
- [ ] Página `/equipe`: fila de conferência, só para quem tem papel de equipe
- [ ] Teste manual com leitor de tela

## 3. Esperam uma decisão ou um material do Gabriel (ver `COMECE_AQUI.md`)
- [ ] Pôr no site as ilustrações redesenhadas que ele aprovar (68 prontas em `docs/ilustracoes/lotes/`, nenhuma em uso) e aproveitar as 81 imagens livres (`biblioteca-imagens/selecionadas/`), com crédito em `/creditos`
- [ ] Mudar para `disponivel` as bancadas e os equipamentos liberados
- [ ] Defeitos pequenos anotados sem descrição: fluxograma, `QuadroAmpliado`, 4º quadro no celular, CSS do `ReprodutorDemonstracao`, "Voltar" da demonstração do Al(acac)₃, `banhoDeGelo`, aviso duplicado na bancada do Co(acac)₃
- [ ] Calibração com padrões arrastáveis
- [ ] Radar de eventos (`docs/planos/RADAR_DE_EVENTOS.md`): faltam os links oficiais
- [ ] Curadoria de pesquisas recentes (`docs/planos/CURADORIA_PESQUISAS.md`): falta o nome da página

## 4. Ideias (só com o OK do Gabriel)
- [ ] "Cai em prova": frequência de cada tema em provas públicas, contada por nós, com fonte
- [ ] Questões: cartão "lembrei / não lembrei" e de omitir palavra (nomenclatura)
- [ ] Caderno de erros / "Minha revisão"
- [ ] Dica socrática como primeiro passo das dicas
- [ ] Formulário de equações por trilha, com fonte e link para o módulo
- [ ] Prévia jogável na página inicial (pedaço do Montador de geometria)
- [ ] Filtros da estante e da trilha no endereço (`?modulo=10`)
- [ ] Galeria própria de grupos de ponto (coordenadas do PubChem/CCCBDB)
- [ ] Espectro de emissão do elemento clicado na tabela (NIST ASD)
- [ ] Página "Para além da sala de aula": iniciação científica, provas, programas e comunidade
- [ ] Avaliar o BondSmith (MIT) para desenhar moléculas
- [ ] Perfil de professor (e-mail institucional, Lattes/ORCID) e materiais CC BY
- [ ] Vídeo curto por módulo com comentários moderados, depois da conta
