# Mapa de fontes: módulo 4, TLV e Teoria do Orbital Molecular (`tlv-e-tom`)

> Bibliógrafo · 28/11/2026 · estado dos dados: `ia` (conferido com a fonte, não revisado pelo autor).
> Dados: `src/data/tlv-e-tom.json`. Textos abaixo com palavras próprias; nenhuma figura ou tabela do acervo foi copiada.

## Conversões de página
- **Miessler, Fischer e Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014**: página impressa = página do PDF − 15 (conferido: PDF 141 = p. 126; PDF 176 = p. 161). PDF em `referencias/colegas:externo/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.pdf`.
- **CRC Handbook, 84ª ed.**: a página impressa aparece no rodapé da própria página (ex.: PDF 1413 = p. 9-81; PDF 1414 = p. 9-82; PDF 1415 = p. 9-83). PDF em `referencias/autorais e UFSC/crc handbook.pdf`.
- Todos os números do JSON foram conferidos olhando a imagem da página (Tabela 5.1, Tabela 5.2, Fig. 5.7, tabelas do CRC), não só o OCR.

## Tabela de tópicos

| Tópico | Livro, edição, página impressa | A ideia, em uma frase | Dado numérico? |
|---|---|---|---|
| TLV: o que é e por que híbridos | Miessler 5ª, §5.4.7, p. 159 | Os orbitais do átomo central são misturados em híbridos equivalentes e dirigidos aos vizinhos; é um modelo útil desde que se conheçam seus limites. | não |
| sp, sp², sp³ (e exemplos) | Miessler 5ª, p. 160; Fig. 5.34, p. 161 | CO₂ usa sp, SO₃ usa sp², CH₄ e NH₃ usam sp³; só a ligação σ conta para decidir o híbrido e os p que sobram ficam para a ligação π. | ângulos 180°, 120°, 109,5° (Fig. 3.8, p. 52) |
| Número de orbitais do híbrido = número estérico | Miessler 5ª, p. 160 | O número de orbitais atômicos nos híbridos costuma coincidir com o número estérico do VSEPR. | não |
| H₂O e NH₃ na TLV (par isolado) | Miessler 5ª, p. 160 | O par isolado ocupa um híbrido e comprime o ângulo ideal (NH₃ 106,6°; H₂O 104,5°); a água também pode ser vista como sp², com um p não ligante. | NH₃ 106,6°; H₂O 104,5° |
| BF₃ por híbridos (com teoria de grupos) | Miessler 5ª, Exemplo 5.4, p. 161–162 | Pela simetria D₃h só 2s, 2pₓ, 2p_y servem; os d são altos demais e o 2p_z fica vazio como aceitador. | não |
| sp³d e sp³d² (limites) | Miessler 5ª, Fig. 5.34, p. 161; Fig. 3.8, p. 52 | O livro usa dsp³ e d²sp³ para 5 e 6 coordenação. ⚠️ Veja "Decisões para o Gabriel", item 1. | ângulos 90°/120° e 90° |
| Limite da TLV: o caso O₂ | Miessler 5ª, p. 122 e p. 128 | A estrutura de Lewis O=O prevê molécula diamagnética, mas o O₂ é atraído por um ímã; a TOM explica por dois elétrons em π* degenerados. | não |
| Condições para formar OM (simetria, energia, distância) | Miessler 5ª, p. 118 (§5.1) | Três condições: simetria compatível, energias atômicas próximas e distância adequada. | não |
| CLOA, ligante e antiligante (orbitais s) | Miessler 5ª, p. 118–120 (Fig. 5.1, p. 118) | A soma dos orbitais atômicos gera o OM ligante, de energia menor; a diferença gera o antiligante, com um nó entre os núcleos. | não |
| OM de orbitais p: σ, π e o que não combina | Miessler 5ª, p. 119–121 (Fig. 5.2, p. 119) | Com o eixo z no eixo da ligação, pz forma σ e σ*, px e py formam π e π*; combinações de simetria incompatível não formam OM. | não |
| Orbitais não ligantes; número de OM = número de OA; energia relativa | Miessler 5ª, p. 120–122 (§5.1.4) | O número de orbitais se conserva; quanto mais parecidas as energias, mais forte a interação (Fig. 5.4, p. 122); sem simetria compatível o orbital é não ligante. | não |
| Regras de preenchimento (Aufbau, Hund, Pauli) | Miessler 5ª, p. 123 | Os OM são preenchidos como os orbitais atômicos: do mais baixo ao mais alto, multiplicidade máxima de spin e no máximo dois elétrons por orbital. | não |
| Ordem de ligação | Miessler 5ª, p. 124 | OL é metade da diferença entre elétrons ligantes e antiligantes; basta contar os de valência. | fórmula |
| Rótulos g e u | Miessler 5ª, p. 124 | g (simétrico na inversão) e u (assimétrico) descrevem simetria, sem dizer nada sobre a energia. | não |
| Mistura s–p (σ2s com σ2p) | Miessler 5ª, §5.2.2, p. 124–125 (Fig. 5.6, p. 125) | OM de mesma simetria e energias próximas se repelem: o σ2s desce, o σ2p sobe, o σ*2p sobe e o σ*2s desce, de modo que a mistura é forte nos σ e fraca nos σ*. | não |
| Paramagnético × diamagnético | Miessler 5ª, p. 125 | Paramagnético tem elétrons desemparelhados e é atraído por um campo; diamagnético não tem e é levemente repelido. | não |
| Diagrama das diatômicas Li₂–Ne₂ (ordem dos OM, OL, desemparelhados) | Miessler 5ª, Fig. 5.7, p. 126; texto p. 126–128 | De Li₂ a N₂ o π2p fica abaixo do σ2p; em O₂, F₂ e Ne₂ a ordem normal volta, e a tabela da figura dá OL e elétrons desemparelhados de cada espécie. | OL e desemparelhados (JSON) |
| Por que a ordem σ2p/π2p muda | Miessler 5ª, p. 128 | A diferença de energia 2s–2p cresce com Z (5,7 eV em B até 21,5 eV em F), a mistura s–p diminui e a ordem normal reaparece. | 5,7; 8,8; 12,4; 21,5 eV |
| H₂, H₂⁺, He₂ | Miessler 5ª, p. 126–127 | H₂ tem ligação simples; H₂⁺ tem ordem ½ e distância maior; He₂ tem ordem 0 e quase não existe. | OL; 105,2 e 74,1 pm |
| B₂ paramagnético, C₂ diamagnético com duas π | Miessler 5ª, p. 127 | Com a mistura s–p, os dois últimos elétrons do B₂ ocupam π degenerados desemparelhados; o C₂ tem duas ligações π e nenhuma σ. | OL 1 e 2 |
| N₂, O₂, F₂ | Miessler 5ª, p. 127–128 | N₂ tem ligação tripla (109,8 pm, 942 kJ/mol); O₂ tem OL 2 e dois elétrons em π*; F₂ tem ligação simples e é diamagnético. | 109,8 pm; 942 kJ/mol |
| Família do O₂ (O₂⁺, O₂, O₂⁻, O₂²⁻) | Miessler 5ª, p. 128 (tabela) | A distância O–O aumenta conforme a ordem de ligação diminui. | OL 2,5/2,0/1,5/1,0; 111,6/120,8/135/150,4 pm |
| Comprimento de ligação × número de elétrons | Miessler 5ª, p. 129 (Fig. 5.8) e Tabela 5.1, p. 130 | A distância cai até 10 elétrons de valência (N₂) e sobe depois, porque entram elétrons antiligantes; a ordem de ligação pesa mais que o raio atômico. | Tabela 5.1 |
| Espectroscopia fotoelétrica como evidência | Miessler 5ª, §5.2.4, p. 130–132 (Fig. 5.10–5.11) | A energia dos fotoelétrons ejetados mede a energia dos orbitais ocupados; no N₂ mostra π abaixo de σ, e no O₂ confirma a ordem do diagrama. | não |
| Energias potenciais dos orbitais atômicos | Miessler 5ª, Tabela 5.2, p. 133; Fig. 5.12, p. 132 | Orbitais de átomos mais eletronegativos têm energia mais baixa, e o 2s desce mais rápido que o 2p ao longo do período. | sim (JSON) |
| Heteronucleares: ideia geral e polaridade | Miessler 5ª, §5.3.1, p. 132–133 | O OM tem coeficientes desiguais: o orbital atômico mais próximo em energia contribui mais; a densidade se concentra no átomo mais eletronegativo (ligante) e no menos eletronegativo (antiligante). | não |
| CO | Miessler 5ª, p. 134–135 (Fig. 5.13, p. 134) | O diagrama lembra o de N₂, com o lado do O puxado para baixo; o HOMO 3σ tem lóbulo grande no C e o LUMO 1π* também, daí a ligação a metais; OL 3. | OL 3 |
| HF | Miessler 5ª, Exemplo 5.3, p. 136 | O 2s do F fica muito abaixo (>26 eV) do 1s do H; só o 2pz do F combina em σ e σ*; 2px e 2py ficam não ligantes. | −13,61; −18,65; −40,17 eV |
| NO (11 elétrons de valência) | Miessler 5ª, Tabela 5.1, p. 130 | A tabela traz as distâncias de NO⁺, NO e NO⁻; **o livro não traz diagrama de OM de NO** (ver pendências). | 106,3; 115,1; 126,7 pm |
| Orbitais de grupo em poliatômicas (FHF⁻, CO₂, H₂O, NH₃) | Miessler 5ª, §5.4, p. 138–159 (Fig. 5.15–5.29) | Combinam-se orbitais dos átomos externos em grupos de simetria e depois com os do átomo central; só a ideia entra no módulo. | não |
| Ideia dos orbitais de grupo, por artigo aberto | Baibich, *Quím. Nova* 35(7), 1474–1476 (2012) e Johnson, *J. Chem. Educ.* (2012), no acervo | Textos didáticos que explicam como construir os orbitais de grupo (citáveis, com link). | não |

