# Briefing de bancada I-1: Tris(acetilacetonato) de alumínio(III), [Al(acac)₃]

> **REVISADO em 14/12/2026 — vale o `CONTRATO_BANCADA_3D.md`.** A 1ª entrega (só etapas com botões e sliders) foi rejeitada. A bancada deve ser uma **cena 3D tocável**, como a do [Co(acac)₃]. As seções "Cena 3D" abaixo substituem a descrição de tela anterior; modelos e dados químicos continuam.


**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/al-acac3` · **Estado:** briefing (sem código)

## Objetivo didático
Sintetizar um complexo neutro de um elemento **sem elétrons d** e comparar com o [Co(acac)₃] (Bancada 1): o mesmo ligante, outro metal. Calcular rendimento e discutir por que um quelato neutro precipita.

## Pontes com o site
- Inorgânica **M8a** (grupo 13, Al³⁺ duro), **M9** (quelato, acac⁻, neutro), **M5** (Al³⁺ ácido duro × O doador, HSAB), **M10** (d⁰: sem EECC, incolor).
- Analítica **M1** (rendimento com incerteza) e **M5** (separação por precipitação, gravimetria).

## O que a bancada mostra (etapas)
1. Preparo: Al³⁺ em água + acetilacetona (Hacac, ceto-enol); o complexo só se forma quando a base remove o próton do acac (pH sobe).
2. Precipitação do complexo neutro, resfriamento, filtração a vácuo, lavagem, secagem.
3. Rendimento: massa obtida × teórica (reagente limitante), com a massa molar calculada de massas atômicas IUPAC/CIAAW.
4. Zoom molecular: octaedro AlO₆ com 3 quelatos; ligante enol/enolato; simetria D₃ (liga com M3).
5. Pergunta de previsão: o que muda no pH se não houver base?

## Dados necessários (todos `[PENDENTE_FONTE]` até extrair do artigo)
- Artigo primário: Boita e Jones, *Inorganic Syntheses* (vol. II, p. 25), a **conferir ano e volume**; quantidades, reagentes, rendimento típico, ponto de fusão do produto, solvente de recristalização.
- Propriedades do Hacac e do produto (densidade, ponto de fusão): CRC 84ª ed.; GHS: PubChem.
- Constantes de acidez do Hacac e de formação Al–acac: `[PENDENTE_FONTE]` (usar CRC ou artigo; não estimar).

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
- **Escopo escolhido:** incluir recristalização opcional (só no modo livre) e comparação lado a lado com a Bancada 1 ([Al(acac)₃] d⁰ × [Co(acac)₃] d⁶).

## Perguntas ao Gabriel
- (respondidas acima)


## Cena 3D (contrato revisado)
**Objetos tocáveis (em escala):** balança · frascos de Al³⁺ (sal), acetilacetona, NH₃(aq) · béquer com agitador magnético + chapa · pHmetro/papel indicador com eletrodo · bureta ou conta-gotas de NH₃ · funil de Büchner + kitassato · estufa · frasco de recristalização (solvente a definir pelo artigo) · 3 bombonas de resíduo · (bancada vizinha) amostra de [Co(acac)₃] da bancada 1 para a comparação.
**Ações por objeto:** pesar; misturar e **ver o pH cair**; **gotejar NH₃ com o pHmetro na solução** até 7–8 e ver o precipitado branco/amarelado surgir (pH alto demais redissolve/hidrolisa; baixo demais, pouco complexo); filtrar, lavar, secar; recristalizar (opcional, só no modo livre); medir o ponto de fusão (aparelho genérico).
**Erros de bancada:** adicionar NH₃ rápido demais (excesso local), passar do pH, secar quente demais, esquecer o solvente da recristalização na capela.
**Por dentro / lupa:** lupa no béquer: acac⁻ desprotonando e quelando o Al³⁺ (fração de complexo × pH dirigida por `al-acac-equilibrio`); zoom do AlO₆ com os três quelatos (D₃, Δ/Λ).
**Perguntas (ações):** arrastar o pH sobre a curva de especiação até a fração de 99%; arrastar os elétrons d⁰ × d⁶ para explicar a cor/ausência de banda; arrastar cada resíduo ao destino.
