# Bancada — Cromatografia em camada delgada na bancada do AAS

**Trilha:** Orgânica (complemento da síntese do AAS) · **Rota:** `/laboratorio/sintese-aas` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Cromatografia em camada delgada na bancada do AAS", seguindo `docs/briefings/complemento-bancada-aas-camada-delgada.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. **Não é bancada nova:** é uma etapa a mais em `cenaAas.ts` e `sintese-aas.svelte.ts`, entre o teste de FeCl₃ e o ponto de fusão, sem mudar as etapas que já existem. Peças novas em `pecasAas.ts`: placa de sílica, capilar, cuba com tampa e lâmpada UV de 254 nm. A cuba e a placa devem servir depois à extração ácido-base. Estenda `src/lab/modelos/sintese-aas.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "O FeCl₃ diz que há ácido salicílico. A placa mostra quanto sobrou e onde ele está."
- Três aplicações na mesma placa: ácido salicílico (padrão), AAS bruto e AAS recristalizado.
- Gesto principal: medir com a régua arrastável a distância da mancha e a da frente do solvente; o Rf se calcula.
- Fazer depois da conferência da bancada do AAS pelo Gabriel, para não mexer no que ele está revisando.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Rf | distância da mancha ÷ distância do eluente; depende de placa, eluente e quantidade | Apostila QMC5230 UFSC (2013), Exp. 4, p. 30–31 |
| Técnica | manchas a ≈ 1 cm da base; nível do eluente abaixo delas; cuba tampada | Apostila QMC5230 UFSC (2013), Exp. 4, p. 31 |
| Revelação | iodo (manchas amarelas ou castanhas) ou UV em placa com indicador | Apostila QMC5230 UFSC (2013), Exp. 4, p. 30; LibreTexts: https://chem.libretexts.org/Ancillary_Materials/Laboratory_Experiments/Wet_Lab_Experiments/Organic_Chemistry_Labs/Experiments/4%3A_Thin_Layer_Chromatography_(Experiment) |
| Cromatografia planar | fundamentos e detecção | Skoog-Inst5 (PDF p. 340–341; impressa = 2 × PDF − 6 ou − 5) |
| Eluente e Rf de AAS e ácido salicílico | `[PENDENTE_FONTE]` | — |

## Contas de conferência (o modelo tem de reproduzir)
- Rf sempre entre 0 e 1; mesma substância, mesmo Rf na mesma placa.
- A mancha de ácido salicílico no bruto deve ser proporcional à fração hidrolisada que o modelo do AAS já calcula.

## Passos (ações nos objetos)
1. Riscar a linha de base a lápis e marcar três pontos.
2. Tocar o capilar em cada ponto, com manchas pequenas.
3. Pôr a placa na cuba, tampar e ver o solvente subir.
4. Tirar antes de chegar ao topo e marcar a frente na hora.
5. Acender o UV, contornar as manchas e medir os Rf.
6. Comparar as colunas e decidir se a recristalização funcionou; eluente na bombona orgânica.

Quadros: o que é Rf; sílica × eluente; como ler uma placa; o que a CCD vê e o FeCl₃ não.

## Erros simulados
Linha de base mergulhada no eluente (amostra se dissolve na cuba) · mancha grande demais (rastro) · riscar com caneta (a tinta corre) · esquecer de marcar a frente (Rf impossível).

## Lupa e "por dentro"
Lupa na placa: moléculas alternando entre a superfície com Si–OH e o eluente; a que se prende mais anda menos.

## Discussão (cartões de prever)
1. O ácido salicílico tem –OH fenólico livre: isso basta para prever quem sobe mais?
2. Só uma mancha garante que o produto é puro?
3. O que muda no Rf com um eluente mais polar?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Eluente e os dois Rf, medidos na mesma placa, em fonte aberta. Sem isso, mostrar as manchas sem número e dizer que o valor é ilustrativo.
- A ordem das manchas também precisa de fonte: não deduzir só pela polaridade.
- A apostila é fonte interna: no site, citar só dados de livro ou URL pública e nunca a disciplina.

## Pronto quando
Etapa nova testada, com os testes antigos da bancada do AAS ainda passando e a segunda mancha sumindo no recristalizado · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
