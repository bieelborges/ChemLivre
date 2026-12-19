# Diário de bordo — Chem Livre

> Registro ativo das entregas mais recentes. Entradas antigas (Fases 0–5 até 09/12/2026) foram arquivadas em `docs/arquivo/DIARIO_ARQUIVO.md`.

---

## 13/12/2026 — Módulos 8b, 11, 12, 13, 14 (14a e 14b), 15 e 16 construídos (estado `em-breve`)

**O que fizemos.** Você saiu do computador e me deixou decidir; construí, em ordem, 12 → 13 → 14a/14b → 15 → 16 → 11 → 8b, com a equipe enxuta (bibliógrafo → construtor ║ redator → um revisor), a suíte, o build e a auditoria de UX antes de cada commit (f57fd11, d893810, 2abd811). Nenhum módulo virou `disponivel`; nada foi publicado (sem push). Ao fim: 1370 testes, 30 páginas, auditoria sem achados nesses módulos. Os revisores conferiram os números com as páginas citadas e acharam sobretudo frases sem fonte (corrigidas): ver `docs/revisoes/*.md`.

**Exceção ao combinado.** Você pediu que o Antigravity escrevesse os textos. Os textos dele não estavam no formato do contrato (cenas, legendas ≤ 50 palavras, `Entenda melhor` com página, 5 questões com `porque`), então usei um redator reserva (Sonnet) para o MDX, o glossário e as questões. Os rascunhos dele do 8b e do 11 (que ele começou sem autorização) foram avaliados e refeitos: no 11 o cálculo de d² estava errado; no 8b havia estados "mais estáveis", uma equação e afirmações sem fonte. Os arquivos inválidos dele estão em `docs/entregas-externas/`.

**Decidi por você** (cada contrato tem as "Decisões", ver "Recomendo"):
- **12:** só Miessler + extras de Housecroft/Cotton, tudo em concentração. **13:** série de Chernyaev nas sínteses; só a Tab. 12.1; Marcus e fotoquímica fora; V²⁺ lábil pelo critério de 1 min × "lento" na grade d³, declarado.
- **14:** dividido em 14a (18 elétrons, ligantes, ligação) e 14b (catálise, página nova `catalise-organometalica`); os dois métodos de contagem lado a lado, método iônico nos ciclos; números do Wilkinson e do Wacker marcados "calculado"; Wacker só até a etapa 3; metátese e Ziegler–Natta qualitativos; descritiva do bloco d adiada.
- **15:** raios de Ln³⁺ em NC 8 único (Housecroft); funções radiais só qualitativas (esquema "sem escala"); efeito antena `[PENDENTE_FONTE]`; actinídeos só no `Entenda melhor`. **16:** versão enxuta, sem PDB, curva de Hill **ilustrativa** (P₅₀ de desenho).
- **11:** Tanabe–Sugano só d² e d⁸ (matriz deduzida, "a conferir"; o acervo não traz as de d³–d⁷). **8b:** "estado máximo" nos grupos 16–18 (as fontes não dizem o mais estável).

**O que aprendi (conceito novo: `display: block` global em tabelas).** Uma regra de estilo da página (`.texto table { display: block; overflow-x: auto }`) servia às tabelas do texto, mas também fazia a tabela de um componente rolar sozinha, e a auditoria acusou "região rolável sem acesso por teclado". Lição: regra global de elemento vaza para dentro dos componentes; o componente que precisa de outro comportamento sobrescreve com seletor mais específico e dá a quem rola o `tabindex` e o foco visível.

