# Contrato do módulo 12: Equilíbrio em complexos (`equilibrio-em-complexos`)

> Escrito em 10/12/2026, **sem construção** (aval do Gabriel por módulo). Família **Coordenação (rosa)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Esboço já existe: `src/content/inorganica/equilibrio-em-complexos.mdx`. Plano: `PLANO_MODULOS.md`, módulo 12.

## 0. Fontes já localizadas
- **Miessler 5ª ed.**: **10.1.1 dados termodinâmicos (p. 349–351)**: constantes de formação por etapa, **Tab. 10.1** (Ag⁺ e Cu²⁺ hidratados com NH₃) e **Tab. 10.2** (efeito quelato: Cd²⁺ com metilamina × etilenodiamina, ΔH e ΔS); **12.4.5 efeito quelato cinético (p. 444)**; Fig. 8.7 (criptandos, log K, p. ~256) para o efeito macrocíclico/criptato.
- **NIST SRD 46 / IUPAC SC-Database**: não estão no acervo (bases pagas ou descontinuadas); **não usar valores de memória**.
- Acervo do Gabriel (ordem de tópicos; não citar): `Equilibrio em complexos`, `Equilíbrio em Complexos`, `Complexos_equilíbrio_ 2025`, planilha `Distribuição ácidos` (se for dele, pode virar base do cálculo: perguntar).
- Já existem: `src/lib/acidos-e-bases.ts` (distribuição de espécies ácido–base, módulo 5), `GraficoSVG`, `FormulaViva`.

## 1. Dados: `src/data/equilibrio-complexos.json`
K₁…Kₙ e βₙ só das tabelas do Miessler (com página), com ΔH e ΔS da Tab. 10.2; um sistema completo (Cu²⁺/NH₃, que também aparece na p. 385, já conferido na imagem no módulo 10) como base do gráfico; dados de criptandos só se o livro trouxer o número.

## 2. Modelo puro: `src/lib/equilibrio-complexos.ts` + teste
`fracoes(β[], [L])` → α₀…αₙ (soma = 1, testado); `ligandoMedio(β[], [L])` (função de formação n̄); `beta(K[])` e `K(β[])` (ida e volta); `deltaG(K, T)` = −RT ln K; `efeitoQuelato(ΔH, ΔS)` decompondo ΔG. Testes contra o livro (valor e página) e controles plantados (β trocado; soma ≠ 1).

## 3. Componentes, em `src/components/equilibrio-complexos/`
- **Âncora `FormacaoPorEtapas.svelte`**: o aluno ajusta log[L] (botões ‹ › e controle deslizante) e vê o gráfico de distribuição (M, ML, ML₂…) e um "béquer" com a proporção de partículas; prever onde ML₂ domina antes de ver.
- `EfeitoQuelatoEmParticulas.svelte`: troca de 2 monodentados por 1 bidentado contada em partículas livres (leitura entrópica), com ΔH/ΔS da Tab. 10.2.
- `EscadaDeK.svelte`: K₁ > K₂ > … (fator estatístico) em barras com a explicação.
- Reutilizar `GraficoSVG` e o cálculo de distribuição do módulo 5 se couber (sem duplicar código).

## 4. Texto: ≈ 6 cenas: (1) âncora · (2) K por etapa × β global · (3) por que K₁ > K₂ (estatístico e eletrostático) · (4) efeito quelato · (5) efeito macrocíclico e criptandos · (6) ΔG° = −RT ln K e a ponte com a termodinâmica. Conceitos novos (≈ 7): constante de formação, constante global β, função de formação, efeito quelato, efeito macrocíclico, criptando, constante de estabilidade.

## 5. Questões (5): ler a fração dominante no gráfico (ação); calcular β a partir de K (múltipla); interpretar ΔH × ΔS do quelato (múltipla); ordenar K₁…K₄ (arrastar); ΔG de um K do livro (múltipla).

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só para escopo, nunca citar a disciplina no site**)
- Equilíbrio em complexos junto com **labilidade e inércia**, **estabilidade e instabilidade**, efeito quelato, **efeito macrocíclico** e **arquitetura (rigidez, topologia) de ligantes**.
- **Acréscimos a este contrato:** cena "estável × lábil" (termodinâmica × cinética, com [Co(NH₃)₆]³⁺ como exemplo clássico, **só com o que o Miessler trouxer**, e link para o módulo 13); a cena de macrociclo inclui a **rigidez/pré-organização do ligante** (criptandos da Fig. 8.7 do Miessler).

## 6. Decisões para o Gabriel antes de construir
1. Sem NIST SRD 46 no acervo: os números ficam **só no Miessler** (poucos sistemas). Alternativa: um artigo aberto de dados críticos (IUPAC Technical Report) a escolher. **Recomendo começar só com o Miessler.**
2. A planilha `Distribuição ácidos` é dele? Se sim, usar como conferência do cálculo.
3. Atividade × concentração: declarar na tela que tudo é em concentração (convenção do livro).

## 7. Custo planejado
≈ 0,8 do módulo 5 (modelo matemático simples e já parecido com o do módulo 5).
