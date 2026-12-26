# Revisão independente: módulo 3, Simetria e grupos de ponto (`simetria`)

> Revisor de fontes · 28/11/2026 · quem escreveu o módulo não é quem confere. Não corrigi nada: só relato.
> Convenção: "conferido com a fonte" = lido na imagem da página impressa (Miessler, PDF − 15; CRC, PDF = 1333 + n). Nunca "correto".
> Aviso de pontos cegos: IA conferindo IA. A fonte com página protege mais que esta opinião; o Gabriel deve ver primeiro a lista do fim.

## Resultado em uma frase
Os números e o fluxograma estão **conferidos com a fonte**; não achei erro químico. Achei um problema de layout no celular (tabela estoura 390 px), rótulos ambíguos no painel do fluxograma e vários detalhes de redação/citação. **Sem pendência crítica.**

## O que foi conferido (páginas lidas na imagem)
- Miessler: p. 67, 75, 76, 77, 78, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 92, 95, 98, 99, 100, 101; Apêndice C p. 626, 627, 630, 632, 633.
- CRC: p. 9-16 (BrF5, BF3, CBr4), 9-19 (H2O, H2O2), 9-20 (NH3), 9-25 (benzeno, aleno), 9-31 (etano, eteno), 9-33 (glioxal). Não reabri 9-17, 9-18, 9-21, 9-23, 9-34 (confiei na camada de texto do bibliógrafo).
- Cálculo independente (Python) sobre o JSON: H2O (0,9575 Å; 104,51°), NH3 (1,012 Å; 106,7°), BrF5 (5 × 1,753 Å; ∠FaxBrFeq 85,1°, F equatoriais inclinados para o F axial), H2O2 (∠OOH 94,8°; C2 em z leva H1 em H2) batem com o CRC.
- `npm run testar`: 12 arquivos, **283 testes passaram**.

## Tabela de achados

