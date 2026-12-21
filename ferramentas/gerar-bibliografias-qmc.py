# Junta as referências dos programas do Departamento de Química (UFSC) em obras únicas.
# Entrada: referencias/bibliografias-qmc-brutas.csv (fora do Git; extraída dos PDFs oficiais).
# Saída: src/data/bibliografias-qmc.json. As obras principais têm ficha conferida à mão (CANON);
# as demais entram com a referência como consta no programa, marcadas para conferir.
import csv, json, re, unicodedata
from collections import defaultdict, Counter

def n(s): return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower())).strip()

# (padrão no texto normalizado, autores, título, id na estante de Inorgânica se já existir)
CANON = [
 # Artigos que já estão na estante de Inorgânica
 (r'shalhoub', 'SHALHOUB, G. M.', 'Co(acac)3: synthesis, reactions, and spectra (J. Chem. Educ., 1980)', 'shalhoub-1980'),
 (r'yoder c h', 'YODER, C. H.; SMITH, W. D.; KATOLIK, V. L.', 'The synthesis and analysis of copper(II) compounds (J. Chem. Educ., 1995)', 'yoder-1995'),
 (r'bauer h f', 'BAUER, H. F.; DRINKARD, W. C.', 'A general synthesis of cobalt(III) complexes (J. Am. Chem. Soc., 1960)', 'bauer-1960'),
 (r'ophardt', 'OPHARDT, C. E.', 'Synthesis and spectra of vanadium complexes (J. Chem. Educ., 1984)', 'ophardt-1984'),
 (r'schaeffer r w', 'SCHAEFFER, R. W.; CHAN, B.; MOLINARO, M.', 'Síntese do tetraiodeto de estanho (J. Chem. Educ., 1997)', 'schaeffer-1997'),
 (r'williams m g olmsted', 'WILLIAMS, G. M.; OLMSTED III, J.; BREKSA III, A. P.', 'Coordination complexes of cobalt (J. Chem. Educ., 1989)', 'williams-1989'),
 (r'mastropaolo', 'MASTROPAOLO, D. et al.', 'Crystal structure (Inorg. Chem., 1976)', 'mastropaolo-1976'),
 # Química Geral
 (r'mahan', 'MAHAN, B. M.; MYERS, R. J.', 'Química: um curso universitário', None),
 (r'russell? j [bd]|j b russel', 'RUSSELL, J. B.', 'Química geral', None),
 (r'brito .*pires|pires a t n', 'BRITO, M. A.; PIRES, A. T. N.', 'Química básica: teoria e experimentos', 'brito'),
 (r'atkins p.{0,30}(jones|loretta)|jones l principios', 'ATKINS, P.; JONES, L.', 'Princípios de química: questionando a vida moderna e o meio ambiente', 'atkins-jones'),
 (r'kotz(?!.{0,10}purcell)', 'KOTZ, J. C.; TREICHEL, P. M.; WEAVER, G. C.', 'Química geral e reações químicas', 'kotz'),
 (r'brown t l.{0,40}(quimica|ciencia central|bursten)', 'BROWN, T. L.; LEMAY, H. E.; BURSTEN, B. E.', 'Química: a ciência central', 'brown'),
 (r'chang r(aymond)? (quimica geral|goldsby)', 'CHANG, R.; GOLDSBY, K. A.', 'Química (Química geral: conceitos essenciais)', 'chang'),
 (r'rozenberg', 'ROZENBERG, I. M.', 'Química geral', 'rozenberg'),
 (r'schaum d rosenberg', 'ROSENBERG, J. L.; EPSTEIN, L. M.', 'Química geral (Coleção Schaum)', 'schaum'),
 (r'brady', 'BRADY, J. E.; HUMISTON, G. E.', 'Química geral', None),
 (r'masterto[nm](?! w l principios)', 'MASTERTON, W. L.; SLOWINSKI, E. J.', 'Química geral superior', None),
 (r'masterton w l principios', 'MASTERTON, W. L.; HURLEY, C. N.', 'Princípios de química', None),
 (r'o ?connor r', "O'CONNOR, R.", 'Introdução à química', None),
 (r'slabaugh', 'SLABAUGH, W. H.; PARSONS, T. D.', 'Química geral', None),
 (r'bailar', 'BAILAR, J. C. et al.', 'Chemistry', None),
 (r'kotz j c and purcell', 'KOTZ, J. C.; PURCELL, K. F.', 'Chemistry and chemical reactivity', None),
 (r'szpoganicz', 'SZPOGANICZ, B.; DEBACHER, N. A.; STADLER, E.', 'Experiências de química geral', None),
 (r'sollin?mo', 'SOLLIMO, V. J.', 'General chemistry in the laboratory', None),
 (r'murov|muro v s', 'MUROV, S.; STEDJEE, B.', 'Experiments in basic chemistry', None),
 (r'chems', 'CHEMS', 'Química: uma ciência experimental', None),
 (r'giesbrecht|geisbrecht|experi[eu]n?cias de quimica (tecnicas|teorica|professores|peq)|peq projetos', 'GIESBRECHT, E. et al. (PEQ, IQ-USP)', 'Experiências de química: técnicas e conceitos básicos', None),
 (r'postma', 'POSTMA, J. M.; ROBERTS, J. L.; HOLLENBERG, J. L.', 'Química no laboratório', None),
 (r'goncalves f p brito', 'GONÇALVES, F. P.; BRITO, M. A.', 'Experimentação na educação em química', None),
 (r'malm lloyd', 'MALM, L. E.', 'Manual de laboratório de química', None),
 (r'constantino mauricio', 'CONSTANTINO, M. G.; SILVA, G. V. J.; DONATE, P. M.', 'Fundamentos de química experimental', None),
 (r'lima waterloo', 'LIMA, W.', 'Química inorgânica experimental', None),
 (r'van vlack', 'VAN VLACK, L. H.', 'Princípios de ciência dos materiais', None),
 # Inorgânica
 (r'miessler', 'MIESSLER, G. L.; FISCHER, P. J.; TARR, D. A.', 'Química inorgânica', 'miessler'),
 (r'housecroft', 'HOUSECROFT, C. E.; SHARPE, A. G.', 'Química inorgânica', 'housecroft'),
 (r'shriver|shainer', 'SHRIVER, D. F.; ATKINS, P. W.; LANGFORD, C. H.', 'Química inorgânica', 'shriver'),
 (r'huheey', 'HUHEEY, J. E.; KEITER, E. A.; KEITER, R. L.', 'Inorganic chemistry: principles of structure and reactivity', 'huheey'),
 (r'lee j d|j d lee', 'LEE, J. D.', 'Química inorgânica não tão concisa', 'lee'),
 (r'cott?on.{0,40}gaus|basic inorganic', 'COTTON, F. A.; WILKINSON, G.; GAUS, P. L.', 'Basic inorganic chemistry', 'cotton-basic'),
 (r'cott?on.{0,40}advanced|advanced inorganic|inorganica avan[cz]ada', 'COTTON, F. A.; WILKINSON, G.', 'Advanced inorganic chemistry', 'cotton-adv'),
 (r'cotton.{0,40}quimica inorganica (livros|ltc)|livro texto cotton', 'COTTON, F. A.; WILKINSON, G.', 'Química inorgânica', 'cotton-ltc'),
 (r'chemical a(p)?plications of group theory', 'COTTON, F. A.', 'Chemical applications of group theory', 'cotton-gt'),
 (r'douglas b mcdaniel|douglas d mcdaniel|concepts and models of inorganic', 'DOUGLAS, B.; MCDANIEL, D.; ALEXANDER, J.', 'Concepts and models of inorganic chemistry', 'douglas'),
 (r'gould edwin', 'GOULD, E. S.', 'Inorganic reactions and structure', 'gould'),
 (r'ohlweiler o a quimica inorganica|quimica inorganica o a ohlweiler', 'OHLWEILER, O. A.', 'Química inorgânica', 'ohlweiler'),
 (r'farias r quimica de coordenacao', 'FARIAS, R. F.', 'Química de coordenação: fundamentos e atualidades', 'farias'),
 (r'nakamoto', 'NAKAMOTO, K.', 'Infrared and Raman spectra of inorganic and coordination compounds', 'nakamoto'),
 (r'lever a b p', 'LEVER, A. B. P.', 'Inorganic electronic spectroscopy', 'lever'),
 (r'weil j a', 'WEIL, J. A.; BOLTON, J. R.', 'Electron paramagnetic resonance', 'weil'),
 (r'henderson w mcindoe', 'HENDERSON, W.; MCINDOE, J. S.', 'Mass spectrometry of inorganic, coordination and organometallic compounds', 'henderson'),
 (r'haines p j', 'HAINES, P. J.', 'Thermal methods of analysis', 'haines'),
 (r'colthup', 'COLTHUP, N. B.; DALY, L. H.; WIBERLEY, S. E.', 'Introduction to infrared and Raman spectroscopy', 'colthup'),
 (r'lakowicz', 'LAKOWICZ, J. R.', 'Principles of fluorescence spectroscopy', 'lakowicz'),
 (r'grenwood|greenwood', 'GREENWOOD, N. N.; EARNSHAW, A.', 'Chemistry of the elements', None),
 (r'lippard', 'LIPPARD, S. J.; BERG, J. M.', 'Principles of bioinorganic chemistry', 'lippard'),
 (r'kaim w', 'KAIM, W.; SCHWEDERSKI, B.', 'Bioinorganic chemistry: inorganic elements in the chemistry of life', 'kaim'),
 (r'cowan j a', 'COWAN, J. A.', 'Inorganic biochemistry: an introduction', 'cowan'),
 (r'ochiai', 'OCHIAI, E.-I.', 'General principles of biochemistry of the elements', 'ochiai'),
 (r'addison a w', 'ADDISON, A. W. et al. (ed.)', 'Biological aspects of inorganic chemistry', 'addison'),
 (r'brauer g', 'BRAUER, G.', 'Handbook of preparative inorganic chemistry', 'brauer'),
 (r'woollins', 'WOOLLINS, J. D.', 'Inorganic experiments', 'woollins'),
 (r'pass g', 'PASS, G.; SUTCLIFFE, H.', 'Practical inorganic chemistry', 'pass'),
 (r'angelici', 'ANGELICI, R. J.', 'Técnica y síntesis en química inorgánica', 'angelici'),
 (r'dana j d', 'DANA, J. D.; HURLBUT, C. S.', 'Manual de mineralogia', 'dana'),
 (r'inorg synt|inorganic syntheses', 'BOOTH, H. S. et al. (ed.)', 'Inorganic syntheses (série)', 'inorg-synth'),
 (r'flach', 'FLACH, S. E.', 'Introdução à química inorgânica experimental', None),
 (r'moeller', 'MOELLER, T.', 'Inorganic chemistry', None),
 (r'herzberg', 'HERZBERG, G.', 'Infrared and Raman spectra of polyatomic molecules', None),
 (r'hollas', 'HOLLAS, J. M.', 'Modern spectroscopy', None),
 (r'kettle', 'KETTLE, S. F. A.', 'Symmetry and structure', None),
 (r'hochstrasser', 'HOCHSTRASSER, R. M.', 'Molecular aspects of symmetry', None),
 (r'l h hall group', 'HALL, L. H.', 'Group theory and symmetry in chemistry', None),
 (r'sala o|oswaldo sala', 'SALA, O.', 'Fundamentos da espectroscopia Raman e no infravermelho', None),
 # Orgânica
 (r'solomons', 'SOLOMONS, T. W. G.; FRYHLE, C. B.', 'Química orgânica', None),
 (r'morri?n?son', 'MORRISON, R. T.; BOYD, R. N.', 'Química orgânica', None),
 (r'ma?c ?murry', 'MCMURRY, J.', 'Química orgânica', None),
 (r'bruice', 'BRUICE, P. Y.', 'Química orgânica', None),
 (r'carey', 'CAREY, F. A.', 'Química orgânica', None),
 (r'clayden', 'CLAYDEN, J.; GREEVES, N.; WARREN, S.', 'Organic chemistry', None),
 (r'allinger.{0,30}(quimica organica|outros)', 'ALLINGER, N. L. et al.', 'Química orgânica', None),
 (r'allinger.{0,20}estrutura', 'ALLINGER, N. L.; ALLINGER, J.', 'Estrutura de moléculas orgânicas', None),
 (r'campos m(arcelo)?|mauro campos|moura campos', 'CAMPOS, M. M.', 'Fundamentos de química orgânica', None),
 (r'amaral l', 'AMARAL, L.', 'Química orgânica', None),
 (r'hart h', 'HART, H.; SCHUETZ, R. D.', 'Química orgânica', None),
 (r'hendrickson', 'HENDRICKSON, J. B.; CRAM, D. J.; HAMMOND, G. S.', 'Organic chemistry', None),
 (r'sykes', 'SYKES, P.', 'Guia de mecanismos de reações orgânicas', None),
 (r'silv?er?s?t[ae]i[n]', 'SILVERSTEIN, R. M.; WEBSTER, F. X.; KIEMLE, D. J.', 'Identificação espectrométrica de compostos orgânicos', None),
 (r'pavia d l lampman|introduction to organic laboratory', 'PAVIA, D. L.; LAMPMAN, G. M.; KRIZ, G. S.', 'Introduction to organic laboratory techniques', None),
 (r'pavia d l introducao a espectroscopia', 'PAVIA, D. L. et al.', 'Introdução à espectroscopia', None),
 (r'vogel a i a textbook of practical organic', 'VOGEL, A. I.', "Vogel's textbook of practical organic chemistry", None),
 (r'vogel a i analise organica', 'VOGEL, A. I.', 'Química orgânica: análise orgânica qualitativa', None),
 (r'fessenden', 'FESSENDEN, R. J.; FESSENDEN, J. S.', 'Techniques and experiments for organic chemistry', None),
 (r'goncalves d', 'GONÇALVES, D.; WAL, E.; ALMEIDA, R. R.', 'Química orgânica experimental', None),
 (r'mayo d w', 'MAYO, D. W.; PIKE, R. M.; TRUMPER, P. K.', 'Microscale organic laboratory', None),
 (r'mohrig', 'MOHRIG, J. R. et al.', 'Experimental organic chemistry', None),
 (r'nimitz', 'NIMITZ, J. S.', 'Experiments in organic chemistry', None),
 (r'shriner', 'SHRINER, R. L. et al.', 'The systematic identification of organic compounds', None),
 (r'soares b g', 'SOARES, B. G.; SOUZA, N. A.; PIRES, D. X.', 'Química orgânica: teoria e técnicas de preparação, purificação e identificação', None),
 (r'costa paulo', 'COSTA, P. et al.', 'Substâncias carboniladas e derivados', None),
 (r'weissermel', 'WEISSERMEL, K.; ARPE, H.-J.', 'Industrial organic chemistry', None),
 (r'vollhardt', 'VOLLHARDT, P.; SCHORE, N.', 'Química orgânica: estrutura e função', None),
 (r'barbosa l c a', 'BARBOSA, L. C. A.', 'Química orgânica', None),
 (r'okuyama', 'OKUYAMA, T.; MASKILL, H.', 'Organic chemistry: a mechanistic approach', None),
 (r'streitwies', 'STREITWIESER, A.; HEATHCOCK, C. H.', 'Introduction to organic chemistry', None),
 (r'fleming i', 'FLEMING, I.', 'Frontier orbitals and organic chemical reactions', None),
 (r'stock l', 'STOCK, L. M.', 'Reações de substituição aromática', None),
 (r'pryor', 'PRYOR, W. A.', 'Introdução ao estudo dos radicais livres', None),
 (r'soderberg', 'SODERBERG, T.', 'Organic chemistry with a biological emphasis', None),
 (r'lehninger', 'NELSON, D. L.; COX, M. M. (Lehninger)', 'Princípios de bioquímica', None),
 (r'stryer', 'STRYER, L.', 'Bioquímica', None),
 (r'voet', 'VOET, D.; VOET, J. G.', 'Biochemistry', None),
 (r'marzzoco', 'MARZZOCO, A.; TORRES, B. B.', 'Bioquímica básica', None),
 (r'campbell m k', 'CAMPBELL, M. K.', 'Bioquímica', None),
 (r'stevens c l', 'STEVENS, C. L.', 'Química orgânica', None),
 (r'gil v m s', 'GIL, V. M. S.; GERALDES, C. F. G. C.', 'Ressonância magnética nuclear: fundamentos, métodos e aplicações', None),
 # Analítica
 (r'vogel a l quimica analitica qualitativa|analise inorganica qualitativa a vogel', 'VOGEL, A. I.', 'Química analítica qualitativa', None),
 (r'vogel(?!.{0,40}qualitativa)|mendham|bassett|basset j', 'VOGEL, A. I.; MENDHAM, J. et al.', 'Análise química quantitativa', 'vogel'),
 (r'skoog.{0,40}(leary|nieman|principios de analise|principles of instrumental)|holler f j skoog', 'SKOOG, D. A.; HOLLER, F. J.; NIEMAN, T. A.', 'Princípios de análise instrumental', None),
 (r'skoog', 'SKOOG, D. A.; WEST, D. M.; HOLLER, F. J.; CROUCH, S. R.', 'Fundamentos de química analítica', None),
 (r'\bharris\b', 'HARRIS, D. C.', 'Análise química quantitativa', None),
 (r'baccan.{0,60}semimicro', 'BACCAN, N. et al.', 'Introdução à semimicroanálise qualitativa', None),
 (r'baccan', 'BACCAN, N.; ANDRADE, J. C.; GODINHO, O. E. S.; BARONE, J. S.', 'Química analítica quantitativa elementar', None),
 (r'ohlweiler o a quimica analitica|o a ohlweiler quimica analitica', 'OHLWEILER, O. A.', 'Química analítica quantitativa', None),
 (r'christian g(ary)? d', 'CHRISTIAN, G. D.', 'Analytical chemistry', None),
 (r'christian g oreilly|gary christian and james', "CHRISTIAN, G. D.; O'REILLY, J. E.", 'Instrumental analysis', None),
 (r'alex[ei]{1,2}e?v', 'ALEXÉEV, V. N.', 'Semimicroanálisis químico cualitativo / Análise quantitativa', None),
 (r'wismer', 'WISMER, R. K.', 'Qualitative analysis with ionic equilibrium', None),
 (r'hage d s', 'HAGE, D. S.; CARR, J. D.', 'Química analítica e análise quantitativa', None),
 (r'hargis', 'HARGIS, L. G.', 'Analytical chemistry: principles and techniques', None),
 (r'day r a|r a day', 'DAY, R. A.; UNDERWOOD, A. L.', 'Quantitative analysis', None),
 (r'harvey d', 'HARVEY, D.', 'Analytical chemistry 2.1 (LibreTexts, acesso aberto)', None),
 (r'kealey', 'KEALEY, D.', 'Experiments in modern analytical chemistry', None),
 (r'valcarcel', 'VALCÁRCEL, M.', 'Principles of analytical chemistry', None),
 (r'cienfuegos', 'CIENFUEGOS, F.; VAITSMAN, D.', 'Análise instrumental', None),
 (r'ewing', 'EWING, G. W.', 'Métodos instrumentais de análise química', None),
 (r'sawyer', 'SAWYER, D. T.; HEINEMAN, W. R.; BEEBE, J. M.', 'Chemistry experiments for instrumental methods', None),
 (r'robinson j w', 'ROBINSON, J. W.', 'Undergraduate instrumental analysis', None),
 (r'barnes r m', 'BARNES, R. M. (ed.)', 'Applications of inductively coupled plasmas to emission spectroscopy', None),
 (r'anderson r sample|r anderson sample', 'ANDERSON, R.', 'Sample pretreatment and separation', None),
 (r'danzer', 'DANZER, K.', 'Analytical chemistry: theoretical and metrological fundamentals', None),
 (r'pacheco c f', 'PACHECO, C. F. et al.', 'Química analítica I (eduCAPES)', None),
 (r'vasconcelos n', 'VASCONCELOS, N.', 'Fundamentos de química analítica quantitativa (eduCAPES)', None),
 (r'geeq', 'GEEQ (IQ-USP)', 'Experiências sobre equilíbrio químico', None),
 (r'freiser', 'FREISER, H.', 'Concepts and calculations in analytical chemistry', None),
 (r'kateman', 'KATEMAN, G.; BUYDENS, L.', 'Quality control in analytical chemistry', None),
 (r'prichard', 'PRICHARD, E. (coord.)', 'Quality in the analytical chemistry laboratory', None),
 # Físico-química
 (r'atkins p ?w?.{0,25}de paula.{0,30}(biologica)', 'ATKINS, P. W.; DE PAULA, J.', 'Físico-química biológica', None),
 (r'atkins p ?w?.{0,25}(de paula j friedman|quanta)', 'ATKINS, P. W.; DE PAULA, J.; FRIEDMAN, R.', 'Quanta, matéria e mudança', None),
 (r'atkins.{0,30}fundamentos', 'ATKINS, P. W.; DE PAULA, J.', 'Físico-química: fundamentos', None),
 (r'molecular quantum mechanics|atkins physical chemistry ou molecular', 'ATKINS, P. W.; FRIEDMAN, R.', 'Molecular quantum mechanics', None),
 (r'atkins.{0,40}(fisico quimica|physical chemistry)', 'ATKINS, P. W.; DE PAULA, J.', 'Físico-química', 'atkins-fq'),
 (r'castellan', 'CASTELLAN, G. W.', 'Fundamentos de físico-química', None),
 (r'moore w j', 'MOORE, W. J.', 'Físico-química', None),
 (r'levine i n|levine i quantum', 'LEVINE, I. N.', 'Físico-química / Quantum chemistry', None),
 (r'ball d w', 'BALL, D. W.', 'Físico-química', None),
 (r'chang r(aymond)? fisico', 'CHANG, R.', 'Físico-química para as ciências químicas e biológicas', None),
 (r'mcquarrie.{0,20}(simon|physical)', 'MCQUARRIE, D. A.; SIMON, J. D.', 'Physical chemistry: a molecular approach', None),
 (r'mcquarrie', 'MCQUARRIE, D. A.', 'Quantum chemistry', None),
 (r'pilla', 'PILLA, L.', 'Físico-química', None),
 (r'netz paulo', 'NETZ, P. A.; GONZÁLEZ ORTEGA, G.', 'Fundamentos de físico-química', None),
 (r'barrow', 'BARROW, G. M.', 'Química física', None),
 (r'adamson a w problemas', 'ADAMSON, A. W.', 'Problemas de química física', None),
 (r'adamson a w and fleschauer', 'ADAMSON, A. W.; FLEISCHAUER, P. D.', 'Concepts of inorganic photochemistry', None),
 (r'admison|physical chemistry of surfaces', 'ADAMSON, A. W.', 'Physical chemistry of surfaces', None),
 (r'avery', 'AVERY, H. E.', 'Cinética química básica y mecanismos de reacción', None),
 (r'glas?stone s tratado', 'GLASSTONE, S.', 'Tratado de química física', None),
 (r'glasstone s textbook', 'GLASSTONE, S.', 'Textbook of physical chemistry', None),
 (r'metz', 'METZ, C. R.', 'Físico-química (Coleção Schaum)', None),
 (r'macedo horacio', 'MACEDO, H.', 'Físico-química I', None),
 (r'figueiredo d g', 'FIGUEIREDO, D. G.', 'Problemas resolvidos de físico-química', None),
 (r'bettelheim|bethelheim', 'BETTELHEIM, F. A.', 'Experimental physical chemistry', None),
 (r'shoemaker', 'SHOEMAKER, D. P.; GARLAND, C. W.; NIBLER, J. W.', 'Experiments in physical chemistry', None),
 (r'daniels', 'DANIELS, F. et al.', 'Experimental physical chemistry', None),
 (r'bueno w', 'BUENO, W. A.; DEGRÈVE, L.', 'Manual de laboratório de físico-química', None),
 (r'rangel renato', 'RANGEL, R. N.', 'Práticas de físico-química', None),
 (r'halpern', 'HALPERN, A. M.', 'Experimental physical chemistry: a laboratory textbook', None),
 (r'florence a t', 'FLORENCE, A. T.; ATTWOOD, D.', 'Princípios físico-químicos em farmácia', None),
 (r'ansel howard', 'ANSEL, H. C.; STOKLOSA, M. J.', 'Cálculos farmacêuticos', None),
 (r'shaw d j', 'SHAW, D. J.', 'Introdução à química dos coloides e de superfícies', None),
 (r'latham', 'LATHAM, J. L.', 'Cinética elementar de reação', None),
 (r'pilar f l', 'PILAR, F. L.', 'Elementary quantum chemistry', None),
 (r'pauling', 'PAULING, L.; WILSON, E. B.', 'Introduction to quantum mechanics', None),
 (r'hollauer', 'HOLLAUER, E.', 'Química quântica', None),
 (r'bunge', 'BUNGE, A. V.', 'Introdução à química quântica', None),
 (r'gentil v', 'GENTIL, V.', 'Corrosão', None),
 (r'wolynec', 'WOLYNEC, S.', 'Técnicas eletroquímicas em corrosão', None),
 (r'souza e fundamentos', 'SOUZA, E.', 'Fundamentos de termodinâmica e cinética química', None),
 # Ensino, história e filosofia
 (r'delizoicov', 'DELIZOICOV, D.; ANGOTTI, J. A.; PERNAMBUCO, M. M.', 'Ensino de ciências: fundamentos e métodos', None),
 (r'quimica nova na escola', 'SOCIEDADE BRASILEIRA DE QUÍMICA', 'Química Nova na Escola (revista)', None),
 (r'quimica nova issn', 'SOCIEDADE BRASILEIRA DE QUÍMICA', 'Química Nova (revista)', None),
 (r'enpec', 'ABRAPEC', 'Atas dos Encontros Nacionais de Pesquisa em Educação em Ciências (ENPEC)', None),
 (r'zanon', 'ZANON, L. B.; MALDANER, O. A. (org.)', 'Fundamentos e propostas de ensino de química para a educação básica', None),
 (r'chalmers', 'CHALMERS, A. F.', 'O que é ciência, afinal?', None),
 (r'ludke', 'LÜDKE, M.; ANDRÉ, M. E. D. A.', 'Pesquisa em educação: abordagens qualitativas', None),
 (r'pietrocola', 'PIETROCOLA, M. (org.)', 'Ensino de física: conteúdo, metodologia e epistemologia', None),
 (r'pimenta s g', 'PIMENTA, S. G.; LIMA, M. S. L.', 'Estágio e docência', None),
 (r'santos b sa l p', 'SANTOS, W. L. P.; MALDANER, O. A. (org.)', 'Ensino de química em foco', None),
 (r'peduzzi', 'PEDUZZI, L. O. Q.; MARTINS, A. F. P.; FERREIRA, J. M. H. (org.)', 'Temas de história e filosofia da ciência no ensino', None),
 (r'conrado d m', 'CONRADO, D. M.; NUNES-NETO, N. (org.)', 'Questões sociocientíficas: fundamentos, propostas de ensino e perspectivas', None),
 (r'demo p', 'DEMO, P.', 'Pesquisa: princípio científico e educativo', None),
 (r'freire p pedagogia da autonomia', 'FREIRE, P.', 'Pedagogia da autonomia', None),
 (r'freire p pedagogia do oprimido', 'FREIRE, P.', 'Pedagogia do oprimido', None),
 (r'neves l s das farias', 'NEVES, L. S.; FARIAS, R. F.', 'História da química', None),
 (r'faraday m', 'FARADAY, M.', 'A história química de uma vela', None),
 (r'maar j h', 'MAAR, J. H.', 'Pequena história da química', None),
 (r'greenberg a', 'GREENBERG, A.', 'Uma breve história da química', None),
 (r'alfonso goldfarb', 'ALFONSO-GOLDFARB, A. M.', 'Da alquimia à química', None),
 (r'filgueiras', 'FILGUEIRAS, C. A. L.', 'Origens da química no Brasil', None),
 (r'machado andrea horta', 'MACHADO, A. H.', 'Aula de química: discurso e conhecimento', None),
 (r'chassot', 'CHASSOT, A.', 'Alfabetização científica: questões e desafios para a educação', None),
 # Ambiental, segurança, aplicada
 (r'baird c', 'BAIRD, C.; CANN, M.', 'Química ambiental', None),
 (r'spiro', 'SPIRO, T. G.; STIGLIANI, W. M.', 'Química ambiental', None),
 (r'manahan', 'MANAHAN, S. E.', 'Environmental chemistry', None),
 (r'reeve', 'REEVE, R. N.', 'Environmental analysis', None),
 (r'rocha j c', 'ROCHA, J. C.; ROSA, A. H.; CARDOSO, A. A.', 'Introdução à química ambiental', None),
 (r'berner', 'BERNER, E. K.; BERNER, R. A.', 'Global environment: water, air and geochemical cycles', None),
 (r'killops', 'KILLOPS, S. D.; KILLOPS, V. J.', 'An introduction to organic geochemistry', None),
 (r'stumm', 'STUMM, W.; MORGAN, J. J.', 'Aquatic chemistry', None),
 (r'armour', 'ARMOUR, M. A.', 'Hazardous laboratory chemicals disposal guide', None),
 (r'lunn', 'LUNN, G.; SANSONE, E. B.', 'Destruction of hazardous chemicals in the laboratory', None),
 (r'hirata', 'HIRATA, M. H.; MANCINI FILHO, J.', 'Manual de biossegurança', None),
 (r'satterfield', 'SATTERFIELD, C. N.', 'Heterogeneous catalysis in industrial practice', None),
 (r'guillet', 'GUILLET, J.', 'Polymer photophysics and photochemistry', None),
 (r'akelah', 'AKELAH, A.; MOET, A.', 'Functionalized polymers and their applications', None),
 (r'kempler|interpenetrating', 'KLEMPNER, D.; SPERLING, L. H.; UTRACKI, L. A.', 'Interpenetrating polymer networks', None),
 (r'forster d', 'FORSTER, D.; ROTH, J. F. (ed.)', 'Homogeneous catalysis II', None),
 (r'gould r f', 'GOULD, R. F. (ed.)', 'Homogeneous catalysis: industrial applications and implications', None),
 (r'zeldin', 'ZELDIN, M.; WYNNE, K. J.; ALLCOCK, H. R.', 'Inorganic and organometallic polymers', None),
 (r'masters c', 'MASTERS, C.', 'Homogeneous transition-metal catalysis', None),
 (r'vogtle', 'VÖGTLE, F.', 'Supramolecular chemistry', None),
 (r'bamfield', 'BAMFIELD, P. (ed.)', 'Fine chemicals for the electronics industry', None),
 (r'evans j w', 'EVANS, J. W.; DE JONGHE, L. C.', 'The production of inorganic materials', None),
 (r'pesek', 'PESEK, J. J.; LEIGH, I. E. (ed.)', 'Chemically modified surfaces', None),
 (r'carraher', 'CARRAHER, C. E.; TSUDA, M. (ed.)', 'Modification of polymers', None),
 (r'morrinson s r', 'MORRISON, S. R.', 'Electrochemistry at semiconductor and oxidized metal electrodes', None),
 (r'python|langtangen|wazlawick|matthes|lutz mark|menezes nilo|numerical recipes', None, None, None),  # tratado abaixo
]
LIXO = r'^(isbn|\d+ p isbn|\d+ \d+ \d+ \d{4}|\d+ reimpressao|ed porto alegre|sp edgard|ed norte americana|ppgect|ufsc departamento|acesso pelo link|artigos de revistas|revistas cientificas|https? |first example|livro texto$)'
AREAS = [('51', 'Química Geral e Inorgânica'), ('11', 'Química Geral e Inorgânica'), ('52', 'Química Orgânica'), ('12', 'Química Orgânica'),
         ('53', 'Química Analítica'), ('54', 'Físico-Química'), ('55', 'Ensino de Química'), ('57', 'Química Aplicada e Ambiental'), ('59', 'Química Aplicada e Ambiental')]
