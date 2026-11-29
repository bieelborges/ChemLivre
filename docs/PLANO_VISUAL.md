# Plano: módulos "visual primeiro" (proposta de 28/11/2026, para o Gabriel aprovar)

> **Origem:** feedback do Gabriel sobre a onda A. *"A prioridade do site é a comunicação visual: diagramas, gráficos, representações, desenhos, fórmulas.
> Cada conceito deve estar associado a uma comunicação visual ou recurso interativo; o recurso âncora fica no topo; textos mais resumidos; os
> textos longos viram janelas de 'entenda melhor' ou termos de glossário clicáveis; conceitos de várias áreas redirecionam para o módulo específico."*
> Estado: **APROVADO pelo Gabriel em 28/11/2026** (com os ajustes da seção 11). Substitui a seção 2 de `docs/MODELO_DE_MODULO.md`. Ainda sem código: o piloto (módulo 1) vem depois do commit do ponto de partida.

## 1. Diagnóstico (medido)
| Módulo | Palavras de texto corrido | Recursos interativos | Figuras próprias |
|---|---|---|---|
| 2 VSEPR (modelo antigo) | ≈ 1.300 | 1 (Montador) + moléculas 3D | poucas |
| 1 Estrutura atômica | ≈ 4.100 | 2 (tabela, calculadora) | nenhuma |
| 3 Simetria | ≈ 3.300 | 2 | nenhuma |
| 4 TLV e TOM | ≈ 4.700 | 3 | nenhuma |

O texto saiu **mais longo** nos módulos novos, e é o contrário do que a plataforma promete. O erro foi de processo: o redator escreveu primeiro o
texto, e as figuras ficaram como "enfeite" de uma âncora só. A inversão: **a figura é a unidade do módulo; o texto é a legenda dela.**

## 2. O novo desenho de um módulo

```
┌─────────────────────────────────────────────────────────────┐
│ Título · resumo de 1 frase · aviso discreto de revisão      │
├─────────────────────────────────────────────────────────────┤
│  ★ RECURSO ÂNCORA, em tela cheia, no topo: "Comece mexendo"  │   (2 linhas de texto)
├─────────────────────────────────────────────────────────────┤
│  CENA 1 · título curto                                       │
│   [ FIGURA / RECURSO INTERATIVO ]        legenda de 1–2 linhas│
│   [ Entenda melhor ▸ ]   termos clicáveis: carga nuclear…     │
├─────────────────────────────────────────────────────────────┤
│  CENA 2 …  CENA N   (cada conceito = uma cena = uma figura)  │
├─────────────────────────────────────────────────────────────┤
│  Pratique (5 questões)  ·  Para ir além  ·  Referências      │
└─────────────────────────────────────────────────────────────┘
```

**Regras:**
1. **Um conceito, uma figura.** Se não há figura ou recurso para o conceito, ele não entra como cena (vira termo de glossário).
2. **Texto visível por cena: no máximo ~50 palavras.** O resto (o que o redator já escreveu, com fonte e página) vai para o **"Entenda melhor"**: uma janela
   arrastável, igual à legenda do espectrofotômetro (que você aprovou), aberta por um botão **na própria figura**. Assim o texto gerado **não se perde**.
3. **Âncora no topo**, com uma chamada curta ("Escolha uma propriedade e veja a tabela mudar"); as cenas abaixo explicam *por quê*.
4. **Termos clicáveis** no texto: `<Termo id="zef">carga nuclear efetiva</Termo>` abre um resumo curto (definição, mini-figura, fonte) e o link **"ver em contexto"**
   para o módulo e a cena onde o conceito é tratado a fundo (ex.: *orbital atômico* → módulo 1, cena "Orbitais"; também aparece no módulo 4).
5. **Fórmulas vivas:** toda fórmula com nome (Z_ef = Z − σ, ordem de ligação, χ de uma operação) é desenhada com cada símbolo clicável e **ligado à figura**
   (clicar em σ realça os elétrons que blindam).
6. Continuam valendo: fonte com página, estado de revisão, palavras próprias, teclado, versão leve, celular a 390 px.

