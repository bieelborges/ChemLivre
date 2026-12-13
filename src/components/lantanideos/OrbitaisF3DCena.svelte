<script lang="ts">
  // OrbitaisF3DCena.svelte — as duas fases de um orbital f em 3D.
  // A malha vem do "marching tetrahedra" de src/lib/tom-orbitais.ts (o mesmo do módulo 4),
  // aplicado à função ψ = R₄f · Y₃ₘ de src/lib/lantanideos.ts. No Three.js o eixo "para cima" é o y;
  // o grupo gira −90° em x para o z do orbital ficar de pé na tela (regra 8: z na vertical).
  import { T } from '@threlte/core';
  import { OrbitControls, HTML } from '@threlte/extras';
  import { BufferAttribute, BufferGeometry, DoubleSide } from 'three';
  import { isosuperficie, type Malha } from '../../lib/tom-orbitais';
  import { orbitalF } from '../../lib/lantanideos';

  let { m, cores }: { m: number; cores: Record<string, string> } = $props();

  const L = 32; // mesma caixa do contorno (a₀)
  const N = 40; // pontos por aresta da grade
  const FRACAO = 0.2; // mesmo limite do contorno: 20% do maior |ψ|
  const TAMANHO = 4;
  const s = TAMANHO / L;

  function maior(f: (x: number, y: number, z: number) => number) {
    let max = 0;
    const h = (2 * L) / N;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) for (let k = 0; k <= N; k++) max = Math.max(max, Math.abs(f(-L + i * h, -L + j * h, -L + k * h)));
    return max;
  }
  const malhas = $derived.by(() => {
    const psi = orbitalF(m).psi;
    const iso = FRACAO * maior(psi);
    return { mais: isosuperficie(psi, L, N, iso, 1), menos: isosuperficie(psi, L, N, iso, -1) };
  });
  function geometria(mm: Malha) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(mm.posicoes, 3));
    g.setAttribute('normal', new BufferAttribute(mm.normais, 3));
    return g;
  }
  const gMais = $derived(geometria(malhas.mais));
  const gMenos = $derived(geometria(malhas.menos));
  $effect(() => {
    const a = gMais;
    const b = gMenos;
    return () => {
      a.dispose();
      b.dispose();
    };
  });
  const E = TAMANHO + 0.6;
</script>

<T.PerspectiveCamera makeDefault position={[7, 5, 9]} fov={40}>
  <OrbitControls enableDamping enablePan={false} minDistance={5} maxDistance={20} />
</T.PerspectiveCamera>
<T.AmbientLight intensity={1.1} />
<T.DirectionalLight position={[4, 6, 5]} intensity={1.6} />
<T.DirectionalLight position={[-5, -3, -4]} intensity={0.5} />

<T.Group rotation={[-Math.PI / 2, 0, 0]}>
  <T.Group scale={s}>
    <T.Mesh geometry={gMais}>
      <T.MeshStandardMaterial color={cores.mais} roughness={0.45} side={DoubleSide} />
    </T.Mesh>
    <T.Mesh geometry={gMenos}>
      <T.MeshStandardMaterial color={cores.menos} roughness={0.45} side={DoubleSide} />
    </T.Mesh>
    <T.Mesh>
      <T.SphereGeometry args={[0.12 / s, 16, 16]} />
      <T.MeshStandardMaterial color={cores.texto} />
    </T.Mesh>
  </T.Group>

  {#each [[[E, 0, 0], [0, 0, -Math.PI / 2], 'x'], [[0, E, 0], [0, 0, 0], 'y'], [[0, 0, E], [Math.PI / 2, 0, 0], 'z']] as const as [ponta, giro, nome]}
    <T.Mesh rotation={giro as [number, number, number]}>
      <T.CylinderGeometry args={[0.012, 0.012, 2 * E, 6]} />
      <T.MeshBasicMaterial color={cores.eixo} />
    </T.Mesh>
    <HTML position={ponta as [number, number, number]} center pointerEvents="none">
      <span class="eixo" style:color={cores.texto}>{nome}</span>
    </HTML>
  {/each}
</T.Group>

<style>
  .eixo {
    font-family: var(--fonte-mono);
    font-weight: 700;
    font-size: var(--tamanho-legenda);
    user-select: none;
  }
</style>
