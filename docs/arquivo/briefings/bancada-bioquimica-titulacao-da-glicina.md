# Bancada — Titulação da glicina: pKa e ponto isoelétrico

**Trilha:** Bioquímica · **Rota:** `/laboratorio/titulacao-glicina` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Titulação da glicina: pKa e ponto isoelétrico", seguindo `docs/briefings/bancada-bioquimica-titulacao-da-glicina.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize quase tudo da titulação ácido-base: `cenaTitulacao.ts`, `titulacaoLogica.ts`, `bureta.ts`, `chapa.ts` e `phmetroPia.ts`. Modelo puro: `src/lab/modelos/titulacao-glicina.ts` (balanço de carga com dois pKa). Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Em que pH a glicina não anda para nenhum lado num campo elétrico?"
- É a bancada mais barata das de Bioquímica: boa para ser a primeira.
- Começar da glicina totalmente protonada (com HCl), para aparecerem os dois patamares numa só curva.
- Liga ao módulo `agua-tampoes-aminoacidos`.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| pKa e pI | 2,34 e 9,60; pI 5,97 | Lehninger-7 (espanhol), p. 81–84 |
| Outro conjunto | pKa 2,34 e 9,58; pI 5,97; M 75,07 | CRC-84 PDF p. 1180 (7-1) |
| Procedimento de base | 25 mL de glicina 0,1 mol/L; NaOH 0,1 mol/L de 0,5 em 0,5 mL e de 0,1 em 0,1 mL no salto, até pH 11 | Virtual Labs, IIT Kanpur: https://bc2-iitk.vlabs.ac.in/exp/potentiometric-method/procedure.html |

## Contas de conferência (o modelo tem de reproduzir)
- Usar um só conjunto (Lehninger: 2,34 e 9,60) e citar o outro como comparação.
- 25,0 mL de glicina 0,100 mol/L + 25,0 mL de HCl 0,100 mol/L, titulados com NaOH 0,200 mol/L: equivalências em 12,5 e 25,0 mL.
- pH ≈ 9,60 em 18,75 mL. No primeiro patamar, a aproximação falha um pouco porque o pKa é baixo: usar o balanço completo.
- pI = (2,34 + 9,60)/2 = 5,97. As concentrações são adaptação nossa do roteiro.

## Passos (ações nos objetos)
1. Calibrar o pHmetro e lavar o eletrodo.
2. Pipetar a glicina e o HCl no béquer; ligar o agitador.
3. Abrir a torneira: a curva se desenha e a carga média aparece ao lado.
4. Ir devagar no salto do meio e marcar o pI.
5. Seguir até pH 11 e marcar o segundo pKa.
6. Pôr a glicina numa fita com dois eletrodos e prever para onde ela anda em pH 1, 6 e 11; neutralizar e descartar.

Quadros: as três formas da glicina; onde ela é tampão; pI como média; por que o pKa do –COOH é tão baixo.

## Erros simulados
pHmetro sem calibrar (curva deslocada) · passos grandes no salto (perde o pI) · começar sem HCl e procurar o primeiro patamar · bolha no eletrodo.

## Lupa e "por dentro"
Lupa no béquer: ⁺H₃N–CH₂–COOH, o zwitterion e H₂N–CH₂–COO⁻, com a proporção mudando a cada gota.

## Discussão (cartões de prever)
1. No pI, a molécula não tem cargas ou as cargas se anulam?
2. Em que pH a glicina serve de tampão: 6 ou 9,6?
3. A lisina tem três pKa: quais dois entram na média do pI? (CRC: pI 9,74)

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolvido em 28/12/2026: ácido acético 4,76 e metilamina ≈ 10,6, Lehninger-7, p. 83–84)
- pKa do ácido acético ou de amina simples para comparar, com página.

## Pronto quando
Demonstração testada, com pKa e pI lidos a ±0,05 dos valores do modelo · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
