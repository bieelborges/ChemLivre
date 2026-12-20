# Roteiros e textos prontos

> Rascunhos para o Gabriel revisar. Química conferida com o módulo do site (Miessler, Fischer e Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014). Links com UTM: `https://chemlivre.com.br/inorganica/campo-cristalino-e-campo-ligante?utm_source=instagram`.

## 1. Carrossel — "Spin alto ou spin baixo?" (peça pronta em `pecas/carrossel-campo-cristalino/`)
| Slide | Texto na imagem |
|---|---|
| 1 | Etiqueta "Inorgânica · Campo cristalino". **Spin alto ou spin baixo?** Quem decide não é decoreba. É uma comparação entre duas energias. (print do recurso) |
| 2 | **Cinco orbitais d, dois níveis.** No íon livre, os cinco têm a mesma energia. Com seis ligantes num octaedro, dois sobem (e_g) e três descem (t₂g). A distância é Δo. (print do diagrama) |
| 3 | **Cada elétron novo faz uma escolha.** subir para e_g → custa Δo · emparelhar em t₂g → custa P. P é a energia de emparelhamento. |
| 4 | **A regra.** Δo > P → spin baixo · Δo < P → spin alto. Muda os elétrons desemparelhados e o magnetismo. Fonte: p. 363–366. |
| 5 | **Agora a exceção.** [Co(H₂O)₆]³⁺ tem Δo < P e é de spin baixo. A comparação é aproximada; a medida magnética decide. Fonte: p. 365. |
| 6 | **Teste você mesmo.** Escolha o íon, coloque os elétrons um a um, veja diagrama, EECC e momento magnético. (print) |
| 7 | **Química de nível superior, de graça e visual.** 18 módulos de Inorgânica + laboratório com 4 bancadas. chemlivre.com.br · Salve para revisar antes da prova. |

**Legenda:**
> Spin alto ou spin baixo? A resposta cabe numa comparação: o que custa mais, subir o elétron para e_g (Δo) ou emparelhá-lo em t₂g (P)?
>
> E tem exceção: o [Co(H₂O)₆]³⁺ quebra a regra, e quem decide é a medida magnética.
>
> No Chem Livre você monta a configuração elétron a elétron e vê o diagrama mudar. Link na bio.
>
> Fonte: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., p. 356 e 363–366.
> #químicainorgânica #química #campocristalino #graduação #químicasuperior

## 2. Reel / Short — "Por que cada molécula tem a forma que tem?" (peça pronta em `pecas/short-vsepr/short-vsepr.mp4`, 20 s)
| Tempo | Tela | Voz (opcional) / texto |
|---|---|---|
| 0–1 s | Título no topo + 2 pares | "Por que cada molécula tem a forma que tem?" |
| 0–4 s | 2 pares se afastam | "Dois pares de elétrons: linear, 180°." |
| 4–8 s | 3 pares | "Três: trigonal plana, 120°." |
| 8–12 s | 4 pares | "Quatro: tetraédrica, 109,5°." |
| 12–16 s | 5 pares | "Cinco: bipirâmide trigonal." |
| 16–20 s | 6 pares | "Seis: octaedro. Os pares se repelem e se afastam o máximo possível. Teste no Chem Livre." |
**Legenda:** "VSEPR em 20 segundos: os pares de elétrons do átomo central se afastam o máximo possível. Toque em 'Soltar' no site e veja acontecer. Fonte: Miessler, 5ª ed., p. 51–67. chemlivre.com.br" · Áudio: música sem letra da biblioteca do app ou voz do Gabriel.
**Próximo short da série:** "Pares isolados fecham ângulos" (CH₄ → NH₃ → H₂O no mesmo recurso; conferir os ângulos e a fonte na página antes).

## 3. Thread do X — lançamento (bolha DEV + educação)
1. Sou professor de Química e passei os últimos meses aprendendo a programar para construir uma coisa: um site de Química de nível superior, gratuito, aberto e visual. Ele se chama Chem Livre. 🧵 [vídeo: short VSEPR]
2. O problema: livro de Inorgânica é ótimo, mas estático. Orbital, simetria e geometria são coisas espaciais. A ideia foi: cada conceito vira uma figura que você mexe.
3. Exemplo: no VSEPR você escolhe de 2 a 6 pares de elétrons, toca em "Soltar" e vê os pares se afastarem até a geometria de equilíbrio. [GIF]
4. No campo cristalino você coloca elétron por elétron nos orbitais d e o site compara Δo com a energia de emparelhamento. Spin alto ou baixo aparece na sua frente. [print]
5. Tem também um laboratório virtual: sintetizar o [Co(acac)₃], montar a curva de calibração no espectrofotômetro e discutir cada etapa. [print]
6. Stack para os curiosos: Astro + Svelte 5, KaTeX com mhchem para as fórmulas, 3Dmol.js e Three.js para o 3D (carregados só no clique), Vitest para testar os modelos químicos.
7. Regras que eu mesmo me impus: todo número tem fonte (livro, edição, página), nada de formulário para responder (você monta, arrasta, prevê) e tudo funciona por teclado.
8. Hoje estão no ar os 18 módulos de Inorgânica e 4 bancadas. Outras trilhas estão em construção. O código é aberto: github.com/bieelborges/ChemLivre
9. Se você estuda ou ensina Química, testa e me diz o que quebrou: chemlivre.com.br. Se você é dev, críticas ao código são muito bem-vindas.

