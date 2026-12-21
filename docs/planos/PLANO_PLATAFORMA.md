# Plano da plataforma (inspirações de 20/12/2026)

Referências enviadas pelo Gabriel: prints do OK, passei! (layout e recursos) e do ReShiki (desenho químico). Nada aqui está decidido nem construído; é o mapa para os próximos planejamentos.

## 1. O que pegar do OK, passei! (adaptado ao nível superior)

| Print | Recurso | No Chem Livre |
|---|---|---|
| 1 | Painel do aluno: meta do dia, ofensiva, atividade semanal, "continue estudando" | `/painel`: módulo em andamento, revisão espaçada, sequência de dias. Sem gamificação infantil; tom sóbrio. |
| 2 | Home com chamada e um CTA | Já temos; manter um CTA só. |
| 3 | Cards de vestibular com contagem de questões | **Processos seletivos**: pós-graduação (seleções de mestrado/doutorado por programa), EUQ, concursos (perito, docente IF, Petrobras, Anvisa). Card com nº de questões e "Explorar". |
| 4 | Painel interno da equipe | `/equipe` (só acesso restrito): alunos, questões com aviso de erro, módulos em revisão, fila de conferência. Liga com o `ROTEIRO_CONFERENCIA`. |
| 5 | Perfil de professor | Credenciamento via instituição (e-mail institucional), **CAFe** (federação RNP), **gov.br** e link do **Lattes** (ou ORCID). Perfil com linhas de pesquisa, publicações e colaborações. |
| 6 | Videoaula + comentários | Vídeo curto ligado ao módulo, com comentários moderados. |
| 7 | Materiais enviados pela comunidade | Fila "Em análise / Aprovadas / Recusadas"; nada vai ao ar sem conferência (licença CC BY obrigatória). |
| 8–9 | **Barra lateral por categorias** | Agrupar: *Estudar* (Trilhas, Laboratório, Equipamentos) · *Praticar* (Questões, Processos seletivos, Simulados) · *Comunidade* (Professores, Materiais) · *Minha área* (Painel, Progresso). Na versão desktop; no celular segue a barra inferior. |

**Evitar:** mascotes em todo lugar, enfeite sazonal, partículas flutuantes (print 6 e 9) e formulários longos de cadastro. Vale o padrão de layout (cards, barra lateral, painel), não o visual.

## 2. Trilha adaptada a partir de documentos do aluno
Ideia (de um comentário no X, adaptada pelo Gabriel): o aluno envia um documento e a plataforma monta uma trilha e um simulado sob medida.

- **Plano de ensino da disciplina** (ementa, conteúdo, datas das provas, bibliografia): o mais útil. Ele mapeia cada tópico para um módulo, agenda a revisão antes de cada prova e destaca os livros que já são citados nos módulos.
- **Currículo do curso:** diz quais trilhas vêm antes de quais, como no percurso.
- **Histórico escolar** (notas e disciplinas): aponta as lacunas, como uma disciplina com nota baixa ou ainda não cursada.
- **Edital de seleção** (pós-graduação, EUQ ou concurso): monta o conteúdo programático e o simulado.

**Cuidados:**
- O histórico escolar é dado pessoal (LGPD). Processar **no navegador** e não guardar o arquivo; só o mapa de tópicos fica salvo, e só se o aluno quiser.
- A leitura do PDF exige IA ou um parser. Mostrar o resultado como uma lista que o aluno confere, com tópico → módulo e um botão de remover. Sem caixa de texto, para seguir a regra de "nada de formulário".
- Precisa de conta e de um backend (hoje o site é estático). Fica para a fase que criar a conta.

## 3. ReShiki: dá para integrar? Sim
- **Licença:** MIT **ou** Apache-2.0, compatível com o Chem Livre. O material de terceiros mantém as próprias licenças (`dist/licenses`). Registrar em `/creditos`.
- **Dois pacotes npm**, em WebAssembly e sem servidor:
  - **`@ameyanagi/reshiki-headless`:** converte estruturas (SMILES, mol, InChI) e as desenha em SVG. Serve para **gerar as figuras de moléculas dos módulos** no build, no estilo ReShiki, já como SVG estático, leve e sem nada pesado no navegador. É o uso mais seguro e imediato.
  - **`@ameyanagi/reshiki/editor`:** o editor completo dentro da página (WebGPU/WebGL2), com `mount(el, {data, format})`, `save('smiles')` e `exportImage('svg')`. Exige uma área de **pelo menos 1040 × 680 px**, então **não serve para celular**. Usar só numa página "Bancada de desenho" no desktop, carregada no clique (regra do 3D pesado), com o SVG do headless como versão leve.
