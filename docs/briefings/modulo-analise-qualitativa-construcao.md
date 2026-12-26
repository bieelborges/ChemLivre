# Briefing: construir o M4 da Analítica (`analise-qualitativa`)

> 25/12/2026. Complementa `docs/contratos/analitica-qualitativa-contrato.md`; onde divergir, vale este arquivo. Nada foi construído ainda além de `src/data/analitica-qualitativa.json` e `src/lib/analitica-qualitativa.ts` (sulfetos, 7 testes).
> Base do texto, questões e conceitos: `docs/entregas-externas/analitica-qualitativa/` (aproveitável, com as correções abaixo).

## Correções ao rascunho (conferidas na fonte)
1. **Fe³⁺ no Grupo III cai como FeS, não Fe(OH)₃:** o sulfeto reduz Fe³⁺ a Fe²⁺ (LibreTexts, Petrucci 18.9). Fe(OH)₃ só aparece na separação com tampão NH₃/NH₄Cl sem sulfeto (Skoog, Tab. 30.2, p. 919).
2. **As Tab. 30.2 e 30.3 do Skoog não trazem cores.** Não citá-las para cor. Cores no CRC (tabela de constantes físicas): AgCl, PbCl₂, Hg₂Cl₂, BaCO₃, ZnCO₃ brancos; Ag₂CO₃ amarelo; PbCrO₄ amarelo-alaranjado. Housecroft p. 692: AgCl branco, AgBr amarelo-pálido, AgI amarelo.
3. **Tirar as bandas de chama** (CaOH ~622, SrOH ~606, BaOH/BaCl ~524 nm) e o *J. Chem. Educ.* 2014: não achei a fonte. Ficar com as cores: Na amarelo, K lilás (Housecroft p. 261), Ca vermelho-alaranjado, Sr carmesim, Ba verde-maçã (p. 279).
4. **NH₃ 6 M e 15 M (AgCl, AgBr, AgI):** confirmado em LibreTexts, *Halide Ions* (J. P. Birk). O Cotton local só diz que o AgI é pouco solúvel em amônia: citar o LibreTexts.
5. **PbCl₂ e temperatura:** a questão 03 cita CRC p. 8-118 e o texto, p. 8-117. O PDF p. 1311 é a impressa 8-117. Reler 0,66 % e 3,42 % ali antes de usar.
6. **[S²⁻] = 1,2×10⁻²²/[H₃O⁺]²** supõe [H₂S] ≈ 0,10 M (Skoog p. 306). Avisar na janela que é aproximação e que ela piora em pH alto.

Conferidos no Skoog: Kps do Ap. 2 (AgCl, PbCl₂, Hg₂Cl₂, PbCrO₄, Ag₂CO₃, ZnCO₃ 1,0×10⁻¹⁰, BaCO₃, Ag₂S 8×10⁻⁵¹, CuS, CdS, PbS, ZnS, FeS, MnS); carbonato não seletivo (p. 920); H₂S letal a 100 ppm (p. 307). Marcha com Pb, Hg(I), Ag, Cu e Zn: Atkins e Jones, p. 593–595.
Achado no Housecroft, falta a página impressa: Fe(OH)₃ marrom-avermelhado gelatinoso; Cu(OH)₂ azul, que dissolve em NH₃; Fe³⁺ com SCN⁻ vermelho-sangue.

## Recursos (manipulação direta; molde: `CarnotMaquina.svelte`)
Peça comum sugerida: um frasco/tubo arrastável no SVG (pointer capture, Enter no teclado), usado em todos.
1. **Âncora, marcha:** amostra Ag⁺, Cu²⁺, Zn²⁺, Ba²⁺, Na⁺. Arrastar o frasco até o tubo (sólido turva), o tubo até a centrífuga (sólido vai para o frasco do grupo) e, no fim, até a chama. Fora de ordem, o sólido sai misturado e o `role="status"` explica. Com amostra incógnita.
2. **Grupo I:** água quente leva o PbCl₂ para outro tubo; cromato dá amarelo; NH₃ dissolve AgCl e escurece Hg₂Cl₂; HNO₃ traz o AgCl de volta.
3. **pH dos sulfetos:** arrastar o pH (0 a 9) e ver seis tubos precipitarem pelo modelo que já existe.
4. **Anfóteros e aminocomplexos:** NaOH separa Al(OH)₃ de Fe(OH)₃; SCN⁻ confirma o ferro; NH₃ dissolve Cu(OH)₂.
5. **Chama:** arrastar a alça até a chama; uma alça incógnita para o aluno identificar.
6. **Ânions:** quatro tubos da mesma incógnita (HCl; BaCl₂ e depois HNO₃; AgNO₃ em HNO₃ e depois NH₃; anel marrom por último, só se os outros derem negativo). A lista de ânions vai sendo riscada.

Cenas 1, 2, 4 e 5 do rascunho usavam o mesmo componente com `foco`: trocar por recursos próprios.

## Pronto quando
`src/content/analitica/analise-qualitativa.mdx` (`numero: 4`, `estado: disponivel`), 5 questões, 5 conceitos (com `trilha: analitica` e `modulo_principal: analise-qualitativa`, sem o prefixo do rascunho), testes do modelo, conferência no navegador (computador e celular), `npm run testar:curto`, build e commit local sem push.
