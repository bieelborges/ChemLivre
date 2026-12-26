#!/bin/zsh
# rodar-fila.sh — roda a fila do Chem Livre (seção 1 de PROXIMAS_TAREFAS.md) no terminal, uma tarefa por vez, até acabar.
# Uso: ./ferramentas/rodar-fila.sh      (parar: Ctrl+C)
# Quando o limite de uso acabar, espera e tenta de novo sozinho.
cd "$(dirname "$0")/.." || exit 1
FILA=docs/planos/PROXIMAS_TAREFAS.md
PROMPT=docs/planos/PROMPT_FILA.md
ESPERA_LIMITE=${ESPERA_LIMITE:-1800}   # 30 min entre tentativas quando o limite acabar
mkdir -p .fila-logs

pendentes() { sed -n '/^<!-- fila:inicio -->/,/^<!-- fila:fim -->/p' "$FILA" | grep -cE '^- \[( |~)\]'; }

while [ "$(pendentes)" -gt 0 ]; do
  rm -f .fila-autonoma.lock   # uma rodada por vez neste terminal: a trava antiga não vale
  log=".fila-logs/$(date +%Y%m%d-%H%M%S).log"
  echo "▶ $(date '+%d/%m %H:%M') — $(pendentes) tarefas pendentes. Log: $log"
  claude -p "$(cat "$PROMPT")" --permission-mode auto >"$log" 2>&1
  codigo=$?
  tail -n 3 "$log"
  if [ $codigo -ne 0 ] || grep -qiE 'usage limit|rate limit|limit reached|limite de uso|resets? at' "$log"; then
    echo "⏸  Limite ou erro (código $codigo). Nova tentativa em $((ESPERA_LIMITE/60)) min."
    sleep "$ESPERA_LIMITE"
  else
    sleep 30
  fi
done
echo "✔ Fila concluída. Resumo em docs/PONTO_DE_PARADA.md; commits: git log --oneline"
