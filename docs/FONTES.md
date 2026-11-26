# Fontes de consulta do Chem Livre

> Regra (26/11/2026): todo material usado para conferir um dado ou um conteúdo está
> **(a)** salvo em `referencias/` (privado, nunca vai ao GitHub) **ou** **(b)** listado aqui com
> um link para acessar, comprar ou verificar se o Gabriel já tem o material.
> O site **cita** estas fontes; nunca publica cópia delas.

| Fonte | Tipo | Onde está / como acessar | Usada em |
|---|---|---|---|
| D. R. Lide (ed.), *CRC Handbook of Chemistry and Physics*, 84ª ed., CRC Press (2003–2004) | livro de referência | **salvo:** `referencias/autorais e UFSC/crc handbook.pdf`; edição atual: https://hbcp.chemnetbase.com (assinatura; verificar acesso pela biblioteca da UFSC) | `src/data/vsepr.json` (seção 9, p. 9-16 a 9-46) |
| B. Cordero et al., *Covalent radii revisited*, Dalton Trans. 2008, 2832–2838 | artigo | **link:** https://doi.org/10.1039/b801115j (RSC; verificar acesso pela UFSC). Lido via tabela que o reproduz em https://en.wikipedia.org/wiki/Covalent_radius: **conferir no artigo** | `src/data/elementos-desenho.json` (raios dos desenhos) |
| NIST *Computational Chemistry Comparison and Benchmark Database* (CCCBDB), Release 22 | banco de dados | **online e gratuito:** https://cccbdb.nist.gov | `src/data/vsepr.json` (conferência) |

## Como acrescentar uma fonte
1. Se você tem o arquivo: salve em `referencias/` e registre em `referencias/inventario.csv`.
2. Se não tem: acrescente uma linha nesta tabela com o link para acessar ou comprar.
3. No arquivo de dados, cada número leva a fonte com página (livro) ou URL (base online).
