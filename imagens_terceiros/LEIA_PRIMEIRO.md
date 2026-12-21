# imagens_terceiros

- `estruturas/`: desenhos de moléculas (SVG) gerados por `npm run estruturas` com o ReShiki (MIT ou Apache-2.0, ver `/creditos`) a partir dos `<Estrutura smiles="..." nome="..."/>` do site. O nome do arquivo é um hash do SMILES; `indice.json` diz qual molécula é e onde é usada.
- O build lê estes arquivos; só chama o ReShiki (WASM de ~18 MB) para estruturas que ainda não foram geradas. Depois de incluir uma `<Estrutura>` nova, rode `npm run estruturas` e commite o SVG.
- Imagens de outros autores (bioicons, etc.) entram aqui só com licença CC0, CC BY, MIT ou ISC e linha em `/creditos`.
