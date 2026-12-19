# Bancada O-1 — Extração ácido-base, recuperação, CCD e ponto de fusão

**Rota:** `/laboratorio/extracao-acido-base` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada O-1, seguindo `docs/briefings/bancada-organica-extracao-acido-base.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `pecasAlAcacLogica.ts`; reutilize `balanca.ts`, `chapa.ts`, `erlenmeyer.ts`, `funilBuchner.ts` (+ kitassato), `frascoReagente.ts`, `quadroParede.ts`, `recipienteResiduo.ts`. Peças novas: `funilSeparacao.ts` (125 mL, anel e suporte), cuba de CCD com UV 254 nm e aparelho de ponto de fusão. Modelo puro novo: `src/lib/organica-extracao.ts` (Henderson–Hasselbalch, estágios q^n, rendimento, depressão do PF). Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "Três sólidos misturados. Como separar sem destilar?" Prever antes de agir: tocar em qual camada fica o benzoato e em que fase cada composto termina.
- Mistura: ácido benzoico + 4-nitroanilina + naftaleno. Solvente padrão: acetato de etila (fase superior); diclorometano (fase inferior) só como variante para o erro de densidade.
- Ordem fixa: NaHCO₃ (ácido) → HCl (base) → fase orgânica (neutro). Alívio de CO₂ é gesto obrigatório (torneira para cima, na capela).

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Ácido benzoico | M = 122,122 g/mol; pKa 4,204; PF 122,340 °C | CRC-Org #712; CRC-84 PDF p. 1247 |
| 4-Nitroanilina | M = 138,124 g/mol; pKa(ArNH₃⁺) 1,02; PF 147,7 °C | CRC-Org #8036; CRC-84 PDF p. 1245 |
| Naftaleno | M = 128,171 g/mol; não ionizável; PF 80,22 °C | CRC-Org #7928 |
| Anilina (comparação) | pKa(PhNH₃⁺) 4,87 | CRC-84 PDF p. 1246 |
| Fenol × carboxílico (NaHCO₃ × NaOH) | comparação opcional | McMurry-7 p. 605 |
| Basicidade reduzida por –NO₂ | ressonância/indução | McMurry-7 p. 924 |
| Extração em estágios (q^n) | `[PENDENTE_FONTE]` conferir capítulo/página no Skoog-Fund8 | — |
| Densidades (AcOEt 0,902; DCM 1,326 g/cm³), massas e volumes do protocolo | `[PENDENTE_FONTE]` | — |
| Códigos H (GHS) | `[PENDENTE_FONTE]` → links PubChem | — |

Reações-chave: ArCO₂H + HCO₃⁻ → ArCO₂⁻ + H₂O + CO₂↑ (recupera com H₃O⁺); ArNH₂ + H₃O⁺ ⇌ ArNH₃⁺ (exige pH ≪ 1; recupera com OH⁻ em gelo).

## Passos (ações nos objetos)
1. Pesar a mistura, colocar no funil (torneira fechada) e dissolver no solvente.
2. NaHCO₃: fechar, inverter, aliviar CO₂, agitar, deixar separar, drenar a fase aquosa (2×) para o béquer 1.
3. HCl 3–6 mol/L sobre a fase orgânica: o amarelo migra para o béquer 2.
4. Secar a fase orgânica com Na₂SO₄ e evaporar em banho-maria (naftaleno).
5. Em gelo: béquer 1 com HCl (pH < 2 no papel) → benzoico; béquer 2 com NaOH (pH > 10) → nitroanilina; filtrar no Büchner.
6. CCD (UV 254 nm, Rf) e PF dos três sólidos; resíduos: pH 6–8 e arrastar para a bombona (A aquoso ácido-base; B orgânico não halogenado; C halogenado).

Quadros: pKa e fluxograma de partição; qual camada fica em cima; despressurização segura; depressão do PF e Rf.

## Erros simulados
Torneira aberta sem tirar a rolha (vácuo) · sem aliviar CO₂ (rolha sai, aviso de segurança) · drenar a camada errada por densidade · HCl diluído demais ou pH final errado (rendimento baixo, duas manchas na CCD, PF largo).

## Lupa e "por dentro"
Lupa presa ao funil: neutros na orgânica; íons hidratados (ArCO₂⁻, ArNH₃⁺) cruzando a interface para a água, com aviso de escala.

## Discussão (cartões de prever)
1. Por que NaHCO₃ e não NaOH com um fenol presente (McMurry-7 p. 605).
2. Por que a 4-nitroanilina pede HCl bem mais forte que a anilina (pKa 1,02 × 4,87).
3. O que muda no PF se pular o Na₂SO₄.

Questões prontas (1, com `porque`; escrever mais 2 a partir do cartão 2 e da densidade): `questoes/organica-extracao-acido-base.json`.

## Pronto quando
Demonstração completa testada (recuperação > 80% dos três sólidos, pureza > 95% na CCD) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
