# Bancada O-3 — Aldólica cruzada (dibenzalacetona), CCD, ponto de fusão e ¹H-RMN

**Rota:** `/laboratorio/aldolica-cruzada` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada O-3, seguindo `docs/briefings/bancada-organica-aldolica-cruzada.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `pecasAlAcacLogica.ts`; reutilize `balanca.ts`, `chapa.ts` (agitador à temperatura ambiente; aquecimento só na recristalização), `erlenmeyer.ts`, `funilBuchner.ts` (+ kitassato), `frascoReagente.ts`, `recipienteResiduo.ts`, e a cuba de CCD e o aparelho de PF da O-1. Peças novas: seringa/pipeta de adição lenta e tubo de RMN de 5 mm, com ponte para `/equipamentos/rmn-supercondutor`. Modelo puro novo: `src/lib/organica-aldolica-cruzada.ts` (razão benzaldeído:acetona, limitante, rendimento, mistura benzalacetona/DBA, espectro RMN sintético). Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros, demonstração e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "Dois líquidos incolores dão um sólido amarelo: por quê?" Prever antes de agir: o que sai se a razão for 1:1.
- Ligações: módulos de orgânica (adição à carbonila, enolatos, condensações e Michael, UV/IV/EM, RMN) e `/equipamentos/rmn-supercondutor`.
- Claisen–Schmidt: benzaldeído (sem H-α, só eletrófilo) + acetona (enolato), razão 2:1, NaOH em etanol/água a 20–25 °C; a desidratação (E1cB) dá a enona conjugada, que precipita.
- Erlenmeyer de 125 mL; adição lenta sob agitação; lavar no Büchner até pH ≈ 7; recristalizar em etanol (ou etanol/acetato de etila).

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Benzaldeído | M = 106,122 g/mol; PE 178,7 °C; d = 1,0401 g/cm³ (25 °C) | CRC-Org #585 |
| Acetona | M = 58,08 g/mol; pKa 19,3 | McMurry-7 Ap. B p. A-9; PE e d `[PENDENTE_FONTE]` (CRC-Org) |
| Dibenzalacetona | C₁₇H₁₄O, M = 234,292 g/mol; PF 100,0 °C (dec.) no registro | CRC-Org #4507; o PF clássico do trans,trans puro (≈ 110–112 °C) diverge: `[PENDENTE_FONTE]` (Organic Syntheses) antes de travar o intervalo |
| Benzalacetona (1:1) | C₁₀H₁₀O, M = 146,19 g/mol | PF e Rf `[PENDENTE_FONTE]` |
| Mecanismo, E1cB, aldólica mista | por que o benzaldeído não se autocondensa | McMurry-7 p. 882–886; Bruice-3 p. 468–472 |
| Conjugação e λmáx (cor amarela) | efeito batocrômico | McMurry-7 p. 502–503 |
| Receita (volumes, tempos), δ e ³J no RMN | `[PENDENTE_FONTE]` (Organic Syntheses, SDBS); ³J trans ≈ 16 Hz como ordem de grandeza | — |
| Códigos H (GHS) | `[PENDENTE_FONTE]` → links PubChem | — |
| RMN | Skoog-Inst5 Cap. 19 (p. 419–424) | — |

Reações-chave: CH₃COCH₃ + OH⁻ ⇌ enolato + H₂O; 2 PhCHO + CH₃COCH₃ → (PhCH=CH)₂CO + 2 H₂O (passando por PhCH=CHCOCH₃).

## Passos (ações nos objetos)
1. Montar a solução NaOH/água/etanol no Erlenmeyer e deixar a 20–25 °C sob agitação.
2. Medir benzaldeído e acetona na razão 2:1 (popover: n = m/M ou ρV/M e limitante).
3. Adicionar devagar; surge turvação e precipitado amarelo em 15–30 min simulados; alíquota na CCD (benzaldeído × meio).
4. Filtrar no Büchner e lavar com água gelada até o filtrado dar pH ≈ 7 no papel indicador.
5. Recristalizar, secar e pesar (rendimento).
6. CCD (UV 254 nm), PF e ¹H-RMN (dubletos vinílicos trans; botão para o espectrômetro); resíduos: B orgânico não halogenado, A aquoso ácido-base (neutralizar o filtrado), C halogenado (CDCl₃).

Quadros: mecanismo (enolato + E1cB); estequiometria 2:1 e o benzaldeído sem H-α; cor amarela pela conjugação; dubletos trans no RMN.

## Erros simulados
Razão 1:1 ou excesso de acetona (benzalacetona: 2ª mancha, PF cai, singleto de CH₃CO no RMN) · aquecer acima de 55 °C no início (acetona evapora, rendimento cai) · não lavar até pH neutro (NaOH residual, escurece no PF) · benzaldeído velho com ácido benzoico (consome a base, reação trava).

## Lupa e "por dentro"
Lupa no Erlenmeyer: enolato atacando a carbonila do benzaldeído, eliminação E1cB e segundo ciclo até a dienona conjugada. Raio X do RMN: tubo de 5 mm na sonda (link `/equipamentos/rmn-supercondutor`).

## Discussão (cartões de prever)
1. Por que não paramos na β-hidroxicetona: a conjugação estabiliza a enona (Bruice-3 p. 472; McMurry-7 p. 882–883).
2. Por que benzaldeído + acetona dá um esqueleto majoritário e etanal + propanal dá 4 aldóis (McMurry-7 p. 885–886).
3. Por que a DBA é amarela e os reagentes são incolores (conjugação, menor gap HOMO–LUMO; McMurry-7 p. 502–503).

Questões prontas (1, com `porque`; escrever mais 2 a partir dos cartões 2 e 3): `questoes/organica-aldolica-cruzada.json`.

## Pronto quando
Demonstração completa testada (mancha única na CCD, rendimento coerente, RMN sem CHO nem CH₃CO) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
