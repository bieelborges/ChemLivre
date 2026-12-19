# Bancada FQ-2 — Diagrama ternário líquido–líquido (água / ácido acético / acetato de etila, 25,0 °C)

**Rota:** `/laboratorio/fq-diagrama-ternario` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada FQ-2, seguindo `docs/briefings/bancada-fq-diagrama-ternario.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `pecasAlAcacLogica.ts`; reutilize `balanca.ts`, `bureta.ts`, `erlenmeyer.ts` (com tampa), `frascoReagente.ts`, `chapa.ts` (agitador), `recipienteResiduo.ts`. Peça nova (medidas `[PENDENTE_FONTE]`): funil de decantação de 125 mL com torneira de PTFE e anel de suporte. Modelo puro novo: `src/lib/fq-diagrama-ternario.ts` (coordenadas triangulares, binodal por pontos de turvação, linha de amarração, regra da alavanca). Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros, demonstração e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "Água e acetato de etila não se misturam; o que acontece se pingarmos ácido acético?" Prever antes de agir: onde o domo se fecha.
- Ligações: FQ M6 `diagramas-de-fases-binarios-e-ternarios` e M5 `misturas-solucoes-reais-e-coligativas`; Analítica M7 `volumetria-acido-base` (titular o ácido nas fases com NaOH) e M1 `estatistica-analitica`.
- Método: titulação até o ponto de turvação (30 s persistente) para a binodal; funil de decantação e titulação das fases para a linha de amarração; cada ponto aparece ao vivo no triângulo equilátero.
- Erlenmeyers sempre tampados (acetato de etila é volátil); capela e sem chamas.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Regra das fases isotérmica | F′ = C − P = 3 − P (T e p fixos) | Atkins-FQ8 Cap. 6, p. 174–176 |
| Regra da alavanca | m_α l_α = m_β l_β | Atkins-FQ8 Cap. 6, Eq. 6.7, p. 182 |
| Referência de diagramas ternários | Stead e Stead, J. Chem. Educ. 67, 385 (1990) | Atkins-FQ8 p. 194 |
| Massas molares | 18,015; 60,05; 88,11 g mol⁻¹ | Atkins-FQ8 Tab. 2.5 e 2.7, p. 994 e 997 |
| Densidades a 25,0 °C | `[PENDENTE_FONTE]` | CRC-84 `[PENDENTE_FONTE: página]` |
| Pontos da binodal e linhas de amarração a 25 °C | `[PENDENTE_FONTE]` (tabela LLE publicada, N2); não inventar | — |
| Códigos H (GHS) de acetato de etila, ácido acético, NaOH | `[PENDENTE_FONTE]` → links PubChem | — |

## Passos (ações nos objetos)
1. Pesar água e acetato de etila em Erlenmeyers tampados (série na região de duas fases) e misturas ricas em ácido (ramo homogêneo).
2. Titular com a bureta, sob agitação e fundo escuro, até a primeira turvação persistente; cada massa adicionada vira um ponto na binodal.
3. Voltar ao límpido com ácido acético glacial (P = 2 → 1), fechando o domo.
4. Preparar uma mistura global bifásica, agitar no funil (aliviando a pressão), decantar a 25 °C, escoar as fases em frascos tarados e titular alíquotas com NaOH (fenolftaleína): traça a linha de amarração e confere a alavanca.
5. Resíduos: tudo com acetato de etila vai para a bombona B (orgânicos não halogenados); aquoso neutralizado (pH 6–8) para a bombona A.

Quadros: leitura no triângulo (w_A + w_B + w_C = 100 %); F′ = 3 − P; binodal e ponto crítico (plait point); linhas de amarração e alavanca.

## Erros simulados
Erlenmeyer destampado (evapora o éster, domo falseado) · bolhas de ar confundidas com turvação (parar a agitação distingue) · funil sem aliviar a pressão ou sem tirar a tampa ao escoar · fase aquosa saturada de éster descartada na pia.

## Lupa e "por dentro"
Lupa no Erlenmeyer e no funil: água (ligações de H), éster e ácido acético como ponte anfifílica que reduz a tensão interfacial até a fase única ao cruzar a binodal (aviso de escala molecular).

## Discussão (cartões de prever)
1. Por que o ácido acético torna água e acetato de etila miscíveis: o −COOH liga-se por H à água e o −CH₃ interage por dispersão com o éster.
2. Por que as linhas de amarração não são paralelas à base: o ácido se reparte desigualmente entre as fases (coeficiente de partição).
3. Duas misturas na mesma linha de amarração: mudam só as massas das fases, não suas composições (F′ = 1; Atkins-FQ8 p. 182).

Questões prontas (2, com `porque`; escrever mais 1 a partir do cartão 3): `questoes/fq-diagrama-ternario.json`.

## Pronto quando
Demonstração completa testada (6 pontos da binodal + 1 linha de amarração com erro < 5 % na alavanca) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
