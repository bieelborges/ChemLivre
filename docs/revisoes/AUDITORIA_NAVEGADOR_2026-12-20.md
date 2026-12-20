# Auditoria no navegador — 20/12/2026

Escopo: 88 páginas (home, catálogos, 7 índices de trilha, 71 módulos/bancadas/equipamentos), em 1280 px e 375 px, tema escuro. Varredura automática (overflow, texto < 12 px, imagens, links internos, h1) + revisão visual por amostragem. Equipamentos estão sendo refeitos (alterações não commitadas): itens deles servem de checklist para o fim da reforma.

**Saúde técnica:** 88 links internos OK, nenhuma imagem quebrada, 1 h1 por página, sem erro de console nas páginas vistas.

## P1 — corrigir antes de publicar
1. **CLAE-analgésicos estoura no celular** (`/laboratorio/clae-analgesicos/`): página inteira 541 px em tela de 375 px; título e texto cortados. Causa: `.poster` da bancada (`svelte-10771ca`) com largura fixa ~533 px.
2. **`[PENDENTE_FONTE]` visível ao aluno** na Metodologia da titulação ácido-base. Marcador interno não deve aparecer na página; trocar por texto neutro ("massa ajustada para gastar 35–45 mL") e manter a pendência só no JSON/briefing.
3. **/questoes desatualizada:** diz "Previsto: Fase 2, com o módulo de VSEPR", mas há dezenas de questões nos módulos. Ou listar as questões por trilha, ou tirar "Questões" do menu até existir a página.
4. **Etiqueta de área errada nos módulos novos:** módulos de Química Geral aparecem com "Ácidos e bases" (índice e cabeçalho). A etiqueta mostra a cor-área, não o assunto; cada trilha nova precisa de rótulo próprio (ex.: "Química Geral").
5. **Hero da home desatualizado:** "Química Geral, Inorgânica, Analítica e Análise Instrumental" — faltam Orgânica, Físico-Química e Bioquímica.

## P2 — ciência (conferir com a fonte)
6. **Metano desenhado plano com ângulos de 90°** e rótulo "sp³ · 109,5°" (`/organica/estrutura-e-ressonancia/`). Usar cunha/tracejado ou 3D; o desenho contradiz o texto.
7. Mesmo recurso: "Ligação C–H: 109 pm e 436 kJ/mol. Ligação C–H deste carbono: 109 pm e 423 kJ/mol" — duas linhas quase iguais, confusas; dizer qual é energia média e qual é de dissociação, com fonte.
8. **Δo do [Fe(H₂O)₆]²⁺ = 9 350 cm⁻¹** (campo cristalino). Valores comuns na literatura ficam perto de 10 400 cm⁻¹; conferir página do livro citado.
9. Estequiometria: o cálculo está certo (1 N₂ sobra, 6 NH₃, 10,2 g), mas "excesso em massa: 2,8 g e 0,0 g" é ambíguo; escrever "sobram 2,8 g de N₂".
10. Fórmulas em texto puro nos módulos novos (ex.: "Vmax = kcat·[E]total; α = 1 + [I]/KI" em Bioquímica) — passar para KaTeX como nas trilhas antigas.

## P3 — interação (regra 12 do UX_VISUAL)
11. Os recursos âncora das trilhas novas (Bioquímica, Físico-Química, Química Geral) são quase todos **fileiras de botões de escolha** (Km 0,5/2,0/8,0; T quente 450/600/900 K; ± contadores). É exatamente o "apenas escolher" que a regra quer evitar. Sugestões: arrastar o ponto na hipérbole de Michaelis–Menten; arrastar o pistão/termômetro no ciclo de Carnot; colocar partículas no béquer na estequiometria.
12. Campo cristalino ainda usa slider para Δo + 15 chips de íons; aceitável, mas o slider poderia ser o próprio nível e_g arrastável.

## P4 — layout e estética
13. **Logo quebra em duas linhas** ("Chem / Livre") entre ~1000 e 1100 px de largura; usar `white-space: nowrap` no logo.
14. Grade de 7 trilhas deixa **Análise Instrumental sozinha** na última linha (home e /trilhas). Opções: 4+3 centralizado, ou Instrumental em card largo.
15. Cores de trilha muito próximas: Química Geral (verde) × Analítica (teal) × Bioquímica (verde) se confundem lado a lado.
16. Cards "Prática" da home sem ilustração, enquanto os de trilha têm — reaproveitar `IlustracaoEquipamento` (bancada, espectrofotômetro, prova). Card Questões sem contagem.
17. Rodapé: "Conteúdo sob**CC BY 4.0**" e "Fontes sob**SIL OFL**" sem espaço.
18. Bancada titulação: aviso de segurança aparece **três vezes** (faixa azul, acordeão "Segurança (5 reagentes)" e etapa 1). Deixar só a etapa 1 + acordeão.
19. Bancada 3D: objetos pequenos numa sala branca grande; quadros da parede ilegíveis no enquadramento inicial; contraste brusco (cena clara dentro de página escura). Enquadrar a bancada mais perto na abertura.
20. Abas da Metodologia das bancadas (Preparo, Padronização, …) passam da tela no celular sem indicação de rolagem (todas as 10 bancadas). Adicionar fade na borda ou quebrar em 2 linhas.
21. Estequiometria (mobile): sobra 17 px na horizontal.
22. "Seu progresso" no índice de trilha: caixa ocupa espaço para dizer que ainda não existe; reduzir a uma linha ou esconder.
23. Inorgânica marcada `disponivel` mas várias páginas mostram "Revisão pendente" — decidir o rótulo para não parecer contradição.

