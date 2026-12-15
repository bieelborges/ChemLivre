// ============================================================
// oxalato-discussao.ts — cartões de "Discussão do experimento" da bancada Oxalato.
// Metade metodologia (por que cada passo, o que muda se alterar), metade teoria.
// Texto em palavras próprias; $...$ e \ce{...} viram KaTeX na tela. Só há número onde há fonte:
// a proporção 5 : 2 vem da semirreação balanceada (Skoog, 8ª ed., caps. 19–20; página a conferir).
// A última frase de cada cartão pode citar o dado que o aluno mediu (`dado`).
// ============================================================

export interface DadosAluno {
  rendimentoPct: number | null;
  avisos: string[];
  cMedida: number | null;
  cNominal: number;
  wOxalato: number | null; // fração em massa (0–1)
  wAgua: number | null;
  pesagens: number[];
  formulaOk: boolean;
}

interface Cenario {
  texto: string;
  correto: boolean;
  porque: string;
}
export interface Cartao {
  id: string;
  tipo: 'metodologia' | 'teoria';
  pergunta: string;
  cenarios: Cenario[];
  explicacao: string;
  dado?: string;
}

const f = (x: number, c: number) => x.toFixed(c).replace('.', ',');

export function cartoesOxalato(a: DadosAluno): Cartao[] {
  const dadoRend = a.rendimentoPct !== null ? `Seu rendimento foi de ${f(a.rendimentoPct, 1)} %${a.avisos.length ? ` e a bancada anotou: ${a.avisos.join('; ')}` : ' e nenhum erro de processo foi anotado'}.` : undefined;
  const dadoC = a.cMedida !== null ? `A sua reta deu c(KMnO₄) = ${f(a.cMedida, 4)} mol/L, contra ${f(a.cNominal, 3)} mol/L escritos no frasco.` : undefined;
  const dadoOx = a.wOxalato !== null && a.wAgua !== null ? `Você mediu ${f(100 * a.wOxalato, 1)} % de oxalato e ${f(100 * a.wAgua, 1)} % de água${a.formulaOk ? ', e a fórmula que propôs reproduz as duas frações' : ''}.` : undefined;
  const dadoMassa = a.pesagens.length > 1 ? `No seu caderno, a massa foi de ${f(a.pesagens[0], 4)} g para ${f(a.pesagens[a.pesagens.length - 1], 4)} g em ${a.pesagens.length - 1} ciclos.` : undefined;

  return [
    {
      id: 'm-frio',
      tipo: 'metodologia',
      pergunta: 'Por que o produto só é filtrado depois do banho de gelo, e não logo que o etanol entra?',
      cenarios: [
        { texto: 'Filtrar logo: o sal ainda está em parte dissolvido e passa pelo papel.', correto: true, porque: 'A solubilidade cai com a temperatura. Quanto menos tempo no gelo, mais sal fica na solução e vai para o filtrado.' },
        { texto: 'Filtrar logo dá o mesmo resultado, o gelo é só para ficar mais confortável.', correto: false, porque: 'O gelo serve para cristalizar: sem ele, parte do produto não chega a sair da solução.' },
        { texto: 'Filtrar logo dá mais produto, porque o filtrado quente leva menos impureza.', correto: false, porque: 'Quente, o produto está mais dissolvido; o que passa é justamente o que se queria reter.' },
      ],
      explicacao: 'Cristalizar é tirar o sal da solução reduzindo a sua solubilidade (menos temperatura, menos água na mistura). Filtrar antes dá um filtrado carregado de produto e um rendimento menor.',
      dado: dadoRend,
    },
    {
      id: 'm-etanol',
      tipo: 'metodologia',
      pergunta: 'Para que serve o etanol, e por que ele só entra com a solução fria?',
      cenarios: [
        { texto: 'O etanol reage com o complexo e o transforma em sólido.', correto: false, porque: 'Não há reação: o complexo continua o mesmo, só muda o quanto o solvente o dissolve.' },
        { texto: 'O etanol torna o solvente menos polar e o sal iônico se dissolve menos. Frio, ele não evapora nem leva o sal dissolvido a quente.', correto: true, porque: 'Sais iônicos preferem água; misturar etanol diminui a capacidade do solvente de solvatar os íons, e a quente a perda por evaporação e por solubilidade é maior.' },
        { texto: 'O etanol esfria a solução, por isso ajuda o gelo.', correto: false, porque: 'Esfriar não é o papel dele: o efeito é sobre a solubilidade.' },
      ],
      explicacao: 'Misturar um solvente menos polar com a água reduz a solubilidade de um sal. O etanol quente, além disso, evapora e arrasta produto: por isso o roteiro manda esperar a solução esfriar.',
      dado: dadoRend,
    },
    {
      id: 'm-massa',
      tipo: 'metodologia',
      pergunta: 'Por que se pesa o produto várias vezes na estufa, em vez de uma só?',
      cenarios: [
        { texto: 'Para ter uma média das pesagens.', correto: false, porque: 'Não se trata de média: o que importa é saber quando a perda de água acabou.' },
        { texto: 'Enquanto a massa cai, ainda há água saindo. Só a massa constante mostra que toda a água de cristalização foi embora.', correto: true, porque: 'Se parar antes, a água residual soma massa e a fração de água medida sai menor.' },
        { texto: 'A balança deriva e precisa ser conferida a cada vez.', correto: false, porque: 'A deriva existe, mas o motivo do ciclo é a perda de água do sólido.' },
      ],
      explicacao: 'A fração de água é (massa inicial menos massa final) sobre a massa inicial. Ela só vale quando a massa final não muda mais entre ciclos, dentro do erro da balança.',
      dado: dadoMassa,
    },
    {
      id: 'm-quente',
      tipo: 'metodologia',
      pergunta: 'Por que o Erlenmeyer é aquecido antes de titular, e o que acontece se a titulação for feita a frio?',
      cenarios: [
        { texto: 'A frio, o rosa some devagar e é fácil achar que o ponto final chegou antes da hora (ou passar dele).', correto: true, porque: 'A reação com oxalato é lenta até que haja Mn²⁺ para catalisar; a quente ela anda e o rosa persistente é de fato o excesso.' },
        { texto: 'A frio, o resultado é o mesmo, só demora mais.', correto: false, porque: 'Pode haver rosa passageiro que engana, e o volume anotado fica errado.' },
        { texto: 'A quente, o oxalato se decompõe e por isso a conta fica certa.', correto: false, porque: 'A decomposição não é o objetivo: aquece-se para acelerar a reação com o MnO₄⁻.' },
      ],
      explicacao: 'A temperatura da titulação acelera a oxidação do oxalato. O ponto final é o primeiro rosa que persiste pelo tempo do critério do roteiro, sem que a cor desapareça por reação.',
    },
    {
      id: 't-rosa',
      tipo: 'teoria',
      pergunta: 'Por que a primeira gota de KMnO₄ demora a descorar e as seguintes não?',
      cenarios: [
        { texto: 'O Mn²⁺ formado catalisa a própria reação (autocatálise); a 1ª gota precisa produzir esse catalisador.', correto: true, porque: 'Depois que há Mn²⁺ na solução, a redução do MnO₄⁻ pelo oxalato fica rápida.' },
        { texto: 'A primeira gota precisa dissolver o Na₂C₂O₄ antes de reagir.', correto: false, porque: 'O sal já está dissolvido; o atraso é de cinética, não de dissolução.' },
        { texto: 'A gota esfria a solução e a reação para.', correto: false, porque: 'Uma gota (0,05 mL) quase não muda a temperatura.' },
      ],
      explicacao: 'A reação $\\ce{5 C2O4^2- + 2 MnO4- + 16 H+ -> 10 CO2 + 2 Mn^2+ + 8 H2O}$ é autocatalítica: um dos produtos, o Mn²⁺, acelera a reação.',
    },
    {
      id: 't-padrao',
      tipo: 'teoria',
      pergunta: 'O KMnO₄ do frasco diz 0,02 mol/L. Por que ainda assim é preciso padronizá-lo?',
      cenarios: [
        { texto: 'O KMnO₄ não é padrão primário: a concentração real muda e só se conhece titulando um padrão primário (Na₂C₂O₄).', correto: true, porque: 'Um padrão primário é puro, estável e de massa molar conhecida; o permanganato não atende a isso.' },
        { texto: 'A concentração do rótulo vale, a padronização só confere a validade.', correto: false, porque: 'O rótulo é um valor aproximado; é a titulação que dá a concentração usada nas contas.' },
        { texto: 'A padronização muda o pH da solução para que ela fique estável.', correto: false, porque: 'Padronizar é medir, não alterar a solução.' },
      ],
      explicacao: 'A reta volume × massa de padrão tem inclinação ligada à concentração (n do oxalato = 2,5 × n do MnO₄⁻). Várias massas diluem o erro de cada ponto.',
      dado: dadoC,
    },
    {
      id: 't-complexo',
      tipo: 'teoria',
      pergunta: 'Por que o complexo tem carga 3− e por que são necessários três K⁺?',
      cenarios: [
        { texto: 'Al³⁺ e três oxalatos de carga 2−: 3 − 6 = −3. Três K⁺ neutralizam o sal.', correto: true, porque: 'A carga do íon complexo é a soma das cargas do metal e dos ligantes.' },
        { texto: 'O complexo é neutro; os K⁺ só ajudam a cristalizar.', correto: false, porque: 'Se fosse neutro não haveria íon potássio na fórmula.' },
        { texto: 'Os ligantes têm carga 1−, e por isso o total é 0.', correto: false, porque: 'O oxalato tem duas cargas negativas e se liga por dois oxigênios (bidentado).' },
      ],
      explicacao: 'O Al(III) fica no centro de um octaedro: três oxalatos bidentados ocupam seis posições. Como a estrutura é uma hélice de três quelatos, há dois isômeros, Δ e Λ, imagens de espelho.',
    },
    {
      id: 't-formula',
      tipo: 'teoria',
      pergunta: 'Se o alumínio não é medido, como os dados sustentam a fórmula do sal?',
      cenarios: [
        { texto: 'A fração de oxalato e a de água, juntas, têm que ser as previstas pela fórmula hipotética; se não forem, a hipótese cai.', correto: true, porque: 'Cada fórmula (n oxalatos, x águas) prevê duas frações; é um teste, não uma medida direta do Al.' },
        { texto: 'Mede-se o Al por diferença de massa, sem outro dado.', correto: false, porque: 'A diferença não separa o Al do K⁺: duas hipóteses diferentes podem dar a mesma massa.' },
        { texto: 'Basta o rendimento da síntese.', correto: false, porque: 'O rendimento depende do reagente limitante e das perdas, não da fórmula do sal.' },
      ],
      explicacao: 'Titulação e estufa fornecem duas frações independentes. Uma proposta só vale se reproduzir as duas ao mesmo tempo.',
      dado: dadoOx,
    },
  ];
}
