# Mapa de fontes: módulo 1, Estrutura atômica e tendências periódicas (`estrutura-atomica`)

> Bibliógrafo · 28/11/2026 · contrato: `docs/contratos/estrutura-atomica-contrato.md` · dados: `src/data/estrutura-atomica.json` e `src/data/slater.json`
> Estado dos dados: `"revisao": "ia"` (conferido com a fonte indicada; nenhum dado é `comunidade` nem `autor`).

## Conversões de página
- **Miessler**, *Química Inorgânica*, 5ª ed. (Pearson, 2014): página impressa = página do PDF − 15 (conferido: PDF 45 → "30", PDF 54 → "39"). O PDF tem camada de texto; as tabelas rotacionadas (Tab. 2.7, Tab. 3.5) saem embaralhadas no texto, por isso a Tabela 2.7 foi conferida pelo CRC e não copiada. O Apêndice B (valores de EI, AE e eletronegatividade) **não está no PDF** ("on-line em sv.pearson.com.br"); por isso os números vêm do CRC.
- **CRC Handbook**, 84ª ed.: a página impressa vem no rodapé de cada página do PDF (ex.: "1-19", "9-74", "10-178"); não há conversão fixa.

## Tópicos → fonte → ideia
| Tópico | Fonte (página impressa) | A ideia, em uma frase | Número? |
|---|---|---|---|
| Orbitais e funções radiais (base para penetração) | Miessler 5ª ed., 2.2.2, p. 21–24, Fig. 2.7 | A probabilidade radial mostra que orbitais s chegam mais perto do núcleo do que p e d do mesmo n. | não |
| Aufbau, exclusão de Pauli, regra de Hund | Miessler, 2.2.3, p. 26–28 (Tab. 2.6, p. 26) | Preenche-se do menor n e l para o maior, sem repetir os quatro números quânticos, e os elétrons se espalham em orbitais degenerados com spins paralelos. | Tab. 2.6 (multiplicidade) |
| Ordem de preenchimento (Klechkowsky, n + l) e tabela periódica como guia | Miessler, p. 29 (texto e Fig. 2.9) | Quanto menor n + l, mais cedo o subnível enche; empate vai para o menor n; por isso 4s antes de 3d. | não |
| Configurações dos elementos | Miessler, Tab. 2.7, p. 31 (exceções marcadas com XVII); CRC 84ª, p. 1-19 e 1-20 | Lista a configuração do estado fundamental de cada elemento, com as exceções (Cr, Cu, Nb, Mo...). | sim, configuração (usada: CRC; as exceções coincidem com o Miessler) |
| Blindagem e Z* (conceito) | Miessler, 2.2.4, p. 30 | Cada elétron blinda os mais externos; Z* = Z − S mede a atração que o elétron sente. | não |
| Regras de Slater | Miessler, p. 30 (grupos e regra 3a), p. 32 (regras 3b, 3c, 4a, 4b); Slater, Phys. Rev. 1930, 36, 57 | Elétrons à direita do grupo não blindam; no mesmo grupo 0,35 (0,30 no 1s); n−1 dá 0,85; n−2 ou menos dá 1,00; para d e f tudo à esquerda dá 1,00. | sim: 0,35 / 0,30 / 0,85 / 1,00 (`slater.json`) |
| Exemplos resolvidos de Slater | Miessler, Exemplo 2.3, p. 32–33 (O 2p: S = 3,45, Z* = 4,55; Ni 3d: S = 20,45, Z* = 7,55; Ni 4s: S = 23,95, Z* = 4,05) | Mostram a contagem passo a passo, inclusive que o 4s do Ni é menos preso que o 3d. | sim (`slater.json`, `exemplos_do_livro`) |
| Por que Slater usa 0,85 e 1,00 | Miessler, p. 33 (último parágrafo) | s e p têm probabilidade perto do núcleo, então blindam os d de forma total e os s/p do nível seguinte só em 85%. | sim (0,85; 1,00) |
| Limites e refinamentos das regras (Slater é aproximado) | Miessler, p. 34 | Regras refinadas e cálculos mais completos (troca, energia coulombiana) concordam melhor com os dados. | não |
| Anomalias de configuração (Cr, Cu) | Miessler, p. 34–35 (Fig. 2.12) | Cr e Cu têm 4s¹; a explicação por "subnível semipreenchido" é incompleta: pesam as energias de troca e de repulsão. | não |
| Perda de elétrons dos metais de transição | Miessler, p. 36 | Nos cátions de metais d, os elétrons ns saem primeiro porque o (n−1)d fica mais estável. | não |
| Energia de ionização e suas tendências, anomalias B < Be e O < N | Miessler, 2.3.1, p. 36–37 (Fig. 2.13, p. 37) | EI sobe ao longo do período e cai no grupo; o elétron 2p do B é mais fácil de tirar que o 2s do Be, e o 4º 2p do O sofre repulsão de par. | valores: CRC p. 10-178/10-179 |
| Afinidade eletrônica (definição e tendência) | Miessler, 2.3.2, p. 37–38 (definição como ΔU de A⁻ → A + e⁻; Figs. 2.13 e 2.14) | A AE segue um padrão em zigue-zague parecido com o da EI, deslocado de um elemento. | valores: CRC p. 10-147/10-148 |
| Raios: covalente, van der Waals, iônico | Miessler, 2.3.3, p. 38–40 (Tab. 2.8 = raios covalentes apolares, p. 39; Tabs. 2.9–2.12, p. 39–40) | O tamanho diminui no período (carga nuclear cresce) e há várias definições de raio; o livro cita o de van der Waals como outra e dá a ressalva de que seus dados são pouco consistentes. | Tab. 2.8 = Sanderson/Chen (diferente de Cordero, ver decisões) |
| Eletronegatividade (Pauling, outras escalas) | Miessler, 3.2.3, p. 57–59 (Tab. 3.3, p. 57; Tabs. 3.4 e 3.5, p. 58) | Pauling partiu das energias de ligação; o livro adota a escala de Allen em unidades de Pauling. | Pauling: CRC p. 9-74 |
| Raios covalentes (valores) | Cordero *et al.*, Dalton Trans. 2008, 2832–2838 | Estatística de distâncias do banco de cristais (CSD) para todo o bloco até Cm. | sim |
| Raios de van der Waals (valores) | Bondi 1964; Mantina *et al.* 2009 (lidos de forma secundária) | Raio de contato entre átomos não ligados. | sim (incompleto, ver pendências) |
| Z_ef de Clementi–Raimondi | Clementi e Raimondi, J. Chem. Phys. 1963, 38, 2686 (lido de forma secundária) | Valores de Z_ef por subnível ajustados a cálculos SCF; compare com Slater. | sim, Z = 1 a 36 |
| Massas atômicas | CRC 84ª, "Standard Atomic Weights (2001)", p. 1-12 a 1-14 | Massa média natural em u, com incerteza no último dígito. | sim |