## Dados numéricos com fonte

1. **Energias dos orbitais atômicos (eV)**: Miessler 5ª, **Tabela 5.2, p. 133** (valores de Mann, Meek e Allen, *J. Am. Chem. Soc.* 2000, 122, 2780). Confirmado: **é a Tabela 5.2 da 5ª ed.** (a pergunta do coordenador). H 1s −13,61 · He 1s −24,59 · Li 2s −5,39 · Be 2s −9,32 · B −14,05/−8,30 · C −19,43/−10,66 · N −25,56/−13,18 · O −32,38/−15,85 · F −40,17/−18,65 · Ne −48,47/−21,59 (2s/2p). O livro avisa que são médias sobre todos os estados e que os valores se afastam das energias de ionização.
2. **Ordem dos OM** (Miessler 5ª, Fig. 5.7, p. 126; texto p. 127–128):
   - **Li₂, Be₂, B₂, C₂, N₂**: σ2s < σ*2s < π2p < σ2p < π*2p < σ*2p (com mistura s–p).
   - **O₂, F₂, Ne₂**: σ2s < σ*2s < σ2p < π2p < π*2p < σ*2p (sem a inversão).
   - A figura é explícita: os rótulos das colunas à direita (Ne₂) põem σg(2p) abaixo de πu(2p); as colunas Li₂–N₂ põem πu(2p) abaixo de σg(2p).
