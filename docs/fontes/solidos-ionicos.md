# Mapa de fontes: módulo 6, Sólidos iônicos e teoria de bandas (`solidos-ionicos`)

Data: 10/12/2026 · Dados: `src/data/solidos-ionicos.json` (todos `"revisao": "ia"`).
Conversões: **Miessler 5ª ed. (pt-BR): página impressa = página do PDF − 15** (cabeçalhos "=== p. 235" = 220 conferidos no texto). **CRC**: o texto indexado traz o rodapé "© 2000 CRC Press LLC" (não é a 84ª ed. confirmada; mesma situação do módulo 5). Páginas do CRC (12-24, 5-1, 5-3, 5-10, 5-11, 10-147, 10-178, 2-43) foram **inferidas pela sequência do texto indexado**, não olhadas na imagem; a convenção do número no texto varia (início ou fim da página), margem de ±1. Conversão eV → kJ/mol: 96,485332 (CODATA 2018, NIST).
**Leitura só no texto indexado (sem abrir PDF).** O OCR do Miessler inverteu os dígitos das tabelas (Madelung, ciclo do LiF, RbCl): conferi lendo ao contrário e checando por soma (LiF: 161+79+520−328−1050 = −618) ou pelo valor clássico (M do NaCl = 1,74756). **Não confirmado na imagem.**

## Tópicos por cena

| Cena | Tópico | Livro, página impressa | Ideia (palavras próprias) | Dado numérico |
|---|---|---|---|---|
| 1, 2 | NaCl | Miessler p. 219–220 (Fig. 7.7a) | Dois cfc (Na⁺ e Cl⁻) deslocados de meia aresta; cada íon tem 6 vizinhos. | Z = 4, NC 6:6; `estruturas` |
| 1, 2 | CsCl | Miessler p. 220 (Fig. 7.7b, nota II) | Cubo simples de um íon com o outro no centro; não é cúbica de corpo centrado, porque os dois íons diferem. | Z = 1, NC 8:8 |
| 2 | ZnS blenda e wurtzita | Miessler p. 220 (Fig. 7.8) | Blenda: cfc com cada íon em metade dos buracos tetraédricos do outro; wurtzita é a versão hexagonal, mais rara. | blenda Z = 4, NC 4:4; wurtzita Z = 2 (posições: geometria, `[PENDENTE_FONTE]`) |
| 2 | Fluorita (e antifluorita) | Miessler p. 220–221 (Fig. 7.9) | Ca²⁺ em cfc com F⁻ em todos os 8 buracos tetraédricos; invertida (Li₂O) vira antifluorita. | Z = 4 (Ca₄F₈), NC 8:4 |
| 2 (Entenda melhor) | Rutilo | Miessler p. 221 (Fig. 7.11) | Octaedros TiO₆ distorcidos em colunas; Ti NC 6, O NC 3. | sem posições |
| 3 | Relação de raio | Miessler p. 222 (Tab. 7.1, Ex. 7.2, Ex. 7.3) | Cátion pequeno cabe em buraco menor; é regra aproximada (acerta cerca de 2/3 dos casos). | limites 0,414 / 0,732 / 1,00; NaCl 113/167 = 0,677 e 116/167 = 0,695; ZnS 74/170 = 0,435; CaF₂ 0,97; CsF r⁻/r⁺ = 119/181 = 0,657 |
| 4 | Energia de rede e Madelung | Miessler p. 224–225 (Tab. 7.2 na p. 225) | Somar a atração de todos os pares de íons dá um fator geométrico (M), com correção de repulsão (Born–Mayer). | M: NaCl 1,74756; CsCl 1,76267; blenda 1,63805; wurtzita 1,64132; CaF₂ 2,51939; ρ = 30 pm; ΔnRT −4,95 (AB) e −7,43 (AB₂) kJ/mol |
| 5 | Ciclo de Born–Haber | Miessler p. 223 (LiF); CRC 5-1, 5-3, 5-10, 5-11, 10-147, 10-178, 12-24 | Formar o sal a partir dos elementos = sublimar, dissociar, ionizar, capturar elétron e formar a rede; a soma é a ΔfH. | `born_haber`: NaCl, CaF₂ e (conferência) LiF |
| 6 | Solubilidade e HSAB | Miessler p. 225–226 (7.2.2) | Dissolver = energia de rede + solvatação dos íons; pares de íons de mesmo tamanho (LiF, CsI) tendem a menos solúveis. | RbCl: 689 − 358 − 316 = 15 kJ/mol |
| 7 | Orbitais → bandas | Miessler p. 227–228 (Fig. 7.14–7.15) | n átomos dão n orbitais que se juntam em banda; a densidade de estados descreve onde se concentram. | sem número (Hückel: cálculo do modelo) |
| 8 | Isolante, condutor, semicondutor | Miessler p. 227–229 (Fig. 7.16; Tab. 7.3, p. 229) | Lacuna grande + banda cheia isola; banda parcial conduz; lacuna ≲ 2 eV dá semicondutor. | Si 1,110; Ge 0,664; GaAs 1,441 eV etc. |
| 8 | Defeitos | Miessler p. 237 (vazios, autointersticiais, substituições, deslocamentos); CRC glossário p. 2-43 (Frenkel, Schottky) | Todo cristal tem imperfeições; vazio e autointersticial são os pontuais. | ≈ 1 vazio em 10 000 perto da fusão |

