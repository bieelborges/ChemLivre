# Contrato do módulo 1: Estrutura atômica (`estrutura-atomica`)

## 1. Dados (`bibliografo`)
- `src/data/estrutura-atomica.json`
  - `fontes`: objeto propriedade → fonte (livro, edição, página impressa, ou URL), com `"revisao": "ia"`.
  - `elementos`: lista de **Z = 1 a 86** (3 primeiros períodos obrigatórios; o resto quando houver fonte). Cada item:
    `{ "Z", "simbolo", "nome" (pt-BR), "grupo" (1–18), "periodo", "bloco" ("s"|"p"|"d"|"f"), "configuracao" (ex.: "[Ne] 3s2 3p4"),
       "massa_atomica", "raio_covalente_pm", "raio_vdw_pm", "ei1_eV", "afinidade_eV", "eletronegatividade_pauling", "revisao" }`
  - Valor sem fonte → `null` + `"pendente": ["propriedade"]` (nunca inventar). Unidades SI/derivadas indicadas no nome do campo.
- `src/data/slater.json`: `grupos` (ordem dos grupos de Slater), `contribuicoes` (mesmo grupo, n−1, n−2... por tipo s/p, d ou f; valor de cada), e
  `clementi_raimondi` (Z_ef por elemento e subnível, p. ex. `{ "Z": 11, "1s": 10.63, "2s": 6.57, ... }` — só o que a fonte traz), cada bloco com `fonte`.

## 2. Modelo puro (`construtor-de-ancora`) — `src/lib/estrutura-atomica.ts` + `.test.ts`
- `subniveis(configuracao: string): { n: number; l: 's'|'p'|'d'|'f'; eletrons: number }[]` (expande "[Ne]", gases nobres).
- `gruposDeSlater(subniveis): Grupo[]` · `blindagemSlater(subniveis, alvo: {n, l}): { sigma: number; contribuicoes: {grupo, eletrons, fator, total}[]; zef: number }`
- `zefClementi(Z: number, alvo: {n, l}): number | null`
- `escalaDeCor(valores: (number | null)[], tipo: 'sequencial'|'divergente'): string[]` (tokens/valores acessíveis; contraste conferido) · `tamanhoRelativo(raios)`
- Testes (com **página**): Z_ef de Slater do Na 3s, do Cl 3p etc. contra o exemplo do livro; Clementi para os mesmos; **controle plantado**: um agrupamento errado deve reprovar.

## 3. Componentes (`construtor-de-ancora`)
- `src/components/estrutura-atomica/TabelaPeriodica.svelte` — **genérica** (reaproveitada nos módulos 8, 14, 15). Props: `propriedade`, `modo` ("tamanho"|"cor"|"valor"), `raio` ("covalente"|"vdw"), `elementos`, `descricao`.
  Teclado: setas movem o foco entre elementos; Enter abre o card. Celular: rolagem horizontal + card fixo embaixo. Alternador do raio rotulado "teste".
- `src/components/estrutura-atomica/CalculadoraSlater.svelte` — props: `elemento`, `alvo`, `comparar` (alternador "teste: comparar com Clementi–Raimondi"); agrupar por arrastar **ou** por teclado; `descricao`.
- Marcadores no MDX: `<TabelaPeriodica client:visible propriedade="raio" descricao="..." />` e `<CalculadoraSlater client:visible elemento="Cl" alvo="3p" descricao="..." />`.

## 4. Texto (`redator-de-modulo`)
Seções: configuração e Aufbau → blindagem e penetração → regras de Slater (com a calculadora) → raio, EI, AE, eletronegatividade (com a tabela) → anomalias → "para ir além".
Convenções a declarar: definição de raio escolhida e as outras; Slater é aproximado (compare com Clementi–Raimondi); eletronegatividade de Pauling (revisão de Allred).

## 5. Questões (`banco-de-questoes`) — 5 no total
Slider: Z_ef de um elétron pelas regras · arrastar: ordenar raios · múltipla escolha: anomalia de EI (B × Be ou N × O, com o porquê) · múltipla escolha: erro conceitual "raio cresce com Z" · slider ou arrastar: eletronegatividade e tipo de ligação.

## 6. Fontes (`bibliografo`)
Miessler cap. 2 (conversão PDF → impressa: PDF − 15); CRC 84ª ed. (PDF local); Cordero 2008; raios vdW (a confirmar a fonte); Slater 1930; Clementi e Raimondi 1963. ⚠️ decisões já tomadas (ver plano): duas variantes.