## 3. Infraestrutura nova (uma vez, reaproveitada por todos os módulos)
| Peça | Para que serve | Observação |
|---|---|---|
| `Cena` | molde de uma cena: figura + legenda curta + botão "Entenda melhor" | usa a janela arrastável do equipamento |
| `EntendaMelhor` | janela com o texto longo, fonte e página | recebe o MDX já escrito |
| `Termo` + `src/data/conceitos.json` | glossário clicável **e** mapa de conceitos entre módulos | cada conceito: id, nome, definição curta, fonte, `modulo_principal`, `tambem_em[]` |
| Página `/conceitos` (gerada) | índice de todos os conceitos e onde cada um aparece | ajuda quem chega de outro módulo ou do buscador |
| Teste de integridade | todo `<Termo id>` existe; todo link de módulo/cena resolve; **toda cena tem figura**; texto por cena ≤ limite | falha o build |

## 4. Biblioteca visual (os "tijolos" de figura, dirigidos por dados)
Uma dúzia de modelos de figura cobre quase toda a trilha. Cada um é um componente com **dados do JSON** (fonte + página) e versão leve.
| Figura | Já existe? | Usada em |
|---|---|---|
| `DiagramaEnergia` (níveis e elétrons) | sim (módulo 4) | 1, 4, 6, 10, 11 |
| `DiagramaCaixas` (orbitais em caixas, Aufbau/Hund) | não | 1, 4, 10 |
| `AtomoComCarga` (núcleo, prótons, camadas, blindagem em "cortinas", barra de Z_ef) | não | 1 |
| `DistribuicaoRadial` (gráfico de penetração 2s × 2p, 3s × 3p × 3d) | não | 1, 15 |
| `Orbital3D` / formas de orbital | sim | 1, 4, 10, 15 |
| `FormulaViva` (fórmula com símbolos clicáveis ligados à figura) | não | todos |
| `GraficoSVG` (EI sucessivas, tendências, Frost, curvas) | não | 1, 7, 11, 12, 16 |
| `TabelaPeriodica` | sim (módulo 1) | 1, 8, 14, 15 |
| `OperacoesSimetria` + `Fluxograma` | sim (módulo 3) | 3, 9 |
| `TabelaDeCaracteres` interativa (clicar numa célula mostra **por que** é +1, −1 ou 0, com o vetor sendo transformado; ortogonalidade; x, y, z e propriedades) | não | 3, 11 |
| `Molecula3D` / `Cristal3D` / `Proteina3D` | parcial | 2, 6, 9, 16 |

## 5. Exemplo concreto: módulo 1 (Estrutura atômica) reescrito
| # | Cena (um conceito) | Figura/recurso | Termos clicáveis | "Entenda melhor" (texto atual, reaproveitado) |
|---|---|---|---|---|
| ★ | **Âncora: Tabela periódica viva** | tabela por propriedade (já existe) | — | tendências e raio (hoje no texto) |
| 1 | O átomo e a carga que ele sente | **AtomoComCarga**: núcleo (p⁺, n), elétrons, carga nuclear Z | carga nuclear, próton, elétron | partículas e Z |
| 2 | **Z_ef = Z − σ**, a fórmula | **FormulaViva** ligada ao átomo: clicar em σ realça os elétrons que blindam; barra de Z_ef | Z_ef, blindagem | regras de Slater, aproximações |
| 3 | Onde estão os elétrons: níveis e orbitais | **DiagramaEnergia** + **Orbital3D** (s, p, d) | orbital atômico, nível | n, l, mℓ |
| 4 | Penetração: por que 2s < 2p | **DistribuicaoRadial** (gráfico) | penetração | explicação do livro |
| 5 | Preenchendo: Aufbau, Hund e Pauli | **DiagramaCaixas** interativo | Aufbau, Hund, Pauli, spin | exceções Cr e Cu, cátions |
| 6 | Calculando a Z_ef (Slater) | **CalculadoraSlater** (já existe) | grupo de Slater | Clementi–Raimondi |
| 7 | Energia e estabilização | **GraficoSVG**: EI₁…EIₙ de um átomo (saltos entre camadas) + diagrama de energia de remover/receber um elétron | energia de ionização, afinidade, estabilização | AE, anomalias |
| 8 | Tendências e anomalias | tabela (âncora) + gráfico do período | raio, eletronegatividade | qual raio, Pauling × Allen |
→ texto visível ≈ 8 cenas × 50 palavras ≈ **400 palavras** (hoje ≈ 4.100); o restante entra nas janelas.

