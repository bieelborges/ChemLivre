# Contrato do módulo 4 (Bioquímica): carboidratos (`carboidratos-estereoquimica-e-polissacarideos`)

> Escrito em 29/12/2026. Um módulo por sessão. Mapa: `docs/fontes/trilha-bioquimica-mapa-mestre.md`.

## Por que este e não "função proteica e alosteria"
O plano punha hemoglobina, Hill, Bohr e BPG antes. Isso já está no módulo publicado `estrutura-proteinas` (cenas de cooperatividade e de Bohr/BPG) e na Bioinorgânica. Um módulo inteiro repetiria os dois.

## Como pedir (sessão nova, sem subagente)
> Construa o módulo 4 de Bioquímica seguindo `docs/contratos/bioquimica-04-carboidratos.md`. Testes e build só no fim; um commit.

**Arquivos:** `src/content/bioquimica/carboidratos-estereoquimica-e-polissacarideos.mdx` (`numero: 4`, `area: acidos`, `formato: visual`), `src/data/bioquimica-04-carboidratos.json`, `src/lib/bioquimica-04-carboidratos.ts` e `.test.ts`, `src/components/bioquimica-04-carboidratos/`, questões `carboidratos-01..05.json`.

**Vocabulário:** glicose, glicosídica, anômero, sacarose. O Lehninger e o McMurry do acervo são em espanhol e o OCR troca α e β por outros sinais: conferir cada α/β na página.

## Fontes conferidas em 29/12/2026
- McMurry, 7ª ed., p. 985–986: rotação específica da α-D-glicopiranose +112,2, da β +18,7, equilíbrio +52,6; fusão 146 °C e 148–155 °C; a mutarrotação passa pela cadeia aberta e é catalisada por ácido e por base. Frutose em água: 70 % β-piranose, 2 % α-piranose, 23 % β-furanose, 5 % α-furanose, 0,7 % aberta (p. 986).
- McMurry, p. 989: hemiacetal + álcool, em meio ácido, dá glicosídeo; não sofre mutarrotação em água neutra.
- McMurry, p. 999: lactose β(1→4), redutora; sacarose não redutora, liga os dois carbonos anoméricos; hidrólise leva a rotação de +66,5 a −22,0 (açúcar invertido).
- McMurry, p. 1000: celulose β(1→4); amido α(1→4); amilose cerca de 20 % da massa do amido.
- Lehninger, 7ª ed., p. 247–248: cerca de um terço α, dois terços β e muito pouco da forma aberta.
- Lehninger, p. 252: hidrólise em ácido, resistência à base; só a forma aberta é oxidada por Cu²⁺.
- Lehninger, p. 256: ramificações α(1→6) a cada 24–30 resíduos na amilopectina e a cada 8–12 no glicogênio.
- Lehninger, p. 257: celulose com 10 000 a 15 000 unidades, em β.
- Lehninger, p. 259: hélice da amilose com seis resíduos por volta, 60° entre vizinhos, cor azul com iodo; celulose com 180° entre vizinhos, cadeia reta.

- McMurry, p. 984: hemiacetal intramolecular do OH de C5 com C1; OH à direita em Fischer fica para baixo no anel. P. 985: 37,3 % de α e 62,6 % de β; na β-D-glicopiranose todos os substituintes são equatoriais, e ela é a mais estável das oito D-aldo-hexoses.
- Lehninger, p. 244: das 16 aldo-hexoses, oito são D e oito são L; a referência é o OH do carbono quiral mais distante do C=O (direita, D). P. 246: anômeros e carbono anomérico. P. 247: leitura de Haworth. Epímeros, com manose (C2) e galactose (C4): p. 245.