- **Não vem para o navegador:** os cálculos de ML (OrbMol, xTB, IV simulado) são do app desktop nativo, com download opcional de 49,5 MiB. No site, no máximo um link "abra no ReShiki" com o arquivo `.rsk` ou `.mol` pronto.
- **Inspiração visual a anotar no ESTILO_ILUSTRACAO:** bolas e bastões com sombra suave, tabelas monoespaçadas com alinhamento numérico, vidraria em traço fino com junta esmerilhada hachurada (print 13). Esse estilo de vidraria serve de referência para as bancadas 2D.
- **Próximo passo sugerido:** uma prova de conceito com o headless renderizando 3 moléculas de um módulo (por exemplo o VSEPR). Medir o tamanho do WASM no build e comparar com as figuras atuais.

### Resultado da prova de conceito (20/12/2026)
- **Versão testada:** `@ameyanagi/reshiki-headless` 0.18.0, rodando em Node, fora do projeto. Script de teste: `ferramentas/prova-reshiki.mjs`.
- **Como gerar:** SMILES → `convert(…, 'mol')` → `renderSvg`.
- **Teste:** 5 estruturas (acetilacetona, ácido acético, cafeína, fenol e nitrato) em 6 a 106 ms cada, com **SVG de 2,7 a 7 KB**. Os rótulos saem como contorno vetorial, então não dependem de fonte.
- **Ajuste necessário:** a cor vem fixa em `#000000`, inclusive com `theme: 'dark'`. Trocar por `currentColor` faz a figura seguir a cor da trilha no tema claro e no escuro (testado no navegador).
- **Em Node:** é preciso passar os bytes do WASM em `init(readFileSync(...))`, porque o `fetch` de arquivo local falha.
- **Peso:** o WASM tem 17,9 MB, então **só no build**. Ao aluno chega apenas o SVG.
- **3D:** o `openScene` exige arquivo `.rsk` com resultado de xTB ou um arquivo Molden. Não gera 3D a partir de SMILES sozinho; para o 3D seguimos com o 3Dmol.
- **Próximo passo, se aprovado:**
  - um componente `<Estrutura smiles="..." />` que gera o SVG no build, com cache em `src/data/estruturas/`;
  - entrada do ReShiki em `/creditos`;
  - teste com moléculas reais de um módulo da Orgânica.

## 4. Outras referências enviadas
- **FelixJiashengFu/Organic-Chemistry-Reaction:** páginas interativas de mecanismos, com setas curvas em SVG e conservação conferida por script. Licença **AGPL-3.0**: **não copiar código** para o repositório MIT. Serve só de inspiração para a trilha de Orgânica (setas curvas com verificação de carga e átomos).
- **@hiddenphysicsbr (Instagram):** referência de vídeo explicativo curto para a estratégia de redes (`docs/divulgacao/`).
- **Lista de "50 cursos e recursos gratuitos":** os que servem ao Chem Livre:
  - texto-fonte e leitura: OpenStax Chemistry (CC BY), MIT OCW (CC BY-NC-SA, só para ler), LibreTexts (leitura on-line, sem baixar), HyperPhysics;
  - inspiração de visualização: 3Blue1Brown, Brilliant, Desmos e GeoGebra;
  - catálogo de OER (Recursos Educacionais Abertos) para divulgar o Chem Livre: OER Commons, MERLOT e Class Central.

  Licenças a conferir em `docs/regras/REFERENCIAS.md` antes de usar qualquer conteúdo.

## Ordem sugerida
1. Prova de conceito do ReShiki headless (figuras de módulo). Pequena e sem backend.
2. Barra lateral por categorias, no desktop.
3. Página de processos seletivos (estática: editais e links oficiais).
4. Conta, painel do aluno e painel da equipe (backend e LGPD).
5. Perfil de professor (CAFe, gov.br, Lattes), comunidade e materiais.
6. Trilha a partir do plano de ensino ou do edital.

## Resumo da execução (21/12/2026)
- **1. ReShiki:** já estava feito (`Estrutura.astro`, entrada em `/creditos`, usado na Orgânica 1).
- **2. Menu retrátil** (`4c458dd`): botão de três linhas no cabeçalho (≥ 768 px) abre um painel por cima da página, com grupos *Estudar*, *Praticar*, *Comunidade* e *Minha área*; fecha com botão, fundo ou Esc. Layout das páginas inalterado. Arquivos: `BarraLateral.astro`, `Cabecalho.astro`, `navegacao.ts` (`menuLateral`).
- **3. Processos seletivos** (`45e330e`): `/processos-seletivos` estática, com pós-graduação, EUQ e concursos, trilhas relacionadas e fonte oficial. Link do EUQ e nº de questões em `[PENDENTE_FONTE]`.
- **Não feitos (exigem backend e decisão):** itens 4, 5 e 6 abaixo.

