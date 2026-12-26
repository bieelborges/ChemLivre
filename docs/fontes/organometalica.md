# Mapa de fontes: módulo 14, Bloco d e organometálica (14a `bloco-d-e-organometalica`, 14b `catalise-organometalica`)

Data: 13/12/2026 · Dados: `src/data/organometalica.json` (tudo `"revisao": "ia"`) · Contrato: `docs/arquivo/contratos/bloco-d-e-organometalica.md`.
Conversões: **Miessler 5ª ed. (pt-BR): impressa = PDF − 15** (conferido: PDF 488 mostra "473"; PDF 565 "550"). **Housecroft 2ª ed.: impressa = PDF − 37** (PDF 840 traz "803"). Cotton & Wilkinson: não usado (sem página impressa conferida).
Conferido **na imagem da página** (PDF renderizado): Tab. 13.1 (p. 473–474), Ex. 13.2 (p. 474), lista dos 5 hexacarbonilas (p. 480), Tab. 13.2 e Fig. 13.14 (p. 481), Tab. 13.3 (p. 485), Fig. 13.18 e 13.19 (p. 486), Fig. 13.8 (p. 475), Fig. 13.28 (p. 496), Tab. 13.4 (p. 497), Tab. 13.9 (p. 512), Tab. 13.11 (p. 516), Fig. 14.17 (p. 546), 14.18 (p. 547), 14.20 (p. 550), 14.21 (p. 551), 14.22 (p. 552), 14.24 (p. 555) e Tab. 14.7 (p. 559). **Só texto (OCR)**: Tab. 13.10, Fig. 13.16, 14.36 (p. 560), 14.30 a 14.35, 14.1, reforma a vapor e deslocamento água–gás (p. 560–561), 15.2.

## Resposta à decisão 2 (método de contagem)
**O Miessler NÃO privilegia nenhum dos dois.** Texto da p. 474: a escolha é "uma questão de preferência individual"; o método A (par doador, iônico) inclui o estado de oxidação formal, o B (ligante neutro) não e "pode ser mais simples" para ligantes π estendidos; "é melhor selecionar um método e usá-lo de forma constante". Na Tab. 13.1 o A vem primeiro (p. 473). O CLC da 13.7 (p. 510–513) conta com ligantes neutros (CE = m + 2l + x), isto é, equivale ao B, mas é apresentado como outra "ferramenta de documentação", não como o método preferido. **Proposta:** mostrar os dois lado a lado, sem destaque, e usar o A nas etapas dos ciclos (é ele que dá o estado de oxidação). Ver decisão 1 abaixo.

## 14a: 18 elétrons e ligantes (cenas propostas)

