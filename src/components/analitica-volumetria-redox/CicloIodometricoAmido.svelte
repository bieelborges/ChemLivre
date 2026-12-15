<script lang="ts">
  // ============================================================
  // CicloIodometricoAmido.svelte — cena 6 do módulo 9: iodometria indireta (ClO⁻, O₂ dissolvido) × iodimetria direta (ácido ascórbico).
  // Mostra por que o amido entra só no amarelo na iodometria (Skoog et al., 8ª ed., Seção 20B.2, p. 572–574; Tab. 20.2, p. 574; Tab. 20.6, p. 585).
  // A cor do frasco vem sempre escrita ao lado (cor nunca é a única pista). Os números dos exemplos são NOSSOS; as razões molares vêm do modelo.
  // Props: descricao (obrigatório). Sem movimento.
  // ============================================================
  import { hipocloritoPorTiossulfato, oxigenioPorTiossulfato, ascorbicoPorIodo, MM_O2, fmt } from '../../lib/analitica-volumetria-redox';
  import Passo from './../analitica-estatistica/Passo.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  type Cor = 'marrom' | 'amarelo' | 'azul' | 'incolor' | 'turvo';
  interface Etapa { titulo: string; eq: string; cor: Cor; cor_txt: string; amido: boolean; nota: string }
  const cHipo = hipocloritoPorTiossulfato(0.1, 10, 25);
  const mgO2 = oxigenioPorTiossulfato(0.01, 10, 100) * MM_O2 * 1000;
  const nAsc = ascorbicoPorIodo(0.05, 12);

  const MODOS: { id: string; rot: string; etapas: Etapa[] }[] = [
    { id: 'hipo', rot: 'Hipoclorito (iodometria)', etapas: [
      { titulo: '1. Libera-se o iodo', eq: 'ClO⁻ + 2 I⁻ + 2 H⁺ → Cl⁻ + I₂ + H₂O (KI em excesso, meio ácido fraco)', cor: 'marrom', cor_txt: 'marrom-avermelhado', amido: false, nota: 'O oxidante da amostra vira I₂ (na prática I₃⁻) em quantidade equivalente (p. 572).' },
      { titulo: '2. Titula-se com tiossulfato', eq: 'I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻ (Eq. 20.1)', cor: 'amarelo', cor_txt: 'amarelo', amido: false, nota: 'Ainda sem amido: com muito iodo ele se decompõe de forma irreversível (p. 573).' },
      { titulo: '3. No amarelo, entra o amido', eq: 'amilose + I₃⁻ → complexo azul-escuro', cor: 'azul', cor_txt: 'azul-escuro', amido: true, nota: 'O iodo restante fica na hélice da amilose: a cor azul marca que ainda há I₂ (p. 573).' },
      { titulo: '4. Fim: o azul some', eq: `1 ClO⁻ ≡ 1 I₂ ≡ 2 S₂O₃²⁻; exemplo nosso: 10,00 mL de S₂O₃²⁻ 0,1000 M em 25,00 mL de amostra → ${fmt(cHipo, 4)} M de ClO⁻`, cor: 'incolor', cor_txt: 'incolor', amido: true, nota: 'Exige pH menor que 7; em ácido forte o tiossulfato precipita enxofre (p. 572–574).' },
    ] },
    { id: 'o2', rot: 'O₂ dissolvido (Tab. 20.2)', etapas: [
      { titulo: '1. O₂ oxida o Mn(II)', eq: 'O₂ + 4 Mn(OH)₂(s) + 2 H₂O → 4 Mn(OH)₃(s) (meio básico)', cor: 'turvo', cor_txt: 'precipitado turvo', amido: false, nota: 'Cada O₂ fixa 4 Mn(III) (Tab. 20.2, p. 574).' },
      { titulo: '2. Em ácido, o Mn(III) libera iodo', eq: 'Mn(OH)₃ + 3 H⁺ + e⁻ → Mn²⁺ + 3 H₂O; I⁻ em excesso → I₂', cor: 'marrom', cor_txt: 'marrom-avermelhado', amido: false, nota: 'O I⁻ do excesso é oxidado a I₂ pelo Mn(III) (conta nossa a partir da tabela).' },
      { titulo: '3. Titula-se como no hipoclorito', eq: `1 O₂ ≡ 4 Mn(III) ≡ 2 I₂ ≡ 4 S₂O₃²⁻; exemplo nosso: 10,00 mL de 0,0100 M em 100 mL → ${fmt(mgO2, 1)} mg de O₂ por litro`, cor: 'amarelo', cor_txt: 'amarelo, depois azul com amido, depois incolor', amido: true, nota: 'O nome do método não consta do livro local: [PENDENTE_FONTE].' },
    ] },
    { id: 'direta', rot: 'Ácido ascórbico (iodimetria)', etapas: [
      { titulo: '1. Amostra com amido desde o início', eq: 'amido + amostra com C₆H₈O₆ (redutor)', cor: 'incolor', cor_txt: 'incolor', amido: true, nota: 'Ao titular direto com iodo, o amido pode entrar no começo (p. 573).' },
      { titulo: '2. Cada gota de I₃⁻ é consumida', eq: 'C₆H₈O₆ + I₃⁻ → C₆H₆O₆ + 3 I⁻ + 2 H⁺ (Tab. 20.6)', cor: 'incolor', cor_txt: 'incolor (o iodo some ao cair)', amido: true, nota: 'Enquanto houver redutor, o iodo reage e nenhum azul se forma.' },
      { titulo: '3. A gota em excesso azula', eq: `1 C₆H₈O₆ ≡ 1 I₃⁻; exemplo nosso: 12,00 mL de I₃⁻ 0,0500 M → ${fmt(nAsc, 3)} mmol de ácido ascórbico`, cor: 'azul', cor_txt: 'azul-escuro, permanente', amido: true, nota: 'Aqui o azul marca o FIM: é o inverso da iodometria.' },
    ] },
  ];
  let m = $state(0);
  let e = $state(0);
  const modo = $derived(MODOS[m]);
  const iE = $derived(Math.min(e, modo.etapas.length - 1));
  const et = $derived(modo.etapas[iE]);
  const leitura = $derived(`${modo.rot}, ${et.titulo.toLowerCase()}. ${et.eq}. Frasco: ${et.cor_txt}. Amido: ${et.amido ? 'já adicionado' : 'ainda não'}. ${et.nota}`);
  const escolheModo = (i: number) => { m = i; e = 0; };