## Novas tarefas
1. Conferir no navegador o menu retrátil (foco, Esc, tema escuro) e rodar `auditar-ux.mjs` com `astro preview`.
2. [parcial 21/12] Link oficial do EUQ (https://euq.sbq.org.br) posto, além de duas provas de concurso de exemplo (FGV e CEV/UECE), dados pelo Gabriel; os editais de pós usam o EUQ e prova de títulos. Faltam editais reais de 2–3 programas de pós. Demo do ReShiki para consulta: https://reshiki.com/demo/.
3. Decidir o backend (ex.: Supabase ou Cloudflare D1 + login) antes do painel do aluno; definir o que fica só no navegador (`localStorage`) como versão 0 de `/painel`, sem conta.
4. `/painel` v0 sem conta: módulo em andamento e sequência de dias a partir do `progresso` atual.
5. Texto de privacidade/LGPD antes de qualquer upload de documento do aluno.
6. Protótipo da trilha por plano de ensino: leitura do PDF no navegador, lista tópico → módulo com botão de remover.
7. Estudo de credenciamento de professor (CAFe, gov.br, Lattes/ORCID) e fila de materiais com licença CC BY.
8. Anotar o estilo ReShiki (bola e bastão, vidraria em traço fino) em `docs/regras/ESTILO_ILUSTRACAO.md`.

## Decisões de 21/12/2026 (Gabriel)
- **Backend: Supabase** (detalhes e passos em `docs/planos/SUPABASE.md`). Esquema e cliente prontos; falta criar o projeto e pôr as chaves no `.env`.
- **Item 6 (trilha por ementa/edital):** não cria módulo novo. A ementa, o plano de ensino ou o edital só **seleciona e ordena os módulos que já existem** no site; tópico sem módulo aparece como "ainda sem módulo" na lista, sem inventar conteúdo. Fica uma trilha adaptada com os materiais prontos.
- Correção: `src/lib/progresso.ts` ainda é um stub (não guarda nada); o painel sem conta precisa primeiro implementá-lo com `localStorage`.

## Resumo da execução, parte 2 (21/12/2026)
- **Progresso local** (`24fa51f`): `progresso.ts` agora guarda em `localStorage` (módulos estudados, sequência de dias), com testes; botão "Marcar como estudado" no fim de cada módulo.
- **Painel** (`8acc440`): `/progresso` mostra módulos estudados, dias seguidos, "continue em…" e barras por trilha. Sem conta.
- **Trilha por ementa** (`59d4a44`): `/trilha-por-ementa`; PDF/TXT lido no navegador (pdf.js), tópicos cruzados com título, resumo e conceitos dos módulos existentes (`src/lib/trilha-por-ementa.ts`, com testes), lista tópico → módulo com "Remover", salvar só a lista de módulos. Tópico sem módulo aparece como "ainda sem módulo".
- **Conta** (`7819ed2`): `/privacidade` (LGPD), `/conta` (link mágico; única tela com campo de texto, por necessidade), `apagar_minha_conta` no SQL. Inativo até as chaves do Supabase.
- Estilo ReShiki anotado em `ESTILO_ILUSTRACAO.md` §12.

## Novas tarefas (depois)
1. **Gabriel:** criar o projeto Supabase, rodar os SQL, pôr as chaves no `.env`, testar o link mágico e apagar conta; revisar o texto de `/privacidade`.
2. Sincronizar progresso local ↔ conta (mesclar sem perder) e a revisão espaçada em `revisoes`.
3. `/equipe`: fila de conferência lida do `ROTEIRO_CONFERENCIA` e módulos em revisão, só para `papel = equipe`.
4. Trilha por ementa: melhorar o casamento (sinônimos, conceitos dos módulos fora da Inorgânica, datas de prova → agenda de revisão); testar com ementas reais da UFSC; PDF escaneado (OCR) fica fora.
5. [feito 21/12] Trilha por edital: botão em cada cartão de `/processos-seletivos` abre `/trilha-por-ementa?processo=…` com o tipo de seleção e as trilhas sugeridas.
6. Perfil de professor (e-mail institucional + Lattes/ORCID, verificação manual) e fila de materiais CC BY.
7. Preencher `[PENDENTE_FONTE]` de `/processos-seletivos` (link do EUQ, editais reais) e conferir os links oficiais.
8. Conferir no navegador: menu retrátil (foco, Esc, tema escuro), `/progresso`, `/trilha-por-ementa` com PDF real, `/conta`; rodar `auditar-ux.mjs`.
9. Vídeo curto por módulo com comentários moderados (print 6 do plano), depois da conta.