## Dados numéricos com fonte (resumo)
| Propriedade | Fonte e página | Cobertura | Observação |
|---|---|---|---|
| `configuracao` | CRC 84ª p. 1-19/1-20; Miessler Tab. 2.7 p. 31 | Z 1–86 | Conferida: a configuração gerada reproduz, subnível por subnível, a tabela do CRC para os 86 elementos. Escrita na ordem de preenchimento do Miessler (4s antes de 3d). |
| `massa_atomica` (u) | CRC p. 1-12, 1-13, 1-14 | Z 1–86 | Sem a incerteza; radioativos (Tc, Pm, Po, At, Rn) levam a massa do isótopo de maior meia-vida, que o CRC põe entre colchetes. |
| `raio_covalente_pm` | Cordero 2008, via Wikipedia (`a conferir no artigo`) | Z 1–86 | C = sp³ (76); Mn, Fe, Co = spin baixo (139, 132, 126); spin alto nas notas. Coincide com `elementos-desenho.json`. |
| `raio_vdw_pm` | Bondi 1964 e Mantina 2009, via Wikipedia (`a conferir nos artigos`) | 51 de 86 | Valor de Mantina quando existe, senão Bondi; H, Li e Br têm também o valor de Bondi em `raio_vdw_alternativo_pm`. |
| `ei1_eV` | CRC p. 10-178 (Z 1–40) e 10-179 (Z 41–86) | 85 de 86 | At não tem valor na tabela do CRC. |
| `afinidade_eV` | CRC p. 10-147 (Z 1–23) e 10-148 (Z 24–86) | 59 de 86 | 14 elementos têm "íon negativo não estável" ou ≈ 0 (`sem_dado`); os lantanídeos Ce–Tm e Lu não constam: pendentes (13). Método (`afinidade_metodo`): `calc` = calculado, não medido. |
| `eletronegatividade_pauling` | CRC p. 9-74 | 77 de 86 | Sem valor (— no CRC): He, Ne, Ar, Kr, Pm, Eu, Tb, Yb, Rn. |
| Regras de Slater | Miessler p. 30–33 | completo | `slater.json`; exemplos do livro e dois derivados (Na 3s: Z* = 2,20; Cl 3p: Z* = 6,10, calculados pelas regras, não impressos). |
| Z_ef de Clementi–Raimondi | artigo de 1963 via Wikipedia (`a conferir`) | Z 1–36 | 1s a 4p conforme o elemento; Z 37–86 estão no artigo de 1967. |

