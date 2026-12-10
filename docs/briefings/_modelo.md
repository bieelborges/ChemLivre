# Briefing para modelo externo — <tarefa> — <módulo>

**Contexto (cole sempre):** Chem Livre é um site gratuito e aberto de Química Inorgânica para graduação e pós. Português do Brasil, rigor de nível superior, linguagem clara.

**Tarefa:** <uma frase>

**Entrada:** <dados/texto abertos que você fornece aqui; nunca trechos de livros protegidos>

**Formato da saída:** <JSON/MDX exatamente como o exemplo abaixo, sem texto extra>

**Exemplo do formato:**
<cole um arquivo real do site>

**Regras:**
- Não invente valores. Se não souber, escreva `[PENDENTE_FONTE]`.
- Não cite página de livro que você não tem aberto: use `[PENDENTE_FONTE]`.
- Texto com palavras próprias; nada copiado de prova ou livro.
- Fórmulas em `\ce{...}` (mhchem) e unidades no SI.
- Entregue no máximo <N> itens.

**Como será conferido:** o Claude Code checa dados, fontes e roda os testes do site; o que falhar volta com a lista de problemas.
