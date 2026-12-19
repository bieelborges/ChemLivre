# Mapa de fontes: módulo 3, Simetria e grupos de ponto (`simetria`)

> Bibliógrafo · 28/11/2026 · estado dos dados: `revisao: "ia"` (conferido com a fonte; ainda não revisado por pessoas).
> Dados: `src/data/simetria.json` (moléculas, fluxograma, tabelas de caracteres, lista `pendente`).

## Conversões de página
- **Miessler, Fischer e Tarr, *Química Inorgânica*, 5ª ed. (Pearson, 2014):** página impressa = página do PDF − 15 (conferido: PDF 90 traz a página 75; PDF 96 traz a 81; PDF 649 traz a 634).
  O PDF tem camada de texto, mas ela embaralha colunas de tabelas e perde sinais e subscritos; os números das tabelas foram conferidos olhando a imagem da página (Fig. 4.7, p. 81; Apêndice C, p. 634) e por testes de ortogonalidade (ver abaixo).
- **CRC Handbook, 84ª ed.:** o número impresso (ex.: 9-19) aparece no **fim** de cada página; página do PDF = 1333 + n, em que n é o número depois de "9-" (9-16 = PDF 1349; 9-19 = PDF 1352; 9-31 = PDF 1364; 9-33 = PDF 1366; conferidos olhando a imagem).

## Tópicos e onde estão (Miessler, cap. 4)

| Tópico | Onde (página impressa) | A ideia em uma frase | Dado numérico? |
|---|---|---|---|
| Elemento × operação de simetria; "mesma aparência" após a operação | 4.1, p. 75 | Elementos (plano, eixo, centro) são as entidades geométricas; operações (reflexão, rotação, inversão) são as ações sobre a molécula. | não |
| Identidade E | p. 75 | Não muda nada; existe em toda molécula, por exigência da matemática dos grupos. | não |
| Rotação Cn; Cn^k; eixo principal | p. 76–77 | Giro de 360°/n; potências do giro também são operações; o eixo de maior n é o principal e costuma ser z. | n = 2, 3, 6 nos exemplos |
| C2′ e C2″ (eixos perpendiculares) | p. 77 | Linha simples: o eixo passa por átomos; linha dupla: passa entre eles. | não |
| Reflexão σ; σh, σv, σd | p. 77 | σh é perpendicular ao eixo principal; σv e σd o contêm (σd bissecta os C2′). Objetos lineares têm infinitos planos. | não |
| Inversão i | p. 77–78 (Fig. 4.4–4.5) | Cada ponto vai ao ponto oposto através do centro; o metano (tetraedro) **não** tem i, o etano alternado tem. | não |
| Rotação-reflexão Sn; S1 = σ e S2 = i | p. 78 (Fig. 4.6) | Giro de 360°/n seguido de reflexão no plano perpendicular; duas operações S4 dão C2; usar σ e i em vez de S1 e S2. | não |
| Tabela-resumo de elementos e operações | Tab. 4.1, p. 79 | Exemplos moleculares de cada elemento. | não |
| Exemplo resolvido: H2O, p-diclorobenzeno, etano | Ex. 4.1, p. 80 | Contagem de planos, eixos e i em três moléculas (pares isolados não contam). | não |
| **Fluxograma de classificação** | 4.2, **Fig. 4.7, p. 81**; passos 1–6 no texto p. 80–81 | Perguntas em ordem: baixa simetria? alta simetria? maior eixo Cn? C2 perpendiculares? σh? σd/σv? S2n? | não |
| Baixa simetria (C1, Cs, Ci) | Tab. 4.2, p. 82 | Só E; só um plano; só um centro de inversão. | não |
| Alta simetria (Td, Oh, Ih, C∞v, D∞h) | Tab. 4.3, p. 83 | Td: eixos C3 e C2; Oh: C4, C3, C2 (48 operações); Ih: C5, C3, C2 (120 operações); lineares com i = D∞h, sem i = C∞v. | 48 e 120 operações |
| Passos 2–6 com exemplos | p. 84–86 (Fig. 4.9–4.12) | PF5 e BF3: D3h; NH3: C3v; etano alternado: D3d; H2O2: C2; 1,3,5,7-tetrafluorociclo-octatetraeno: S4. | não |
| Mais exemplos de grupos C e D | Tab. 4.4, p. 87–88; Ex. 4.2, p. 88 | BrF5 C4v; benzeno D6h; BF3 D3h; aleno D2d; XeF4 D4h; SF4 C2v; IOF3 Cs. | não |
| Classificações C versus D; subgrupos; Th | p. 89 (Tab. 4.5) | I, O, T são os subgrupos só-rotacionais de Ih, Oh, Td; Th = T mais i. | não |
| Propriedades de um grupo (identidade, inverso, produto, associatividade) | Tab. 4.6, p. 90 | Qualquer conjunto de operações de simetria de uma molécula obedece às quatro regras. | não |
| Matrizes e representações de grupos | 4.3.1–4.3.2, p. 91–94 | Cada operação vira uma matriz 3×3 que transforma (x, y, z); o caractere é o traço. | não |
| **Tabelas de caracteres: como ler** | 4.3.3, p. 94–99 (Tab. 4.7 p. 95; C2v p. 96; C3v p. 97–98; Tab. 4.9 p. 99) | Linhas = representações irredutíveis; colunas = classes; nº de linhas = nº de colunas; soma dos quadrados das dimensões = ordem; linhas ortogonais. | ordem do grupo, dimensões |
| Rótulos A, B, E, T; subscritos 1, 2, g, u; ′ e ″ | p. 99–100 | A: simétrica ao eixo principal; B: antissimétrica; E, T: dimensão 2 e 3; g/u: simétrica/antissimétrica à inversão. | não |
| Colunas à direita (x, y, z, Rx…, x², xy…) | p. 98 | Mostram que orbitais p e d têm a simetria de qual linha. | não |
| Quiralidade | 4.4.1, p. 100–101 | Molécula quiral só tem rotações próprias (ou nenhuma operação além de E); isto vem dos grupos Cn e Dn; exemplo [Ru(en)3]²⁺ é D3. | não |
| Vibrações (3N−5 e 3N−6) | 4.4.2, p. 101 (Tab. 4.10) | Graus de liberdade: 3N; lineares 3N−5 vibrações, não lineares 3N−6 (retomado nos módulos 4 e 11, fora deste). | fórmulas |
| Polaridade por geometria (ligação com o módulo 2) | 3.3, p. 66–67 (indicado no CLAUDE.md; **não relido nesta rodada**) | O momento de dipolo depende da forma da molécula; a ligação com o grupo de ponto precisa ser conferida na página antes de entrar no texto. | não |
| Tabelas de caracteres completas | Apêndice C, p. 625–634 | Cs, Ci, C2 (p. 625); C2v, C3v (626); C4v, C2h (627); D2d, D3d (629); D2h, D3h, D4h (630); D6h (631); C∞v, D∞h (632); Td (633); Oh, I, Ih (634). | tabelas (ver abaixo) |

