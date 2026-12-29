# Bancada — Cromatografia de aminoácidos em papel com ninidrina

**Trilha:** Bioquímica · **Rota:** `/laboratorio/cromatografia-aminoacidos` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Cromatografia de aminoácidos em papel com ninidrina", seguindo `docs/briefings/bancada-bioquimica-cromatografia-de-aminoacidos.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize a cuba, o capilar e a régua de Rf do complemento de camada delgada do AAS (se ele ainda não existir, criar aqui essas peças, prontas para servir às duas), `chapa.ts` e `frascoReagente.ts`. Peças novas: folha de papel enrolada em cilindro, borrifador e secador. Modelo puro: `src/lab/modelos/cromatografia-papel.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Seis manchas invisíveis no papel. Uma delas é um desconhecido: qual?"
- Cinco padrões e um desconhecido na mesma folha: a identificação é por comparação, não por tabela.
- Amostras e eluente trocados em relação ao roteiro da Skyline, porque só este eluente tem Rf publicado: n-butanol, ácido acético e água (40:10:50). Os cinco padrões foram escolhidos por ficarem bem separados.
- Desafio extra: glicina e serina quase coincidem neste eluente e se separam em piridina com água (80:20).
- Gesto principal: enrolar a folha sem encostar as bordas e tirá-la quando a frente chegar à linha.
- A revelação é o clímax: as manchas aparecem ao aquecer.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Roteiro e solução das amostras | aminoácidos a 1 % e um desconhecido | LibreTexts, Skyline College, Chemistry 410, 14.1 (CC BY-SA): https://chem.libretexts.org/Courses/Skyline_College/Chemistry_410%3A_Chemistry_for_Health_Sciences_Laboratory_Manual/14%3A_Paper_Chromatography_of_Amino_Acids/14.01%3A_Paper_Chromatography_of_Amino_Acids_Lab_Procedure |
| Folha | linha de base a 1,5 cm; pontos a cada 1,5 cm; linha de chegada a 2,0 cm do topo | mesma fonte |
| Revelador | ninidrina 0,2 % borrifada | mesma fonte |
| Rf em n-butanol, ácido acético e água (40:10:50) | lisina 0,28; glicina 0,37; alanina 0,45; tirosina 0,57; leucina 0,79 (serina 0,36) | Giri e Rao, J. Indian Inst. Sci. 35 (1953), p. 345, tabela I: https://journal.iisc.ac.in/index.php/iisc/article/download/4040/4108 |
| Rf em piridina e água (80:20) | glicina 0,44; serina 0,51 | mesma tabela |
| Variação dos Rf | ± 10 % | Rao e Giri, parte III da mesma série: https://journal.iisc.ac.in/index.php/iisc/article/download/3996/4049 |
| Rf | distância da mancha ÷ distância do eluente | mesma fonte |
| Cor da ninidrina | de rosa a púrpura com aminoácidos | Skoog-Inst5 (PDF p. 341) |
| pKa e pI das amostras | ver tabela | CRC-84 PDF p. 1180 (7-1) |

## Contas de conferência (o modelo tem de reproduzir)
- Rf entre 0 e 1; o desconhecido tem de cair sobre um dos padrões, com ruído pequeno.
- Frente a 10,0 cm: manchas a 2,8; 3,7; 4,5; 5,7 e 7,9 cm. O ruído vale para a folha inteira, não para cada mancha, senão a comparação falha.
- Os valores foram medidos em papel circular; a folha da bancada é ascendente, e o Rf pode ser outro. Dizer na tela que são guia de posição, como os próprios autores avisam.

## Passos (ações nos objetos)
1. Com luvas, riscar as linhas a lápis e marcar seis pontos.
2. Aplicar cada amostra duas vezes, em manchas pequenas.
3. Enrolar, grampear sem encostar as bordas e pôr na cuba tampada, na capela.
4. Tirar quando o solvente chegar à linha; secar.
5. Borrifar a ninidrina e aquecer: as manchas surgem.
6. Medir os Rf e identificar o desconhecido; eluente na bombona própria.

Quadros: partição entre papel e eluente; carga do aminoácido em meio ácido; a reação da ninidrina; por que comparar na mesma folha.

## Erros simulados
Dedo sem luva no papel (impressões digitais roxas) · base mergulhada no eluente · bordas encostadas (frente torta) · não aquecer (nada aparece).

## Lupa e "por dentro"
Lupa no papel: água presa à celulose e eluente passando; o aminoácido divide o tempo entre os dois.

## Discussão (cartões de prever)
1. Glicina e serina têm quase o mesmo Rf: como separar? (trocar o eluente: 0,44 e 0,51 em piridina com água)
2. Por que a digital aparece roxa?
3. Por que a leucina anda bem mais que a lisina?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Mecanismo e produto da ninidrina, com livro e página.
- Página impressa do Skoog para a cor.

## Pronto quando
Demonstração testada, com o desconhecido identificado e os quatro erros com efeito visível na folha · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
