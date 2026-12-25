<script lang="ts">
  // Cena 4: NaOH separa Al(OH)₃ de Fe(OH)₃; SCN⁻ confirma o ferro; NH₃ dissolve Cu(OH)₂.
  import { ANFOTEROS, aplicarAnfoteros, type Anfoteros, type TuboAnfotero } from '../../lib/analitica-qualitativa';
  import MesaDeTubos from './MesaDeTubos.svelte';
  let { descricao }: { descricao: string } = $props();
  const INICIO = 'Dois hidróxidos no primeiro tubo, um no último. Qual frasco dissolve só um dos sólidos? Arraste e veja.';
  let e = $state<Anfoteros>({ ...ANFOTEROS }), msg = $state(INICIO);
  const tubos = $derived([
    { id: 'mistura', nome: 'Fe(III) e Al(III)', cor: e.tiocianato ? 'sangue' : 'agua', nivel: 0.75, solidos: e.tiocianato
      ? [{ nome: '[Fe(SCN)(H₂O)₅]²⁺', cor: 'ferro', quanto: 0 }]
      : [{ nome: 'Fe(OH)₃', cor: 'ferro', quanto: 0.55 }, ...(e.aluminioFora ? [] : [{ nome: 'Al(OH)₃', cor: 'branco', quanto: 0.45 }])] },
    { id: 'aluminio', nome: 'separado', cor: 'agua', nivel: e.aluminioFora ? 0.7 : 0, solidos: e.aluminioFora ? [{ nome: '[Al(OH)₄]⁻', cor: 'branco', quanto: 0 }] : [] },
    { id: 'cobre', nome: 'Cu(II)', cor: e.cobre ? 'azul-intenso' : 'agua', nivel: 0.75, solidos: [e.cobre ? { nome: '[Cu(NH₃)₄]²⁺', cor: 'azul-claro', quanto: 0 } : { nome: 'Cu(OH)₂', cor: 'azul-claro', quanto: 0.7 }] },
  ]);
  const frascos = [
    { id: 'naoh', rotulo: 'NaOH', sub: 'em excesso', alvo: 'mistura', nome: 'Hidróxido de sódio em excesso' },
    { id: 'tiocianato', rotulo: 'SCN⁻', sub: 'em ácido', alvo: 'mistura', nome: 'Tiocianato em ácido' },
    { id: 'amonia', rotulo: 'NH₃', sub: 'amônia', alvo: 'cobre', nome: 'Amônia aquosa' },
  ];
  function pingar(f: string, t: string) {
    const r = aplicarAnfoteros(e, f, t as TuboAnfotero);
    e = r.estado; msg = r.msg;
  }
</script>

<MesaDeTubos titulo="Hidróxidos anfóteros e aminocomplexos" {descricao} {tubos} {frascos} {msg} amostra="recomeçar" onpingar={pingar} onnova={() => { e = { ...ANFOTEROS }; msg = INICIO; }} />
