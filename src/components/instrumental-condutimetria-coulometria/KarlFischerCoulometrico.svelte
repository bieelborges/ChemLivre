<script lang="ts">
  // ============================================================
  // KarlFischerCoulometrico.svelte — cena 6 do M11: traços de água por Karl Fischer coulométrico.
  // Química: no reagente com KI, o I₂ é gerado no ânodo (2 I⁻ → I₂ + 2 e⁻) e consome a água com 1 I₂ : 1 H₂O em excesso de metanol (Fund8, Seção 20C.5, p. 589; Inst5, p. 564).
  // Logo 2 e⁻ ≡ 1 H₂O: m(H₂O) = Q·18,015/(2F). A conta é NOSSA. Segurança (GHS metanol/SO₂/I₂/imidazola): capela, EPIs e descarte institucional.
  // Interação: dois passos escolhem corrente e tempo até o ponto final (a corrente cai quando acaba a água). Sem animação.
  // Props: descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { KARL_FISCHER, aguaKarlFischerMicrogramas, fmt } from '../../lib/instrumental-condutimetria-coulometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const CORRENTES = [5, 10, 20, 50];
  const TEMPOS = [5, 20, 60, 120, 300];
  let iI = $state(1);
  let iT = $state(1);
  const ug = $derived(aguaKarlFischerMicrogramas(CORRENTES[iI], TEMPOS[iT]));
  const q = $derived((CORRENTES[iI] / 1000) * TEMPOS[iT]);
  const nSitios = $derived(Math.max(1, Math.min(20, Math.round(Math.log10(Math.max(ug, 1)) * 5))));
</script>

<section class="painel" data-area="redox" aria-label="Karl Fischer coulométrico" aria-describedby={`${uid}-d`}>
  <svg viewBox="0 0 320 120" role="img" aria-label={`Esquema: no ânodo o iodeto vira iodo, I₂, com 2 elétrons; cada I₂ consome 1 H₂O. A carga de ${fmt(q, 3)} coulombs corresponde a ${fmt(ug, 1)} microgramas de água.`}>
    <rect x="40" y="14" width="240" height="90" class="sol" />
    <rect x="70" y="8" width="10" height="70" class="el" /><rect x="240" y="8" width="10" height="70" class="el" />
    <text x="75" y="96" text-anchor="middle" class="t">ânodo</text><text x="245" y="96" text-anchor="middle" class="t">cátodo</text>
    <text x="160" y="34" text-anchor="middle" class="t forte">2 I⁻ → I₂ + 2 e⁻</text>
    <text x="160" y="52" text-anchor="middle" class="t">I₂ + H₂O (1 : 1, excesso de metanol)</text>
    {#each Array.from({ length: nSitios }, (_, k) => k) as k (k)}
      <circle cx={100 + (k % 10) * 12} cy={64 + Math.floor(k / 10) * 12} r="4" class="agua" />
    {/each}
  </svg>
  <div class="controles">
    <Passo rotulo="Corrente" valor={`${CORRENTES[iI]} mA`} indice={iI} total={CORRENTES.length} aoMudar={(i) => (iI = i)} />
    <Passo rotulo="Tempo" valor={`${TEMPOS[iT]} s`} indice={iT} total={TEMPOS.length} aoMudar={(i) => (iT = i)} />
  </div>
  <p class="leitura" aria-live="polite">{CORRENTES[iI]} mA por {TEMPOS[iT]} s dão Q = {fmt(q, 3)} C. Com 2 mol de e⁻ para cada mol de H₂O, a amostra tinha {fmt(ug, 1)} µg de água ({fmt(ug / 1000, 3)} mg). Duplicar a corrente ou o tempo duplica a água.</p>
  <p class="rodape">Estequiometria 1 I₂ : 1 H₂O em excesso de metanol; pode variar de 1:1 a 2:1 conforme ácidos e bases presentes (Fund8, p. 589). Segurança (GHS: metanol H225/H301/H311/H331/H370, SO₂ H314/H331, I₂ H372/H400): usar capela, EPIs e seguir o descarte da sua instituição.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 36rem; }
  svg { display: block; width: 100%; height: auto; }
  .sol { fill: var(--superficie); stroke: var(--borda); }
  .el { fill: var(--texto-secundario); }
  .agua { fill: var(--area); }
  .t { font-size: 12px; fill: var(--texto); }
  .t.forte { font-weight: 700; }
  .controles { display: grid; gap: var(--espaco-2); }
  .leitura { margin: 0; min-height: 5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
