# Mapa de fontes: módulo 8a, Blocos s e p, parte A: grupos 1, 2 e 13 (`blocos-s-e-p-a`)

Data: 10/12/2026 · Dados: `src/data/blocos-s-e-p-a.json` (todos `"revisao": "ia"`).
Conversão: **Miessler 5ª ed. (pt-BR), página impressa = página do PDF − 15** (cabeçalhos "=== p. 270 (PDF)" com rodapé "255" conferidos no texto). Leitura **só no texto indexado**, sem abrir PDF, sem imagem. O CRC **não foi usado** (o Miessler cobriu tudo o que entra; pendências abaixo).
Conferência de dígitos por consistência (o OCR deste capítulo não inverteu os números das Tabelas 8.3, 8.4, 8.5, 2.9): EI dos grupos 1 e 2 caem monotonicamente (520>496>419>403>376; 899>738>590>549>503); eletronegatividade de Allen idem; pontos de fusão do grupo 1 caem; raios de cristal crescem no grupo (90<116<152<166<181; 59<86<114<132<149) e batem com os de Shannon (NC 6). Grupo 13 não é monotônico (578, 579, 558, 589), como se espera (Ga e Tl após camadas d/f). Pontos de fusão do grupo 2 também não são monotônicos (1287, 649, 839, 768, 727): normal. **Não confirmado na imagem.**

## Tópicos por cena

| Cena | Tópico | Livro, página impressa | Ideia (palavras próprias) | Dado numérico |
|---|---|---|---|---|
| 1, 2 | Alcalinos + O₂ | Miessler p. 256 (tabela da combustão) | No ar, Li dá óxido (peróxido só em menor quantidade), Na dá peróxido (óxido menor), K, Rb e Cs dão superóxido. | produtos em `reacoes`; O–O: O₂ 120,8, O₂⁻ 135, O₂²⁻ 149 pm (p. 287, Tab. 8.12) |
| 1 | Alcalinos + H₂O | p. 255 | Reação vigorosa que dá H₂ e cresce descendo o grupo; o livro escreve só a do Na. | equação do Na |
| 1 | Alcalinos em NH₃ líquida | p. 256, p. 258 | Dissolvem dando elétrons solvatados (azul, banda larga perto de 1500 nm); a solução se decompõe devagar em amida; Na⁻ (alcaleto) com criptando. | `amonia_liquida` |
| 1, 3 | Alcalino-terrosos: H₂O e ácidos | p. 260 | Todos reagem com ácidos dando H₂ (equação do Mg); Ca e mais pesados reagem com água (equação do Ca); Be é diferente. | equações do Mg e do Ca |
| 3 | Tendências, grupos 1 e 2 | p. 255, 259 (Tab. 8.3, 8.4); p. 39 (Tab. 2.9) | EI, eletronegatividade e ponto de fusão do grupo 1 caem descendo; grupo 2 tem EI maior e pontos de fusão maiores que o grupo 1 vizinho (carga nuclear maior, átomo menor). | `elementos` |
| 4 | Anomalias do 2º período | p. 249; p. 248; p. 260–261 | O 2º período difere do resto do grupo (átomo pequeno, eletronegatividade alta); B tem EI menor que Be; Be é covalente; B é não metal. | EI B 801 < Be 899 |
| 5 | Relações diagonais | p. 249; p. 261 | Li–Mg (LiF e MgF₂ pouco solúveis), Be–Al (carbonatos e hidróxidos de solubilidade parecida), B–Si (tetraedros BO₄ e SiO₄). | raios 90/86 e 59/68 pm; Allen 0,912/1,293; 1,576/1,613; 2,051/1,916 |
| 6 | Grupo 13 de B a Tl | p. 261, 265 (Tab. 8.5) | Caráter metálico cresce descendo; Al a Tl dão 3+, Tl também 1+ (efeito do par inerte, que o livro diz ter causas mais complexas). | `elementos`, `grupo13` |
| 7 | Diborano e 3c-2e | p. 261 (texto), p. 262–263 (Fig. 8.11–8.14) | 12 elétrons de valência: 8 nas quatro ligações terminais B–H, 4 nas duas pontes (2 por ponte, três centros). Três OMs ligantes (2 ag, 1 b3u) seguram as pontes. | 12 − 8 = 4 elétrons |
| 7 (Entenda melhor) | Borazina, BN, BX₃, isótopos | p. 264–266 | Borazina é o "benzeno inorgânico"; B–N muito polar; BN cúbico ~ diamante, hexagonal ~ grafite; BX₃ planares, ácidos de Lewis. | EN B 2,051 e N 3,066; ¹¹B 80,4 % e ¹⁰B 19,6 % |

## Matriz elemento × reagente (contagem)
Colunas: O₂, H₂O, H₂, N₂, halogênios, ácidos (+ NH₃ líquida, extra do livro). 15 elementos.
- **Com dado (colunas do contrato, 15 × 6 = 90 células): 18** (O₂ 5 · H₂O 8 · ácidos 5 · H₂, N₂ e halogênios 0). Com NH₃: **23 de 105**.
- Das 23, a equação está **escrita no livro** só para Na + H₂O, Ca + H₂O, Mg + H⁺ (3) e M + NH₃ → MNH₂ (M genérico, 5 células); 10 usam o exemplo generalizado (`generalizado_do_exemplo: true`) e 5 (óxidos) vêm da tabela de produtos, balanceadas por mim. Ver decisões 1 e 2.
- Equações dos alcalinos com O₂ não estão escritas no livro: o livro só dá o produto principal/menor; a equação foi balanceada por mim. Todas conferidas em átomos e carga por script (cada espécie guarda `atomos` e `carga` no JSON, para o teste do modelo).
- Grupo 13 inteiro, H₂, N₂ e halogênios: **sem dado** (o livro cita BX₃, Al₂X₆, BeX₂ e BeH₂ só como compostos, não como reação do elemento).