Observação para o redator: a ligação "polaridade ↔ grupo de ponto" **não está no cap. 4** do Miessler (o cap. 4 trata de quiralidade e vibrações); só a polaridade por geometria está na seção 3.3. Se o texto quiser dizer quais grupos admitem dipolo, é preciso outra fonte (pendente).

## Dados numéricos e como foram conferidos

### Fluxograma (`fluxograma`)
Fiel à **Figura 4.7, p. 81** (conferida na imagem). Os dois ramos "sim" das folhas de baixa e alta simetria vêm na figura como listas de grupos; foram abertos em nós extras marcados `"complemento": true`, com base na Tab. 4.2 (p. 82) e na Tab. 4.3 e texto (p. 83). Os nós de 1 a 6 mantêm a numeração do livro.
O teste numérico (script do bibliógrafo, fora do repositório) percorreu o fluxograma do JSON com cada molécula e chegou ao grupo certo nas 19.

### Tabelas de caracteres (`tabelas_de_caracteres`, 19 grupos)
Montadas a partir do Apêndice C (p. 625–634) e conferidas por **ortogonalidade**: para cada grupo finito, (a) o nº de representações = nº de classes, (b) soma dos quadrados das dimensões = ordem, (c) cada linha tem norma² = ordem, (d) duas linhas quaisquer são ortogonais (ponderando pelo tamanho das classes). Passaram todas: C1, Cs, Ci, C2, C2v, C3v, C4v, C2h, D2d, D3d, D2h, D3h, D4h, D6h, Td, Oh, Ih. C∞v e D∞h têm ordem infinita: lista parcial, como no livro, com φ escrito como texto.
Não se copiou figura: são números e símbolos próprios, em estrutura de dados.
Nota: no Ih os números com √5 estão em decimais (1,618034 e −0,618034); o livro escreve ½(1±√5).