area_de = lambda c: next((a for p, a in AREAS if c.startswith(p)), 'Química Aplicada e Ambiental')
CANON = [c for c in CANON if c[1]]
pad = [(re.compile(p), i) for i, (p, *_ ) in enumerate(CANON)]

obras = {}
nomes, ignorados, sem_par = {}, 0, 0
for l in csv.DictReader(open('referencias/bibliografias-qmc-brutas.csv')):
    r = l['referencia']; cod = l['codigo']
    if r.startswith('('): continue
    nomes[cod] = l['disciplina'].strip().title().replace(' Ii', ' II').replace(' Iii', ' III').replace(' Lll', ' III').replace(' Ll', ' II').replace(' L', ' I') if l['disciplina'].isupper() else l['disciplina'].strip()
    t = n(r)
    if re.match(LIXO, t) or len(t) < 20: ignorados += 1; continue
    i = next((i for p, i in pad if p.search(t)), None)
    anos = re.findall(r'\b(1[89]\d\d|20[0-2]\d)\b', r)
    if i is None:
        sem_par += 1
        chave = 'x:' + t[:45]
        o = obras.setdefault(chave, {'autores': '', 'titulo': '', 'estante': None, 'como_consta': r, 'disc': set(), 'anos': set(), 'tipos': set()})
    else:
        _, aut, tit, est = CANON[i]
        o = obras.setdefault(f'c:{i}', {'autores': aut, 'titulo': tit, 'estante': est, 'como_consta': r, 'disc': set(), 'anos': set(), 'tipos': set()})
    o['disc'].add(cod); o['anos'].update(anos); o['tipos'].add(l['tipo'])

