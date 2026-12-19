# Briefing de bancada I-2: Trisoxalatoaluminato(III) de potássio e análise por permanganometria

> **REVISADO em 14/12/2026 — vale o `CONTRATO_BANCADA_3D.md`.** A 1ª entrega (só etapas com botões e sliders) foi rejeitada. A bancada deve ser uma **cena 3D tocável**, como a do [Co(acac)₃]. As seções "Cena 3D" abaixo substituem a descrição de tela anterior; modelos e dados químicos continuam.


**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/oxalato-aluminato` · **Estado:** briefing (sem código)

## Objetivo didático
Sintetizar um complexo aniônico de alumínio a partir do metal, **determinar a fórmula** (quantidade de oxalato por titulação com permanganato) e a **água de hidratação** (perda de massa). É o exemplo de "fórmula a partir de dados".

## Pontes com o site
- Inorgânica **M8a** (Al anfótero: Al → [Al(OH)₄]⁻), **M9** (complexo aniônico, nomenclatura "trisoxalatoaluminato(III) de potássio"), **M12** (equilíbrio em complexos).
- Analítica **M9** (volumetria redox, KMnO₄), **M2** (padronização) e **M1** (propagação de incerteza na fórmula).

## O que a bancada mostra (etapas)
1. Dissolução do Al em base (hidroxoaluminato) e adição do ácido oxálico até formar o complexo; cristalização por resfriamento/solvente.
2. Filtração, lavagem, secagem; rendimento.
3. **Análise do oxalato por permanganometria** em meio ácido a quente: 5 C₂O₄²⁻ + 2 MnO₄⁻ + 16 H⁺ → 10 CO₂ + 2 Mn²⁺ + 8 H₂O. Curva de titulação, ponto final pelo próprio MnO₄⁻ (autoindicador) e papel do Mn²⁺ como autocatalisador.
4. Cálculo do número de oxalato por Al e da água de hidratação; o aluno **propõe a fórmula** antes de ver a resposta.
5. Zoom molecular: [Al(C₂O₄)₃]³⁻ octaédrico, oxalato bidentado; quiral (Δ/Λ), liga com M3/M9.

## Dados necessários (`[PENDENTE_FONTE]` até extrair)
- Artigo primário: Bailar e Jones, *Inorganic Syntheses* (vol. I, p. 36), a **conferir**; quantidades e fórmula do sal (grau de hidratação).
- Padronização do KMnO₄ (padrão primário oxalato de sódio) e estequiometria: Skoog *Fundamentos* 8ª ed., caps. 19–20 (página impressa a conferir no texto espanhol).
- E° do par MnO₄⁻/Mn²⁺: `src/data/redox.json` (já existe, CRC).
- Reaproveitar `src/lib/redox.ts` para a curva potencial × volume.

## Regras (valem para as 3 bancadas)
- Escopo e sequência inspirados na ementa e nos roteiros de uma disciplina de Inorgânica Experimental de graduação; **o site não cita a disciplina e não copia texto, tabela nem figura de roteiro**. Quantidades, tempos e condições vêm do **artigo primário**.
- Nada de valor inventado: sem fonte aberta, `[PENDENTE_FONTE]`. Tudo com `"revisao": "ia"`.
- Segurança e resíduos entram como etapa final obrigatória (GHS por link PubChem, segregação e tratamento).
- Equipamento é genérico (balança, chapa, bureta, funil de Büchner, estufa/mufla): nada de marca; peças ficam com `equipamentos-instrumentacao`.
- Modos: tutorial, sozinho, livre e demonstração; demonstração testada (`R² > 0,99` e `erro < 5%` onde houver curva).
- Nada de formulário: montar, arrastar, prever antes de ver. Teclado e `descricao` sempre.
- Molde de dados: `src/data/lab/co-acac3-bancada.json`; guia: `docs/arquivo/LABORATORIO.md`.

## Decisões do Gabriel (14/12/2026), valem para a construção
- **Dados sem artigo primário:** usar as quantidades do roteiro de escopo da UFSC (`referencias-texto/outros/ROTEIROS*QMC 5136*`, ler por `grep`/fatias) **só como valores provisórios**, cada um marcado `[PENDENTE_FONTE]` com `"revisao": "ia"` e a nota "provisório; trocar pelo artigo primário". Copiar **apenas números**; texto, tabela e figura sempre reescritos com palavras próprias. O site não cita a disciplina; cita o artigo primário como fonte a conferir.
- **Execução:** sequencial (oxalato, depois Al(acac)₃, depois cobre). Sem `build` nem commit pelo agente: o coordenador roda testes, build e auditoria e comita.
- **Escopo escolhido:** incluir a padronização do KMnO₄ como etapa (padrão primário oxalato) e a água de hidratação por perda de massa (estufa).

## Perguntas ao Gabriel
- (respondidas acima)


## Cena 3D (contrato revisado)
**Objetos tocáveis (em escala):** balança analítica (display vivo, porta) · frascos de Al (folha), KOH, ácido oxálico, oxalato de sódio padrão, KMnO₄, H₂SO₄ (rótulo GHS desenhado) · béquer + chapa aquecedora/agitadora com termômetro · banho de gelo · funil de Büchner + kitassato · estufa (cadinhos/pesa-filtros) · bureta de 25 mL com torneira e suporte · erlenmeyer · 3 bombonas de resíduo.
**Ações por objeto:** pesar arrastando a massa (erro de pesagem tem consequência); dissolver o Al na chapa vendo o H₂ borbulhar; adicionar o oxalato; resfriar no gelo e ver cristais; filtrar a vácuo e lavar; secar na estufa e pesar de novo (água por diferença); **titular girando a torneira da bureta**, cor rosa persistente = ponto final (autocatálise visível: demora na 1ª gota); padronizar o KMnO₄ antes da amostra.
**Erros de bancada:** titular a frio (descora lento), pesar o padrão fora da faixa, passar do ponto final, esquecer de padronizar, filtrar sem resfriar (perde rendimento).
**Por dentro / lupa:** lupa no erlenmeyer: C₂O₄²⁻ reagindo com MnO₄⁻ (roxo → incolor) em proporção 5 : 2; zoom 3D (3Dmol, só no clique) do [Al(C₂O₄)₃]³⁻ com Δ/Λ.
**Perguntas (ações):** arrastar o ponto final sobre a curva E × V do próprio aluno; arrastar a fórmula (x oxalato, y água) até casar com as duas frações medidas; arrastar cada resíduo ao tratamento certo.
