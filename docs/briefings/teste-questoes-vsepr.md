# Briefing de teste — 5 questões novas — módulo VSEPR

**Contexto:** Chem Livre é um site gratuito e aberto de Química Inorgânica para graduação e pós. Português do Brasil, rigor de nível superior, linguagem clara.

**Tarefa:** escreva 5 questões de múltipla escolha NOVAS sobre geometria molecular por VSEPR (pares isolados, desvios de ângulo, escolha de posição axial/equatorial). Moléculas sugeridas, uma por questão: SF₄, ClF₃, BrF₅, XeF₄, ICl₄⁻.

**Formato da saída:** 5 objetos JSON, um por arquivo, iguais ao exemplo (sem texto fora do JSON).

**Exemplo:**
```json
{
  "tipo": "multipla",
  "modulo": "vsepr",
  "enunciado": "O difluoreto de xenônio, \\ce{XeF2}, é um dos poucos compostos estáveis de gás nobre. Segundo o modelo VSEPR, qual alternativa descreve corretamente a molécula?",
  "alternativas": [
    {"texto": "Angular, com os 3 pares isolados do Xe em posições axiais e equatoriais.", "correta": false, "porque": "Se algum par isolado ficasse axial, ele teria três vizinhos a 90°. Os pares isolados vão para o equador, e a molécula não é angular."},
    {"texto": "Linear, com os 3 pares isolados do Xe nas posições equatoriais de uma bipirâmide trigonal.", "correta": true, "porque": "São 5 pares (AX₂E₃). Os 3 pares isolados ocupam o equador, onde se repelem menos, e os dois F ficam nas posições axiais, a 180°."},
    {"texto": "Linear, com os 3 pares isolados do Xe nas posições axiais.", "correta": false, "porque": "A bipirâmide trigonal só tem duas posições axiais; pares isolados axiais teriam três vizinhos a 90°."},
    {"texto": "Trigonal plana, porque o Xe tem 3 pares isolados.", "correta": false, "porque": "A geometria descreve só a posição dos átomos. Com 2 átomos de F, a molécula não pode ser trigonal plana."}
  ],
  "dicas": ["Conte os elétrons ao redor do Xe.", "São 10 elétrons, 5 pares: AX₂E₃.", "Onde um par isolado tem menos vizinhos a 90°?"],
  "resolucao": "O Xe tem 8 elétrons de valência e cada F traz 1: 10 elétrons, 5 pares (AX₂E₃). Na bipirâmide trigonal, a posição axial tem três vizinhos a 90° e a equatorial só dois; os 3 pares isolados ficam no equador e a molécula é linear.",
  "fonte": {"tipo": "inspirada", "referencia": "[PENDENTE_FONTE]"},
  "revisao": "ia"
}
```

**Regras:** 4 alternativas, 1 correta, cada uma com `porque`; 3 dicas em passos; resolução comentada; não invente ângulos medidos (use só "menor que 90°/120°" qualitativo); `fonte.referencia` sempre `[PENDENTE_FONTE]`; sem cópia de prova ou livro; fórmulas com `\ce{}`.

**Como será conferido:** o Claude confere cada afirmação contra Miessler (5ª ed.) e roda o teste de questões. Anote ao final, em 1 linha, qualquer afirmação em que você teve dúvida.