| Cena | Tópico | Fonte (página impressa) | Ideia (palavras próprias) | Dado |
|---|---|---|---|---|
| 1 (âncora) | Regra dos 18 e contagem (A e B) | Miessler p. 472–474 (13.3.1, Tab. 13.1, Ex. 13.1 e 13.2) | Metal mais ligantes devem completar 18 elétrons de valência; dois bookkeepings dão o mesmo total, um com estado de oxidação (íons), outro com ligantes neutros. | `ligantes`, `complexos`, `convencao` |
| 1 | M–M conta 1 e⁻ por metal; carga do complexo | Miessler p. 473 | Cada ligação simples M–M soma 1; ânion soma, cátion subtrai (no método B). | `Mn2CO10`, `Co2CO8` |
| 2 | Por que 18 (OM do Cr(CO)6) | Miessler p. 475–476 (13.3.2, Fig. 13.8) | 12 e⁻ σ + 6 e⁻ t2g ocupam OM ligantes; mais elétron vai a eg* (antiligante), menos esvazia t2g (ligante pela retrodoação). | `complexos.CrCO6` |
| 2 | Exceções octaédricas (12, 17, 19, 20, 22 e⁻) | Miessler p. 476 (Fig. 13.9), 482 (V(CO)6), 497 (Tab. 13.4) | Ligante só doador σ fraco ou doador π altera a ocupação de eg*/t2g; V(CO)6 não dimeriza. | `[Zn(en)3]2+`, `TiF6`, `VCO6`, `Cp2Co`, `Cp2Ni` |
| 3 | Quadrado-plano d⁸ com 16 e⁻ | Miessler p. 477–478 (13.3.3, Fig. 13.10, 13.11) | O orbital dx²−y² é fortemente antiligante, então 16 e⁻ é a configuração estável; aceita 1 ou 2 ligantes axiais e vai a 18. | `Wilkinson`, `Vaska` |
| 4 | CO: σ-doação e π-retrodoação | Miessler p. 478–479 (13.4.1, Fig. 13.12, 13.13) | HOMO do CO (σ, no C) doa; π* vazios recebem do metal; o efeito é sinérgico. | — |
| 5 | ν(CO) e carga/ambiente | Miessler p. 479–480 (hexacarbonilas), 516 (Tab. 13.11), 481 (Tab. 13.2, pontes) | Mais densidade no metal, mais retrodoação, menor ν(CO); ponte baixa mais ν que terminal. | `nu_CO` |
| 5 | Efeito dos outros ligantes | Miessler p. 516 (Tab. 13.11) | PF3 aceita mais e doa menos; PMe3 o oposto; o ν(CO) cai nessa ordem. | `nu_CO.fosfinas_em_Mo` |
| 6 | Hapticidade, Cp, metalocenos | Miessler p. 470–471 (η, μ), 474 (Tab. 13.1), 497 (Tab. 13.4) | η^n conta os átomos ligados; Cp doa 5 (B) ou 6 (A); 19 e⁻ e 20 e⁻ alongam M–C. | `metalocenos` |
| 7 (acréscimo) | OM do ferroceno | Miessler p. 494–497 (Fig. 13.27, 13.28, 13.29) | Cp2 fornece grupos de 0, 1 e 2 nodos; os d do Fe(II) ficam entre ligantes e antiligantes; 18 e⁻. | `ferroceno_OM` |
| cartão | NO linear × angular | Miessler p. 485–486 (13.4.2, Fig. 13.18, 13.19) | Linear = NO⁺ (A: 2) = 3 e⁻ no B; angular = NO⁻ (A: 2) = 1 e⁻ no B; a faixa de ν(NO) se sobrepõe. | `ligantes NO_lin/NO_ang`, `nu_CO.NO`, `CpNiNO`, `IrNOang` |
| cartão | Método CLC (L, X, Z) | Miessler p. 510–513 (13.7, Fig. 13.52 e 13.53, Tab. 13.8 e 13.9) | Cada ligante vira L, X ou Z e o complexo fica [MLlXxZz]; Cp2Fe e Fe(CO)2(PMe3)2(CH3)Br são da mesma classe. | `classes_CLC` |
| cartão | Hidreto e H2 | Miessler p. 487–488 (13.4.3, Fig. 13.20) | H⁻ (2 e⁻ no A, 1 no B); H2 coordenado alonga H–H (82 a 90 pm contra 74,14). | `nu_CO.outros_efeitos_de_ligacao` |
| cartão | σ M–C do grupo principal | Miessler p. 469 (Grignard, 13.1), 502–503 (13.6.1, Tab. 13.5) | Alquilas de Mg, Li, Zn: ligação σ M–C, com caráter iônico em metais muito eletropositivos; contam como CH3⁻ (A) ou CH3· (B). | só texto |
| Entenda melhor | Clusters e isolobal | Miessler p. 569–576 (15.2, Fig. 15.2, Tab. 15.3 e 15.4), 577–579 (15.3, M–M) | Fragmentos isolobais têm orbitais de fronteira parecidos em número, simetria, energia e forma. | só localizado (não lido a fundo) |
| — | Química descritiva do bloco d | **Adiada (decisão 3)**: o Miessler não tem capítulo nem tabela de estados de oxidação da série 3d com dados prontos para uso | — | nada criado |

## 14b: reações e ciclos catalíticos

