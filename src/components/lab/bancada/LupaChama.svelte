<script lang="ts">
  // ============================================================
  // LupaChama.svelte — visão atômica na chama:
  // átomo de Na (ou elemento ativo) excitado termicamente e decaindo com emissão de fóton hν,
  // acompanhado do diagrama de níveis 3s–3p com seta na cor correspondente.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { energiaFoton } from '../../../lab/modelos/espectro-chama';

  let { corHex = '#facc15', lambdaNm = 589.59, simbolo = 'Na' }: { corHex?: string; lambdaNm?: number; simbolo?: string } = $props();
  const energia = $derived(energiaFoton(lambdaNm));
</script>

<div class="lupa-chama" role="img" aria-label={`Diagrama de níveis de energia para ${simbolo}: retorno ao estado fundamental emite fóton em ${fmt(lambdaNm, 1)} nm (${fmt(energia.ev, 2)} eV)`}>
  <svg viewBox="0 0 220 120" width="220" height="120">
    <rect x="2" y="2" width="216" height="116" rx="8" fill="#0f172a" stroke="#334155" />
    <!-- Diagrama 3s - 3p -->
    <line x1="22" y1="30" x2="96" y2="30" stroke="#94a3b8" stroke-width="2" />
    <text x="102" y="34" fill="#cbd5e1" font-size="10" font-family="monospace">{simbolo}* (3p)</text>
    <line x1="22" y1="92" x2="96" y2="92" stroke="#94a3b8" stroke-width="2" />
    <text x="102" y="96" fill="#cbd5e1" font-size="10" font-family="monospace">{simbolo} (3s)</text>

    <!-- Seta de excitação térmica (sobe) -->
    <line x1="42" y1="88" x2="42" y2="36" stroke="#f97316" stroke-width="1.8" stroke-dasharray="3 2" />
    <polygon points="42,32 38,40 46,40" fill="#f97316" />
    <text x="36" y="64" text-anchor="end" fill="#fdba74" font-size="9">calor</text>

    <!-- Seta de emissão de fóton (desce na cor real) -->
    <line x1="74" y1="34" x2="74" y2="86" stroke={corHex} stroke-width="2.5" />
    <polygon points="74,90 70,82 78,82" fill={corHex} />
    <text x="84" y="64" fill={corHex} font-size="10" font-family="monospace" font-weight="bold">hν</text>

    <!-- Legenda quantitativa -->
    <text x="110" y="110" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-family="monospace">
      λ = {fmt(lambdaNm, 1)} nm · ΔE = {fmt(energia.ev, 2)} eV
    </text>
  </svg>
</div>

<style>
  .lupa-chama { pointer-events: none; }
  svg { display: block; border-radius: 8px; box-shadow: 0 8px 20px rgb(0 0 0 / 0.35); }
</style>