**Para o Gabriel revisar** (por módulo, o que o revisor pediu para você olhar primeiro):
- **11:** a matriz do Tanabe–Sugano d²/d⁸ (fechar com Lever ou Tanabe e Sugano 1954); o ν₂/B = 21,5 impresso × 22,5 calculado em Δo/B = 10; ε d–d (Housecroft 1–10 × Miessler 5–50, 1–20, ≤ 20); contribuição orbital; MnO₄⁻ tetraédrico no esquema octaédrico.
- **13:** cena Eigen–Wilkins (Problema 12.7, "pergunta aberta"); Q5 e Taube (⁵¹Cr do Miessler × traçador de cloreto do Housecroft); contraste "efeito trans cinético × influência trans termodinâmica" (nosso).
- **14a/14b:** ferroceno (Fig. 13.28, p. 496); unidade "nm" da Tab. 13.3 (provável erro da tradução); Co₂(CO)₈, CpNi(NO), Ir-NO e RhCl(PPh₃)₂ = 14 e⁻ (cálculo nosso); "EO não muda" nas etapas (derivação nossa); Ni(CO)₃ na Q3 (transitório).
- **15:** Q5 (banda larga em complexo de Ln³⁺); esquema da blindagem do 4f com cargas de desenho; Landé × livro (Sm, Dy, Ho, até 0,02 μB, causa não explicada); Lr (CRC 7s²7p¹ × Housecroft 6d¹); erro de impressão "Lu" por "Yb" (p. 749).
- **16:** Fe da oxi-Hb (Housecroft Fe(III)+O₂⁻; o Cotton 1972 não atribui estado de oxidação); 40 pm × 0,7–0,8 Å; t½ com enzima ≈ 1,9 µs é estimativa nossa; P₅₀ de desenho.
- **8b:** C₆₀ "3,7 Å" (parece a cavidade); catenação (definição do Housecroft p. 343); He ausente da tabela; Pb e Bi "mais estáveis" pelo Housecroft p. 297.
- Pendente de fonte: Cr(II) spin baixo (Miessler em inglês); efeito antena (Bünzli e Piguet 2005, Weissman 1942); página impressa do CRC (série eletroquímica).
- Itens abertos dos revisores (detalhes) estão nas tabelas de `docs/revisoes/`.

## 13/12/2026 — Otimização de tokens e orquestração multi-IA
**O que fizemos:** enxugamos `CLAUDE.md` (28,8 KB → ~4 KB, histórico movido para `docs/arquivo/HISTORICO_DECISOES.md`), arquivamos o histórico antigo do `DIARIO.md` em `docs/arquivo/DIARIO_ARQUIVO.md`, trocamos `construtor-de-modulo` e `bancada-e-equipamentos` de `opus` para `sonnet` (e `extrator-de-textos` para `haiku`), adicionamos `npm run testar:curto` (`--reporter=dot`) e formalizamos a divisão de tarefas com outros modelos em `docs/regras/COLABORACAO_EXTERNA.md`.
**O que aprendi:** o maior gasto de tokens vem de contexto automático grande (`CLAUDE.md` + `DIARIO.md`), leituras repetidas de docs inteiros e uso de Opus em tarefas que Sonnet ou modelos externos resolvem bem.

## 11/12/2026 — Figura na largura toda, equipe enxuta e roteiro de conferência
**O que fizemos:** (1) a cena mudou de layout: título → legenda e "Entenda melhor" na mesma linha → **figura na largura inteira**; a janela abre abaixo do botão, sobre a figura (`Cena.astro`, `visuais-pagina.ts`; regra 1 do `docs/regras/UX_VISUAL.md` revista). Vale para os 10 módulos de uma vez, sem editar nenhum MDX. A auditoria de UX não achou sobreposição, rolagem lateral nem erro de console. (2) A **equipe de agentes caiu de 9 para 4 por módulo** (`bibliografo`, `construtor-de-modulo`, `redator-de-modulo`, `revisor-de-fontes`): cada um lê só o contrato, roda só os próprios testes, entrega uma vez; suíte, build, auditoria e diário ficam com o coordenador; o revisor passou para sonnet, com foco em números e pontos ⚠️ (`docs/regras/AGENTES.md`). (3) **Roteiro único de conferência** em `docs/revisoes/ROTEIRO_CONFERENCIA.md`: cada pendência dos módulos 1–10 com livro, página impressa (e como achar a do PDF) e arquivo do site.
**O que aprendi:** (1) a ordem na tela e a ordem no arquivo podem ser diferentes (`order` no CSS; ver `GLOSSARIO.md`); (2) o custo de um agente está mais no que ele **lê e reconfere** do que no que escreve: cortar leituras e testes repetidos economiza mais do que trocar de modelo; (3) a decisão de 09/12 (legenda à direita) foi boa para encurtar a página, mas custou largura da figura: decisões de layout valem ser revistas depois de ver vários módulos prontos.
**Para o Gabriel revisar:**
- [ ] Abrir um módulo no computador e no celular e ver se a figura na largura toda ficou melhor (ex.: `/inorganica/campo-cristalino-e-campo-ligante/`).
- [ ] Seguir o roteiro `docs/revisoes/ROTEIRO_CONFERENCIA.md`, começando pelas "decisões que valem para vários módulos".
- [ ] As definições novas dos agentes só valem numa **sessão nova** do Claude Code.

