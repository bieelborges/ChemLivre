# Plano da Trilha 6: Química Geral (11 módulos)

> **Status:** Planejada no Antigravity (14/12/2026) — **sem código em `src/`**.
> **Papel na plataforma:** porta de entrada acolhedora e altamente visual para ingressantes de 1º e 2º semestres (Química, Engenharias, Farmácia, Biologia, Licenciaturas), cobrindo o ciclo básico sem exigir Cálculo avançado e redirecionando via `<Termo>` para o aprofundamento nas Trilhas 1 a 5. Dimensionada pelo conteúdo real em **11 módulos**.

---

## 1. Acervo N1–N3 já pronto em `referencias-texto/`

- **J. B. Russell — Química Geral, Vol. 1** (`livros/Russel Vol1.txt`, 896 KB, Caps. 1–12 em pt-BR).
- **P. Atkins & L. Jones — Princípios de Química** (`livros/Atkins principios da quimica.txt`, 1.126 KB, OCR completo em pt-BR cobrindo Termodinâmica, Equilíbrio, Eletroquímica, Cinética e Elementos).
- **J. E. Brady & G. E. Humiston — Química Geral, Vol. 1 e Vol. 2** (`livros/Química Geral - Volume 1...txt` 505 KB e `Volume 2...txt` 530 KB, OCR completo em pt-BR).
- **CRC Handbook 84ª ed.** (`outros/crc handbook.txt`, N1) + `src/data/estrutura-atomica.json` já revisado no projeto.

---

## 2. Os 11 módulos da Trilha (`/quimica-geral`)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Componentes reaproveitados / Pontes | Fontes N3 |
|---|---|---|---|---|---|
| 1 | `materia-medidas-e-seguranca` | Escalas da Matéria, Medidas e Segurança no Laboratório | **Zoom Macroscópico → Submicroscópico → Simbólico + Estação GHS:** alternar substância pura × mistura homogênea/heterogênea nas 3 dimensões de Johnstone, ler menisco com algarismos significativos e segregar resíduos pelo rótulo GHS | Pictogramas GHS de `/laboratorio` · Ponte com Analítica M1 | Russell Cap. 1 (p. 16–66) |
| 2 | `mol-e-estequiometria` | Quantidade de Matéria (Mol), Fórmulas e Reagente Limitante | **Bancada de Reagente Limitante em Partículas e Gramas:** misturar quantidades arbitrárias de dois reagentes vendo as moléculas reagirem na proporção estequiométrica, o excesso sobrar intacto no recipiente e o rendimento teórico × real | Base estequiométrica de todas as bancadas | Russell Cap. 2 (p. 67–131); Brady Vol. 1 |
| 3 | `comportamento-dos-gases` | Leis dos Gases, Misturas de Dalton e Teoria Cinético-Molecular | **Câmara Cinética de Partículas ($p V = n R T$):** mover êmbolo, aquecer ou injetar um 2º gás (pressões parciais de Dalton), vendo colisões na parede e a distribuição de velocidades de partículas leves ($\text{He}$) × pesadas ($\text{Xe}$, efusão de Graham) | Ponte para Físico-Química M1 (gases reais) | Russell Cap. 4 (p. 162–226) |
| 4 | `modelos-atomicos-e-periodicidade` | Do Átomo Clássico aos Níveis Quânticos e à Tabela Periódica | **Linha do Tempo Experimental Viva (Thomson, Rutherford e Espectro de Linhas do H):** disparar partículas $\alpha$ na folha de ouro, excitar o gás hidrogênio vendo os saltos de Balmer virarem linhas coloridas e navegar pelos blocos *s, p, d, f* | Reaproveita `TabelaPeriodica` (Inorgânica M1) | Russell Caps. 5–7 (p. 227–367) |
| 5 | `ligacoes-quimicas-e-polaridade` | Ligações Iônica, Covalente e Metálica e Polaridade Molecular | **Triângulo de Ligação (van Arkel–Ketelaar) e Montador de Lewis:** variar $\bar{\chi}$ e $\Delta\chi$ para transitar continuamente entre metálico, covalente apolar, covalente polar e iônico, montando octetos e vetores de dipolo | Reaproveita `Molecula3D` · Ponte para Inorgânica M2 (VSEPR) e M6 | Russell Cap. 8 (p. 368–432) |
| 6 | `forcas-intermoleculares-e-estados-fisicos` | Forças Intermoleculares, Líquidos e Mudanças de Fase | **Explorador de Interações e Curva de Aquecimento:** aproximar moléculas com dispersão de London, dipolo-dipolo, íon-dipolo e ligação de hidrogênio, vendo o impacto direto na pressão de vapor, ponto de ebulição e nos patamares da curva de aquecimento | Ponte para Físico-Química M4 e Bioquímica M1 | Russell Caps. 9–10 (p. 433–525) |
| 7 | `solucoes-e-reacoes-em-meio-aquoso` | Soluções, Concentrações e Reações em Meio Aquoso | **Simulador de Solvatação, Diluição e Equação Iônica Líquida:** dissolver eletrólitos fortes, fracos e não-eletrólitos (testando condutividade da lâmpada/sensor!) e misturar soluções destacando os íons espectadores × precipitado/água/gás formado | Ponte direta para Analítica M3 e M4 | Russell Caps. 11–12 (p. 526–630) |
| 8 | `introducao-a-termoquimica` | Energia nas Reações: Calorimetria e Lei de Hess | **Calorímetro de Bancada e Escada de Entalpia (Lei de Hess):** queimar ou dissolver sais medindo $\Delta T$ da água ($q = -C\Delta T$) e empilhar etapas intermediárias como blocos de altura $\Delta H$ para chegar ao mesmo destino por caminhos diferentes | Ponte para Físico-Química M2 | Russell Cap. 3 (p. 132–161); Atkins Princípios Cap. 6 (p. 343+) |
| 9 | `cinetica-quimica-introdutoria` | Velocidade das Reações, Colisões Eficazes e Catalisadores | **Simulador de Colisões (Orientação + Energia de Ativação $E_a$):** ajustar temperatura, concentração, grau de divisão do sólido e adicionar um catalisador que abre uma trilha de menor barreira sem alterar o $\Delta H$ da reação | Ponte para Físico-Química M13–M14 | Atkins Princípios; Brady Vol. 2 |
| 10 | `equilibrio-quimico-e-escala-de-ph` | Equilíbrio Dinâmico ($Q \times K$), Le Chatelier e Escala de pH | **Balança Dinâmica $Q \leftrightarrow K$ + Escala Logarítmica de pH:** injetar reagente, remover produto ou comprimir o recipiente vendo $Q$ se afastar de $K$ e as taxas direta/inversa se reigualarem; explorar $K_w$ e pH de soluções cotidianas | Ponte para Inorgânica M5 e Analítica M7 | Atkins Princípios; Brady Vol. 2 |
| 11 | `eletroquimica-pilhas-e-eletrlise` | Oxirredução, Pilhas Galvânicas e Eletrólise | **Pilha de Daniell / Bateria Reversível (Descarga × Recarga):** acompanhar elétrons no fio externo e íons na ponte salina durante a descarga espontânea ($\Delta G < 0$), e inverter com uma fonte externa para executar a eletrólise/galvanoplastia | Ponte para Inorgânica M7 e Analítica M9 | Atkins Princípios; Brady Vol. 2 |
