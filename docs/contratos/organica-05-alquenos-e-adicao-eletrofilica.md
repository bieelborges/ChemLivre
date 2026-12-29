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

- Hidrogenação catalítica: H₂ e alceno presos à superfície do metal, os dois H entram pela mesma face (*sin*), p. 231; cetona, nitrila e anel aromático resistem nas condições usuais, p. 232.
- Peroxiácido dá epóxido, *sin*, uma etapa: p. 234. Epóxido em ácido aquoso dá *trans*-1,2-ciclo-hexanodiol, 86 %: p. 235.
- OsO₄ dá diol *cis* por um osmato cíclico; 1,2-dimetilciclopenteno, 87 %: p. 235. Muito tóxico e caro, por isso é usado em quantidade catalítica com NMO.
- Ozonólise com Zn/ácido: cada carbono da dupla vira C=O; isopropilideno-ciclo-hexano dá ciclo-hexanona e acetona, 84 %; 9-octadecenoato de metila dá dois aldeídos, 78 %: p. 237.

 HBr com peróxidos fica para o módulo 6 (radicais): só o link.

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
`adicao-eletrofilica`, `regra-de-markovnikov`, `postulado-de-hammond`, `rearranjo-de-carbocation`, `ion-halonio-ciclico`, `hidroboracao-oxidacao`. `carbocation` não existe no glossário (conferido em 29/12): criar também.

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

## Dados: `src/data/organica-05-alquenos.json`
- `calores_hidrogenacao[]`: `nome`, `substituicao` (0 a 4), `dH_kJ_mol`, `fonte`.
- `reacoes[]`: `id`, `reagentes` (em ordem), `regio` (`markovnikov`, `anti-markovnikov`, `sem`), `estereo` (`sin`, `anti`, `sem`), `intermediario`, `rearranja` (sim/não), `exemplo` com `rendimento_pct`, `fonte`.
- `moleculas[]`: átomos, ligações e posições 2D para o desenho, sem depender de busca na rede.

## Figuras, uma a uma
Em todas: par de teclado para cada gesto (Tab até a peça, setas movem, Enter solta), `role="status"` com uma frase do que acabou de acontecer, e "Recomeçar" discreto como única ficha. Em 390 px a figura principal vem primeiro e o gráfico desce para baixo dela. Molde de gesto: `src/components/fisico-quimica-03-segunda-e-terceira-leis/CarnotMaquina.svelte`; regras de arrasto em `docs/regras/MOLDE_PILOTO_MODULO_NOVO.md`.
1. **`OndeEntraOProton.svelte` (âncora).** Alceno grande, nuvem π desenhada acima e abaixo do plano, H⁺ solto. *Gesto:* levar o H⁺ até um carbono; perto dele, a nuvem se inclina na direção do próton e aparece a seta curva, que sai da ligação π. *Depois:* o outro carbono fica plano e mostra o p vazio; o ponto sobe no perfil de energia. *Segundo gesto:* levar o Cl⁻ ao p vazio, por cima ou por baixo. *Limite:* Cl⁻ antes do H⁺ não reage, e o texto explica que falta um centro positivo. *Previsão:* marcar o carbono do Cl antes de soltar o H⁺. As alturas são ordenadas pela estabilidade, sem número no eixo.
2. **`CalorDaHidrogenacao.svelte`.** Seis alcenos em prateleiras. O aluno arrasta para ordenar do mais ao menos estável; ao puxar a alavanca do catalisador, cada um desce até a linha do alcano e a queda mostra o valor da Tabela 6.2. Aviso no popover: a comparação direta só é rigorosa entre alcenos que dão o mesmo alcano (*cis* e *trans*-2-buteno).
3. **`RearranjoDoCation.svelte`.** Cátion com o p vazio visível. O aluno puxa um grupo vizinho com seu par de elétrons. Se o cátion novo for mais estável, o grupo gruda e a carga troca de lugar; se for menos, volta como mola. Dois casos: hidreto (3-metil-1-buteno) e metila (3,3-dimetil-1-buteno). No fim, os dois produtos aparecem lado a lado.
4. **`BromonioDuasFaces.svelte`.** Anel de ciclopenteno em perspectiva, girado pelo dedo. Aproximar o Br₂ alonga a ligação Br–Br até o íon fechar numa face. O Br⁻ arrastado para a face ocupada é repelido; pela oposta, abre o anel de três e o produto fica *trans*. Trocar o Br⁻ pela molécula de água dá a haloidrina. Em alceno assimétrico, a água entra no carbono mais substituído.
5. **`MesmaAguaDoisAlcoois.svelte`.** O mesmo 1-metilciclopenteno em dois béqueres. O aluno marca a previsão no anel, verte os frascos na ordem e vê o caminho: ponte de mercúrio de um lado; quatro centros (C, C, B, H) do outro. Verter fora de ordem não reage e o texto diz por quê. Sem instrução de laboratório: é um esquema da reação.
6. **`MapaDeReacoes.svelte`.** O alceno no centro, dez caminhos: os sete da cena 6, mais epóxido, diol com OsO₄ e ozonólise. Arrastar por um caminho faz os grupos entrarem na face certa. Tocar no produto abre a ficha com régio, estéreo, intermediário e página.

