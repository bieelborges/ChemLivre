# Contrato do módulo 6 (Análise Instrumental): Fluorescência, Fosforescência e Quimiluminescência (`luminescencia-molecular`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 6. Família **`elementos` (laranja)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`.

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 15 (p. 322–341: diagrama de Jablonski Fig. 15-1 p. 323; taxas de desativação e rendimento quântico $\Phi_F$ Eq. 15-1 p. 325; rigidez estrutural, temperatura, oxigênio dissolvido e átomo pesado p. 326–328; relação potência fluorescente × concentração $F = 2{,}303 K' \varepsilon b c P_0$ e autoabsorção/efeito de filtro interno Fig. 15-5 p. 329–330; geometria em $90^\circ$ com dois monocromadores $\lambda_{\text{exc}}/\lambda_{\text{em}}$ Fig. 15-7 p. 331; quimiluminescência de $\text{NO}/\text{O}_3$ e luminol p. 337–339).
- **Skoog-Fund8**: Cap. 27 (p. 837–850).

## 1. Dados: `src/data/instrumental-luminescencia.json`
- `fluoroforos_exemplo`: quinina em $\text{H}_2\text{SO}_4\ 0{,}05\text{ M}$ ($\lambda_{\text{exc}} \approx 350\text{ nm}, \lambda_{\text{em}} \approx 450\text{ nm}, \Phi_F \approx 0{,}55$), fluoresceína ($\Phi_F \approx 0{,}9$), bifenila vs fluoreno (efeito de ponte rígida: $\Phi_F \approx 0{,}2 \to \approx 1{,}0$, Skoog-Inst5 p. 327) e triptofano.
- `processos_jablonski`: tempos característicos ($10^{-15}\text{ s}$ absorção, $10^{-12}\text{ s}$ relaxação vibracional/conversão interna, $10^{-9}\text{–}10^{-7}\text{ s}$ fluorescência $S_1 \to S_0$, $10^{-4}\text{–}10\text{ s}$ fosforescência $T_1 \to S_0$ via cruzamento intersistemas). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-luminescencia.ts` + `.test.ts`
- `rendimentoQuantico(kf, ki, kec, kisc, kq, cQuencher)` → $\Phi_F = \frac{k_f}{k_f + k_i + k_{ec} + k_{\text{isc}} + k_q [Q]}$ (Eq. 15-1 combinada com Stern–Volmer $\frac{F_0}{F} = 1 + K_{SV}[Q]$!).
- `intensidadeFluorescenciaReal(p0, phi, epsExc, b, c)` → $F_{\text{exata}} = K' P_0 \Phi_F (1 - 10^{-\varepsilon b c})$ comparada à aproximação linear $2{,}303 K' P_0 \Phi_F \varepsilon b c$ (válida para $\varepsilon b c < 0{,}05$, p. 329), mais fator de atenuação por efeito de filtro interno em altas concentrações (Fig. 15-5, p. 330)!
- Testes Vitest validando linearidade com $P_0$ (explicando por que aumentar a potência da lâmpada aumenta a sensibilidade na fluorescência, ao contrário da absorbância $A = \log(P_0/P)$!), queda da curva $F(c)$ acima de $A > 0{,}05\text{–}0{,}1$ e reta de Stern–Volmer.

## 3. Componentes, em `src/components/instrumental-luminescencia/`
- **Âncora `JablonskiEEspectroEspelhado.svelte`**: à esquerda o diagrama de níveis $S_0, S_1, S_2$ e tripleto $T_1$ com setas proporcionais às constantes de velocidade; à direita os espectros de excitação e emissão (imagem especular com **deslocamento de Stokes**). O aluno altera a **rigidez molecular** (bifenila flexível × fluoreno rígido), adiciona **átomo pesado / $\text{O}_2$ paramagnético** ($k_{\text{isc}}$ e *quenching*) ou resfria a $77\text{ K}$ para ver a fosforescência acender.
- `Geometria90GrausEFiltroInterno.svelte`: vista superior da cubeta com feixe de excitação e detector a $90^\circ$ (fundo escuro $P_{\text{fundo}} \approx 0$), mostrando o que acontece em concentração alta: o feixe morre na entrada da cubeta antes de chegar à janela central vista pelo detector, fazendo $F(c)$ passar por um máximo e cair!

## 4. Texto (`src/content/instrumental/luminescencia-molecular.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: diagrama de Jablonski, deslocamento de Stokes e rendimento quântico $\Phi_F$ · (2) singleto × tripleto: por que a fosforescência dura milissegundos a segundos · (3) estrutura química e ambiente: rigidez (fluoreno × bifenila), temperatura e supressão (*quenching*) por $\text{O}_2$ · (4) por que a fluorescência é $10\text{ a }1000\times$ mais sensível que UV-Vis ($F \propto P_0$ sobre fundo zero a $90^\circ$) · (5) perda de linearidade em $\varepsilon b c > 0{,}05$ e efeito de filtro interno · (6) quimiluminescência sem lâmpada (luminol e $\text{NO} + \text{O}_3$).
- Conceitos novos (6): `diagrama-de-jablonski`, `deslocamento-de-stokes`, `rendimento-quantico-luminescencia`, `cruzamento-intersistemas`, `supressao-de-fluorescencia-quenching`, `efeito-de-filtro-interno`.

## 5. Questões (5, em `src/content/questoes/luminescencia-molecular-01..05.json`)
1. `multipla`: explicar a vantagem física fundamental que torna a fluorimetria muito mais sensível que a espectrofotometria de absorção (medir um pequeno sinal $F \propto P_0$ sobre fundo escuro vs medir pequena diferença $P_0 - P$ entre dois sinais grandes).
2. `arrastar`: associar 4 transições do diagrama de Jablonski (relaxação vibracional, fluorescência, cruzamento intersistemas, fosforescência) à mudança de multiplicidade de spin e escala de tempo correspondente.
3. `multipla`: diagnosticar por que duas soluções de quinina de concentrações muito diferentes ($10^{-6}\text{ M}$ e $10^{-2}\text{ M}$) deram exatamente a mesma leitura de intensidade fluorescente no fluorímetro (inversão da curva por filtro interno / autoabsorção; testar diluindo a amostra!).
4. `slider`: calcular a constante de Stern–Volmer $K_{SV}$ ou a concentração de supressor (ex.: $\text{O}_2$ ou $\text{I}^-$) a partir da queda de $F_0$ para $F$.
5. `multipla`: comparar bifenila e fluoreno e apontar por que a ponte $-\text{CH}_2-$ eleva $\Phi_F$ para perto de $1{,}0$.

## 6. Decisões recomendadas para o Gabriel
1. **Unificar notação de estados eletrônicos:** usar $S_0, S_1, T_1$ com setas de spin ($\uparrow\downarrow$ vs $\uparrow\uparrow$) num encarte visual claro, conectando com multiplicidade $2S+1$ da Inorgânica M11. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
