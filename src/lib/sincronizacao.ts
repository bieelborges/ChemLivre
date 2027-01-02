// sincronizacao.ts — leva o progresso do aparelho para a conta e traz o que falta.
//
// O aparelho é sempre a base: se a rede ou o servidor falham, nada local muda e a próxima tentativa envia o que faltou.
// Duas pessoas no mesmo navegador: CHAVE_DONO diz de qual conta é o progresso atual. Se entra outra conta, o progresso
// da primeira vai para uma gaveta com o id dela (CHAVE_GAVETA + id) e só volta quando ela entrar de novo.
import type { SupabaseClient } from '@supabase/supabase-js';
import { mesclarDias, mesclarProgresso } from './mescla-progresso';
import { CHAVE_DIAS, CHAVE_PROGRESSO, armazemPadrao, gravarDias, gravarProgresso, lerDias, lerProgresso, MAX_DIAS, type ProgressoModulo } from './progresso';
import {
  CHAVE_RESPOSTAS, MAX_RESPOSTAS, chaveDaResposta, deMarcas, gravarRespostas, lerRespostas, marcasDeSalvas, mesclarLog, mesclarRespostas, normalizar,
  type Resposta,
} from './respostas';
import { supabase, temSessaoGuardada } from './supabase';
import { CHAVE_TRILHAS, gravarTrilhas, lerTodasAsTrilhas, mesclarTrilhas, normalizarTrilhas, type TrilhaSalva } from './trilhas-salvas';

export const CHAVE_DONO = 'chemlivre:dono';
export const CHAVE_GAVETA = 'chemlivre:guardado:';

type Armazem = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** ok: tudo na conta · parcial: alguma parte não foi · falhou: nada foi · sem-sessao: ninguém entrou. */
export type EstadoSinc = 'ok' | 'parcial' | 'falhou' | 'sem-sessao';

/** O que a mescla precisa do servidor. Cada função rejeita em caso de erro. */
export interface Servidor {
  lerProgresso(): Promise<ProgressoModulo[]>;
  gravarProgresso(p: ProgressoModulo[]): Promise<void>;
  lerDias(): Promise<string[]>;
  gravarDias(d: string[]): Promise<void>;
  lerRespostas(): Promise<Resposta[]>;
  gravarRespostas(r: Resposta[]): Promise<void>;
  /** Questões salvas, no formato dos módulos: `modulo` é o id da questão e `concluido`, se está salva. */
  lerSalvas(): Promise<ProgressoModulo[]>;
  gravarSalvas(s: ProgressoModulo[]): Promise<void>;
  lerTrilhas(): Promise<TrilhaSalva[]>;
  gravarTrilhas(t: TrilhaSalva[]): Promise<void>;
}

export function donoAtual(a: Armazem | null = armazemPadrao()): string | null {
  try {
    return a?.getItem(CHAVE_DONO) ?? null;
  } catch {
    return null;
  }
}

function limpar(a: Armazem): void {
  a.removeItem(CHAVE_PROGRESSO);
  a.removeItem(CHAVE_DIAS);
  a.removeItem(CHAVE_RESPOSTAS);
  a.removeItem(CHAVE_TRILHAS);
  a.removeItem(CHAVE_DONO);
}

/** Lança se não couber: nesse caso nada é apagado. */
function guardarNaGaveta(uid: string, a: Armazem): void {
  a.setItem(CHAVE_GAVETA + uid, JSON.stringify({ progresso: lerProgresso(a), dias: lerDias(a), respostas: lerRespostas(a), trilhas: lerTodasAsTrilhas(a) }));
}

/** Deixa no aparelho só o progresso de `uid`. O que ainda não tinha dono passa a ser dele. */
export function assumirDono(uid: string, a: Armazem): void {
  const dono = donoAtual(a);
  if (dono === uid) return;
  if (dono) {
    guardarNaGaveta(dono, a);
    limpar(a);
  }
  const bruto = a.getItem(CHAVE_GAVETA + uid);
  if (bruto) {
    let g: { progresso?: ProgressoModulo[]; dias?: string[]; respostas?: unknown; trilhas?: unknown } = {};
    try {
      g = JSON.parse(bruto) ?? {};
    } catch {
      // gaveta corrompida: segue com o que há
    }
    const p = Array.isArray(g.progresso) ? g.progresso : [];
    const d = Array.isArray(g.dias) ? g.dias : [];
    const guardou =
      gravarProgresso(mesclarProgresso(lerProgresso(a), p).lista, a) &&
      gravarDias(mesclarDias(lerDias(a), d).lista, a) &&
      gravarRespostas(mesclarRespostas(lerRespostas(a), normalizar(g.respostas)), a) &&
      gravarTrilhas(mesclarTrilhas(lerTodasAsTrilhas(a), normalizarTrilhas(g.trilhas)).lista, a);
    if (!guardou) throw new Error('armazenamento cheio');
  }
  a.setItem(CHAVE_DONO, uid);
  a.removeItem(CHAVE_GAVETA + uid);
}

