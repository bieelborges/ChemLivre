# public/img/estruturas

Mesma pasta de imagens do site que já guarda os pictogramas GHS (`public/img/ghs`).

- `<hash>.svg` + `indice.json`: desenhos 2D gerados por `npm run estruturas` (ReShiki, MIT ou Apache-2.0) a partir dos `<Estrutura smiles="..." nome="..."/>` do site. O build lê estes arquivos e só chama o ReShiki para o que falta.
- Arquivos exportados à mão do app ReShiki (3D bola e bastão, estilo JACS etc.): salve aqui como `nome-da-molecula.svg` (ou `.png`) e use `<Estrutura imagem="nome-da-molecula.svg" nome="..." />`.
- Imagens de outros autores: só CC0, CC BY, MIT ou ISC, com linha em `/creditos`.
