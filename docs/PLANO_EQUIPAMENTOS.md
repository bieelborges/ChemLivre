# Plano Mestre — Equipamentos por Dentro (`/equipamentos`)

> **Gerado em:** 14/12/2026 (Antigravity) · **Agente responsável pela construção:** `equipamentos-instrumentacao` (`.claude/agents/equipamentos-instrumentacao.md`)  
> **Regra de rigor:** todo aparelho é **genérico** (sem marca), **sem dados de experimento específico**, com proporções externas de normas/manuais públicos e ordem interna fiel a *Skoog, Holler & Nieman — Princípios de Análise Instrumental, 5ª ed.* (aviso na tela onde distâncias internas são aproximadas).

---

## 1. Arquitetura de rotas e reaproveitamento (evitar duplicação)

Hoje [src/pages/equipamentos.astro](file:///Users/bieelborges/ChemLivre/src/pages/equipamentos.astro) renderiza apenas o espectrofotômetro. Para escalar de **1** para **8 equipamentos** sem multiplicar código nem tokens:

1. **Catálogo (`/equipamentos/` → `src/pages/equipamentos/index.astro`):**
   - Grade limpa com cartões (padrão Apple HIG / `CartaoModulo.astro`): nome do instrumento, técnica/família (`--destaque`, `--acidos`, `--redox`, `--elementos`), `estado` (`disponivel` | `em-breve`), resumo do que se vê por dentro e link para as bancadas/módulos que o utilizam.
2. **Página por aparelho (`/equipamentos/<slug>.astro`):**
   - Cada equipamento ganha sua rota dedicada (mantendo `/equipamentos/espectrofotometro` para o atual e redirecionamento ou link claro).
3. **Componente único compartilhado (`EquipamentoPorDentro.astro`):**
   - Generalizar [EspectrofotometroPorDentro.astro](file:///Users/bieelborges/ChemLivre/src/components/equipamentos/EspectrofotometroPorDentro.astro) para receber qualquer `<slug>.json` + `<slug>-por-dentro.svg` + `modelo` de leitura ao vivo (Beer–Lambert, Nernst, interferograma FTIR, van Deemter/retenção CLAE/CG, Larmor RMN, $m/z$ EM).
   - **Economia:** em vez de o agente reescrever ~38 KB de Astro/JS por aparelho, ele escreve apenas o gerador `ferramentas/gerar-<slug>.mjs` (usando `ferramentas/anatomia-kit/`), o `src/data/equipamentos/<slug>.json` e um adaptador curto de leitura ao vivo!
   - **Base visual já prototipada:** os 11 SVGs isométricos do **Lote 5** em `docs/ilustracoes/lotes/2026-12-14-lote5-equipamentos/` já trazem a composição, as cores nos tokens da marca e a geometria aprovada no padrão `anatomia-kit`.

---

## 2. Catálogo completo dos 8 Equipamentos (em 3 Ondas)

| # | Slug (`/equipamentos/<slug>`) | Estado | Onda | Modelo físico ao vivo | Fonte principal conferida no Skoog 5ª ed. | Briefing |
|---:|---|---|---|---|---|---|
| 1 | `espectrofotometro` | **Pronto** | Base | $A = \varepsilon \cdot b \cdot c$ + $T = 10^{-A}$ | Cap. 13, Fig. 13-17b/13-18 (p. 293–294) | [espectrofotometro.json](file:///Users/bieelborges/ChemLivre/src/data/equipamentos/espectrofotometro.json) |
| 2 | `phmetro-e-eletrodo-vidro` | Planejado | **Onda 1** | $E = E_{\text{const}} - \frac{2{,}303\,RT}{F}\text{pH}$ (Nernst, $-59{,}16\text{ mV/pH}$ a $25\,^\circ\text{C}$) | Cap. 23, Fig. 23-2, 23-4, 23-15 (p. 528–549) | [equipamento-phmetro-e-eletrodo-vidro.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-phmetro-e-eletrodo-vidro.md) |
| 3 | `ftir-michelson` | Planejado | **Onda 1** | Interferograma $I(\delta) = \sum I_0(\tilde{\nu})\cos(2\pi\tilde{\nu}\delta)$ + $\tilde{\nu}$ de referência He–Ne | Cap. 7I, Fig. 7-42 (p. 176–179) e Cap. 16C, Fig. 16-6/16-8 (p. 354–357) | [equipamento-ftir-michelson.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-ftir-michelson.md) |
| 4 | `clae-hplc` | Planejado | **Onda 1** | $t_R = t_0(1+k)$, vazão $F$ e queda de pressão $\Delta P \propto \frac{\eta L F}{d_p^2 r^2}$ | Cap. 28C, Fig. 28-4, 28-6, 28-9 (p. 643–653) | [equipamento-clae-hplc.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-clae-hplc.md) |
| 5 | `cromatografo-gasoso` | Planejado | **Onda 2** | Equação de van Deemter + particionamento $k(T)$ com temperatura do forno | Cap. 27B, Fig. 27-1, 27-2, 27-3 (p. 621–628) | [equipamento-cromatografo-gasoso.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-cromatografo-gasoso.md) |
| 6 | `absorcao-atomica` | Planejado | **Onda 2** | Modulação por *chopper* + Lei de Beer na chama ($b = 10\text{ cm}$) | Cap. 9, Fig. 9-1, 9-5, 9-13, 9-15 (p. 194–206) | [equipamento-absorcao-atomica.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-absorcao-atomica.md) |
| 7 | `rmn-supercondutor` | Planejado | **Onda 3** | Frequência de Larmor $\nu_0 = \frac{\gamma B_0}{2\pi}(1-\sigma)$ e FID $\to$ TF | Cap. 19C, Fig. 19-14/19-16 (p. 414–424) | [equipamento-rmn-supercondutor.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-rmn-supercondutor.md) |
| 8 | `espectrometro-de-massas` | Planejado | **Onda 3** | Razão $m/z$ no filtro quadrupolar RF/DC e tempo de voo $t = L\sqrt{\frac{m}{2zeV}}$ | Cap. 20B–C, Fig. 20-1, 20-3 (p. 446–465) | [equipamento-espectrometro-de-massas.md](file:///Users/bieelborges/ChemLivre/docs/briefings/equipamento-espectrometro-de-massas.md) |

---

## 3. Fluxo enxuto para o Claude Code

1. **Primeiro passo estrutural (1 tarefa única):** migrar `src/pages/equipamentos.astro` para `src/pages/equipamentos/index.astro` + `src/pages/equipamentos/espectrofotometro.astro` e extrair `EquipamentoPorDentro.astro` genérico.
2. **Onda 1 (em paralelo entre arquivos disjuntos):** disparar 3 instâncias de `equipamentos-instrumentacao` lendo apenas seus respectivos briefings (`phmetro-e-eletrodo-vidro`, `ftir-michelson` e `clae-hplc`) e o molde `espectrofotometro.json` / `gerar-espectrofotometro.mjs`.
3. **Coordenador:** integra o catálogo, registra no `PONTO_DE_PARADA.md`, roda `npx vitest run --reporter=dot` e `ASTRO_TELEMETRY_DISABLED=1 npm run build`.
