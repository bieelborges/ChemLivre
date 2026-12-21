# Divulgação do Chem Livre — índice

> Criado em 20/12/2026. Nada aqui é publicado sem o OK do Gabriel. Rascunhos com `"revisao": "ia"` no espírito do projeto: conferir química e fonte antes de postar.

| Arquivo | O que tem |
|---|---|
| `PLANO_POR_REDE.md` | Estratégia geral e plano de cada rede (objetivo, público, formatos, frequência, pilares) |
| `CALENDARIO.md` | Calendário editorial das semanas 1–6 |
| `ROTEIROS.md` | Textos prontos: carrossel, reel/short, stories, thread do X, artigo do X, vídeo longo do YouTube, post do LinkedIn |
| `INSPIRACOES_AUTOMACAO.md` | Perfis e métodos de quem cria conteúdo direto com IA, adaptados ao Chem Livre |
| `PERFIS_REFERENCIA.md` | Perfis do mesmo segmento (IG, TikTok, X) e roteiro para analisar posts virais e CTA |
| `CONTAS_E_COMUNIDADES.md` | Contas e comunidades para interagir no X e no YouTube (conferir os @ antes de seguir) |
| `pecas/` | Peças-piloto e os scripts que as geram |

## Peças-piloto (`pecas/`)
- `carrossel-campo-cristalino/slide-1…7.png` — carrossel 1080×1350 "Spin alto ou spin baixo?" (texto em `ROTEIROS.md` §1).
- `short-vsepr/short-vsepr.mp4` — short/reel 1080×1920, 20,5 s, sem áudio (por música/voz no editor do app; roteiro em `ROTEIROS.md` §2).
- `capturas/` — fotos do site no ar (fonte visual).
- `scripts/` — `capturar-site.mjs`, `gerar-carrossel.mjs`, `gravar-short-vsepr.mjs`, `montar-short-vsepr.mjs` (rodar da raiz do repo; precisam de internet para ler chemlivre.com.br). Para um carrossel novo, copie `gerar-carrossel.mjs` e troque só o array `S`.

## Regras da divulgação (resumo)
1. Mostrar **só o que está `disponivel`**: os 18 módulos de Inorgânica, o laboratório (bancadas 1–4) e o site em si. Analítica, Instrumental, QG, Orgânica, FQ, Bioquímica e os equipamentos entram só como "em construção, em breve", sem print de conteúdo não conferido.
2. Toda afirmação química com fonte (livro, edição, página) na legenda ou no último slide. Sem `[PENDENTE_FONTE]` em post.
3. Não citar disciplina nem curso da UFSC; "licenciado em Química pela UFSC" pode.
4. Marca: `--destaque` como única cor de ação, cor de área só na etiqueta, fundo neutro, sem degradê, no máximo 1 emoji por legenda, fórmulas com subscrito real.
5. Imagens só do próprio site ou CC0/CC BY/MIT/ISC (registrar crédito).
6. Nada de "aprenda química em 1 minuto": o tom é de professor próximo e rigoroso.
