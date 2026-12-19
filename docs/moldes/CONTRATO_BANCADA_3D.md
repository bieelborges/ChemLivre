# Contrato de bancada 3D (vale para toda bancada nova)

> Molde = a bancada 1 ([Co(acac)₃] + UV-Vis). Uma bancada **não** é um passo a passo com sliders e botões. Ela é uma **sala 3D com objetos reais que o aluno toca, move e usa**, com o aparelho aberto "por dentro" e uma lupa molecular dirigida pelo modelo. Este contrato corrige o erro das bancadas 2–4 (commits `4b20da9`, `08c7ac2`, `61eb09f`), que entregaram só a camada de lista de etapas. Origem da crítica: Gabriel, 14/12/2026, após abrir as páginas no navegador.

## 1. Anatomia da bancada 1 (o que repetir)

| Camada | Arquivo da bancada 1 | O que faz |
|---|---|---|
| Página | `src/pages/laboratorio/co-acac3.astro` | título, 4 "lousas" curtas com fonte, a ilha `client:visible`, nota de dados |
| Tela | `components/lab/bancada/BancadaCoAcac.svelte` | modos (tutorial, sozinho, livre, demonstração), balão do tutorial, **metodologia escrita passo a passo (texto)**, botão **"Entrar na bancada 3D"** (3D só carrega no clique), `<details>` "Versão leve" (fallback sem WebGL), caderno + CSV, gráfico, perguntas |
| **Cena 3D** | `components/lab/bancada/Bancada3D.svelte` + `src/lab/cena/*.ts` | sala, bancada, aparelho e vidraria **em escala** (normas ISO/catálogo); toque no objeto → barra de ações; lista de objetos (teclado e leitor de tela); seta no objeto da vez (tutorial); "Visão geral" / "Por dentro" (raio X); rótulos vivos; câmera focando |
| Motor | `src/lab/motor/bancada.svelte.ts` | estado, etapas com condição para avançar, modos, estrelas, `roteiroDemonstracao()` |
| Modelos | `src/lab/modelos/*.ts` + Vitest | química pura (Beer–Lambert, regressão, cor pelo espectro…) |
| Lupa | `Lupa.svelte` (montada **dentro** da cena, presa ao objeto) | partículas/fótons proporcionais ao estado do modelo, com aviso de escala (Avogadro) |
| Perguntas | `Perguntas.svelte` | **ações**: arrastar marcadores em gráficos feitos com os dados do aluno; sem caixa de texto, sem alternativas |
| Dados | `src/data/lab/<nome>-bancada.json` | dimensões do equipamento com norma, reagentes + PubChem, massas atômicas, resíduos |

## 2. Regras de interação (inegociáveis)

1. **O objeto é o controle.** Para pesar: tocar na balança e arrastar o frasco/espátula até a massa. Para aquecer: ligar a chapa e ver a temperatura subir. Para titular: girar a **torneira da bureta** (gota a gota, passo fino perto do ponto final). Nada de `<input type=range>` solto como interação principal; slider só dentro da barra de ações de um objeto, quando o aparelho real tem um botão giratório.
2. **Sem formulário**: nenhum campo de digitar, nenhum `<select>` para resposta. Cálculos viram "cadeias de fórmulas manipuláveis"; o aluno escolhe/deriva e o resultado sai sozinho.
3. **O erro acontece na bancada**: pesar a mais, esquecer o branco, contaminar a vidraria, passar do ponto final, esquecer de resfriar antes de filtrar. A consequência aparece (cor, rendimento, curva), com mensagem curta e dica em passos.
4. **Previsão antes do resultado** (o aluno prevê, depois vê), principalmente em fórmula, pH e rendimento.
5. **Tudo por teclado** (lista de objetos + barra de ações) e `aria-live`; `prefers-reduced-motion` respeitado; conferir no celular (cena leve: sem sombras, `pixelRatio ≤ 1,25`).
6. **3D só no clique** (`import()` dinâmico), com um fallback leve (como a bancada 1 tem) só se o WebGL falhar, escrito do zero.
7. **Rótulos vivos** sempre com unidade (`m = 0,4821 g`, `T = 78 °C`, `V = 12,40 mL`).
8. Segurança (fichas GHS por link PubChem) e **resíduos** são etapas obrigatórias; aqui também são ações: o aluno **arrasta cada frasco/resíduo para o recipiente certo** na bancada.
9. Equipamento **genérico** (sem marca) e **em escala**, com medida de norma/catálogo registrada em `src/data/lab/*.json` (campo `fonte`). Peça sem fonte → `[PENDENTE_FONTE]` e proporção aproximada declarada na legenda.
10. Dados provisórios: `[PENDENTE_FONTE]`, `"revisao": "ia"`. O site não cita a disciplina de origem do escopo.

