# Briefing para modelo externo — rascunho de 4 questões — módulo 6 (sólidos iônicos e bandas)

> Cole tudo abaixo da linha em Gemini, GPT, DeepSeek ou outro. Salve a resposta em `docs/entregas-externas/solidos-ionicos/questoes.json`
> e avise o Claude Code, que confere, ajusta ao esquema e integra. Não envie nada de `referencias/` (ver `docs/regras/COLABORACAO_EXTERNA.md`).

---

**Contexto:** Chem Livre é um site gratuito e aberto de Química Inorgânica para graduação e pós. Português do Brasil, rigor de nível superior, linguagem clara. Não é preciso ter nenhum livro aberto: as questões abaixo testam **contagem e conceito**, sem números de tabela.

**Tarefa:** escreva 4 questões NOVAS (enunciado, dados e alternativas próprios; nada copiado de prova ou livro) sobre sólidos iônicos e bandas:
1. (tipo `arrastar`) Contagem de íons por célula unitária: o aluno associa cada tipo de posição (vértice, aresta, face, interior) à fração que pertence à célula (1/8, 1/4, 1/2, 1) e chega à fórmula de uma estrutura **CaF₂ (fluorita)**.
2. (tipo `slider`) Cadeia linear de N átomos com um orbital cada: com N crescendo (2 → 4 → 8 → 16), a banda fica mais larga ou mais estreita? Ela cresce até um limite? O que acontece com o espaçamento entre níveis?
3. (tipo `multipla`) Defeitos de Schottky × Frenkel: qual deles tende a aparecer quando o cátion é muito menor que o ânion e por quê (ex.: AgBr), e por que a densidade do cristal muda em um e não no outro.
4. (tipo `multipla`) Condutor × semicondutor × isolante pela ocupação e pela lacuna entre banda de valência e de condução; incluir o efeito da temperatura na condutividade de um metal e de um semicondutor.

**Formato da saída:** um array JSON com 4 objetos, nesta ordem, **sem texto fora do JSON**. Campos de cada tipo, conforme os exemplos:

Exemplo `multipla`:
```json
{
  "tipo": "multipla",
  "modulo": "solidos-ionicos",
  "enunciado": "O difluoreto de xenônio, \\ce{XeF2}, ... (enunciado completo)",
  "alternativas": [
    {"texto": "…", "correta": false, "porque": "…explicação curta de por que está errada…"},
    {"texto": "…", "correta": true,  "porque": "…explicação curta de por que está certa…"},
    {"texto": "…", "correta": false, "porque": "…"},
    {"texto": "…", "correta": false, "porque": "…"}
  ],
  "dicas": ["dica 1 (mais geral)", "dica 2", "dica 3 (quase entrega a resposta)"],
  "resolucao": "…resolução comentada, citando o erro mais comum…",
  "fonte": {"tipo": "autoral", "referencia": "[PENDENTE_FONTE]"},
  "revisao": "ia"
}
```
Exemplo `arrastar`:
```json
{
  "tipo": "arrastar",
  "modulo": "solidos-ionicos",
  "enunciado": "…",
  "itens": [{"id": "vertice", "texto": "íon em um vértice da célula"}],
  "alvos": [{"id": "um-oitavo", "texto": "\\ce{1/8}"}],
  "resposta": {"vertice": "um-oitavo"},
  "dicas": ["…", "…", "…"],
  "resolucao": "…",
  "fonte": {"tipo": "autoral", "referencia": "[PENDENTE_FONTE]"},
  "revisao": "ia"
}
```
Para `slider`: use `"tipo": "slider"`, `"enunciado"`, `"minimo"`, `"maximo"`, `"passo"`, `"unidade"`, `"resposta"` (número), `"tolerancia"`, `"dicas"`, `"resolucao"`, `"fonte"`, `"revisao"`. Se o formato do slider não couber, entregue como `multipla`.

**Regras:**
- Não invente valores numéricos de tabela (energias, raios, lacunas). Use só contagens, razões e tendências. Se precisar de um número de fonte, escreva `[PENDENTE_FONTE]`.
- Não cite página de livro (você não o tem aberto): `"referencia": "[PENDENTE_FONTE]"`.
- Cada alternativa errada traz `porque` explicando o erro conceitual que leva a ela (o erro também se ensina).
- Fórmulas em `\\ce{...}` (mhchem) com a barra invertida duplicada no JSON; unidades no SI.
- Exatamente 3 dicas em passos, da mais geral à mais direta.
- Nada de pergunta que exija digitar texto.

**Como será conferido:** o Claude Code checa contagens, conceitos e o esquema, e roda `npm run testar`. O que falhar volta com a lista de problemas.