## Convenções ditas na tela
Seta curva sai do par de elétrons e aponta para onde ele vai; *sin* e *anti* descrevem como os grupos entram, *cis* e *trans* descrevem o produto; "Markovnikov" é lido pelo cátion mais estável.

## Questões escritas (passar para o JSON com as dicas)
1. **`arrastar`.** Em 2-metil-1-penteno + HBr, ligar: carbono que recebe H⁺ → CH₂ da ponta; carbono que recebe Br⁻ → o que tem a metila; intermediário → cátion terciário.
2. **`multipla`.** "Quais cloretos se formam em 3-metil-1-penteno + HCl?"
   - ✔ 2-cloro-3-metilpentano e 3-cloro-3-metilpentano. *Porque:* o cátion secundário pode ser capturado ou receber um hidreto vizinho e virar terciário.
   - Só 2-cloro-3-metilpentano. *Porque não:* ignora o rearranjo, que concorre com a captura.
   - Só 1-cloro-3-metilpentano. *Porque não:* exigiria um cátion primário, muito menos estável.
   - 1-cloro e 2-cloro-3-metilpentano, meio a meio. *Porque não:* os dois cátions possíveis não têm a mesma estabilidade.
3. **`multipla`.** "Por que Br₂ e ciclo-hexeno dão só o dibrometo *trans*?"
   - ✔ O bromônio fecha uma face e o Br⁻ entra pela outra. *Porque:* o ataque pelo lado oposto abre o anel de três.
   - O *cis* se forma e vira *trans*. *Porque não:* não há etapa que inverta o centro depois.
   - Um cátion aberto recebe Br⁻ de qualquer lado. *Porque não:* isso daria mistura de *cis* e *trans*.
   - Os dois bromos chegam juntos pela mesma face. *Porque não:* seria adição *sin* e daria *cis*.
4. **`multipla`.** "Como levar 1-hexeno a 1-hexanol?"
   - ✔ BH₃ e depois H₂O₂/OH⁻. *Porque:* o boro fica no carbono da ponta e é trocado por OH.
   - Hg(OAc)₂/H₂O e depois NaBH₄. *Porque não:* dá 2-hexanol, Markovnikov.
   - H₂O com ácido. *Porque não:* passa pelo cátion secundário e também leva o OH para dentro da cadeia.
   - OsO₄ e depois NaHSO₃. *Porque não:* põe dois OH e dá o 1,2-hexanodiol.
5. **`arrastar`.** Ordenar pelo calor liberado ao formar 2-metilbutano, do maior ao menor: 3-metil-1-buteno, 2-metil-1-buteno, 2-metil-2-buteno. *Porque:* os três dão o mesmo alcano, então libera mais quem é menos estável; a dupla tem um, dois e três grupos.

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
