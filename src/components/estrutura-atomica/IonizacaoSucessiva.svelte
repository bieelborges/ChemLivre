<script lang="ts">
  // ============================================================
  // IonizacaoSucessiva.svelte — EI₁, EI₂, EI₃... de um átomo, em escala LOGARÍTMICA (cena 8 do módulo 1).
  // O que se vê: enquanto os elétrons saem da camada de valência, a energia sobe aos poucos; quando o próximo elétron
  // tem de sair de uma camada mais interna (o "caroço"), a energia dá um SALTO. Contando os pontos antes do salto,
  // descobre-se quantos elétrons de valência o átomo tem (Na 1, Mg 2, Al 3, Si 4).
  //
  // Desenho: GraficoSVG (biblioteca genérica). Dados: src/data/ionizacao-sucessiva.json (CRC 84ª ed., p. 10-178 e 10-180),
  // lidos por eiSucessivas() em src/lib/estrutura-atomica-figuras.ts (testado: Z valores por elemento, EI₁ igual à da
  // tabela, o maior salto cai sempre numa troca de camada). Uma série por camada (n): cor, traço e marcador diferentes.
  //
  // Props:
  //   elementos  símbolos com botão de atalho (padrão ['Na', 'Mg', 'Al', 'Si']); ‹ e › percorrem H a Ar
  //   elemento   o que aparece ao abrir (padrão 'Na')
  //   descricao  (obrigatório) frase para leitor de tela
  //
  // Interação: tocar num ponto (ou setas + Enter) abre o cartão colado a ele: EIₖ, de que subnível sai o elétron e
  // quantas vezes a energia subiu em relação à anterior. Os pontos logo depois de cada salto ganham um anel.
  // ============================================================
  import { untrack } from 'svelte';
  import GraficoSVG, { type SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import { formatar, porSimbolo, porZ } from '../../lib/estrutura-atomica';
  import { FONTE_EI_SUCESSIVAS, Z_COM_EI_SUCESSIVAS, eiSucessivas, saltoDeCamada, saltosDeCamada } from '../../lib/estrutura-atomica-figuras';

  interface Props {
    elementos?: string[];
    elemento?: string;
    descricao: string;
  }
  let { elementos = ['Na', 'Mg', 'Al', 'Si'], elemento = 'Na', descricao }: Props = $props();

  const ZMIN = Math.min(...Z_COM_EI_SUCESSIVAS);
  const ZMAX = Math.max(...Z_COM_EI_SUCESSIVAS);
  let Z = $state(untrack(() => porSimbolo(elemento)?.Z ?? 11));
  const el = $derived(porZ(Z)!);
  const lista = $derived(eiSucessivas(Z));
  const saltos = $derived(saltosDeCamada(Z));
  const salto = $derived(saltoDeCamada(Z));

  // estilo pela FUNÇÃO da camada (não pelo n): valência sempre na cor da área, 1º caroço, 2º caroço (revisão, achado 22).
  // Assim a cor quer dizer a mesma coisa no Li (valência n = 2) e no Na (valência n = 3). A cor nunca é a única pista.
  const ESTILOS: { cor: string; traco: 'cheio' | 'tracejado' | 'pontilhado'; marcador: 'circulo' | 'quadrado' | 'triangulo'; papel: string }[] = [
    { cor: 'var(--area)', traco: 'cheio', marcador: 'circulo', papel: 'valência' },
    { cor: 'var(--elementos)', traco: 'tracejado', marcador: 'quadrado', papel: '1º caroço' },
    { cor: 'var(--redox)', traco: 'pontilhado', marcador: 'triangulo', papel: '2º caroço' },
  ];
  const ordinal = (k: number) => `${k}º`;
  const series = $derived<SerieGrafico[]>(
    [...new Set(lista.map((x) => x.n))].map((n, j) => ({
      id: `n${n}`,
      rotulo: `elétrons da camada n = ${n} (${ESTILOS[j].papel})`,
      cor: ESTILOS[j].cor,
      traco: ESTILOS[j].traco,
      marcador: ESTILOS[j].marcador,
      pontos: lista
        .filter((x) => x.n === n)
        .map((x) => ({
          x: x.k,
          y: x.eV,
          rotulo: `EI${String(x.k).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)])}`,
          destaque: saltos.includes(x.k),
          chave: String(x.k),
          semDado: x.eV === null ? 'O CRC não traz este valor.' : undefined,
          nota: `Tira o ${ordinal(x.k)} elétron, que sai do ${x.subnivel} (camada n = ${x.n}).${
            x.razao !== null ? ` É ${formatar(x.razao, 1)} vezes a energia anterior${saltos.includes(x.k) ? ': aqui o elétron passa a sair de uma camada mais interna, muito mais presa ao núcleo' : ''}.` : ''
          }`,
        })),
    })),
  );
  const marcasX = $derived(lista.map((x) => ({ valor: x.k, rotulo: String(x.k) })));
  const irPara = (novo: number) => (Z = Math.min(ZMAX, Math.max(ZMIN, novo)));
</script>

<div class="ionizacao" data-area="estrutura">
  <div class="controles">
    <div class="escolha" role="group" aria-label="Escolher o elemento">
      <button type="button" class="botao botao-secundario passo" aria-label="Elemento anterior" disabled={Z <= ZMIN} onclick={() => irPara(Z - 1)}>‹</button>
      <span class="elemento" aria-live="polite"><strong>{el.nome}</strong> <span class="mono">Z = {Z}</span></span>
      <button type="button" class="botao botao-secundario passo" aria-label="Próximo elemento" disabled={Z >= ZMAX} onclick={() => irPara(Z + 1)}>›</button>
    </div>
    <div class="pilulas" role="group" aria-label="Atalhos">
      {#each elementos as s}
        {@const e = porSimbolo(s)}
        {#if e && Z_COM_EI_SUCESSIVAS.includes(e.Z)}
          <button type="button" class="pilula" aria-pressed={Z === e.Z} onclick={() => (Z = e.Z)}>{s}</button>
        {/if}
      {/each}
    </div>
  </div>

  <GraficoSVG
    {series}
    titulo={`Energias de ionização sucessivas do ${el.nome.toLowerCase()} (escala logarítmica)`}
    eixoX={{ rotulo: 'k (qual elétron sai: 1º, 2º, ...)', marcas: marcasX }}
    eixoY={{ rotulo: 'EIₖ', unidade: 'eV', escala: 'log', casas: 2 }}
    rotulosNosPontos={false}
    fonte={FONTE_EI_SUCESSIVAS}
    descricao={`${descricao} ${el.nome}: ${lista.length} energias de ionização, de ${formatar(lista[0]?.eV ?? 0, 2)} a ${formatar(lista[lista.length - 1]?.eV ?? 0, 0)} eV.${salto ? ` Salto no ${ordinal(salto.k)} elétron, que já sai da camada n = ${salto.nCaroco}.` : ''}`}
  />

  <p class="salto" aria-live="polite">
    {#if salto}
      <strong>Salto no {ordinal(salto.k)} elétron:</strong> a energia fica {formatar(salto.razao ?? 0, 1)} vezes maior, porque ele já sai da camada
      n = {salto.nCaroco}. Antes do salto: {salto.k - 1} elétro{salto.k - 1 === 1 ? 'n' : 'ns'} de valência.
    {:else}
      O {el.nome.toLowerCase()} tem uma camada só: não há caroço para o salto aparecer.
    {/if}
  </p>
  <p class="legenda nota">Escala logarítmica: cada linha da grade vale 10 vezes a de baixo. Anel = primeiro elétron de uma camada mais interna.</p>
</div>

<style>
  .ionizacao {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .escolha,
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .passo {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: var(--tamanho-h3);
  }
  .elemento {
    min-width: 8rem;
    text-align: center;
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
    font-weight: 600;
  }
  .pilula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .salto,
  .nota {
    margin: 0;
  }
</style>