## Equipamentos — versão 2 (revista em 20/12)
**Melhorou:** carcaças reais em vez de caixas; CG com a coluna enrolada dentro do forno e injetor/detector no topo; RMN com criostato sobre pernas e console separado; CLAE em pilha de módulos com garrafas em cima; pHmetro com eletrodo no béquer e tampões 2–12 (o mais legível dos 8). Contas conferidas: CG tR = t₀(1 + k) = 1,67 × 5,01 ≈ 8,4 min ✓; RMN 7,26 ppm × 300,2 MHz = 2 179 Hz ✓.

24. **Padrão que se repete em AA, CG, CLAE, FTIR, EM e RMN:** todo o painel de controle fica espremido numa faixa estreita da face menor, virada para baixo e à direita. Por isso os rótulos ficam minúsculos e se sobrepõem: na AA, "CHOPPER" e "FENDA", e os números 0 / 2,5 / 5 dos béqueres; no CG, "100 °C FORNO" com "80–260 °C" e o botão; na CLAE, "%B", "LOAD" e "tR 8,5" cortados na borda; no RMN, "7,26 ppm" e "ÍMÃ/NÚCLEO" em cima do console; no EM, "m/z 91 · 100 %" e "70 eV". Sugestão: girar a vista para o painel ficar na face maior, de frente, ou mostrar o painel ampliado num card lateral.
25. **Rótulos abaixo de 12 px** nos 8 aparelhos ("Fig 1", subtítulo do canto, "Desmontar", legenda), o que contraria MOLDE_EQUIPAMENTO §6.
26. **Fechados, quase todos parecem uma caixa escura lisa:** AA, FTIR e EM são paralelepípedos sem nenhuma peça visível, com cor única e contraste baixo. Falta um elemento que identifique o aparelho logo de cara: chama e queimador à mostra na AA, compartimento de amostra aberto no FTIR, entrada do CG/sonda no EM.
27. **AA:** o queimador e a chama não aparecem com o aparelho fechado; só se vê a chaminé no topo. Desenho pequeno, com muito vazio em volta.
28. **CG:** a caixa do registro/cromatograma fica solta no chão, à frente e à direita, e parece uma peça perdida.
29. **CG desmontado:** o popover da peça cobre metade do desenho e tem texto longo, com fonte e conta embutidas. Encurtar para 2–3 linhas e mandar o resto para "ver mais".
30. **Minigráficos soltos acima da figura** (interferograma no FTIR, espectro no EM) sem moldura nem eixo legível; parecem sobra de layout. Levar para dentro do card ou para o monitor do aparelho.
31. **"Lista de peças" e "Sobre este desenho"** são `<details>` sem o triângulo de abrir e parecem títulos vazios. Mostrar o marcador ▸.

## O que está bom
Catálogos em grade com cor por área e ilustrações próprias; percurso em /trilhas; navegação inferior no celular; "Entenda melhor" em popover; bancada com modos (tutorial/sozinho/livre/demonstração) e caderno com curva de titulação.

## Status das correções (20/12/2026)
- **Feitos:** 1, 2, 3, 4, 5, 6, 7, 9, 10 (Bioquímica), 11 (MM, Carnot e limitante: alça/arrasto; botões ± ficam para teclado), 12, 13, 14, 15 (Química Geral passa à cor "solidos"), 16, 17, 19 (abertura 20% mais perto), 20, 21, 22, 23 (rótulo "Ainda sem revisão do autor"), 24 (rótulos ≥ 7 e reposicionados; AA, CLAE, RMN), 25, 26 e 27 (visor com chama na AA, braço do ATR no FTIR, flanges no EM), 28 (cabo), 29 (legenda com "Ver mais"), 30, 31.
- **Conferido sem mudar:** 8 — Δo = 9 350 cm⁻¹ é o valor da Tab. 10.6 de Miessler (p. 365), o que o dado já cita; outras fontes dão ~10 400, mas o módulo segue o livro.
- **Pendentes:** 10 em Físico-Química e Química Geral (fórmulas em texto puro); 18 (aviso de segurança repetido na titulação: a faixa azul vem do balão do tutorial, a decidir); 11 nos módulos de Química Geral além do limitante; 24 completo (o painel ainda é pequeno no RMN e no EM).
