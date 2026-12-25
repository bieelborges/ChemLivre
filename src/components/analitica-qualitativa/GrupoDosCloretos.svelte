<script lang="ts">
  // Cena 2: separar AgCl, PbCl₂ e Hg₂Cl₂ com água quente, amônia e as confirmações.
  import { GRUPO_I, aplicarGrupoI, type GrupoI, type TuboGrupoI } from '../../lib/analitica-qualitativa';
  import MesaDeTubos from './MesaDeTubos.svelte';
  let { descricao }: { descricao: string } = $props();
  const INICIO = 'No primeiro tubo há três cloretos brancos juntos. Qual deles sai só com água quente? Arraste um frasco até um tubo.';
  let e = $state<GrupoI>({ ...GRUPO_I }), msg = $state(INICIO);
  const tubos = $derived([
    { id: 'solido', nome: 'sólido', cor: 'agua', nivel: 0.75, solidos: e.amonia
      ? [{ nome: 'Hg + HgNH₂Cl', cor: 'cinza', quanto: 0.4 }]
      : [{ nome: 'cloretos', cor: 'branco', quanto: e.chumboFora ? 0.65 : 1 }] },
    { id: 'quente', nome: 'lavagem', cor: 'agua', nivel: e.chumboFora ? 0.7 : 0, solidos: e.cromato ? [{ nome: 'PbCrO₄', cor: 'amarelo', quanto: 0.45 }] : e.chumboFora ? [{ nome: 'Pb²⁺', cor: 'branco', quanto: 0 }] : [] },
    { id: 'prata', nome: 'amoniacal', cor: 'agua', nivel: e.amonia ? 0.7 : 0, solidos: e.nitrico ? [{ nome: 'AgCl', cor: 'branco', quanto: 0.45 }] : e.amonia ? [{ nome: '[Ag(NH₃)₂]⁺', cor: 'branco', quanto: 0 }] : [] },
  ]);
  const frascos = [
    { id: 'agua', rotulo: 'água', sub: 'quente', alvo: 'solido', nome: 'Água quente' },
    { id: 'cromato', rotulo: 'CrO₄²⁻', sub: 'cromato', liquido: 'amarelo', alvo: 'quente', nome: 'Cromato' },
    { id: 'amonia', rotulo: 'NH₃', sub: 'amônia', alvo: 'solido', nome: 'Amônia aquosa' },
    { id: 'nitrico', rotulo: 'HNO₃', sub: 'ácido nítrico', alvo: 'prata', nome: 'Ácido nítrico' },
  ];
  function pingar(f: string, t: string) {
    const r = aplicarGrupoI(e, f, t as TuboGrupoI);
    e = r.estado; msg = r.msg;
    if (e.cromato && e.nitrico) msg += ' Os três cátions do Grupo I estão identificados.';
  }
</script>

<MesaDeTubos titulo="Separação dos cloretos do Grupo I" {descricao} {tubos} {frascos} {msg} amostra="recomeçar" onpingar={pingar} onnova={() => { e = { ...GRUPO_I }; msg = INICIO; }} />