| Cena | Tópico | Fonte (página impressa) | Ideia | Dado |
|---|---|---|---|---|
| 1 | Tipos de etapa: AO, ER, dissociação, coordenação | Miessler p. 531 (14.1.1), 535 (14.1.2, tabela), 537 (14.1.3) | AO soma 2 ao NC, ao EO e à CE; ER subtrai 2 nas três; coordenação e dissociação mexem em NC e CE, não no EO. | `tipos_de_etapa` |
| 1 | Inserção 1,2, migração de alquila, eliminação β | Miessler p. 540–544 (14.2.1, 14.2.2, 14.2.4, Fig. 14.12 a 14.15) | O CO "inserido" é, em geral, a alquila que migra para um CO cis; a β-eliminação é o inverso da inserção 1,2 e exige H em β e sítio vago. | idem |
| 2 (âncora) | Wilkinson | Miessler p. 552–553 (14.3.5, Fig. 14.22, Tab. 14.5) | A PPh3 sai, o alceno entra, insere 1,2 (lenta) e o alcano sai por ER; fosfinas volumosas dão seletividade. | `ciclos.wilkinson_Rh` |
| 3 | Monsanto | Miessler p. 550–551 (14.3.3, Fig. 14.20) | AO do CH3I (lenta) → migração da alquila → coordena CO → ER do CH3COI; HI regenerado. | `ciclos.monsanto_Rh` |
| 4 | Hidroformilação | Miessler p. 546–549 (14.3.2, Fig. 14.18, 14.19) | Intermediários alternam 18 e 16 e⁻; Co (HCo(CO)3) e Rh (HRh(CO)(PPh3)2, Fig. 14.19, p. 549, não lido). | `ciclos.hidroformilacao_Co` |
| EM | Wacker | Miessler p. 551–552 (14.3.4, Fig. 14.21) | Pd(II) ativa o etileno; H2O ataca; sai CH3CHO e Pd(0); CuCl2 reoxida. | `ciclos.wacker_Pd` |
| EM | Deuteração do benzeno | Miessler p. 545–546 (Fig. 14.17) | Sequência de ER e AO de H2, D2 e C–H. | `ciclos.deuteracao_Ta` |
| 5 | Metátese (Chauvin) | Miessler p. 554–558 (14.3.6, Fig. 14.24 a 14.35) | Carbeno + alceno → metalociclobutano → novo alceno e novo carbeno; Schrock (Mo) e Grubbs (Ru). | `ciclos.metatese_Chauvin` |
| acréscimo | Ziegler–Natta | Miessler p. 559–560 (14.4.1, Fig. 14.36); Housecroft p. 802–803 (Fig. 26.12) | Etileno insere na ligação Ti–alquila (Cossee–Arlman); alternativa via metalociclobutano. | `ciclos.ziegler_natta_Cossee` |
| acréscimo | Catálise heterogênea e processos | Miessler p. 559 (Tab. 14.7), 560–561, 282 (Haber–Bosch); Housecroft p. 803–807 | Só cartões. | `catalise_heterogenea` |

## Dados numéricos (resumo; tudo no JSON, com `fonte` e página)
- **Contagens (18 complexos)**: o livro mostra os **dois métodos passo a passo** em 6 (Cp(CO)2FeCl, ClMn(CO)5, Cp2Fe, [Re(CO)5(PF3)]⁺, [Ti(CO)6]²⁻, Mn2(CO)10); dá só o total em 10; **calculados aqui** (marcados): Co2(CO)8, CpNi(NO), [IrCl(NO)(CO)(PPh3)2]⁺. O modelo deve recalcular os totais e o estado de oxidação a partir da Tab. 13.1 (já conferi por script: todos fecham).
- **ν(CO)**: CO livre 2143 e d = 112,8 pm; 5 hexacarbonilas (1748 a 2204); Tab. 13.2 (faixas por modo); Tab. 13.3 (CO/CS/CSe/CTe); Tab. 13.11 (Mo/fosfinas); Fe2(CO)9 (1829 ponte; 2082 e 2019 terminal); dímeros CpMo; ν(N–O) linear e angular.
- **Ciclos**: hidroformilação e Monsanto trazem as caixas 16e⁻/18e⁻ **no livro**; Wilkinson, Wacker, deuteração parcial (as 5 caixas existem; a última linha não) e metátese/Z–N **não**: NC, EO e CE foram **calculados** e estão marcados (`CE_no_esquema: false`). Metátese e Z–N: sem números (livro não dá).
- Convenção do NC no ciclo do Ta (Cp = 3 sítios, p. 512): declarada no JSON.

