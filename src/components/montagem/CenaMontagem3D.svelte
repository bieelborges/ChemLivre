<script lang="ts">
  // CenaMontagem3D.svelte — a cena 3D da montagem (Threlte = Three.js para Svelte).
  // Desenha o átomo central, os elétrons, os ligantes, as ligações e os
  // lóbulos dos pares isolados. As regras vêm de montagem.svelte.ts.
  import { T } from '@threlte/core';
  import { OrbitControls, interactivity } from '@threlte/extras';
  import { Vector3, Quaternion } from 'three';
  import type { Montagem, Ref } from '../../lib/montagem.svelte';
  import desenho from '../../data/elementos-desenho.json';

  let { m, cores }: { m: Montagem; cores: Record<string, string> } = $props();
  interactivity(); // liga os cliques nos objetos 3D

  const el = (s: string) => desenho.elementos[s as keyof typeof desenho.elementos];
  const rCentral = (el(m.ex.central).raio_pm / 100) * 0.6;
  const rLigante = (el(m.ex.ligante).raio_pm / 100) * 0.6;
  const rAnel = rCentral + 0.28;
  const dLig = 3.0;

  // Direções bem espalhadas numa esfera (espiral de Fibonacci).
  function direcoes(n: number): Vector3[] {
    const out: Vector3[] = [];
    const ouro = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < n; k++) {
      const y = n === 1 ? 0 : 1 - (k / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      out.push(new Vector3(Math.cos(ouro * k) * r, y, Math.sin(ouro * k) * r));
    }
    return out;
  }
  const vagas = direcoes(8).map((d) => d.clone().multiplyScalar(rAnel));
  const dirLigAntes = direcoes(m.ex.n).map((d) => d.clone().applyAxisAngle(new Vector3(1, 0, 0), 0.4));

  // ---------- "Organizar pela repulsão": anima de 0 (montagem) a 1 (VSEPR) ----------
  let t = $state(0);
  let quadro = 0;
  $effect(() => {
    if (!m.organizado) {
      t = 0;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      t = 1;
      return;
    }
    const inicio = performance.now();
    const passo = (agora: number) => {
      const x = Math.min((agora - inicio) / 1100, 1);
      t = 1 - Math.pow(1 - x, 3);
      if (x < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  });
  // Mistura duas direções e volta a ter comprimento 1 (caminho suave).
  const misturar = (a: Vector3, b: Vector3, s: number) => {
    const v = a.clone().lerp(b, s);
    return v.length() < 1e-3 ? b.clone() : v.normalize();
  };
  const alvoLig = $derived(m.arranjoFinal.ligantes.map((d) => new Vector3(...d)));
  const alvoIso = $derived(m.arranjoFinal.isolados.map((d) => new Vector3(...d)));
  // Direção ATUAL de cada ligante.
  const dirLig = $derived(dirLigAntes.map((d, j) => (t === 0 || !alvoLig[j] ? d : misturar(d, alvoLig[j], t))));
  const posLig = (j: number) => dirLig[j].clone().multiplyScalar(dLig);
  const eLig = (j: number) => posLig(j).sub(dirLig[j].clone().multiplyScalar(rLigante + 0.22));
  // Pares do ligante (esmaecidos): em volta, do lado de fora.
  const paresLig = (j: number) => {
    const centro = posLig(j);
    const lateral = new Vector3(0, 1, 0).cross(dirLig[j]).normalize();
    if (lateral.length() < 0.1) lateral.set(1, 0, 0);
    const out: Vector3[] = [];
    const nPares = (m.Vligante - 1) / 2;
    for (let k = 1; k <= nPares; k++) {
      const giro = (k * 2 * Math.PI) / (nPares + 1);
      const d = dirLig[j].clone().multiplyScalar(-1).applyAxisAngle(lateral, giro);
      for (const s of [-0.18, 0.18]) out.push(centro.clone().add(d.clone().applyAxisAngle(dirLig[j], s).multiplyScalar(rLigante + 0.2)));
    }
    return out;
  };

  // Cilindro entre dois pontos: posição no meio, comprimento e rotação.
  function cilindro(a: Vector3, b: Vector3) {
    const meio = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().normalize());
    return { pos: meio.toArray() as [number, number, number], q: [q.x, q.y, q.z, q.w] as [number, number, number, number], comp: dir.length() };
  }
  // Lóbulo do par isolado: um elipsoide para fora, entre os dois elétrons.
  function lobulo(k: number) {
    const d = dirIsolados[k];
    const pos = d.clone().multiplyScalar(rAnel + 0.35);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d);
    return { pos: pos.toArray() as [number, number, number], q: [q.x, q.y, q.z, q.w] as [number, number, number, number] };
  }
  // Direção de cada par isolado: oposta à soma das ligações e dos pares
  // anteriores (onde há mais espaço; prévia da repulsão do VSEPR).
  // Depois de organizar, vai até a direção do VSEPR.
  const dirIsoladosAntes = $derived.by(() => {
    const out: Vector3[] = [];
    for (let k = 0; k < m.isolados.length; k++) {
      const soma = new Vector3();
      for (let j = 0; j < m.ligantes; j++) soma.add(dirLigAntes[j]);
      out.forEach((d) => soma.add(d));
      let d = soma.multiplyScalar(-1);
      if (d.length() < 0.2) d = new Vector3(0, 0, 1).applyAxisAngle(new Vector3(0, 1, 0), k * 2.1);
      out.push(d.normalize());
    }
    return out;
  });
  const dirIsolados = $derived(dirIsoladosAntes.map((d, k) => (t === 0 || !alvoIso[k] ? d : misturar(d, alvoIso[k], t))));
  // Posição de cada elétron do central: ligado → virado para o seu ligante;
  // em par isolado → na direção do par; livre → na sua vaga.
  const posEletron = (i: number): Vector3 => {
    const l = m.ligacoes.find((x) => x.i === i);
    if (l) return dirLig[l.j].clone().multiplyScalar(rAnel);
    const k = m.isolados.findIndex((p) => p.includes(i));
    if (k >= 0) {
      const d = dirIsolados[k];
      const lado = new Vector3(0, 1, 0).cross(d);
      if (lado.length() < 0.1) lado.set(1, 0, 0);
      lado.normalize().multiplyScalar(m.isolados[k][0] === i ? -0.12 : 0.12);
      return d.clone().multiplyScalar(rAnel).add(lado);
    }
    return vagas[i];
  };
  // Setas de dipolo (convenção IUPAC: do δ− para o δ+), deslocadas ao lado
  // de cada ligação para não cobrir a vareta. Só aparecem depois da previsão.
  const setas = $derived.by(() => {
    if (!m.previsao) return [];
    return m.ligacoes.map((l) => {
      const a = new Vector3(); // centro do átomo central
      const b = posLig(l.j);
      const ab = b.clone().sub(a).normalize();
      let lado = new Vector3(0, 1, 0).cross(ab);
      if (lado.length() < 0.1) lado = new Vector3(1, 0, 0).cross(ab);
      lado.normalize().multiplyScalar(0.42);
      const inicio = m.deltaNegativo === 'ligante' ? b.clone().sub(ab.clone().multiplyScalar(rLigante + 0.15)) : ab.clone().multiplyScalar(rCentral + 0.15);
      const fim = m.deltaNegativo === 'ligante' ? ab.clone().multiplyScalar(rCentral + 0.15) : b.clone().sub(ab.clone().multiplyScalar(rLigante + 0.15));
      inicio.add(lado);
      fim.add(lado);
      // haste (cilindro) até a base da ponta, e ponta (cone) apontando para o δ+
      const ponta = 0.32;
      const dir = fim.clone().sub(inicio).normalize();
      const baseDaPonta = fim.clone().sub(dir.clone().multiplyScalar(ponta));
      const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir);
      return {
        haste: cilindro(inicio, baseDaPonta),
        ponta: { pos: baseDaPonta.add(dir.clone().multiplyScalar(ponta / 2)).toArray() as [number, number, number], q: [q.x, q.y, q.z, q.w] as [number, number, number, number], comp: ponta },
      };
    });
  });
  const clicar = (e: { stopPropagation: () => void }, r: Ref) => {
    e.stopPropagation();
    m.clicar(r);
  };
  const corEletron = (i: number) =>
    m.estaSelecionado({ tipo: 'central', i }) ? cores.selecao : m.estadoEletron(i) === 'livre' ? cores.texto : m.estadoEletron(i) === 'ligado' ? cores.destaque : cores.secundario;