## 6. Exemplo concreto: módulo 3 (Simetria)
★ Âncora no topo: **Operações animadas + fluxograma** (já existe). Cenas: elemento × operação (animação) · as cinco operações (uma figura cada) · o fluxograma até o grupo ·
**tabela de caracteres viva**: clicar em B₁ × σ(xz) mostra o vetor x sendo refletido (daí o −1); modo **ortogonalidade** (dois irreps, soma dos produtos = 0 animada);
**x, y, z e propriedades** (que orbital/vibração pertence a que irrep) · simetria → propriedades (polaridade, quiralidade; só o que tem fonte). Texto visível ≈ 400 palavras (hoje ≈ 3.300).

## 7. Módulo 4: o mesmo molde
★ Âncora no topo: DiagramaOM. Cenas: TLV (hibridização, com figura por tipo) · combinação de orbitais atômicos (animação de sobreposição ligante × antiligante, nova) · ordem dos OM com e sem mistura s–p · ordem de ligação (fórmula viva) · O₂: TLV × TOM · heteronucleares · orbitais de grupo.

## 8. Mudança na equipe de agentes
- **`redator-de-modulo` → "roteirista de cenas"**: escreve o roteiro (cenas, legendas de ≤ 50 palavras, termos) e **move** o texto longo para os "Entenda melhor". Não cria cena sem figura.
- **Novo: `construtor-de-visuais`**: constrói as figuras da biblioteca (seção 4) e as cenas, a partir do roteiro; o `construtor-de-ancora` continua com a âncora e o modelo puro.
- **`bibliografo`**: acrescenta ao mapa de fontes o **conceito → página** (alimenta `conceitos.json`).
- **`revisor-de-fontes`**: confere também (a) toda cena tem figura, (b) a figura **ensina o conceito certo** (átomo de Bohr × orbitais: a figura do átomo precisa dizer "modelo esquemático"), (c) limite de palavras, (d) termos e links.
- Contrato por módulo ganha uma tabela **conceito → figura → dados → termos → "entenda melhor"**.

## 9. Ordem proposta e custo
1. **Piloto (módulo 1)**: infraestrutura (`Cena`, `EntendaMelhor`, `Termo`, `conceitos.json`, `/conceitos`, testes) + 5 figuras novas (`AtomoComCarga`, `FormulaViva`, `DiagramaCaixas`, `DistribuicaoRadial`, `GraficoSVG` da EI) + roteiro do módulo 1.
   Você aprova o piloto no navegador.
2. **Módulos 3 e 4** no molde aprovado, mais a `TabelaDeCaracteres` viva e a animação de sobreposição de orbitais.
3. **Ondas B a E** já nascem no formato novo, com a biblioteca crescendo só onde o módulo exige figura nova.
Custo real: é **bem maior** que escrever texto: cada figura é um componente testado. Por isso a biblioteca é reaproveitada, e a prioridade é a ordem acima.

## 10. Decisões que preciso de você
1. Aprova o **molde** (âncora no topo, cenas de ≤ 50 palavras, "Entenda melhor" arrastável, termos clicáveis)?
2. Aprova a **página `/conceitos`** (índice de conceitos e de onde cada um aparece)?
3. Começo pelo **piloto no módulo 1** (e só depois 3 e 4)?
4. **Commitar antes** a versão atual (texto primeiro) como ponto de partida? Assim nada do que foi gerado se perde, e o redesenho parte dela.

## 11. Ajustes aprovados junto com o plano (28/11/2026)
1. **Modelos:** agentes de **texto** (roteirista, questões, escriba) no modelo mais simples; **revisão** e **construção 3D/visual** no de maior raciocínio (`docs/AGENTES.md`, seção 7).
2. **Figuras:** conferir nas referências (`referencias/`: livros, artigos, slides) se o recurso visual faz sentido; imagens de banco livre quando houver; **sem gerar imagem por IA**; se preciso, **desenhar a partir de fórmulas**, com a skill `manim` (estilo 3Blue1Brown) para animações.
   ⚠️ **Direitos:** o acervo `referencias/` não pode ser publicado (regra crítica do `CLAUDE.md`). As figuras dele servem de **modelo** e são **redesenhadas**; só entra no site imagem livre (CC0, CC BY...) com crédito em `/creditos`. Se o Gabriel quiser publicar figura de livro, é preciso autorização do detentor dos direitos, caso a caso.
3. **Commit** da versão "texto primeiro" antes do redesenho (feito em 28/11/2026).

