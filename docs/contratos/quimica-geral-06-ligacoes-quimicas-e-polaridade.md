# Contrato do módulo 6 (Química Geral): ligações químicas e polaridade (`ligacoes-quimicas-e-polaridade`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Regras das cenas: as do contrato do módulo 5.

**Arquivos:** `src/content/quimica-geral/ligacoes-quimicas-e-polaridade.mdx`, `src/data/quimica-geral-06-ligacoes.json`, `src/lib/quimica-geral-06-ligacoes.ts` e `.test.ts`, `src/components/quimica-geral-06-ligacoes/`, questões `ligacoes-quimicas-e-polaridade-01..05.json`.

## O que não repetir
Geometria (VSEPR), orbitais moleculares, bandas, escada de Born–Haber do NaCl e ressonância já têm módulo: uma frase e o link.

## Cenas
1. **Âncora: quem puxa mais o par?** Arrastar átomos para dois lugares; prever onde o par fica; a nuvem se desloca e o ponto anda no triângulo de ligação.
2. **Tirar custa, juntar compensa.** Levar o elétron do Na ao Cl (+147 kJ/mol) e aproximar os íons até 236 pm.
3. **O ponto em que H e H param.** Aproximar dois átomos; a curva de energia acompanha.
4. **Fechar os octetos.** Repartir os pares de valência entre ligações e átomos: H₂O, CO₂, N₂.
5. **Empurrar uma camada.** O metal desliza, o sal racha.
6. **Setas que se somam.** Fechar o ângulo de uma molécula de 180° a 104,5° e ver a seta total crescer.

## Fontes conferidas em 29/12/2026
- Russell, vol. 1 (impressa = PDF − 1): NaCl gasoso p. 377–378; H₂ p. 382–384; octeto p. 372–377 e 391–395; polaridade da ligação e regra de 1,7 p. 396–401; polaridade da molécula p. 419–424; sólidos iônicos p. 458; metálicos p. 461–462.
- CRC, 84ª ed.: comprimentos p. 9-18 a 9-20; dipolos p. 9-45 e 9-46; energia Na–Cl p. 9-54 (412,1 kJ/mol).
- Triângulo: LibreTexts, *The Range of Bonding* (Nataro), https://chem.libretexts.org/Courses/Lafayette_College/CHEM_212_213%3A_Inorganic_Chemistry_(Nataro)/02%3A_Molecules/2.06%3A_The_Range_of_Bonding

## Decisões
- O Russell dá 449 kJ/mol para juntar Na⁺ e Cl⁻ (p. 378), o que não fecha com a energia de ligação do CRC. Usamos 412,1 + 147 = 559 kJ/mol.
- O Russell traz −485 e −458 kJ/mol para o fundo da curva do H₂; só −458 fecha com 432 + 26 (p. 383–384). Usamos −458.
- Triângulo sem linhas de fronteira: a passagem é gradual. A regra de 1,7 falha no HF, e isso aparece na figura.
- O desvio da nuvem na cena 1 é ilustrativo.