## 3. Reaproveitamento (não reinventar)

- **Reaproveitar tal como está:** `src/lab/cena/base.ts` (texturas, vidro, materiais), `vidraria.ts` (béquer, balão, cubeta, estante), e a estrutura de `cena.ts` (renderer, sala, bancada, tween de câmera, `acharAlvo`, `destacar`, `focar`, rótulos CSS2D). **Generalizar** `cena.ts` (hoje acoplado ao espectrofotômetro) em uma fábrica que receba a lista de peças, em vez de copiar 450 linhas por bancada.
- **Ponto de partida de peças novas:** protótipo `testes/laboratorio-titulacao/js/cena.js` (bureta com escala, erlenmeyer, béquer, vidro PBR), apenas como partida; medidas vêm de norma/catálogo.
- **Manter** os modelos químicos já testados das bancadas 2–4 (`oxalato-sintese`, `permanganometria`, `formula-hidratacao`, `al-acac-*`, `cobre-carboxilato`) e os motores, ligando-os à cena.
- **Arquivadas, não reaproveitar:** as telas `BancadaOxalato`, `BancadaAlAcac3`, `BancadaCarboxilatosCobre` e suas páginas estão em `arquivo/bancadas-rejeitadas-2026-12-14/` (fora do site) como lembrete do erro. Nem a estrutura nem o layout delas valem; a tela nova segue o molde da bancada 1.

## 4. Peças 3D novas (compartilhadas; construir uma vez em `src/lab/cena/`)

`balanca.ts` (analítica, display vivo, porta, prato) · `chapa.ts` (chapa aquecedora/agitadora, termômetro, banho de gelo) · `bureta.ts` (bureta 25/50 mL com torneira e suporte universal, gotas) · `erlenmeyer.ts` · `funilBuchner.ts` (funil + kitassato + papel de filtro + bomba de vácuo simbólica) · `estufa.ts` (porta, prateleira, cadinhos) · `cadinho.ts` · `frascoReagente.ts` (rótulo GHS desenhado no estilo do protótipo) · `recipienteResiduo.ts` (3 bombonas rotuladas). Cada peça: medida e fonte em `src/data/lab/`.

## 5. Critérios de aceite (o coordenador confere antes de comitar)

1. Abrir a página no navegador e ver **a sala 3D** com os objetos da lista do briefing, em escala; tocar em **cada** objeto abre sua barra de ações.
2. O experimento inteiro é concluível **só tocando na cena** (e igualmente pela lista de objetos, por teclado).
3. Há ao menos **3 erros de bancada** com consequência visível e dica.
4. "Por dentro" mostra o interior do aparelho principal; a **lupa molecular** está presa ao objeto certo e muda com o estado do modelo.
5. Modo demonstração conclui sozinho (testado: erro < 5% onde houver curva ou rendimento).
6. Perguntas finais = ações em gráficos (sem texto, sem alternativas).
7. `npm run testar:curto`, `ASTRO_TELEMETRY_DISABLED=1 npm run build`, **captura de tela da cena em desktop e celular** (Playwright/skill `run`) anexada ao relatório do agente; UX audit estendido às páginas de laboratório.
8. Peso: cena em chunk separado (`import()`), meta ≤ 800 KB adicionais além do 3D já carregado.