/** Ao sair: tira o progresso da conta deste aparelho. O que não chegou ao servidor fica na gaveta do dono. */
export function encerrarDono(uid: string, a: Armazem, tudoNaConta: boolean): void {
  if (donoAtual(a) !== uid) return;
  if (!tudoNaConta) guardarNaGaveta(uid, a);
  limpar(a);
}

export async function sincronizarCom(s: Servidor, uid: string, a: Armazem, agora = () => new Date()): Promise<EstadoSinc> {
  try {
    assumirDono(uid, a);
  } catch {
    return 'falhou';
  }
  // Depois de cada espera, confere se a conta ainda é a mesma (a pessoa pode ter saído em outra aba).
  // Relê o aparelho só depois da resposta: o que foi marcado durante a espera entra na mescla.
  const tentar = async (etapa: () => Promise<boolean>) => {
    try {
      return await etapa();
    } catch (e) {
      console.warn('[conta] sincronização:', e);
      return false;
    }
  };
  /** Lê a conta, mescla e guarda no aparelho, e envia o que falta. */
  const etapa = <T>(ler: () => Promise<T[]>, mesclar: (remoto: T[]) => T[], gravar: (enviar: T[]) => Promise<void>) =>
    tentar(async () => {
      const remoto = await ler();
      if (donoAtual(a) !== uid) return false;
      const enviar = mesclar(remoto);
      if (enviar.length) await gravar(enviar);
      return true;
    });
  const partes = await Promise.all([
    etapa(() => s.lerProgresso(), (remoto) => {
      const m = mesclarProgresso(lerProgresso(a), remoto, agora());
      gravarProgresso(m.lista, a);
      return m.enviar;
    }, (p) => s.gravarProgresso(p)),
    etapa(() => s.lerDias(), (remoto) => {
      const m = mesclarDias(lerDias(a), remoto);
      gravarDias(m.lista, a);
      return m.enviar;
    }, (d) => s.gravarDias(d)),
    etapa(() => s.lerRespostas(), (remoto) => {
      const r = lerRespostas(a);
      const naConta = new Set(remoto.map(chaveDaResposta));
      gravarRespostas({ ...r, log: mesclarLog(remoto, r.log) }, a);
      return r.log.filter((x) => !naConta.has(chaveDaResposta(x)));
    }, (r) => s.gravarRespostas(r)),
    etapa(() => s.lerSalvas(), (remoto) => {
      const r = lerRespostas(a);
      const m = mesclarProgresso(marcasDeSalvas(r), remoto, agora());
      gravarRespostas({ log: r.log, ...deMarcas(m.lista) }, a);
      return m.enviar;
    }, (x) => s.gravarSalvas(x)),
    etapa(() => s.lerTrilhas(), (remoto) => {
      const m = mesclarTrilhas(lerTodasAsTrilhas(a), remoto);
      gravarTrilhas(m.lista, a);
      return m.enviar;
    }, (t) => s.gravarTrilhas(t)),
  ]);
  if (partes.every(Boolean)) return 'ok';
  return partes.some(Boolean) ? 'parcial' : 'falhou';
}

const PRAZO = 10_000;
/** O Supabase devolve no máximo 1.000 linhas por pedido. */
const LOTE = 1000;

