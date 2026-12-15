# Mapa de fontes: Analítica M4, Análise Qualitativa — Separação Sistemática de Cátions e Ânions (`analise-qualitativa`)

> Revisado em 2026-12-14 (revisor-de-docs).

Data: 13/12/2026 · Dados previstos: `src/data/analitica-qualitativa.json` (tudo `"revisao": "ia"`).
Fontes no acervo:
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 11 Seção 11C (p. 304–307: separação de íons pelo controle do agente precipitante) e Cap. 30 Seção 30A (p. 918–921: separações por precipitação em grupos analíticos — acidez, sulfetos, hidróxidos amoniacais e carbonatos); Apêndice 2 ($K_{ps}$, p. A-7) e Apêndice 4 ($K_f$, p. A-11).
- **CRC-84** (*CRC Handbook*, 84ª ed.): produtos de solubilidade $K_{sp}$ (p. 8-117 a 8-119) e $pK_a$ de $\text{H}_2\text{S}$, $\text{NH}_4^+$ e $\text{H}_2\text{CO}_3$ (p. 8-44).
- **Housecroft & Sharpe** (*Inorganic Chemistry*, 2ª ed., 2005) / **Miessler 5ª ed.**: reações descritivas e cores características de precipitados e complexos confirmatórios ($\text{[Ag(NH}_3)_2]^+$ incolor, $\text{PbCrO}_4$ amarelo, $\text{[Fe(SCN)]}^{2+}$ vermelho-sangue, $\text{[Cu(NH}_3)_4]^{2+}$ azul-intenso, chama de $\text{Na}^+/\text{K}^+/\text{Ca}^{2+}/\text{Ba}^{2+}$).
- Escopo curricular (só escopo, nunca citar): ementa de *Química Analítica Qualitativa*.

> **Aviso de fonte (revisor):** Skoog-Fund8 30A (p. 918–921, conferida) não traz o esquema dos 5 grupos nem a marcha de ânions; cenas 1, 2, 5 e 6 dependem de fonte de qualitativa ainda não localizada no acervo (`[PENDENTE_FONTE]`). Cenas 3 e 4 têm base em Skoog 11C (p. 304–307) e Recuadro 11.1.

## Tópicos por cena

