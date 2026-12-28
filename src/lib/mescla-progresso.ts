// mescla-progresso.ts — regra de mescla entre o aparelho e a conta. Puro: sem rede e sem localStorage.
import { MAX_DIAS, type ProgressoModulo } from './progresso';

const tempo = (p: ProgressoModulo): number => Date.parse(p.em ?? '') || 0;

/**
 * Um módulo que só existe de um lado é mantido. Se existe nos dois, vale a ação mais recente do aluno
 * (desmarcar também é uma ação); no empate, ou se falta a data, vale "estudado".
 */
function escolher(x: ProgressoModulo, y: ProgressoModulo): ProgressoModulo {
  const tx = tempo(x);
  const ty = tempo(y);
  if (tx && ty && tx !== ty) return tx > ty ? x : y;
  return { modulo: x.modulo, concluido: x.concluido || y.concluido, em: tx >= ty ? x.em : y.em };
}

export function mesclarProgresso(
  local: ProgressoModulo[],
  remoto: ProgressoModulo[],
  agora = new Date(),
): { lista: ProgressoModulo[]; enviar: ProgressoModulo[] } {
  const mapa = new Map<string, ProgressoModulo>();
  for (const p of [...remoto, ...local]) {
    const outro = mapa.get(p.modulo);
    mapa.set(p.modulo, outro ? escolher(outro, p) : p);
  }
  const lista = [...mapa.values()].map(({ modulo, concluido, em }) => ({
    modulo,
    concluido: Boolean(concluido),
    em: new Date(Date.parse(em ?? '') || agora.getTime()).toISOString(),
  }));
  const noServidor = new Map(remoto.map((p) => [p.modulo, p]));
  const enviar = lista.filter((p) => {
    const s = noServidor.get(p.modulo);
    return !s || s.concluido !== p.concluido || tempo(s) < tempo(p);
  });
  return { lista, enviar };
}

/** União dos dias. `enviar` traz só os que faltam no servidor. */
export function mesclarDias(local: string[], remoto: string[]): { lista: string[]; enviar: string[] } {
  const noServidor = new Set(remoto);
  return {
    lista: [...new Set([...remoto, ...local])].sort().slice(-MAX_DIAS),
    enviar: [...new Set(local)].filter((d) => !noServidor.has(d)).sort(),
  };
}