# Fichas revistas à mão das obras citadas uma vez só (chave: início da referência como consta).
FICHAS = json.load(open('ferramentas/bibliografias-qmc-fichas.json'))
saida = []
for k, o in obras.items():
    areas = Counter(area_de(c) for c in o['disc'])
    item = {
        'area': areas.most_common(1)[0][0], 'disciplinas': sorted(f'QMC {c}' for c in o['disc']),
        'basica': 'basica' in o['tipos'], 'ano': max(o['anos']) if o['anos'] else '',
    }
    if o['autores']:
        item.update(autores=o['autores'], titulo=o['titulo'])
        if o['estante']: item['estante'] = o['estante']
    else:
        ficha = FICHAS.get(o['como_consta'][:50], 'sem')
        if ficha is None: continue  # não é obra identificável (link solto, documento sem título)
        if ficha == 'sem':
            item.update(como_consta=o['como_consta'], a_conferir='Referência como consta no programa; autor, título e edição a conferir.')
        else:
            item.update(autores=ficha[0], titulo=ficha[1], como_consta=o['como_consta'])
            if 'conferir' in ficha[0]: item['a_conferir'] = 'Autor não identificado no programa.'
    saida.append(item)
saida.sort(key=lambda o: (o['area'], 'a_conferir' in o, -len(o['disciplinas']), o.get('titulo', o.get('como_consta', ''))))
for i, o in enumerate(saida): o['id'] = f'qmc-{i:03d}'
json.dump({
    'fonte': 'Programas das disciplinas do Departamento de Química da UFSC, https://arquivos.ufsc.br/d/e0ac7ec33ed749a18cfc/ (acesso em 21/12/2026).',
    'revisao': 'ia', 'disciplinas': dict(sorted(nomes.items())), 'obras': saida,
}, open('src/data/bibliografias-qmc.json', 'w'), ensure_ascii=False, indent=1)
print(len(saida), 'obras;', sum('titulo' in o for o in saida), 'com ficha;', sem_par, 'linhas sem par;', ignorados, 'ignoradas')
print(Counter(o['area'] for o in saida))
