# Revisão independente: módulo 14a, Organometálica: 18 elétrons e ligantes (13/12/2026)

Escopo: `src/content/inorganica/bloco-d-e-organometalica.mdx`, `src/data/organometalica.json` (partes do 14a), `src/lib/organometalica.ts` (contagem, `funcaoCLC`, NC), 5 questões, 9 entradas de `conceitos.json`, 6 componentes de `src/components/organometalica/` (ContadorDe18, TabelaDeLigantes, Retrodoacao, EspectroCO, FerrocenoOM, ExcecoesA18). Não revisei 14b (CicloCatalitico, TiposDeEtapa, ciclos do JSON). Fonte: Miessler 5ª ed. (impressa = PDF − 15). Imagens da página abertas: p. 481 (Tab. 13.2, Fig. 13.14), p. 486 (Fig. 13.18 e 13.19), p. 496 (Fig. 13.28). Não rodei testes nem navegador.

## Achados

| Gravidade | Onde | O que a fonte diz | Sugestão |
|---|---|---|---|
| importante | `src/content/questoes/bloco-d-e-organometalica-05.json`, alternativa 4, campo `porque` | Conta: CpNi(NO) com NO linear dá 18 e angular dá 16 (Tab. 13.1, p. 473–474; Fig. 13.18, p. 486). O texto diz "20 só ocorreria com 5 elétrons a mais": são 2 a mais que o linear (18) e 4 a mais que o angular (16). Frase numericamente errada, na explicação que o aluno lê. | Trocar por "20 exigiria 2 elétrons a mais que o NO linear (18)". |
| detalhe | `bloco-d-e-organometalica-03.json`, item `b` (Ni(CO)₃) | Ni(CO)₃ não está no livro; a conta (10 + 6 = 16) fecha e o livro diz que espécies de 16 e⁻ como Cr(CO)₅ são "transitórias" (p. 472). Aceitável como exemplo calculado, mas o enunciado não avisa que é espécie hipotética/transitória; o aluno pode achar que é composto estável. | Escrever "(espécie transitória)" no item ou na resolução; ou trocar por Ni(CO)₄ (18). Marcar como "calculado". |
| detalhe | `ContadorDe18.svelte`, rodapé ("Os {LIGANTES.length} ligantes são os da Tab. 13.1") | O F⁻ não está na Tab. 13.1 (p. 473–474); entra "por analogia com Cl, Br, I" (o MDX e o JSON dizem isso, a tela do rodapé diz o contrário). | Reescrever: "ligantes da Tab. 13.1 (mais o F⁻, por analogia com Cl, Br e I)". |
| detalhe | `EspectroCO.svelte`, série "CO, CS, CSe, CTe" | Tab. 13.3 (p. 485): a grandeza é ν(C–E), e o livro atribui a queda sobretudo à massa do heteroátomo. A régua mantém a linha tracejada "CO livre 2143" e o rótulo do eixo "ligação C–O mais forte para a direita", que não valem para CS, CSe e CTe. | Nessa série, esconder a linha do CO livre e trocar o rótulo do eixo por "ν(C–E) / cm⁻¹". |
| detalhe | `EspectroCO.svelte`, cartão (linha "Pela Tab. 13.2 cai na faixa de: …") | Tab. 13.2 (p. 481): terminal 1850–2120 e μ₂ 1700–1860 se sobrepõem. Em fac-Mo(CO)₃L₃ todos os CO são terminais; para 1854 e 1885 o cartão lista também "μ₂-CO", o que sugere ponte. | Mostrar a frase da faixa só nas séries "modos" e "dímeros", ou acrescentar "as faixas se sobrepõem". |
| detalhe | `src/data/conceitos.json`, `isolobal` (fonte) | **Conferido**: a seção 15.2 abre na p. 569 (PDF 584, cabeçalho "15.2 A analogia isolobal | 569"), com a definição de Hoffmann (número, simetria, energia aproximada e forma dos orbitais de fronteira, e número de elétrons semelhante). A definição do glossário confere, mas omite "elétrons semelhantes". O texto "(…seção não lida a fundo)" já não é verdade para a definição. | Trocar a fonte por "p. 569 (15.2)" e, se quiser, acrescentar "e número de elétrons semelhante". `[PENDENTE_FONTE]` não é necessário. O resto de 15.2–15.3 segue só localizado, como o MDX diz. |
| detalhe | `bloco-d-e-organometalica.mdx` linha 46; `organometalica.json` (Co₂(CO)₈) | O enunciado "tem uma ligação simples Co–Co" é do **Exercício** 13.1d (p. 474), não de um Exemplo; o livro tem Exemplo 13.1 e 13.2 (p. 472–474) e Exercícios 13.1 e 13.2 (p. 474–475). "Ex." serve aos dois. | Escrever "Exerc. 13.1d" para não confundir com o Exemplo 13.1. |
| detalhe | MDX linha 42 | A frase sobre Cr(CO)₅ (16), Cr(CO)₇ (20), [Cr(CO)₆]⁺ (17) e [Cr(CO)₆]⁻ (19) segue de perto a ordem e a estrutura do parágrafo da p. 472. Está com página e com palavras trocadas, mas é a frase mais próxima do livro do módulo. | Reorganizar (ex.: começar pelo 18 estável e depois citar os vizinhos numa lista), sem mudar números. |
| detalhe | `Retrodoacao.svelte` + MDX linha 82 | A p. 479 diz que **tanto** a doação σ **quanto** a aceitação π enfraqueceriam a ligação C–O (o HOMO do CO é levemente antiligante). O módulo atribui o enfraquecimento só à retrodoação: não está errado como explicação da queda de ν com a carga, mas é incompleto. O painel σ desenha um orbital vazio do tipo dz² (o livro fala em "orbital d não preenchido ou híbrido"). | Opcional: uma frase em "Entenda melhor" ("a doação σ também enfraquece um pouco, mas é a retrodoação que varia com a carga"). |
| detalhe | 5 arquivos de questão, campo `resolucao` | Citam `totalDeEletrons() de src/lib/organometalica.ts` num texto que o aluno lê (padrão repetido em 12 arquivos do projeto). | Decisão de projeto: tirar a menção ao código do texto do aluno, deixar só em `fonte.dados`. |
| detalhe | `TabelaDeLigantes.svelte` | O seletor abre em B (necessário ter um selecionado), o que é um destaque implícito; o MDX diz "sem destaque". | Aceitável. Só não dizer na tela que "não há destaque" sem lembrar que a abertura é em B. |
| a verificar | questões 03 e 04 (`\ce{...} (Vaska)`, `\ce{(\eta^5-…)}`) | Testei com KaTeX + mhchem: `\ce{Cr(\eta^6-C6H6)(CO)3}` e `\ce{(\eta^5-C5H5)2Ni}` renderizam com η; `\ce{[IrCl(CO)(PPh3)2]} (Vaska)` renderiza sem erro em modo matemático. Não verifiquei como o item de "arrastar" trata o texto fora do `\ce`. | O coordenador confere na auditoria/navegador. |

