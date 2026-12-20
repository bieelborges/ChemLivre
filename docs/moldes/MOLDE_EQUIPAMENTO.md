# Molde de equipamento "por dentro" (espectrofotômetro = base; pHmetro = Equipamento 2)

> Lido em 19/12/2026 de `EquipamentoPorDentro.astro`, `modelos/{tipos,espectrofotometro,phmetro}.ts`, `gerar-{espectrofotometro,phmetro}.mjs`, dos dois JSON e das três páginas. Regras de conteúdo: `docs/planos/PLANO_EQUIPAMENTOS.md` e as notas de memória sobre equipamento genérico.

## 1. Arquivos e papel (camadas: dados → gerador → figura → adaptador → motor → página)

| Camada | Arquivo (pHmetro) | Papel |
|---|---|---|
| Dados | `src/data/equipamentos/phmetro-e-eletrodo-vidro.json` | Única fonte de nome, função e fonte de cada peça (`pecas[]`), `grupos`, `instrumento`, `modelo` (constantes e limites do modelo ao vivo), `ordem_do_sinal`, `pendencias_gerais`. Tudo `revisao: "ia"`. |
| Gerador | `ferramentas/gerar-phmetro.mjs` | Desenha o SVG isométrico com `ferramentas/anatomia-kit/` (MIT). Cada peça vira `<g class="cl-part" data-id="…">`, com `data-id` igual ao `id` do JSON. |
| Figura | `src/components/ilustracoes/phmetro-por-dentro.svg` | Saída do gerador (não editar à mão). `iso-kit.css` vem junto. |
| Adaptador | `src/components/equipamentos/modelos/phmetro.ts` | Modelo ao vivo (Nernst): lê os controles do slot, atualiza o desenho e o texto da legenda. Contrato em `modelos/tipos.ts`. |
| Motor | `src/components/equipamentos/EquipamentoPorDentro.astro` | Genérico: desmontar, zoom, legenda arrastável, ‹ ›, teclado, lista de peças. Não editar por aparelho. |
| Página | `src/pages/equipamentos/phmetro-e-eletrodo-vidro.astro` | Importa JSON e SVG (`?raw`), passa props e preenche os slots `controles` e `avisos`. |
| Catálogo | `src/pages/equipamentos/index.astro` | Array `equipamentos` com cartão (slug, técnica, resumo, modelo, `estado`). |

## 2. O que cada peça recebe e devolve

- **JSON da peça:** `{ id, grupo, nome, funcao, dados, fontes[], base: 'texto'|'figura'|'manual', revisao, pendente[], discussao[] }`. `discussao[]` = `{ titulo, texto, fontes[] }` (vira seção na legenda). Valor sem fonte vira `[PENDENTE_FONTE]` em `pendente`, nunca no texto como fato.
- **`<EquipamentoPorDentro>` props:** `dados`, `figuraSvg`, `modelo` (chave do adaptador), `titulo`, `subtitulo`, `cantoTitulo`, `leituraInicial`, `descricaoFigura`, `caminho` (ids em ordem; gera "etapa n de N"), `nomeCaminho`, `inicioCaminho`, `fimCaminho`; opcionais: `cantoFig`, `decorativas` (têm dado, sem clique), `extraPeca` (peça só do diagrama, ex.: feixe), `controlesExtra` (chave do JSON com controles externos).
- **Slots:** `controles` (um `<label class="ctl">` por controle, com `<input type="range">`) e `avisos` (texto "Aproximado:").
- **Adaptador:** `export const x: Modelo = (ctx) => ({ textoPadrao(), extra(id) })`. `ctx` = `{ raiz, palco, svg, geo, grupos, dados, leitura, atualizar(), ignorarProximoClique(), atual() }`. Chamar `ctx.atualizar()` após mudar o estado. Registrar a chave em `MODELOS` no `<script>` do motor.
- **SVG do gerador:** atributos `data-vb-fechado`, `data-vb-aberto`, `data-geo` (`{ P: { origin, scale, azimuth, elevation } }` + o que o adaptador precisar). Proporção fixa 680×560.
- **Grupos (`peca(id, corpo, opções)`):** `ordem` (pintura, de trás para a frente), `ex` (vetor de explosão), `generico` (estrutura), `decorativo` (sem clique/legenda), `some` (sai ao abrir). Texto vivo no desenho: `<text data-saida="…">`.
- **Kit:** `k.slabOf/cylinder/ring/rise/segment/wireSvg/planOutline`, `G.sphereOf/disc/prismOf/frameAlong`, `k.fitProjection`, `k.axisVector`, `k.towardViewer`. Líquido: `<path class="cl-solucao" d="…">`.

## 3. Para criar um equipamento novo, altere só:

1. `src/data/equipamentos/<slug>.json`: peças com fonte (livro, edição e página impressa), `grupos`, `modelo`, `ordem_do_…`, `pendencias_gerais`, `revisao: "ia"`. Sem amostra, curva de calibração ou dados de experimento (isso é da bancada).
2. `ferramentas/gerar-<slug>.mjs`: copiar o do pHmetro, trocar medidas, peças, `EXP` e `ordem`; só as peças que importam à teoria têm legenda (carcaça, tampo, braço e visor são estrutura). Rodar `node ferramentas/gerar-<slug>.mjs`.
3. `src/components/equipamentos/modelos/<slug>.ts`: o modelo ao vivo; registrar em `MODELOS` no motor.
4. `src/pages/equipamentos/<slug>.astro`: copiar a página do pHmetro (props, controles, avisos).
5. Cartão no array de `src/pages/equipamentos/index.astro` com `estado: 'em-breve'` até a conferência.
6. Registro: `docs/PONTO_DE_PARADA.md`, `/creditos` se houver figura de terceiros.

Não tocar: `EquipamentoPorDentro.astro` (exceto a linha do `MODELOS`), `tipos.ts`, `anatomia-kit/`. Se o aparelho exigir mudar o motor, parar e avisar o Gabriel.

Verificação (uma vez, no fim): `npm run testar:curto`, `ASTRO_TELEMETRY_DISABLED=1 npm run build` e olhar a página aberta, com uma peça ampliada.

## 4. O que repetiu entre os dois geradores (candidatos a comum)

1. `peca()`, `S/L/at`, `FX`/`prismaX`, `dIncl` + `sobreInclinado` (painel inclinado com mostrador) e `liquido()`: cópia quase literal em `gerar-espectrofotometro.mjs` e `gerar-phmetro.mjs`; candidatos a `ferramentas/anatomia-kit/` ou `ferramentas/gerar-comum.mjs`.
2. Fechamento do SVG: enquadramento fechado (`data-vb-fechado/aberto`), `data-geo` e `writeFileSync`: mesmo bloco nas duas saídas.
3. Medidor de bancada (base, paredes, painel frontal, tampo e mostrador inclinado) vai se repetir em FTIR, CLAE, CG e AA.
4. Fórmula `fmt` com vírgula decimal e sem "−0,0": só em `phmetro.ts`; os próximos adaptadores vão precisar (mover para `modelos/formato.ts`).

## 5. Pontos do motor que ainda são do espectrofotômetro (a limpar quando surgir o 3º aparelho)

- `RAZAO = 680 / 560` fixo no `<script>`.
- CSS `.cl-part[data-id='botao_lambda']` (cursor de arrastar) no estilo global do motor.
- `data-luz` e `textosCaminho`: nomes herdados de "caminho da luz" (o pHmetro usa "caminho do sinal").
- O motor importa todos os adaptadores de uma vez; com mais aparelhos, trocar por `import()` por chave.
- Páginas do espectrofotômetro e do pHmetro repetem o bloco `.pagina/.texto/.voltar`.

Nada foi movido; esta lista é só inventário.

## 6. Fidelidade física (revisão no navegador, 19/12/2026) — obrigatório antes de codar
Só o espectrofotômetro (feito com a skill `anatomy`) passou. AA, CG e RMN saíram como "base plana com peças soltas" e com peças fora do lugar.
0. **Referência visual é obrigatória (20/12/2026):** antes de desenhar, olhar uma foto do aparelho fechado e uma imagem em corte e anotá-las no briefing. Sem isso, parar e avisar o Gabriel. Detalhes e fila: `docs/planos/REFAZER_EQUIPAMENTOS.md`.
1. **Referência primeiro** (imagens e livros: `docs/regras/INSPIRACOES.md` seções 1–2): anotar no briefing a figura do livro (Skoog, fig. + página impressa) e uma foto/desenho de fabricante (genérico, sem marca no site) do aparelho **fechado** e do **corte**.
2. **Carcaça real:** o aparelho fechado parece o de laboratório (gabinete, painel, portas, mostrador). Proibido "caixa retangular" genérica ou bancada nua.
3. **Peças no lugar físico:** a desmontagem afasta as peças **ao longo do eixo real** sem quebrar a lógica (o feixe da AA atravessa a chama ao longo da fenda do queimador; a coluna do CG fica **dentro** do forno, injetor e detector em cima dele; o RMN é um criostato sobre pernas, console em móvel separado).
4. **Controles no aparelho** (ver `docs/regras/UX_VISUAL.md` regra 12): botões e mostradores desenhados são os que o aluno gira/clica.
5. **Rótulos legíveis** (≥ 12 px na tela) e ressalvas "Aproximado" em popover.
6. **Conferir no navegador** fechado e aberto, comparando com a referência, antes de dar por pronto.
Refazer, um por sessão: CG → AA → RMN → CLAE → FTIR → EM → pHmetro.