### Moléculas (`moleculas`, 19)
Grupo calculado pelo método de busca numérica (eixos, planos, S_n, i) e passado pelo fluxograma: bate com o grupo do livro nas 19 (para o aleno é preciso preferir o eixo principal que também é S4; ver decisões).

| id | grupo | geometria | fonte da geometria |
|---|---|---|---|
| CHFClBr | C1 | idealizada | CRC: C–H p. 9-34; C–F, C–Cl p. 9-17; C–Br p. 9-16; ângulo tetraédrico |
| H2C=CClBr | Cs | idealizada | CRC: C=C, C–H p. 9-31; C–Cl p. 9-17; C–Br p. 9-16; ângulos 120° |
| HClBrC–CHClBr (anti) | Ci | idealizada | CRC: C–C, C–H p. 9-31; C–Cl p. 9-17; C–Br p. 9-16 |
| H2O | C2v | experimental | CRC p. 9-19 (0,9575 Å; 104,51°) |
| NH3 | C3v | experimental | CRC p. 9-20 (1,012 Å; 106,7°) |
| BrF5 | C4v | idealizada | CRC p. 9-16 (média 1,753 Å; ∠FaxBrFeq 85,1°) |
| glioxal trans | C2h | experimental ("assumed") | CRC p. 9-33 |
| H2O2 | C2 | idealizada (O–H emprestado) | CRC p. 9-19 (O–O 1,475; ∠OOH 94,8°; diedro 119,8°) |
| BF3 | D3h | experimental | CRC p. 9-16 (1,313 Å) |
| XeF4 | D4h | experimental | CRC p. 9-23 (1,94 Å) |
| benzeno | D6h | experimental | CRC p. 9-25 (C–C 1,399; C–H 1,101) |
| etano alternado | D3d | experimental | CRC p. 9-31 |
| aleno | D2d | experimental | CRC p. 9-25 |
| eteno | D2h | experimental | CRC p. 9-31 |
| CH4 | Td | experimental | CRC p. 9-34 (1,087 Å) |
| SF6 | Oh | experimental | CRC p. 9-21 (1,561 Å) |
| [B12H12]²⁻ | Ih | idealizada, escala ilustrativa | nenhuma (ver pendências) |
| HCl | C∞v | experimental | CRC p. 9-18 (1,2746 Å) |
| CO2 | D∞h | experimental | CRC p. 9-17 (1,1600 Å) |

Valores do CRC conferidos olhando as imagens das páginas 9-19, 9-31 e 9-33; os demais foram lidos na camada de texto do PDF (números simples). Posições de átomos que dependem de ângulos (NH3, etano, aleno, eteno, glioxal, H2O2, BrF5) foram calculadas por geometria a partir dos valores citados.

## Decisões para o Gabriel
1. **Eixo principal quando há mais de um da mesma ordem e não equivalentes (aleno, D2d):** o livro só diz que "qualquer um serve" quando são equivalentes (p. 84). No aleno, escolher um dos C2 diagonais levaria a D2 (errado). O modelo deve preferir o eixo que também é S2n. É regra prática minha, não do livro: decidir se entra no texto como nota.
2. **σd × σv:** o livro usa σv para planos que contêm o eixo principal e σd (diedral) quando estão entre os C2′ (Tab. 4.5 nota 1, p. 89); em D2d e D3d são σd. Manter a convenção do livro.
3. **Plano da água:** as tabelas do livro usam o plano molecular = xz (p. 92); com yz, B1 e B2 trocam (nota VI). A âncora deve declarar a escolha.
4. **S1 e S2:** usamos σ e i (preferência explicada na nota IV, p. 78).
5. **Geometrias idealizadas** para C1, Cs, Ci, BrF5, H2O2 e [B12H12]²⁻: comprimentos emprestados de outras moléculas do CRC (marcado no campo `notas` de cada uma). Aceitável para ilustrar simetria, mas o texto não pode chamá-las de "estrutura real".
6. **Glioxal:** o CRC marca C2h como suposto ("assumed"), não medido.
7. **Eteno e D2h:** o livro não traz o eteno como exemplo (só a tabela D2h, p. 630); o grupo vem do fluxograma.

