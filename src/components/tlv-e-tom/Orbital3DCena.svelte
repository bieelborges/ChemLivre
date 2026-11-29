<script lang="ts">
  // Orbital3DCena.svelte — a cena 3D: as duas fases do orbital (malhas
  // geradas em src/lib/tom-orbitais.ts), os núcleos, os eixos e os sinais.
  // No Three.js o eixo "para cima" é o y; no orbital, o eixo da ligação é
  // o z. Por isso o grupo gira −90° em x: o z do orbital fica de pé na tela.
  import { T } from '@threlte/core';
  import { OrbitControls, HTML } from '@threlte/extras';
  import { BufferAttribute, BufferGeometry, DoubleSide, FrontSide } from 'three';
  import { lobulos, corte, noEspaco, type Malha } from '../../lib/tom-orbitais';

  let { tipo, cores }: { tipo: string; cores: Record<string, string> } = $props();

  const TAMANHO = 4; // o orbital é escalado para caber em ±4 unidades da cena
  const l = $derived(lobulos(tipo, 40));
  const c = $derived(corte(tipo, 60));
  const s = $derived(TAMANHO / l.L);

  function geometria(m: Malha) {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(m.posicoes, 3));
    g.setAttribute('normal', new BufferAttribute(m.normais, 3));
    return g;
  }
  const gMais = $derived(geometria(l.positivo));
  const gMenos = $derived(geometria(l.negativo));
  // libera a memória da placa de vídeo quando o orbital muda
  $effect(() => {
    const a = gMais;
    const b = gMenos;
    return () => {
      a.dispose();
      b.dispose();
    };
  });
  const marcas = $derived(c.marcas.map((m) => ({ pos: noEspaco(c.plano, m.u * s, m.v * s), sinal: m.sinal })));
  const casca = $derived(tipo.includes('2s'));
  const E = TAMANHO + 0.6; // comprimento dos eixos
</script>

<T.PerspectiveCamera makeDefault position={[7, 5, 9]} fov={40}>
  <OrbitControls enableDamping enablePan={false} minDistance={5} maxDistance={20} />
</T.PerspectiveCamera>
<T.AmbientLight intensity={1.1} />
<T.DirectionalLight position={[4, 6, 5]} intensity={1.6} />
<T.DirectionalLight position={[-5, -3, -4]} intensity={0.5} />

<T.Group rotation={[-Math.PI / 2, 0, 0]}>
  <T.Group scale={s}>
    <!-- superfícies opacas (a transparência numa malha só embaralha a ordem dos triângulos);
         exceção: nos orbitais com 2s, a fase de fora é uma CASCA que esconderia a de dentro,
         então ela fica translúcida e é desenhada por último -->
    <T.Mesh geometry={gMais} renderOrder={1}>
      <T.MeshStandardMaterial color={cores.mais} roughness={0.45} side={DoubleSide} />
    </T.Mesh>
    <T.Mesh geometry={gMenos} renderOrder={2}>
      {#if casca}
        <T.MeshStandardMaterial color={cores.menos} roughness={0.45} side={FrontSide} transparent opacity={0.3} depthWrite={false} />
      {:else}
        <T.MeshStandardMaterial color={cores.menos} roughness={0.45} side={DoubleSide} />
      {/if}
    </T.Mesh>
    {#each l.nucleos as n}
      <T.Mesh position={n}>
        <T.SphereGeometry args={[0.12 / s, 16, 16]} />
        <T.MeshStandardMaterial color={cores.texto} />
      </T.Mesh>
    {/each}
  </T.Group>

  <!-- eixos x, y, z (finos, na cor da borda) -->
  {#each [[[E, 0, 0], [0, 0, -Math.PI / 2], 'x'], [[0, E, 0], [0, 0, 0], 'y'], [[0, 0, E], [Math.PI / 2, 0, 0], 'z']] as const as [ponta, giro, nome]}
    <T.Mesh rotation={giro as [number, number, number]}>
      <T.CylinderGeometry args={[0.012, 0.012, 2 * E, 6]} />
      <T.MeshBasicMaterial color={cores.eixo} />
    </T.Mesh>
    <HTML position={ponta as [number, number, number]} center pointerEvents="none">
      <span class="eixo" style:color={cores.texto}>{nome}</span>
    </HTML>
  {/each}

  {#each marcas as m}
    <HTML position={m.pos} center pointerEvents="none">
      <span class="sinal" style:color={cores.texto}>{m.sinal > 0 ? '+' : '−'}</span>
    </HTML>
  {/each}
</T.Group>

<style>
  .eixo,
  .sinal {
    font-family: var(--fonte-mono);
    font-weight: 700;
    user-select: none;
  }
  .sinal {
    display: grid;
    place-items: center;
    width: 1.4em;
    height: 1.4em;
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    opacity: 0.85;
  }
  .eixo {
    font-size: var(--tamanho-legenda);
  }
</style>