3. **Ordem de ligação e elétrons desemparelhados** (Fig. 5.7, p. 126): Li₂ 1/0 · Be₂ 0/0 · B₂ 1/2 · C₂ 2/0 · N₂ 3/0 · O₂ 2/2 · F₂ 1/0 · Ne₂ 0/0. H₂ 1 e H₂⁺ ½ (p. 126); He₂ 0 (p. 126); O₂⁺ 2,5 · O₂ 2,0 · O₂⁻ 1,5 · O₂²⁻ 1,0 (tabela p. 128); CO 3 (p. 135).
4. **Magnetismo pelo livro**: B₂ paramagnético e C₂ diamagnético (p. 127); O₂ paramagnético (p. 128); N₂, F₂ diamagnéticos (Fig. 5.7 mostra 0 desemparelhados; p. 128 diz F₂ "diamagnética").
5. **Comprimentos de ligação (pm)**:

| Espécie | Miessler, Tabela 5.1 (p. 130) | CRC 84ª ed., r_e (tabela de constantes espectroscópicas de diatômicas) | Página CRC |
|---|---|---|---|
| H₂ | 74,1 | 74,144 | 9-82 |
| H₂⁺ | 105,2 | não traz | |
| Li₂ | não traz | 267,29 | 9-83 |
| B₂ | 159,0 | 159,0 | 9-81 |
| C₂ | 124,2 | 124,25 | 9-81 |
| N₂ | 109,8 | 109,77 | 9-83 |
| O₂ | 120,8 | 120,75 | 9-83 |
| O₂⁺ / O₂⁻ | 111,6 / 135 | não traz | |
| F₂ | 141,2 | 141,19 | 9-82 |
| CO | 112,8 | 112,823 | 9-81 |
| NO | 115,1 | 115,077 | 9-83 |
| HF | não traz | 91,681 | 9-82 |
| Be₂, Ne₂, He₂⁺ | não traz | não traz | |

   Os dois conjuntos diferem por menos de 0,1 pm onde ambos existem (ambos vêm de Huber e Herzberg). O CRC também traz uma tabela de "Bond Lengths and Angles in Gas-Phase Molecules" (p. 9-16 a 9-22), com valores ligeiramente diferentes (ex.: CO 1,1283; N₂ 1,0977; O₂ 1,2074 Å); usei a tabela espectroscópica porque é a única que traz B₂ e porque dá todos os dígitos de uma só fonte.
