# Bancada A-2 — Padronização de NaOH com KHP e titulação do H₃PO₄

**Rota:** `/laboratorio/titulacao-acido-base` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada A-2, seguindo `docs/briefings/bancada-analitica-titulacao-acido-base.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `pecasAlAcacLogica.ts`; reutilize `bureta.ts`, `balanca.ts`, `erlenmeyer.ts`, `quadroParede.ts`, `recipienteResiduo.ts`. pH e frações α: `src/lib/acidos-e-bases.ts`. Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros e acessibilidade: `CONTRATO_BANCADA_3D.md` (não repetir aqui).

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| KHP | M = 204,2 g/mol; padrão primário, 1:1 com OH⁻ | Skoog-Fund8 p. 441 |
| H₃PO₄ Ka1–3 | 7,11×10⁻³; 6,32×10⁻⁸; 4,5×10⁻¹³ | Skoog-Fund8 p. 405 |
| H₃PO₄ pKa (25 °C) | 2,16; 7,21; 12,32 | CRC-84 p. 8-43 |
| Ácido ftálico pKa | 2,943; 5,432 | CRC-84 p. 8-45 |
| Verde de bromocresol | pH 3,8–5,4 amarelo→azul | Skoog-Fund8 Tab. 14.1 p. 377 |
| Fenolftaleína | pH 8,3–10,0 incolor→rosa | Skoog-Fund8 Tab. 14.1 p. 377 |
| Bureta classe A | ±0,03 mL (25 mL); ±0,05 mL (50 mL) | Skoog-Fund8 p. 41; ISO 385 |
| Nernst (25 °C) | 59,16 mV/década | Skoog-Inst5 p. 532–536 |
| Concentrações-padrão | 25,00 mL H₃PO₄ 0,1000 M + NaOH 0,1000 M | Skoog-Fund8 Fig. 15.4 p. 421 |
| Massas de KHP do protocolo | `[PENDENTE_FONTE]` (Seção 37D só no CD-ROM); usar massa para 35–45 mL de base | — |
| Códigos H (GHS) | `[PENDENTE_FONTE]` → links PubChem | — |

Química-chave: só 2 saltos (Ka3 ≈ Kw); V₂ = 2V₁. CO₂ + 2OH⁻ → CO₃²⁻: com fenolftaleína o CO₃²⁻ vai só a HCO₃⁻ → erro (Skoog-Fund8 p. 439–440).

## Passos (ações nos objetos)
1. Calibrar o pHmetro (tampões 7,00 e 4,01; mostrar mV/pH).
2. Pesar KHP, 3 réplicas (balança 0,1 mg, porta fechada).
3. Ambientar e zerar a bureta (sem bolha, menisco sem paralaxe).
4. Padronizar o NaOH com fenolftaleína (rosa 30 s); média e desvio.
5. Titular H₃PO₄: visual (V₁ bromocresol, V₂ fenolftaleína) e potenciométrico (pH × V, dpH/dV, d²pH/dV²).
6. Resíduos: pH 6–8 e arrastar para a bombona (A aquoso ácido-base; B indicadores).

Quadros: equações do H₃PO₄ e Ka1/Ka2 ≥ 10⁴; menisco (Fig. 2.21 p. 43); efeito do CO₂; célula de vidro.

## Erros simulados
Bolha na ponta (V ↑) · paralaxe (por baixo ↑, por cima ↓) · NaOH carbonatado (erro com fenolftaleína) · passar do ponto ou pHmetro não calibrado.

## Lupa e "por dentro"
Lupa presa ao erlenmeyer/béquer: frações H₃PO₄/H₂PO₄⁻/HPO₄²⁻/PO₄³⁻ pelo pH, com aviso de escala. Raio X no eletrodo → `/equipamentos/phmetro-e-eletrodo-vidro`.

## Discussão (cartões de prever)
1. Por que NaOH não é padrão primário nem fica em vidro esmerilhado (p. 439–441).
2. Por que só 2 saltos (Ka3).
3. Bolha/paralaxe superestimam V (Fig. 2.21).

Questões prontas (3, com `porque`): `questoes/titulacao-acido-base.json`.

## Pronto quando
Demonstração completa testada (erro < 5% na concentração, curva com R² > 0,99) · todos os passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