## Cenas
1. **Âncora: fechar o anel.** A D-glicose em cadeia aberta, desenhada com os seis carbonos. O aluno puxa o OH do C5 até o C1. O anel se fecha, e o lado por onde ele chega decide se o OH do C1 fica para baixo (α) ou para cima (β). Puxar de volta abre a cadeia. A mesma molécula passa de Fischer a Haworth e a cadeira num movimento contínuo, com os carbonos sempre da mesma cor.
2. **Trocar um OH troca o açúcar.** Projeção de Fischer: tocar num OH e girá-lo para o outro lado. C4 vira galactose, C2 vira manose, e o nome muda sozinho. Trocar todos os centros dá a L-glicose, com o espelho ao lado.
3. **A rotação que anda sozinha.** Polarímetro com α pura ou β pura. O aluno prevê a posição final girando o analisador; a leitura caminha até +52,6 vinda dos dois lados, e os anéis no tubo abrem e fecham. Pingar ácido acelera sem mudar o fim. A velocidade é ilustrativa, e a tela diz isso.
4. **Duas glicoses, uma água.** Arrastar uma glicose até a outra: a água sai e a ligação se forma. Conforme a ponta usada, nasce maltose α(1→4), celobiose β(1→4) ou, com frutose, sacarose. Um teste de Cu²⁺ que se verte mostra quem ainda tem um carbono anomérico livre.
5. **Hélice ou fio.** O aluno acrescenta unidades puxando a ponta da cadeia. Em α cada unidade gira 60° e a cadeia se enrola, com seis por volta; em β gira 180° e fica reta. Pingar iodo só pinta a hélice. Aproximar dois fios de celulose faz as ligações de hidrogênio prenderem um ao outro.
6. **Ramificar para gastar depressa.** Glicogênio e amilopectina crescendo: o aluno põe os pontos α(1→6) e vê quantas pontas livres sobram para a enzima cortar ao mesmo tempo.

## Modelo e contas de conferência
- `fracaoAlfa(rotacao)`: em +52,6 dá 0,363 de α e 0,637 de β (desprezando a forma aberta). K = 1,76 e ΔG° ≈ −1,40 kJ/mol de α para β a 298,15 K. O McMurry traz 37,3 % e 62,6 % (p. 985) e o Lehninger, um terço e dois terços: na tela, os do McMurry, e o popover explica que a conta pela rotação dá 36,3 %.
- `rotacao(t, inicio)`: chega a 52,6 partindo de 112,2 e de 18,7; a constante de velocidade é escolha didática (ou com fonte, se achar).
- `epimero(acucar, carbono)`: C2 → manose, C4 → galactose. Controle: C3 não pode dar galactose.
- `redutor(dissacarideo)`: maltose, celobiose e lactose sim; sacarose não.
- `geometriaCadeia(tipo, n)`: seis unidades α fecham 360°; duas β voltam à mesma orientação.
- `pontasNaoRedutoras(ramificacoes)` = ramificações + 1.

## Conceitos novos
`monossacarideo`, `carbono-anomerico`, `mutarrotacao`, `ligacao-glicosidica`, `epimero`, `acucar-redutor`. O termo `projecao-de-fischer` já existe: usar.

## Questões (5)
1. `arrastar`: marcar o carbono anomérico em três açúcares desenhados em posições diferentes.
2. `slider`: fração de α numa solução com rotação dada (número próprio).
3. `multipla`: por que a sacarose não reage no teste de Cu²⁺?
4. `multipla`: celulose e amilose têm a mesma glicose; por que só uma vira fibra?
5. `multipla`: uma solução de α pura e outra de β pura, no fim, são iguais?

## Erros comuns a tratar na tela
α e β não são D e L; a hidrólise do amido não é mutarrotação; anômero é um tipo particular de epímero; "não redutor" não quer dizer que não se oxida nunca.

## Ligações
Orgânica: módulo 2 (cadeira) e módulo 3 (centros quirais e polarímetro; reaproveitar a lógica, sem repetir a figura).