| Cena | Tópico | Fonte, página impressa | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Marcha sistemática dos 5 grupos de cátions | Skoog-Fund8 Seção 30A p. 918–921; CRC-84 p. 8-117 | Cada reagente de grupo ($\text{HCl}$ diluído → $\text{H}_2\text{S}$/tioacetamida em pH 0,5 → tampão $\text{NH}_3/\text{NH}_4^+$ com $\text{S}^{2-}$ em pH 9 → $(\text{NH}_4)_2\text{CO}_3$ → solúveis) retira seletivamente uma classe de cátions por ordem crescente de $K_{ps}$. | Árvore dos 5 grupos com reagentes seletivos e $K_{ps}$ reais |
| 2 | Grupo I (cloretos insolúveis): $\text{Ag}^+$, $\text{Pb}^{2+}$ e $\text{Hg}_2^{2+}$ | Skoog-Fund8 Ap. 2 p. A-7; CRC-84 p. 8-117 | Água quente redissolve $\text{PbCl}_2$ ($S$ cresce com $T$); $\text{NH}_3$ aquosa dissolve $\text{AgCl}$ formando $\text{[Ag(NH}_3)_2]^+$ e desproporciona $\text{Hg}_2\text{Cl}_2$ em $\text{Hg(l)}$ preto + $\text{HgNH}_2\text{Cl(s)}$ branco. | $K_{ps}$ de $\text{AgCl}$, $\text{PbCl}_2$, $\text{Hg}_2\text{Cl}_2$ e $\beta_2$ de $\text{[Ag(NH}_3)_2]^+$ |
| 3 | O "botão de pH" dos sulfetos: Grupo II (meio ácido) × Grupo III (meio básico) | Skoog-Fund8 Seção 11C p. 305–307 ($[\text{H}_2\text{S}] = 0{,}1\text{ M}$ saturado) | Em $\text{pH } 0{,}5$, $[\text{S}^{2-}]$ livre é $\sim 10^{-20}\text{ M}$ (só sulfetos ultrainsolúveis como $\text{CuS}, \text{CdS}, \text{Bi}_2\text{S}_3$ precipitam); subir a $\text{pH } 9$ eleva $[\text{S}^{2-}]$ em $10^{17}$ vezes, precipitando $\text{ZnS}, \text{NiS}, \text{CoS}, \text{FeS}$ e hidróxidos $\text{Al(OH)}_3/\text{Cr(OH)}_3$. | $K_{a1}, K_{a2}$ do $\text{H}_2\text{S}$ e $K_{ps}$ dos sulfetos dos Grupos II e III |
| 4 | Redissolução seletiva por anfoterismo e complexação | Skoog-Fund8 p. 296–297 (anfoterismo) e Ap. 4 p. A-11 | Excesso de $\text{OH}^-$ separa $\text{Al(OH)}_3/\text{Zn(OH)}_2$ (viram $\text{[Al(OH)}_4]^-/\text{[Zn(OH)}_4]^{2-}$ solúveis) de $\text{Fe(OH)}_3$ insolúvel; $\text{NH}_3$ separa $\text{Cu}^{2+}/\text{Ni}^{2+}$ como aminocomplexos. | Constantes globais de hidroxo- e aminocomplexos |
| 5 | Grupos IV (alcalino-terrosos com $\text{CO}_3^{2-}$) e V (solúveis e ensaio de chama) | Skoog-Fund8 Seção 30A p. 920; NIST ASD (comprimentos de onda de emissão) | Tampão $\text{NH}_3/\text{NH}_4^+$ evita precipitar $\text{Mg(OH)}_2$ enquanto $(\text{NH}_4)_2\text{CO}_3$ separa $\text{BaCO}_3, \text{SrCO}_3, \text{CaCO}_3$; $\text{Na}^+, \text{K}^+, \text{NH}_4^+$ permanecem no sobrenadante. | $K_{ps}$ dos carbonatos + linhas de chama ($\text{Na } 589\text{ nm}$, $\text{K } 766/404\text{ nm}$, $\text{Ca } 622\text{ nm}$, $\text{Sr } 606\text{ nm}$, $\text{Ba } 524\text{ nm}$) |
| 6 | Identificação sistemática de ânions (voláteis, precipitação com $\text{Ba}^{2+}/\text{Ag}^+$ e redox) | CRC-84 p. 8-44 e 8-117; Housecroft 2ª ed. `[PENDENTE_FONTE: página]` | Ácido diluído revela $\text{CO}_3^{2-}/\text{SO}_3^{2-}/\text{S}^{2-}/\text{NO}_2^-$ por gás desprendido; $\text{BaCl}_2$ em meio neutro vs ácido distingue $\text{SO}_4^{2-}$ de $\text{PO}_4^{3-}$; $\text{AgNO}_3$ em $\text{HNO}_3$ distingue $\text{Cl}^-, \text{Br}^-, \text{I}^-$. | Matriz lógica de classificação de ânions |

## ⚠️ Decisões recomendadas para o Gabriel
1. **Geração segura de sulfeto na tela:** destacar na legenda e no `<EntendaMelhor>` que nos laboratórios modernos de ensino o $\text{H}_2\text{S}$ gasoso tóxico foi substituído pela hidrólise a quente da **tioacetamida** em escala semimicro (conecta diretamente com precipitação homogênea do Módulo 5!). **Recomendado.**
2. **Cores reais:** usar apenas cores documentadas nas fontes N1/N3 e sempre acompanhadas de rótulo textual ("precipitado amarelo de $\text{PbCrO}_4$", "solução azul-intensa de $\text{[Cu(NH}_3)_4]^{2+}$") para acessibilidade total a daltônicos. **Recomendado.**
