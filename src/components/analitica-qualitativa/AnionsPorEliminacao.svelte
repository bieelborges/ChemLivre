<script lang="ts">
  // Cena 6: quatro porções da mesma incógnita; cada resposta risca os ânions que não a explicam.
  import { ANIONS, TUBO_DO_TESTE, compativeis, impedimento, observar, type Anion, type Teste } from '../../lib/analitica-qualitativa';
  import MesaDeTubos from './MesaDeTubos.svelte';
  let { descricao }: { descricao: string } = $props();
  const INICIO = 'Os quatro tubos têm a mesma solução, com um só destes sete ânions. Pingue um reagente e veja quem sai da lista.';
  let x = $state<Anion>(ANIONS[1]), feitos = $state<Teste[]>([]), msg = $state(INICIO);
  const restam = $derived(compativeis(x, feitos));
  const viu = (t: Teste) => feitos.includes(t) ? observar(x, t) : null;
  const tubos = $derived.by(() => {
    const ba = viu('bario') === 'sólido branco' && viu('bario-acido') !== 'sólido dissolve';
    const ag = viu('prata')?.startsWith('sólido') && viu('nh3-6') !== 'sólido dissolve' && viu('nh3-15') !== 'sólido dissolve';
    return [
      { id: 'gas', nome: 'ácido', cor: 'agua', nivel: 0.65, solidos: [], bolhas: viu('hcl') === 'bolhas' },
      { id: 'bario', nome: 'bário', cor: 'agua', nivel: 0.65, solidos: ba ? [{ nome: 'sólido branco', cor: 'branco', quanto: 0.5 }] : [] },
      { id: 'prata', nome: 'prata', cor: 'agua', nivel: 0.65, solidos: ag ? [{ nome: x.prata!.cor, cor: x.prata!.cor, quanto: 0.5 }] : [] },
      { id: 'anel', nome: 'nitrato', cor: 'agua', nivel: 0.65, solidos: [], anel: viu('anel') === 'anel marrom' },
    ];
  });
  const frascos: { id: Teste; rotulo: string; sub?: string; alvo: string; nome: string }[] = [
    { id: 'hcl', rotulo: 'HCl', sub: 'diluído', alvo: 'gas', nome: 'Ácido clorídrico diluído' },
    { id: 'bario', rotulo: 'BaCl₂', alvo: 'bario', nome: 'Cloreto de bário' },
    { id: 'bario-acido', rotulo: 'HNO₃', sub: 'diluído', alvo: 'bario', nome: 'Ácido nítrico diluído' },
    { id: 'prata', rotulo: 'AgNO₃', sub: 'em HNO₃', alvo: 'prata', nome: 'Nitrato de prata em ácido nítrico' },
    { id: 'nh3-6', rotulo: 'NH₃', sub: '6 mol/L', alvo: 'prata', nome: 'Amônia 6 mol/L' },
    { id: 'nh3-15', rotulo: 'NH₃', sub: '15 mol/L', alvo: 'prata', nome: 'Amônia 15 mol/L' },
    { id: 'anel', rotulo: 'FeSO₄', sub: '+ H₂SO₄', alvo: 'anel', nome: 'Sulfato de ferro(II) e ácido sulfúrico concentrado' },
  ];
  const PORQUE: Record<string, string> = {
    bolhas: 'Bolhas de CO₂: o ácido decompõe o carbonato.',
    'sólido branco': 'Formou-se um sólido branco.',
    'sólido dissolve': 'O sólido se dissolveu.',
    'sólido continua': 'O sólido não se dissolveu.',
    'anel marrom': 'Apareceu o anel marrom de [Fe(NO)(H₂O)₅]²⁺ entre as duas camadas.',
    nada: 'Nada mudou no tubo.',
  };
  function pingar(f: string, tubo: string) {
    const t = f as Teste, certo = TUBO_DO_TESTE[t];
    if (tubo !== certo) { msg = `Cada tubo recebe uma sequência só, para um reagente não atrapalhar o outro. Este frasco vai no tubo "${tubos.find((k) => k.id === certo)!.nome}".`; return; }
    const nao = impedimento(x, feitos, t);
    if (nao) { msg = nao; return; }
    const antes = restam.length, obs = observar(x, t);
    feitos = [...feitos, t];
    const agora = compativeis(x, feitos);
    msg = `${PORQUE[obs] ?? `Formou-se um ${obs}.`} ${agora.length === 1 ? `Só o ${agora[0].ion} explica tudo o que você viu.` : agora.length === antes ? 'A lista não mudou: escolha outro teste.' : `Restam ${agora.map((a) => a.ion).join(', ')}.`}`;
  }
  function nova() {
    const outros = ANIONS.filter((a) => a.id !== x.id);
    x = outros[Math.floor(Math.random() * outros.length)]; feitos = [];
    msg = 'Nova incógnita nos quatro tubos. ' + INICIO.split('. ')[1];
  }
</script>

<MesaDeTubos titulo="Identificação de ânions por eliminação" {descricao} {tubos} {frascos} {msg} amostra="nova amostra" onpingar={pingar} onnova={nova}>
  {#snippet rodape()}
    <ul class="lista" aria-label="Ânions possíveis">
      {#each ANIONS as a (a.id)}
        {@const fora = !restam.some((k) => k.id === a.id)}
        <li class:fora class:achado={!fora && restam.length === 1}>{#if fora}<s>{a.ion}</s><span class="so-leitor"> descartado</span>{:else}{a.ion}{/if}</li>
      {/each}
    </ul>
  {/snippet}
</MesaDeTubos>

<style>
  .lista { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--espaco-2) var(--espaco-4); margin: 0; padding: 0; list-style: none; font-size: var(--tamanho-corpo); }
  .lista li { margin: 0; color: var(--texto); font-weight: 600; padding-bottom: 2px; border-bottom: 3px solid transparent; }
  .lista .fora { color: var(--texto-secundario); font-weight: 400; }
  .lista .achado { border-bottom-color: var(--area); }
  .so-leitor { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
