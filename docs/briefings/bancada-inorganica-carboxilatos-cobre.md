# Briefing de bancada I-3: Carboxilatos de cobre(II) (síntese e gravimetria como CuO)

> **REVISADO em 14/12/2026 — vale o `CONTRATO_BANCADA_3D.md`.** A 1ª entrega (só etapas com botões e sliders) foi rejeitada. A bancada deve ser uma **cena 3D tocável**, como a do [Co(acac)₃]. As seções "Cena 3D" abaixo substituem a descrição de tela anterior; modelos e dados químicos continuam.


**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/carboxilatos-cobre` · **Estado:** briefing (sem código)

## Objetivo didático
Mostrar que o **mesmo metal** (Cu²⁺) dá compostos diferentes conforme o ligante carboxilato (ex.: citrato, acetato), e fechar com **análise**: água de hidratação e teor de cobre por **calcinação a CuO** (gravimetria).

## Pontes com o site
- Inorgânica **M9** (carboxilato como ligante, ponte μ no acetato dimérico), **M10** (Cu²⁺ d⁹, Jahn–Teller, cor), **M11** (magnetismo: acoplamento no dímero).
- Analítica **M5** (gravimetria: calcinar, pesar, fator gravimétrico) e **M1** (incerteza).

## O que a bancada mostra (etapas)
1. Preparo a partir de um sal de Cu²⁺ e do ácido carboxílico/carboxilato; ajuste de pH; cristalização.
2. Filtração, lavagem, secagem; rendimento.
3. **Água de hidratação:** perda de massa em estufa (estados de hidratação a conferir no artigo).
4. **Gravimetria de Cu:** calcinação até CuO (massa constante), cálculo do % Cu e comparação com a fórmula proposta.
5. Zoom molecular: ambiente do Cu²⁺ (tetragonal alongado), carboxilato κO e ponte μ (Cu–Cu).

## Dados necessários (`[PENDENTE_FONTE]` até extrair)
- Artigo primário: Yoder et al., *J. Chem. Educ.* 1995, 72, 268 (**não está no acervo**; obter pela UFSC/CAPES). Quantidades, rendimentos e fórmulas dos produtos.
- Temperaturas de desidratação e de formação do CuO: artigo ou termogravimetria publicada; **não estimar**.
- Massas atômicas: IUPAC/CIAAW (já no JSON-molde).
- Cor e geometria do Cu²⁺: `src/data/campo-cristalino.json` (M10) para a conexão.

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
- **Escopo escolhido:** água de hidratação por perda de massa (estufa) e gravimetria como CuO; resíduo de cobre como estação final (regra de resíduos).

## Perguntas ao Gabriel
- (respondidas acima)


## Cena 3D (contrato revisado)
**Objetos tocáveis (em escala):** balança · frascos de CuSO₄·5H₂O (ou Cu²⁺ do artigo), ácido cítrico, NaOH/NaHCO₃ · béquer + chapa aquecedora · funil de Büchner + kitassato · estufa · cadinho de porcelana · **mufla** (calcinação até CuO) · dessecador · 3 bombonas de resíduo (cobre!).
**Ações por objeto:** pesar; misturar e ver a cor azul → azul-esverdeado; cristalizar; filtrar a vácuo; **secar na estufa e pesar de novo (água por perda de massa)**; **calcinar o cadinho na mufla e pesar o CuO** (gravimetria), repetindo até massa constante.
**Erros de bancada:** pesar o cadinho quente (convecção), não chegar à massa constante, perder cristal na transferência, descartar o cobre no ralo.
**Por dentro / lupa:** lupa no cristal: dímero com 4 pontes carboxilato (paddlewheel) e Cu···Cu; vista da mufla por dentro com o cadinho.
**Perguntas (ações):** arrastar x (água) e a razão Cu : citrato sobre o gráfico das massas até fechar o balanço; arrastar o resíduo de cobre ao tratamento (precipitar como hidróxido/carbonato e recolher).