6. **Estado fundamental (CRC, p. 9-81 a 9-83)**: B₂ e O₂ são **tripletos** (³Σg⁻), C₂, N₂, F₂, H₂, Li₂, CO, HF são **singletos**, e NO é **dubleto** (²Π). É uma segunda evidência independente do livro para o magnetismo.
7. **Hibridização** (ângulos ideais): Miessler 5ª, Fig. 3.8, p. 52: 180° (CO₂), 120° (SO₃), 109,5° (CH₄), 90° e 120° (PCl₅), 90° (SF₆).

## Decisões para o Gabriel

1. ⚠️ **sp³d e sp³d²**: o Miessler os chama de dsp³ e d²sp³ e usa orbitais d (Fig. 5.34, p. 161; Exercício 5.11, p. 162). Isso contradiz a regra do projeto ("não explicar a expansão do octeto por orbitais d"). Proposta: manter os dois itens no JSON só como rótulo de geometria, com a ressalva escrita (`aviso_de_rigor`), e explicar a hipervalência por VSEPR e pela TOM (ligação de três centros e quatro elétrons). Aprova?
2. ⚠️ **Ordem dos OM**: adotei a do livro (B₂, C₂, N₂ com π abaixo; O₂, F₂ com σ abaixo). O livro reconhece que a ordem em N₂ é "controversa" (p. 128) e que cálculos discordam (p. 132, que cita o estudo de Stowasser e Hoffmann); o espectro fotoelétrico apoia π abaixo de σ. O alternador "mistura s–p" do `DiagramaOM` reproduz exatamente isto. Confirmar que quer a ordem do Miessler como "padrão" do site.
3. ⚠️ **Convenção σ/π**: o Miessler tira o eixo z como eixo da ligação e adota g/u só como rótulo de simetria (p. 124). Em CO e NO ele numera por simetria (2σ, 1π, 3σ; nota X, p. 135). No JSON as homonucleares usam σ2s, π2p etc.; as heteronucleares usam a numeração do livro.
4. ⚠️ **Dois valores de comprimento por espécie**: deixei `comprimento_de_ligacao_pm` com o CRC (fonte principal do projeto) e `comprimento_de_ligacao_miessler_pm` ao lado. As ordens (B₂ > C₂ > N₂ < O₂ < F₂) são as mesmas nas duas fontes e servem à questão de "ordenar por comprimento".
5. ⚠️ **Valores "derivados"**: onde o livro não afirma (ver pendências), o JSON traz `*_derivado`, sem apresentar como "do livro". O teste do construtor-de-âncora deve comparar com os campos `_livro` onde existirem e tratar os derivados como esperado do modelo.