## Figuras de referência (só modelo; o construtor redesenha)
| Conceito | Onde | Por que funciona |
|---|---|---|
| Contagem nos dois métodos | Miessler p. 473–474 (Tab. 13.1; Ex. 13.2, duas colunas lado a lado com total 18 e⁻) | Mostra o mesmo complexo nos dois bookkeepings numa tabela só, com a linha da carga explicada; ótimo para o `ContadorDe18`. |
| Por que 18 | Miessler p. 475 (Fig. 13.8, OM do Cr(CO)6) | Formas dos orbitais t2g e eg* ao lado do diagrama, com as setas de elétrons; liga a regra ao desenho do orbital. |
| Exceções (12, 18, 22 e⁻) | Miessler p. 476 (Fig. 13.9) | Barra de energia com a faixa "mín. 12", "t2g não ligante" e "eg* fracamente antiligante": o intervalo permitido de elétrons visível de uma vez. |
| Quadrado-plano 16 e⁻ | Miessler p. 477 (Fig. 13.11) | Diagrama com o orbital antiligante dx²−y² no topo, por isso o 17º e 18º e⁻ não entram. |
| Retrodoação | Miessler p. 479 (Fig. 13.13) | Três painéis (doação σ, aceitação π, soma) com os lóbulos desenhados; o efeito sinérgico fica evidente. |
| ν(CO) por modo de ponte | Miessler p. 481 (Fig. 13.14 e Tab. 13.2) | Orbitais da ponte ao lado do Fe2(CO)9 com ν(CO) marcado para a ponte e para o terminal. |
| NO linear × angular | Miessler p. 486 (Fig. 13.19) | Caixa de 3 linhas (ângulo, ν(NO), contagem A e B) para as duas geometrias lado a lado. |
| OM do ferroceno | Miessler p. 495–497 (Fig. 13.27 a 13.29; Fig. 13.28 vista) | Linhas tracejadas ligam orbitais do metal, grupos de Cp (0, 1 e 2 nodos) e os OM; caixa destaca os 5 OM de caráter d. |
| Classes CLC | Miessler p. 511 (Fig. 13.52 e 13.53) | Cada ligante classificado (L, X) sob o desenho; conversão de carga passo a passo. |
| Ciclo catalítico (lista vertical) | Miessler p. 547 (Fig. 14.18), 546 (Fig. 14.17), 552 (Fig. 14.22) | Colunas fixas: passo numerado, espécie, tipo de reação, caixa 16e⁻/18e⁻; leitura de cima para baixo e seta de retorno. |
| Ciclo catalítico (circular) | Miessler p. 550 (Fig. 14.20, lado direito) | Mesmo ciclo em círculo com os reagentes entrando por fora (CH3I, CO) e o produto saindo; mostra o "ciclo fechando". |
| Metátese | Miessler p. 555 (Fig. 14.24c) | As três propostas lado a lado, com o metalociclobutano em perspectiva no mecanismo aceito. |
Banco livre: **não procurado** (todas as figuras serão redesenhadas a partir das fórmulas e dos dados; nenhuma imagem pronta é necessária).

## Conceito → página (alimenta `conceitos.json`)
regra dos 18 elétrons → Miessler 472; método do par doador / ligante neutro → 472–474; hapticidade (η) e μ → 470–471; retrodoação (σ-doação/π-aceitação do CO) → 478–479; ν(CO) → 479–480, 514–516; hidreto e H2 → 487; sistemas π, etileno → 491; alila → 492; metaloceno → 497; ferroceno → 469–470 (história), 494–497 (OM); carbeno → 505; carbino → 507; método CLC (L, X, Z) → 510; adição oxidativa → 535; eliminação redutiva → 537; inserção/migração → 540; eliminação β → 544; ciclo catalítico → 545; hidroformilação → 546; Monsanto → 550; Wacker → 551; catalisador de Wilkinson → 552; metátese → 554; Ziegler–Natta → 559; catálise heterogênea → 559; isolobal → 569; ligação metal–metal → 577; ângulo de cone → 533 (Tab. 14.1).

