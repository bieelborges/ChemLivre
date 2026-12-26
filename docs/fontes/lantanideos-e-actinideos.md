# Mapa de fontes: módulo 15, Lantanídeos e actinídeos (`lantanideos-e-actinideos`)

Data: 13/12/2026 · Dados: `src/data/lantanideos.json` · Contrato: `docs/arquivo/contratos/lantanideos-e-actinideos.md`

## Conversões de página (conferidas no cabeçalho)
- **Housecroft & Sharpe, 2ª ed. (2005)**, texto em inglês: **impressa = PDF − 37** (PDF 779 traz "742 Chapter 24"). Capítulo 24 = impressas 741–770.
- **Cotton & Wilkinson, 3ª ed. (1972)**, OCR ruim: **impressa = PDF − 24** (PDF 1081 = p. 1057, conferido na imagem). Atenção: o texto OCR coloca a marca `=== PAGINA PDF N ===` *antes* da página N; o que vem depois da marca é da página N − 24.
- **Miessler 5ª ed. (pt-BR)**: impressa = PDF − 15 (PDF 354 = p. 339, conferido).
- **CRC (texto local)**: seções com numeração impressa visível: configurações p. 1-20; raios "Ionic Radii in Crystals" p. 12-14 a 12-16. A seção **Electrochemical Series (PDF 1218–1222) não mostra numeração impressa** na imagem (só "© 2000 by CRC PRESS LLC"): página `[PENDENTE_FONTE]`, mesma convenção dos módulos 7 e 14.

## Veredito sobre as fontes
O Housecroft (cap. 24) e o Cotton (cap. 27–28) cobrem tudo, então o módulo **não precisa ser "introdutório"**. O que **não** tem fonte N3 no acervo: o **efeito antena** (ver pendências) e **funções radiais tabeladas**.