export function servidorSupabase(cli: SupabaseClient, uid: string): Servidor {
  const prazo = () => AbortSignal.timeout(PRAZO);
  return {
    async lerProgresso() {
      const { data, error } = await cli.from('progresso_modulos').select('modulo, concluido, atualizado_em').eq('user_id', uid).abortSignal(prazo());
      if (error) throw error;
      return data.map((l) => ({ modulo: l.modulo, concluido: l.concluido, em: l.atualizado_em }));
    },
    async gravarProgresso(p) {
      const linhas = p.map(({ modulo, concluido, em }) => ({ user_id: uid, modulo, concluido, atualizado_em: em }));
      const { error } = await cli.from('progresso_modulos').upsert(linhas, { onConflict: 'user_id,modulo' }).abortSignal(prazo());
      if (error) throw error;
    },
    async lerDias() {
      const { data, error } = await cli.from('dias_estudo').select('dia').eq('user_id', uid).order('dia', { ascending: false }).limit(MAX_DIAS).abortSignal(prazo());
      if (error) throw error;
      return data.map((l) => l.dia as string);
    },
    async gravarDias(d) {
      const linhas = d.map((dia) => ({ user_id: uid, dia }));
      const { error } = await cli.from('dias_estudo').upsert(linhas, { onConflict: 'user_id,dia', ignoreDuplicates: true }).abortSignal(prazo());
      if (error) throw error;
    },
    async lerRespostas() {
      const tudo: Resposta[] = [];
      for (let i = 0; i < MAX_RESPOSTAS; i += LOTE) {
        const { data, error } = await cli.from('respostas').select('questao, em, certa, dicas').eq('user_id', uid)
          .order('em', { ascending: false }).order('questao').range(i, i + LOTE - 1).abortSignal(prazo());
        if (error) throw error;
        tudo.push(...data.map((l) => ({ q: l.questao, c: l.certa, em: new Date(l.em).toISOString(), ...(l.dicas ? { d: l.dicas } : {}) })));
        if (data.length < LOTE) break;
      }
      return tudo;
    },
    async gravarRespostas(r) {
      for (let i = 0; i < r.length; i += LOTE) {
        const linhas = r.slice(i, i + LOTE).map(({ q, c, em, d }) => ({ user_id: uid, questao: q, em, certa: c, dicas: d ?? 0 }));
        const { error } = await cli.from('respostas').upsert(linhas, { onConflict: 'user_id,questao,em', ignoreDuplicates: true }).abortSignal(prazo());
        if (error) throw error;
      }
    },
    async lerSalvas() {
      const { data, error } = await cli.from('questoes_salvas').select('questao, salva, atualizado_em').eq('user_id', uid).abortSignal(prazo());
      if (error) throw error;
      return data.map((l) => ({ modulo: l.questao, concluido: l.salva, em: l.atualizado_em }));
    },
    async gravarSalvas(x) {
      const linhas = x.map(({ modulo, concluido, em }) => ({ user_id: uid, questao: modulo, salva: concluido, atualizado_em: em }));
      const { error } = await cli.from('questoes_salvas').upsert(linhas, { onConflict: 'user_id,questao' }).abortSignal(prazo());
      if (error) throw error;
    },
    async lerTrilhas() {
      const { data, error } = await cli.from('trilhas_salvas').select('id, nome, mapa, atualizado_em, apagada').eq('user_id', uid).abortSignal(prazo());
      if (error) throw error;
      return normalizarTrilhas(data.map((l) => ({ id: l.id, nome: l.nome, modulos: l.mapa, em: l.atualizado_em, apagada: l.apagada })));
    },
    async gravarTrilhas(t) {
      const linhas = t.map((x) => ({ id: x.id, user_id: uid, nome: x.nome, mapa: x.modulos, atualizado_em: x.em, apagada: Boolean(x.apagada) }));
      const { error } = await cli.from('trilhas_salvas').upsert(linhas, { onConflict: 'id' }).abortSignal(prazo());
      if (error) throw error;
    },
  };
}

async function rodar(): Promise<EstadoSinc> {
  if (!temSessaoGuardada()) return 'sem-sessao';
  try {
    const cli = await supabase();
    const uid = (await cli?.auth.getSession())?.data.session?.user.id;
    const a = armazemPadrao();
    if (!cli || !uid || !a) return temSessaoGuardada() ? 'falhou' : 'sem-sessao';
    return await sincronizarCom(servidorSupabase(cli, uid), uid, a);
  } catch (e) {
    console.warn('[conta] sincronização:', e);
    return 'falhou';
  }
}

let fila: Promise<unknown> = Promise.resolve();

/** Sem sessão não baixa nem envia nada. Uma sincronização por vez; nunca rejeita. */
export function sincronizar(): Promise<EstadoSinc> {
  const vez = fila.then(rodar);
  fila = vez;
  return vez;
}

let espera: ReturnType<typeof setTimeout> | undefined;

/** Depois de uma resposta ou de salvar: junta as ações seguidas num envio só. O que não der tempo de ir vai na próxima visita. */
export function sincronizarLogo(ms = 4000): void {
  if (!temSessaoGuardada()) return;
  clearTimeout(espera);
  espera = setTimeout(() => void sincronizar(), ms);
}

/** Envia o que falta, sai só neste aparelho e limpa o progresso daqui. Devolve false se não deu para sair. */
export async function sairDaConta(cli: SupabaseClient, uid: string): Promise<boolean> {
  const a = armazemPadrao();
  const foto = () => [CHAVE_PROGRESSO, CHAVE_DIAS, CHAVE_RESPOSTAS, CHAVE_TRILHAS].map((c) => a?.getItem(c) ?? '').join('|');
  const tudo = (await sincronizar()) === 'ok';
  const antes = foto();
  await cli.auth.signOut({ scope: 'local' });
  if (temSessaoGuardada()) return false;
  if (a) encerrarDono(uid, a, tudo && foto() === antes);
  return true;
}

/** Depois de apagar a conta: o progresso continua neste aparelho, sem dono. */
export function soltarDono(uid: string): void {
  const a = armazemPadrao();
  a?.removeItem(CHAVE_GAVETA + uid);
  if (donoAtual(a) === uid) a?.removeItem(CHAVE_DONO);
}
