# Contrato do módulo 12 (Análise Instrumental): CLAE (HPLC), Eletroforese Capilar e Métodos Acoplados (`clae-eletroforese-e-hifenados`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 12 (fecha a Trilha de Análise Instrumental). Família **`solidos` (âmbar)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Pontes: **Equipamento 5** (`/equipamentos/clae-hplc`), **Bancada 5** e **Trilha 4 (Orgânica)**.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 28 (p. 641–677: *Cromatografia Líquida de Alta Eficiência* — efeito do diâmetro de partícula $d_p$ de $3\text{–}10\ \mu\text{m}$ na eficiência Fig. 28-2 p. 642; altas pressões, desgaseificação, eluição isocrática × gradiente Fig. 28-6 p. 645, válvula de alça *loop* Fig. 28-9 p. 648, detectores UV/DAD/fluorescência/índice de refração RI Tab. 28-1 p. 649; **fase normal × fase reversa C18/C8** p. 653–658; cromatografia de íons e exclusão por tamanho SEC p. 663–671), Cap. 30 (p. 687–702: *Eletroforese Capilar* — mobilidade eletroforética $\mu_e$, **fluxo eletrosmótico EOF** com perfil de fluxo plano em êmbolo × perfil parabólico laminar da pressão na CLAE Fig. 30-4 p. 690, dando $N > 100\,000$ pratos!) e Cap. 20 (p. 451–473: *Electrospray* ESI, quadrupolo/TOF e hifenação CL-EM / MS-MS).
- **Skoog-Fund8**: Caps. 32 e 33 (p. 985–1026; Recuadro 32.1 CL-EM e MS/MS p. 992; Tab. 32.3 comparação CG × CLAE p. 1005).

## 1. Dados: `src/data/instrumental-clae-ec.json`
- `mistura_analgesicos_c18`: uracila (marcador de $t_M$ não retido), paracetamol (mais polar), cafeína, ácido acetilsalicílico (ionizável, $pK_a \approx 3{,}5$: retenção cai drasticamente se $\text{pH} > pK_a$!) e ibuprofeno (mais apolar) em coluna $\text{C}_{18}$ com água/acetonitrila tamponada.
- `detectores_clae_tab_28_1`: UV-Vis / DAD (compatível com gradiente!), Índice de Refração RI (universal, mas **incompatível com gradiente** e sensível a $T$!), Fluorescência, Condutividade e ESI-MS — Skoog-Inst5 Tab. 28-1 p. 649.
- `ordem_migracao_ec`: cátions pequenos altamente carregados → cátions maiores → todos os neutros juntos na velocidade do EOF → ânions (puxados para o ânodo, mas arrastados ao cátodo porque $|\mu_{\text{EOF}}| > |\mu_e|$ em $\text{pH} > 4$!) — Fig. 30-5 p. 691. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-clae-ec.ts` + `.test.ts`
- `retencaoFaseReversa(logKw, S, fracaoOrganicaPhi, pkaOpcional, ph)` → $\log k \approx \log k_w - S \phi$ corrigido pela fração neutra $(1 - \alpha_{\text{ionizado}})$ em ácidos/bases fracos!
- `simularIsocraticoVsGradiente(compostos, phiInicial, phiFinal, tempoGradiente)` → cromatograma completo em C18 (equivalente em líquido da programação de temperatura da CG: Fig. 28-6, p. 645).
- `velocidadeEletroforeseCapilar(cargaZ, raioHidratado, phSilanol, campoEletricoV_cm)` → $\{ vEletroforetica, vEOF, vAparente, tempoMigracao \}$, comparando dispersão de perfil plano (êmbolo EOF) vs parabólico (Poiseuille).
- Testes Vitest validando inversão da ordem de eluição entre Fase Normal (mais polar sai por último) e Fase Reversa C18 (mais polar sai primeiro; aumentar % de metanol/ACN *diminui* $k$!), e que na EC todos os solutos neutros coeluem num único pico na velocidade do EOF (exigindo MEKC com micelas SDS para separar neutros!).

## 3. Componentes, em `src/components/instrumental-clae-ec/`
- **Âncora `OtimizadorFaseReversaC18.svelte`**: coluna com cadeias octadecil ($\text{C}_{18}$) hidrofóbicas e 4 analitos (paracetamol, cafeína, AAS, ibuprofeno); o aluno ajusta **% de acetonitrila ($\phi$)**, ativa **eluição por gradiente** e muda o **pH do tampão** ($2{,}5 \to 7{,}0$, vendo apenas o pico do ácido acetilsalicílico saltar para frente ao desprotonar!), com painel tridimensional simplificado $t_R \times \lambda \times A$ do detector de arranjo de diodos (DAD) verificando pureza de pico!
- `ModosClaeComparados.svelte`: 4 cartões visuais animados lado a lado (*Partição C18*, *Troca Iônica*, *Exclusão por Tamanho SEC* — onde as macromoléculas **grandes saem primeiro** porque não entram nos poros! — e *Quiral*).
- `FluxoEmEmboloEletroforese.svelte`: comparação lado a lado do perfil de velocidade parabólico por bomba na CLAE (alargando a banda nas paredes) × **perfil plano do fluxo eletrosmótico (EOF)** gerado pela parede de sílica ($\text{SiO}^-$) na Eletroforese Capilar, mais a corrida simultânea de cátions, neutros e ânions rumo ao cátodo.
- `PonteEsiMsMs.svelte`: *electrospray* (ESI) transformando gotas líquidas da CLAE em íons gasosos intactos $[M+\text{H}]^+$ sem fragmentá-los termicamente, seguido de quadrupolo / MS-MS (cromatograma TIC vs XIC).

## 4. Texto (`src/content/instrumental/clae-eletroforese-e-hifenados.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: fase reversa ($\text{C}_{18}$), força eluente (% orgânico), controle de pH e eluição por gradiente · (2) por que a CLAE trabalha sob alta pressão (partículas de $1{,}7\text{ a }5\ \mu\text{m}$ e desgaseificação) e quais detectores aceitam gradiente (DAD × RI) · (3) além de $\text{C}_{18}$: fase normal, troca iônica e exclusão por tamanho (SEC, onde o maior elui primeiro!) · (4) Eletroforese Capilar: o perfil plano do fluxo eletrosmótico (EOF) e $10^5$ pratos sem bomba · (5) *Electrospray* (ESI) e CL-EM / MS-MS: pesando biomoléculas e fármacos não-voláteis · (6) mapa decisório final: CG × CLAE × Eletroforese Capilar.
- Conceitos novos (6): `fase-reversa-e-fase-normal`, `eluicao-isocratica-e-por-gradiente`, `detector-de-arranjo-de-diodos-dad`, `cromatografia-de-exclusao-por-tamanho`, `fluxo-eletrosmotico-eof`, `ionizacao-por-electrospray-esi`.

