# Briefing: Ferramentas de Exploração e Páginas Complementares

> 26/12/2026. Consolida os recursos visuais e páginas de apoio da antiga seção B3 (`docs/arquivo/planos/proximas-tarefas-ate-2026-12-26.md`) (inspirações: Otterbein, NIST ASD, Materia MSE, adroit). Pós-lançamento (v1.1+).

## Escopo (5 frentes independentes — implementar uma por sessão)

1. **Prévia jogável na página inicial (`/`):**
   - Inserir um recorte leve e interativo do *Montador de geometria* diretamente na home para o visitante experimentar a proposta visual do Chem Livre sem precisar abrir um módulo.
   - Carregamento sob demanda (`client:visible`) para não pesar o LCP da página inicial.

2. **Formulário de equações por trilha:**
   - Página de consulta rápida agrupada por trilha, renderizada em KaTeX, onde cada equação traz definição das variáveis, unidades SI, `fonte` conferida e link direto para o módulo correspondente.

3. **Espectro de emissão na tabela periódica:**
   - Ao clicar num elemento da tabela periódica, exibir seu espectro de linhas de emissão no visível usando dados oficiais do **NIST ASD** (com comprimentos de onda e nota de fonte).

4. **Galeria própria de grupos de ponto (Simetria):**
   - Expandir a exploração de simetria usando coordenadas experimentais (PubChem/CCCBDB/CRC, ver `docs/entregas-externas/resolucao-fontes-pendentes.md` §4), permitindo aplicar operações ($C_n, \sigma, i, S_n$) e observar os átomos permutarem no 3D. Manter Otterbein apenas como referência externa.

5. **Página "Para além da sala de aula" (`/alem-da-sala` ou slug a aprovar):**
   - Guia curado de iniciação científica (IC), provas/olimpíadas, programas de verão, ferramentas abertas e comunidades de química.
   - Regra de curadoria: todo item exige `link_oficial` e `data_conferencia` visíveis.

## Pronto quando
Cada frente entregue de forma isolada, com dados provenientes de fontes verificadas, `client:visible` nos componentes pesados, testes + build e verificação em desktop e mobile.
