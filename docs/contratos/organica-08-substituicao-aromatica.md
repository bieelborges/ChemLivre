# Contrato do módulo 8 (Orgânica): substituição aromática (`substituicao-aromatica`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-organica-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/organica/substituicao-aromatica.mdx` (`numero: 8`), `src/data/organica-08-substituicao-aromatica.json`, `src/lib/organica-08-substituicao-aromatica.ts` e `.test.ts`, `src/components/organica-08-substituicao-aromatica/`, questões `substituicao-aromatica-01..05.json`.

## O que não repetir
Regra de Hückel e calor de hidrogenação (conjugação e aromaticidade), rearranjo de cátions passo a passo (alcenos), SN1 e SN2 (substituição e eliminação). Só o link.

## Fontes conferidas em 29/12/2026
McMurry, 7ª ed. (espanhol): mecanismo e energia, p. 548–550; outros eletrófilos, p. 550–553; Friedel–Crafts, p. 554–558; rapidez relativa, p. 560; tabela 16.1, p. 561; efeitos, p. 562–569; tabela 16.2, p. 569; dois grupos, p. 570–571; nucleofílica, p. 572–574; benzino, p. 575–576; sínteses, p. 581–584.

## Cenas e gestos
1. **`AtacarOAnel` (âncora).** Levar Br₂ ao anel (nada), ao FeBr₃ (polariza), o Br⁺ ao anel (cátion) e escolher: tirar o H ou somar o Br; a energia mostra o melhor final.
2. **`OndeCaiONitro`.** Levar a etiqueta NO₂ à posição prevista e nitrar cem anéis; as bolinhas se juntam em orto, meta e para; trocar o grupo do anel.
3. **`CargaQuePasseia`.** Prender NO₂⁺ em orto, meta ou para e puxar a carga + pelos três carbonos; ver quando ela encontra CH₃, OH ou NO₂.
4. **`UmaOuVarias`.** Levar cátions alquila e acílio a três anéis e insistir: a alquila entra de novo, a acila para na primeira, o nitrobenzeno recusa.
5. **`TrocaAoContrario`.** Escolher a posição do NO₂, levar HO⁻ ao carbono do Cl (ou por trás do anel) e puxar o Cl⁻ para fora.
6. **`OrdemCerta`.** Levar três frascos ao anel, em ordem livre, até obter o alvo; os grupos já presentes decidem o lugar do seguinte.

## Decisões
- As alturas de energia são ilustrativas; a ordem é a do livro.
- Cátion terc-butila na alquilação: não se rearranja e mostra a repetição (p. 556).
- Na cena da ordem, mistura de orto e para aparece só como para.
- O valor da rapidez do nitrobenzeno não aparece no texto lido; usa-se "mais de dez milhões de vezes mais lento", como no livro.

## Questões (5)
1. `multipla`: por que o benzeno troca em vez de somar. 2. `slider`: orto + para no tolueno. 3. `multipla`: o caso do cloro. 4. `multipla`: ordem para o m-bromonitrobenzeno. 5. `arrastar`: anel → comportamento.

## Conceitos novos
`substituicao-eletrofilica-aromatica`, `complexo-sigma`, `orientador-orto-para`, `orientador-meta`, `grupo-ativador-e-desativador`, `friedel-crafts`, `substituicao-nucleofilica-aromatica`, `benzino`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