| # | Gravidade | Onde | O que a fonte diz / o que observei | Sugestão |
|---|---|---|---|---|
| 1 | importante | Página do módulo, tabela "As cinco operações" (MDX l. 76–82), a 390 px | Em 390 px a página fica com 434 px de largura (scrollWidth 434 > 390): a `<table>` empurra cabeçalho, resumo e texto para fora da tela. Barra horizontal no celular. | Envolver tabelas do MDX num contêiner com `overflow-x: auto` ou deixar a tabela quebrar linha. Vale também para as tabelas de caracteres (não medidas separadamente). |
| 2 | importante | `FluxogramaGrupoPontual`, modo painel (e trilha do passo a passo) | Os cartões dos nós extras mostram "Sim → passo 1 · Não → passo 1" (ex.: "A molécula é linear?", "Tem eixos C5?", "A molécula tem alta simetria? Sim → passo 1"). Lido de fora, parece laço de volta ao passo 1; a figura 4.7 (p. 81) manda "Sim" para a folha "Td, Oh, C∞v, D∞h, Ih". Na trilha do passo a passo aparece "passo 1 Não". | Rotular o destino por pergunta ("próxima: tem centro de inversão?") ou por grupo, não por "passo 1". Mostrar que os nós "complemento" abrem a folha da figura. |
| 3 | importante | Seletor de molécula (as duas âncoras) | Rótulo "[B₁₂H₁₂]₂-": a carga aparece como subscrito "₂-" (deveria ser sobrescrito 2−, como no texto "²⁻"). Pode ser lido como outra espécie. | Escrever a carga como no MDX: [B₁₂H₁₂]²⁻. |
| 4 | importante | Fluxograma, modo passo a passo (teste) | Alternador funciona e mostra a 1ª pergunta; o roteiro automatizado de resposta ("Sim/Não" até o grupo) não foi concluído por limitação do meu script. Não vi o fim do caminho (conferência com o modelo) no navegador. | Gabriel: percorrer NH3, aleno e BrF5 uma vez no modo "uma pergunta por vez" e ver se chega a C3v, D2d e C4v. |
| 5 | importante | Testes (`simetria.test.ts`) | Controles plantados bons: NH3 com H deslocado → Cs; CH4 → C3v; H2O → Cs; tolerância 0,001 Å não muda o grupo; aleno com eixo diagonal → D2. **Lacuna:** nenhuma molécula do JSON cai nas folhas **Dn** e **S2n** do fluxograma; trocar "sim/não" desses dois ramos no JSON não reprovaria nenhum teste. | Montar (ou simular) uma molécula D3 (ex.: [Ru(en)3]²⁺ simplificado) e uma S4 só para teste, ou um teste de estrutura que compare os ramos com a Fig. 4.7. O próprio mapa de fontes já lista o S4 como pendente. |
| 6 | detalhe | MDX l. 181–189 (regra "eixo que também é S2n") | Está marcada como observação **nossa**, como pedido. Mas o livro, p. 99 nota VII, diz que em Dnd (n par) e nos grupos S2n "o eixo de maior ordem é um S2n" e que ele tem prioridade. Ou seja, há apoio parcial no livro (para nomear representações). Texto atual: "combina com… mas é regra nossa". | Manter a marcação; talvez dizer que a nota VII trata a mesma ideia, para não parecer invenção. |
| 7 | detalhe | MDX l. 100–102 (σd "dividindo o ângulo entre eles") | p. 77 só diz "σv ou σd"; p. 89 nota 1: planos diedros "estão entre os eixos C2". "Bissecta/divide o ângulo" é leitura razoável, mas mais forte que o texto. O mapa de fontes (p. 77) traz a mesma formulação. | Reescrever como "entre dois eixos C2′ (p. 89, nota 1)". |
| 8 | detalhe | MDX l. 311–316 (quiralidade do CHFClBr) | Dedução marcada ("Pela regra"): regra de p. 100 + grupo C1 (p. 82). O exemplo do livro de molécula quiral é **CBrClFI** (p. 100, Fig. 4.18), não CHFClBr. Não afirma o contrário, mas um leitor pode achar que é exemplo do livro. | Acrescentar "(o exemplo do livro é CBrClFI, p. 100; o CHFClBr é dedução nossa)". |
| 9 | detalhe | MDX l. 318–323 (polaridade) | Só afirma o que tem fonte: p. 67 (CH4, CCl4, SO3, NO3⁻, CO3²⁻, PCl5, SF6 apolares por simetria) + p. 83 (CH4 Td, SF6 Oh). A regra "só C1, Cs, Cn, Cnv têm dipolo" **não** está no cap. 4 e está marcada `[PENDENTE_FONTE]`. Conferido com a fonte. O texto diz "número estéreo 6"; o livro diz "números estéreos 5 e 6, como PCl5 e SF6" (omissão inofensiva). | Nenhuma ação além de manter o pendente. |
| 10 | detalhe | JSON `moleculas`: `geometria` do aleno, benzeno, eteno | Marcadas "experimental", mas o `notas` fala em "idealização por simetria / hexágono regular". A tela diz "geometria do CRC Handbook" para elas. As realmente idealizadas (CHFClBr, H2C=CClBr, HClBrC–CHClBr, BrF5, H2O2, B12H12) estão marcadas como tais no JSON, no MDX (l. 139–143) e no rodapé da âncora ("geometria idealizada"). | Considerar "experimental (com idealização)" ou citar a idealização no rodapé. |
| 11 | detalhe | 2D, átomo de O | O rótulo do O em fonte monoespaçada parece o numeral "0" (visto na figura da H2O2). | Usar fonte onde O e 0 se distinguem. |
| 12 | detalhe | 2D, H2O2 na vista inicial | Vista quase de perfil: a torção não salta aos olhos; pode sugerir molécula plana. Questão 02 depende dessa torção. | Abrir H2O2 com inclinação que mostre o diedro (ou legenda "diedro 119,8°"). |
| 13 | detalhe | Q03, alternativa "32" | O "porque" ("estimativa por contar C4 de novo para cada plano") é fraco/inventado como diagnóstico de erro de aluno. | Trocar por: "é o dobro da ordem certa; não há 32 operações em D4h (soma das classes = 16)". |
| 14 | detalhe | Citações de página | Todas as páginas que abri conferem com o texto (p. 75–89, 92, 95, 98–101, 67, Apêndice C). "p. 92–93: caractere = traço" cita p. 93, que eu não abri (p. 98 confirma a definição). Q02 cita Apêndice C p. 625 (tabela do C2): não abri a p. 625. | Gabriel pode conferir p. 93 e p. 625 por amostragem. |
| 15 | detalhe | Frontmatter | `estado: em-breve` e faixa "Módulo em preparação" aparecem; coerente com "publicar só quando o coordenador mandar". | Mudar para `disponivel` só na publicação. |