Nenhum achado crítico.

## Conferido com a fonte (resumo)

- **Tab. 13.1** (p. 473–474, texto OCR e leitura do texto): todas as doações A/B do JSON conferem, inclusive NO linear 2/3 (NO⁺), NO angular 2/1 (NO⁻), η³-alila 4/3, carbino 3/3, nitreto 6/3, oxo 4/2, en e bipy 4/4, butadieno 4/4, Cp 6/5, benzeno 6/6, C₇H₇ 6/7 (C₇H₇⁺). Carbino sem carga no método A: o livro de fato não a escreve. F⁻ não está na tabela (declarado).
- **Ex. 13.1 e 13.2** (p. 472–474): Cr(CO)₆, CpFe(CO)₂Cl, ClMn(CO)₅, ferroceno, [Re(CO)₅(PF₃)]⁺, [Ti(CO)₆]²⁻ (Ti(2−) 6 e⁻; Ti 4 e⁻ + 2) e Mn₂(CO)₁₀ (7 + 10 + 1) conferem; m = 4, 6, 7, 8 como o livro. O texto da p. 474 diz que a escolha é "questão de preferência individual", que o B "pode ser mais simples" para ligantes π e que "é melhor selecionar um método e usá-lo de forma constante": **a escolha de mostrar A e B sem destaque confere com a p. 474.**
- **Co₂(CO)₈ (Exerc. 13.1d, p. 474)**: o livro só traz o enunciado com a ligação Co–Co; 9 + 8 + 1 = 18 é conta nossa, corretamente marcada "calculado".
- **Retrodoação (p. 478–480)**: CO livre 2143 cm⁻¹ e 112,8 pm; ≈ 115 pm nas carbonilas; Cr(CO)₆ 2000; cinco hexacarbonilas 1748, 1859, 2000, 2100, 2204; aviso sobre solvente e contra-íon (nota VIII); explicação do [Fe(CO)₆]²⁺ por polarização. Todos conferem. **Quedas das questões: 2143 − 1748 = 395 e 2143 − 2000 = 143: corretas.**
- **Tab. 13.2 e Fig. 13.14 (p. 481, imagem)**: faixas 1850–2120, 1700–1860, 1600–1700, < 1700; Fe₂(CO)₉ com 2082 e 2019 (terminais) e 1829 (ponte), desenho com 6 terminais e 3 em ponte. Conferem. Dímeros CpMo (p. 482): 1960/1915 e 1889/1859, ordem Mo–Mo 1 → 3; V(CO)₆ de 17 e⁻ (p. 482). Conferem.
- **Tab. 13.3 (p. 485)**: ν 1934, 1238, 1129, 1024. Conferem; a decisão de não usar a coluna de distâncias ("nm") é prudente e está declarada.
- **NO (p. 485–486, Fig. 13.18 e 13.19, imagem)**: ângulos 165–180° e 119–140°, ν(NO) 1610–1830 e 1520–1720, sobreposição das faixas. Conferem. **Os desenhos de CpNi(NO) linear e de [IrCl(NO)(CO)(PPh₃)₂]⁺ angular conferem com a Fig. 13.18** (Cl, NO angular, CO, dois PPh₃, carga +): 18 e 16 e⁻ são nossos, marcados.
- **Quadrado plano (p. 477–478, Fig. 13.10/13.11)**: Wilkinson e Vaska desenhados como d⁸ quadrado-planares; 16 e⁻ estável; aceitam 1–2 ligantes axiais. Confere. Exceções octaédricas ([Zn(en)₃]²⁺ 22, [TiF₆]²⁻ 12, p. 476): conferem. Hidreto e H₂ (82–90 pm contra 74,14; p. 487): confere. Alquilas do grupo principal (p. 469 e 502–503): confere.
- **Ferroceno (p. 494–497)**: 10 grupos (2 + 4 + 4) e correspondência dos nodos com os orbitais do Fe (Fig. 13.27); **Fig. 13.28 aberta na imagem**: de baixo para cima, (dz², s), pz, (dyz, dxz) "1", (px, py), depois o quadro de caráter d com (dxy, dx²−y²) cheio, dz² cheio, e (dyz, dxz) "2" vazio. **A ordem do componente `FerrocenoOM` e do MDX bate com a figura.** A nota XVIII (p. 495) existe e diz que a ordem dos três mais baixos é controversa; a tela segue a fotoeletrônica UV, como o livro. Tab. 13.4 (p. 497): 206,4/211,9/219,6 pm e 1470/1400/1320 kJ/mol conferem; reação com I₂ e com PF₃ conferem.
- **CLC (p. 511)**: L = CO, PR₃; L₂ = η⁴-C₄H₄; L₃ = η⁶-C₆H₆; X = Cl, Br, I, H, R; Z = BR₃, AlR₃, BX₃; C₃H₅ = LX e C₅H₅ = L₂X (texto). `funcaoCLC` só devolve o que o livro escreve. **Tab. 13.9 (p. 512)**: ML₅, ML₄X, ML₄X₂, ML₃X₃ com CE 18/17/18/17, NLL 5/5/6/6, NV 0/1/2/3, dⁿ 8/7/6/5 conferem. A convenção NC (Cp = 3 sítios, ferroceno hexacoordenado) está na p. 512; o NC do η⁷-C₇H₇ (4) é derivado e marcado.
- **Tab. 13.11 (p. 516)**: 2090/2055, 2040/1991, 1977/1885, 1945/1854 conferem; a explicação (PF₃ pior doador e melhor aceitador, PMe₃ o oposto) confere com o texto.
- **p. 569 / isolobal**: ver tabela. O mapa e o glossário citam a página certa.

