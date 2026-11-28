# Kit de desenho isométrico (Anatomy)

Cópia **só do núcleo** do kit da skill *Anatomy* (github.com/wheresryan22/anatomy), **licença MIT**
(copyright © 2026 Ryan; o texto está em `LICENSE`, que deve acompanhar estes arquivos).

| Arquivo | Para que serve |
|---|---|
| `iso-kit.mjs` | câmera isométrica, sólidos sombreados em 4 tons, linhas, pontos, moldura da figura |
| `lathe.mjs` | peças de revolução (cilindros, lentes, botões) e prismas em qualquer eixo |
| `iso.css` | estilos do kit; no site, as cores viram os tokens da marca (ver `EspectrofotometroPorDentro.astro`) |

Usados por `ferramentas/gerar-espectrofotometro.mjs`, que escreve `src/components/ilustracoes/*.svg`.
Fica fora de `src/`: não vai para o navegador do aluno, só o SVG pronto.
Se um dia a skill for atualizada, compare antes de copiar de novo (as medidas e o desenho são nossos).
