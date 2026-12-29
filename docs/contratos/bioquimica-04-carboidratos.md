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

A conferir na construção: séries D e L e epímeros (Lehninger, p. 244–245; McMurry, cap. 25); preferência dos grupos equatoriais na β-glicose.

## Cenas
1. **Âncora: fechar o anel.** A D-glicose em cadeia aberta, desenhada com os seis carbonos. O aluno puxa o OH do C5 até o C1. O anel se fecha, e o lado por onde ele chega decide se o OH do C1 fica para baixo (α) ou para cima (β). Puxar de volta abre a cadeia. A mesma molécula passa de Fischer a Haworth e a cadeira num movimento contínuo, com os carbonos sempre da mesma cor.
2. **Trocar um OH troca o açúcar.** Projeção de Fischer: tocar num OH e girá-lo para o outro lado. C4 vira galactose, C2 vira manose, e o nome muda sozinho. Trocar todos os centros dá a L-glicose, com o espelho ao lado.
3. **A rotação que anda sozinha.** Polarímetro com α pura ou β pura. O aluno prevê a posição final girando o analisador; a leitura caminha até +52,6 vinda dos dois lados, e os anéis no tubo abrem e fecham. Pingar ácido acelera sem mudar o fim. A velocidade é ilustrativa, e a tela diz isso.
4. **Duas glicoses, uma água.** Arrastar uma glicose até a outra: a água sai e a ligação se forma. Conforme a ponta usada, nasce maltose α(1→4), celobiose β(1→4) ou, com frutose, sacarose. Um teste de Cu²⁺ que se verte mostra quem ainda tem um carbono anomérico livre.
5. **Hélice ou fio.** O aluno acrescenta unidades puxando a ponta da cadeia. Em α cada unidade gira 60° e a cadeia se enrola, com seis por volta; em β gira 180° e fica reta. Pingar iodo só pinta a hélice. Aproximar dois fios de celulose faz as ligações de hidrogênio prenderem um ao outro.
6. **Ramificar para gastar depressa.** Glicogênio e amilopectina crescendo: o aluno põe os pontos α(1→6) e vê quantas pontas livres sobram para a enzima cortar ao mesmo tempo.

## Modelo e contas de conferência
- `fracaoAlfa(rotacao)`: em +52,6 dá 0,363 de α e 0,637 de β (desprezando a forma aberta). K = 1,76 e ΔG° ≈ −1,40 kJ/mol de α para β a 298,15 K. O Lehninger arredonda para um terço e dois terços: mostrar os dois.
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
