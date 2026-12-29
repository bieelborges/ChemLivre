# Plano da Trilha 7: Bioquímica e Química Biológica (12 módulos)

> **Status:** Planejada no Antigravity (14/12/2026) — **sem código em `src/`**.
> **Abordagem:** Bioquímica vista **com olhos de químico** (mecanismos orgânicos das enzimas, estruturas 3D reais do Protein Data Bank em `Proteina3D`, termodinâmica do acoplamento energético e regulação), cobrindo integralmente a formação de Química Biológica / Bioquímica Geral em **12 módulos**.

---

## 1. Acervo N1–N3 já pronto em `referencias-texto/`

- **D. L. Nelson & M. M. Cox — Princípios de Bioquímica de Lehninger, 7ª ed.** (`livros/Principios de Bioquimica 7a Ed - Lehninger.txt`, 5.580 KB, 1.217 seções/páginas completas, Caps. 1–28).
- **J. McMurry — Química Orgânica, 7ª ed.** (Caps. 25–29, p. 973–1172: *A química orgânica dos carboidratos, aminoácidos/peptídeos, lipídeos, ácidos nucleicos e rotas metabólicas* — excelente para manter o rigor mecanístico das setas curvas nas vias!).
- **Protein Data Bank (RCSB PDB, domínio público CC0, https://www.rcsb.org):** coordenadas cristalográficas/crio-EM revisadas (ex.: mioglobina `1MBN`, oxi/desoxi-hemoglobina `1HHO`/`2HHB`, quimotripsina `4CHA`, lisozima `1LYZ`, B-DNA `1BNA`, aquaporina `1FQY`, $\text{F}_1\text{-ATPase}$ `1BMF`).
- **CRC Handbook 84ª ed.** ($pK_a$ de aminoácidos e tampões fisiológicos; potenciais de redução bioquímicos $E^{\circ\prime}$ a $\text{pH } 7$).

---

## 2. Os 12 módulos da Trilha (`/bioquimica`)

### Bloco I — Estrutura 3D, Reconhecimento Molecular e Catálise Enzimática (Módulos 1 a 5)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 1 | `agua-efeito-hidrofobico-e-tamponamento` | Água como Solvente da Vida, Efeito Hidrofóbico e Tampões Fisiológicos | **Gaiola de Hidratação + Tampão Bicarbonato/Pulmão Aberto:** visualizar por que a agregação de cadeias apolares libera moléculas de água ordenadas ($\Delta S > 0$) e simular o sistema aberto $\text{CO}_2\text{(g)} \rightleftharpoons \text{H}_2\text{CO}_3 \rightleftharpoons \text{HCO}_3^-$ mantendo $\text{pH } 7{,}40$ na acidose/alcalose | Lehninger 7e Cap. 2 (p. 47–74) |
| 2 | `aminoacidos-peptideos-e-ponto-isoeletrico` | Aminoácidos, Curvas Zwitteriônicas, Ponto Isoelétrico ($\text{pI}$) e Ligação Peptídica | **Titulador e Eletroforese de Aminoácidos/Peptídeos:** variar o pH ($1\text{ a }13$) vendo a carga líquida de cada cadeia lateral ($+2 \to 0 \to -2$), calcular $\text{pI}$, observar a migração no campo elétrico e a rigidez planar por ressonância da ligação amida $\text{C–N}$ | Lehninger 7e Cap. 3 (p. 75–114); McMurry Cap. 26 (p. 1016–1038) |
| 3 | `estrutura-3d-e-dobramento-de-proteinas` | Arquitetura 3D de Proteínas (Ramachandran, Motivos e Dobramento) | **Mapa de Ramachandran ($\phi, \psi$) Acoplado ao Peptídeo 3D:** arrastar os ângulos diedros $\phi$ e $\psi$ vendo colisões estéricas proibirem quase todo o mapa, exceto as ilhas exatas da hélice $\alpha$ direita e das folhas $\beta$ paralela/antiparalela, mais funil de energia de dobramento | Lehninger 7e Cap. 4 (p. 115–156) + PDB CC0 em `Proteina3D` |
| 4 | `funcao-proteica-ligantes-e-alosteria` | Ligação Proteína–Ligante, Cooperatividade e Regulação Alostérica *(29/12/2026: já coberto em `estrutura-proteinas` e na Bioinorgânica; não construir em separado)* | **Transição $T \leftrightarrow R$ e Curva de Saturação de Hill:** comparar a hipérbole da mioglobina com a sigmoide cooperativa da hemoglobina ao variar $p\text{O}_2$, $\text{pH}$ (efeito Bohr), $\text{CO}_2$ e $2,3$-BPG no bolso central do tetrâmero | Lehninger 7e Cap. 5 (p. 157–188) *(ponte direta com Inorgânica M16 Bioinorgânica)* |
| 5 | `cinetica-mecanismos-e-inibicao-enzimatica` | Enzimas: Mecanismos Químicos, Cinética de Michaelis–Menten e Inibição | **Laboratório de Michaelis–Menten + Tríade Catalítica (`Ser-His-Asp`):** ajustar $[S]$, $K_m$, $k_{\text{cat}}$ e adicionar inibidor *competitivo*, *incompetitivo* ou *misto*, vendo em paralelo a hipérbole $v_0([S])$ e o duplo-recíproco de Lineweaver–Burk + mecanismo passo a passo da quimotripsina | Lehninger 7e Cap. 6 (p. 189–242) |

### Bloco II — Glicobiologia, Membranas e Ácidos Nucleicos (Módulos 6 a 8)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 6 | `carboidratos-estereoquimica-e-polissacarideos` | Carboidratos: Ciclização Anomérica, Ligações Glicosídicas e Polissacarídeos | **Conversor Fischer ↔ Haworth ↔ Cadeira 3D (Mutarrotação):** fechar o hemiacetal intramolecular da D-glicose gerando os anômeros $\alpha$ e $\beta$, e comparar por que a ligação $\alpha(1\to 4)$ enrola o amido em hélice digerível enquanto a $\beta(1\to 4)$ forma fibrilas retas rígidas de celulose | Lehninger 7e Cap. 7 (p. 243–278); McMurry Cap. 25 (p. 973–1008) |
| 7 | `lipideos-membranas-e-transporte-biologico` | Lipídeos, Dinâmica de Bicapas e Transporte Transmembrana | **Bicapa Fluida e Potencial Eletroquímico de Membrana:** variar insaturação *cis* e teor de colesterol medindo a fluidez, e comparar difusão facilitada, filtro de seletividade de desidratação do canal de $\text{K}^+$ e transporte ativo primário/secundário ($\Delta G_t = RT\ln(c_2/c_1) + z F \Delta\psi$) | Lehninger 7e Caps. 10–11 (p. 359–436); McMurry Cap. 27 |
| 8 | `acidos-nucleicos-e-quimica-da-informacao` | Nucleotídeos, Estrutura 3D de DNA/RNA e Replicação/PCR | **Inspecionador 3D da Dupla Hélice (Sulcos Maior/Menor, Pareamento e Curva $T_m$):** explorar ligações de hidrogênio de Watson–Crick e empilhamento $\pi\text{–}\pi$ nas formas A, B e Z, simular desnaturação térmica UV ($260\text{ nm}$, efeito hipercrômico × teor `%GC`) e ciclos térmicos da PCR | Lehninger 7e Caps. 8–9 e 25 (p. 279–342); McMurry Cap. 28 |

### Bloco III — Bioenergética e Lógica Química do Metabolismo (Módulos 9 a 12)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 9 | `bioenergetica-atp-e-coenzimas-redox` | Bioenergética, Transferência de Fosforila (ATP) e Coenzimas Redox | **Escada de Potencial de Transferência de Fosforila e Reações Acopladas:** acoplar uma reação endergônica a uma exergônica via intermediário fosforilado comum (não simples hidrólise solta!) e inspecionar a transferência estereoespecífica de hidreto ($H^-$) no anel nicotinamida do $\text{NAD}^+/\text{NADH}$ ($340\text{ nm}$) e $1e^-/2e^-$ na flavina ($\text{FAD}$) | Lehninger 7e Cap. 13 (p. 495–532) *(ponte com Físico-Química M3/M7)* |
| 10 | `glicolise-gliconeogenese-e-pentosas` | Lógica Orgânica da Glicólise, Gliconeogênese e Via das Pentoses | **Mapa Mecanístico Vivo da Glicólise (10 Etapas com Setas Curvas):** acompanhar o esqueleto de 6 carbonos (isomerização aldose-cetose para preparar a clivagem retro-aldólica C3+C3!), identificar os 3 pontos irreversíveis ($\Delta G \ll 0$) contornados na gliconeogênese e o saldo de ATP/NADH/NADPH | Lehninger 7e Caps. 14–15 (p. 533–618); McMurry Cap. 29.5–29.8 (p. 1143–1164) |
| 11 | `ciclo-do-acido-citrico-e-fosforilacao-oxidativa` | Ciclo do Ácido Cítrico, Cadeia Respiratória e Motor da ATP Sintase | **Cascata Redox Mitocondrial ($E^{\circ\prime}$) → Força Próton-Motriz → Rotor $\text{F}_0\text{F}_1$:** seguir os elétrons dos Complexos I–IV bombeando $\text{H}^+$ para o espaço intermembrana e girando a subunidade $\gamma$ da ATP sintase pelas conformações *Aberta, Frouxa e Tensa* (catálise rotacional de Boyer!) | Lehninger 7e Caps. 16 e 19 (p. 619–650, 707–750) |
| 12 | `metabolismo-de-lipideos-nitrogenio-e-integracao` | $\beta$-Oxidação, Biossíntese Lipídica, Transaminação (PLP) e Integração Metabólica | **Espiral de 4 Passos dos Ácidos Graxos + Base de Schiff do PLP:** comparar lado a lado a química espelhada da $\beta$-oxidação mitocondrial ($\text{FAD, H}_2\text{O, NAD}^+$, tiólise) com a síntese citosólica ($\text{NADPH}$), o "sumidouro de elétrons" do piridoxal-fosfato (PLP) na transaminação/ciclo da ureia e a chave hormonal jejum × estado alimentado | Lehninger 7e Caps. 17, 18, 21 e 23; McMurry Cap. 29 (p. 1133–1168) |

---

## 3. Bancada conectada à Trilha 7 (`/laboratorio`)

- **Cinética Enzimática Espectrofotométrica (Fosfatase Alcalina com *p*-Nitrofenilfosfato em $405\text{ nm}$ ou Álcool Desidrogenase acompanhando $\text{NADH}$ em $340\text{ nm}$):** o aluno mede as velocidades iniciais $v_0$ variando $[S]$, pH e concentração de inibidor fosfato, construindo a curva de Michaelis–Menten na tela do espectrofotômetro virtual (conecta Bioquímica M5 e M9 com Análise Instrumental M5!).