## Questões (contas refeitas)

1. Cr(η⁶-C₆H₆)(CO)₃ = 6 + 6 + 6 = 18; com 4 CO = 20; com 2 CO = 16; Cr(C₆H₆)₂(CO) = 6 + 12 + 2 = 20. Resposta única; sem alternativa defensável.
2. Cobaltoceno: B 9 + 10 = 19; A Co(II) 7 + 12 = 19. Correto. O enunciado já dá "Cp doa 5 (B)"; é conta de uma linha, aceitável como ancoragem.
3. Fe(CO)₅ 18; Ni(CO)₃ 16; Vaska 16; Cp₂Ni 20; CpMn(CO)₃ 7 + 5 + 6 = 18. Distribuição correta (ver o achado do Ni(CO)₃).
4. Ti(2−) × Cr(0): maior densidade, maior retrodoação, ligação C–O mais fraca, ν menor. Confere com a p. 480; as dicas levam à resposta.
5. CpNi(NO): linear 10 + 5 + 3 = 18; angular 16. Resposta única; só a explicação da alternativa 4 tem erro (ver achado).

Nenhuma alternativa errada é defensável como certa. Erro conceitual em figura, legenda ou questão que induza o aluno ao erro: nenhum além dos pontos menores acima.

## Cópia e acervo