## Alvos específicos (a–i)

- **(a) Fluxograma = Fig. 4.7, p. 81:** conferido com a fonte, nó a nó: baixa simetria? (sim → C1, Cs, Ci; não ↓); alta simetria? (sim → Td, Oh, C∞v, D∞h, Ih; não ↓); eixo de maior ordem; C2 perpendiculares? (sim → grupos D: σh? sim Dnh, não σd? sim Dnd, não Dn; não → C ou S2n: σh? sim Cnh, não σv? sim Cnv, não S2n? sim S2n, não Cn). O JSON bate em todos. Os nós `complemento` (baixa/alta simetria abertos em perguntas) não estão na figura e estão marcados como tais, com base nas Tab. 4.2 e 4.3 (p. 82–83): conferido com a fonte. A pergunta do nó 1 foi ampliada com parênteses ("só E, só um plano ou só um centro de inversão"), leitura da Tab. 4.2.
- **(b) Tabelas de caracteres:** D4h (p. 630, 10 linhas × 10 colunas), Td (p. 633), C∞v e D∞h (p. 632), C4v (p. 627), C2v (p. 626), C3v (p. 626 e 98): todos os caracteres e funções do JSON conferidos com a fonte, linha a linha. Ordens: D4h = 1+2+1+2+2+1+2+1+2+2 = **16** e 8 representações de dimensão 1 + 2 de dimensão 2 (8 + 8 = 16); C4v = 1+2+1+2+2 = **8**. Q03 e Q05 conferem. Ih e Oh só pela ortogonalidade do bibliógrafo (não abri p. 634); lineares: lista parcial, como no livro.
- **(c) Geometrias do CRC:** conferido com a fonte para H2O2/H2O (9-19), NH3 (9-20), BrF5/BF3/CBr4 (9-16), benzeno/aleno (9-25), etano/eteno (9-31), glioxal (9-33, "C2h (assumed)"). Idealizadas marcadas como tais (ver #10). O CRC dá para o H2O2 só O–O, ∠OOH e diedro; O–H emprestado da água, avisado nas `notas` e em `pendente`.
- **(d) Regra do eixo S2n:** aparece como observação nossa no MDX, no JSON e no código; ver #6.
- **(e) "CHFClBr é quiral":** dedução, redigida como "Pela regra"; ver #8.
- **(f) Convenções:** água em xz (p. 92 e nota VI) conferido; σ e i no lugar de S1 e S2 (p. 78, nota IV: o livro diz "maximizar o número de classes", o MDX parafraseia como "agrupadas em classes": ok); σd em D2d e D3d (p. 89, nota 1) conferido.
- **(g) Polaridade ↔ grupo:** ver #9. Só afirma o que tem fonte; o resto está pendente.
- **(h) Cópia disfarçada:** não vi frases coladas do livro; o texto é paráfrase com página. Os exemplos por grupo (Tab. 4.4) são listas de fatos, inevitáveis. Frases curtas próximas ao original ("a operação de identidade… existe em toda molécula") são paráfrases de definição.
- **(i) Afirmação sem página:** quase tudo tem página. Sem página no texto: tabela-resumo marcada "resumo nosso"; a frase final da seção de vibrações ("simetria diz quais aparecem no IV e Raman") cita p. 75 e 101: ok.

## Questões (resolução, dicas, alternativas)
- **01 (arrastar, 6 pares):** resolução confere (BrF5 C4v, aleno D2d, glioxal C2h, HCl C∞v, CO2 D∞h, benzeno D6h; Tab. 4.4 p. 87–88). Dicas levam à resposta. Ressalva: o glioxal é C2h "suposto" no CRC (o enunciado não diz).
- **02 (múltipla):** H2O2 única com C2 sem plano; as outras três têm planos (C2v p. 626, C2h p. 627, D2h p. 630: conferido). Alternativa defensável? Só se o aluno assumir H2O2 plana (cis C2v / trans C2h); o enunciado diz "torcida". Ver #12.
- **03 (ordem do D4h = 16):** confere (10 classes, 16 operações). "8" e "10" são distratores bons. Ver #13.
- **04 (ordenar 5 perguntas):** ordem confere com a Fig. 4.7 (alta/baixa → eixo → C2 ⊥ → σh → planos verticais). A 6ª pergunta é citada na resolução. Sem alternativa defensável.
- **05 (diagrama do BrF5):** C4, sem C2 ⊥, sem σh, com planos verticais → C4v, ordem 8: conferido com a fonte (p. 81, 87, 627).

## Âncora no navegador (Playwright headless, http://localhost:4321)
- Console: sem erro nem aviso do app; só avisos de desempenho do WebGL (GPU stall) ao ativar o 3D.
- Mouse/teclado: seleção de molécula, tipos, elemento anterior/próximo, "Aplicar", "Voltar ao início", "Prever antes de ver" e "Ver sem prever" funcionam. Elemento ausente (σ ou i na H2O2): mostra "Não é operação de simetria… átomos caíram fora dos lugares ocupados" com círculos tracejados e tabela "lugar vazio ✗": ensina o erro, não induz erro conceitual que eu tenha visto.
- Alternador "Teste: 2D (leve) × 3D": o 3D carrega só ao clicar e mostra a mesma molécula, rótulos O1/H1…; o alternador "Painel × Uma pergunta por vez" também funciona (ver #4).
- 390 px: sem alvo de toque < 40 px nas duas âncoras (varredura), mas há overflow horizontal causado pela tabela do MDX (#1). Não olhei as capturas de celular nem as de tema escuro/`prefers-reduced-motion`; nesses dois contextos só confirmei que carregam, que "Aplicar" responde e que não há erro no console.
- Tema escuro: não revisei visualmente.

## Pode publicar?
**Sim, depois de corrigir #1, #2 e #3** (rápidos), e com o Gabriel ciente de #4. Nenhum achado crítico: nenhum valor sem fonte, nenhuma afirmação química divergente da página citada.

## O que o Gabriel deve ver primeiro
1. Abrir a página no celular (ou janela estreita) e rolar até "As cinco operações": a barra horizontal (#1).
2. Fluxograma modo painel: ler os cartões "Sim → passo 1" e decidir se confundem (#2); no modo uma pergunta por vez, percorrer NH3, aleno e BrF5 (#4).
3. Comparar 3D × 2D e painel × uma pergunta (os dois "testes" que ele pediu): o 2D da H2O2 mostra pouco a torção (#12).
4. Ler no MDX: regra do eixo S2n (#6), quiralidade do CHFClBr (#8) e o trecho pendente de polaridade (#9): as três são interpretações nossas, não do livro.
5. Conferir por amostragem p. 93 e p. 625 do Miessler (#14), e a tabela do Ih (p. 634), que só passou na ortogonalidade.
6. Decidir se aceita aleno/benzeno/eteno como "experimental" com idealização (#10).