## Sugestão de linhas para `docs/regras/REFERENCIAS.md` (o coordenador junta lá)
| Fonte | Tipo | Onde está / como acessar | Usada em |
|---|---|---|---|
| CRC Handbook, 84ª ed., "Electron Configuration" (p. 1-19/1-20), "Standard Atomic Weights" (p. 1-12 a 1-14), "Electronegativity" (p. 9-74), "Electron Affinities" (p. 10-147/148), "Ionization Potentials" (p. 10-178/179) | livro de referência | salvo: `referencias/autorais e UFSC/crc handbook.pdf` | `src/data/estrutura-atomica.json` |
| Miessler, 5ª ed., cap. 2 (p. 26–40) e 3.2.3 (p. 57–59) | livro-texto | salvo (PDF − 15) | `slater.json`, texto do módulo 1 |
| J. C. Slater, *Atomic shielding constants*, Phys. Rev. 1930, 36, 57 | artigo | https://doi.org/10.1103/PhysRev.36.57 (citado no Miessler, p. 34 e ref. 17; não consultado diretamente) | regras de Slater |
| E. Clementi, D. L. Raimondi, *Atomic Screening Constants from SCF Functions*, J. Chem. Phys. 1963, 38, 2686 | artigo | https://doi.org/10.1063/1.1733573 (lido pela tabela de https://en.wikipedia.org/wiki/Effective_nuclear_charge; **conferir no artigo, acesso pela UFSC**) | `slater.json` (Z 1–36) |
| E. Clementi, D. L. Raimondi, W. P. Reinhardt, J. Chem. Phys. 1967, 47, 1300 | artigo | https://doi.org/10.1063/1.1712084 | **pendente** (Z 37–86) |
| A. Bondi, J. Phys. Chem. 1964, 68, 441 · M. Mantina *et al.*, J. Phys. Chem. A 2009, 113, 5806 | artigos | lidos pela tabela de https://en.wikipedia.org/wiki/Atomic_radii_of_the_elements_(data_page); **conferir nos artigos** | `raio_vdw_pm` |
| S. Alvarez, *A cartography of the van der Waals territories*, Dalton Trans. 2013, 42, 8617 | artigo | https://doi.org/10.1039/c3dt50599e (RSC bloqueou o acesso automático; **não usado**) | candidato a substituir os vdW acima, se o Gabriel acessar pela UFSC |
| B. Cordero *et al.*, Dalton Trans. 2008, 2832 | artigo | já listada em `docs/regras/REFERENCIAS.md`; agora também em `estrutura-atomica.json` (Z 1–86) | `raio_covalente_pm` |