</script>

<T.PerspectiveCamera makeDefault position={[0, 2, 12]} fov={40}>
  <OrbitControls enableDamping enablePan={false} minDistance={6} maxDistance={18} />
</T.PerspectiveCamera>
<T.AmbientLight intensity={1.2} />
<T.DirectionalLight position={[4, 6, 5]} intensity={1.6} />

<!-- átomo central -->
<T.Mesh>
  <T.SphereGeometry args={[rCentral, 40, 40]} />
  <T.MeshStandardMaterial color={cores.central} roughness={0.55} />
</T.Mesh>

<!-- elétrons do central (área de clique maior e invisível em volta de cada um) -->
{#each Array(m.eletrons) as _, i}
  <T.Group position={posEletron(i).toArray()} onclick={(e: { stopPropagation: () => void }) => clicar(e, { tipo: 'central', i })}>
    <T.Mesh>
      <T.SphereGeometry args={[0.1, 20, 20]} />
      <T.MeshStandardMaterial color={corEletron(i)} />
    </T.Mesh>
    <T.Mesh>
      <T.SphereGeometry args={[0.26, 12, 12]} />
      <T.MeshBasicMaterial transparent opacity={m.estaSelecionado({ tipo: 'central', i }) ? 0.35 : 0} color={cores.selecao} />
    </T.Mesh>
  </T.Group>
{/each}

<!-- ligantes -->
{#each Array(m.ligantes) as _, j}
  <T.Mesh position={posLig(j).toArray()}>
    <T.SphereGeometry args={[rLigante, 32, 32]} />
    <T.MeshStandardMaterial color={cores.ligante} roughness={0.55} />
  </T.Mesh>
  {#each paresLig(j) as q}
    <T.Mesh position={q.toArray()}>
      <T.SphereGeometry args={[0.06, 12, 12]} />
      <T.MeshStandardMaterial color={cores.secundario} transparent opacity={0.35} />
    </T.Mesh>
  {/each}
  <T.Group position={eLig(j).toArray()} onclick={(e: { stopPropagation: () => void }) => clicar(e, { tipo: 'ligante', j })}>
    <T.Mesh>
      <T.SphereGeometry args={[0.1, 20, 20]} />
      <T.MeshStandardMaterial color={m.estaSelecionado({ tipo: 'ligante', j }) ? cores.selecao : cores.destaque} />
    </T.Mesh>
    <T.Mesh>
      <T.SphereGeometry args={[0.26, 12, 12]} />
      <T.MeshBasicMaterial transparent opacity={m.estaSelecionado({ tipo: 'ligante', j }) ? 0.35 : 0} color={cores.selecao} />
    </T.Mesh>
  </T.Group>
{/each}

<!-- ligações -->
{#each m.ligacoes as l}
  {@const c = cilindro(posEletron(l.i), eLig(l.j))}
  <T.Mesh position={c.pos} quaternion={c.q}>
    <T.CylinderGeometry args={[0.05, 0.05, c.comp, 12]} />
    <T.MeshStandardMaterial color={cores.texto} />
  </T.Mesh>
{/each}

<!-- setas de dipolo (IUPAC: δ− → δ+) -->
{#each setas as s}
  <T.Mesh position={s.haste.pos} quaternion={s.haste.q}>
    <T.CylinderGeometry args={[0.04, 0.04, s.haste.comp, 12]} />
    <T.MeshStandardMaterial color={cores.selecao} />
  </T.Mesh>
  <T.Mesh position={s.ponta.pos} quaternion={s.ponta.q}>
    <T.ConeGeometry args={[0.12, s.ponta.comp, 16]} />
    <T.MeshStandardMaterial color={cores.selecao} />
  </T.Mesh>
{/each}

<!-- pares isolados: lóbulo translúcido -->
{#each m.isolados as _, k}
  {@const lb = lobulo(k)}
  <T.Mesh position={lb.pos} quaternion={lb.q} scale={[0.32, 0.55, 0.32]}>
    <T.SphereGeometry args={[1, 24, 24]} />
    <T.MeshStandardMaterial color={cores.lobulo} transparent opacity={0.3} roughness={0.8} depthWrite={false} />
  </T.Mesh>
{/each}
