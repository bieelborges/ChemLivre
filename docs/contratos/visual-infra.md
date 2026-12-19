# Contrato da infraestrutura "visual primeiro" (piloto, 28/11/2026)

> Peças reutilizadas por **todos** os módulos. Plano: `docs/arquivo/PLANO_VISUAL.md` (seções 2 e 3). Dono: `construtor-de-visuais`.
> Esta etapa entrega **só a infraestrutura**; as figuras (AtomoComCarga, FormulaViva...) e o roteiro do módulo 1 vêm depois da aprovação do Gabriel.

## 1. Como o autor de um módulo escreve (MDX)
Os componentes chegam ao MDX pela propriedade `components` do `<Content />` em `src/pages/inorganica/[modulo].astro` (o MDX **não** precisa importá-los):
```mdx
<Cena id="formula-zef" titulo="A carga que o elétron sente">
  <FormulaViva client:visible ... />            {/* a FIGURA: qualquer componente de figura (client:visible ou Astro) */}
  <Legenda>Cada elétron interno cancela parte da carga do <Termo id="nucleo">núcleo</Termo>: sobra a <Termo id="zef">Z_ef</Termo>.</Legenda>
  <EntendaMelhor titulo="Como a blindagem é calculada">
    Texto longo em MDX, com fonte e página, como o que já existe hoje nos módulos…
  </EntendaMelhor>
</Cena>
```
- **`Cena`** (`src/components/visuais/Cena.astro`): `<section id class="cena">` com título curto (h2, ou h3 via prop `nivel`), a figura (filhos), a `Legenda` e o botão de `EntendaMelhor` junto à figura. Props: `id` (obrigatório, vira âncora `#id` para "ver em contexto"), `titulo` (obrigatório), `nivel` (2|3, padrão 2). Layout: figura larga; legenda curta embaixo; no celular tudo em coluna. A **âncora do módulo** também usa `Cena` (`ancora` booleana: destaque visual, tela cheia, no topo).
- **`Legenda`**: texto curto (≤ **50 palavras**, o teste confere); aceita `Termo` dentro.
- **`EntendaMelhor`** (`titulo` obrigatório): botão "Entenda melhor ▸" **na figura**; abre uma **janela arrastável dentro da cena** (mesmo padrão da legenda do espectrofotômetro: `src/components/equipamentos/EspectrofotometroPorDentro.astro`): cabeçalho com alça ⠿ (arrastar com mouse/toque **e** setas do teclado), conteúdo com rolagem, botão ✕, Esc fecha, foco devolvido ao botão, presa dentro da cena, sem sobrepor o botão ao abrir, funciona a 390 px (vira painel embaixo). O conteúdo (MDX) é renderizado **no servidor**, escondido até abrir (sem JS pesado, sem ilha).
- **`Termo`** (`id` obrigatório): `<Termo id="zef">texto</Termo>` vira um botão sublinhado tracejado discreto; ao clicar/Enter abre um **cartão** (popover) com: nome, definição curta, fonte, link **"ver em contexto"** (`/inorganica/<modulo>/#<cena>` do `modulo_principal`) e **"também aparece em"** (cada módulo de `tambem_em`, com link). Esc ou clique fora fecha; `aria-expanded`/`aria-haspopup`; teclado; 390 px. **Se o `id` não existe em `conceitos.json`, o build FALHA** com mensagem clara.
  Um só script de página cuida de todos os Termos e janelas (nada duplicado por uso).

## 2. Dados: `src/data/conceitos.json`
```json
{ "_leia": "...",
  "conceitos": [ { "id": "zef", "nome": "Carga nuclear efetiva (Z_ef)", "definicao": "≤ 40 palavras, palavras próprias",
     "fonte": "Miessler, 5ª ed., p. 30", "revisao": "ia",
     "modulo_principal": "estrutura-atomica", "cena": "formula-zef",
     "tambem_em": [ { "modulo": "tlv-e-tom", "cena": "..." } ] } ] }
```
- `id` único, minúsculas e hifens; `modulo_principal` e `tambem_em[].modulo` são **slugs de módulos existentes** (`src/content/inorganica/*.mdx`); `cena` (opcional) tem de existir no MDX daquele módulo quando o módulo for `formato: visual`.
- **Semear** com poucos conceitos reais do módulo 1 para testar: `zef`, `blindagem`, `orbital-atomico`, `nucleo`, `penetracao` (definições curtas e **fonte com página impressa**: Miessler, 5ª ed., PDF − 15; use o `docs/fontes/estrutura-atomica.md`). O roteirista completa depois.
- O teste `src/lib/revisao.test.ts` já confere `revisao` e fonte.

## 3. Página `/conceitos` (`src/pages/conceitos.astro`)
Gerada do JSON: ordem alfabética, cada conceito com definição, fonte, link para o módulo/cena principal e "também aparece em". Âncora `#id` por conceito. Entra no menu do rodapé (`Rodape.astro`, ao lado de Sobre/Correções/Créditos). Leve, sem JS.

## 4. Frontmatter e teste de integridade
- `src/content.config.ts` (coleção `inorganica`): novo campo `formato: z.enum(['texto','visual']).default('texto')`. Só módulos `visual` passam pelas regras abaixo (os módulos "texto primeiro" de hoje não falham).
- `src/lib/visual-integridade.ts` (funções puras) + `visual-integridade.test.ts`. Regras, para MDX de módulos `formato: visual`:
  1. toda `<Cena>` tem **figura** (algum componente com `client:` ou um componente de figura da lista permitida) ou `ancora`;
  2. toda `<Legenda>` tem **≤ 50 palavras** (texto visível, sem tags);
  3. todo `<Termo id>` existe em `conceitos.json`;
  4. todo `modulo`/`cena` de `conceitos.json` resolve (cena precisa existir no MDX do módulo, se `visual`);
  5. ids de `<Cena>` únicos no módulo; toda `<Cena>` tem `id` e `titulo`.
- **Controles plantados** (obrigatório): fixtures de MDX com uma cena sem figura, legenda de 60 palavras, `Termo` inexistente, cena duplicada e link quebrado **precisam reprovar**.
- Um **módulo de demonstração** `formato: visual` só para teste **não** deve ir ao site: use fixture em string nos testes (e uma página temporária, apagada no fim, para ver no navegador).

## 5. Qualidade (regras do projeto)
Português do Brasil; tokens de `chem-livre-marca/tokens.css` (claro e escuro); teclado; `prefers-reduced-motion`; 390 px sem rolagem lateral; console limpo; `descricao` onde couber. `--destaque` é a única cor de ação.
