# Molde de bancada 3D (Al(acac)₃ = I-1; A-2 = titulação)

> **Leia também:** `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (o que torna a Bancada 1 intuitiva e didática; vale para toda bancada nova).

> Lido em 19/12/2026 de `cenaAlAcac.ts`, `al-acac.svelte.ts`, `BancadaAlAcac.svelte`, `Bancada3DAlAcac.svelte` e dos pares da A-2. Regras de conteúdo: `docs/moldes/CONTRATO_BANCADA_3D.md`.

## 1. Arquivos e papel (camadas: dados → modelo → motor → cena → telas → página)

| Camada | Arquivo (Al(acac)₃) | Papel |
|---|---|---|
| Dados | `src/data/lab/al-acac3-bancada.json` | Única fonte de números, textos, quadros, discussão, cena (`simulacao`, `cena`, `quadros`, `discussao`, `residuos`, `reagentes_seguranca`). Tudo com `revisao: "ia"` e fonte. |
| Dados comuns | `src/data/lab/pecas-{balanca-frascos,chapa-bureta,filtracao-estufa}.json` | Medidas das peças compartilhadas. Não editar por bancada. |
| Modelo (puro) | `src/lab/modelos/al-acac-{sintese,equilibrio,comparacao}.ts` + `instrumento.ts`, `sintese.ts` | Química em funções puras, sem Svelte, com Vitest. |
| Motor | `src/lab/motor/al-acac.svelte.ts` | Classe `BancadaAlAcac` ($state): etapas, regras, erros, nota, roteiro da demonstração. Não conhece Three.js. |
| Peças específicas | `src/lab/cena/pecasAlAcac.ts` (`phmetro`, `pia`) e `pecasAlAcacLogica.ts` (`alturaNoBequer`, `corDoLiquido`, `fluxoBureta`, `particulasPrecipitado`) | Peças e funções puras usadas pela cena. |
| Peças comuns | `src/lab/cena/{balanca,bureta,chapa,erlenmeyer,estufa,funilBuchner,frascoReagente,recipienteResiduo,vidraria,quadroParede}.ts` | Cada uma devolve `{ grupo, alvos, ...setters, destruir }`. |
| Fábrica | `src/lab/cena/fabrica.ts` (`criarFabricaDeCena`) e `base.ts` | Renderer, luzes, bancada, câmera/visões, toque, rótulos, anticolisão, foco. |
| Cena | `src/lab/cena/cenaAlAcac.ts` | Posiciona as peças, anima, gestos (torneira, arrastar resíduo). Só desenha. |
| Tela 3D | `src/components/lab/bancada/Bancada3DAlAcac.svelte` | Liga motor ↔ cena: monta o `EstadoCena`, barra de ações por objeto, janela, câmera, demonstração. |
| Lupa | `LupaAlAcac.svelte` | Visão molecular em SVG, montada em `cena.ancoraLupa`. |
| Tela-mãe | `BancadaAlAcac.svelte` | Modos, 3D sob demanda (`import()` ao clicar), segurança, fluxograma, caderno/CSV, curva, discussão, quadro ampliado. |
| Componentes comuns | `FluxogramaMetodo`, `ListaSeguranca`, `DiscussaoExperimento`, `QuadroAmpliado`, `ReprodutorDemonstracao`, `FormulaPopover`, `CurvaCalibracao` | Genéricos; ver entradas abaixo. |
| Página | `src/pages/laboratorio/al-acac3.astro` | Título, `<Bancada… client:visible />`, `AvisoRevisao`, legenda dos dados. Cartão em `laboratorio/index.astro`. |

## 2. O que cada peça recebe e devolve

- **`new BancadaAlAcac(semente = 2026)`** → objeto reativo. Lê/escreve: `modo`, `etapa`, `ajudas`, `mensagem {tipo,texto}`, `erros[]`, `passosFeitos[]`, `pontos[]`. Ações (cada uma valida, grava `mensagem` e/ou `erros`): `trocarModo`, `pedirAjuda`, `recomecar`, `calibrarPhmetro`, `imergirEletrodo(bool)`, `tararBalanca`, `colherSal(Δ)`, `encherBureta`, `adicionarBase(mL, jorro)`, `filtrar`, `secar(T)`, `destinar(id, tratamento)`, `responder(id)`… Getters: `atual`, `concluido`, `estrelas`, `phNoVisor`, `volumeBureta`, `rendimentoPct`, `motivoSemBase`. `roteiroNarrado()` → `{id, executar}[]`; `roteiroDemonstracao()` → `(() => void)[]`.
- **Exports do motor:** `ETAPAS`, `SIM`, `TRATAMENTOS`, constantes derivadas dos dados (`ENTRADA`, `TEORICO`, `V_EQ_mL`…), tipo `Modo`.
- **`criarCenaAlAcac(container)`** → API da cena:
  - `aplicar(EstadoCena)`: estado visual (frascos, balança, bequer, chapa, bureta, pH, estufa, resíduos, níveis das bombonas). Chamado num `$effect`.
  - Callbacks: `aoTocar(cb(alvo))`, `aoDosar(cb(mL, jorro))`, `aoGirarTorneira(cb(abertura))`, `aoSoltarResiduo(cb(item, destino))`.
  - `definirArrastaveis(ids)`, `destacar(nome|null)`, `focar`, `focarObjeto(nome, margem, deslocar)`, `posicaoJanelaAcoes`, `anticolisaoRotulos`, `mostrarRotulos(ids|null)`, `mostrarLupa`, `liberarTransparencias`, `nomes()/tem()`, `emitirToque`, `ancoraLupa`, `destruir()`.
  - Movimentos (Promises) específicos da bancada: `irBequer`, `despejar`, `lavarSolido`, `transferirSolido`, `levarProduto`, `secarNaEstufa`, `setRaioX`, `setGelo`, `gota`.
- **`criarFabricaDeCena(container, { tampo })`** → `{ scene, camera, controls, objetos, rotulo(), tween(), adicionarPeca(p, pos), marcar(obj, nome), registrarVisao(nome, fn), iniciarCamera(), aoTocar, definirGancho({down,move,up}), aoQuadro(fn), destacar, focar, focarObjeto, irPara, posicaoJanelaAcoes, anticolisaoRotulos, destruir }`.
- **`Bancada3DAlAcac`** recebe `{ b, aoQuadro(alvo) }`. Deriva o `EstadoCena` do motor; escolhe objeto → janela de ações; modo demonstração monta `ReprodutorDemonstracao`.
- **`BancadaAlAcac`** não recebe props; cria o motor, carrega o 3D por `import()`.
- **Genéricos:** `FluxogramaMetodo { etapas: EtapaFluxo[], atual, concluidas }` · `ListaSeguranca { reagentes, confirmado, aoConfirmar }` · `DiscussaoExperimento { cartoes: CartaoDiscussao[] }` · `QuadroAmpliado { titulo, texto, aberto (bind), aoFechar }` · `ReprodutorDemonstracao { passos: PassoDemo[], aoCamera, aoMudar, aoFim }` · `FormulaPopover { rotulo, calculo, titulo }` · `quadroNaParede({ titulo, texto, largura, altura, posicao, alvo, tipo })`.

## 3. Para criar uma bancada nova, altere só:

1. `src/data/lab/<slug>.json`: `simulacao`, `reagentes_seguranca`, `residuos`, `cena` (rótulos dos frascos, béquer, bureta, pHmetro, pia), `quadros` (4), `discussao` (cartões), fontes, `revisao: "ia"`.
2. `src/lab/modelos/<slug>.ts` (+ `.test.ts`): a química pura nova.
3. `src/lab/motor/<slug>.svelte.ts` (+ `.test.ts`): `ETAPAS`, estado, ações, `roteiroNarrado/Demonstracao`.
4. `src/lab/cena/cena<Nome>.ts`: lista de peças, `POS`, `registrarVisao`, `aplicar(EstadoCena)`; peças novas só se não existirem em `src/lab/cena/`.
5. `src/components/lab/bancada/Bancada3D<Nome>.svelte`: `OBJETOS`, `CENA_NOME`, `MARGEM`, ações por objeto, `proximo`, `passosDemo`.
6. `src/components/lab/bancada/Bancada<Nome>.svelte` (+ `Lupa<Nome>.svelte`): lista de `ETAPAS` do fluxograma, caderno, curva, cartões.
7. `src/pages/laboratorio/<slug>.astro` e o cartão em `src/pages/laboratorio/index.astro` (`estado: em-breve` até a conferência).
8. Registro: `docs/revisoes/ROTEIRO_CONFERENCIA.md`, `/creditos` se houver figura nova, `docs/PONTO_DE_PARADA.md`.

Não tocar: `fabrica.ts`, `base.ts`, componentes genéricos e `pecas-*.json`. Se a bancada exigir mudar um deles, parar e avisar o Gabriel.

## 4. A-2 (titulação ácido-base): o que repetiu do molde

Já apontam para o comum: `fabrica.ts`, peças compartilhadas, `phmetro`/`pia` e `alturaNoBequer`/`fluxoBureta` (importados de arquivos com nome `AlAcac`).

**Candidatos a `src/lab/cena/` (cópia quase literal em `cenaTitulacao.ts` e `cenaAlAcac.ts`; só `cenaOxalato`/`cenaCobre` ainda não repetem tudo):**
1. `por(peca, pos, rename)`: cópia idêntica nas duas (e em `cenaOxalato`).
2. Rótulos vivos: `nomeRot/htmlRot/objRot`, `aplicarRot`, `setRot`, `reg`, `relevantes`, `mostrarRotulos`.
3. `focarObjeto(n, margem, deslocar)` da API devolvida: bloco de ~25 linhas idêntico.
4. Gestos: `pontoNoPlano`, `ray/ndc/plano`, gancho `definirGancho` com torneira + arrastar resíduo + soltar em bombona/pia (`aoSoltar`, `arrastaveis`, `definirArrastaveis`).
5. `frasco(alvo, x, forma, cor)` (A-2 sem o parâmetro `nome`) sobre `frascoReagente`.
6. Conjunto bombonas + pia (`BOMB`, `bombonaResiduo`, `alvosBomb`, `PIA_POS`) e o conjunto pHmetro+bureta+chapa+béquer, com `rIn/hBq/fundoBq/utilBq` e barra magnética.
7. Laço da bureta por quadro: gotas, `aoDosar`, visor do pHmetro "respirando" (`tPhPisca`, `phAlvo`, `phExib`).
8. Cabeçalho: `T = tween(reduzMov ? 0.01 : dur)`, `fmt` (vírgula decimal), `mobile()`, `iniciarCamera`, `maxDistance`.
9. Nomes que enganam: `pecasAlAcac.ts` e `pecasAlAcacLogica.ts` são comuns de fato; renomear (ex. `pecasTitulacao*`/`pecasPhmetro*`) quando for mover.

**Candidatos ao motor comum (`src/lab/motor/`, hoje copiados em `al-acac.svelte.ts` e `titulacao-acido-base.svelte.ts`):**
10. Tipo `Modo`, `Etapa`, `ETAPAS`, e os campos `modo/etapa/ajudas/ajudaVisivel/mensagem/erros/passosFeitos`.
11. Métodos: `pedirAjuda`, `trocarModo`, `estrelas`, `atual`, `concluido`, `cumprida`, `conferir`, `calibrarPhmetro`, `imergirEletrodo`, `tararBalanca`, `encherBureta`, `adicionarBase`/`motivoSemBase`, `destinar`, `leituraBalanca`, `recomecar`.
12. Constantes `TRATAMENTOS`, `TRATAMENTO_CERTO`, `RESIDUOS_EXIGIDOS` e o gerador `geradorAleatorio`/`normal` (já em `modelos/instrumento.ts`).

**Candidatos às telas comuns (`components/lab/bancada/`):**
13. Em `Bancada3D*`: `MARGEM`, `CENA_NOME`, `paraObjeto`, `margemFoco`, `posicionarJanela`, `escolher`, `fecharJanela`, `visaoGeral`, `esperar`, `dosar`, `calibrar`, `mergulhar`, `fecharTorneira/gotejar/jorrar/umaGota`, `verLupa`, efeitos de `destacar`/`definirArrastaveis`/demonstração. `posicionarJanela` existe em 5 telas.
14. Em `Bancada*`: `modos[]`, `escolherModo`, `cena3D` + `entrar3D`, `abrirQuadro`/`quadroTexto`, `exportarCSV` (5 cópias), blocos do caderno e `fmt/tex`.
15. `LupaTitulacao` e `LupaAlAcac` só diferem no conteúdo; o invólucro de montagem em `ancoraLupa` é igual.

Nada foi movido; esta lista é só inventário.
