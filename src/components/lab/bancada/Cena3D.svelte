<script lang="ts">
  // ============================================================
  // Cena3D.svelte — a bancada em 3D (Threlte). Baixada só no clique.
  // EM ESCALA (docs/ESPECIFICACOES.md): cubeta 12,5×12,5×45 mm
  // (Mettler-Toledo) e béquer de 50 mL Ø42×62 mm (DIN EN ISO 3819).
  // ESQUEMA, FORA DE ESCALA: o espectrofotômetro (não há medidas
  // publicadas da carcaça) com os componentes do Skoog, cap. 13:
  // lâmpada → rede de difração → cubeta → fotodetector.
  // Unidade da cena: 1 = 10 mm.
  // ============================================================
  import { onMount } from 'svelte';
  import { Canvas, T } from '@threlte/core';
  import { OrbitControls } from '@threlte/extras';
  import dados from '../../../data/lab/co-acac3-bancada.json';
  import co from '../../../data/co-acac3.json';
  import { corDaSolucao, hex } from '../../../lab/modelos/cor';
  import type { Bancada } from '../../../lab/motor/bancada.svelte';

  let { b }: { b: Bancada } = $props();
  const cub = dados.cubeta;
  const beq = dados.bequer_50mL;
  const s = 0.1; // mm → unidade da cena

  let cores = $state<Record<string, string> | null>(null);
  onMount(() => {
    const t = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const ler = () => (cores = { texto: t('--texto'), sec: t('--texto-secundario'), sup: t('--superficie'), destaque: t('--destaque'), aviso: t('--aviso'), borda: t('--borda') });
    ler();
    const obs = new MutationObserver(ler);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
    return () => obs.disconnect();
  });

  // cor do líquido na cubeta, calculada pelo espectro
  const cNaCubeta = $derived(b.cubeta.tipo === 'padrao' ? b.padroes[b.cubeta.k] : b.cubeta.tipo === 'amostra' ? b.cAmostraVerdadeira : 0);
  const corLiquido = $derived(hex(corDaSolucao(co.curva_visivel_etanol.pontos, cNaCubeta / 1000, 1)));
  const temCubeta = $derived(b.cubeta.tipo !== 'vazia');
  const corBequer = $derived(hex(corDaSolucao(co.curva_visivel_etanol.pontos, b.cAmostraVerdadeira / 1000, beq.diametro_mm / 10)));
</script>

<div class="cena">
  {#if cores}
    <Canvas>
      <T.PerspectiveCamera makeDefault position={[14, 10, 16]} fov={40}>
        <OrbitControls enableDamping target={[0, 2, 0]} />
      </T.PerspectiveCamera>
      <T.AmbientLight intensity={0.7} />
      <T.DirectionalLight position={[10, 20, 10]} intensity={1.2} />

      <!-- ESQUEMA do espectrofotômetro (fora de escala): caixa aberta -->
      <T.Mesh position={[0, -0.3, 0]}>
        <T.BoxGeometry args={[18, 0.6, 6]} />
        <T.MeshStandardMaterial color={cores.borda} />
      </T.Mesh>
      <!-- lâmpada -->
      <T.Mesh position={[-7.5, 1.5, 0]}>
        <T.SphereGeometry args={[0.8, 24, 16]} />
        <T.MeshStandardMaterial color={cores.aviso} emissive={cores.aviso} emissiveIntensity={0.6} />
      </T.Mesh>
      <!-- rede de difração -->
      <T.Mesh position={[-3.5, 1.5, 0]} rotation={[0, Math.PI / 5, 0]}>
        <T.BoxGeometry args={[0.2, 2, 2]} />
        <T.MeshStandardMaterial color={cores.sec} metalness={0.6} roughness={0.3} />
      </T.Mesh>
      <!-- feixe -->
      <T.Mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <T.CylinderGeometry args={[0.08, 0.08, 15, 8]} />
        <T.MeshBasicMaterial color={cores.destaque} transparent opacity={b.zeroFeito || temCubeta ? 0.8 : 0.25} />
      </T.Mesh>
      <!-- fotodetector -->
      <T.Mesh position={[7.5, 1.5, 0]}>
        <T.BoxGeometry args={[0.6, 2, 2]} />
        <T.MeshStandardMaterial color={cores.texto} />
      </T.Mesh>

      <!-- CUBETA EM ESCALA (12,5 × 12,5 × 45 mm) -->
      {#if temCubeta}
        <T.Mesh position={[1.5, (cub.externo_mm[2] * s) / 2, 0]}>
          <T.BoxGeometry args={[cub.externo_mm[0] * s, cub.externo_mm[2] * s, cub.externo_mm[0] * s]} />
          <T.MeshStandardMaterial color={cores.sup} transparent opacity={0.3} />
        </T.Mesh>
        <T.Mesh position={[1.5, (cub.externo_mm[2] * s * 0.7) / 2, 0]}>
          <T.BoxGeometry args={[cub.externo_mm[0] * s * 0.84, cub.externo_mm[2] * s * 0.7, cub.externo_mm[0] * s * 0.84]} />
          <T.MeshStandardMaterial color={b.cubeta.tipo === 'branco' ? cores.sup : corLiquido} transparent opacity={0.85} />
        </T.Mesh>
      {:else}
        <!-- bloqueador no feixe (0% T) -->
        <T.Mesh position={[1.5, 1.5, 0]}>
          <T.BoxGeometry args={[0.3, 2.4, 2.4]} />
          <T.MeshStandardMaterial color={cores.texto} />
        </T.Mesh>
      {/if}

      <!-- BÉQUER DE 50 mL EM ESCALA (Ø42 × 62 mm), com a solução do produto -->
      <T.Mesh position={[0, (beq.altura_max_mm * s) / 2, 7]}>
        <T.CylinderGeometry args={[(beq.diametro_mm * s) / 2, (beq.diametro_mm * s) / 2, beq.altura_max_mm * s, 40, 1, true]} />
        <T.MeshStandardMaterial color={cores.sup} transparent opacity={0.3} side={2} />
      </T.Mesh>
      <T.Mesh position={[0, (beq.altura_max_mm * s * 0.45) / 2, 7]}>
        <T.CylinderGeometry args={[(beq.diametro_mm * s) / 2 - 0.1, (beq.diametro_mm * s) / 2 - 0.1, beq.altura_max_mm * s * 0.45, 40]} />
        <T.MeshStandardMaterial color={corBequer} transparent opacity={0.85} />
      </T.Mesh>
    </Canvas>
  {/if}
</div>
<p class="legenda">
  Cubeta (12,5 × 12,5 × 45 mm) e béquer de 50 mL (Ø 42 × 62 mm) em escala. O espectrofotômetro é um
  <strong>esquema fora de escala</strong>: lâmpada → rede de difração → cubeta → fotodetector (Skoog, cap. 13).
  Arraste para girar.
</p>

<style>
  .cena {
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: var(--raio-sm);
    background: var(--fundo);
    touch-action: none;
  }
</style>
