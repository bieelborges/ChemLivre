# Refazer os equipamentos — lista e pedido para colar (20/12/2026)

> **Status (20/12/2026): todos os 8 foram refeitos numa sessão só, a pedido do Gabriel; falta a conferência no navegador.** Abaixo, a lista e o pedido para refinar um por sessão. Uma sessão por aparelho, na ordem abaixo, com `/clear` entre elas. O **CG-FID já foi refeito** (padrão a copiar: `ferramentas/gerar-cg.mjs`, `modelos/cg.ts`, página `cromatografo-gasoso.astro`) e aguarda conferência do Gabriel.

## O que mudou na documentação (e por quê)
| Onde | Mudança |
|---|---|
| `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6 | Fidelidade física obrigatória antes de codar: carcaça real, peças no lugar físico, controles no aparelho, rótulos ≥ 12 px, conferir no navegador. **Novo (20/12): passo 0, referência visual obrigatória** (ver abaixo). |
| `docs/briefings/equipamento-*.md` | Cada um ganhou "Referência física": figura do Skoog com página, carcaça (dimensões do manual), posição das peças, controles. **Faltava a foto/imagem do aparelho**; era só texto. |
| `docs/regras/INSPIRACOES.md` seção 2 | Tabela de imagens de referência (Commons, catálogos) e regra de recriar do zero (2.1). Seção 1: manuais baixados em `referencias/manuais/`. |
| `docs/regras/UX_VISUAL.md` regras 12–14 | Controle no próprio objeto (sem slider solto), página enxuta (ressalva em "Sobre este desenho"), estilo minimalista. |
| `docs/arquivo/planos/FILA_DE_TAREFAS.md` bloco 1 | Fila antiga dos equipamentos (todos refeitos em 20/12; falta a conferência do Gabriel). |

## Referência visual obrigatória (nunca mais começar sem ela)
Antes de desenhar, a sessão deve ter **olhado**, e anotado no briefing, na seção "Referência física":
1. **Foto do aparelho fechado** e **imagem em corte ou com portas abertas**: foto de catálogo de fabricante (só olhar, sem marca no site) ou Commons (tabela em `INSPIRACOES.md` seção 2). Abrir pelo navegador (ferramenta de Chrome) e **olhar a imagem**; registrar URL, o que ela mostra e que ela só orienta.
2. **Figura do Skoog** (fig. + página impressa) para a ordem das peças.
3. **Manual** (`referencias/manuais/`) para proporção e posição das peças.
4. **Esquema isométrico pronto** do lote 5, só para olhar: `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/` (CG `regB-eq09`, CLAE `eq10`, FTIR `eq06`, AA `eq07`, pHmetro `eq01`).
Sem os itens 1 e 2 anotados, **parar e avisar o Gabriel** (ele fornece ou aprova a referência). Imagens baixadas ficam em `referencias/` (fora do Git); nada é copiado nem traçado por cima.

## Recursos novos disponíveis
- `ferramentas/capturar-equipamento.mjs`: tira foto da figura no navegador, fechada e aberta, para comparar com a referência (`node ferramentas/capturar-equipamento.mjs <url> <saida.png> [aberto]`, com `npm run dev` rodando).
- Padrão de **botão que gira** no próprio aparelho: quadros do ponteiro no gerador (`botaoFrontal`/`botaoTopo` em `gerar-cg.mjs`) e arrasto/teclado/`role="slider"` no adaptador (`botao()` em `modelos/cg.ts`). Copiar em vez de usar slider; não exige mexer no motor.
- Modelo de **gabinete com porta e painel**, coluna dentro do forno, explosão vertical coerente (peças ligadas sobem juntas: cilindro, injetor, detector e registrador com o mesmo `ex`).
- Skill `anatomy` e `ferramentas/anatomia-kit/` (MIT); `ai-design-check` para a página.

## Fila (ordem) e lacunas de referência
| # | Equipamento (slug) | O que refazer | Referência que falta antes de começar |
|---|---|---|---|
| 1.2 | AA em chama (`absorcao-atomica`) | feixe ao longo da chama, sobre a fenda do queimador; nebulizador e câmara sob o queimador; torre de lâmpadas; botões de gás, altura do queimador e chopper no aparelho | foto de AA de chama fechada e aberta (catálogo; os 4 manuais em `referencias/manuais/` têm fotos) |
| 1.3 | RMN (`rmn-supercondutor`) | criostato sobre pernas, console em móvel separado, sonda por baixo, amostra por cima; rótulos legíveis | Commons "Cutaway of NMR magnet" e "NMR spectrometer"; **dimensões ainda `[PENDENTE_FONTE]`** (extrair do `rmn-bruker-siteplanning`) |
| 1.4 | CLAE (`clae-hplc`) | pilha de módulos (solvente, bomba, amostrador, forno, detector); válvula de injeção que gira | foto da pilha de módulos; **falta o manual completo** (forno e detector): baixar pelo navegador |
| 1.5 | FTIR (`ftir-michelson`) | gabinete com ATR em cima; espelho móvel arrastável; braço do ATR | foto do Nicolet IS5/IS50 nos PDFs; **dimensões `[PENDENTE_FONTE]`** |
| 1.6 | EM quadrupolo (`espectrometro-de-massas`) | câmara de vácuo em linha, bombas, eletrônica ao lado | **sem manual e sem foto**: o Gabriel baixa pelo navegador antes |
| 1.7 | pHmetro (`phmetro-e-eletrodo-vidro`) | girar a temperatura e pôr soluto muda o mostrador; botões CAL/MEDIR | **sem manual**; foto de pHmetro de bancada com braço do eletrodo |
| 1.8 | Espectrofotômetro | trocar o slider de λ pelo botão do painel; título repetido e "Aproximado" para popover | já tem carcaça e botão; só ajustes |

## Pedido para colar em cada sessão nova
> Refaça o equipamento `<slug>` (item `<n>` de `docs/planos/REFAZER_EQUIPAMENTOS.md`). Siga `docs/moldes/MOLDE_EQUIPAMENTO.md` seção 6 e use o CG (`gerar-cg.mjs`, `modelos/cg.ts`, `cromatografo-gasoso.astro`) como padrão. **Primeiro** cumpra "Referência visual obrigatória": olhe uma foto do aparelho fechado e uma em corte, anote no briefing e, se não achar, pare e me avise. Sem subagente. Controles no aparelho (botões que giram, sem slider), ressalvas em "Sobre este desenho". Confira fechado e aberto com `capturar-equipamento.mjs` e compare com a referência. Testes e build só no fim; atualize a fila e `PONTO_DE_PARADA.md`.

## Referências visuais coletadas (20/12/2026) — arquivos em `referencias/imagens-equipamentos/` (fora do Git; só olhar)
| Aparelho | O que foi olhado | Fonte |
|---|---|---|
| AA | corpo fechado do iCE 3000 (capa do manual); esquema chaminé → queimador → câmara/dreno (Fig. 1, p. 16 do manual 240FS); cilindro com regulador | `referencias/manuais/aa-thermo-ice3500-manual.pdf`, `aa-agilent-240fs-userguide.pdf`; Commons "Atomic Absorption Acetylene Cylinder in use" |
| RMN | foto: criostato cilíndrico sobre pernas, torre de sondas/ar em cima, console e computador em mesa separada; corte do ímã | Commons "NMR spectrometer.JPG", "Cutaway of NMR magnet.jpg" |
| CLAE | foto: pilha vertical (frascos no topo, bomba, amostrador, forno, detector), MS ao lado | Commons "Agilent 1200HPLC and 6130 MS.jpg"; esquema "HPLC apparatus.svg" |
| FTIR | foto: gabinete de bancada baixo e largo, tampas de compartimentos em cima, dessecante; microscópio opcional ao lado | Commons "IS50-FTIR.jpg", "FTIR Spectrometer + ATR.jpg" |
| EM | foto da caixa do espectrômetro (câmara de vácuo e fonte) ao lado da pilha de CLAE; esquema da trilha dos íons | Commons "Agilent 1200HPLC and 6130 MS.jpg", "Mass Spectrometer Schematic.svg" |
| pHmetro | foto: medidor portátil (mostrador, ON/OFF, pH, mV, °C, calibração), eletrodo combinado em suporte, copo | Commons "Hanna HI 8314 membrane pH meter.jpg" |
Licenças: conferir cada página do Commons antes de qualquer uso público; aqui servem só de referência. Falta ainda manual de EM quadrupolo e de pHmetro de bancada (as fotos acima cobrem a carcaça; as medidas ficam `[PENDENTE_FONTE]`).

## O que ficou aproximado / para refinar na conferência
- **AA:** béqueres de 0; 1; 2,5 e 5 mg/L e chaves de chopper e de cabeça do queimador no painel; painel vai à frente ao desmontar. Falta forno de grafite (só chama).
- **RMN:** o campo (3 ímãs) é escolhido no painel do console por conveniência; medidas do ímã ainda `[PENDENTE_FONTE]`. Monitor visto de lado fica pequeno.
- **CLAE:** pilha de módulos; textos curtos nas faixas de controle. Tubulação entre módulos não desenhada.
- **FTIR:** gabinete ainda simples (caixa lisa com tampa do acessório); sem foto de ATR com braço de pressão.
- **EM:** sem manual; carcaça só proporcional à foto de CLAE-EM; painel apertado.
- **pHmetro:** frascos de pH 2, 4, 7, 10, 12 (exemplos); botão de temperatura na frente do medidor.
- **Espectrofotômetro:** botão de λ do painel agora é o único controle (setas no teclado).
- **Auditoria:** `auditar-ux.mjs` não cobre as páginas de equipamentos; conferência de contraste/alvos de toque é manual.