Nenhuma imagem de `referencias/` no site (nenhum `<img>`, `.png` ou `.jpg` nos componentes e no MDX; as figuras são SVG redesenhados). Sem trecho longo do livro; só a expressão "questão de preferência individual" entre aspas, com página.

## Link

`/inorganica/catalise-organometalica` não existe ainda (será criada, não é achado). `/inorganica/campo-cristalino-e-campo-ligante` existe.

## Pode publicar?

**Sim, como `em-breve`, depois de corrigir a frase da alternativa 4 da questão 05.** Os demais itens são detalhes que podem entrar na mesma leva. Nada indica erro de dado, de página ou de conceito de peso.

## As 3 coisas que o Gabriel deve olhar primeiro

1. **Os totais "calculados aqui" e a questão 03/05**: Co₂(CO)₈ (18), CpNi(NO) com NO linear (18) e [IrCl(NO)(CO)(PPh₃)₂]⁺ com NO angular (16) não são totais do livro (só os desenhos e a Tab. 13.1). Confira se concorda em manter como exemplos, e se o Ni(CO)₃ da questão 03 deve ficar (espécie transitória) ou virar Ni(CO)₄.
2. **A ordem dos orbitais d do ferroceno** (cena 5): a tela segue a Fig. 13.28, mas o próprio livro avisa (nota XVIII, p. 495) que a ordem de (dxy, dx²−y²) e dz² é controversa. Só você pode dizer se isso é nível suficiente para o aluno de graduação ou se prefere esconder a ordem e mostrar só "3 OM d cheios, 2 vazios".
3. **A convenção "sem favorito" entre os métodos A e B**: confere com a p. 474, mas é uma decisão de ensino (o livro depois usa o B no CLC e nos exemplos de pontes). Veja também o que a régua de ν(C–E) mostra para CS/CSe/CTe (linha "CO livre" e rótulo do eixo) e a decisão de não usar as distâncias Ru–C (unidade "nm" impressa; 1,829 só faz sentido em Å). IA conferindo IA tem o mesmo ponto cego aqui: ninguém conferiu a unidade na edição original em inglês.