## Dados e divergências
- Eletronegatividade: **escala de Allen** (Mann, Meek, Allen, 2000), como no livro; não é Pauling. A tela deve dizer a escala.
- Afinidade eletrônica de Be a Ba, Ga, In, Tl e ponto de ebulição de Be, Ba, B são "valores aproximados" no livro: marcados `aproximado: true`.
- **Raio**: só raio de **cristal** (NC 6, Shannon) para Li–Cs, Be–Ba e Al (p. 39). **B, Ga, In, Tl: `[PENDENTE_FONTE]`** (Apêndice B-1 não está no texto). A tendência de raio do grupo 13 fica sem dado.
- **E°(M⁺/M)**: tabelas 8.3 e 8.4 trazem valores iguais para K, Rb e Cs (−2,92) e para Ba e Ra, o que destoa da literatura; **não usei** nenhum E°.
- **Tabela 8.6** (benzeno × borazina): números ilegíveis no OCR (dígitos invertidos, coluna misturada): `[PENDENTE_FONTE]` até conferir a imagem.
- **B₂H₆**: comprimentos e ângulos **não estão no texto**; também não existe em `moleculas3d.json`: `[PENDENTE_FONTE]`.

## Figuras de referência (só modelo; redesenhar)
| Conceito | Onde | Por que funciona |
|---|---|---|
| Combustão dos alcalinos | Miessler p. 256 (tabela óxido/peróxido/superóxido) | Matriz 5 × 3 com o principal e o menor entre parênteses; base direta do "prever antes de ver". |
| Eletronegatividade e EI no bloco p | Miessler Fig. 8.2 (p. 248) e Fig. 8.3 (p. 249) | A Fig. 8.3 (gráfico de EI por elemento) mostra as quebras B<Be e O<N de uma só vez. |
| BeCl₂ cristal × vapor | Miessler Fig. 8.9 (p. 260) | Cadeia com pontes de Cl ao lado do monômero linear: a mudança de coordenação é visível. |
| Orbitais do diborano | Miessler Fig. 8.11–8.14 (p. 262–263) | Mostra o grupo de orbitais e o MO ligante b3u abrangendo as duas pontes; ótima para a ponte 3c-2e (redesenhar só o esquema, sem a teoria de grupos). |
| Boranos e carboranos | Miessler Fig. 8.15 (p. 264) | Poliedros com pontes H, para "Entenda melhor". |
| Imagem livre | não pesquisada | Pendente se o `curador-de-figuras` quiser foto de Na na água ou de borax (CC0/CC BY, licença a confirmar). |

## Conceito → página (para `conceitos.json`)
anomalia do 2º período 249; relação diagonal 249; peróxido e superóxido 256 e 287; elétron solvatado 256; alcaleto 258; efeito do par inerte 265; ligação 3c-2e 261; borano 261 e 264; diborano 261–263; eletronegatividade (Allen) 248; energia de ionização (tendência, B<Be) 248–249; borazina 265; ácido de Lewis (BX₃) 264–265.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler, Fischer, Tarr. *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 8 (p. 245–270) e Tab. 2.9 (p. 39) e Tab. 8.12 (p. 287) · acervo local · módulo 8a.
- Mann, Meek, Allen. *J. Am. Chem. Soc.* 2000, 122, 2780 (eletronegatividades de Allen, via Miessler) · Hotop e Lineberger, *J. Phys. Chem. Ref. Data* 1985, 14, 731 (afinidades, via Miessler) · Shannon, *Acta Cryst.* 1976, A32, 751 (raios, via Miessler).

## ⚠️ Decisões para o Gabriel
1. **Generalização de equações**: o livro escreve a equação só para um elemento (Na + H₂O; Ca + H₂O; Mg + H⁺) e afirma o comportamento para o grupo. Mostrar os demais (K + H₂O → KOH + H₂ etc.) como "generalizado do exemplo do livro", com selo, ou deixar só o exemplo literal? Em especial **Be + H⁺**: o livro diz "todos os alcalino-terrosos reagem com ácidos", mas também que o Be é diferente.
2. **Equações dos óxidos alcalinos** foram balanceadas por mim a partir dos produtos da tabela (o livro não as escreve). Aceita?
3. **Combustão "no ar"** (não em O₂ puro): a matriz usa a coluna O₂; manter, avisando na legenda.
4. **Li "anomalia"**: o livro só mostra que Li dá óxido; não explica. O módulo não atribui causa (tamanho/polarização seria "memória", sem página). Aceita deixar sem explicação, ou prefere trazer outro livro?
5. **Aulas do Gabriel** (grupos 1A/2A, boro) não foram lidas aqui (o contrato as limita a ordem de tópicos).

## Pendências
- Raios de B, Ga, In, Tl (Apêndice B-1 ou CRC); Tabela 8.6 (borazina); geometria do B₂H₆ (comprimentos, ângulos, `moleculas3d.json`); processos Hall–Héroult e Solvay (não estão no cap. 8 lido; Tab. 8.1 só lista NaCl, CaO, Na₂CO₃, NaOH como produtos industriais, p. 246: citar só isso); acidez/anfoterismo de Al₂O₃ e B₂O₃ (só como exercício 6.35, sem texto).
- Páginas e dígitos conferidos só no texto indexado; conferir na imagem se alguém abrir o PDF.
