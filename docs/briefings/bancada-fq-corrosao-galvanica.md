# Bancada FQ-3 — Corrosão galvânica e proteção catódica (indicador ferroxil em gel de ágar)

**Rota:** `/laboratorio/fq-corrosao-galvanica` · **Revisão:** `"revisao": "ia"` · Encurtado em 19/12/2026.

## Como pedir (sessão nova, sem subagente)
> Bancada FQ-3, seguindo `docs/briefings/bancada-fq-corrosao-galvanica.md`. Copie o padrão de `src/lab/cena/cenaAlAcac.ts` + `pecasAlAcacLogica.ts`; reutilize `balanca.ts`, `chapa.ts`, `frascoReagente.ts`, `recipienteResiduo.ts`. Peças novas (medidas `[PENDENTE_FONTE]`): placas de Petri de 90 mm, pregos reto e dobrado a 90°, fitas de Zn, Mg e fio de Cu, lixa. Modelo puro novo: `src/lib/fq-corrosao-galvanica.ts` (ordem de nobreza por E°, quem é ânodo/cátodo, cor esperada de cada sítio, cruzamento de Evans/Tafel). Testes e build só no fim; só diga o que mudou.

Regras de cena, quadros, demonstração e acessibilidade: `CONTRATO_BANCADA_3D.md` e `PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui).

## Decisões
- Gancho: "Um prego dobrado enferruja igual em todo lugar?" Prever antes de ver onde ficam o azul e o rosa.
- Ligações: FQ M15 `eletroquimica-dinamica-e-corrosao`; Inorgânica `redox`; Analítica `volumetria-acido-base` (faixa da fenolftaleína).
- Três placas: (1) prego dobrado; (2) Fe–Cu; (3) Fe–Zn (ou Fe–Mg). Azul da Prússia marca Fe²⁺ (ânodo); rosa marca OH⁻ (cátodo).
- Quatro quadros: pilha local e ferroxil; série de nobreza (Mg < Zn < Fe < Sn < Cu < O₂); diagrama de Evans (log|I| × E); Pourbaix (conceito).

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Fe²⁺/Fe | −0,447 V (Atkins: −0,44 V) | CRC-84 PDF p. 1219; Atkins-FQ8 p. 948 |
| Zn²⁺/Zn · Mg²⁺/Mg | −0,7618 V · −2,372 V | CRC-84 PDF p. 1222, 1226 · 1227 |
| Sn²⁺/Sn · Cu²⁺/Cu | −0,1375 V · +0,3419 V | CRC-84 PDF p. 1221 · 1223 |
| O₂/OH⁻ (meio neutro/básico) | +0,401 V | CRC-84 PDF p. 1223 |
| Corrente de corrosão e Tafel | Atkins-FQ8 Cap. 25, Eqs. 25.47 e 25.66 | p. 939 e 949 |
| Folha-de-flandres riscada vs zinco | Sn mais nobre que Fe acelera a corrosão do risco | Atkins-FQ8 p. 950 |
| Viragem da fenolftaleína | pH 8,2–8,3 | CRC-84 p. 8-15; Skoog-Fund8 Tab. 14.1, p. 377 |
| Receita do gel (ágar, NaCl, ferricianeto, fenolftaleína); j₀ para Evans | `[PENDENTE_FONTE]` (artigo N2 de ensaio ferroxil; não inventar) | — |
| Códigos H (GHS) de K₃[Fe(CN)₆], fenolftaleína, NaCl | `[PENDENTE_FONTE]` → links PubChem | — |

## Passos (ações nos objetos)
1. Lixar os pregos e os metais (sem lixar, o óxido rompe o contato) e enrolar Cu na placa 2 e Zn (ou Mg) na placa 3.
2. Dissolver NaCl e ágar na chapa; desligar, deixar amornar e só então pingar ferricianeto e fenolftaleína.
3. Verter o gel morno sobre os pregos, deixar gelificar e avançar o relógio (15–60 min simulados).
4. Observar: placa 1, azul na dobra, ponta e cabeça, rosa na haste; placa 2, prego azul e cobre com halo rosa; placa 3, prego com halo rosa e sem azul, Zn consumido.
5. Tocar em cada placa para abrir o diagrama de Evans e ver por que I_corr muda.
6. Resíduos: metais limpos no recipiente de metais; gel com ferricianeto na bombona C, nunca perto de ácido (risco de HCN).

## Erros simulados
Não lixar antes de enrolar · gel sem ágar (convecção mistura as cores) · Sn ou Cu "protegendo" prego riscado · ferricianeto descartado junto com ácido (alerta crítico, bloqueia o descarte).

## Lupa e "por dentro"
Lupa na placa: Fe perde elétrons na dobra e vira Fe²⁺ (capturado pelo ferricianeto); os elétrons correm pelo metal até a superfície lisa, o Cu ou voltam do Zn, onde O₂ + 2 H₂O + 4 e⁻ → 4 OH⁻ (aviso de escala molecular).

## Discussão (cartões de prever)
1. Por que a dobra fica azul e a haste rosa: o trabalho a frio deixa a região tensionada mais reativa (anódica).
2. Sem NaCl o meio resiste à corrente; sem ágar a convecção apaga os halos.
3. Aço riscado: o Zn protege (E° menor); o Sn acelera a corrosão do risco (E° maior; Atkins-FQ8 p. 950).

Questões prontas (3, com `porque`): `questoes/fq-corrosao-galvanica.json`.

## Pronto quando
Demonstração completa das 3 placas testada (cor de cada sítio prevista pelo modelo) · passos por toque e teclado · `npm run testar:curto` e build sem erro · página `estado: em-breve`.