## Pendências (`[PENDENTE_FONTE]`)
- Comprimentos B–B e B–H reais do [B12H12]²⁻ (escala ilustrativa 1,0/2,0 no JSON).
- Exemplo de grupo **S4** (o livro usa o 1,3,5,7-tetrafluorociclo-octatetraeno, Fig. 4.9–4.12) sem geometria: não incluído.
- Exemplos para C3h, D4d, D5d e C3: sem geometria de fonte (ver atualização de 09/12/2026 ao fim); o ferroceno D5h foi montado depois.
- O–H do H2O2 (não consta na linha do CRC, p. 9-19) e Br–F axial/equatorial separados do BrF5 (CRC dá só média e diferença).
- Polaridade ↔ grupo de ponto (quais grupos admitem dipolo): sem página no cap. 4; seção 3.3 (p. 66–67) não relida.
- NIST CCCBDB não consultado nesta rodada (só CRC).

## Linhas sugeridas para `docs/regras/REFERENCIAS.md` (o coordenador junta)
| Fonte | Tipo | Onde está / como acessar | Usada em |
|---|---|---|---|
| G. L. Miessler, P. J. Fischer, D. A. Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 4 (p. 75–102) e Apêndice C (p. 625–634) | livro-texto | **salvo:** `referencias/colegas:externo/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.pdf` (página impressa = PDF − 15) | módulo 3: texto, fluxograma (Fig. 4.7, p. 81), tabelas de caracteres: `src/data/simetria.json` |
| D. R. Lide (ed.), *CRC Handbook*, 84ª ed., seção 9, p. 9-16 a 9-34 ("Bond Lengths and Angles in Gas-Phase Molecules") | livro de referência | **salvo:** `referencias/autorais e UFSC/crc handbook.pdf` (PDF 1349 = 9-16; 1352 = 9-19; 1364 = 9-31; 1366 = 9-33) | `src/data/simetria.json` (geometrias das moléculas) |

## Atualização de 09/12/2026 (lacunas apontadas pelo curador de figuras)

### Polaridade ↔ grupo de ponto — SEGUE `[PENDENTE_FONTE]`
- Reli o Miessler **3.3, p. 66–67** (PDF 81–82): o texto trata de dipolos de ligação, vetores e do efeito dos pares isolados (NH₃, H₂O, NF₃, SO₂) e diz que moléculas muito simétricas têm dipolo nulo (Fig. 3.25), mas **não enuncia a regra por grupo de ponto**. O capítulo 4 também não. A regra usual (só os grupos Cₙ, Cₙᵥ e Cs, incluindo C₁, admitem momento de dipolo permanente) precisa de outra fonte.
- **Candidato:** Atkins e de Paula, *Physical Chemistry*, 8ª ed., capítulo de simetria molecular (o arquivo do acervo é `.djvu`, que as ferramentas daqui não leem; não consegui a página). Housecroft/Shriver não estão no acervo. Wikipedia ("Chemical polarity") repete a regra, mas é fonte secundária e a redação dela tem imprecisões, então **não foi usada**.
- **Pedido ao Gabriel:** se puder abrir o Atkins (ou o Shriver & Atkins) e anotar a página onde se diz que só Cₙ, Cₙᵥ e Cs podem ser polares, a camada "polar?" e o item de polaridade da cena 13 saem do bloqueio.