## ⚠️ Decisões para o Gabriel
1. **Raio de van der Waals: Alvarez 2013 não foi usado.** O artigo está atrás de assinatura e a tabela não pôde ser lida; ficaram Bondi (1964) e Mantina (2009), vistos de forma secundária (Wikipedia). Cobrem só o grupo principal e poucos metais (51 de 86). Se você acessar o artigo pela UFSC, Alvarez traz valores para quase todos os elementos e poderia ser a fonte única. Os valores de H, Li e Br diferem entre Bondi e Mantina (guardados os dois).
2. **Terceira definição de raio no próprio livro-base.** O Miessler (Tab. 2.8, p. 39) traz raios covalentes "apolares" de Sanderson/Chen, que diferem de Cordero (ex.: O 73 × 66 pm, N 75 × 71 pm). A tabela fica com Cordero (decisão sua); o texto precisa avisar o aluno de que o livro mostra outros números.
3. **Eletronegatividade: Pauling × Allen.** O contrato pede Pauling (CRC, p. 9-74). A Tabela 3.5 do Miessler usa a escala de **Allen** em unidades de Pauling (He 4,160, Ne 4,787; leitura do texto do PDF, confira na imagem). O texto não deve dizer que "o livro usa Pauling". Há 9 elementos sem valor de Pauling no CRC.
4. **Mn, Fe, Co em Cordero:** o artigo dá spin baixo e alto; usei o de **spin baixo** como padrão e deixei o de spin alto na nota. C: sp³ (76), com sp² (73) e sp (69) na nota.
5. **Classificação dos lantanídeos e do bloco.** Seguindo o Miessler (Fig. 2.9, p. 29): La no grupo 3 (bloco d); Ce a Lu (Z 58–71) em série própria (`grupo: null`, bloco f). O H e o He ficam no bloco s. A IUPAC mais recente discute La/Lu no grupo 3; o livro-base não.
6. **Ordem de escrita das configurações:** por ordem de preenchimento, como o Miessler (`[Ar] 4s2 3d10 4p1`, `[Xe] 6s2 4f14 5d1`), não por n crescente (`3d 4s`). O modelo `subniveis()` deve tratar os dois.
7. **Slater: grupos além de 5d.** O livro termina a lista em "(5d) (e assim por diante)"; a sequência (5f), (6s,6p), (6d), (7s,7p) é extensão nossa, marcada como tal no JSON. **Correção (construtor, 28/11/2026): os elementos do 6º período (Cs a Rn) USAM o grupo (6s,6p), que é extensão nossa.** Como o módulo vai só até Z = 86, os elementos pedidos não a usam.
8. **Convenções de sinal:** a AE do CRC e a do Miessler usam o mesmo sentido (positiva quando o ânion é estável); o Miessler a define como ΔU da perda do elétron, e o CRC como diferença de energia entre neutro e ânion.

## Pendências (`[PENDENTE_FONTE]`)
- **Conferir no artigo original** (acesso UFSC/CAPES): Cordero 2008 (todos os raios), Clementi e Raimondi 1963 (36 elementos) e Bondi/Mantina; todos foram lidos em tabelas secundárias (Wikipedia), como já se fez em `elementos-desenho.json`.
- Raio de van der Waals de 35 elementos: Sc–Co, Y–Rh e La–Ir (Z = 21–27, 39–45, 57–77). Sc aparece na Wikipedia com 211 pm *sem citação*, por isso não foi usado.
- Afinidade eletrônica dos lantanídeos Ce–Tm e Lu (Z = 58–69, 71): o CRC não a lista (13 elementos).
- Primeira energia de ionização do At (Z = 85): o CRC deixa em branco (a ASD do NIST poderia ter, não consultada).
- Z_ef de Clementi–Raimondi para Z = 37–86: vem do artigo de 1967 (acesso necessário).
- Slater 1930: as regras foram tomadas **do Miessler**; o artigo original não foi consultado.
- Os exemplos "derivados" (Na 3s, Cl 3p) são contas feitas aqui pelas regras; o teste do modelo deve usá-los como controle, não como "valor do livro".

