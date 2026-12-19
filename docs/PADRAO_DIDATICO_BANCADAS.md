# Padrão didático das bancadas (extraído da Bancada 1, [Co(acac)₃] + UV-Vis)

> Criado em 19/12/2026 a partir de `BancadaCoAcac.svelte`, `Bancada3D.svelte`, `bancada.svelte.ts`, `co-acac3-bancada.json`, `CONTRATO_BANCADA_3D.md` e `MOLDE_BANCADA.md`. A Bancada 1 é a que o Gabriel considera mais intuitiva e didática. **Este arquivo diz o porquê**; o `MOLDE_BANCADA.md` diz onde mexer no código e o `CONTRATO_BANCADA_3D.md` diz o que é inegociável.
> Ordem de leitura de uma bancada nova: este arquivo → briefing da bancada → `MOLDE_BANCADA.md`.

## 1. A ideia central

O visitante **aprende fazendo, na ordem do laboratório real, com o erro permitido e explicado**. Cada decisão abaixo serve a isso; se uma bancada nova não cumprir um item, ela não está pronta, mesmo com testes verdes.

## 2. O que torna a Bancada 1 intuitiva (e como repetir)

### 2.1. Quatro modos para quatro tipos de visitante
`Com tutorial` (seta no objeto da vez + dica curta) · `Sozinho` (objetivo na tela, "Pedir ajuda" e estrelas ★★★ pelas ajudas) · `Bancada livre` (tudo liberado, sem roteiro) · `Demonstração` (a bancada se executa com legenda narrada).
- **Repetir:** o mesmo motor serve aos quatro; o modo muda só quanto o sistema guia. Etapas têm *condição para avançar* lida do estado (`cumprida(id)`), nunca um botão "próximo".

### 2.2. O objeto é o controle
Girar o seletor, apertar 0% T, colocar a cubeta, abrir o aparelho. A janela de ações abre **colada ao objeto tocado** e nunca o cobre. Todo objeto tem a mesma lista em botões (teclado e leitor de tela).
- **Repetir:** cada ação da etapa tem um objeto na cena; se não tem, a etapa está mal desenhada. Sem formulário; slider só quando o aparelho real tem botão giratório.

### 2.3. O próximo passo é sempre visível
Em tutorial/demonstração o objeto da vez recebe uma **seta/destaque** (`proximo` derivado do estado) e uma **dica de uma linha** no alto da cena. A instrução completa fica fora da cena; dentro dela, só o necessário.
- **Repetir:** `proximo` é uma função pura do estado do motor (inclusive os passos intermediários: se a cubeta está fora, o destaque vai ao descarte ou ao frasco certo).

### 2.4. Segurança primeiro, curta e verificável
Lista de uma linha por reagente, ficha oficial (PubChem) ao toque, **confirmação como primeira etapa** (`segurancaOk`). Resíduos fecham o experimento como ação (arrastar para a bombona).

### 2.5. Metodologia como fluxograma, conta no popover
Caixas e setas (uma etapa por caixa, a atual destacada, fase colorida: Preparo · Síntese · Medição · Resultado). Texto de cada caixa em 1 linha; **a conta ou o porquê abre ao tocar** (`FormulaPopover`), e há "Suas contas" com os números **do próprio aluno** quando já existem.
- **Repetir:** nada de parágrafo de metodologia. Cada etapa tem `resumo` (≤ 1 linha) e `detalhe` (conta/porquê com fonte).

### 2.6. Quadros na parede, não texto no topo
Quatro quadros curtos (`curto` + `texto` completo ao tocar + `fonte`), cobrindo: (1) a reação/o método, (2) por que a cor/o sinal, (3) a lei ou equação central, (4) o aparelho. Também ficam como botões na lista de objetos.

### 2.7. O aparelho se abre ("Por dentro") e a lupa é do modelo
"Por dentro" mostra o **caminho** (luz, fase móvel, corrente) com legenda numerada na ordem de um livro; a **lupa molecular** fica presa ao objeto certo (a cubeta) e muda com o estado do modelo (concentração, A, cor), com aviso de escala. O visitante liga o botão do aparelho ao que acontece nas moléculas.

### 2.8. O erro ensina
Os erros são **ações possíveis**, não pegadinhas: não fazer o 0% T, trocar λ (desfaz os ajustes), esquecer o branco (A sobe ≈ 0,04), padrão fora de 0,1–1 (aviso de precisão). A mensagem é curta (`erro` / `aviso` / `certo`), diz **o que aconteceu e por quê**, com a fonte, e o dado continua coerente (a consequência aparece no gráfico).
- **Repetir:** mínimo de 4 erros por bancada, cada um com consequência visível **nos dados** e mensagem de 1–2 frases.

