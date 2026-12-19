# Bancada FQ-1 — Cinética com variação de temperatura (relógio iodeto–persulfato; Arrhenius e Eyring)

**Rota:** `/laboratorio/fq-cinetica-arrhenius` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada FQ-1, seguindo `docs/briefings/bancada-fq-cinetica-arrhenius.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `pecasAlAcacLogica.ts`; reutilize `frascoReagente.ts`, `erlenmeyer.ts` (béquer), `chapa.ts` (agitador, sem aquecimento), `recipienteResiduo.ts`. Peças novas (medidas `[PENDENTE_FONTE]`): banho termostático com controlador digital (±0,1 °C), cronômetro de bancada e pipetas graduadas. Modelo puro novo: `src/lib/fq-cinetica-arrhenius.ts` (v₀ = [S₂O₃²⁻]₀/(2Δt), ordens parciais, regressões de Arrhenius e Eyring, E_a, A, Δ‡H°, Δ‡S°, efeito salino). Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros, demonstração e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "A solução fica incolor e, de repente, azul: o que o relógio mede?" Prever antes de agir: quanto o tempo cai se a temperatura subir 10 °C.
- Ligações: módulos de FQ M13 `cinetica-integrada-e-mecanismos-complexos` e M14 `dinamica-de-reacao-eyring-e-catalise`; Analítica M1 `estatistica-analitica` (regressão e incerteza) e M9 `volumetria-redox` (I₂/S₂O₃²⁻, iodo–amido).
- Temperaturas: 15, 22, 30, 37 e 45 °C, concentrações iguais nas cinco corridas; ordens parciais a T fixa dobrando [I⁻]₀ e depois [S₂O₈²⁻]₀, com KNO₃ mantendo a força iônica.
- Tiossulfato limitante e idêntico em todas as corridas: fixa Δ[S₂O₈²⁻] até a viragem e mantém [I⁻] quase constante, logo 1/Δt ∝ v₀.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Etapa lenta | S₂O₈²⁻ + 2 I⁻ → 2 SO₄²⁻ + I₂; v = k[S₂O₈²⁻][I⁻] | ordens `[PENDENTE_FONTE]` (artigo primário, J. Chem. Educ.) |
| Etapa rápida | I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻; amido + I₃⁻ dá azul | Skoog-Fund (iodometria) `[PENDENTE_FONTE: página]` |
| Arrhenius | ln k = ln A − E_a/(RT) | Atkins-FQ8 Cap. 22, Eq. 22.29, p. 807 |
| Eyring (TST) | k = (k_BT/h)·exp(Δ‡S°/R)·exp(−Δ‡H°/RT), κ ≈ 1 | Atkins-FQ8 Cap. 24, p. 882–884 |
| E_a e Δ‡H° em solução | E_a = Δ‡H° + RT | Atkins-FQ8 Cap. 24, p. 884 |
| R, k_B, h | 8,31447 J K⁻¹ mol⁻¹; 1,38065×10⁻²³ J K⁻¹; 6,62607×10⁻³⁴ J s | Atkins-FQ8 Tab. 1.2, p. 9 |
| E° S₂O₈²⁻/SO₄²⁻ | +2,01 V | CRC-84 (série eletroquímica) `[PENDENTE_FONTE: linha exata]` |
| Volumes, concentrações e E_a de referência | `[PENDENTE_FONTE]` (protocolo N2, força iônica constante); não inventar E_a nem A | — |
| Códigos H (GHS) de K₂S₂O₈, KI, Na₂S₂O₃, KNO₃ | `[PENDENTE_FONTE]` → links PubChem | — |

## Passos (ações nos objetos)
1. Escolher a temperatura no banho; pipetar KI, Na₂S₂O₃, amido e KNO₃ no béquer A e K₂S₂O₈ no tubo B; esperar o rótulo vivo confirmar ΔT < 0,2 °C.
2. Verter B em A e disparar o cronômetro; parar na cor azul súbita e registrar Δt.
3. Ordens parciais a T fixa: dobrar [I⁻]₀ e depois [S₂O₈²⁻]₀ (KNO₃ compensando μ); o popover mostra m e n.
4. Varrer as 5 temperaturas e ver os pontos em ln k × 10³/T e ln(k/T) × 10³/T; ler E_a, A, Δ‡H°, Δ‡S°.
5. Resíduos: gotas de Na₂S₂O₃ até descolorir o azul; aquoso inorgânico para a bombona A (oxidantes reduzidos antes).

Quadros: velocidades iniciais e Δt do relógio; reta de Arrhenius; reta de Eyring (Δ‡H°, Δ‡S°); força iônica entre íons de mesma carga.

## Erros simulados
Misturar sem equilibrar no banho (ponto abaixo da reta, E_a subestimada, R² cai) · sem amido ou sem tiossulfato (viragem imprecisa ou t ≈ 0) · variar [I⁻]₀ sem compensar μ (efeito salino falseia a ordem) · atraso no cronômetro (pior a 45 °C, achata a inclinação).

## Lupa e "por dentro"
Lupa no béquer: colisões S₂O₈²⁻ + I⁻ com maior fração de Boltzmann acima da barreira ao subir T; I₂ capturado pelo S₂O₃²⁻; no fim do tiossulfato, I₃⁻ entra na hélice do amido (aviso de escala molecular).

## Discussão (cartões de prever)
1. Por que o tiossulfato é limitante e igual em todas as corridas (Atkins-FQ8 p. 794–797).
2. Sinal de Δ‡S° entre dois ânions: um complexo ativado de carga 3− ordena a água (eletrostrição), logo Δ‡S° < 0 (Atkins-FQ8 p. 882–884).
3. Disparar a 45 °C com soluções ainda a 28 °C: k medido menor que o esperado, E_a subestimada.

Questões prontas (2, com `porque`; escrever mais 1 a partir do cartão 3): `questoes/fq-cinetica-arrhenius.json`.

## Pronto quando
Demonstração completa testada (R² > 0,99 e erro < 5 % em E_a, Δ‡H° e Δ‡S° recuperados) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
