# Bancada O-2 — Síntese do AAS, teste com FeCl₃, ponto de fusão e FTIR-ATR (CCD depois)

**Rota:** `/laboratorio/sintese-aas` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada O-2, seguindo `docs/briefings/bancada-organica-sintese-aas.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `titulacaoLogica.ts`; reutilize `balanca.ts`, `chapa.ts` (banho-maria e gelo), `erlenmeyer.ts`, `funilBuchner.ts` (+ kitassato), `frascoReagente.ts`, `recipienteResiduo.ts`. Peças novas (já feitas em `src/lab/cena/pecasAas.ts`, 22/12): estante de tubos, aparelho de PF e FTIR-ATR de bancada (braço de pressão sobre o cristal), com ponte para `/equipamentos/ftir-michelson`. Modelo puro (feito 22/12): `src/lab/modelos/sintese-aas.ts` (reagente limitante, rendimento, fração hidrolisada, espectro IV sintético ponderado). Controles na própria cena, sem botões de +/− (espátula, temperatura do banho e braço do ATR arrastáveis, com teclado). Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros, demonstração e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "A aspirina que você comprou é pura? Como provar?" Prever antes de agir: qual amostra fica roxa com FeCl₃.
- Ligações: módulos de orgânica (ácidos carboxílicos e derivados; elucidação por IV) e instrumental (infravermelho e Raman).
- Acetilação do –OH fenólico com anidrido acético e catalisador ácido (H₃PO₄ ou gotas de H₂SO₄); vidraria seca; excesso de anidrido destruído com água gelada.
- Erlenmeyer de 125 mL; banho-maria 50–60 °C; recristalização em etanol/água.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Ácido salicílico | M = 138,121 g/mol; pKa 2,98 (20 °C); PF 158,6 °C; d = 1,443 g/cm³ | CRC-Org #5990; CRC-84 PDF p. 1247 |
| Anidrido acético | M = 102,089 g/mol; PE 139,5 °C; d = 1,082 g/cm³ | CRC-Org #23 |
| AAS | M = 180,158 g/mol; pKa 3,48; PF 136 °C (decompõe perto da fusão) | CRC-Org #86; CRC-84 PDF p. 1249 |
| Acilação, grupo abandonador, economia atômica | mecanismo e escada de reatividade | McMurry-7 p. 789–793, 807; Bruice-3 p. 410–411 |
| Receita: 3 g de ácido salicílico, 5 mL de anidrido, 5 gotas de H₃PO₄ 85%, banho 50–60 °C por 15 min, 50 mL de água gelada, recristalização EtOH/H₂O, FeCl₃ (≈ 20 mg + 3–5 gotas) | ver ao lado | Apostila QMC5230 UFSC (2013), Exp. 13, p. 76–77 |
| Bandas IV: O–H de ácido 2500–3300; O–H de fenol 3400–3650; C=O de éster ≈ 1735; C=O de ácido ≈ 1710; anidrido 1820 e 1760 cm⁻¹ | faixas típicas | McMurry-7 Tab. 12.1 p. 425; Seç. 12.8 p. 429; Seç. 21.10 p. 823 |
| Pictogramas GHS | ver JSON | PubChem (CIDs 338, 7918, 1004, 702, 24380, 2244) |
| ATR e Michelson | Skoog-Inst5 Cap. 16 (p. 352–357) e Cap. 17 (p. 375–377) | — |

Reações-chave: ArOH + (CH₃CO)₂O →(H⁺) ArOCOCH₃ + CH₃CO₂H; (CH₃CO)₂O + H₂O → 2 CH₃CO₂H; hidrólise do AAS regenera ácido salicílico (teste de FeCl₃ vira violeta).

## Passos (ações nos objetos)
1. Tarar o Erlenmeyer seco, pesar o ácido salicílico (4 casas).
2. Medir o anidrido na capela, adicionar com gotas de catalisador; ver n = ρV/M e o limitante.
3. Banho-maria 50–60 °C até dissolver (~15 min simulados).
4. Gelo, água gelada com cuidado (destrói o excesso e precipita), filtrar no Büchner, lavar com água gelada.
5. Recristalizar: mínimo de etanol quente, água morna até turvar, esfriar devagar; filtrar, secar, pesar.
6. Teste de FeCl₃ nos 3 tubos (padrão, bruto, recristalizado), PF e FTIR-ATR (CCD com UV 254 nm fica para depois) (baixar o pino de pressão); resíduos: A aquoso ácido-base, B orgânico não halogenado, D sais metálicos (FeCl₃, nunca na pia).

Quadros: mecanismo da acetilação; limitante e rendimento; complexo Fe³⁺–fenolato × éster; diagnóstico IV e por que o Michelson mede todas as frequências ao mesmo tempo.

## Erros simulados
Erlenmeyer molhado (anidrido hidrolisa, teste roxo) · ferver o AAS em água (hidrólise, cheiro de vinagre, PF cai) · lavar com água quente (rendimento cai) · pino do ATR solto (só linha de base ruidosa).

## Lupa e "por dentro"
Lupa no Erlenmeyer: ataque do –OH fenólico à carbonila protonada e intermediário tetraédrico. No cristal ATR: estiramentos das duas C=O do AAS × salicílico. Raio X do FTIR: fonte, divisor de feixe, espelhos do Michelson e cristal (link `/equipamentos/ftir-michelson`).

## Discussão (cartões de prever)
1. Por que anidrido e não ácido acético (grupo abandonador; McMurry-7 p. 789–793, 807).
2. AAS fervido 20 min dá roxo no FeCl₃: hidrólise do éster.
3. Economia atômica: só um acetil do anidrido entra no produto (McMurry-7 p. 807).

Questões prontas (1, com `porque`; escrever mais 2 a partir dos cartões 2 e 3): `questoes/organica-sintese-aas.json`.

## Pronto quando
Demonstração completa testada (FeCl₃ negativo e PF ≈ 136 °C no recristalizado) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