### 2.9. O número vem do modelo, não de uma tabela
Leitura = modelo químico (Beer–Lambert, cor pelo espectro CIE) + ruído do instrumento com semente fixa (`geradorAleatorio`). Por isso a cor do balão, a leitura, a curva e a lupa **concordam**. Modelo puro e testado em `src/lab/modelos/`; o motor só orquestra.

### 2.10. O resultado é comparado com a realidade
Ao fim: concentração pela curva × concentração verdadeira (erro %), e um "Na pesquisa real" com o rendimento do artigo. O visitante vê **quão bem mediu**.

### 2.11. Demonstração lenta, narrada, controlável
~6 s por etapa, legenda que explica **o que e por quê** (com os números reais), pausar / passo a passo / voltar, ritmo 0,5× / 1× / 2×, câmera acompanhando. Cada passo do roteiro tem `camera` e `legenda` no JSON (`demonstracao.passos`).

### 2.12. Discussão do experimento (previsão por toque)
Cartões de **metodologia** ("por que o branco com etanol e não ar?") e **teoria** ("por que é verde?"), cada um com 2–3 cenários tocáveis, `porque` por cenário, `explicacao` e, quando há, o **dado do aluno** ("sua inclinação foi…"). Sem digitar, sem nota.

### 2.13. Página enxuta e leve
3D só no clique (`import()`), pôster com botão "Entrar na bancada 3D", quadros também em botões, versão leve em `<details>`, caderno com CSV, curva em SVG. Estado `em-breve` até conferência.

## 3. Roteiro didático fixo de qualquer bancada (arco em 7 tempos)

1. **Gancho** (pôster/quadro 1): qual pergunta do mundo real o experimento responde (ex.: "esta água é dura?").
2. **Segurança** (confirmação).
3. **Previsão** (antes de agir): "que cor/valor você espera?" por toque, quando couber; a revelação vem no resultado.
4. **Fazer** na ordem real, com a seta guiando; cada etapa cumprida avança sozinha.
5. **Errar** (modo livre/sozinho): ao menos 4 erros possíveis, com consequência nos dados.
6. **Resultado × realidade**: valor medido × verdadeiro, erro %, "Na pesquisa real".
7. **Discussão**: 3 cartões de prever (2 metodologia + 1 teoria, ou o inverso) com o dado do aluno; resíduos já descartados.

## 4. Checklist de didática para aceitar uma bancada (além do `CONTRATO_BANCADA_3D.md` §5)

- [ ] Os 4 modos funcionam; o tutorial nunca deixa o visitante sem saber o próximo passo.
- [ ] Toda etapa tem objeto na cena + botão na lista + condição `cumprida`.
- [ ] O visitante consegue **terminar sem ler os briefings**: a dica de 1 linha basta.
- [ ] Nenhum parágrafo longo na tela; contas e porquês em popover/quadro.
- [ ] ≥ 4 erros com consequência nos dados e mensagem curta.
- [ ] Resultado comparado com o valor verdadeiro e com a literatura.
- [ ] Discussão com 3 cartões e o dado do aluno em pelo menos 2.
- [ ] "Por dentro" e lupa ligados ao estado do modelo.
- [ ] Demonstração completa testada (erro < 5%), legenda ≥ 6 s por passo.
- [ ] Celular: cena leve, janela de ações sem cobrir o objeto, rótulos sem sobreposição.

## 5. Armadilhas já vistas (não repetir)

- Tela de passo a passo com sliders e botões, sem sala 3D (bancadas 2–4 rejeitadas, `arquivo/bancadas-rejeitadas-2026-12-14/`).
- Campos de digitar na síntese (a Bancada 1 ainda tem `respMols`/`respTeorico` no motor, mas a tela os cumpre sozinha: **cálculo é popover, não formulário**).
- Parágrafos de metodologia, perguntas finais com alternativas escritas, rótulos sobrepostos, janela cobrindo o objeto, objeto atrás de outro, demonstração rápida demais.
- Dados sem fonte: usar `[PENDENTE_FONTE]`; nunca inventar. Peça sem medida de norma: proporção declarada na legenda.

## 6. Como o briefing de uma bancada nova deve ser

Curto como o da A-2 (≈ 50–120 linhas): **Como pedir** (1 parágrafo) · **Dados com fonte** (tabela) · **Passos (ações nos objetos)** · **Erros** · **Lupa/por dentro** · **Arco didático** (§3 aplicado: gancho, previsão, resultado × realidade) · **Discussão** · **Pronto quando**. Deduções longas ficam em `docs/fontes/` e `docs/contratos/`, não no briefing.