## 6. Processo e paralelização

1. **Fase A0 (1 agente, primeiro):** generalizar `cena.ts` numa fábrica de cena (sala, bancada, câmera, toque, destaque, foco, rótulos) com a interface de "peça" (`grupo`, `alvos`, `atualizar`). A bancada 1 passa a usar a fábrica e continua igual (teste de regressão). Sem isso, os outros agentes colidem no mesmo arquivo.
2. **Fase A (em paralelo, 3 agentes, arquivos disjuntos):** (a) `balanca.ts` + `frascoReagente.ts` + `recipienteResiduo.ts`; (b) `chapa.ts` + `bureta.ts` + `erlenmeyer.ts`; (c) `funilBuchner.ts` + `estufa.ts` + `cadinho.ts` + `mufla.ts`. Cada um com medidas de norma/catálogo em JSON. **Gabriel confere a cena de demonstração.**
3. **Fase B (em paralelo, 3 agentes, uma bancada cada, arquivos disjuntos):** `cena<Nome>.ts` + `Bancada3D<Nome>.svelte` + `Bancada<Nome>.svelte` + perguntas + página, ligando os motores/modelos existentes. Só começa depois da Fase A aprovada.
4. Nenhum agente comita nem roda `build`; o coordenador confere a seção 5 e comita **um commit por fase/bancada**. Paralelismo só entre arquivos disjuntos; edição de `index.astro` e `LABORATORIO.md` fica com o coordenador.

## 7. Correções do Gabriel após a 1ª conferência no navegador (15/12/2026) — valem para toda bancada

1. **Organização da página:** a **bancada 3D fica no topo, como elemento principal**. As 4 "lousas" saem do topo e viram **quadros nas paredes da própria cena 3D** (tocar no quadro o amplia). **Segurança** e **metodologia** não podem ser texto corrido: a metodologia é um **fluxograma** (caixas e setas, uma etapa por caixa, a etapa atual destacada) e as **fórmulas/cálculos viram popovers** (tocar na etapa abre a conta). Segurança = lista curta (uma linha por reagente, ficha ao tocar).
2. **Modo demonstração:** devagar o bastante para o estudante acompanhar. Cada etapa fica no mínimo ~6 s (ritmo ajustável: 0,5× / 1× / 2×), com **legenda narrada** do que está acontecendo e por quê, botões **pausar / passo a passo / voltar**, e a câmera acompanhando o objeto da etapa.
3. **Câmera, janelas e etiquetas:** ao tocar num objeto, a câmera **enquadra aquele objeto** (nunca outro) e nada fica **atrás de outra peça**: se o objeto estiver escondido, a câmera sobe/gira até vê-lo (teste de oclusão por raycast) ou a peça da frente fica translúcida. A janela de ações **não cobre o objeto tocado** (posição colada ao lado, adaptada ao tamanho da tela). Etiquetas vivas **nunca se sobrepõem**: com mais de uma na mesma região, mostrar só a do objeto ativo/próximo e recolher as outras (anticolisão), e só aparecem os rótulos relevantes à etapa. Reorganizar a bancada para o experimento ter **uma zona por fase** (reagentes · reação · filtração/secagem · titulação · resíduos), sem peças no caminho da câmera da etapa.
4. **Perguntas finais:** as "Perguntas" interativas ficaram feias e saem. No lugar entram **"Discussão do experimento"**: cartões curtos e bonitos sobre a **metodologia** (por que cada passo, o que acontece se mudar) e a **teoria** (química por trás), cada um com a pergunta-guia, uma **previsão por toque** (escolher entre 2–3 cenários) e a explicação ao revelar, ligada ao dado do aluno quando houver. Sem texto digitado, sem prova.
