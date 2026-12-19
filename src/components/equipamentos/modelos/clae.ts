// Modelo ao vivo do CLAE: vazão, composição da fase móvel, pressão e retenção de uma substância hipotética.
//   t0 = Vm/F    log k = log kw − S·φ    tR = t0·(1 + k)    ΔP = ΔP_ref·(η(φ)/η_ref)·(F/F_ref)
// Todos os parâmetros vêm do JSON (dados.modelo) e são didáticos ([PENDENTE_FONTE] lá).
import type { Modelo } from './tipos';
import { fmt } from './formato';

type Estado = 'load' | 'inject';

export const clae: Modelo = (ctx) => {
  const { raiz, palco } = ctx;
  const m = ctx.dados.modelo;
  const campoF = raiz.querySelector<HTMLInputElement>('[data-vazao]')!;
  const campoO = raiz.querySelector<HTMLInputElement>('[data-organico]')!;
  const saidaF = raiz.querySelector<HTMLOutputElement>('[data-vazao-saida]')!;
  const saidaO = raiz.querySelector<HTMLOutputElement>('[data-organico-saida]')!;
  const botoes = [...raiz.querySelectorAll<HTMLButtonElement>('[data-valvula]')];
  const texto = (id: string) => palco.querySelector<SVGTextElement>(`[data-saida="${id}"]`);
  let F: number = m.vazao_mL_min.inicial;
  let pct: number = m.organico_pct.inicial;
  let valvula: Estado = 'load';

  const phi = () => pct / 100;
  const t0 = () => m.Vm_mL / F; // min
  const k = () => 10 ** (m.logkw - m.S * phi());
  const tR = () => t0() * (1 + k());
  const eta = () => m.eta.agua * (1 - phi()) + m.eta.organico * phi() + m.eta.mistura * phi() * (1 - phi()); // mPa·s
  const dP = () => m.dP_ref_bar * (eta() / m.eta_ref_mPa_s) * (F / m.F_ref_mL_min);

  const textoPadrao = () => `${fmt(F, 2)} mL/min · ${fmt(pct, 0)} % orgânico · ${fmt(dP(), 0)} bar · tR ${fmt(tR(), 1)} min`;
  const atualizar = () => {
    saidaF.textContent = `${fmt(F, 2)} mL/min`;
    saidaO.textContent = `${fmt(pct, 0)} %`;
    campoF.setAttribute('aria-valuetext', `${fmt(F, 2)} mililitros por minuto`);
    campoO.setAttribute('aria-valuetext', `${fmt(pct, 0)} por cento de solvente orgânico`);
    for (const b of botoes) b.setAttribute('aria-pressed', String(b.dataset.valvula === valvula));
    for (const g of palco.querySelectorAll<SVGGElement>('[data-estado]')) g.style.display = g.dataset.estado === valvula ? '' : 'none';
    const a = texto('dp'), b = texto('tr');
    if (a) a.textContent = `${fmt(dP(), 0)} bar`;
    if (b) b.textContent = `tR ${fmt(tR(), 1)} min`;
    ctx.atualizar();
  };
  campoF.addEventListener('input', () => { F = Number(campoF.value); atualizar(); });
  campoO.addEventListener('input', () => { pct = Number(campoO.value); atualizar(); });
  for (const b of botoes) b.addEventListener('click', () => { valvula = b.dataset.valvula as Estado; atualizar(); });

  const extra = (id: string): string => {
    const retencao = `Substância hipotética: t₀ = Vm/F = ${fmt(t0(), 2)} min; k = ${fmt(k(), 2)}; tR = t₀(1 + k) = ${fmt(tR(), 1)} min.`;
    switch (id) {
      case 'bomba_duplo_pistao':
        return `Com ${fmt(F, 2)} mL/min e ${fmt(pct, 0)} % de orgânico (η ≈ ${fmt(eta(), 2)} mPa·s), a contrapressão didática é ≈ ${fmt(dP(), 0)} bar. A pressão sobe com a vazão e com a viscosidade da mistura.`;
      case 'valvula_gradiente':
        return `Esta página usa uma composição fixa (isocrática): ${fmt(100 - pct, 0)} % de solvente A e ${fmt(pct, 0)} % de B. Num gradiente, esta proporção mudaria durante a corrida.`;
      case 'valvula_injetora_6_portas':
        return valvula === 'load'
          ? 'Posição LOAD: o solvente vai direto da bomba à coluna, e a seringa enche a alça à pressão ambiente.'
          : 'Posição INJECT: a alça entrou no caminho do solvente e leva o plugue de amostra até a coluna.';
      case 'coluna_c18': case 'forno_coluna':
        return `${retencao} Log k = log kw − S·φ, com log kw = ${m.logkw} e S = ${m.S} (valores didáticos).`;
      case 'detector_dad_cela_z':
        return `${retencao} O pico desta substância apareceria no detector ${fmt(tR(), 1)} min depois da injeção.`;
      case 'pre_coluna':
        return retencao;
      default: return '';
    }
  };

  atualizar();
  return { textoPadrao, extra };
};
