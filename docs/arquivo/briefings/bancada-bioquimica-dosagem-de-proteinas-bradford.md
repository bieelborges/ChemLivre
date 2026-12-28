# Bancada — Dosagem de proteínas por Bradford

**Trilha:** Bioquímica · **Rota:** `/laboratorio/dosagem-de-proteinas` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Dosagem de proteínas por Bradford", seguindo `docs/briefings/bancada-bioquimica-dosagem-de-proteinas-bradford.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize a bancada de ferro com fenantrolina: `cenaFerro.ts`, `espectrofotometro.ts`, `CurvaCalibracao` e `instrumento.ts`. Peças novas: micropipeta com ponteira e estante de cubetas. Modelo puro: `src/lab/modelos/bradford.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "O corante era castanho e ficou azul. Quanta proteína há no tubo?"
- Bradford, e não biureto: gasta pouca amostra e há um protocolo aberto com volumes completos. O biureto fica num quadro de comparação.
- Gesto principal: ajustar o volume girando a micropipeta e trocar a ponteira a cada amostra.
- A amostra pode ser o soro da bancada da caseína, para ligar as duas.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Faixa linear | ≈ 5–25 µg/mL; absorbância útil 0,2–0,8 | Georgia Tech, Bradford Assay: https://williams.chemistry.gatech.edu/course_Information/4581/techniques/bradford/bradford.html |
| Leitura | 595 nm, após 10–30 min à temperatura ambiente | mesma fonte |
| Padrão | BSA 0,5 mg/mL (50 µL de 2 mg/mL + 150 µL de água) | mesma fonte |
| Cubetas (1000 µL) | BSA 0, 10, 20, 30, 40, 50 µL; água 800 a 750 µL; reagente 200 µL | mesma fonte, Tabela 1 |
| Biureto | Cu²⁺ com ligações peptídicas, complexo violeta | Skoog-Fund8 (espanhol), p. 443 |
| Triptofano e tirosina em 280 nm; Lambert-Beer | comparação de métodos | Lehninger-7 (espanhol), p. 80 |

## Contas de conferência (o modelo tem de reproduzir)
- 10 µL de BSA 0,5 mg/mL em 1000 µL = 5 µg/mL; 50 µL = 25 µg/mL.
- Amostra: 50 µL em 1000 µL, então multiplicar por 20 o valor lido na curva.
- Acima de 25 µg/mL a curva entorta: o modelo precisa mostrar a saturação.

## Passos (ações nos objetos)
1. Diluir a BSA e montar as seis cubetas, girando a micropipeta.
2. Juntar o reagente, tampar, inverter e esperar 10 min (tempo acelerado).
3. Zerar com o branco em 595 nm e ler os padrões.
4. Ver a reta e os resíduos; ler a amostra.
5. Se cair fora da faixa, diluir e ler de novo.
6. Comparar com o valor verdadeiro; resíduo do corante ácido em bombona.

Quadros: o que o corante faz ao se ligar; branco e curva; Bradford × biureto × 280 nm; por que a BSA pode enganar.

## Erros simulados
Mesma ponteira para todas (arraste) · ler antes de 10 min · amostra fora da faixa e extrapolar · usar água pura como branco.

## Lupa e "por dentro"
Lupa na cubeta: o corante se prende à proteína e muda de cor. Mostrar a ligação de forma esquemática até haver fonte dos resíduos envolvidos.

## Discussão (cartões de prever)
1. A sua proteína liga menos corante que a BSA: o resultado sai alto ou baixo?
2. Absorbância 1,4: vale a leitura?
3. O detergente do tampão deixou o branco azul: e agora?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Artigo original (Bradford, 1976): formas do corante, seus máximos e os resíduos que se ligam.
- Inclinação da curva: valor simulado que respeite 0,2–0,8 na faixa, declarado como didático.
- Interferência de detergente (cartão 3), com fonte.

## Pronto quando
Demonstração testada, com a amostra a menos de 5 % do valor verdadeiro e erro visível fora da faixa · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
