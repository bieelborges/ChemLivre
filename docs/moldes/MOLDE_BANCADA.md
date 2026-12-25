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
| pHmetro, pia e lógica de titulação | `src/lab/cena/phmetroPia.ts` (`phmetro`, `pia`) e `titulacaoLogica.ts` (`alturaNoBequer`, `corDoLiquido`, `fluxoBureta`, `particulasPrecipitado`) | Peças e funções puras usadas pela cena. |
| Peças comuns | `src/lab/cena/{balanca,bureta,chapa,erlenmeyer,estufa,funilBuchner,frascoReagente,recipienteResiduo,vidraria,quadroParede}.ts` | Cada uma devolve `{ grupo, alvos, ...setters, destruir }`. |
| Fábrica | `src/lab/cena/fabrica.ts` (`criarFabricaDeCena`) e `base.ts` | Renderer, luzes, bancada, câmera/visões, toque, rótulos, anticolisão, foco. |
| **Comum das bancadas** | `src/lab/cena/bancadaComum.ts`, `src/lab/motor/base.svelte.ts`, `src/lab/tela/*`, `JanelaDoObjeto.svelte`, `bancada3d.css`, `src/lab/formato.ts` | O que toda bancada repete: ver seção 4. |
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

**Copie a AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`)**, que já nasce nas peças comuns e com réguas arrastáveis, e troque peças e dados.

1. `src/data/lab/<slug>.json`: `simulacao`, `reagentes_seguranca`, `residuos`, `cena` (rótulos dos frascos, béquer, bureta, pHmetro, pia), `quadros` (4), `discussao` (cartões), fontes, `revisao: "ia"`.
2. `src/lab/modelos/<slug>.ts` (+ `.test.ts`): a química pura nova.
3. `src/lab/motor/<slug>.svelte.ts` (+ `.test.ts`): `ETAPAS`, estado, ações, `roteiroNarrado/Demonstracao`.
4. `src/lab/cena/cena<Nome>.ts`: lista de peças, `POS`, `registrarVisao`, `aplicar(EstadoCena)`; peças novas só se não existirem em `src/lab/cena/`.
5. `src/components/lab/bancada/Bancada3D<Nome>.svelte`: `OBJETOS`, `CENA_NOME`, `MARGEM`, ações por objeto (dentro de `<JanelaDoObjeto>`), `proximo`, `DEMO`. Sem `<style>`: importe `bancada3d.css`.
6. `src/components/lab/bancada/Bancada<Nome>.svelte` (+ `Lupa<Nome>.svelte`): lista de `ETAPAS` do fluxograma, caderno, curva, cartões.
7. `src/pages/laboratorio/<slug>.astro` e o cartão em `src/pages/laboratorio/index.astro` (`estado: em-breve` até a conferência).
8. Registro: `docs/revisoes/ROTEIRO_CONFERENCIA.md`, `/creditos` se houver figura nova, `docs/PONTO_DE_PARADA.md`.

Não tocar: `fabrica.ts`, `base.ts`, componentes genéricos e `pecas-*.json`. Se a bancada exigir mudar um deles, parar e avisar o Gabriel.

## 4. Peças comuns (25/12/2026): use, não copie

| Preciso de | Use |
|---|---|
| Modo, etapa, ajudas, estrelas, mensagem, avanço das etapas | `class X extends MotorBancada` (`motor/base.svelte.ts`): declare `protected readonly etapas = ETAPAS` e `cumprida(id)`; no construtor, `super()`. `MODOS` dá os 4 botões. |
| Pôr peças, animar, rótulos por etapa | `criarBancadaComum(container, { tampo })` → `por(peca, pos, rename?)`, `T(dur, fn)`, `reg(nome, rotulo)`, `setRot(el, html)`, `mobile()`; a fábrica está em `f`. |
| Frasco com rótulo GHS | `comum.frasco(alvo, dados, x, forma, cor, z?)` |
| Lupa ou espectro preso a um objeto | `painelPreso(pai, [x, y, z])` → `{ ancora, obj }` |
| Bombonas, pia e arrastar resíduo | `residuos({ bombonas, pia: { dados, pos }, alcance?, gestos? })` → `setNiveis`. Gestos prontos: `gestoTorneira`, `gestoPassos` (λ, % de fase móvel). |
| API da cena (foco, janela, rótulos, resíduos, destruir) | `return { ...comum.api, aplicar, … }` |
| Seleção, foco da câmera e lugar da janela | `new JanelaAcoes({ cena, palco, nomeNaCena, margem, aoQuadro, semJanela, ajuste? })` (`tela/janelaAcoes.svelte.ts`): `escolher`, `fechar`, `limpar`, `verVisao('geral')`. `ajuste: 'recuar'` só com aparelho grande no centro (Co, Fe, CLAE). Passe `margem` como função. |
| Desenho da janela | `<JanelaDoObjeto {jan} objeto={objetoSel} titulo?>…ações…</JanelaDoObjeto>` |
| Rótulos da vez | `rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)` |
| Passos da demonstração | `new Demonstracao(b, DEMO)`: `passos()`, `zerar()` |
| Quadros da parede, CSV, números | `QuadrosDaParede`, `baixarCSV(nome, linhas)`, `fmt`/`tex` |

**Conferir depois de mexer no comum** (com `npm run dev` ligado; ≈ 1 min): grave antes e depois com `node ferramentas/conferir-bancadas.mjs <pasta> [--celular] [slug…]` e compare com `--comparar <antes> <depois>`. Uma rodada por vez: junto com a suíte de testes, a máquina sobrecarrega e as páginas não abrem.

**Fora do comum, de propósito:** Cobre e Oxalato usam só o motor base, CSV e números (cena e janela próprias); a Bancada 1 (Co) usa também a janela, mas tem cena e estilos próprios.

**Ainda repetido** (só vale extrair se a próxima bancada precisar): laço da bureta por quadro (Al, titulação, dureza), `calibrarPhmetro`/`tararBalanca`/`encherBureta` nos motores, `destinar`, invólucro das lupas.