## Tópicos → fontes
| Tópico | Fonte (página impressa) | Ideia em uma frase | Dado numérico |
|---|---|---|---|
| Contração lantanídica (definição e causa) | Housecroft p. 743; Cotton p. 1058 (27-3) | O raio cai de forma contínua de La a Lu porque um 4f blinda mal o outro e a carga nuclear sobe um a um; Cotton nota que a queda não é perfeitamente regular (maiores nos primeiros f). | sim: raios Ln³⁺, `raios_ln3`, `contracao` |
| Raios Ln³⁺ (NC 8, 15 elementos) | Housecroft Tab. 24.1, p. 742; conferência: CRC p. 12-14/12-15 | Série completa de 116 pm (La) a 98 pm (Lu) com um NC só. | sim (`raios_ln3`) |
| Consequência Zr/Hf | Housecroft p. 649 (texto), Tab. 22.1 p. 650; Cotton p. 1058; CRC p. 12-14, 12-16 | A contração faz Hf ficar do tamanho do Zr (160 × 159 pm metálico; Zr⁴⁺/Hf⁴⁺ 0,72/0,71 Å em NC 6), então os dois têm química quase igual e são difíceis de separar. | sim (`zr_hf`) |
| Configurações 4f e 5f | Housecroft Tab. 24.1, p. 742; Miessler Tab. 2.7, p. 31–32 e p. 36 (cruzamento de níveis); CRC p. 1-20 | La, Ce, Gd e Lu têm 5d¹ no átomo; os outros são 4fⁿ6s²; nos íons M³⁺ o 5d/6s esvazia e sobra 4fⁿ. | sim (`lantanideos`, `actinideos`) |
| Por que o 4f fica "escondido" | Cotton p. 1059 (5s²5p⁶ blindam); Housecroft p. 743 (4f "enterrados", sem nó radial; 5f tem um nó) | Os 4f ficam dentro das camadas 5s e 5p e quase não participam da ligação nem sentem o ligante. | não; **só qualitativo (declarado)**, ver abaixo |
| 5f mais estendidos que 4f | Housecroft p. 743; Cotton p. 1080 | O EPR de UF₃ em CaF₂ mostra interação com o F⁻, o de NdF₃ não: o 5f sai mais do "caroço". | não |
| Estados de oxidação Ln | Housecroft p. 743 e p. 749; Cotton p. 1057–1058 | +3 é a regra; Ce⁴⁺ (4f⁰), Eu²⁺ (4f⁷), Yb²⁺ (4f¹⁴) e Tb⁴⁺ (4f⁷) aparecem perto de f⁰, f⁷, f¹⁴, mas Cotton avisa que a "estabilidade especial" não explica tudo. | sim (`estados_de_oxidacao`, `potenciais`) |
| E° Ln³⁺/Ln e pares +2/+4 | CRC Electrochemical Series, Tab. 1 (PDF 1218–1222); Housecroft p. 749 | Todos os Ln³⁺/Ln ficam entre −2,0 e −2,4 V: metais fortemente redutores. | sim |
| Química do Ln³⁺, NC altos | Housecroft p. 749–751; Cotton p. 1062–1063; Miessler p. 339 | Íon grande e duro, ligação iônica; a geometria é decidida pelo volume dos ligantes, NC 9 típico em água, 8 nos mais pesados em solução. | sim (`coordenacao`) |
| Magnetismo Ln³⁺ (J, g_J) | Housecroft Tab. 24.3 p. 745, eq. 20.15 p. 582, ex. 24.1–24.2 p. 745–746; Cotton p. 1059–1060; Miessler p. 352 | O acoplamento spin-órbita forte faz valer μ = g_J√(J(J+1)); o spin-only falha porque o momento orbital não é bloqueado pelo campo. Exceções: Eu³⁺ (e Sm³⁺), com estados J excitados populados. | sim (`magnetismo_ln3`) |
| Cor e espectros f–f | Housecroft p. 745 (Tab. 24.3: cores); Cotton p. 1060–1061 | Bandas f–f são finas e quase não mudam com o ligante; as 4f–5d são largas e dependem do ligante. | sim (cores) |
| Luminescência, Eu³⁺ vermelho, Tb³⁺ verde | Housecroft p. 746 | Eu³⁺ (vermelho) e Tb³⁺ (verde) são os emissores comerciais (fósforos, iluminação). | não |
| **Efeito antena** | **[PENDENTE_FONTE]** | Ligante orgânico absorve, transfere ao Ln³⁺, emissão em linha fina (conceito do contrato). | não |
| Obtenção e separação | Housecroft p. 747–748; Cotton p. 1064 | Troca iônica com EDTA: K_f cresce de 10^15,3 (La) a 10^19,2 (Lu), então o Lu sai primeiro; a contração é a causa. | sim (K_f) |
| Actinídeos | Housecroft p. 742–743, 746, 755 (Tab. 24.4); Cotton p. 1080–1081 | Todos radioativos; 5f mais estendido gera vários estados de oxidação nos primeiros (U +3 a +6) e semelhança com os Ln do Cm em diante. | sim (`actinideos_estados_de_oxidacao`, sem tabela grande) |
| Laser de Nd (opcional) | Housecroft Box 24.1, p. 744 | Nd³⁺ em YAG, laser de quatro níveis, 1064 nm. | não |