### Moléculas que faltavam em `simetria.json`
- **Ferroceno gasoso eclipsado (D₅h) — achado e montado**: CRC 84ª, **p. 9-32** (PDF 1365; conferido na imagem): C–C 1,440 Å; C–H 1,104 Å; Fe–C 2,064 Å; marcado "(D5h)"; método ED. Coordenadas calculadas: anel regular (R = 1,2249 Å), anéis eclipsados em z = ±1,6612 Å, H no plano do anel (idealização, não consta no CRC). **Correção (revisão de 09/12, achado #1):** o Miessler **traz** o exemplo no cap. 4, mas com outro nome e grupo: **Tab. 4.4, p. 87, D₅h = osmoceno Os(C₅H₅)₂ eclipsado**; **p. 88, D₅d = ferroceno Fe(C₅H₅)₂ alternado**. O `grupo_no_livro` do JSON agora diz isso; quem tem o livro aberto vê o ferroceno como D₅d, e o D₅h do site vem do CRC (gás, eclipsado). Já está em `moleculas` (o rótulo S₅³ do modelo foi corrigido pelo construtor).
- **Tabela de caracteres D₅h acrescentada** em `tabelas_de_caracteres` (Miessler, Apêndice C, **p. 630**, conferida na imagem; ortogonalidade e Σdim² = 20 verificadas). Isto passa a 20 tabelas. (D₄d, D₅d e D₆d também estão no Apêndice C, p. 629–630, e podem ser montadas quando houver molécula.)
- **S₄, C₃ₕ, D₄d, D₅d, C₃ — SEGUEM `[PENDENTE_FONTE]`**: o CRC 84ª (p. 9-16 a 9-35) não traz S₈ (D₄d), B(OH)₃ (C₃ₕ) nem molécula S₄/C₃ com geometria; CCCBDB e PubChem não foram consultados (o acesso aberto retorna formulário e geometrias calculadas, que exigem decisão de método). D₅d: o CRC dá o ferroceno só como D₅h (eclipsado). Lista atualizada em `pendente` do JSON.

### `funcoes` (x, y, z) em todos os grupos — CONFERIDO, nada falta
Verifiquei por script os 19 grupos (e agora D₅h): **todos** têm x, y, z e Rx, Ry, Rz distribuídos nas colunas de `funcoes`. As representações sem função (ex.: A₁ᵤ em D₃d, A₂ em Td, vários em Oh e Ih) estão assim no próprio Apêndice C (o livro deixa a coluna em branco), então não são lacuna. Para a cena 12 só falta decidir como mostrar "nenhuma função" nessas linhas.

### Correções de 09/12/2026 (revisão `docs/revisoes/simetria-visual.md`, achados do bibliógrafo)
- **#1 ferroceno:** ver a linha corrigida acima (osmoceno D₅h p. 87; ferroceno D₅d alternado p. 88; CRC p. 9-32 D₅h). Registrado em `grupo_no_livro` e nas `notas` da molécula. Pedido ao construtor: a ficha da galeria deve mostrar "Grupo: CRC p. 9-32 (o Miessler usa o ferroceno alternado, D₅d, p. 88)" (achado #11).
- **Aleno girado 45° (nota ao mapa):** o JSON já traz a molécula girada 45° em torno de z para casar com a tabela D₂d do livro (p. 629: C₂′ sobre x e y, σd nas diagonais, B₁ = x²−y², B₂ = xy). Só muda a orientação, não as distâncias. A decisão 1 abaixo ("escolher um C₂ diagonal levaria a D₂") continua valendo como regra do eixo principal; o teste e comentários que dizem "C₂ diagonal" estão desatualizados (achado #24, do construtor).
- **#10 aviso de idealização:** o JSON ganhou o campo `ressalva_de_idealizacao` em **ferroceno, aleno, benzeno e eteno** (geometria de fonte com idealização declarada). A galeria hoje só avisa quando `geometria: "idealizada"`; **pedido ao construtor:** exibir esse campo no cartão.
- **#20 eteno:** nota declarada: plano xy, C=C em x; com a tabela D₂h (p. 630) B₁ᵤ = z, B₂ᵤ = y, B₃ᵤ = x; outra escolha de eixos troca B₁/B₂/B₃.
- **#13 molécula D₃ e S₄: SEGUEM `[PENDENTE_FONTE]`.** O CRC (p. 9-16 a 9-35, busca no OCR) não traz nenhuma; os exemplos do livro ([Co(en)₃]³⁺, [Ru(en)₃]²⁺ D₃; tetrafluorociclo-octatetraeno S₄) só têm desenho. Sem coordenadas de fonte, não montei. Sugestão: se quiserem só para o teste do fluxograma, o construtor pode criar uma molécula marcada "sintética, só para teste", fora do JSON do bibliógrafo.
