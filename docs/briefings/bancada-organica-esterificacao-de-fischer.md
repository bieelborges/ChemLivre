# Bancada — Esterificação de Fischer: acetato de isoamila

**Trilha:** Orgânica · **Rota:** `/laboratorio/acetato-de-isoamila` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Esterificação de Fischer: acetato de isoamila", seguindo `docs/briefings/bancada-organica-esterificacao-de-fischer.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `chapa.ts`, `frascoReagente.ts`, `balanca.ts`, `recipienteResiduo.ts` e o funil de separação da bancada de extração ácido-base (construir aquela antes). Peças novas: manta, balão, condensador de refluxo com água, cabeça de destilação com termômetro. Modelo puro: `src/lab/modelos/esterificacao-fischer.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Cheiro de banana a partir de dois líquidos que não cheiram a banana. Por que a reação para antes do fim?"
- Construir depois da extração ácido-base, para herdar o funil de separação.
- O visitante escolhe o excesso de ácido acético e prevê a conversão antes de aquecer.
- Liga aos conteúdos de equilíbrio e de derivados de ácidos carboxílicos.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Receita | 12 mL de ácido acético glacial, 10 mL de álcool isoamílico, 0,5 mL de H₂SO₄ conc.; refluxo de 1 h; lavar com 40 mL de água e 2 × 20 mL de NaHCO₃ saturado; secar com Na₂SO₄; destilar entre 136 e 143 °C | Apostila QMC5230 UFSC (2013), Exp. 9, p. 57 |
| Constante de equilíbrio | ≈ 4,20 | Apostila QMC5230 UFSC (2013), Exp. 9, p. 57; confirmar em livro |
| Álcool isoamílico (3-metilbutan-1-ol) | M 88,148; PE 130,8 °C; d 0,8104 (20 °C) | CRC-Org #7078 |
| Ácido acético | M 60,052; PE 117,9 °C; d 1,0446 (25 °C) | CRC-Org #21 |
| Acetato de isoamila | M 130,185; PE 141,6 °C; d 0,876 (15 °C) | CRC-Org #6442 |
| Mecanismo e reversibilidade | todas as etapas reversíveis; excesso desloca o equilíbrio | McMurry-7 (espanhol), p. 795–796 |

## Contas de conferência (o modelo tem de reproduzir)
- Álcool 91,9 mmol (limitante); ácido 208,7 mmol; teórico 11,97 g de éster.
- Com K = 4,20, sem água inicial: 80,0 mmol de éster no equilíbrio, conversão máxima ≈ 87 %.
- Com quantidades iguais (1:1), a conversão cai para ≈ 67 %: comparar as duas na tela.

## Passos (ações nos objetos)
1. Medir os reagentes na capela; juntar o ácido sulfúrico devagar e as pedras de ebulição.
2. Montar o condensador, ligar a água (entra por baixo) e a manta; refluxo.
3. Esfriar; no funil, lavar com água e com NaHCO₃, aliviando o CO₂; ficar com a fase de cima.
4. Secar com Na₂SO₄ e filtrar.
5. Destilar: trocar o frasco quando o termômetro chegar à faixa do éster.
6. Pesar, calcular o rendimento; resíduos: aquoso ácido-base e orgânico não halogenado.

Quadros: mecanismo em etapas; equilíbrio e Le Chatelier; por que refluxo; como a destilação separa por ponto de ebulição.

## Erros simulados
Água do condensador desligada (perde produto) · sem pedra de ebulição (superaquece e salta) · não aliviar o CO₂ no funil · recolher antes de 136 °C (álcool junto com o éster).

## Lupa e "por dentro"
Lupa no balão: carbonila protonada, ataque do álcool e saída da água. No condensador, vapor virando gota e voltando.

## Discussão (cartões de prever)
1. Tirar a água formada aumentaria o rendimento?
2. Por que NaHCO₃ e não NaOH concentrado na lavagem?
3. O oxigênio da água veio do ácido ou do álcool?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- K ≈ 4,20 em livro ou artigo.
- A apostila é fonte interna: no site, citar só dados de livro ou URL pública e nunca a disciplina.
- Destilação fracionada × simples: o álcool (130,8 °C) e o éster (141,6 °C) ficam próximos; não prometer produto puro.

## Pronto quando
Demonstração testada, com conversão ≤ 87 % e fração recolhida entre 136 e 143 °C · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