## Pendências

- [PENDENTE_FONTE] **NO**: ordem de ligação (2,5), magnetismo (paramagnético) e ordem dos OM não aparecem no cap. 5 do Miessler (só distâncias, Tabela 5.1, p. 130, e a Tabela 8.10, p. 283, estruturas). Derivei do modelo; o termo ²Π do CRC (p. 9-83) corrobora um elétron desemparelhado. Sugestão: ler a seção de NO em outro livro-texto (Shriver & Atkins; o acervo tem `Livro_Quimica Inorganica II ... AUGUSTO.pdf` ainda não consultado por mim).
- [PENDENTE_FONTE] **He₂⁺**: não consta do capítulo; OL ½ é derivada.
- [PENDENTE_FONTE] **Comprimentos**: Be₂, Ne₂ e He₂⁺ (e O₂⁺, O₂⁻, H₂⁺ só pelo Miessler; HF e Li₂ só pelo CRC).
- [PENDENTE_FONTE] **Magnetismo explícito do livro** para H₂, H₂⁺, He₂, O₂⁺, O₂⁻, CO e HF: só derivado.
- [PENDENTE_FONTE] **Ordem de OM de O₂⁺ e O₂⁻**: assumida igual à do O₂ (inferência razoável: o livro dá só OL e distância).
- **Paramagnetismo do O₂, fonte experimental**: o Miessler diz que o O₂ líquido é mantido entre os polos de um ímã (p. 128). Fonte adicional, aberta e citável: o contraste "estrutura de Lewis × TOM" aparece nos artigos didáticos do acervo (Baibich 2012) mas não os li a fundo; não há dado numérico (suscetibilidade) a citar.
- **Orbitais 3D (harmônicos esféricos)**: nada a citar do acervo; as funções são matemática pura. Se o texto quiser fonte para as formas dos orbitais atômicos, o Miessler traz Tabela 2.3 e Fig. 2.6 (p. ~14–16; não conferi nesta rodada).

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`

| Fonte | Tipo | Onde conseguir | Usada em |
|---|---|---|---|
| G. L. Miessler, P. J. Fischer, D. A. Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014, caps. 3 e 5 (p. 52; 118–136; 159–162) | livro-texto | salvo em `referencias/colegas:externo/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.pdf` (página impressa = PDF − 15) | `src/data/tlv-e-tom.json`; texto do módulo 4 |
| D. R. Lide (ed.), *CRC Handbook of Chemistry and Physics*, 84ª ed., "Spectroscopic Constants of Diatomic Molecules", p. 9-80 a 9-83 (r_e de B₂, C₂, CO, F₂, H₂, HF, Li₂, N₂, NO, O₂ e estados fundamentais) | livro de referência | salvo em `referencias/autorais e UFSC/crc handbook.pdf` | `src/data/tlv-e-tom.json` |
| J. B. Mann, T. L. Meek, L. C. Allen, *J. Am. Chem. Soc.* 2000, 122, 2780 (energias potenciais dos orbitais atômicos) | artigo (origem da Tabela 5.2 do Miessler) | link ainda não localizado [PENDENTE_FONTE]; o projeto usa os valores como impressos na Tabela 5.2 do Miessler | `src/data/tlv-e-tom.json` |
| I. M. Baibich, *Química Nova* 35(7), 1474–1476 (2012) e A. R. Johnson, *J. Chem. Educ.* 2013, 90, 56–62, orbitais de grupo | artigos | no acervo (`Teoria do orbital molecular de moléculas poliatômicas - Baibich (Química Nova, 2012).pdf`; `johnson-2012-...pdf`); citar com link | seção sobre poliatômicas (não lidos a fundo) |

## Atualização de 09/12/2026: `modos-de-vibracao` e `tambem_em` (relatório ao coordenador; `conceitos.json` não foi editado)
- **`modos-de-vibracao`** (Miessler p. 101, 4.4.2, Tab. 4.10–4.12): o conteúdo está certo (3N − 6 / 3N − 5). **O `tambem_em` está duvidoso**: `PLANO_MODULOS.md` não cita vibrações nos módulos 4 (OM) nem 11 (o 11 é espectroscopia **eletrônica** e magnetismo). O próprio Miessler (introdução do cap. 4, p. 75) diz que a simetria é usada para OM (cap. 5 e 10), espectros **eletrônicos** de complexos (cap. 11) e espectros **vibracionais de organometálicos (cap. 13 do livro = nosso módulo 14)**; o plano do módulo 14 cita frequências ν(CO). **Sugestão:** trocar `tlv-e-tom` e `espectroscopia-e-magnetismo` por `bloco-d-e-organometalica` (e manter `simetria` como principal).
- Outras `tambem_em` que **não aparecem no plano** do módulo citado (confirmadas só pela lógica do conteúdo; baixa prioridade): `zef → campo-cristalino-e-campo-ligante` (o plano 10 não fala de Z_ef); `orbitais-de-grupo → simetria` e `→ bloco-d-e-organometalica` (planos 3 e 14 não citam orbitais de grupo; o 14 fala de retrodoação, que usa OM π); `teoria-da-ligacao-de-valencia` e `orbital-hibrido → vsepr` (o plano do 2 não cita hibridização; ela é do módulo 4); `homo-lumo → acidos-e-bases` (o plano 5 fala de Lewis, mas não de HOMO/LUMO); `tabela-de-caracteres`/`representacao-irredutivel` → `espectroscopia-e-magnetismo` (regras de seleção usam, mas o plano 11 não o diz).
- Conferidas e **coerentes com o plano**: `grupo-pontual`, `quiralidade`, `eletronegatividade`, `energia-de-ionizacao` e `afinidade-eletronica` → solidos-ionicos (Born–Haber), `penetracao` → lantanideos (4f × 5s5p), `configuracao-eletronica` → vsepr/campo/lantanídeos, `ligacao-de-3-centros`/`hipervalente` → blocos-s-e-p e vsepr, `paramagnetismo`/`diamagnetismo`, `om-nao-ligante`/`ligacao-sigma`/`ligacao-pi` → campo e bloco d (retrodoação).

## Correções de 09/12/2026 (revisão `docs/arquivo/revisoes/tlv-e-tom-visual.md`, achados do bibliógrafo)
- **Termos do CRC (achado 12):** conferidos na imagem de p. 9-82 (PDF 1414) e 9-83 (PDF 1415). Acrescentado `estado_fundamental_crc` a **H₂ ¹Σg⁺** (¹H₂, r_e 0,74144 Å, p. 9-82), **HF ¹Σ⁺** (¹H¹⁹F, 0,91681 Å, p. 9-82) e **Li₂ ¹Σg⁺** (⁷Li₂, 2,6729 Å, p. 9-83), todos singleto. As demais espécies das páginas (F₂, N₂, O₂, NO) já tinham o termo. **Be₂, He₂, He₂⁺, Ne₂, O₂⁺ e O₂⁻ não constam** dessas páginas: seguem sem termo do CRC (sem dado). Efeito: a grade passa a mostrar H₂ como diamagnético "pelo CRC".
- **"elimina" (JSON, `fonte` do F₂):** reescrito: a diferença 2s–2p grande faz a interação s–p diminuir e não bastar para empurrar o σ2p acima dos π2p (Miessler p. 128), e a ordem "normal" volta.
- **`aviso_de_rigor` (hipervalência):** suavizado: já não diz que a TOM explica; cita a ligação 3c-4e como um dos modelos e marca `[PENDENTE_FONTE]` para PCl₅ e SF₆.