## Para o redator e o construtor
- Para o texto sobre penetração use p. 21–24 (funções radiais) e p. 33 (última parte); o livro não tem uma seção própria chamada "penetração".
- Para o teste do modelo: valores impressos do livro são só os de `exemplos_do_livro` (O 2p, Ni 3d, Ni 4s); o exercício 2.6 (Sn) e o 2.7 (U) não têm resposta no PDF.
- Anomalia de EI para as questões: B < Be e O < N têm explicação em p. 36–37; valores no JSON: Be 9,3227, B 8,29803, N 14,53414, O 13,61806 eV (CRC p. 10-178).

## Atualização de 09/12/2026 (lacunas apontadas pelo curador de figuras)

### EI sucessivas (cena 8) — FECHADO
- **Arquivo novo:** `src/data/ionizacao-sucessiva.json` (não toca em `estrutura-atomica.json`). Elementos **Z = 1 a 18** (H a Ar), todas as EI₁…EI_Z, em eV; cada elemento tem exatamente Z valores.
- **Fonte:** CRC Handbook, 84ª ed., "Ionization Potentials of Atoms and Atomic Ions": **p. 10-178** (estágios I a VIII) e **p. 10-180** (estágios IX a XVIII, "+8 Ions to +15 Ions" e "+16 Ions to +23 Ions"). Conversão desta seção: página do PDF = 1358 + n (10-178 = PDF 1536; conferido na imagem). Valores lidos na imagem, não só no OCR.
- **Conferências automáticas (feitas ao montar o arquivo):** (a) nº de valores = Z; (b) EI₁ igual ao `ei1_eV` do JSON principal para os 18 elementos; (c) sequência estritamente crescente em cada elemento.
- Para a cena 8 (Na, Mg, Al, Si): o "salto" está em EI₂/EI₁ de Na (47,29 / 5,14), EI₃/EI₂ de Mg (80,14 / 15,04), EI₄/EI₃ de Al (119,99 / 28,45) e EI₅/EI₄ de Si (166,77 / 45,14). Nota: o CRC traz muitos dígitos (ex.: 4120,8857 eV no Ar⁺¹⁷); manter como impresso, mostrar 3–4 algarismos significativos na tela.
- Divergência com NIST: **não consultado** (o CRC cita o NIST como fonte, ref. 7 da seção). Para elementos acima de Ar (Z 19–42) o CRC tem só alguns estágios (p. 10-178/179/180), por isso o arquivo para em Z = 18; se quiserem Ca–Zn, é fácil estender (p. 10-178 e 10-180 têm as colunas).
- Linha para `docs/regras/REFERENCIAS.md`: a do CRC já cobre; acrescentar "Ionization Potentials of Atoms and Atomic Ions (p. 10-178 a 10-180)" na lista de seções usadas.

### Funções radiais hidrogenoides (cena 5) — FECHADO, com correção de numeração e um erro de impressão
- **Não é a Tabela 2.2, p. 21.** A Tabela das funções radiais é a **Tabela 2.4, p. 20** (a 2.3 é a das funções angulares; "Funções angulares/radiais" no texto, p. 21; gráficos R(r) e 4πr²R² para n = 1 a 3 na **Fig. 2.7, p. 22**). Conferido olhando a imagem (PDF 35 = p. 20; 36 = p. 21; 37 = p. 22).
- **Arquivo novo:** `src/data/funcoes-radiais.json` (1s, 2s, 2p, 3s, 3p, 3d; fórmula em TeX e em expressão numérica, σ = Zr/a₀).
- **⚠️ Erro de impressão provável no 2s:** a linha R₂ₛ da Tabela 2.4 (edição em português) traz um fator 2 a mais, "2[Z/2a₀]^{3/2}(2 − σ)e^{−σ/2}". Com esse 2 a integral de r²R² dá 4 (não 1) e R(0) passaria de 1,4, fora do eixo da Fig. 2.7, que começa perto de 0,7. As outras cinco funções, integradas numericamente, dão exatamente 1. O JSON usa a forma normalizada (sem o 2) e registra o fato em `erro_de_impressao_2s`. **Decisão do Gabriel:** conferir com a edição em inglês e, se confirmado, registrar em `/correcoes`.
