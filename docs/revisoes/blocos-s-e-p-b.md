# Revisão independente: módulo 8b, Blocos s e p, parte B (13/12/2026)

Revisor: agente `revisor-de-fontes` (sonnet), uma rodada; relatório gravado pelo coordenador.

## Resultado
Pode ficar como `em-breve` (nível `ia`); não como `disponivel` sem a conferência do Gabriel. A parte numérica está sólida; os problemas eram de página citada e de frases conceituais soltas.

## Conferido com a fonte
- Os 25 elementos × 4 colunas (1ª EI, eletronegatividade de Allen, p.f., p.e.) contra as Tab. 8.7, 8.9, 8.11, 8.14 e 8.16 (inclusive as marcas de "aproximado").
- Tab. 8.15 (inter-halogênios) e Tab. 8.17 (gases nobres), todas as linhas; "X₃F₇⁻" é erro de impressão do próprio livro (omissão certa).
- As 18 equações: balanceadas, existem no livro, na página citada, com as condições (380 °C/200 atm, ΔH −622 kJ/mol, Pt–Rh, V₂O₅ etc.).
- `mais_estavel` só em Ge +4, Pb +2 e Bi +3; "estado máximo" nos grupos 16–18 declarado; pKa p. 181, Tab. 8.10, O₃ 116,8° (Tab. 8.12); S 119 °C (p. 288) × 112,8 °C (Tab. 8.11); "pirofórico", "~60°" do P₄ e "enxofre plástico" não aparecem.
- As 5 questões: contas refeitas, nenhuma alternativa errada defensável.

## Achados e o que foi feito
| Gravidade | Achado | Tratamento |
|---|---|---|
| Importante | `catenacao`: o Miessler não traz a palavra (grep: 0 ocorrências); a definição vem do Housecroft p. 343 (cita C e S, não P) | Fonte trocada para Housecroft p. 343; "e no fósforo" retirado |
| Importante | Legenda dos alótropos dava a "lista mais longa" ao carbono, por catenação; o livro dá o recorde ao enxofre (p. 288) | Legenda reescrita, sem ranking nem causalidade |
| Importante | C₆₀ "diâmetro 3,7 Å" (p. 274) é fisicamente suspeito (parece a cavidade) | Mantido como impresso, com aviso "conferir em outra fonte" |
| Importante | C–C do C₆₀ (135,5 e 146,7 pm) são de cristais de complexos a 110 K | Ressalva acrescentada no rótulo e no texto |
| Detalhe | `inter-halogenio` cita p. 289; o assunto está na p. 293; "sempre o menos eletronegativo" é leitura nossa | Página 293; definição limitada ao que o livro diz (efeito do tamanho do central) |
| Detalhe | PoO₂ não localizado na p. 432 do Housecroft | Retirado da lista |
| Detalhe | Q1: "só vale para os mais leves" generaliza | Reescrita ("no chumbo, o estado mais estável entre os haletos é +2") |
| Detalhe | He ausente em `elementos` (contrato listava; Tab. 8.16 traz EI 2372, p.e. −268,93, EN 4,160, p.f. "–") | **Aberto** |
| Detalhe | Q3: a "ligação simples" sem número (só o peróxido, 149 pm, Tab. 8.12) | **Aberto** (opcional) |

## O que o Gabriel deve ver primeiro
1. A legenda dos alótropos e o cartão do C₆₀ (o "3,7 Å" parece a cavidade).
2. O mapa âncora: só Ge +4, Pb +2 e Bi +3 como "mais estável" (Pb e Bi pelo Housecroft p. 297); grupos 16–18 em "estado máximo" (decisão didática; O chega só a +2 no OF₂).
3. As definições novas em `conceitos.json` (catenação, inter-halogênio): padrão típico de IA conferindo IA, em que o dado está certo e a página citada é de outra afirmação.