## ⚠️ Decisões para o Gabriel
1. **Destaque do método**: como o livro não escolhe, sugiro **sem destaque** na contagem e o A (iônico) nas etapas dos ciclos (precisa do EO). Alternativa: destacar o B (neutro) por ser mais curto para η-ligantes e por coincidir com o CLC. Dizer na tela que o livro deixa a escolha ao leitor.
2. **Contagens "calculadas aqui"** (Co2(CO)8, CpNi(NO), [IrCl(NO)(CO)(PPh3)2]⁺): o livro não dá o total; as fórmulas do NO foram lidas dos desenhos da Fig. 13.18. Manter como exemplos ou tirar?
3. **Ciclos sem caixas de elétrons no livro (Wilkinson, Wacker)**: aceitar os valores calculados (marcados na tela como "calculado") ou mostrar só o que o livro desenha?
4. **Wacker passo 4**: o livro diz que é mais complexo que o esquema; no 14b sugiro mostrar só até o passo 3 e tratar o 4 como "detalhe", sem NC/CE.
5. **Wilkinson**: a figura só numera 1 a 5; o retorno com "+H2" volta ao passo 3 (a espécie de 14 e⁻ RhCl(PPh3)2 faz AO e entra no passo 3). Mostrar assim?
6. **Química descritiva do bloco d**: adiada; o Miessler não tem dados prontos (decisão 3 do Gabriel).

## Pendências
- `[PENDENTE_FONTE]`: **síntese do metanol, hidrocraqueamento, isomerização, biodiesel** (ementa): nem Miessler nem Housecroft 2ª ed. trazem; Cotton & Wilkinson não consultado. Cartão Haber–Bosch tem fonte (Miessler p. 282; Housecroft p. 804–805).
- Fig. 14.19 (hidroformilação com Rh, p. 549), Fig. 14.36 (Ziegler–Natta, p. 560), Fig. 14.30 e 14.32 (catalisadores e mecanismo de Grubbs) e Tab. 14.1 (ângulos de cone, p. 533) foram só localizados; não entraram no JSON.
- Cap. 15.2 (isolobal), 15.3 (M–M): só páginas, ideia não lida.
- Reforma a vapor e deslocamento água–gás: lidos no OCR, não conferidos na imagem.
- O NC dos ciclos é contagem de ligantes (η-ligantes: ver nota do ciclo do Ta); o livro não rotula NC nos ciclos.

## Linhas sugeridas para `docs/regras/REFERENCIAS.md`
| Fonte | Uso | Onde |
|---|---|---|
| Miessler, Fischer e Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 13 (p. 467–520), 14 (p. 531–565), 15.2–15.3 (p. 569–579) e cap. 8 (p. 282, Haber–Bosch) | Regra dos 18, ligantes, ν(CO), ciclos catalíticos | `src/data/organometalica.json`, módulos 14a e 14b |
| Housecroft e Sharpe, *Inorganic Chemistry*, 2ª ed., Pearson, 2005, p. 802–807 (cap. 26) | Ziegler–Natta, Fischer–Tropsch, Haber, zeólitas (só cartões) | `src/data/organometalica.json` (`catalise_heterogenea`) |
| F. A. Cotton, *Inorg. Chem.*, 1964, 3, 702 (via Miessler p. 516) | ν(CO) em fac-Mo(CO)3L3 | `nu_CO.fosfinas_em_Mo` |
| Mutoh et al., *Organometallics*, 2010, 29, 519 (via Miessler p. 485) | CO/CS/CSe/CTe em Ru | `nu_CO.CO_CS_CSe_CTe` |
