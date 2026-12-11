# Hierarquia de referências do Chem Livre

> Escrita em 11/12/2026, depois da extração do acervo para `referencias-texto/` (≈ 1000 arquivos em texto). O acervo **não é publicado** (fica fora do Git); este documento explica **como** cada tipo de fonte pode ser usado. O catálogo arquivo a arquivo é gerado por `python3 -I ferramentas/catalogar-referencias.py` em `referencias-texto/catalogo.csv` e `referencias-texto/CATALOGO.md` (privados).

## Por que hierarquizar por nível de evidência
Uma fonte pode ser classificada pelo **tipo** (livro, artigo, aula), mas o que importa para o site é **de onde vem a autoridade** da informação e, portanto, **o que podemos fazer com ela**. Analogia: num tribunal, a lei (dado normativo) vale mais que o parecer de um especialista (livro-texto), que vale mais que a anotação de aula de um estudante. Cada fonte recebe três etiquetas:

1. **Nível** (de onde vem a autoridade), de N1 a N5, abaixo.
2. **Área** (inorgânica, físico-química, analítica, orgânica, química geral, bioquímica, ensino, dados gerais, outras).
3. **Uso** permitido no site (consequência do nível).

## Os níveis

| Nível | O que é | Exemplos no acervo | Uso no site |
|---|---|---|---|
| **N1 — Dados e normas** | compilações críticas de dados e recomendações oficiais | CRC Handbook (84ª ed.), IUPAC (Brief Guide 2015, Blue Book), tabelas de caracteres, Clementi–Raimondi (Z efetiva), Bondi e Mantina (raios de van der Waals) | **fonte do número**: todo valor numérico tenta vir daqui; citar edição e página (ou URL) |
| **N2 — Literatura primária** | artigos de pesquisa originais | Bauer & Drinkard (JACS 1960), Barnum (J. Inorg. Nucl. Chem. 1961), Woollins (Indian J. Chem. 2010) | **citar e linkar**; procedimentos e resultados reescritos com palavras próprias |
| **N3 — Livros-texto de referência** | obras secundárias que organizam o conhecimento | **Miessler, Fischer e Tarr, 5ª ed.** (principal), **Housecroft e Sharpe, 2ª ed.** (inglês), **Cotton e Wilkinson, 3ª ed.** (OCR), Skoog (análise instrumental), Atkins, Russel, livro de Inorgânica II (EAD) | **base do texto**: toda afirmação com página impressa |
| **N4a — Literatura de ensino publicada** | artigos e livros didáticos publicados | *J. Chem. Educ.* (IV/Raman por simetria; termos por teoria de grupos; GOL), Chemkeys, artigos de revistas de ensino | **leitura de apoio** e ideias de recurso; não é fonte de dado |
| **N4b — Material de curso não publicado** | aulas, listas, provas, roteiros, relatórios, TCC, planos de ensino | ≈ 600 arquivos da graduação | **só escopo e sequência** (o que ensinar, em que ordem); **nunca citar nem publicar**; questões só como modelo para questões novas |
| **N5 — Fora do escopo** | outras disciplinas e temas fora do site | cálculo, programação, Libras, pedagogia geral, estágio | não usar no conteúdo (pedagogia pode inspirar o "modo professor") |

**Regra de desempate:** quando duas fontes divergem, vale a de nível mais baixo (N1 antes de N3); se forem do mesmo nível, registram-se as duas e a divergência é explicada na tela (como CRC × NIST, Miessler × IUPAC na nomenclatura).

## Ordem de consulta por tipo de afirmação
- **Número** (constante, raio, energia, Δo, pKa): N1 → N3 (tabela do livro) → N2. Sem página: `[PENDENTE_FONTE]`.
- **Conceito e explicação:** N3 (Miessler primeiro; Housecroft ou Cotton para o que o Miessler não cobre ou para desempatar) → N4a para a forma didática.
- **Experimento:** N2 (artigo original) → N3; os roteiros de aula (N4b) só dizem **quais** experimentos fazer.
- **Escopo de um módulo:** planos de ensino e aulas (N4b), sem citar a disciplina.

## O que a extração mudou para os próximos módulos
- **Housecroft e Sharpe (2ª ed., 2005, inglês)**, já em texto: tem capítulos de bloco f, organometálica, espectroscopia, cinética e bioinorgânica. Resolve boa parte das pendências de fonte dos módulos **11, 13, 14, 15 e 16** (ver "Decisões para o Gabriel" de cada contrato em `docs/contratos/`). Também permite **conferir erros de tradução** do Miessler em português (ex.: Cr(II) "de spin baixo", p. 385).
- **Cotton e Wilkinson, 3ª ed. (1972, inglês)**: o PDF é imagem; o OCR local (`ferramentas/ocr-pdf.js`) foi concluído em 11/12/2026 (1171 páginas). Edição antiga: bom para química descritiva e para desempatar, mas dados numéricos e nomenclatura devem vir de fonte mais recente (N1 ou Housecroft). O OCR erra números e fórmulas: conferir sempre na imagem da página.
- **Ainda precisam de OCR** (texto quase vazio): Atkins *Princípios de Química*, Brady e Humiston (vol. 1 e 2), um capítulo de físico-química. O Moore já tem uma cópia completa em texto.
- **Duplicatas**: 13 pares com o mesmo conteúdo (sufixos "(1)", "(2)"); o catálogo marca qual é a cópia.

## Para os agentes
O `bibliografo` e o `revisor-de-fontes` consultam este documento e o `referencias-texto/CATALOGO.md` antes de procurar uma fonte: primeiro N1 e N3 da área do módulo; N4b nunca entra em `fonte` de dado nem de texto.
