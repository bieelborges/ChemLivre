# Auditoria mecânica dos módulos novos (20/12/2026)

Gerada por contagem de padrões (`grep`), sem refazer nada. Padrão-alvo: Inorgânica (memória `feedback-modulos-novos-padrao-inorganica`). Controles de formulário e gradientes decorativos contradizem `CLAUDE.md` §4 e `UX_VISUAL.md` regra 11; sliders/botões A/B soltos devem virar controle no objeto.

| Pasta de componentes | arquivos | sliders | inputs | selects | gradientes | `data-area` emprestado | `<button>` |
|---|---|---|---|---|---|---|---|
| `analitica-atividade` | 3 | 0 | 0 | 0 | 0 | 3 | 10 |
| `analitica-calibracao` | 6 | 0 | 0 | 0 | 0 | 0 | 8 |
| `analitica-estatistica` | 7 | 0 | 0 | 1 | 1 | 0 | 17 |
| `analitica-gravimetria` | 6 | 0 | 0 | 0 | 0 | 6 | 7 |
| `analitica-volumetria-acido-base` | 7 | 0 | 0 | 0 | 0 | 6 | 10 |
| `analitica-volumetria-complexacao` | 7 | 0 | 0 | 0 | 0 | 0 | 8 |
| `analitica-volumetria-precipitacao` | 7 | 0 | 0 | 0 | 0 | 6 | 10 |
| `analitica-volumetria-redox` | 7 | 0 | 0 | 0 | 0 | 6 | 9 |
| `bioquimica-01-agua-tampoes-aminoacidos` | 6 | 0 | 0 | 0 | 0 | 6 | 20 |
| `bioquimica-02-estrutura-proteinas` | 5 | 0 | 0 | 0 | 0 | 5 | 22 |
| `bioquimica-03-enzimas-michaelis-menten` | 5 | 0 | 0 | 0 | 0 | 5 | 14 |
| `fisico-quimica-01-gases-reais` | 6 | 0 | 0 | 0 | 0 | 6 | 23 |
| `fisico-quimica-02-primeira-lei` | 5 | 0 | 0 | 0 | 0 | 5 | 12 |
| `fisico-quimica-03-segunda-e-terceira-leis` | 6 | 0 | 0 | 0 | 0 | 6 | 20 |
| `fisico-quimica-04-potencial-quimico-e-fases` | 6 | 0 | 0 | 0 | 0 | 6 | 17 |
| `instrumental-absorcao-atomica` | 6 | 0 | 0 | 0 | 0 | 0 | 16 |
| `instrumental-cg` | 6 | 0 | 0 | 0 | 0 | 6 | 4 |
| `instrumental-clae-ec` | 6 | 0 | 0 | 0 | 0 | 6 | 13 |
| `instrumental-condutimetria-coulometria` | 5 | 0 | 0 | 0 | 1 | 6 | 9 |
| `instrumental-icp-preparo` | 6 | 0 | 0 | 0 | 0 | 0 | 5 |
| `instrumental-iv-raman` | 6 | 0 | 0 | 0 | 0 | 0 | 9 |
| `instrumental-luminescencia` | 6 | 0 | 0 | 0 | 0 | 0 | 7 |
| `instrumental-potenciometria` | 6 | 0 | 0 | 0 | 0 | 7 | 9 |
| `instrumental-sinais-optica` | 6 | 0 | 0 | 0 | 0 | 0 | 4 |
| `instrumental-teoria-cromatografica` | 6 | 0 | 0 | 0 | 0 | 6 | 6 |
| `instrumental-uv-vis` | 7 | 0 | 0 | 0 | 0 | 0 | 5 |
| `instrumental-voltametria` | 5 | 0 | 0 | 0 | 0 | 5 | 18 |
| `organica-01-estrutura-e-ressonancia` | 5 | 1 | 1 | 0 | 0 | 5 | 16 |
| `organica-02-alcanos-e-conformacao` | 4 | 1 | 1 | 0 | 0 | 4 | 11 |
| `organica-03-estereoquimica` | 4 | 1 | 1 | 0 | 0 | 4 | 20 |
| `organica-04-sn1-sn2-e1-e2` | 4 | 0 | 0 | 0 | 0 | 4 | 16 |
| `quimica-geral-01-materia-medidas-ghs` | 6 | 0 | 0 | 0 | 0 | 6 | 11 |
| `quimica-geral-02-mol-e-estequiometria` | 6 | 0 | 0 | 0 | 0 | 6 | 15 |
| `quimica-geral-03-reacoes-em-solucao` | 5 | 0 | 0 | 0 | 0 | 5 | 18 |
| `quimica-geral-04-gases-e-tcm` | 4 | 0 | 0 | 0 | 0 | 4 | 15 |

Totais: sliders 3, inputs 3, selects 1, gradientes 2, `data-area` de cor da área do tema 140.

## Módulos (`.mdx`): primeiro componente do corpo e cor de área

| Trilha | módulo | 1º componente (âncora no topo?) | area |
|---|---|---|---|
| analitica | `atividade-e-equilibrios` | Cena | acidos |
| analitica | `calibracao-e-validacao` | Cena | quimiometria |
| analitica | `estatistica-analitica` | Cena | quimiometria |
| analitica | `gravimetria` | Cena | solidos |
| analitica | `volumetria-acido-base` | Cena | acidos |
| analitica | `volumetria-complexacao` | Cena | coordenacao |
| analitica | `volumetria-precipitacao` | Cena | solidos |
| analitica | `volumetria-redox` | Cena | redox |
| bioquimica | `agua-tampoes-aminoacidos` | Cena | acidos |
| bioquimica | `enzimas-michaelis-menten` | Cena | acidos |
| bioquimica | `estrutura-proteinas` | Cena | acidos |
| fisico-quimica | `gases-reais-e-estados-correspondentes` | Cena | redox |
| fisico-quimica | `potencial-quimico-e-fases-puras` | Cena | redox |
| fisico-quimica | `primeira-lei-e-termoquimica` | Cena | redox |
| fisico-quimica | `segunda-lei-entropia-e-gibbs` | Cena | redox |
| instrumental | `absorcao-atomica` | Cena | elementos |
| instrumental | `clae-eletroforese-e-hifenados` | Cena | solidos |
| instrumental | `condutimetria-e-coulometria` | Cena | redox |
| instrumental | `cromatografia-gasosa` | Cena | solidos |
| instrumental | `emissao-atomica-icp-e-preparo` | Cena | elementos |
| instrumental | `espectrofotometria-uv-vis` | Cena | elementos |
| instrumental | `infravermelho-e-raman` | Cena | elementos |
| instrumental | `luminescencia-molecular` | Cena | elementos |
| instrumental | `potenciometria` | Cena | redox |
| instrumental | `preparo-e-teoria-cromatografica` | Cena | solidos |
| instrumental | `sinais-e-instrumentacao-optica` | Cena | elementos |
| instrumental | `voltametria` | Cena | redox |
| organica | `alcanos-e-conformacao` | Cena | estrutura |
| organica | `estereoquimica` | Cena | estrutura |
| organica | `estrutura-e-ressonancia` | Cena | estrutura |
| organica | `substituicao-e-eliminacao` | Cena | estrutura |
| quimica-geral | `gases-e-tcm` | Cena | solidos |
| quimica-geral | `materia-medidas-e-seguranca` | Cena | solidos |
| quimica-geral | `mol-e-estequiometria` | Cena | solidos |
| quimica-geral | `reacoes-em-solucao` | Cena | solidos |