</script>

<section class="fig" data-area="redox" aria-label="Ciclo iodométrico e papel do amido">
  <div class="grupo" role="group" aria-label={`Procedimento. ${descricao}`}>
    {#each MODOS as x, i (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={m === i} onclick={() => escolheModo(i)}>{x.rot}</button>
    {/each}
  </div>
  <Passo rotulo="Etapa" valor={`${iE + 1} de ${modo.etapas.length}`} indice={iE} total={modo.etapas.length} aoMudar={(i) => (e = i)} />

  <div class="cena">
    <svg viewBox="0 0 120 130" width="150" height="162" role="img" aria-label={`Frasco: ${et.cor_txt}; amido ${et.amido ? 'presente' : 'ausente'}`}>
      <defs>
        <clipPath id="frasco-redox"><path d="M46 8 H74 V44 L108 112 Q112 122 100 122 H20 Q8 122 12 112 L46 44 Z" /></clipPath>
        <pattern id="hachura-redox" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="hach" /></pattern>
      </defs>
      <g clip-path="url(#frasco-redox)">
        <rect x="0" y="62" width="120" height="70" class={`liq ${et.cor}`} />
        {#if et.cor === 'azul'}<rect x="0" y="62" width="120" height="70" fill="url(#hachura-redox)" />{/if}
        {#if et.cor === 'turvo'}<circle cx="40" cy="108" r="3" class="pt" /><circle cx="60" cy="100" r="3" class="pt" /><circle cx="78" cy="110" r="3" class="pt" /><circle cx="52" cy="114" r="3" class="pt" />{/if}
      </g>
      <path d="M46 8 H74 V44 L108 112 Q112 122 100 122 H20 Q8 122 12 112 L46 44 Z" class="vidro" />
    </svg>
    <div class="texto">
      <p class="titulo">{et.titulo}</p>
      <p class="eq">{et.eq}</p>
      <p class="cor"><strong>Frasco:</strong> {et.cor_txt}. <strong>Amido:</strong> {et.amido ? 'já adicionado' : 'ainda não'}.</p>
      <p class="nota">{et.nota}</p>
    </div>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Seção 20B.2 (p. 572–574), Tab. 20.2 (p. 574), Tab. 20.6 (p. 585). Exemplos numéricos nossos. Segurança: o frasco de iodo não leva rolha de cortiça ou borracha (p. 585); perigo do iodo e descarte: [PENDENTE_FONTE].</p>
</section>

<style>
  .fig { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .cena { display: flex; flex-wrap: wrap; gap: var(--espaco-3); align-items: flex-start; max-width: 46rem; }
  .texto { flex: 1 1 16rem; min-width: 0; display: grid; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); min-height: 11rem; align-content: start; }
  .texto p { margin: 0; }
  .titulo { font-weight: 700; color: var(--texto); }
  .eq { font-family: var(--fonte-mono); color: var(--texto); }
  .nota { color: var(--texto-secundario); }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2; }
  .liq.marrom { fill: var(--elementos); fill-opacity: 0.55; }
  .liq.amarelo { fill: var(--solidos); fill-opacity: 0.35; }
  .liq.azul { fill: var(--destaque); fill-opacity: 0.8; }
  .liq.incolor { fill: var(--superficie); fill-opacity: 0.2; }
  .liq.turvo { fill: var(--texto-secundario); fill-opacity: 0.25; }
  .pt { fill: var(--texto-secundario); }
  .hach { stroke: var(--superficie); stroke-width: 1.5; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .rodape { color: var(--texto-secundario); }
</style>