## Dados e divergências (registradas, não resolvidas)
- **Madelung (leitura do OCR)**: as seis linhas da Tab. 7.2 vieram com dígitos invertidos; os cinco valores entrados coincidem com os clássicos; **rutilo ficou `[PENDENTE_FONTE]`** (a leitura dá 2,385 contra 2,408 usual; não arrisquei). Alumina (4,040) fora do escopo.
- **Raio de Cs/Cl em CsCl**: p. 220 diz "167 pm e 202 pm" (Cl⁻ e Cs); p. 222 usa Cs⁺ 181 pm (CsF). Provável diferença de NC (8 vs 6) mas o livro não explica; usar com a coordenação declarada. **Na⁺**: o livro usa 113 pm (NC 4) e 116 pm (NC 6), valores do Apêndice B-1 (não lido), não os de Shannon (99/102 pm).
- **Convenção de sinal da energia de rede**: Miessler dá ΔH de formação do cristal (−1050 para LiF); o CRC dá U_POT positivo. O JSON guarda os dois com o sinal de cada fonte; a tela deve mostrar **energia liberada = módulo**.
- **Born–Haber × CRC**: NaCl fecha em 0,25 kJ/mol (787,27 + 2,48 = 789,75 vs 790); CaF₂ fecha em 3,8 kJ/mol (2647,2 vs 2651). Daí a **tolerância de 5 kJ/mol** declarada no JSON. `U_POT` calculado do CRC (769 e 2640) difere do U_BFHC (790 e 2651) em 21 e 11 kJ/mol: são dois métodos diferentes, não um erro.
- **Born–Landé**: o Miessler 5ª ed. **não traz expoente n**; só Born–Mayer com ρ = 30 pm. Contrato pedia "só com o n do livro": fica só Born–Mayer.
- **Fórmula de AB₂**: Miessler dá ΔnRT = −7,43 (Δn = −3); o CRC usa a correção (nM/2−2)aRT + (nX/2−2)bRT (−3,72 para CaF₂). Convenções diferentes; o JSON separa.

## Figuras de referência (só modelo; redesenhar)
| Conceito | Onde | Por que funciona |
|---|---|---|
| NaCl e CsCl | Miessler Fig. 7.7, p. 220 | Duas células lado a lado, cada tipo de íon com tom próprio; mostra a diferença cúbica simples × cfc. |
| ZnS, fluorita | Miessler Fig. 7.8 (p. 220) e 7.9 (p. 221) | 7.9 mostra duas descrições da mesma célula (Ca em cfc e F em cubo simples): ótima para "mesma estrutura, dois olhares". |
| Bandas e densidade de estados | Miessler Fig. 7.14–7.15, p. 227–228 | Níveis sombreados (ocupado) × claros (vazio) ao lado da curva N(E): isolante, metal e sobreposição. |
| Semicondutor n e p | Miessler Fig. 7.16, p. 229 | Mostra EF deslocado nos três casos a 0 K e a temperatura ambiente. |
| Ciclo de Born–Haber | `referencias-texto/autorais e UFSC__ciclo_de_born_haber.txt` (texto indexado, slides não vistos) | Só apoio de ordem dos tópicos; o diagrama de degraus se redesenha a partir de `born_haber`. |
| Defeitos | nenhuma figura boa conferida; Miessler p. 237 sem figura. Sugerido: desenho próprio de Schottky e Frenkel (SVG). Sem imagem livre pesquisada. |

## Conceito → página (para `conceitos.json`)
célula unitária (Fig. 7.7) 219–220; número de coordenação 220–222; relação de raio 222; constante de Madelung 224–225; energia de rede 223–224; ciclo de Born–Haber 223; banda de valência e de condução 227; lacuna de banda 227; densidade de estados 228; semicondutor intrínseco 228–229; defeito de Frenkel e de Schottky (CRC, 2-43); vazio e autointersticial 237; fluorita/antifluorita 220–221.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
- Miessler, Fischer, Tarr. *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 7 (p. 213–244) · acervo local · módulo 6.
- CRC Handbook of Chemistry and Physics (texto local, rodapé © 2000): "Lattice Energies" 12-22 a 12-26; Seção 5 (ΔfH°); Seção 10 (afinidades e potenciais de ionização); glossário "Defect". NIST CODATA 2018 para eV → kJ/mol: https://physics.nist.gov/cgi-bin/cuu/Value?evjmol

## ⚠️ Decisões para o Gabriel
1. **Schottky/Frenkel**: o Miessler 5ª ed. não os define (7.6 trata vazios, autointersticiais, substituições e deslocamentos). Só o glossário do CRC (curto). Aceita citar o CRC, ou prefere trazer outro livro (West, Shriver) para a cena de defeitos? Exemplos (AgBr/NaCl) e centros de cor estão `[PENDENTE_FONTE]`.
2. **Edição do CRC**: o texto local é de 2000, não a 84ª ed. Os valores de ΔfH e IE mudam pouco, mas a citação deveria dizer a edição real.
3. **Born–Haber com NaCl e CaF₂** (aprovado): também incluí o LiF do livro como terceira conferência. Manter ou tirar?

## Pendências
- Wurtzita: posições fracionárias (u = 3/8) da geometria, sem página; rutilo: posições e Madelung.
- ZnS na Tab. 7.1: o livro não traz o limite inferior (0,225), não usado.
- Lacuna do diamante (isolante de referência) não está no livro: precisa CRC Seção 12 ou outra fonte.
- Páginas do CRC e dígitos das tabelas do Miessler: conferir na imagem (não abri PDF).
