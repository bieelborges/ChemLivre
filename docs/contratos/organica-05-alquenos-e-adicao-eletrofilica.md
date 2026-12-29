# Contrato do módulo 5 (Orgânica): alcenos e adição eletrofílica (`alquenos-e-adicao-eletrofilica`)

> Escrito em 29/12/2026. Um módulo por sessão. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`.

## Como pedir (sessão nova, sem subagente)
> Construa o módulo 5 de Orgânica seguindo `docs/contratos/organica-05-alquenos-e-adicao-eletrofilica.md`. Testes e build só no fim; um commit.

**Arquivos:** `src/content/organica/alquenos-e-adicao-eletrofilica.mdx` (`numero: 5`, `area: estrutura`, `formato: visual`), `src/data/organica-05-alquenos.json`, `src/lib/organica-05-alquenos.ts` e `.test.ts`, `src/components/organica-05-alquenos/`, questões `alquenos-e-adicao-eletrofilica-01..05.json`.

**Vocabulário:** na tela, "alcenos (ou alquenos)" na primeira vez e "alcenos" depois. O endereço fica como está no plano. O McMurry do acervo é em espanhol: "rearranjo", nunca "rearreglo"; "impedimento estérico".

## Fontes conferidas em 29/12/2026
McMurry, *Química Orgânica*, 7ª ed.:
- *cis*-2-buteno menos estável que o *trans* por 2,8 kJ/mol (equilíbrio) e 4 kJ/mol (calor de hidrogenação), e por que os dois números diferem: p. 186.
- Tabela 6.2, calores de hidrogenação em kJ/mol, p. 187: etileno −137; propeno −126; *cis*-2-buteno −120; *trans*-2-buteno −116; 2-metilpropeno −119; 2-metil-2-buteno −113; 2,3-dimetil-2-buteno −111. **Divergência no livro:** o texto atribui −126 ao 1-buteno e a tabela, ao propeno; usar a tabela.
- Markovnikov: p. 191–193 (exemplo: HCl e 1-etilciclopenteno dão 1-cloro-1-etilciclopentano, p. 193).
- Carbocátion plano, sp², p vazio; terciário > secundário > primário > metila: p. 195. Hammond: p. 197–199.
- Rearranjo de hidreto: 3-metil-1-buteno + HCl dá 2-cloro-3-metilbutano e 2-cloro-2-metilbutano, cerca de 50 % cada: p. 200. Migração de metila: 3,3-dimetil-1-buteno + HCl dá 2-cloro-3,3-dimetilbutano e 2-cloro-2,3-dimetilbutano: p. 201.
- Íon bromônio e *trans*-1,2-dibromociclopentano: p. 217. Haloidrina: p. 219–220.
- Oximercuração: 1-metilciclopenteno dá 1-metilciclopentanol, 92 %: p. 222.
- Hidroboração-oxidação: 1-metilciclopenteno dá *trans*-2-metilciclopentanol, 85 %, adição *sin*, um passo só, estado de transição de quatro centros: p. 224–225.

Hidrogenação, epoxidação, di-hidroxilação e ozonólise: faixa p. 229–238, **conferir na construção**. HBr com peróxidos fica para o módulo 6 (radicais): só o link.

## Cenas
1. **Âncora: onde o H⁺ entra?** Propeno e depois 2-metilpropeno desenhados grandes, com a nuvem π. O aluno arrasta o H⁺ até um dos dois carbonos. O carbocátion se forma no outro, fica plano e mostra o p vazio; a energia sobe no perfil ao lado. Soltar no carbono "errado" também funciona e mostra o caminho mais alto. Depois ele arrasta o Cl⁻. O produto principal aparece com a razão: estabilidade do cátion, não "H vai onde já há H".
2. **Qual alceno guarda mais energia?** Seis alcenos em alturas a ordenar arrastando; ao soltar, cada um cai até o alcano liberando o calor da Tabela 6.2. O aluno vê que substituir estabiliza.
3. **O grupo que pula.** Cátion secundário do 3-metil-1-buteno. O aluno puxa o H vizinho, com o par de elétrons, para o carbono positivo; a carga anda e o cátion vira terciário. Repetir com CH₃ no 3,3-dimetil-1-buteno. Puxar um grupo que levaria a um cátion pior faz ele voltar, com a explicação.
4. **Bromo: um lado fica fechado.** Ciclopenteno em perspectiva que gira com o dedo. Aproximar o Br₂ polariza a molécula e fecha o íon bromônio em uma face. O aluno arrasta o Br⁻: por cima ele é barrado, por baixo entra e o produto é *trans*. Trocar o Br⁻ por água leva à haloidrina.
5. **Mesma água, dois álcoois.** 1-metilciclopenteno com dois frascos: Hg(OAc)₂ depois NaBH₄, ou BH₃ depois H₂O₂/OH⁻. O aluno prevê a posição do OH tocando no carbono e a face girando o anel; depois verte o frasco e compara com 92 % e 85 %.
6. **Mapa de reações.** Um alceno no centro e caminhos ao redor (HX, H₂O/H⁺, Br₂, haloidrina, oximercuração, hidroboração, H₂). O aluno arrasta o alceno por um caminho e vê onde cada parte entra e em que face. Só entram os casos com página conferida.

## Modelo e contas de conferência
- `classeCarbocation(grafo, atomo)` → metila, primário, secundário, terciário (e alílico, se usado).
- `protonar(alceno)` → os dois cátions, com o preferido; `rearranjar(cation)` → melhora por migração 1,2 de H ou CH₃, ou `null`.
- `adicionar(alceno, reagente)` → produto, regioquímica e estereoquímica.
- Testes: os sete produtos citados acima; o terc-butila não rearranja; 2-metilpropeno + HCl dá só 2-cloro-2-metilpropano (p. 195); diferença *cis*/*trans* da Tabela 6.2 = 4 kJ/mol. Controle plantado: adição *sin* de Br₂ tem de falhar.

## Conceitos novos
`adicao-eletrofilica`, `regra-de-markovnikov`, `postulado-de-hammond`, `rearranjo-de-carbocation`, `ion-halonio-ciclico`, `hidroboracao-oxidacao`. Verificar antes se `carbocation` já existe com outro id (módulo 4).

## Questões (5, com moléculas que não estejam nas cenas)
1. `arrastar`: levar o H⁺ ao carbono certo do 2-metil-1-penteno.
2. `multipla`: quais dois cloretos se formam de 3-metil-1-penteno + HCl? A resposta tem o produto direto e o rearranjado (como no par de 50 % da p. 200); um distrator traz só o direto.
3. `multipla`: por que Br₂ e ciclo-hexeno dão só o *trans*?
4. `multipla`: qual sequência leva o 1-hexeno a 1-hexanol?
5. `arrastar`: ordenar três alcenos isômeros C₅H₁₀ pelo calor liberado na hidrogenação (explicar pela substituição, sem número inventado).

## Erros comuns a tratar na tela
Markovnikov não é "o H vai para o mais rico" por regra mágica; anti-Markovnikov não significa *anti*; o bromônio não é um carbocátion aberto; a hidroboração não passa por cátion, e por isso não rearranja.

## Ligações
Módulo 3 (faces e estereoisômeros), módulo 4 (carbocátion da SN1).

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