## 5. Questões (5, em `src/content/questoes/clae-eletroforese-e-hifenados-01..05.json`)
1. `arrastar`: prever a ordem de eluição (1º ao 3º a sair) de uma mistura de benzeno, fenol e catecol (1,2-di-hidroxibenzeno) numa coluna de **fase reversa $\text{C}_{18}$** eluída com água/metanol, e o efeito de aumentar a fração de metanol (mais polar elui primeiro; mais metanol torna a fase móvel mais forte em fase reversa e *reduz* $t_R$).
2. `multipla`: explicar por que o detector de índice de refração (RI), apesar de universal, não pode ser usado em eluição por gradiente de solventes.
3. `multipla`: explicar por que na cromatografia de exclusão por tamanho (SEC / permeação em gel) um polímero de $200\,\text{kDa}$ sai **antes** de um oligômero de $2\,\text{kDa}$.
4. `diagrama`: identificar na Eletroforese Capilar em sílica fundida ($\text{pH } 8$) a ordem de chegada ao detector catódico entre $\text{Li}^+$/cátion orgânico, benzeno neutro e benzoato ($\text{C}_6\text{H}_5\text{COO}^-$), explicando o perfil plano do EOF.
5. `multipla`: apontar por que uma proteína ou fármaco termolábili polar é analisado por **CL-ESI-EM** em vez de **CG-EI-EM** (volatilização sem decomposição térmica via *electrospray* à pressão atmosférica).

## 6. Decisões recomendadas para o Gabriel
1. **Ponte com a Trilha 4 (Orgânica):** este módulo encerra a Trilha 3 entregando a instrumentação de ESI-EM e acoplamentos pronta para o módulo de **Elucidação Estrutural** da Trilha de Química Orgânica (onde o foco será interpretar os espectros de IV, RMN $^1\text{H}/^{13}\text{C}$ e fragmentações de massas para descobrir a estrutura molecular!). **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio.
