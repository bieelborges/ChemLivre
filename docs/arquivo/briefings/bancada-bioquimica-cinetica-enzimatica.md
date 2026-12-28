# Bancada B-1 — Cinética da fosfatase alcalina (pNPP, 405 nm, Michaelis–Menten e inibição por fosfato)

**Rota:** `/laboratorio/cinetica-enzimatica` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada B-1, seguindo `docs/briefings/bancada-bioquimica-cinetica-enzimatica.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `titulacaoLogica.ts` (bancada com UV-Vis; padrão didático da Bancada 1 Co acac₃); reutilize o espectrofotômetro (`/equipamentos/espectrofotometro`), `frascoReagente.ts`, `recipienteResiduo.ts` e a vidraria (cubetas de 10,0 mm, micropipetas). Peças novas (medidas `[PENDENTE_FONTE]`): bloco frio da enzima, frasco âmbar de pNPP. Modelo puro: `velocidadeMichaelisMenten` e `pontosLineweaverBurk` (contrato `bioquimica-03`), `regressaoLinearMQO` (contrato `analitica-calibracao`), `espectro.ts` para o amarelo. Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros, demonstração e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "Por que só os primeiros segundos da curva valem?" Prever antes de ver a cubeta amarelar.
- Ligações: Bioquímica `bioquimica-01-agua-tampoes-aminoacidos` e `bioquimica-03-enzimas-michaelis-menten`; Analítica `calibracao-e-validacao`; Instrumental `espectrofotometria-uv-vis`.
- Reação: pNPP²⁻ (incolor) + H₂O → p-nitrofenolato⁻ (amarelo, 405 nm) + HPO₄²⁻, catalisada pela fosfatase alcalina (EC 3.1.3.1, Mg²⁺).
- Duas séries em 12 cubetas: 6 de [S] sem inibidor (≈ 0,2 Kₘ a 10 Kₘ), 5 com HPO₄²⁻ fixo e 1 branco (sem enzima).
- v₀ = (dA₄₀₅/dt)/(ε·b); modelo com inibição competitiva: v₀ = Vmáx[S]/(αKₘ + [S]), α = 1 + [I]/K_I.
- Quatro quadros: reação e 405 nm; Michaelis–Menten (Kₘ, Vmáx); Lineweaver–Burk; diagnóstico da inibição competitiva (retas com o mesmo intercepto 1/Vmáx).

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Kₘ (fosfatase alcalina + pNPP) | 0,1 mmol L⁻¹ | Skoog-Fund8 Tab. 29.1, p. 901 |
| Michaelis–Menten e velocidade inicial | Eqs. 29.19–29.21 | Skoog-Fund8 p. 899–900 |
| Inibição competitiva (Kₘ aparente = αKₘ; Vmáx igual) | Eq. 6-28, Recuadro 6-2 | Lehninger-7 p. 210–211 |
| Perfil de atividade × pH (ótimo alcalino) | Fig. 2-22 | Lehninger-7 p. 67 (valor numérico `[PENDENTE_FONTE]`) |
| Faixa do filtro do espectrofotômetro | 340–599 nm | Skoog-Inst5 Fig. 13-17b/13-18, p. 293–294 |
| ε₄₀₅ do p-nitrofenolato e pKa do p-nitrofenol | `[PENDENTE_FONTE]` (não gravar sem fonte N1/N2) | — |
| Tampão alcalino, MgCl₂, faixa de [S], K_I do fosfato, temperatura (25 ou 37 °C) | `[PENDENTE_FONTE]` (protocolo N2) | — |
| Códigos H (GHS) de pNPP, p-nitrofenol, tampão, Na₂HPO₄ | `[PENDENTE_FONTE]` → links PubChem | — |
| Código PDB da fosfatase alcalina para a lupa (ex.: 1ALK) | `[PENDENTE_FONTE]` (RCSB, CC0) | — |

## Passos (ações nos objetos)
1. Ajustar 405 nm, zerar 0 % T e acertar 100 % T com o branco (tampão + pNPP, sem enzima).
2. Pipetar tampão e volumes crescentes de pNPP nas 6 cubetas; segunda série com Na₂HPO₄ fixo.
3. Adicionar a enzima (do bloco frio) só na cubeta da vez, misturar por inversão suave e inserir logo; registrar 0–60 s (cubeta amarela conforme A₄₀₅(t)).
4. Abrir os popovers: dA/dt → v₀, hipérbole, Lineweaver–Burk; extrair Kₘ, Vmáx, Kₘ aparente e K_I.
5. Opcional: tampão de pH 6,0 e ver a taxa despencar.
6. Resíduos: cubetas e meio com p-nitrofenolato na bombona C (nitroaromáticos/fenóis).

## Erros simulados
Demorar a inserir a cubeta (perde a fase linear, v₀ subestimado) · tampão pH 6,0 (enzima inativa e p-nitrofenol incolor) · enzima fora do bloco frio ou agitada com espuma (Vmáx cai) · só [S] ≫ Kₘ (Kₘ indeterminável).

## Lupa e "por dentro"
Lupa na cubeta: pNPP colide com a enzima e vira p-nitrofenolato amarelo que absorve o azul-violeta; com HPO₄²⁻, ocupação reversível do mesmo sítio. "Por dentro" no aparelho abre `/equipamentos/espectrofotometro`.

## Discussão (cartões de prever)
1. Por que v₀ só na parte linear inicial: [S] ≈ [S]₀, sem depleção nem acúmulo do inibidor fosfato (Lehninger-7 p. 201–202).
2. Por que as duas retas cruzam em 1/Vmáx: competição pelo mesmo sítio; [S] alto desloca o inibidor (Lehninger-7 p. 210–211).
3. Por que incluir [S] < Kₘ: em [S] ≫ Kₘ a velocidade é quase só Vmáx (Skoog-Fund8 p. 899–900).

Questões prontas (3, com `porque`): `questoes/bioquimica-cinetica-enzimatica.json`.

## Pronto quando
Demonstração testada (ajuste inicial R² > 0,995 e recuperação de Kₘ e Vmáx em < 5 %) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.

## Resolução das pendências de fonte (28/12/2026)
Bancada construída. Valores e fontes em `src/data/lab/cinetica-enzimatica.json`; Kₘ, tampão e Kᵢ vieram de trechos de busca e esperam conferência no documento original (`docs/revisoes/ROTEIRO_CONFERENCIA.md`). A lupa é esquemática, sem código PDB. As questões de `docs/briefings/questoes/bioquimica-cinetica-enzimatica.json` usam outros números (Kₘ 0,10 e Kᵢ 0,40 mmol/L).
