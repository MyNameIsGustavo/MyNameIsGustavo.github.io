# Carta de apresentação em PDF, com um GIF por projeto

Gera a carta nos quatro idiomas do site, na pasta `carta/` da raiz, e um GIF animado de cada projeto em `carta/animacoes/<idioma>/`. O site aponta para a carta no topo (link "Carta de apresentação (PDF)") e no Contato, sempre no idioma que a pessoa escolheu. No PDF, a imagem de cada projeto abre o GIF dele.

## Gerar

```
cd tools/carta
npm install        # só na primeira vez
npm run build      # fotografa as imagens, grava os 36 GIFs e gera os quatro PDFs (cerca de 1 hora, com o processador ocupado)
npm run pdf        # só os PDFs, com as imagens e os GIFs que já existem (quando só o texto mudou)
```

Precisa do Google Chrome instalado, ou do caminho dele na variável `CHROME`. Se alguma animação mudou, rode antes o build de `tools/3d`.

Outras opções:

- `node gera.mjs --sem-gif` fotografa as imagens e gera os PDFs, mas não regrava os GIFs.
- `node gera.mjs --idioma=en` faz um idioma só.
- `node gera.mjs --previa` salva cada página em PNG em `trabalho/previa/`, para conferir o layout sem abrir o PDF.
- `node gera.mjs --paralelo=2` grava dois idiomas ao mesmo tempo, em vez de quatro. Cada um abre um Chrome; use menos numa máquina com pouca memória.

## De onde vem cada coisa

- Carta, trajetória, formação e fechamento: `data/carta.json`, um bloco por idioma. O bloco `carta.oferta` é a coluna "O que levo para a sua equipe", ao lado da carta.
- Projetos: `data/projetos.json`, os mesmos textos do site (nome, status, período, resultado, tecnologias, números e capítulos).
- `ordemProjetos` diz quais projetos ficam em cada página; `destaques` são os que aparecem com a imagem maior e o caso completo (problema, o que eu fiz e resultado).
- Imagem de cada projeto: o quadro que resume a animação, o mesmo que o site mostra com o movimento reduzido. A capa não tem animação: traz a chamada, o nome e a foto. A página Comunidade (`comunidade` em data/carta.json) traz o canal no YouTube e as palestras; os números do canal e os mais vistos vêm de `data/stats.json`, o mesmo arquivo que o site lê, e a carta também cita o total no texto (`{total}`, `{videos}`, `{shorts}` nos parágrafos).
- GIFs: o loop inteiro de cada animação, gravado no próprio site, 10 quadros por segundo e 720 px de largura. Embaixo da cena, uma barra mostra a etapa atual: o progresso, o nome e a frase de cada capítulo. Duas diferenças em relação ao site deixam o arquivo com menos da metade do tamanho: a câmera não desliza devagar e, quando muda de vista, corta seco no meio da passagem, junto com a troca de etapa. O código está em `anima.mjs`.
- Layout: `modelo.mjs` (o HTML de cada página) e `carta.css`. As fontes (IBM Plex) vêm do npm, então o PDF sai igual sem internet.

## O que o gerador confere antes de salvar

- Nada passa da margem de nenhuma página: o texto que não cabe sumiria do PDF. Se algo passar, ele para, diz o que passou e salva a prévia das páginas em `trabalho/previa/`.
- Fontes e imagens carregadas, nenhum erro no console, nem ao fotografar nem ao gravar os GIFs.
- Cada link de animação do PDF tem o seu GIF em `carta/animacoes/`, e o GIF anima de fato. A duração escrita na carta ("GIF de 16 segundos") é lida do próprio arquivo.
- O botão de play não cobre rótulo da cena: ele fica no canto inferior direito da imagem e, se ali houver rótulo ou objeto, vai para o canto mais vazio (`posicionaPlay`, em `modelo.mjs`). Se nenhum canto estiver vazio, o gerador avisa.
- O número de páginas bate com o "PDF, N páginas" do cartão do Contato (chave `ca3` no `index.html` e nos arquivos de `i18n/`).
- `script.js` aponta para o PDF de cada idioma (`CARTA`).

## Limites

- Nenhum leitor de PDF comum (Chrome, Edge, Acrobat, Preview do Mac, Gmail, celular) anima um GIF dentro do PDF: ele apareceria parado. Por isso a carta mostra uma imagem por projeto, com o botão de play, e o clique, ou o código QR ao lado, abre o GIF animado.
- Os links e os códigos QR apontam para https://mynameisgustavo.github.io/: só funcionam depois do push, com a pasta `carta/animacoes/` junto.
- O e-mail fica de fora da carta até você decidir qual publicar.

## Cache dos PDFs

O endereço de cada PDF não muda, e o celular e o CDN do GitHub Pages guardam a cópia antiga. Por isso todo link de PDF do site leva `?v=` com um resumo dos PDFs de `carta/`: o build reescreve esse valor em `index.html` e em `CARTA_V` (`script.js`). Depois de trocar um PDF sem rodar o build (o CV, por exemplo), rode `node gera.mjs --so-versao`.