## Dados: `src/data/bioquimica-04-carboidratos.json`
- `acucares[]`: `id`, `nome`, `tipo`, `fischer` (lado do OH em cada centro, de cima para baixo), `serie`, `fonte`. D-glicose: direita, esquerda, direita, direita (C2 a C5).
- `rotacoes`: `alfa: 112.2`, `beta: 18.7`, `equilibrio: 52.6`, `fracao_alfa_pct: 37.3`, `fracao_beta_pct: 62.6`, `fonte`.
- `dissacarideos[]`: `nome`, `unidades`, `ligacao`, `redutor`, `fonte`.
- `polissacarideos[]`: `nome`, `ligacao`, `ramificacao_a_cada` (faixa), `giro_por_unidade_graus`, `fonte`.

## Figuras, uma a uma
Em todas: par de teclado para cada gesto (Tab até a peça, setas movem, Enter solta), `role="status"` com uma frase do que acabou de acontecer, e "Recomeçar" discreto como única ficha. Em 390 px a figura principal vem primeiro e o gráfico desce para baixo dela. Molde de gesto: `src/components/fisico-quimica-03-segunda-e-terceira-leis/CarnotMaquina.svelte`; regras de arrasto em `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.
1. **`FecharOAnel.svelte` (âncora).** Cadeia aberta com C1 a C6 numerados. *Gesto:* puxar o OH do C5 até o C1. A cadeia se curva; aproximar por uma face ou pela outra decide o lado do novo OH, e o texto diz α ou β. *Previsão:* antes de soltar, levar uma etiqueta "para cima" ou "para baixo" ao C1. *Limite:* o OH do C6 ou do C2 chega perto, mas volta, com a razão. *Vistas:* um giro da própria figura leva de Fischer a Haworth e a cadeira, sem trocar de tela. Reaproveitar a geometria de cadeira da Orgânica 2, se servir.
2. **`TrocarUmOH.svelte`.** Projeção de Fischer grande. Pegar um OH e passá-lo ao outro lado muda o nome. C2 → manose, C3 → alose, C4 → galactose, os quatro → L-glicose; outras combinações mostram o nome só se estiverem no JSON. Virar só o C5 não dá L-glicose: aparece a explicação (seria a L-idose).
3. **`RotacaoQueAnda.svelte`.** Tubo do polarímetro com anéis α e β que abrem e fecham, e um analisador que gira com o dedo. O aluno solta α ou β no tubo, prevê a parada girando o ponteiro e observa a leitura caminhar. Pingar ácido acelera. O gráfico só registra o rastro da leitura. Usar `rotacaoObservada` de `src/lib/organica-03-estereoquimica.ts` em vez de reescrever.
4. **`LigarDoisAcucares.svelte`.** Duas glicoses e uma frutose na mesa. Aproximar o C1 de uma do C4 da outra solta uma água. A forma do C1 no momento (α ou β) decide maltose ou celobiose. C1 com C2 da frutose dá sacarose. Verter o frasco de Cu²⁺: só muda de cor onde restou carbono anomérico livre, e a molécula abre naquele ponto. Verter ácido devolve os açúcares separados.
5. **`HeliceOuFio.svelte`.** Puxar a ponta da cadeia acrescenta unidades. Na α, cada uma gira 60° e nasce a hélice; na β, 180° e o fio fica reto. Arrastar o iodo para dentro da hélice faz aparecer o azul; no fio ele não se encaixa. Encostar dois fios prende as cadeias por ligações de hidrogênio. Desenho 2,5D em SVG; 3D só se sobrar tempo, no clique.
6. **`PontasLivres.svelte`.** Árvore de glicoses. O aluno prende um ramo α(1→6) onde quiser e a contagem de pontas sobe. Soltar as enzimas mostra todas trabalhando nas pontas ao mesmo tempo. Comparar amilose, amilopectina e glicogênio com o mesmo número de unidades.

## Convenções ditas na tela
C1 à direita e O do anel atrás à direita; linha grossa é o lado do leitor; na série D, α tem o OH anomérico para baixo e β, para cima; a seta (1→4) vai do carbono anomérico ao carbono do vizinho.

## Questões escritas (passar para o JSON com as dicas)
1. **`arrastar`.** Ligar o carbono ao papel, na β-D-glicopiranose: C1 → anomérico; C5 → cede o O que fecha o anel e define a série; C6 → fora do anel; C4 → lugar da ligação na maltose.
2. **`slider`.** "Uma solução só de α e β-D-glicopiranose tem rotação específica +65,5. Qual a porcentagem de α?" Resposta 50; tolerância 2; faixa 0 a 100. *Resolução:* (65,5 − 18,7)/(112,2 − 18,7) = 0,50. Ainda não chegou ao equilíbrio.
3. **`multipla`.** "Por que a sacarose não reduz Cu²⁺?"
   - ✔ Os dois carbonos anoméricos estão presos na ligação. *Porque:* sem hemiacetal, o anel não abre e não há aldeído.
   - Ela não tem grupos OH. *Porque não:* tem vários; o que falta é o OH anomérico.
   - A frutose é uma cetose e nunca reduz. *Porque não:* a frutose livre dá positivo, pois se converte em aldose no meio básico do teste (McMurry, p. 993).
   - A sacarose não se dissolve. *Porque não:* é muito solúvel em água.
4. **`multipla`.** "Amilose e celulose são feitas de D-glicose ligada em 1→4. Por que só a celulose forma fibras?"
   - ✔ A ligação β estica a cadeia, e fios retos se prendem lado a lado. *Porque:* vizinhas giradas de 180° formam ligações de hidrogênio entre cadeias.
   - A celulose é feita de L-glicose. *Porque não:* as duas têm a D.
   - A amilose não faz ligações de hidrogênio. *Porque não:* faz, e elas ajudam a manter a hélice.
   - A celulose é ramificada. *Porque não:* é linear; ramificados são amilopectina e glicogênio.
5. **`multipla`.** "Um frasco começa com α pura e outro com β pura, na mesma concentração, em água. Depois de muito tempo:"
   - ✔ Os dois têm a mesma rotação. *Porque:* a composição de equilíbrio não depende do ponto de partida.
   - Cada um guarda sua rotação. *Porque não:* o anel abre e fecha em água.
   - Os dois ficam sem rotação. *Porque não:* α e β são diastereoisômeros, não imagens no espelho; não se cancelam.
   - Os dois viram β pura. *Porque não:* a β é favorecida, mas resta cerca de um terço de α.

## Regras que valem para todas as cenas
- **Manipular a própria figura.** O aluno arrasta átomos, êmbolos, moléculas ou níveis. Nada de linha de botões nem de fichas dentro do SVG para escolher casos. Ficha só onde não existe gesto natural.
- **O gráfico nunca vem sozinho:** ele acompanha o objeto que está sendo mexido, com o ponto andando junto.
- **Prever antes de ver** com um gesto na figura (levar uma seta, soltar um marcador), sem campo de texto nem `<select>`.
- Teclado (setas e Enter), `descricao`, alvo de 44 px no celular, `prefers-reduced-motion`, claro e escuro, só cores dos tokens.
- Legenda de até 50 palavras; o resto em `EntendaMelhor` e `Termo`. Sem recurso repetido entre as cenas.
- Padrão visual: módulos da Inorgânica. Ler `docs/regras/UX_VISUAL.md` e `docs/regras/ESTILO_ILUSTRACAO.md` antes de desenhar.
- Dados com `fonte` e `"revisao": "ia"`; página com `estado: disponivel`.

## Pronto quando
- Testes do modelo reproduzem as contas de conferência, com um controle plantado (um caso errado que precisa falhar).
- Cada cena conferida no navegador em 1280 px e 390 px, nos dois temas, só pelo teclado e só pelo toque.
- 5 questões novas com `porque` em cada alternativa e dicas em passos; conceitos novos no glossário.
- `npm run testar:curto`, build e `git status` limpos; um commit local. A auditoria de UX fica para o fim do projeto.
