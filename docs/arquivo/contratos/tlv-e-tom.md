# Contrato do módulo 4: TLV e TOM (`tlv-e-tom`)

## 1. Dados (`bibliografo`)
- `src/data/tlv-e-tom.json`
  - `energias_orbitais_atomicos`: energia (eV) dos orbitais 2s e 2p de Li–Ne (e 1s de H), com fonte (tabela do livro, página).
  - `especies`: diatômicas (H₂, He₂⁺ como contraste, Li₂, Be₂, B₂, C₂, N₂, O₂, O₂⁺, O₂⁻, F₂, Ne₂) e CO, NO, HF: `{ "id", "formula", "eletrons_de_valencia", "mistura_sp" (bool), "ordem_dos_om": ["σ2s", "σ*2s", ...], "ordem_de_ligacao_livro", "magnetismo_livro" ("para"|"dia"), "comprimento_de_ligacao_pm", "fonte", "revisao" }`.
  - `hibridizacao`: sp, sp², sp³, sp³d, sp³d²: número de orbitais, geometria ideal, ângulo ideal, exemplos (fonte).
  - Tudo com `fonte` (livro + página impressa) e `"revisao": "ia"`; valor sem fonte → `[PENDENTE_FONTE]`.

## 2. Modelo puro (`construtor-de-ancora`) — `src/lib/tom.ts` + `.test.ts`
- `niveis(especie): Nivel[]` (ordem e tipo: ligante|antiligante|nao-ligante, com degenerescência) · `preencher(especie, ocupacao): { erros: Erro[]; avisos: Aviso[] }` (Aufbau, Pauli = erro; Hund = aviso)
- `ordemDeLigacao(ocupacao): number` · `magnetismo(ocupacao): { desemparelhados: number; tipo: 'para'|'dia' }` · `preenchimentoCerto(especie): Ocupacao`
- Testes (com **página**): ordem de ligação e magnetismo de **todas** as espécies do JSON batem com o livro (N₂ = 3, O₂ = 2 e paramagnético, B₂ = 1 e paramagnético, C₂ = 2 e diamagnético, NO = 2,5...); **controle plantado**: ocupação com 3 elétrons num orbital deve gerar erro de Pauli.
- Formas dos orbitais por funções matemáticas: `lobulos(tipo: 's'|'p'|'d'|'sigma'|'pi'|..., N): Malha`.

## 3. Componentes (`construtor-de-ancora`)
- `src/components/tlv-e-tom/DiagramaOM.svelte` (**âncora**) — props: `especie`, `modo` ("livre"|"guiado"), `mistura` (bool, alternável), `descricao`. Teclado: setas movem o foco entre níveis, Espaço coloca/tira elétron; erro com o **porquê**.
- `src/components/DiagramaEnergia.svelte` — **genérico**: níveis (com degenerescência), slots de elétrons (↑↓), cores/rótulos, teclado; usado por `DiagramaOM` e depois pelos módulos 6, 10 e 11 (por isso a API é só `niveis`, `ocupacao`, `aoMudar`).
- `src/components/tlv-e-tom/Orbital3D.svelte` — props: `tipo`, `descricao`; **SVG leve** e **3D (Threlte, sob demanda)** com alternador "teste: SVG × 3D".
- `src/components/tlv-e-tom/Hibridizacao.svelte` (apoio, leve): sp, sp², sp³ com lóbulos esquemáticos.
- Marcadores no MDX: `<DiagramaOM client:visible especie="O2" descricao="..." />`, `<Orbital3D client:visible tipo="p" descricao="..." />`, `<Hibridizacao client:visible tipo="sp3" descricao="..." />`.

## 4. Texto (`redator-de-modulo`)
Seções: TLV e hibridização (com limites) → contraste com a TOM → OM de diatômicas (com/sem mistura s–p) → heteronucleares → poliatômicas (orbitais de grupo, ideia) → "para ir além". Convenções: ordem dos OM (B₂–N₂ × O₂–F₂) e por quê; notação σ/π; ⚠️ sem "expansão do octeto por orbitais d".

## 5. Questões (`banco-de-questoes`) — 5 no total
Preencher diagrama: distribuir elétrons de N₂ ou O₂ · múltipla escolha: O₂ é paramagnético, a TLV simples prevê o contrário (por quê) · slider: ordem de ligação · arrastar: ordenar B₂, C₂, N₂, O₂, F₂ por comprimento de ligação · múltipla escolha: erro "orbital antiligante não existe/tem energia menor".

## 6. Fontes (`bibliografo`)
Miessler caps. 3 e 5 (PDF − 15); CRC 84ª ed. (comprimentos de ligação); fonte do paramagnetismo do O₂. ⚠️ confirmar a tabela de energias dos orbitais atômicos (edição e página).

## 7. Como ficou construído (28/11/2026, registro do coordenador)
- `src/components/DiagramaEnergia.svelte` (**genérico**, para os módulos 6, 10 e 11) tem as props `niveis`, `ocupacao`, `aoMudar`, **`descricao`** (obrigatória, regra de acessibilidade) e os opcionais **`destaque`** (modo guiado) e **`alertas`** (níveis com problema). Cada nível aceita degenerescência, coluna (0, 1 ou 2), classe visual, `editavel` e `ligadoA` (linhas tracejadas).
  Teclado: um só ponto de parada no Tab; ↑ e ↓ trocam de nível, ← e → trocam de vaga, Espaço ou Enter muda a vaga (vazia → ↑ → ↓ → vazia). Abaixo de 640 px as colunas laterais viram texto; há lista escondida para leitor de tela.
- Os tipos e contas sem química desse componente estão em `src/lib/diagrama-energia.ts` (`NivelDiagrama`, `Ocupacao`, `Vaga`, contagem de elétrons e de desemparelhados). Novos módulos importam daí.
- Formas dos orbitais: `src/lib/tom-orbitais.ts` (funções hidrogenoides com Z = 1 e orbitais moleculares por combinação linear, **qualitativos**; o desenho diz isso).
- Alternadores "teste" ainda abertos para o Gabriel: modo livre × guiado e corte SVG × 3D.

