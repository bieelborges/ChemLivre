# Contrato do módulo 10: Teoria do campo cristalino e do campo ligante (`campo-cristalino-e-campo-ligante`)

> Escrito em 10/12/2026. Plano: `docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md` (decisão C: **Lever não está no acervo**; Δo só do Miessler, com página). Família de cor **Coordenação (rosa)**. Formato `visual`.
> Valem `docs/regras/UX_VISUAL.md` e as **12 regras de acessibilidade** (ver `docs/contratos/redox-contrato.md`, cabeçalho). Rodar `node ferramentas/auditar-ux.mjs campo` no fim. Já existe `src/components/DiagramaCampoCristalino.astro` (reaproveitar ou substituir com aviso).

## 0. Fontes já localizadas
- **Miessler 5ª ed., cap. 10** (página impressa = PDF − 15; texto `referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt`): 10.1 evidências (Tab. 10.1–10.3: estabilidade, momentos magnéticos calculados e experimentais, linhas ≈ 27089–27300); **10.2.1 campo cristalino (p. 356)**, linha ≈ 27429; **10.3 campo ligante (p. 357–372)**: OM do octaedro (Tab. 10.4, caracteres Oh), **10.3.2 divisão e spin (Tab. 10.5: diagrama de spin alto e baixo; **Tab. 10.7, p. 366: EECC d¹–d¹⁰**; Tab. 10.6: Δo de íons aquosos)**, linhas ≈ 27972–28100; 10.3.4 quadrado plano, 10.3.5 tetraédrico (p. 372); **10.4 sobreposição angular e série espectroquímica (p. 373–383)**; **10.5 Jahn–Teller (p. 384)**, linha ≈ 29511.
- Já existem: `src/data/co-acac3.json` (Co(acac)₃ do laboratório, com fonte), `src/data/simetria.json` (Oh). A cor no módulo 10 é só **"modelo d¹"** com aviso (decisão do plano: a cor correta de dⁿ fica no módulo 11, Tanabe–Sugano).

## 1. Dados (`bibliografo`): `src/data/campo-cristalino.json`
- `delta_o`: Δo de íons aquosos (Tab. 10.6) e de 4 a 6 complexos do livro (incluindo [Ti(H₂O)₆]³⁺ como d¹), em cm⁻¹ e kJ/mol, com página; `P` (energia de emparelhamento) dos mesmos íons, se a tabela trouxer.
- `eecc`: a tabela d¹–d¹⁰ (campo fraco e forte, em unidades de Δo e número de pares) da Tab. 10.7 (p. 366).
- `serie_espectroquimica`: a ordem dos ligantes como o livro dá (p. 379–380), com a classificação σ-doador / π-doador / π-receptor.
- `momentos`: μ calculados (spin-only) e experimentais da Tab. 10.3.
- `jahn_teller`: configurações em que o livro prevê distorção forte/fraca (p. 384–385), com exemplos.
- `geometrias`: fatores do desdobramento tetraédrico (Δt ≈ 4/9 Δo) e quadrado-plano **só se o livro trouxer**, com página.

## 2. Modelo puro (`construtor-de-ancora`): `src/lib/campo-cristalino.ts` + `.test.ts`
`preenchimento(n, delta, P)` → ocupação de t₂g/e_g, spin alto ou baixo (comparando Δo e P), elétrons desemparelhados; `eecc(n, spin)` em Δo e pares (reproduz a Tab. 10.7, p. 366); `momentoSpinOnly(n)` = √(n(n+2)) μB (reproduz a Tab. 10.3); `jahnTeller(n, spin)` → forte/fraco/nenhum (p. 384); `corModeloD1(delta_cm)` → comprimento de onda absorvido (λ = 10⁷/Δo nm) e **só para d¹**, com o aviso. Testes contra o livro (valor e página no nome) e controles plantados (trocar o critério Δ < P por Δ > P; trocar o fator 0,4/0,6).

## 3. Componentes, em `src/components/campo-cristalino/`
- **Âncora `SliderDelta.svelte`** (`descricao`; props `n?`, `ion?`): **botões ‹ › em degraus** para Δo (slider só como alternativa), botões para dⁿ (1–10) e P do íon; diagrama com o baricentro, t₂g e e_g (−0,4 Δo e +0,6 Δo), preenchimento elétron a elétron, veredito spin alto × baixo, **EECC passo a passo** e μ spin-only; para d¹ mostra a cor (absorvida e observada) com aviso "modelo d¹; para dⁿ veja o módulo 11".
- `DesdobramentoPorGeometria.svelte`: octaedro, tetraedro e quadrado plano lado a lado (só com fatores que o livro traz).
- `JahnTeller.svelte`: botão que alonga o octaedro em z (d⁹, d⁴ spin alto) e mostra o novo desdobramento; **z na vertical**.
- `CampoLiganteOM.svelte`: diagrama de OM do octaedro com chave σ / π-doador / π-receptor mostrando por que Δo muda (a série espectroquímica "aparece"); reaproveita `DiagramaEnergia.svelte` se servir.

## 4. Texto (`redator-de-modulo`): `src/content/inorganica/campo-cristalino-e-campo-ligante.mdx` (esboço existe)
≈ 7 cenas: (1) âncora Δo · (2) evidências: magnetismo e cor (Tab. 10.3) · (3) campo cristalino: o octaedro e o baricentro · (4) spin alto × baixo e P · (5) outras geometrias · (6) campo ligante: σ, π-doador, π-receptor e a série espectroquímica · (7) Jahn–Teller. Conceitos novos (≈ 10): campo cristalino, Δo, t₂g/e_g, energia de emparelhamento, spin alto/baixo, EECC, série espectroquímica, π-doador, π-receptor, efeito Jahn–Teller, momento spin-only. **Aviso fixo:** a energia de uma única banda só é Δo para d¹. `estado: em-breve`.

## 5. Questões (`banco-de-questoes`, 5): spin alto/baixo a partir de Δo e P (2), EECC (1), posição de um ligante na série pela natureza π (1), Jahn–Teller (1). Números só do JSON; sem digitar.

## 6. Limites
Sem Lever e sem Shriver: Δo e P só do Miessler. Tanabe–Sugano e termos espectroscópicos: módulo 11. Cor de dⁿ (n > 1): não neste módulo.

## 7. Custo planejado
Bibliógrafo (Sonnet) → roteirista (Sonnet) ‖ âncora (modelo grande) ‖ questões (Sonnet) → **um** revisor → correções numa passada → auditor. Alvo ≈ 1,2 do módulo 5.