## Dados com fonte (resumo; tudo em `lantanideos.json`)
- **Raios Ln³⁺ com NC único = 8 (pm), Housecroft Tab. 24.1 p. 742 (imagem conferida):** La 116, Ce 114, Pr 113, Nd 111, Pm 109, Sm 108, Eu 107, Gd 105, Tb 104, Dy 103, Ho 102, Er 100, Tm 99, Yb 99, Lu 98. Contração La−Lu = 18 pm.
- **Conferência CRC (Shannon 1976), p. 12-14/12-15, NC 6:** La 1,03; Ce 1,01; Pr 0,99; Nd 0,98; Pm 0,97; Sm 0,96; Eu 0,95; Gd 0,94; Tb 0,92; Dy 0,91; Er 0,89; Tm 0,88; Lu 0,86 Å (Ho ausente; Yb³⁺ só em NC 8 e 9). **NC 8:** 1,16; 1,14; 1,13; 1,12; 1,09; 1,08; 1,07; 1,05; 1,04; 1,03; —; 1,00; 0,99; 0,99; 0,97. Diferenças de 1 pm com Housecroft (Nd, Lu) são de arredondamento.
- **Cotton (Tab. 27-1, p. 1057), Å, NC não informado (Templeton e Dauben, 1954):** de 1,061 (La) a 0,848 (Lu); Y³⁺ 0,88. Só como segunda fonte.
- **Magnetismo (Housecroft Tab. 24.3):** os μ "calculados" do livro diferem da fórmula de Landé em Sm (0,84 × 0,85), Dy (10,63 × 10,65) e Ho (10,60 × 10,61). O `modelo` deve usar Landé e o teste, tolerância ≥ 0,03, citando que o livro arredonda assim.
- **Potenciais (CRC):** Ce⁴⁺/Ce³⁺ +1,72 V; Eu³⁺/Eu²⁺ −0,36 V (Housecroft −0,35); Yb³⁺/Yb²⁺ −1,05 (Housecroft −1,1); Sm³⁺/Sm²⁺ −1,55 (Housecroft −1,5). Ln³⁺/Ln de −2,279 (Gd) a −2,379 (La), exceto Eu −1,991 e Yb −2,19.
- **Actinídeos:** só configurações e estados de oxidação (Tab. 24.1–24.2), mais E° de Th, U, Np, Pu, Cm, Cf, Lr; as meias-vidas da Tab. 24.4 (p. 755) não foram para o JSON (decisão: só `EntendaMelhor`).

## Funções radiais 4f × 5s5p (decisão 2 do contrato)
**Só qualitativo, e a tela deve declarar isso.** Nenhum livro do acervo traz tabela de ⟨r⟩ (nem de funções Hartree–Fock) para 4f, 5s e 5p do Ce³⁺ ou Gd³⁺. O que o acervo sustenta com página: "os 4f estão blindados pelas camadas 5s²5p⁶" (Cotton p. 1059); "4f enterrado, sem nó radial; 5f tem um nó" (Housecroft p. 743). A `BlindagemDo4f` deve ser um esquema: 4f com máximo mais interno que 5s/5p, sem escala numérica de pm, e dizer "esquema". Quem quiser números precisa de Froese Fischer/Freeman e Watson (não estão no acervo).

## ⚠️ Decisões para o Gabriel
1. **Lr:** Housecroft dá [Rn]5f¹⁴7s²6d¹; o CRC (NIST, 2002) dá 7s²7p¹. Sugestão: mostrar o do CRC com nota de que o Housecroft diverge (só afeta o `EntendaMelhor` dos actinídeos).
2. **Typo do Housecroft (p. 749):** o texto diz "+2 bem definido para Eu, Sm e Lu"; o certo é **Yb** (as frases seguintes e a Tab. 24.1 mostram Yb). O JSON usa Eu, Sm, Yb, e Tm só como raro. Confirme.
3. **Raio "único":** usei NC 8 (Housecroft, completo). Se o Gabriel preferir NC 6 (o padrão de Shannon mais citado), o CRC tem 13 dos 15 (falta Ho e Yb³⁺): não recomendo, por faltar elemento.
4. **Efeito antena sem fonte N3:** a cena pede esse conceito e o acervo não o traz. Opções: (a) obter Bünzli & Piguet 2005 (Chem. Soc. Rev.); (b) escrever a cena só com o que o Housecroft diz (Eu³⁺ vermelho, Tb³⁺ verde, f–f finas, luminescência por transições 4f–4f) e marcar o esquema do ligante como "esquema". Recomendo (b) até haver (a).
5. **Pa na Tab. 24.2** não tem nenhum estado em vermelho (provável omissão da edição). No JSON `mais_estaveis` de Pa está vazio; Cotton (Tab. 28-3) pode ser conferido na imagem se for necessário destacar +5.