## 4. Artigo do X — "Um professor de Química aprendendo a programar com um site de verdade"
**Estrutura (≈ 900 palavras):** (1) por que livro não basta para conceitos espaciais; (2) a regra "uma figura por conceito" e por que não uso formulários; (3) uma figura por dentro: como o recurso de campo cristalino decide spin alto/baixo (com o caso do Co³⁺ e o erro de tradução apontado no módulo — dizer que é a tradução, sem atacar a editora); (4) fonte em todo número e um teste que reprova dado sem fonte (`revisao.test.ts`); (5) desempenho: 3D só no clique, versão 2D leve; (6) o que deu errado e o que aprendi; (7) convite para revisar e contribuir.
**Abertura sugerida:** "Eu sabia explicar campo cristalino no quadro. Não sabia fazer um botão funcionar. Este texto é sobre o caminho entre as duas coisas."

## 5. Vídeo longo do YouTube — "Teoria do campo cristalino sem decoreba: spin alto, spin baixo e a exceção do cobalto" (≈ 10 min)
| Tempo | Bloco | Conteúdo e tela |
|---|---|---|
| 0:00 | Gancho | "Por que dois complexos de ferro com o mesmo número de elétrons d têm magnetismos diferentes?" Tela: recurso com Fe²⁺. |
| 0:30 | Promessa | "Até o fim você prevê spin alto ou baixo e sabe quando a regra falha." |
| 1:00 | Orbitais d no octaedro | Diagrama do site: barycentro, t₂g −0,4 Δo, e_g +0,6 Δo (Miessler p. 356). |
| 3:00 | Δo × P | Encher d⁴ a d⁷ ao vivo no recurso, nos dois cenários. |
| 5:00 | EECC e momento só de spin | μ = √(n(n+2)) μB (p. 352); calcular um exemplo na tela. |
| 7:00 | A exceção do [Co(H₂O)₆]³⁺ | p. 365; e o aviso sobre a tradução da p. 365 (como o módulo explica). |
| 8:30 | Série espectroquímica e cor | ponte para o módulo de espectroscopia (só mostrar, sem números sem fonte). |
| 9:30 | Fechamento | resumo em 3 frases; "teste no site, link na descrição"; pedir correções. |
**Descrição:** 1ª linha com link UTM do módulo; capítulos; fonte completa; "Chem Livre é gratuito e aberto". **Miniatura:** fundo `--fundo`, título serifado "Spin alto ou baixo?" + diagrama t₂g/e_g, etiqueta cobalto. (Pode ser feita com `canva:canva-thumbnail-maker` depois de conectar o Canva.)

## 6. Stories (semana 2)
1. Enquete: "[Fe(H₂O)₆]²⁺: spin alto ou baixo?" → 2. resposta com print do recurso + "por quê" em uma linha (conferir no módulo antes) → 3. caixinha "que conceito de Inorgânica você nunca entendeu?" → 4. link para o módulo.

## 7. LinkedIn — lançamento
> Sou licenciado em Química pela UFSC e professor. Nos últimos meses aprendi a programar para construir o Chem Livre: um site gratuito e aberto de Química de nível superior, em que cada conceito é uma figura que se manipula.
>
> Hoje estão no ar 18 módulos de Química Inorgânica e um laboratório virtual com 4 bancadas. Todo número do site traz livro, edição e página.
>
> Se você ensina ou estuda Química, eu agradeço se puder testar e apontar erros. Se você trabalha com desenvolvimento, o código está no GitHub.
>
> chemlivre.com.br

## 8. Reel — Bancada 1 [Co(acac)₃] (peça pronta em `pecas/reel-bancada-coacac/reel-bancada-coacac.mp4`, 64 s, sem áudio)
Gravação do modo **Demonstração** da bancada 3D (17 passos, acelerada 2×) + quadro final com CTA. Scripts: `gravar-reel-bancada.mjs` e `montar-reel-bancada.mjs`.
**Legenda:**
> Sintetizar o [Co(acac)₃], preparar os padrões, zerar o espectrofotômetro com o branco e montar a curva de calibração, tudo no navegador. 🧪
>
> No laboratório virtual do Chem Livre você faz com tutorial, sozinho ou assiste à demonstração com a legenda de cada passo.
>
> Síntese: Bauer e Drinkard, J. Am. Chem. Soc. 1960, 82, 5031–5032. Link na bio.
> #químicainorgânica #laboratório #espectrofotometria #química
**Versão curta (TikTok/Shorts ≤ 60 s):** cortar o quadro final para 1,5 s ou acelerar 2,2×.