## Módulo 6 (sólidos iônicos e bandas) e auditoria de UX dos módulos 1 a 5 (10/12/2026)
**O que fizemos:** módulo 6 no fluxo enxuto (bibliógrafo → roteirista, âncora e questões em paralelo → um revisor): célula unitária explodida (você prevê a fração de cada íon), ciclo de Born–Haber montado em escada, bandas de orbitais por N, defeitos em cristal; 731 testes. Criamos o **auditor** `ferramentas/auditar-ux.mjs`, que mede acessibilidade e layout em navegador de verdade, e corrigimos o que ele achou nos módulos 1 a 5: botões das questões sem nome para leitor de tela, SVG com controles aninhados, laço de efeito do Svelte que travava a página de simetria, `-Infinity` num diagrama, tabela periódica **cortada nos grupos 13 a 18**, estouro lateral no VSEPR, títulos fora de ordem.
**O que aprendi:** (1) medir bate achar: a tabela cortada só apareceu olhando a figura, e o laço de efeito só apareceu medindo o tempo da auditoria; (2) o revisor independente pegou página errada (222 em vez de 223) que quem escreveu não viu; (3) `untrack` no Svelte 5 diz "só reaja a isto", como uma folha de gabarito que só vale para uma pergunta.
**Para o Gabriel revisar:**
- [ ] Abrir `/inorganica/solidos-ionicos/` (celular, escuro, teclado). Na célula do NaCl dois íons se sobrepõem no desenho isométrico; aceitável?
- [ ] Schottky e Frenkel: o CRC só define "átomo ou íon que sai do lugar"; a figura mostra o par cátion–ânion (sem fonte). Trazer West ou Shriver, ou ficar assim?
- [ ] Conferir na imagem as p. 223 e 225 do Miessler e as p. 5-1/5-2 do CRC (páginas da seção 5 são frágeis).
- [ ] Questão 2 (ordem do ciclo): aceita uma só ordem, declarada como convenção da escada. Aceitar qualquer ordem válida?
- [ ] Tabela periódica do módulo 1: agora cabe os 18 grupos no desktop; no celular rola para o lado com aviso. Aprovado?
- [ ] Sobram achados moderados no auditor (landmark duplicado, rolagem da tabela de caracteres no celular) e alvos de toque pequenos (termos do glossário, "Reportar erro"): ver `docs/revisoes/auditoria-ux.md`.

## Módulo 5, ácidos e bases (09/12/2026)
**O que fizemos:** fluxo enxuto (contrato aprovado por você, bibliógrafo, roteirista e construtor em paralelo, questões, um revisor). 8 cenas, âncora do pareamento duro/mole, escala de pKa, setas de Lewis, 10 conceitos novos no glossário, 5 questões, 677 testes.
**O que aprendi:** o revisor pegou uma explicação sem apoio na fonte (13,995 é o pKw da água no CRC, não "convenção de 55,5 mol/L") e uma alternativa de questão defensável (hidrocarboneto). Já corrigi.
**Para o Gabriel revisar:**
- [x] Abrir `/inorganica/acidos-e-bases/` no navegador (âncora, teclado, celular, escuro): ninguém testou no navegador.
- [ ] Conferir na imagem do Miessler: Tab. 6.13, 6.16, 6.17 (E_B do dietilsulfeto 0,399 × 0,339) e a coluna do Cl⁻ na p. 202.
- [ ] Confirmar a edição do CRC (cabeçalho 84ª, páginas "© 2000") e o pKa de HCl, HBr, HI, HNO₃ (sem fonte).
- [ ] Detalhes do revisor: Zn²⁺ p. 200 ou 201; Cr³⁺ como "duro" na Q01.
- [ ] Autorizar o pedido de reuso de figuras da UdQ (rascunho em `docs/regras/REFERENCIAS.md`).