## Figuras de referência (só modelo; redesenhar)
| Conceito | Onde há boa figura | Por que funciona |
|---|---|---|
| Orbitais f (conjunto cúbico) | Housecroft Fig. 24.1, p. 743 | Mostra fz³ e fxyz e como os outros se relacionam por rotação; o fxyz aponta aos vértices de um cubo. Redesenhar a partir dos harmônicos reais. |
| Orbitais f e funções angulares | Miessler p. 26 (texto de Fig. 2.6 e Apêndice B-8, página do apêndice a localizar) | O apêndice dá as expressões; boa conferência da normalização. |
| Funções radiais (ideia de nó e de extensão) | Miessler Fig. 2.7, p. 22 | Curvas R(r) para n = 1–3; serve de modelo gráfico, mas **não** tem f. |
| Contração lantanídica / actinídica | Cotton Fig. 28-2 (citada em p. 1058 e 1081; gráfico de raios de M³⁺ e M⁴⁺ de Ln e An) | Duas séries na mesma escala mostram a queda nos dois blocos. Não abri a figura na imagem: conferir antes de usar como modelo. |
| 4f × 5f e níveis | Cotton Fig. 28-1, p. 1080 | Energias relativas de promoção f→d para Ln e An: base da cena de actinídeos. |
| Magnetismo: spin-only × J | Cotton Fig. 27-2, p. 1060 | μ medido contra spin-only e contra a curva de J ao longo da série: mostra a "corcova" dupla e porque o spin-only falha. Não abri a imagem. |
| Estados J e kT | Cotton Fig. 27-1, p. 1059 | Compara a separação entre J com kT (Eu, Sm): a ideia da exceção, em uma figura. |
| Troca iônica e ordem de eluição | Housecroft Fig. 24.2, p. 748 | Picos em ordem Lu → La numa coluna longa; fácil de redesenhar como cromatograma sintético a partir dos K_f. |
| Estruturas de NC altos | Housecroft Fig. 24.3, p. 750; Miessler Fig. 9.35, p. 339–340 | Poliedros de 9 a 11 vértices (La, Ce, Eu); modelo para o cartão "Química do Ln³⁺". |
| Cores dos aquoíons | Housecroft Tab. 24.3, p. 745 | Tabela de cores por Ln³⁺: base da fileira de cores. |
Banco livre: **não procurei** (as figuras acima se refazem de fórmulas e dados; não há conceito que dependa de foto).

## Conceito → página (alimenta `conceitos.json`)
contração lantanídica: Housecroft p. 743, Cotton p. 1058 · orbital f: Housecroft p. 742–743 · terras raras: Housecroft p. 742 · acoplamento Russell–Saunders / J: Housecroft p. 745–746, Cotton p. 1059 · luminescência: Housecroft p. 746 · actinídeo: Housecroft p. 741–743 · transurânico: Housecroft p. 742 · momento magnético de Ln³⁺ (Landé): Housecroft p. 582 e 745 · troca iônica de Ln: Housecroft p. 747.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Housecroft & Sharpe, *Inorganic Chemistry*, 2ª ed., Pearson, 2005, cap. 24 (lantanoides e actinoides), 22 (Tab. 22.1), 20 (eq. 20.15) · módulo 15.
- Cotton & Wilkinson, *Advanced Inorganic Chemistry*, 3ª ed., Interscience, 1972, cap. 27–28 · módulo 15.
- Shannon, R. D., *Acta Cryst.* A32, 751 (1976), via CRC Handbook, "Ionic Radii in Crystals" (original não está no acervo).

## Pendências
- `[PENDENTE_FONTE]`: página impressa do CRC "Electrochemical Series"; fonte do efeito antena.
- Imagens de Cotton Fig. 27-2 e Fig. 28-2 não foram abertas (só o texto OCR): conferir antes de modelar.
- Página do Apêndice B-8 do Miessler (funções angulares f).
- Não li as aulas do acervo (só o contrato as cita); nenhuma entrou como fonte.
